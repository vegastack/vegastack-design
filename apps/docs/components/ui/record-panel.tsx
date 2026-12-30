// @vegastack record-layout@0.231.8 sha256-oqktR730GDplNEatC3WoIAxDomnFqnhBtT50mcu/zt8=

"use client";

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  Bell,
  BellRing,
  Check,
  ChevronRight,
  Globe,
  Link2,
  Lock,
  PanelRight,
  Plus,
  Star,
  UsersRound,
  X,
} from "lucide-react";
import { cn, mergeRefs } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Empty } from "@/components/ui/empty";
import { Kbd } from "@/components/ui/kbd";
import { Skeleton } from "@/components/ui/skeleton";
import { PeekSheet } from "@/components/ui/peek";
import {
  ShellTopBarFavorite,
  ShellTopBarLabel,
  ShellTopBarMembers,
  ShellTopBarMore,
  ShellTopBarPanel,
  ShellTopBarShare,
  ShellTopBarWatch,
} from "@/components/ui/shell";
import { Toggle } from "@/components/ui/toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAnnouncer } from "@/components/ui/use-announcer";
import { useMediaQuery } from "@/components/ui/use-media-query";
import { startViewTransition } from "@/components/ui/use-view-transition";
import {
  formatShortcut,
  isEditableTarget,
  usePlatform,
} from "@/components/ui/use-platform";

/* ------------------------------------------------------------------------------------------------
 * RecordPanel — a record page's one side panel (record side panel R1–R5): 320px, flush to the
 * page's right edge with one full-height divider, its sections stacked (Details, Related, Files…),
 * each folding on its own. No strip of icons: the page bar's ▥ (`RecordPanelToggle`, ⌘.) shows and
 * hides it.
 *
 * Where it sits follows the record layout's own width, not the window's:
 *
 *   record width     panel                                             open on load
 *   ≥ dockAt         docks beside the main column                     `open` (the app's choice)
 *   below it         opens over the page, edge to edge, on ▥ (Esc)     closed
 *   < 640px window   a bottom sheet ▥ opens                             closed
 *
 * `dockAt` is the record width, in rem, from which it docks — per page type, so the main column
 * never shrinks below its measure: 68 (prose, the default), 73, 75 (a document) or 95 (a document
 * with its comment margin). The server draws it, so nothing jumps on hydration.
 *
 * Every record type opens with it open (R2: `RECORD_PANEL_DEFAULT_OPEN`), titled "Details" first
 * (`RecordPanelDetails`); the person's choice is remembered by the app under the provider's
 * `storageKey` (`recordPanelStorageKey(type)`), which every change callback carries. It sits on
 * the page's own ground with one hairline on its inner side, facing the work, and none at the
 * top bar or the frame's edge (COL-26, R1, R2), its sections parted by hairlines; floating, it keeps
 * that ground, its hairline and a shadow. `data-surface` draws its edge in forced colours. On a phone ▥ (in the page bar, or with
 * `phoneToggle="page"` the named button under the header) opens the sections as a bottom sheet
 * titled "Details".
 *
 * `RecordPanelProvider` holds the state the toggle and the panel share; the app
 * owns the remembered choice (`open`, `onOpenChange`) and each section's fold (`sections`,
 * `onSectionOpenChange`), so it can keep them per person and per record type; `useRecordPanel`
 * lets the page reveal a section from elsewhere (a menu's "Versions"). A docked panel that
 * is open on load is drawn by the server: nothing moves when the page hydrates. Docked, a person's
 * open and close animate the panel's width in a View Transition (DS-3.5), never a snap.
 * ----------------------------------------------------------------------------------------------*/

const PHONE_QUERY = "(max-width: 639px)";
/**
 * The record widths, in rem, from which the panel may dock (`dockAt`): the page's measure, its
 * gutters and the 320px panel side by side. 68 — a 720px reading column (task, meeting, chat);
 * 73 — a wider record (company, project, product, folder, file); 75 — a document (page, row,
 * skill); 95 — a document with its comment margin. 69 and 74 were the first two while the sidebar was
 * 240px wide; they still work.
 */
export type RecordPanelDock = 68 | 69 | 73 | 74 | 75 | 95;
/** Whether a record's panel is open where it docks before the person has chosen (R2: every type). */
export const RECORD_PANEL_DEFAULT_OPEN = true;

/**
 * `recordPanelStorageKey` — the one key a record type's panel choice (open, folds) is remembered
 * under, so every type persists the same way: `record-panel:<type>`.
 *
 * @example recordPanelStorageKey("task"); // "record-panel:task"
 */
export function recordPanelStorageKey(type: string): string {
  return `record-panel:${type}`;
}

/** The default `dockAt`: a 720px reading column (a 1440px window with the 264px sidebar open is 1102px of record, and docks). */
const DOCK_REM: RecordPanelDock = 68;

/**
 * Each threshold's container queries, written out whole because Tailwind reads class names, not
 * variables: docked and open from `dockAt`, floating over the page below it, and the open motion
 * of each. Chosen by the panel's `data-dock`.
 */
const DOCK_CLASSES: Record<RecordPanelDock, string> = {
  68: "@min-[68rem]/record-layout:data-open:flex @max-[68rem]/record-layout:absolute @max-[68rem]/record-layout:inset-y-0 @max-[68rem]/record-layout:end-0 @max-[68rem]/record-layout:z-20 @max-[68rem]/record-layout:max-w-full @max-[68rem]/record-layout:shadow-xl @max-[68rem]/record-layout:data-overlay:flex @min-[68rem]/record-layout:data-[motion=enter]:starting:w-0 @max-[68rem]/record-layout:data-[motion=enter]:starting:translate-x-4 rtl:@max-[68rem]/record-layout:data-[motion=enter]:starting:-translate-x-4",
  69: "@min-[69rem]/record-layout:data-open:flex @max-[69rem]/record-layout:absolute @max-[69rem]/record-layout:inset-y-0 @max-[69rem]/record-layout:end-0 @max-[69rem]/record-layout:z-20 @max-[69rem]/record-layout:max-w-full @max-[69rem]/record-layout:shadow-xl @max-[69rem]/record-layout:data-overlay:flex @min-[69rem]/record-layout:data-[motion=enter]:starting:w-0 @max-[69rem]/record-layout:data-[motion=enter]:starting:translate-x-4 rtl:@max-[69rem]/record-layout:data-[motion=enter]:starting:-translate-x-4",
  73: "@min-[73rem]/record-layout:data-open:flex @max-[73rem]/record-layout:absolute @max-[73rem]/record-layout:inset-y-0 @max-[73rem]/record-layout:end-0 @max-[73rem]/record-layout:z-20 @max-[73rem]/record-layout:max-w-full @max-[73rem]/record-layout:shadow-xl @max-[73rem]/record-layout:data-overlay:flex @min-[73rem]/record-layout:data-[motion=enter]:starting:w-0 @max-[73rem]/record-layout:data-[motion=enter]:starting:translate-x-4 rtl:@max-[73rem]/record-layout:data-[motion=enter]:starting:-translate-x-4",
  74: "@min-[74rem]/record-layout:data-open:flex @max-[74rem]/record-layout:absolute @max-[74rem]/record-layout:inset-y-0 @max-[74rem]/record-layout:end-0 @max-[74rem]/record-layout:z-20 @max-[74rem]/record-layout:max-w-full @max-[74rem]/record-layout:shadow-xl @max-[74rem]/record-layout:data-overlay:flex @min-[74rem]/record-layout:data-[motion=enter]:starting:w-0 @max-[74rem]/record-layout:data-[motion=enter]:starting:translate-x-4 rtl:@max-[74rem]/record-layout:data-[motion=enter]:starting:-translate-x-4",
  75: "@min-[75rem]/record-layout:data-open:flex @max-[75rem]/record-layout:absolute @max-[75rem]/record-layout:inset-y-0 @max-[75rem]/record-layout:end-0 @max-[75rem]/record-layout:z-20 @max-[75rem]/record-layout:max-w-full @max-[75rem]/record-layout:shadow-xl @max-[75rem]/record-layout:data-overlay:flex @min-[75rem]/record-layout:data-[motion=enter]:starting:w-0 @max-[75rem]/record-layout:data-[motion=enter]:starting:translate-x-4 rtl:@max-[75rem]/record-layout:data-[motion=enter]:starting:-translate-x-4",
  95: "@min-[95rem]/record-layout:data-open:flex @max-[95rem]/record-layout:absolute @max-[95rem]/record-layout:inset-y-0 @max-[95rem]/record-layout:end-0 @max-[95rem]/record-layout:z-20 @max-[95rem]/record-layout:max-w-full @max-[95rem]/record-layout:shadow-xl @max-[95rem]/record-layout:data-overlay:flex @min-[95rem]/record-layout:data-[motion=enter]:starting:w-0 @max-[95rem]/record-layout:data-[motion=enter]:starting:translate-x-4 rtl:@max-[95rem]/record-layout:data-[motion=enter]:starting:-translate-x-4",
};
/** Popups a panel row may open, which a press in never counts as outside the panel. */
const POPUPS =
  "[role='menu'], [role='listbox'], [role='dialog'], [role='alertdialog'], [data-slot='popover-content'], [data-slot='tooltip-content'], [data-base-ui-portal]";
