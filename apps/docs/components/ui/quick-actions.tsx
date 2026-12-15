// @vegastack quick-actions@0.166.1 sha256-uQqqLq1IhPKnc96STvw+XeasipoOfsvl0Q4vhy8fTZc=

"use client";

import * as React from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cn } from "@vegastack/design";
import { SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppLink } from "@/components/ui/link-provider";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetSection,
  SheetSectionLabel,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { SortableList } from "@/components/ui/sortable-list";
import { Switch } from "@/components/ui/switch";
import { useRovingFocus } from "@/components/ui/use-roving-focus";
import { useIsMobile } from "@/components/ui/use-mobile";
import type { DragReorderMove } from "@/components/ui/use-drag-reorder";

/* ---
Each person's quick actions on Home: a row of cards that scrolls sideways with Edit always last,
and the sheet where they switch actions on and order them. The parts hold no data: the host
passes the actions the person can use, the keys on Home in order, and saves the order on Done.

The row is one Tab stop (←/→ move between cards, Home/End jump to the ends), scrolls with snap
and edge fades. With no actions on Home the row is the Edit card alone.

The editor keeps a draft, started from `value` each time it opens: switching and dragging change
only the draft; Done hands the On Home keys in order to `onDone` once, and closes when it
resolves. A rejection keeps the sheet open with the draft and the host's `error` above Done.
Closing without Done drops the draft.
--- */

const CARD =
  "relative flex min-h-23 shrink-0 snap-start flex-col rounded-tile text-foreground no-underline transition-colors state-layer hover:no-underline focus-visible:no-underline data-disabled:opacity-50 aria-disabled:opacity-50";

/** Props accepted by `QuickActionCard`. */
export interface QuickActionCardProps {
  /** The action's icon (decorative). */
  icon: React.ReactNode;
  /** The action's name — the card's accessible name. */
  label: string;
  /**
   * One quiet line under the label — the record the action is for ("Hotel Pune").
   * @default undefined
   */
  sublabel?: string;
  /**
   * Called when the card is chosen. Ignored when `href` is set.
   * @default undefined
   */
  onSelect?: () => void;
  /**
   * Where the card goes — an in-app link through `LinkProvider`.
   * @default undefined
   */
  href?: string;
  /**
   * The action can't be used right now.
   * @default false
   */
  disabled?: boolean;
  /** Extra classes for the card. @default undefined */
  className?: string;
  /** Ref to the card element. @default undefined */
  ref?: React.Ref<HTMLElement>;
  /** The card's tab stop — the row sets it for its roving focus. @default undefined */
  tabIndex?: number;
  /** Called when the card takes focus. @default undefined */
  onFocus?: () => void;
}

/**
 * `QuickActionCard` — one quick action: a 104px muted tile, 92px tall or as tall as its row, with its icon top-left and its label
 * (and an optional second line) at the bottom. A button with `onSelect`, a link with `href`.
 *
 * @example
 * <QuickActionCard icon={<SquarePen />} label="Log activity" onSelect={openLog} />
 */
export function QuickActionCard({
  icon,
  label,
  sublabel,
  onSelect,
  href,
  disabled = false,
  className,
  ref,
  tabIndex,
  onFocus,
}: QuickActionCardProps) {
  const content = (
    <>
      <span
        aria-hidden="true"
        className="flex text-foreground [&_svg]:size-5 [&_svg]:shrink-0"
      >
        {icon}
      </span>
      <span className="mt-auto flex min-w-0 flex-col text-start">
        <span
          data-slot="quick-action-card-label"
          // Two lines before it truncates: a row's tiles stretch to the tallest, so "Log site visit"
          // reads whole and every tile in the row keeps one height.
          className="line-clamp-2 text-sm font-medium wrap-break-word"
        >
          {label}
        </span>
        {sublabel ? (
          <span
            data-slot="quick-action-card-sublabel"
            className="truncate text-xs text-muted-foreground"
          >
            {sublabel}
          </span>
        ) : null}
      </span>
    </>
  );
  const shared = {
    "data-slot": "quick-action-card",
    title: sublabel ? `${label} · ${sublabel}` : label,
    tabIndex,
    onFocus,
    className: cn(CARD, "w-26 gap-2 bg-state-tile p-3", className),
  };
  if (href && !disabled)
    return (
      <AppLink
        {...shared}
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
      >
        {content}
      </AppLink>
    );
  return (
    <ButtonPrimitive
      {...shared}
      ref={ref as React.Ref<HTMLButtonElement>}
      disabled={disabled}
      focusableWhenDisabled
      onClick={onSelect}
    >
      {content}
    </ButtonPrimitive>
  );
}

