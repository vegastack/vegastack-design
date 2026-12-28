// @vegastack milestone-list@0.221.0 sha256-XzIL4O5UjtLJDwoUaXNpUOrPNbM5QvxElb5fAUk1Qx8=

"use client";

import * as React from "react";
import { Plus, TriangleAlert } from "lucide-react";
import { cn, mergeRefs } from "@vegastack/design";
import { addRowButtonProps, addRowHangClasses } from "@/lib/add-row";
import { loadPart } from "@/lib/load-part";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { RowAction } from "@/components/ui/data-table-parts";
import type { DatePickerProps } from "@/components/ui/date-picker";
import { SortableList } from "@/components/ui/sortable-list";
import { TruncatedText } from "@/components/ui/truncated-text";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { DragReorderMove } from "@/components/ui/use-drag-reorder";

/* ---
`MilestoneList` is the ordered list of the big steps in a piece of work. Each row reads left to
right: a diamond for its state (filled when done, hollow while open, hollow in the warning ink once
late), the name (truncated, the whole name in a tooltip), then the trailing meta flush right and
muted (UI ground rules C3): a weight chip only when the weight is not 1, the tasks done ("3 of 5"),
a warning glyph whose message is its tooltip and name, and the date. A row's hover fill runs the
list's full width (C4).

For editors it is `SortableList` underneath: the whole row drags, a finger long-presses, and Move up
and Move down in the row's ⋯ menu are the keyboard's way, each step announced. An `editable` list
has a grip instead (Space, ↑/↓, Space to drop, Escape to cancel), as its rows are fields.
`onMove` gets the moved milestone and its new neighbours. The ⋯ menu is the consumer's
(`getActions`: rename, set date, weight, mark done, remove), the diamond becomes a done toggle with
`onDoneChange`, and `onAdd` adds the "Add milestone" row under the list.

`editable` is the same list while a project is being set up: a field for each name, a date chip that
opens the calendar, and an "Add milestone" row that opens a row to type in (`onRename`,
`onDateChange`, `onCreate`). A name saves on Enter or on leaving the field; Escape puts it back.

No data here: the host owns the order, the names and the empty state's words (`emptyState`).
--- */

/** The calendar loads with the first editable list, never with a plain one. */
const LazyDatePicker = loadPart(
  async () => (await import("@/components/ui/date-picker")).DatePicker,
  {
    loading: (props) => <DateText {...props} />,
    // The date stays readable beside it.
    failed: ({ again, busy }, props) => (
      <span className="flex shrink-0 items-center">
        <DateText {...props} />
        <Button
          variant="ghost"
          size="xs"
          loading={busy}
          aria-label="Couldn’t load the calendar. Try again"
          onClick={again}
        >
          Try again
        </Button>
      </span>
    ),
  },
);

/** The date alone, while its picker isn't there. */
function DateText({ value, renderValue, placeholder }: DatePickerProps) {
  return (
    <span className="flex h-7 shrink-0 items-center px-2 text-muted-foreground tabular-nums">
      {value ? renderValue?.(value) : placeholder}
    </span>
  );
}

/** Where a milestone stands: done, still open, or open past its date. */
export type MilestoneState = "done" | "open" | "late";

const STATE_LABEL: Record<MilestoneState, string> = {
  done: "Done",
  open: "Open",
  late: "Late",
};

/** Props accepted by `MilestoneGlyph`. */
export interface MilestoneGlyphProps extends Omit<
  React.ComponentPropsWithRef<"span">,
  "children"
> {
  /** The milestone's state. */
  state: MilestoneState;
  /** 16px in a row, 14px in a meta line or on a timeline. @default 16 */
  size?: 14 | 16;
  /**
   * The accessible name. Defaults to the state in words ("Done", "Late"); pass `null` when the words
   * beside the glyph already say it, and the glyph is hidden from assistive technology.
   * @default the state's word
   */
  label?: string | null;
}

