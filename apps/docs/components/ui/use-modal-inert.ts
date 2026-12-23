// @vegastack use-modal-inert@0.196.0 sha256-VbSd6oyvC7g+KXkLygoyueMmKm0XZswTK11aLmS4Tn4=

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
  /** It was a closed popup, which Base UI itself keeps inert until it opens. */
  closed: boolean;
}

// One ownership table for every modal family importing this hook. Nested or overlapping modals may
// acquire the same outside root; its original value is restored only after the final owner leaves.
const inertOwnership = new WeakMap<HTMLElement, InertOwnership>();

function acquireInert(element: HTMLElement) {
  const current = inertOwnership.get(element);
  if (current) {
    current.owners += 1;
  } else {
    inertOwnership.set(element, {
      owners: 1,
      original: element.inert,
      closed: element.hasAttribute("data-closed"),
    });
  }
  element.inert = true;
}

function releaseInert(element: HTMLElement) {
  const current = inertOwnership.get(element);
  if (!current) return;
  current.owners -= 1;
  if (current.owners > 0) return;
  element.inert =
    current.original && !(current.closed && element.hasAttribute("data-open"));
  inertOwnership.delete(element);
}

const PORTAL = "[data-base-ui-portal]";

/** Whether the popup a portal holds is open: its outermost part says so. Null when nothing does. */
function portalOpen(portal: Element) {
  const part = Array.from(
    portal.querySelectorAll("[data-open], [data-closed]"),
  ).find((element) => element.closest(PORTAL) === portal);
  return part ? part.hasAttribute("data-open") : null;
}

// The open modals by their portal, with what each took to be behind it. Two that open in the same
// tick each find the other already there: the one that settles later is on top.
const openModals = new Map<
  HTMLElement,
  { behind: Set<Element>; sync: () => void }
>();

/**
 * What stands on top of one modal: every layer (a portal, or a child of `<body>`) that was added, or
 * opened, after the modal opened. Base UI's markers don't say which popup set them, so a menu's
 * submenu marks its parent menu, and a modal under that menu would take the mark for its own.
 */
function layersAbove(own: HTMLElement, sync: () => void) {
  const layers = () =>
    [
      ...Array.from(document.body.children),
      ...Array.from(document.querySelectorAll(PORTAL)),
    ].filter((layer) => !layer.contains(own) && !own.contains(layer));
  const behind = new Set(layers());
  const closed = new Set<Element>();
  for (const other of openModals.values())
    if (other.behind.delete(own)) other.sync();
  openModals.set(own, { behind, sync });
  return () => {
    for (const layer of behind) {
      const open = layer.matches(PORTAL) ? portalOpen(layer) : null;
      if (open === false) closed.add(layer);
      // Kept mounted, or caught while it closed: it opens over the modal from here on.
      else if (open && closed.has(layer)) behind.delete(layer);
    }
    return layers().filter((layer) => !behind.has(layer));
  };
}

function inertTargetsForMarkedRoot(element: HTMLElement, above: Element[]) {
  if (above.some((layer) => layer.contains(element))) return [];
  const kept = (node: Element) =>
    node.matches(LIVE_REGION) || above.includes(node);
  const holdsKept = (node: Element) =>
    node.querySelector(LIVE_REGION) !== null ||
    above.some((layer) => node.contains(layer));
  if (kept(element)) return [];
  if (!holdsKept(element)) return [element];

  const targets: HTMLElement[] = [];
  const visit = (parent: HTMLElement) => {
    for (const child of Array.from(parent.children)) {
      if (!(child instanceof HTMLElement)) continue;
      if (kept(child)) continue;
      if (holdsKept(child)) {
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
 * `inert` property, and mark the popup `aria-modal="true"` while it is modal. Base UI owns which
 * subtrees are outside; this hook makes that decision effective for sequential keyboard focus when a
 * focus guard transiently hands focus to `<body>`, for what is behind the modal alone. A layer added
 * or opened after the modal is on top of it (a menu, a select, a popover, another modal), wherever
 * it is rendered, and is never made inert by it. Of two modals opened at once, the one mounted later
 * is on top.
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
    let above: (() => Element[]) | null = null;
    const sync = () => {
      // Kept mounted, it is modal only while open, and what is behind it is settled as it opens.
      if (popup.hasAttribute("data-closed")) {
        above = null;
        openModals.delete(portal);
        for (const element of acquired) releaseInert(element);
        acquired.clear();
        return;
      }
      above ??= layersAbove(portal, sync);
      const onTop = above();
      const markedRoots = Array.from(
        document.querySelectorAll<HTMLElement>(BASE_UI_INERT),
      ).filter(
        (element) =>
          element !== portal &&
          !portal.contains(element) &&
          !element.contains(portal),
      );
      const marked = new Set(
        markedRoots.flatMap((root) => inertTargetsForMarkedRoot(root, onTop)),
      );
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
      attributeFilter: [
        "aria-live",
        "data-base-ui-inert",
        "data-closed",
        "data-open",
        "role",
      ],
    });
    return () => {
      observer.disconnect();
      openModals.delete(portal);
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
 * its close button (`dismiss`), else the popup itself. `among` narrows what counts.
 *
 * @example
 * <BaseDialog.Popup initialFocus={() => firstFocusTarget(popup.current, '[data-slot="dialog-close"]')} />
 */
export function firstFocusTarget(
  popup: HTMLElement | null,
  dismiss: string,
  among = CONTROLS,
): HTMLElement | true {
  if (!popup) return true;
  return (
    Array.from(popup.querySelectorAll<HTMLElement>(among)).find(
      (el) =>
        !el.matches(UNREACHABLE) &&
        !el.closest(dismiss) &&
        // Not drawn: a phone sheet's Cancel, which its × stands in for.
        el.getClientRects().length > 0,
    ) ?? popup
  );
}