const ESC_OWNERS =
  "[role='menu'], [data-open] [role='listbox'], [role='listbox'][data-open], [data-slot='popover-content'], [role='alertdialog'], [role='dialog'][aria-modal='true']";

type Mode = "docked" | "overlay" | "sheet";

interface PanelContextValue {
  /** The panel element's id (the toggle's `aria-controls`). */
  id: string;
  label: string;
  /** Where a phone shows the panel's button: ▥ in the page bar, or named under the header. */
  phoneToggle: "bar" | "page";
  /** The record width, in rem, from which the panel docks. */
  dockAt: RecordPanelDock;
  /** The remembered choice: whether the panel is open where it docks. */
  open: boolean;
  /** Whether this record is wide enough to dock: `null` until measured. */
  docked: boolean | null;
  setDocked: (docked: boolean | null) => void;
  /** The panel floating over a narrower record (never remembered). */
  overlay: boolean;
  /** The phone's sheet (never remembered). */
  sheet: boolean;
  setSheet: (open: boolean) => void;
  mode: Mode;
  /** Whether the panel shows now, in whichever mode. */
  shown: boolean;
  /** A person's open plays the motion once; a load never does. */
  motion: boolean;
  clearMotion: () => void;
  toggle: () => void;
  /** Hides the panel; focus goes back to ▥ when it was in the panel (unless `restoreFocus` is false). */
  dismiss: (restoreFocus?: boolean) => void;
  /** Each section's fold, by its `value`. */
  sections: Readonly<Record<string, boolean>>;
  setSection: (value: string, open: boolean) => void;
  /** Shows the panel and opens `value`'s section, scrolled into view. */
  reveal: (value: string) => void;
}

const PanelContext = React.createContext<PanelContextValue | null>(null);

function usePanel(part: string): PanelContextValue {
  const ctx = React.useContext(PanelContext);
  if (!ctx)
    throw new Error(`${part} must be used inside <RecordPanelProvider>.`);
  return ctx;
}

const toggleSelector = (id: string) =>
  `[data-slot='record-panel-toggle'][data-panel='${id}']`;
/**
 * The panel's toggle a person can see: the page bar's, or on a phone the one under the header
 * (`phoneToggle="page"`), whichever is drawn at this width.
 */
const shownToggle = (id: string) => {
  const toggles = [
    ...document.querySelectorAll<HTMLElement>(toggleSelector(id)),
  ];
  return toggles.find((el) => el.getClientRects().length > 0) ?? toggles[0];
};

/** Props for `RecordPanelProvider`. */
export interface RecordPanelProviderProps {
  /** Whether the panel is open where it docks (controlled): the person's remembered choice. @default undefined */
  open?: boolean;
  /** The docked panel's state on first render when `open` is not controlled. @default RECORD_PANEL_DEFAULT_OPEN */
  defaultOpen?: boolean;
  /**
   * Called when a person shows or hides the docked panel, with the provider's `storageKey`; the app
   * remembers it (the design system stores nothing). @default undefined
   */
  onOpenChange?: (open: boolean, storageKey: string | undefined) => void;
  /**
   * Where the app remembers this record type's panel — `recordPanelStorageKey(type)`. Handed back
   * to `onOpenChange` and `onSectionOpenChange`, so one persist callback serves every type.
   * @default undefined
   */
  storageKey?: string;
  /** The panel's name: its landmark, the sheet's title and the word on ▥ ("Details"). @default "Details" */
  label?: string;
  /**
   * Where a phone (under 640px) shows the panel's button. `bar` — ▥ stays in the page bar.
   * `page` — the named button under the record's header, which `RecordLayoutMain` draws first in
   * the main column; the bar's ▥ gives way to it. @default "bar"
   */
  phoneToggle?: "bar" | "page";
  /** Whether ⌘. (Ctrl+. elsewhere) shows and hides the panel. @default true */
  shortcut?: boolean;
  /**
   * The record width, in rem, from which the panel docks beside the main column — per page type,
   * so the main column keeps its measure: `69` a reading column (task, meeting, chat), `74` a wider
   * record (company, project, product, folder, file), `75` a document (page, row, skill), `95` a
   * document with its comment margin. Narrower, ▥ floats it over the page.
   * @default 69
   */
  dockAt?: RecordPanelDock;
  /**
   * Each section's fold, by its `value` (controlled): `true` open, `false` folded; a section not
   * in it takes its `defaultOpen`. The app keeps it per record type. @default undefined
   */
  sections?: Readonly<Record<string, boolean>>;
  /** Called when a person folds or opens a section, with the provider's `storageKey`. @default undefined */
  onSectionOpenChange?: (
    value: string,
    open: boolean,
    storageKey: string | undefined,
  ) => void;
  /** The record page: its `RecordLayout` and the page bar's `RecordPanelToggle`. @default undefined */
  children?: React.ReactNode;
}

/**
 * `RecordPanelProvider` — the state one record page's panel, its ▥ toggle and its phone button
 * share. Wrap the page's `RecordLayout` and the page bar's `RecordPanelToggle` in it (the toggle
 * may portal into the bar: context follows it).
 *
 * @example
 * <RecordPanelProvider dockAt={73} open onOpenChange={setOpen} sections={folds} onSectionOpenChange={fold}>
 *   <PageBarSlot><RecordPanelToggle /></PageBarSlot>
 *   <RecordLayout>…<RecordPanel>…</RecordPanel></RecordLayout>
 * </RecordPanelProvider>
 */