/**
 * `MilestoneGlyph` — a milestone's diamond: filled in the neutral solid when done, hollow and muted while
 * open, hollow in the warning ink when late.
 *
 * @example
 * <MilestoneGlyph state="late" />
 */
export function MilestoneGlyph({
  state,
  size = 16,
  label,
  className,
  ...props
}: MilestoneGlyphProps) {
  const name = label === undefined ? STATE_LABEL[state] : label;
  return (
    <span
      data-slot="milestone-glyph"
      data-state={state}
      {...(name
        ? { role: "img", "aria-label": name }
        : { "aria-hidden": true })}
      className={cn(
        "inline-flex shrink-0 items-center justify-center",
        size === 14 ? "size-3.5" : "size-4",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "rotate-45 border-2",
          size === 14 ? "size-2" : "size-2.5",
          state === "done" && "border-ink bg-ink",
          state === "open" && "border-muted-foreground",
          state === "late" && "border-warning-text",
        )}
      />
    </span>
  );
}

/** One milestone row. */
export interface MilestoneListItem {
  /** Stable id: the identity `onMove`, `onDoneChange` and `getActions` receive. */
  id: string;
  /** The milestone's name. */
  name: string;
  /** Done, open, or open past its date. */
  state: MilestoneState;
  /**
   * Its date as an ISO date (`2026-03-14`). Rows without one show no date.
   * @default undefined
   */
  date?: string;
  /**
   * Its weight in progress. A chip shows only when it is not 1.
   * @default 1
   */
  weight?: number;
  /**
   * Its tasks: how many are done of how many. Shown as "3 of 5" with "tasks" for the ear.
   * @default undefined
   */
  tasks?: { done: number; total: number };
  /**
   * A warning about this milestone ("After the target date"). Shows a ⚠ whose tooltip and name are
   * the message.
   * @default undefined
   */
  warning?: string;
}

/** Where a moved milestone lands: between `after` and `before` (either is missing at an end). */
export interface MilestoneMove {
  /** The milestone that now follows it. */
  before?: string;
  /** The milestone that now precedes it. */
  after?: string;
}

/** Every word the list draws or speaks; pass any of them to `labels` to replace it. */
export interface MilestoneListLabels {
  /** The add row. */
  add: string;
  /** Each state in words (the diamond's name). */
  state: Record<MilestoneState, string>;
  /** The done toggle's name for an open milestone. */
  markDone: (name: string) => string;
  /** The done toggle's name for a done milestone. */
  markNotDone: (name: string) => string;
  /** What the screen reader hears for the weight chip ("Weight 3"). */
  weight: (weight: number) => string;
  /** The tasks meta as shown ("3 of 5"). */
  tasks: (done: number, total: number) => string;
  /** The tasks meta as the screen reader hears it ("3 of 5 tasks done"). */
  tasksSpoken: (done: number, total: number) => string;
  /** The ⋯ menu trigger's name. */
  actions: (name: string) => string;
  /** The name field's accessible name in an editable row. */
  name: (name: string) => string;
  /** The new row's name field, its placeholder and its accessible name. */
  newName: string;
  /** The date chip with no date. */
  setDate: string;
  /** The date chip's accessible name. */
  date: (name: string) => string;
}

const DEFAULT_LABELS: MilestoneListLabels = {
  add: "Add milestone",
  state: STATE_LABEL,
  markDone: (name) => `Mark ${name} as done`,
  markNotDone: (name) => `Mark ${name} as not done`,
  weight: (weight) => `Weight ${weight}`,
  tasks: (done, total) => `${done} of ${total}`,
  tasksSpoken: (done, total) => `${done} of ${total} tasks done`,
  actions: (name) => `Actions for ${name}`,
  name: (name) => `Name of ${name}`,
  newName: "Milestone name",
  setDate: "Set date",
  date: (name) => (name ? `Date for ${name}` : "Date for the new milestone"),
};