/** One action in a `QuickActionRow`. */
export interface QuickAction {
  /** Stable key — the action's key in the person's stored order. */
  key: string;
  /** The action's icon. */
  icon: React.ReactNode;
  /** The action's name. */
  label: string;
  /** One quiet line under the label. @default undefined */
  sublabel?: string;
  /** Called when the card is chosen. @default undefined */
  onSelect?: () => void;
  /** Where the card goes. @default undefined */
  href?: string;
  /** The action can't be used right now. @default false */
  disabled?: boolean;
}

/** The words `QuickActionRow` shows. */
export interface QuickActionRowLabels {
  /** The row's accessible name. */
  row: string;
  /** The Edit card. */
  edit: string;
}

const ROW_LABELS: QuickActionRowLabels = {
  row: "Quick actions",
  edit: "Edit",
};

/** Props accepted by `QuickActionRow`. */
export interface QuickActionRowProps {
  /** The person's actions on Home, in their order. */
  actions: QuickAction[];
  /** Opens the editor — the Edit card at the end of the row. */
  onEdit: () => void;
  /**
   * Three card-sized skeletons and the Edit card while the actions load.
   * @default false
   */
  loading?: boolean;
  /** Replace any of the words (`QuickActionRowLabels`). @default undefined */
  labels?: Partial<QuickActionRowLabels>;
  /** Extra classes for the row. @default undefined */
  className?: string;
}

const ROW_KEYS = new Set(["ArrowLeft", "ArrowRight", "Home", "End"]);

/**
 * `QuickActionRow` — a person's quick actions as a row of cards that scrolls sideways with snap,
 * Edit always last. With no actions it is the Edit card alone. One Tab stop: ←/→ move between
 * cards, Enter chooses.
 *
 * @example
 * <QuickActionRow
 *   actions={[{ key: "log", icon: <SquarePen />, label: "Log activity", onSelect: openLog }]}
 *   onEdit={() => setEditing(true)}
 * />
 */
export function QuickActionRow({
  actions,
  onEdit,
  loading = false,
  labels: labelsProp,
  className,
}: QuickActionRowProps) {
  const labels = { ...ROW_LABELS, ...labelsProp };
  const shown = loading ? [] : actions;
  const nav = useRovingFocus({ orientation: "both", count: shown.length + 1 });
  return (
    <div
      role="group"
      data-slot="quick-action-row"
      data-loading={loading ? "" : undefined}
      aria-label={labels.row}
      aria-busy={loading || undefined}
      onKeyDown={(event) => {
        if (ROW_KEYS.has(event.key)) nav.handleKeyDown(event);
      }}
      // L17: the edge fade reaches full size within 16px of scroll, so a row that runs past by only
      // a few px still fades instead of cutting its last tile hard.
      className={cn(
        "relative flex w-full min-w-0 snap-x gap-2 overflow-x-auto overflow-y-hidden overscroll-x-contain scroll-fade-x [--scroll-fade-reveal:--spacing(4)] scrollbar-none",
        className,
      )}
    >
      {loading
        ? Array.from({ length: 3 }, (_, index) => (
            <Skeleton
              key={index}
              data-slot="quick-action-card-skeleton"
              className="h-23 w-26 shrink-0 rounded-tile"
            />
          ))
        : shown.map((action, index) => (
            <QuickActionCard
              key={action.key}
              icon={action.icon}
              label={action.label}
              sublabel={action.sublabel}
              onSelect={action.onSelect}
              href={action.href}
              disabled={action.disabled}
              {...nav.getItemProps(index)}
            />
          ))}
      <ButtonPrimitive
        data-slot="quick-action-edit"
        onClick={onEdit}
        {...nav.getItemProps(shown.length)}
        className={cn(
          CARD,
          "w-18 items-center justify-center gap-1.5 border border-dashed border-border text-muted-foreground hover:text-foreground",
        )}
      >
        <SlidersHorizontal aria-hidden="true" className="size-4" />
        <span className="text-xs font-medium">{labels.edit}</span>
      </ButtonPrimitive>
    </div>
  );
}