export function RecordPanelProvider({
  open: openProp,
  defaultOpen = RECORD_PANEL_DEFAULT_OPEN,
  onOpenChange,
  storageKey,
  label = "Details",
  phoneToggle = "bar",
  shortcut = true,
  dockAt = DOCK_REM,
  sections: sectionsProp,
  onSectionOpenChange,
  children,
}: RecordPanelProviderProps) {
  const phone = useMediaQuery(PHONE_QUERY);
  const [own, setOwn] = React.useState(defaultOpen);
  const open = openProp ?? own;
  const [docked, setDocked] = React.useState<boolean | null>(null);
  const [overlay, setOverlay] = React.useState(false);
  const [sheet, setSheet] = React.useState(false);
  const [motion, setMotion] = React.useState(false);
  const clearMotion = React.useCallback(() => setMotion(false), []);
  const id = `record-panel${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const latest = React.useRef<((open: boolean) => void) | undefined>(undefined);
  latest.current = onOpenChange
    ? (next: boolean) => onOpenChange(next, storageKey)
    : undefined;
  const [ownSections, setOwnSections] = React.useState<Record<string, boolean>>(
    {},
  );
  const sections = sectionsProp ?? ownSections;
  const latestFold = React.useRef<
    ((value: string, open: boolean) => void) | undefined
  >(undefined);
  latestFold.current = onSectionOpenChange
    ? (value: string, next: boolean) =>
        onSectionOpenChange(value, next, storageKey)
    : undefined;
  const setSection = React.useCallback((value: string, next: boolean) => {
    setOwnSections((s) => ({ ...s, [value]: next }));
    latestFold.current?.(value, next);
  }, []);

  const mode: Mode = phone ? "sheet" : docked === false ? "overlay" : "docked";
  const shown = mode === "sheet" ? sheet : mode === "overlay" ? overlay : open;

  // A floating panel and a sheet belong to their mode: leaving it (the record grows wide enough to
  // dock, the window leaves a phone's width) drops them, so neither comes back on its own later.
  // Whether the last focus was in the panel: a panel CSS hides drops its focus to the body before
  // the mode change below runs.
  const focusedIn = React.useRef(false);
  React.useEffect(() => {
    const onFocus = (event: FocusEvent) => {
      focusedIn.current = !!document
        .getElementById(id)
        ?.contains(event.target as Node);
    };
    document.addEventListener("focusin", onFocus);
    return () => document.removeEventListener("focusin", onFocus);
  }, [id]);

  // Focus inside a panel a mode change hides goes back to ▥ (or the page's Details button).
  React.useEffect(() => {
    const panel = document.getElementById(id);
    const active = document.activeElement;
    const inside =
      !!panel &&
      (panel.contains(active) ||
        ((active === document.body || active === null) && focusedIn.current));
    if (mode !== "overlay") setOverlay(false);
    if (mode !== "sheet") setSheet(false);
    if (!inside) return;
    requestAnimationFrame(() => {
      const still = document.getElementById(id);
      if (
        still &&
        still.contains(document.activeElement) &&
        still.checkVisibility()
      )
        return;
      shownToggle(id)?.focus({ preventScroll: true });
    });
    // Only a change of mode: the panel's id is fixed for the provider's life.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  /**
   * A docked open or close: its width changes in a View Transition (base.css `.vs-record-panel`),
   * never a snap. The panel is named for this transition only, so a route's never captures it.
   * Where the browser has none, the open keeps its CSS motion and the close is immediate.
   */
  const transitionGeneration = React.useRef(0);
  const dockedChange = React.useCallback(
    (next: boolean) => {
      const commit = () => {
        setOwn(next);
        latest.current?.(next);
      };
      const panel = document.getElementById(id);
      if (!panel || typeof document.startViewTransition !== "function") {
        if (next) setMotion(true);
        commit();
        return;
      }
      // A reopen while the close still animates starts a second transition, which skips the
      // first: only the latest transition may take the name off, or the first's finish would strip
      // it while the second is still capturing.
      const generation = ++transitionGeneration.current;
      panel.style.setProperty("view-transition-name", id);
      panel.style.setProperty("view-transition-class", "vs-record-panel");
      void startViewTransition(commit, {
        onFinished: () => {
          if (generation !== transitionGeneration.current) return;
          panel.style.removeProperty("view-transition-name");
          panel.style.removeProperty("view-transition-class");
        },
      });
    },
    [id],
  );

  /**
   * Hides the panel in its mode. `restoreFocus`: when focus was in the panel, it goes back to ▥
   * (a click elsewhere on the page keeps the focus it gave).
   */
  const dismiss = React.useCallback(
    (restoreFocus = true) => {
      const panel = document.getElementById(id);
      const active = document.activeElement;
      const inside =
        !!panel && (panel.contains(active) || active === document.body);
      if (mode === "sheet") setSheet(false);
      else if (mode === "overlay") setOverlay(false);
      else dockedChange(false);
      if (!restoreFocus || !inside || mode === "sheet") return;
      requestAnimationFrame(() =>
        shownToggle(id)?.focus({ preventScroll: true }),
      );
    },
    [id, mode, dockedChange],
  );

  const toggle = React.useCallback(() => {
    if (shown) {
      dismiss();
      return;
    }
    if (mode === "sheet") {
      setSheet(true);
      return;
    }
    if (mode === "overlay") {
      setMotion(true);
      setOverlay(true);
      return;
    }
    dockedChange(true);
  }, [mode, shown, dismiss, dockedChange]);

  // A reveal asked before the record is measured (a `#comment-` link on load) waits for its mode:
  // a docked open on a record that turns out to float would show nothing.
  const pendingReveal = React.useRef<string | null>(null);
  const reveal = React.useCallback(
    (value: string) => {
      if (mode !== "sheet" && docked === null) {
        pendingReveal.current = value;
        return;
      }
      setSection(value, true);
      if (mode === "sheet") setSheet(true);
      else if (mode === "overlay") {
        setMotion(true);
        setOverlay(true);
      } else if (!open) dockedChange(true);
      // Once it is drawn (a sheet mounts its content as it opens), bring the section into view.
      requestAnimationFrame(() =>
        requestAnimationFrame(() =>
          document
            .querySelector(
              `#${CSS.escape(id)} [data-slot='record-panel-section'][data-value='${CSS.escape(value)}']`,
            )
            ?.scrollIntoView({ block: "nearest" }),
        ),
      );
    },
    [id, mode, docked, open, setSection, dockedChange],
  );
  React.useEffect(() => {
    if ((docked === null && mode !== "sheet") || !pendingReveal.current) return;
    const value = pendingReveal.current;
    pendingReveal.current = null;
    reveal(value);
  }, [docked, mode, reveal]);

  // ⌘. (Ctrl+. elsewhere) shows and hides it, from anywhere on the page, text fields included:
  // the chord types nothing.
  const latestToggle = React.useRef(toggle);
  latestToggle.current = toggle;
  React.useEffect(() => {
    if (!shortcut) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.repeat) return;
      if (event.key !== "." || event.altKey || event.shiftKey) return;
      if (!(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      latestToggle.current();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shortcut]);

  const value = React.useMemo<PanelContextValue>(
    () => ({
      id,
      label,
      phoneToggle,
      dockAt,
      open,
      docked,
      setDocked,
      overlay,
      sheet,
      setSheet,
      mode,
      shown,
      motion,
      clearMotion,
      toggle,
      dismiss,
      sections,
      setSection,
      reveal,
    }),
    [
      id,
      label,
      phoneToggle,
      dockAt,
      open,
      docked,
      overlay,
      sheet,
      mode,
      shown,
      motion,
      clearMotion,
      toggle,
      dismiss,
      sections,
      setSection,
      reveal,
    ],
  );
  return (
    <PanelContext.Provider value={value}>{children}</PanelContext.Provider>
  );
}

/** What `useRecordPanel` gives a page. */
export interface RecordPanelControls {
  /** Whether the panel shows now (docked, floating or as the phone's sheet). */
  shown: boolean;
  /** Shows or hides it, as ▥ does. */
  toggle: () => void;
  /** Shows it and opens `value`'s section, scrolled into view: a menu's "Versions", a link's target. */
  reveal: (value: string) => void;
}

/**
 * `useRecordPanel` — the panel's controls for the page around it, inside `RecordPanelProvider`.
 * Null outside one (a record shown in a peek has no side panel).
 *
 * @example
 * const panel = useRecordPanel();
 * <DropdownMenuItem onClick={() => panel?.reveal("versions")}>Versions</DropdownMenuItem>
 */
export function useRecordPanel(): RecordPanelControls | null {
  const ctx = React.useContext(PanelContext);
  return React.useMemo(
    () =>
      ctx ? { shown: ctx.shown, toggle: ctx.toggle, reveal: ctx.reveal } : null,
    [ctx],
  );
}

/* ------------------------------------------------------------------------------------------------
 * Toggle and phone button
 * ----------------------------------------------------------------------------------------------*/

/** Props for `RecordPanelToggle` — a `Button`'s, less what it fixes. */
export interface RecordPanelToggleProps extends Omit<
  React.ComponentPropsWithRef<typeof Button>,
  "children" | "variant" | "size"
> {
  /**
   * Where it stands. `bar` — the page bar's last control (`ShellTopBarPanel`): ▥ and the word,
   * the word giving way on a narrow bar; on a phone it gives way to the page's when the provider
   * says `phoneToggle="page"`. `page` — under the record's header, on a phone only, ▥ and the word
   * (`RecordLayoutMain` draws it; never placed by hand). @default "bar"
   */
  placement?: "bar" | "page";
  /** The word beside ▥, and its name ("Show details"). @default the provider's `label` */
  label?: string;
}

/**
 * `RecordPanelToggle` — ▥ and the panel's name ("Details"), the page bar's last control: shows
 * and hides the side panel (⌘.). Outlined while the panel is hidden, filled while it shows; the
 * same button on every record. On a phone it opens the panel's sections as the Details sheet,
 * from the bar or, with `phoneToggle="page"`, from under the header (R2).
 *
 * @example
 * <ShellTopBarPanel><RecordPanelToggle /></ShellTopBarPanel>
 */
export function RecordPanelToggle({
  placement = "bar",
  label,
  className,
  onClick,
  ...props
}: RecordPanelToggleProps) {
  const ctx = usePanel("RecordPanelToggle");
  const { os } = usePlatform();
  const word = label ?? ctx.label;
  const name = `${ctx.shown ? "Hide" : "Show"} ${word.toLowerCase()}`;
  const page = placement === "page";
  // `aria-controls` must name an element that exists (axe `aria-valid-attr-value`, critical): a
  // toggle mounted before, or without, its panel points at nothing. Checked after every commit, when
  // the panel's node is already in the document.
  const [panelMounted, setPanelMounted] = React.useState(false);
  React.useLayoutEffect(() => {
    setPanelMounted(document.getElementById(ctx.id) !== null);
  });
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            // Filled while it shows (a ghost's expanded fill), outlined while hidden: one border
            // box in both, so nothing moves as it changes.
            variant={ctx.shown ? "ghost" : "outline"}
            size={page ? "default" : "sm"}
            aria-label={name}
            aria-expanded={ctx.shown}
            aria-controls={ctx.shown && panelMounted ? ctx.id : undefined}
            aria-haspopup={ctx.mode === "sheet" ? "dialog" : undefined}
            data-slot="record-panel-toggle"
            data-panel={ctx.id}
            data-placement={placement}
            className={cn(
              page
                ? "self-start sm:hidden"
                : ctx.phoneToggle === "page" && "max-sm:hidden",
              className,
            )}
            onClick={(event) => {
              onClick?.(event);
              if (!event.defaultPrevented) ctx.toggle();
            }}
            {...props}
          />
        }
      >
        <PanelRight />
        {page ? (
          <span>{word}</span>
        ) : (
          <ShellTopBarLabel>{word}</ShellTopBarLabel>
        )}
      </TooltipTrigger>
      <TooltipContent>
        {name}
        <Kbd aria-hidden="true">{formatShortcut(["mod", "."], os)}</Kbd>
      </TooltipContent>
    </Tooltip>
  );
}