/** Props accepted by `MilestoneList`. */
export interface MilestoneListProps {
  /** The milestones, in order. Controlled: the host re-orders on `onMove`. */
  items: readonly MilestoneListItem[];
  /**
   * Move a milestone. Its presence turns reordering on (drag, long-press, keyboard). Return a promise
   * to keep the row pending until the server answers; a rejection snaps it back and is announced.
   * @default undefined
   */
  onMove?: (id: string, to: MilestoneMove) => void | Promise<void>;
  /**
   * Mark a milestone done or open again. Its presence turns the diamond into a toggle button.
   * @default undefined
   */
  onDoneChange?: (id: string, done: boolean) => void;
  /**
   * A row's ⋯ menu: rename, set date, weight, mark done, remove. No actions, no menu.
   * @default undefined
   */
  getActions?: (item: MilestoneListItem) => RowAction[];
  /**
   * Add a milestone. Its presence shows the add row under the list.
   * @default undefined
   */
  onAdd?: () => void;
  /**
   * Edit in place: each name is a field, each date a chip that opens the calendar, and "Add
   * milestone" opens a row to type in (with `onCreate`). For a project's form.
   * @default false
   */
  editable?: boolean;
  /**
   * An editable row's name changed: called with the trimmed name on Enter or on leaving the field,
   * never with an empty one. Return a promise to keep what was typed until the server answers; a
   * rejection leaves it in the field, marked invalid, to try again.
   * @default undefined
   */
  onRename?: (id: string, name: string) => void | Promise<unknown>;
  /**
   * An editable row's date was picked, as an ISO date (`2026-03-14`), or cleared (`null`).
   * @default undefined
   */
  onDateChange?: (id: string, date: string | null) => void;
  /**
   * A new milestone typed into the add row. In an `editable` list it takes the place of `onAdd`.
   * @default undefined
   */
  onCreate?: (milestone: { name: string; date?: string }) => void;
  /**
   * Words to replace: the add row, the state words, the done toggle's name, the weight and tasks
   * phrases.
   * @default English
   */
  labels?: Partial<MilestoneListLabels>;
  /**
   * Shown in place of the rows when there are none (the add row stays under it).
   * @default undefined
   */
  emptyState?: React.ReactNode;
  /**
   * Formats a row's ISO date.
   * @default "Mar 14" this year, "Mar 14, 2027" otherwise
   */
  formatDate?: (iso: string) => string;
  /**
   * Accessible name of the list.
   * @default "Milestones"
   */
  "aria-label"?: string;
  /**
   * Classes merged onto the root.
   * @default undefined
   */
  className?: string;
  /**
   * Ref to the root `div`.
   * @default undefined
   */
  ref?: React.Ref<HTMLDivElement>;
}

const DAY = /^(\d{4})-(\d{2})-(\d{2})/;

/** "Mar 14" this year, "Mar 14, 2027" otherwise; read as a calendar date, never shifted by zone. */
function defaultFormatDate(iso: string): string {
  const match = DAY.exec(iso);
  if (!match) return iso;
  const date = new Date(
    Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])),
  );
  const thisYear = new Date().getFullYear() === date.getUTCFullYear();
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(thisYear ? {} : { year: "numeric" }),
    timeZone: "UTC",
  });
}

/* In a list under 384px (a phone, a side panel) a row takes two lines: the glyph, the name and the
   date at the row's end, then what else it says, in line with the name. A row edited in place keeps
   the whole first line for its name's field. */
const NARROW_ROW =
  "@max-sm/milestone-list:flex-wrap @max-sm/milestone-list:gap-y-0";
const NARROW_NAME = "@max-sm/milestone-list:basis-[calc(100%-2.5rem)]";
const NARROW_FACTS =
  "@max-sm/milestone-list:ms-0 @max-sm/milestone-list:basis-full";