/** One action the person can put on Home, in `QuickActionsEditor`. */
export interface QuickActionOption {
  /** Stable key — what `value` and `onDone` carry. */
  key: string;
  /** The action's icon. */
  icon: React.ReactNode;
  /** The action's name. */
  label: string;
  /** One quiet line under the label. @default undefined */
  sublabel?: string;
}

/** The words `QuickActionsEditor` shows. */
export interface QuickActionsEditorLabels {
  /** The sheet's title. */
  title: string;
  /** The group of actions on Home. */
  onHome: string;
  /** The group of actions not on Home. */
  more: string;
  /** The button that saves and closes. */
  done: string;
}

const EDITOR_LABELS: QuickActionsEditorLabels = {
  title: "Quick actions",
  onHome: "On Home",
  more: "More",
  done: "Done",
};

/** Props accepted by `QuickActionsEditor`. */
export interface QuickActionsEditorProps {
  /** Whether the sheet is open. */
  open: boolean;
  /** Called when the sheet asks to open or close. */
  onOpenChange: (open: boolean) => void;
  /** Every action the person can use — only those. */
  actions: QuickActionOption[];
  /** The keys on Home, in order — the saved order the draft starts from. */
  value: string[];
  /**
   * Saves the On Home keys in order. Called once per Done; the sheet closes when it resolves
   * and stays open with the draft when it rejects.
   */
  onDone: (keys: string[]) => Promise<void>;
  /**
   * The host's message when saving failed, shown above Done.
   * @default undefined
   */
  error?: string;
  /** Replace any of the words (`QuickActionsEditorLabels`). @default undefined */
  labels?: Partial<QuickActionsEditorLabels>;
}

function byLabel(a: QuickActionOption, b: QuickActionOption) {
  return a.label.localeCompare(b.label);
}

function applyMove(keys: string[], { id, to }: DragReorderMove): string[] {
  const next = keys.filter((key) => key !== id);
  next.splice(to.index, 0, id);
  return next;
}

/**
 * `QuickActionsEditor` — the sheet where a person chooses their quick actions: On Home in their
 * order (drag to reorder, switch off to move to More) and More in alphabetical order (switch on to
 * add to the end of On Home). A bottom sheet on a phone, a side sheet on a wider screen.
 *
 * @example
 * <QuickActionsEditor
 *   open={editing}
 *   onOpenChange={setEditing}
 *   actions={available}
 *   value={onHome}
 *   onDone={(keys) => saveQuickActions(keys)}
 *   error={saveError}
 * />
 */