/**
 * `RecordPanelPageToggle` — the phone's Details button under the record's header, which
 * `RecordLayoutMain` draws first in the main column when its provider says `phoneToggle="page"`;
 * nothing elsewhere (no provider, a peek, `phoneToggle="bar"`). Never placed by hand.
 *
 * @example
 * <div data-slot="record-layout-main"><RecordPanelPageToggle />…</div>
 */
export function RecordPanelPageToggle() {
  const ctx = React.useContext(PanelContext);
  if (ctx?.phoneToggle !== "page") return null;
  return <RecordPanelToggle placement="page" />;
}

/* ------------------------------------------------------------------------------------------------
 * Panel
 * ----------------------------------------------------------------------------------------------*/

/** Props for `RecordPanel`. */
/** Native `aside` props for `RecordPanel`, less its `id` (the provider's, which ▥ points at). */
export interface RecordPanelProps extends Omit<
  React.ComponentPropsWithRef<"aside">,
  "id"
> {
  /**
   * Its width where it docks or floats: `default` 320px, a record's details; `wide` 420px, a panel
   * a person works in, such as an agent's settings: with it `dockAt` is 75 or more, as 68 leaves less
   * than the 720px reading column.
   * @default "default"
   */
  width?: "default" | "wide";
}

/**
 * `RecordPanel` — the side panel itself, after `RecordLayoutMain` inside `RecordLayout`: an
 * `aside` of stacked `RecordPanelSection`s on the page's own ground, 320px (`w-panel`) or 420px (`width="wide"`), with one
 * hairline on its inner side and none at the top bar (COL-26, R1, R2). Start it with `RecordPanelDetails`. It docks from the
 * provider's `dockAt` of record width (68rem, 1088px, by default), floats over the page below that (Escape or a click on the page closes it, and focus
 * returns to ▥), and is a bottom sheet on a phone. Never on a list page: rows open in `Peek`.
 *
 * @example
 * <RecordPanel>
 *   <RecordPanelSection value="details" title="Details">…</RecordPanelSection>
 *   <RecordPanelSection value="files" title="Files" count={2}>…</RecordPanelSection>
 * </RecordPanel>
 */