/** What a row says besides its name and date, the same in a plain and an editable list. */
function MilestoneFacts({
  item,
  labels,
}: {
  item: MilestoneListItem;
  labels: MilestoneListLabels;
}) {
  const weight = item.weight ?? 1;
  return (
    <>
      {weight !== 1 ? (
        <Badge
          data-slot="milestone-list-weight"
          variant="secondary"
          className="tabular-nums"
        >
          <span className="sr-only">{labels.weight(weight)}</span>
          <span aria-hidden>×{weight}</span>
        </Badge>
      ) : null}
      {item.tasks ? (
        <span data-slot="milestone-list-tasks" className="tabular-nums">
          <span aria-hidden>
            {labels.tasks(item.tasks.done, item.tasks.total)}
          </span>
          <span className="sr-only">
            {labels.tasksSpoken(item.tasks.done, item.tasks.total)}
          </span>
        </span>
      ) : null}
      {item.warning ? (
        <Tooltip>
          <TooltipTrigger
            data-slot="milestone-list-warning"
            render={
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={item.warning}
              />
            }
          >
            <TriangleAlert className="text-warning-text" strokeWidth={1.5} />
          </TooltipTrigger>
          <TooltipContent>{item.warning}</TooltipContent>
        </Tooltip>
      ) : null}
    </>
  );
}

function MilestoneRow({
  item,
  onDoneChange,
  formatDate,
  labels,
}: {
  item: MilestoneListItem;
  onDoneChange?: MilestoneListProps["onDoneChange"];
  formatDate: (iso: string) => string;
  labels: MilestoneListLabels;
}) {
  const glyph = <MilestoneGlyph state={item.state} label={null} />;
  return (
    <div
      data-slot="milestone-list-row"
      data-state={item.state}
      className={cn("flex min-w-0 items-center gap-2 text-sm", NARROW_ROW)}
    >
      {onDoneChange ? (
        <Button
          data-slot="milestone-list-done"
          variant="ghost"
          size="icon-xs"
          aria-label={
            item.state === "done"
              ? labels.markNotDone(item.name)
              : labels.markDone(item.name)
          }
          onClick={() => onDoneChange(item.id, item.state !== "done")}
          className="-ms-1"
        >
          {glyph}
        </Button>
      ) : (
        <MilestoneGlyph state={item.state} label={labels.state[item.state]} />
      )}
      {onDoneChange ? (
        <span className="sr-only">{labels.state[item.state]}</span>
      ) : null}
      <TruncatedText className="min-w-0 flex-1">{item.name}</TruncatedText>
      <span
        data-slot="milestone-list-meta"
        className={cn(
          "@max-sm/milestone-list:order-1",
          "ms-auto flex shrink-0 items-center gap-2 text-muted-foreground empty:hidden",
          NARROW_FACTS,
          onDoneChange
            ? "@max-sm/milestone-list:ps-7"
            : "@max-sm/milestone-list:ps-6",
        )}
      >
        <MilestoneFacts item={item} labels={labels} />
      </span>
      {item.date ? (
        <span
          data-slot="milestone-list-date"
          className="shrink-0 text-muted-foreground tabular-nums"
        >
          {formatDate(item.date)}
        </span>
      ) : null}
    </div>
  );
}

/** An ISO date as the calendar's local day, and back; never shifted by zone. */
function toDay(iso: string | undefined): Date | undefined {
  const match = iso ? DAY.exec(iso) : null;
  return match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : undefined;
}
function toIso(day: Date): string {
  const two = (n: number) => String(n).padStart(2, "0");
  return `${day.getFullYear()}-${two(day.getMonth() + 1)}-${two(day.getDate())}`;
}

const NAME_FIELD =
  "h-8 min-w-0 flex-1 border-transparent bg-transparent px-2 dark:border-transparent dark:bg-transparent";
const EDIT_ROW = cn(
  "flex min-h-9 min-w-0 items-center gap-1 text-sm",
  NARROW_ROW,
);