export function QuickActionsEditor({
  open,
  onOpenChange,
  actions,
  value,
  onDone,
  error,
  labels: labelsProp,
}: QuickActionsEditorProps) {
  const labels = { ...EDITOR_LABELS, ...labelsProp };
  const phone = useIsMobile();
  const byKey = React.useMemo(
    () => new Map(actions.map((action) => [action.key, action])),
    [actions],
  );
  const [draft, setDraft] = React.useState<string[]>(value);
  const [wasOpen, setWasOpen] = React.useState(open);
  const [pending, setPending] = React.useState(false);
  // Each opening is its own session and starts from what is saved; a save still running from an
  // earlier session neither closes this one nor holds its Done.
  const [session, setSession] = React.useState(0);
  const sessionRef = React.useRef(session);
  React.useEffect(() => {
    sessionRef.current = session;
  }, [session]);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setDraft(value);
      setSession((n) => n + 1);
      setPending(false);
    }
  }

  const onHome = draft
    .map((key) => byKey.get(key))
    .filter((action): action is QuickActionOption => action !== undefined);
  const onHomeKeys = new Set(onHome.map((action) => action.key));
  const more = actions
    .filter((action) => !onHomeKeys.has(action.key))
    .sort(byLabel);

  // A switch moves its row to the other group; focus follows it there.
  const switches = React.useRef(new Map<string, HTMLElement>());
  const [refocus, setRefocus] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (refocus === null) return;
    switches.current.get(refocus)?.focus();
    setRefocus(null);
  }, [refocus]);

  const toggle = (key: string, on: boolean) => {
    setDraft((keys) =>
      on
        ? [...keys.filter((k) => k !== key), key]
        : keys.filter((k) => k !== key),
    );
    setRefocus(key);
  };

  const done = async () => {
    if (pending) return;
    const mine = session;
    setPending(true);
    try {
      await onDone(onHome.map((action) => action.key));
      if (sessionRef.current === mine) onOpenChange(false);
    } catch {
      // The host shows why through `error`; the draft stays.
    } finally {
      if (sessionRef.current === mine) setPending(false);
    }
  };

  const row = (action: QuickActionOption) => (
    <span className="flex min-w-0 items-center gap-3">
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-tile bg-state-tile text-foreground [&_svg]:size-4 [&_svg]:shrink-0"
      >
        {action.icon}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium">{action.label}</span>
        {action.sublabel ? (
          <span className="truncate text-xs text-muted-foreground">
            {action.sublabel}
          </span>
        ) : null}
      </span>
    </span>
  );

  const switchFor = (action: QuickActionOption, on: boolean) => (
    <Switch
      data-slot="quick-actions-editor-switch"
      aria-label={action.label}
      checked={on}
      disabled={pending}
      onCheckedChange={(next) => toggle(action.key, next)}
      ref={(node: HTMLElement | null) => {
        if (node) switches.current.set(action.key, node);
        else switches.current.delete(action.key);
      }}
    />
  );

  return (
    <Sheet open={open} onOpenChange={(next) => onOpenChange(next)}>
      <SheetContent
        data-slot="quick-actions-editor"
        side={phone ? "bottom" : "right"}
        className={cn(phone && "rounded-t-overlay")}
      >
        <SheetHeader>
          <SheetTitle>{labels.title}</SheetTitle>
        </SheetHeader>
        <SheetBody className="flex flex-col gap-4">
          {onHome.length > 0 ? (
            <SheetSection data-slot="quick-actions-editor-on-home">
              <SheetSectionLabel>{labels.onHome}</SheetSectionLabel>
              <SortableList
                aria-label={labels.onHome}
                items={onHome.map((action) => ({
                  id: action.key,
                  label: action.label,
                }))}
                // While Done saves, the draft holds still; a drop snaps back.
                onReorder={(move) => {
                  if (!pending) setDraft((keys) => applyMove(keys, move));
                }}
                renderItem={(item) => row(byKey.get(item.id)!)}
                renderActions={(item) => switchFor(byKey.get(item.id)!, true)}
              />
            </SheetSection>
          ) : null}
          {more.length > 0 ? (
            <SheetSection data-slot="quick-actions-editor-more">
              <SheetSectionLabel>{labels.more}</SheetSectionLabel>
              {/* Locked rows keep the handle column, so both groups line up. */}
              <SortableList
                aria-label={labels.more}
                items={more.map((action) => ({
                  id: action.key,
                  label: action.label,
                  disabled: true,
                }))}
                onReorder={() => undefined}
                renderItem={(item) => row(byKey.get(item.id)!)}
                renderActions={(item) => switchFor(byKey.get(item.id)!, false)}
              />
            </SheetSection>
          ) : null}
        </SheetBody>
        <SheetFooter className="flex-col items-stretch">
          {error ? (
            <p
              role="alert"
              data-slot="quick-actions-editor-error"
              className="text-sm text-destructive-text"
            >
              {error}
            </p>
          ) : null}
          <Button loading={pending} onClick={done}>
            {labels.done}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
