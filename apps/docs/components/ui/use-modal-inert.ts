// @vegastack use-modal-inert@0.192.0 sha256-TS4TPFHwBgeB8BNkxHq1I4MYk1rrP3QHiJW0exdYg3A=

"use client";

import * as React from "react";
import { mergeRefs } from "@vegastack/design";

const BASE_UI_INERT = "[data-base-ui-inert]";
// A region-level live surface (for example ToastViewport) is an independently reachable
// notification landmark. Control-local status announcers stay inside the inert background.
const LIVE_REGION = '[aria-live][role="region"]';

interface InertOwnership {
  owners: number;
  original: boolean;
}

// One ownership table for every modal family importing this hook. Nested or overlapping modals may
// acquire the same outside root; its original value is restored only after the final owner leaves.
const inertOwnership = new WeakMap<HTMLElement, InertOwnership>();

function acquireInert(element: HTMLElement) {
  const current = inertOwnership.get(element);
  if (current) {
    current.owners += 1;
  } else {
    inertOwnership.set(element, { owners: 1, original: element.inert });
  }
  element.inert = true;
}

function releaseInert(element: HTMLElement) {
  const current = inertOwnership.get(element);
  if (!current) return;
  current.owners -= 1;
  if (current.owners > 0) return;
  element.inert = current.original;
  inertOwnership.delete(element);
}

function inertTargetsForMarkedRoot(element: HTMLElement) {
  if (element.matches(LIVE_REGION)) return [];
  if (!element.querySelector(LIVE_REGION)) return [element];

  const targets: HTMLElement[] = [];
  const visit = (parent: HTMLElement) => {
    for (const child of Array.from(parent.children)) {
      if (!(child instanceof HTMLElement)) continue;
      if (child.matches(LIVE_REGION)) continue;
      if (child.querySelector(LIVE_REGION)) {
        visit(child);
      } else {
        targets.push(child);
      }
    }
  };
  visit(element);
  return targets;
}

// What a press, a key or an assistive technology's activation starts. Moves and releases pass, so a
// drag or swipe that began while the popup was open still ends.
const PRESSES = [
  "pointerdown",
  "mousedown",
  "click",
  "dblclick",
  "contextmenu",
  "keydown",
] as const;

/**
 * A popup that is closing is still drawn, and its focused button still works: Escape then Enter
 * would run what was just cancelled. While Base UI says it is closed, a press inside does nothing.
 * It is swallowed rather than made `inert`: focus stays for Base UI to return to the trigger, and a
 * press doesn't fall through to the page behind. Escape and Tab keep working for the layer below, and
 * so do the browser's and the app's own chords (copy, reload, ⌘K); ⌘Enter is a form's submit, so it
 * doesn't.
 *
 * It listens on the popup's element, so two things are outside it. What the popup opened in a portal
 * of its own (a menu, a select's list) is not inside that element. And React hears a capture first at
 * the root, so an `on…Capture` handler in the popup still runs: put what a press does in the bubbling
 * handler.
 */
function swallowWhileClosing(event: Event) {
  const popup = event.currentTarget as HTMLElement;
  if (!popup.hasAttribute("data-closed")) return;
  if (
    event instanceof KeyboardEvent &&
    (event.key === "Escape" ||
      event.key === "Tab" ||
      ((event.ctrlKey || event.metaKey) && event.key !== "Enter"))
  )
    return;
  event.preventDefault();
  event.stopPropagation();
}

/** Options accepted by `useModalInert`. */
export interface UseModalInertOptions<T extends HTMLElement> {
  /** Caller ref merged with the hook's popup lifecycle ref.
   * @default undefined
   */
  ref?: React.Ref<T>;
  /** Whether this popup has full modal semantics and should mirror native inert.
   * @default true
   */
  enabled?: boolean;
}

/**
 * `useModalInert` — mirror Base UI's live `data-base-ui-inert` modal-stack markers to the native
 * `inert` property, and mark the popup `aria-modal="true"` while it is modal. Base UI owns WHICH subtrees are outside; this hook only makes that decision
 * effective for sequential keyboard focus when a focus guard transiently hands focus to `<body>`.
 * Ownership is reference-counted across Dialog, AlertDialog and Drawer, and each element's prior
 * inert value is restored after its final modal owner releases it. Region-level live surfaces
 * preserve Base UI's accessibility exception so portaled notifications remain announced and
 * interactive without making control-local announcers punch holes through the modal boundary.
 *
 * In every mode, a popup that is closing takes no presses: nothing in it can be clicked, submitted or
 * started by a key until it is gone or opens again. Shortcuts with Ctrl or ⌘ pass, ⌘Enter excepted.
 * What it opened in its own portal, and an `on…Capture` handler in it, are not covered.
 *
 * Pass `enabled: false` for non-modal roots and `modal="trap-focus"`: native inert would also block
 * outside pointer interaction, which those modes explicitly preserve.
 *
 * @example
 * const popupRef = useModalInert<HTMLDivElement>({ ref, enabled: modal === true });
 * return <BaseDialog.Popup ref={popupRef} />;
 */