function DateChip({
  name,
  date,
  onChange,
  formatDate,
  labels,
}: {
  name: string;
  date?: string;
  onChange: (date: string | null) => void;
  formatDate: (iso: string) => string;
  labels: MilestoneListLabels;
}) {
  return (
    <LazyDatePicker
      variant="chip"
      align="end"
      clearable
      aria-label={
        date ? `${labels.date(name)}, ${formatDate(date)}` : labels.date(name)
      }
      placeholder={labels.setDate}
      value={toDay(date)}
      onValueChange={(day) => onChange(day ? toIso(day) : null)}
      renderValue={(day) => formatDate(toIso(day))}
      className="shrink-0 text-muted-foreground tabular-nums"
    />
  );
}

function MilestoneEditRow({
  item,
  onDoneChange,
  onRename,
  onDateChange,
  formatDate,
  labels,
}: {
  item: MilestoneListItem;
  onDoneChange?: MilestoneListProps["onDoneChange"];
  onRename?: MilestoneListProps["onRename"];
  onDateChange?: MilestoneListProps["onDateChange"];
  formatDate: (iso: string) => string;
  labels: MilestoneListLabels;
}) {
  const [draft, setDraft] = React.useState<string | null>(null);
  const [failed, setFailed] = React.useState(false);
  const reverting = React.useRef(false);
  const saving = React.useRef<string | null>(null);
  const commit = () => {
    const typed = draft;
    const name = typed?.trim();
    const reverted = reverting.current;
    reverting.current = false;
    if (reverted || !name || name === item.name) {
      setDraft(null);
      setFailed(false);
      return;
    }
    if (name === saving.current) return;
    const saved = onRename?.(item.id, name);
    if (!(saved instanceof Promise)) {
      setDraft(null);
      return;
    }
    // The field shows what was typed until the server answers, and keeps it when it can't save.
    saving.current = name;
    setFailed(false);
    const settle = (ok: boolean) => {
      if (saving.current !== name) return;
      saving.current = null;
      if (ok) setDraft((now) => (now === typed ? null : now));
      else setFailed(true);
    };
    saved.then(
      () => settle(true),
      () => settle(false),
    );
  };
  return (
    <div
      data-slot="milestone-list-row"
      data-state={item.state}
      data-editable=""
      className={EDIT_ROW}
    >
      {onDoneChange ? (
        <Button
          data-slot="milestone-list-done"
          variant="ghost"
          size="icon-xs"
          aria-label={
            item.state === "done"
              ? labels.markNotDone(item.name)
              : labels.markDone(item.name)
          }
          onClick={() => onDoneChange(item.id, item.state !== "done")}
          className="-ms-1"
        >
          <MilestoneGlyph state={item.state} label={null} />
        </Button>
      ) : (
        <MilestoneGlyph state={item.state} label={labels.state[item.state]} />
      )}
      <Input
        data-slot="milestone-list-name"
        aria-label={labels.name(item.name)}
        credential={false}
        value={draft ?? item.name}
        readOnly={!onRename}
        aria-invalid={failed || undefined}
        onChange={(event) => {
          setDraft(event.target.value);
          setFailed(false);
        }}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Enter") {
            event.preventDefault();
            commit();
          } else if (event.key === "Escape" && draft !== null) {
            // The edit's Escape is spent here: it never closes the form around the list.
            event.preventDefault();
            event.stopPropagation();
            reverting.current = true;
            event.currentTarget.blur();
          }
        }}
        className={cn(NAME_FIELD, NARROW_NAME)}
      />
      <span
        className={cn(
          "flex shrink-0 items-center gap-1 empty:hidden",
          NARROW_FACTS,
          onDoneChange
            ? "@max-sm/milestone-list:ps-6"
            : "@max-sm/milestone-list:ps-5",
        )}
      >
        <span
          data-slot="milestone-list-meta"
          className="flex shrink-0 items-center gap-2 text-muted-foreground empty:hidden"
        >
          <MilestoneFacts item={item} labels={labels} />
        </span>
        {onDateChange ? (
          <DateChip
            name={item.name}
            date={item.date}
            onChange={(date) => onDateChange(item.id, date)}
            formatDate={formatDate}
            labels={labels}
          />
        ) : item.date ? (
          <span className="shrink-0 px-2 text-muted-foreground tabular-nums">
            {formatDate(item.date)}
          </span>
        ) : null}
      </span>
    </div>
  );
}