export function RecordPanel({
  ref: refProp,
  width = "default",
  className,
  children,
  onTransitionEnd,
  ...props
}: RecordPanelProps) {
  const ctx = usePanel("RecordPanel");
  const ref = React.useRef<HTMLElement | null>(null);
  const refs = React.useMemo(
    () => mergeRefs<HTMLElement>(ref, refProp as React.Ref<HTMLElement>),
    [refProp],
  );
  const titleId = `${ctx.id}-title`;
  const { setDocked, mode, overlay, dismiss, dockAt } = ctx;
  const sheet = mode === "sheet";

  // Whether this record docks: its layout's own width, as the panel's container query reads it.
  React.useEffect(() => {
    const layout = ref.current?.closest("[data-slot='record-layout']");
    if (!layout) return;
    const observer = new ResizeObserver(([entry]) => {
      const rem =
        parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setDocked((entry?.contentRect.width ?? 0) >= dockAt * rem);
    });
    observer.observe(layout);
    return () => {
      observer.disconnect();
      setDocked(null);
    };
  }, [setDocked, sheet, dockAt]);

  // Floating over the page: it takes focus when it opens (unless a field in it already has it, a
  // comment box among them), and Escape or a click on the page closes it (never a click in a menu
  // or dialog it opened).
  const latestDismiss = React.useRef(dismiss);
  latestDismiss.current = dismiss;
  React.useEffect(() => {
    if (mode !== "overlay" || !overlay) return;
    const panel = ref.current;
    if (!panel?.contains(document.activeElement))
      panel?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || event.isComposing)
        return;
      if (document.querySelector(ESC_OWNERS)) return;
      if (isEditableTarget(event)) return;
      const active = document.activeElement;
      const layout = panel?.closest("[data-slot='record-layout']");
      if (active && active !== document.body && !layout?.contains(active))
        return;
      event.preventDefault();
      latestDismiss.current();
    };
    // A press anywhere outside it closes it: not in it, not on its ▥, and not in a popup (a menu,
    // a picker, a dialog) one of its rows opened. The press keeps the focus it gives.
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (!target || panel?.contains(target)) return;
      if (target.closest("[data-slot='record-panel-toggle']")) return;
      if (target.closest(POPUPS)) return;
      latestDismiss.current(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [mode, overlay]);

  const body = children;

  if (mode === "sheet")
    return (
      <PeekSheet
        // The page's own ground, as where it docks (COL-26), not the popover lift of a menu.
        className="bg-background [--drawer-bleed-background:var(--background)]"
        open={ctx.sheet}
        onOpenChange={(next) => {
          if (!next) ctx.setSheet(false);
        }}
        labelledBy={titleId}
      >
        <div
          {...(props as React.HTMLAttributes<HTMLDivElement>)}
          ref={refs as React.Ref<HTMLDivElement>}
          id={ctx.id}
          data-slot="record-panel"
          data-surface="sheet"
          className={cn("flex min-h-0 flex-1 flex-col", className)}
        >
          <div className="flex h-12 shrink-0 items-center gap-1 border-b ps-4 pe-2">
            <h2
              id={titleId}
              className="min-w-0 flex-1 truncate text-sm font-semibold"
            >
              {ctx.label}
            </h2>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Close ${ctx.label.toLowerCase()}`}
              onClick={() => ctx.setSheet(false)}
            >
              <X />
            </Button>
          </div>
          <div className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {body}
          </div>
        </div>
      </PeekSheet>
    );

  // Drawn while it can show: open where it docks (the server draws it, so nothing moves on
  // hydration), or floating. A remembered open on a record too narrow to dock stays empty.
  const rendered = ctx.overlay || (ctx.open && ctx.docked !== false);
  return (
    <aside
      {...props}
      ref={refs}
      id={ctx.id}
      aria-label={ctx.label}
      tabIndex={-1}
      data-slot="record-panel"
      data-surface={mode === "overlay" ? "overlay" : "docked"}
      data-dock={ctx.dockAt}
      data-open={ctx.open ? "" : undefined}
      data-overlay={ctx.overlay ? "" : undefined}
      data-motion={ctx.motion && ctx.shown ? "enter" : undefined}
      onTransitionEnd={(event) => {
        onTransitionEnd?.(event);
        if (event.target === event.currentTarget) ctx.clearMotion();
      }}
      className={cn(
        // The page's own ground, set off from the work by one hairline on its inner side (COL-26,
        // reaffirmed 16-12-2026: the panel keeps the ground it had, never the surface step). The
        // top and the frame's edge stay flush, with no line (R2).
        "relative hidden min-h-0 shrink-0 flex-col overflow-x-hidden overflow-y-auto overscroll-contain border-s bg-background text-foreground outline-none",
        // From `dockAt` of record width it docks: in the flow, as tall as the record, while open.
        // Narrower, ▥ floats it over the page, edge to edge under the bar, on the same ground with
        // its hairline and a shadow over the work it covers.
        // A person's open or close: docked, its width grows from and shrinks to the edge in a View
        // Transition (`dockedChange`; this CSS motion only where the browser has none); floating,
        // it slides in from the edge. Never on load; reduced motion: none.
        "data-[motion=enter]:transition-[width,translate,opacity] data-[motion=enter]:duration-panel data-[motion=enter]:ease-enter data-[motion=enter]:starting:opacity-0",
        width === "wide" ? "w-105" : "w-panel",
        DOCK_CLASSES[ctx.dockAt],
        className,
      )}
    >
      {rendered ? body : null}
    </aside>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Sections
 * ----------------------------------------------------------------------------------------------*/

/** Props for `RecordPanelSection`. */
export interface RecordPanelSectionProps extends Omit<
  React.ComponentPropsWithRef<"section">,
  "title"
> {
  /** The section's key: its fold is remembered under it ("details", "files"). */
  value: string;
  /** Its title, e.g. "Files". */
  title: React.ReactNode;
  /** A muted count after the title (files, attendees, comments). @default undefined */
  count?: number;
  /** One action at the header's end, shown on hover or focus: a `RecordPanelAction`. @default undefined */
  action?: React.ReactNode;
  /** Whether it starts open when no fold is remembered for it. @default true */
  defaultOpen?: boolean;
}

/**
 * `RecordPanelSection` — one stacked section: a 40px header (title, muted count, then the fold
 * chevron — "Files 4 ⌄" — and an optional action on hover) over its rows, 16px in from the panel's
 * edges, with a hairline under it (COL-26). Its rows are a `PropertyList variant="panel"` (key and value) or a `RecordPanelList`.
 *
 * @example
 * <RecordPanelSection value="files" title="Files" count={1} action={<RecordPanelAction label="Add file" onClick={add} />}>
 *   <RecordPanelList><RecordPanelItem detail="1.2 MB">Strada-90W.pdf</RecordPanelItem></RecordPanelList>
 * </RecordPanelSection>
 */
export function RecordPanelSection({
  value,
  title,
  count,
  action,
  defaultOpen = true,
  className,
  children,
  ...props
}: RecordPanelSectionProps) {
  const panel = React.useContext(PanelContext);
  const [own, setOwn] = React.useState(defaultOpen);
  const open = panel ? (panel.sections[value] ?? defaultOpen) : own;
  const headingId = React.useId();
  // On a phone the panel is a sheet titled with the panel's name ("Details"): the section of the
  // same name drops its own header, so the sheet never says "Details" twice. It stays open.
  if (
    panel?.mode === "sheet" &&
    typeof title === "string" &&
    title === panel.label
  )
    return (
      <section
        data-slot="record-panel-section"
        data-value={value}
        aria-labelledby={`${panel.id}-title`}
        className={cn(
          "flex min-w-0 shrink-0 flex-col gap-0.5 px-4 pt-3 pb-3",
          className,
        )}
        {...props}
      >
        {children}
      </section>
    );
  return (
    <Collapsible
      open={open}
      onOpenChange={(next) =>
        panel ? panel.setSection(value, next) : setOwn(next)
      }
      render={
        <section
          data-slot="record-panel-section"
          data-value={value}
          aria-labelledby={headingId}
          className={cn(
            "group/record-panel-section flex min-w-0 shrink-0 flex-col border-b",
            className,
          )}
          {...props}
        />
      }
    >
      <div
        data-slot="record-panel-section-header"
        className="flex h-10 min-w-0 items-center gap-1 px-2"
      >
        <h3 className="flex min-w-0 flex-1 text-sm font-semibold">
          <CollapsibleTrigger
            data-slot="record-panel-section-trigger"
            data-disclosure=""
            className="group/fold state-layer flex h-8 min-w-0 flex-1 items-center gap-1.5 rounded-item px-2 text-start outline-none"
          >
            <span id={headingId} className="min-w-0 truncate">
              {title}
            </span>
            {count !== undefined ? (
              <>
                {/* A real space, so the name reads "Files 2", not "Files2". */}{" "}
                <span className="text-xs font-normal text-muted-foreground tabular-nums">
                  {count}
                </span>
              </>
            ) : null}
            {/* After the name and count ("Files 4 ⌄"): pointing on while folded, down while open. */}
            <ChevronRight
              aria-hidden
              data-slot="record-panel-section-chevron"
              className="size-3 shrink-0 text-muted-foreground transition-transform duration-state group-data-panel-open/fold:rotate-90 rtl:rotate-180 rtl:group-data-panel-open/fold:rotate-90"
            />
          </CollapsibleTrigger>
        </h3>
        {action ? (
          <div
            data-slot="record-panel-section-action"
            className="flex shrink-0 items-center opacity-0 transition-opacity duration-state group-focus-within/record-panel-section:opacity-100 group-hover/record-panel-section:opacity-100 has-data-popup-open:opacity-100 pointer-coarse:opacity-100"
          >
            {action}
          </div>
        ) : null}
      </div>
      <CollapsibleContent
        data-slot="record-panel-section-content"
        className="flex min-w-0 flex-col gap-0.5 px-4 pb-3"
      >
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
}

/** Props for `RecordPanelDetails`: a section's, less its key and title. */
export type RecordPanelDetailsProps = Omit<
  RecordPanelSectionProps,
  "value" | "title"
> & {
  /** The title; every record type says "Details" (R3). @default "Details" */
  title?: React.ReactNode;
};

/**
 * `RecordPanelDetails` — the panel's first section on every record type: "Details", the record's
 * facts as a `PropertyList variant="panel"`, remembered under the value `details`.
 *
 * @example
 * <RecordPanel><RecordPanelDetails><PropertyList variant="panel">…</PropertyList></RecordPanelDetails>…</RecordPanel>
 */
export function RecordPanelDetails({
  title = "Details",
  ...props
}: RecordPanelDetailsProps) {
  return <RecordPanelSection value="details" title={title} {...props} />;
}

/** Props for `RecordPanelSkeleton`. */
export interface RecordPanelSkeletonProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /** How many fact rows. @default 5 */
  rows?: number;
}

/**
 * `RecordPanelSkeleton` — the record panel's facts while they load (API-67, DS-2.31): `rows`
 * label-and-value bars on the lines and in the columns of the panel's facts (30px apart, the values
 * 128px in), as uneven as real ones, hidden from assistive technology. Put
 * it where the facts go, usually inside `RecordPanelDetails`.
 *
 * @example
 * <RecordPanelDetails><RecordPanelSkeleton /></RecordPanelDetails>
 */
export function RecordPanelSkeleton({
  rows = 5,
  className,
  ...props
}: RecordPanelSkeletonProps) {
  return (
    <div
      aria-hidden
      data-slot="record-panel-skeleton"
      className={cn("grid", className)}
      {...props}
    >
      {Array.from({ length: Math.max(0, rows) }, (_, i) => (
        <div
          key={i}
          className="grid h-7.5 grid-cols-[--spacing(28)_minmax(0,1fr)] items-center gap-x-4"
        >
          <Skeleton
            className={cn("h-3.5", ["w-14", "w-20", "w-10", "w-24"][i % 4])}
          />
          <Skeleton
            className={cn(
              "h-3.5",
              ["w-3/5", "w-2/5", "w-4/5", "w-1/2", "w-1/3"][i % 5],
            )}
          />
        </div>
      ))}
    </div>
  );
}

/** Props for `RecordPanelAction`. */
export interface RecordPanelActionProps extends Omit<
  React.ComponentPropsWithRef<typeof Button>,
  "children" | "variant" | "size"
> {
  /** The tooltip and the accessible name, e.g. "Add file". */
  label: string;
  /** The icon. @default <Plus /> */
  icon?: React.ReactNode;
}

/**
 * `RecordPanelAction` — a section header's one action: a 24px ghost icon button with a tooltip,
 * shown while the section is hovered or focused (always on touch). Pass `render={<a href="…" />}`
 * with `nativeButton={false}` for a link.
 *
 * @example
 * <RecordPanelAction label="Add file" onClick={add} />
 */
export function RecordPanelAction({
  label,
  icon = <Plus />,
  ...props
}: RecordPanelActionProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={label}
            data-slot="record-panel-action"
            {...props}
          />
        }
      >
        {icon}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Rows
 * ----------------------------------------------------------------------------------------------*/

/** Native list props for `RecordPanelList`. */
export type RecordPanelListProps = React.ComponentPropsWithRef<"ul">;

/**
 * `RecordPanelList` — a section's list of records (files, contacts, related tasks): rows whose
 * hover runs 8px past the text on both sides, with the item radius.
 *
 * @example
 * <RecordPanelList><RecordPanelItem detail="Blocks">#131 Product master export</RecordPanelItem></RecordPanelList>
 */
export function RecordPanelList({ className, ...props }: RecordPanelListProps) {
  return (
    <ul
      role="list"
      data-slot="record-panel-list"
      className={cn("-mx-2 flex min-w-0 flex-col gap-0.5", className)}
      {...props}
    />
  );
}

/** Props for `RecordPanelItem`. */
export interface RecordPanelItemProps extends Omit<
  useRender.ComponentProps<"div">,
  "children"
> {
  /** A leading 16px icon or 20px avatar. @default undefined */
  icon?: React.ReactNode;
  /** The muted trailing detail: a size, a relation, a role, a time. @default undefined */
  detail?: React.ReactNode;
  /**
   * One trailing action (a 24px ghost icon button: ×, ⋯) shown on hover, on focus within the row
   * or while its menu is open, always on touch. It takes the detail's place rather than a column
   * of its own: at rest the row's end is the detail, on hover the action. It sits beside the row's
   * link or button, never inside it. @default undefined
   */
  action?: React.ReactNode;
  /** The row's text; it truncates. @default undefined */
  children?: React.ReactNode;
}

/**
 * `RecordPanelItem` — one row of a `RecordPanelList`: an optional icon, the text (truncating) and
 * a muted trailing detail, at least 30px tall. Pass `render` (a link or a button) for a row that
 * opens something: it then takes the hover and pressed layers.
 *
 * @example
 * <RecordPanelItem render={<a href="/files/1" />} icon={<FileText />} detail="420 KB">Rate contract.pdf</RecordPanelItem>
 * <RecordPanelItem icon={<PersonAvatar person={me} size="xs" />} detail="Created" action={<Button variant="ghost" size="icon-xs" aria-label="Stop watching"><X /></Button>}>You</RecordPanelItem>
 */
export function RecordPanelItem({
  icon,
  detail,
  action,
  className,
  children,
  render,
  ...props
}: RecordPanelItemProps) {
  const hasAction = action !== undefined && action !== null && action !== false;
  const row = useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        className: cn(
          // As wide as the list, also when it is rendered as a button.
          "flex min-h-7.5 w-full min-w-0 items-center gap-2 rounded-item px-2 text-start text-sm text-foreground no-underline outline-none [&_svg]:shrink-0 [&_svg]:text-muted-foreground [&_svg:not([class*='size-'])]:size-4",
          render !== undefined && "state-layer cursor-pointer",
          // While the action shows, the row's end makes room for it (the detail steps aside).
          hasAction && shownAction("pe-8"),
          className,
        ),
        children: (
          <>
            {icon}
            <span className="min-w-0 flex-1 truncate">{children}</span>
            {detail !== undefined && detail !== null ? (
              <span
                data-slot="record-panel-item-detail"
                className={cn(
                  "max-w-1/2 min-w-0 shrink-0 truncate text-xs text-muted-foreground tabular-nums",
                  hasAction && HIDDEN_DETAIL,
                )}
              >
                {detail}
              </span>
            ) : null}
          </>
        ),
      },
      props,
    ),
    state: { slot: "record-panel-item" },
  });
  return (
    <li
      data-slot="record-panel-list-item"
      className={cn("min-w-0", hasAction && "group/record-panel-item relative")}
    >
      {row}
      {hasAction ? (
        <span
          data-slot="record-panel-item-action"
          className={cn(
            "absolute inset-y-0 end-1 flex items-center opacity-0 transition-opacity duration-state",
            shownAction("opacity-100"),
          )}
        >
          {action}
        </span>
      ) : null}
    </li>
  );
}

/**
 * The states a row shows its action in: hovered, focus inside it, its menu open, or a touch
 * screen (no hover to reveal it). Tailwind needs each class written out whole.
 */
function shownAction(shown: "pe-8" | "opacity-100") {
  return shown === "pe-8"
    ? "group-hover/record-panel-item:pe-8 group-focus-within/record-panel-item:pe-8 group-has-aria-expanded/record-panel-item:pe-8 pointer-coarse:pe-8"
    : "group-hover/record-panel-item:opacity-100 group-focus-within/record-panel-item:opacity-100 group-has-aria-expanded/record-panel-item:opacity-100 pointer-coarse:opacity-100";
}

/** The detail gives the action its place, but stays on touch, where the action always shows. */
const HIDDEN_DETAIL =
  "pointer-fine:group-hover/record-panel-item:hidden pointer-fine:group-focus-within/record-panel-item:hidden pointer-fine:group-has-aria-expanded/record-panel-item:hidden";

/** Native paragraph props for `RecordPanelEmpty`. */
export type RecordPanelEmptyProps = React.ComponentPropsWithRef<"p">;

/**
 * `RecordPanelEmpty` — a section's one-line empty state: the one `Empty` at `inline`.
 * @deprecated Use `<Empty tier="inline" title="No files yet" />`. Retired in R2.
 * @example <RecordPanelEmpty>No files yet</RecordPanelEmpty>
 */
export function RecordPanelEmpty({
  className,
  children,
  ...props
}: RecordPanelEmptyProps) {
  return (
    <Empty
      tier="inline"
      data-slot="record-panel-empty"
      title={children}
      className={cn("py-1.5", className)}
      {...(props as React.ComponentProps<"div">)}
    />
  );
}

/* ------------------------------------------------------------------------------------------------
 * PageActions — the page bar's right cluster as typed slots (UI ground rules P1, R2; API-50):
 *
 *   [members] · [Share] · [Watch] · [☆] · [⋯] · [▥]
 *
 * Each slot is one prop, each optional, and the order is the part's, never the page's: a page
 * names what it has and cannot pass a free-form cluster or reorder it. Every control is 28px and
 * ghost but ▥ and its word, outlined while the panel is hidden — `PageShareButton`, `PageWatchToggle` and `PageFavoriteToggle` are the bar's own shapes,
 * the members slot takes one `MembersStack`, the menu one ⋯ trigger (only with two or
 * more actions, P3), and the panel slot one `RecordPanelToggle`. On a phone the panel toggle stays
 * in the bar and opens the record's Details sheet, unless the provider puts it under the header
 * (`phoneToggle="page"`).
 * ----------------------------------------------------------------------------------------------*/

/** Props for `PageActions`: one prop per slot, in the bar's fixed order. */
export interface PageActionsProps {
  /** Who has access: one `MembersStack`. @default undefined */
  members?: React.ReactNode;
  /**
   * Share: one `PageShareButton`, which always opens the `ShareDialog`; or, on a page with nothing
   * to share but its address, one `PageCopyLinkButton` ("Copy link"). @default undefined
   */
  share?: React.ReactNode;
  /** Watch, where the record has one: one `PageWatchToggle`. @default undefined */
  watch?: React.ReactNode;
  /** ☆: one `PageFavoriteToggle`. @default undefined */
  favorite?: React.ReactNode;
  /** ⋯: the record's menu, only when it holds two or more actions (P3). @default undefined */
  menu?: React.ReactNode;
  /** ▥: the record's `RecordPanelToggle`, always last (R2). @default undefined */
  panelToggle?: React.ReactNode;
}

/**
 * `PageActions` — the page bar's right cluster, rendered inside `ShellTopBar` (or a peek's
 * header): members · Share · Watch · ☆ · ⋯ · ▥, whichever the record has, always in that order.
 *
 * @example
 * <ShellTopBar>
 *   <ShellTopBarTitle>Q3 pricing</ShellTopBarTitle>
 *   <PageActions
 *     members={<MembersStack people={members} />}
 *     share={<PageShareButton onClick={openShare} />}
 *     watch={<PageWatchToggle pressed={watching} onPressedChange={setWatching} />}
 *     favorite={<PageFavoriteToggle pressed={starred} onPressedChange={setStarred} />}
 *     menu={<DropdownMenu>…</DropdownMenu>}
 *     panelToggle={<RecordPanelToggle />}
 *   />
 * </ShellTopBar>
 */
export function PageActions({
  members,
  share,
  watch,
  favorite,
  menu,
  panelToggle,
}: PageActionsProps) {
  return (
    <>
      {members != null ? (
        <ShellTopBarMembers>{members}</ShellTopBarMembers>
      ) : null}
      {share != null ? <ShellTopBarShare>{share}</ShellTopBarShare> : null}
      {watch != null ? <ShellTopBarWatch>{watch}</ShellTopBarWatch> : null}
      {favorite != null ? (
        <ShellTopBarFavorite>{favorite}</ShellTopBarFavorite>
      ) : null}
      {menu != null ? <ShellTopBarMore>{menu}</ShellTopBarMore> : null}
      {panelToggle != null ? (
        // On a phone ▥ stays (it opens the Details sheet), without the divider before it.
        <ShellTopBarPanel className="max-sm:flex max-sm:before:hidden">
          {panelToggle}
        </ShellTopBarPanel>
      ) : null}
    </>
  );
}

/** Props for `PageShareButton` — a ghost `Button`'s, less what the bar fixes. */
export interface PageShareButtonProps extends Omit<
  React.ComponentPropsWithRef<typeof Button>,
  "variant" | "size" | "children"
> {
  /**
   * Who can open the item, which picks the icon: `private` (only you: a lock), `shared` (people or
   * groups: no icon beside the word, since the members slot shows who; a narrow bar, which hides
   * the word, shows people instead, so the button is never blank), `public` (anyone with the link:
   * a globe). A lock never sits on a shared page.
   * @default "private"
   */
  access?: "private" | "shared" | "public";
  /** Overrides the icon `access` picks. @default undefined */
  icon?: React.ReactNode;
  /** The label; a narrow bar shows the icon alone. @default "Share" */
  label?: string;
}

/**
 * `PageShareButton` — Share in the page bar: a 28px ghost button with the access icon and "Share"
 * (the icon alone when the bar is narrow). It always opens the `ShareDialog` (who has access,
 * invite, the link): a page with only a link to give uses `PageCopyLinkButton` instead, never a
 * "Share" that copies. Never holds avatars: who has access is the members slot.
 *
 * @example
 * <PageShareButton onClick={() => setSharing(true)} />
 */
export function PageShareButton({
  access = "private",
  icon: iconProp,
  label = "Share",
  className,
  ...props
}: PageShareButtonProps) {
  const icon =
    iconProp ??
    (access === "private" ? (
      <Lock />
    ) : access === "public" ? (
      <Globe />
    ) : (
      // Only where the bar hides the word (`ShellTopBarLabel`): an empty ghost button otherwise.
      <UsersRound aria-hidden className="@xl/shell-topbar:hidden" />
    ));
  return (
    <Button
      variant="ghost"
      size="sm"
      data-slot="page-share-button"
      data-access={access}
      aria-label={label}
      className={className}
      {...props}
    >
      {icon}
      <ShellTopBarLabel>{label}</ShellTopBarLabel>
    </Button>
  );
}

/** Props for `PageCopyLinkButton` — a ghost `Button`'s, less what the bar fixes. */
export interface PageCopyLinkButtonProps extends Omit<
  React.ComponentPropsWithRef<typeof Button>,
  "variant" | "size" | "children" | "value"
> {
  /** The address to copy. @default the page's own address (`location.href`) */
  href?: string;
  /** Called with the address once it is on the clipboard (a toast, say). @default undefined */
  onCopied?: (href: string) => void;
  /** The name and the tooltip. @default "Copy link" */
  label?: string;
  /** Spoken, and the tooltip, once it has copied. @default "Link copied" */
  copiedLabel?: string;
}

/**
 * `PageCopyLinkButton` — the Share slot's control on a page with nothing to share but its address
 * (a settings page, a report): a 28px ghost icon button named and tooltipped "Copy link" that
 * copies the address, swaps its link for a check for a moment and says "Link copied". It never
 * wears the "Share" label: Share opens the Share dialog.
 *
 * @example
 * <PageActions share={<PageCopyLinkButton onCopied={() => toast.add({ title: "Link copied" })} />} />
 */
export function PageCopyLinkButton({
  href,
  onCopied,
  label = "Copy link",
  copiedLabel = "Link copied",
  onClick,
  className,
  ...props
}: PageCopyLinkButtonProps) {
  const [copied, setCopied] = React.useState(false);
  const { announce, Announcer } = useAnnouncer();
  React.useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            data-slot="page-copy-link"
            data-copied={copied ? "" : undefined}
            aria-label={copied ? copiedLabel : label}
            className={className}
            onClick={async (event) => {
              onClick?.(event);
              if (event.defaultPrevented) return;
              const url = href ?? window.location.href;
              try {
                await navigator.clipboard.writeText(url);
              } catch {
                // Denied or insecure: no false "copied".
                return;
              }
              setCopied(true);
              announce(copiedLabel);
              onCopied?.(url);
            }}
            {...props}
          />
        }
      >
        {copied ? (
          <Check aria-hidden className="motion-pop-in" />
        ) : (
          <Link2 aria-hidden />
        )}
        <Announcer />
      </TooltipTrigger>
      <TooltipContent>{copied ? copiedLabel : label}</TooltipContent>
    </Tooltip>
  );
}

/** Props shared by the bar's two toggles. */
export interface PageToggleProps extends Omit<
  React.ComponentPropsWithRef<typeof Toggle>,
  "variant" | "size" | "children" | "pressed" | "onPressedChange"
> {
  /** Whether it is on. */
  pressed: boolean;
  /** Called with the next state. @default undefined */
  onPressedChange?: (pressed: boolean) => void;
  /** The tooltip: `[off, on]`. @default the part's words */
  hints?: readonly [string, string];
}

function BarToggle({
  name,
  hints,
  pressed,
  onPressedChange,
  className,
  children,
  ...props
}: Omit<PageToggleProps, "hints"> & {
  name: string;
  hints: readonly [string, string];
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Toggle
            variant="bare"
            size="sm"
            aria-label={name}
            pressed={pressed}
            onPressedChange={(next) => onPressedChange?.(next)}
            className={cn("size-7 min-w-7 px-0", className)}
            {...props}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>{pressed ? hints[1] : hints[0]}</TooltipContent>
    </Tooltip>
  );
}

/**
 * `PageWatchToggle` — the bar's Watch bell, a 28px ghost toggle: the ringing bell, filled, while
 * watching; no pressed fill.
 *
 * @example
 * <PageWatchToggle pressed={watching} onPressedChange={setWatching} />
 */
export function PageWatchToggle({
  hints = [
    "Watch to get comments and updates",
    "Watching: comments and updates reach you",
  ],
  ...props
}: PageToggleProps) {
  return (
    <BarToggle name="Watch" hints={hints} data-slot="page-watch" {...props}>
      {props.pressed ? (
        <BellRing aria-hidden className="fill-foreground text-foreground" />
      ) : (
        <Bell aria-hidden />
      )}
    </BarToggle>
  );
}

/**
 * `PageFavoriteToggle` — the bar's ☆, a 28px ghost toggle: a gold star while in Favourites; no
 * pressed fill.
 *
 * @example
 * <PageFavoriteToggle pressed={starred} onPressedChange={setStarred} />
 */
export function PageFavoriteToggle({
  hints = ["Add to Favourites", "In Favourites"],
  ...props
}: PageToggleProps) {
  return (
    <BarToggle
      name="Favourite"
      hints={hints}
      data-slot="page-favorite"
      {...props}
    >
      {props.pressed ? (
        <Star
          aria-hidden
          data-icon-tone=""
          className="fill-warning text-warning"
        />
      ) : (
        <Star aria-hidden />
      )}
    </BarToggle>
  );
}