export function useModalInert<T extends HTMLElement>({
  ref,
  enabled = true,
}: UseModalInertOptions<T> = {}): React.RefCallback<T> {
  const [popup, setPopup] = React.useState<T | null>(null);
  const capturePopup = React.useCallback((element: T | null) => {
    setPopup(element);
  }, []);
  const mergedRef = React.useMemo(
    () => mergeRefs(ref, capturePopup),
    [capturePopup, ref],
  );

  React.useLayoutEffect(() => {
    if (!popup) return;
    for (const type of PRESSES)
      popup.addEventListener(type, swallowWhileClosing, true);
    return () => {
      for (const type of PRESSES)
        popup.removeEventListener(type, swallowWhileClosing, true);
    };
  }, [popup]);

  React.useLayoutEffect(() => {
    if (!popup || !enabled) return;
    // Base UI traps focus and marks the outside inert but never says the popup is modal: say it, so
    // assistive tech and the DS's own guards (root shortcuts, peek) see one open modal the same way.
    const priorModal = popup.getAttribute("aria-modal");
    popup.setAttribute("aria-modal", "true");
    const restoreModal = () => {
      if (priorModal === null) popup.removeAttribute("aria-modal");
      else popup.setAttribute("aria-modal", priorModal);
    };
    const portal = popup.closest<HTMLElement>("[data-base-ui-portal]");
    if (!portal) return restoreModal;

    const acquired = new Set<HTMLElement>();
    const sync = () => {
      const markedRoots = Array.from(
        document.querySelectorAll<HTMLElement>(BASE_UI_INERT),
      ).filter(
        (element) =>
          element !== portal &&
          !portal.contains(element) &&
          !element.contains(portal),
      );
      const marked = new Set(markedRoots.flatMap(inertTargetsForMarkedRoot));
      for (const element of acquired) {
        if (marked.has(element)) continue;
        releaseInert(element);
        acquired.delete(element);
      }
      for (const element of marked) {
        if (acquired.has(element)) continue;
        acquireInert(element);
        acquired.add(element);
      }
    };

    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["aria-live", "data-base-ui-inert", "role"],
    });
    return () => {
      observer.disconnect();
      for (const element of acquired) releaseInert(element);
      restoreModal();
    };
  }, [enabled, popup]);

  return mergedRef;
}

/**
 * What a popup's own ✕ wears while its host holds it (`closeDisabled`): off to a reader and to the
 * eye, as a disabled button is, yet it keeps the focus it has, and a press on it runs nothing and
 * takes no focus from the field beside it.
 *
 * @example
 * <BaseDialog.Close {...(closeDisabled ? HELD_CLOSE : undefined)} />
 */
export const HELD_CLOSE = {
  "aria-disabled": true,
  "data-disabled": "",
  onMouseDown: (event: { preventDefault: () => void }) =>
    event.preventDefault(),
  onClick: (event: { preventBaseUIHandler: () => void }) =>
    event.preventBaseUIHandler(),
};

const CONTROLS =
  'input:not([type="hidden"]), textarea, select, button, a[href], [contenteditable="true"], [tabindex]';
/** Off, out of the tab order, or a hidden input that stands behind the control people see. */
const UNREACHABLE =
  ':disabled, [aria-disabled="true"], [tabindex="-1"], [aria-hidden="true"]';

/**
 * Where focus lands when a modal opens: the first field or control in it that can take focus, never
 * its close button (`dismiss`), else the popup itself.
 *
 * @example
 * <BaseDialog.Popup initialFocus={() => firstFocusTarget(popup.current, '[data-slot="dialog-close"]')} />
 */
export function firstFocusTarget(
  popup: HTMLElement | null,
  dismiss: string,
): HTMLElement | true {
  if (!popup) return true;
  return (
    Array.from(popup.querySelectorAll<HTMLElement>(CONTROLS)).find(
      (el) =>
        !el.matches(UNREACHABLE) &&
        !el.closest(dismiss) &&
        // Not drawn: a phone sheet's Cancel, which its × stands in for.
        el.getClientRects().length > 0,
    ) ?? popup
  );
}