/**
 * The row "Add milestone" opens. Enter adds and stays open for the next one; leaving the row, from the
 * name or from its date and calendar, adds what was typed; Escape, or leaving it empty, closes it.
 */
function MilestoneNewRow({
  onCreate,
  onClose,
  formatDate,
  labels,
}: {
  onCreate: NonNullable<MilestoneListProps["onCreate"]>;
  onClose: (focusAdd: boolean) => void;
  formatDate: (iso: string) => string;
  labels: MilestoneListLabels;
}) {
  const [name, setName] = React.useState("");
  const [date, setDate] = React.useState<string | null>(null);
  // Safari gives a pressed button no focus, so a press inside the row is noted: it isn't leaving.
  const pressing = React.useRef(false);
  const row = React.useRef<HTMLDivElement>(null);
  const field = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => field.current?.focus(), []);
  const create = () => {
    const typed = name.trim();
    if (!typed) return false;
    onCreate({ name: typed, ...(date ? { date } : {}) });
    setName("");
    setDate(null);
    return true;
  };
  return (
    <div
      ref={row}
      data-slot="milestone-list-new"
      className={EDIT_ROW}
      onPointerDownCapture={() => {
        pressing.current = true;
        const release = () => {
          pressing.current = false;
          window.removeEventListener("pointerup", release);
          window.removeEventListener("pointercancel", release);
        };
        window.addEventListener("pointerup", release);
        window.addEventListener("pointercancel", release);
      }}
      // The calendar's own blur reaches here too: React bubbles through its portal.
      onBlur={(event) => {
        const to = event.relatedTarget;
        if (
          pressing.current ||
          row.current?.contains(to) ||
          to?.closest("[data-slot=date-picker-content]") ||
          // The window lost focus, not the row.
          row.current?.contains(document.activeElement)
        )
          return;
        create();
        onClose(false);
      }}
    >
      <MilestoneGlyph state="open" label={null} />
      <Input
        ref={field}
        aria-label={labels.newName}
        placeholder={labels.newName}
        credential={false}
        value={name}
        onChange={(event) => setName(event.target.value)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Enter") {
            event.preventDefault();
            create();
          } else if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            onClose(true);
          }
        }}
        className={cn(NAME_FIELD, NARROW_NAME)}
      />
      <span
        className={cn(
          "flex shrink-0 items-center",
          NARROW_FACTS,
          "@max-sm/milestone-list:ps-5",
        )}
      >
        <DateChip
          name=""
          date={date ?? undefined}
          onChange={setDate}
          formatDate={formatDate}
          labels={labels}
        />
      </span>
    </div>
  );
}

/**
 * `MilestoneList` — the ordered milestones of a piece of work: state diamond, name, weight chip
 * (when not 1), tasks done, warning and date. With `onMove` the rows reorder by drag, long-press
 * and keyboard; `onDoneChange`, `getActions` and `onAdd` are the editor's tools. `editable` turns
 * the names into fields and the dates into chips, for a project's form.
 *
 * @example
 * <MilestoneList
 *   items={milestones}
 *   onMove={(id, { before, after }) => moveMilestone(id, before, after)}
 *   onDoneChange={(id, done) => setDone(id, done)}
 *   getActions={(m) => [
 *     { label: "Rename", onSelect: () => rename(m.id) },
 *     { type: "separator" },
 *     { label: "Remove", destructive: true, onSelect: () => remove(m.id) },
 *   ]}
 *   onAdd={openAddMilestone}
 *   emptyState={<p className="text-sm text-muted-foreground">Add milestones to mark the big steps</p>}
 * />
 *
 * @example
 * <MilestoneList
 *   editable
 *   items={milestones}
 *   onRename={rename}
 *   onDateChange={setDate}
 *   onCreate={add}
 * />
 */
export function MilestoneList({
  items,
  onMove,
  onDoneChange,
  getActions,
  onAdd,
  editable = false,
  onRename,
  onDateChange,
  onCreate,
  labels: labelsProp,
  emptyState,
  formatDate = defaultFormatDate,
  "aria-label": ariaLabel = "Milestones",
  className,
  ref,
}: MilestoneListProps) {
  const reorderable = onMove != null;
  const [adding, setAdding] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null);
  const setRoot = React.useMemo(() => mergeRefs(root, ref), [ref]);
  const creates = editable && onCreate != null;
  const labels = React.useMemo(
    () => ({
      ...DEFAULT_LABELS,
      ...labelsProp,
      state: { ...DEFAULT_LABELS.state, ...labelsProp?.state },
    }),
    [labelsProp],
  );
  const rows = React.useMemo(
    () =>
      items.map((item) => ({
        ...item,
        label: item.name,
        disabled: !reorderable,
      })),
    [items, reorderable],
  );

  const onReorder = React.useCallback(
    (move: DragReorderMove) => {
      if (!onMove) return;
      const rest = items.filter((item) => item.id !== move.id);
      return onMove(move.id, {
        before: rest[move.to.index]?.id,
        after: rest[move.to.index - 1]?.id,
      });
    },
    [items, onMove],
  );

  const closeNew = (focusAdd: boolean) => {
    setAdding(false);
    if (!focusAdd) return;
    requestAnimationFrame(() =>
      root.current
        ?.querySelector<HTMLElement>("[data-slot=milestone-list-add]")
        ?.focus(),
    );
  };

  return (
    <div
      ref={setRoot}
      data-slot="milestone-list"
      data-editable={editable ? "" : undefined}
      className={cn(
        "@container/milestone-list flex w-full min-w-0 flex-col",
        // `editable`: with a mouse the grip shows on the row under it, on focus and while it moves.
        "pointer-fine:[&_[data-slot=sortable-list-handle]]:transition-opacity pointer-fine:[&_[data-slot=sortable-list-item]:not(:hover)_[data-slot=sortable-list-handle]:not(:focus-visible,[aria-pressed=true])]:opacity-0",
        className,
      )}
    >
      {items.length === 0 && emptyState != null ? (
        <div data-slot="milestone-list-empty">{emptyState}</div>
      ) : null}
      <SortableList
        aria-label={ariaLabel}
        items={rows}
        onReorder={onReorder}
        // Fields are for typing in, so only a form's rows have a grip. Any other row drags whole, with
        // Move up and Move down in its ⋯, and hangs by its own padding: the diamonds stand on the
        // section's edge, under its heading.
        handle={editable ? "auto" : "row"}
        className={editable ? undefined : "-mx-1.25"}
        renderItem={(item) =>
          editable ? (
            <MilestoneEditRow
              item={item}
              onDoneChange={onDoneChange}
              onRename={onRename}
              onDateChange={onDateChange}
              formatDate={formatDate}
              labels={labels}
            />
          ) : (
            <MilestoneRow
              item={item}
              onDoneChange={onDoneChange}
              formatDate={formatDate}
              labels={labels}
            />
          )
        }
        getItemActions={getActions}
        actionsLabel={labels.actions}
        footer={
          creates && adding ? (
            <MilestoneNewRow
              onCreate={onCreate}
              onClose={closeNew}
              formatDate={formatDate}
              labels={labels}
            />
          ) : creates || onAdd ? (
            <Button
              {...addRowButtonProps}
              data-slot="milestone-list-add"
              onClick={creates ? () => setAdding(true) : onAdd}
              className={addRowHangClasses}
            >
              <Plus aria-hidden />
              {labels.add}
            </Button>
          ) : undefined
        }
      />
    </div>
  );
}
