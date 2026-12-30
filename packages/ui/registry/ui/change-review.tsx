// @vegastack change-review@0.226.0 sha256-oQ/Vv4eBRM4QEHEIEcMFNNCDdQwPTnpOVhwHxarwz88=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { ArrowUpRightIcon, InfoIcon, TriangleAlertIcon } from "lucide-react";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AppLink } from "@/components/ui/link-provider";
import { LoadMore, type LoadMoreState } from "@/components/ui/load-more";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  Tabs,
  TabsContent,
  TabsLabel,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useAnnouncer } from "@/components/ui/use-announcer";
import { ValueChange } from "@/components/ui/value-change";

/* ---
`ChangeReview` is the review step of a change that touches many records: what will change, what
goes out of date, what stays, and the few decisions only a person can make. It draws every one of
those from data and owns none of it. The host keeps the answers, re-reads the impact after each
one, and passes the new tabs back; the buttons (Cancel, Apply 4 changes) are the host's own, in its
dialog's or page's footer beside `ChangeReviewStatus`.

- Tabs are words with a count, never badges. It opens on the first tab that can be used (it counts
  something, lists a row or is `keepOpen`) or on `defaultTab`; the others are disabled. After that
  only the person moves it: new counts never do, even when the open tab empties.
- A row is a plain line. Its decision is `answers` (two or three segments, a select above that), a
  `field` (a choice, text or a number), or both: "Same for all | Per version" beside the one value,
  or over the versions' own rows.
- Hundreds of rows stay fast: a group mounts 50 rows and the next 50 as they come into reach, and
  an answer re-renders its own row only. Rows are compared by value, so a host may rebuild the
  whole tree on every read.
- An answer can move its row to another tab ("Keep (Outdated)"). Focus then goes to the open
  tab's panel instead of being lost, and the move is said aloud.
- What is typed goes to the host as it is typed, so its Apply never looks ready over a value it
  doesn't have, and one press sends what is on screen. A value sent on blur would arrive with that
  press: too late for a script's, and a host that then checks it turns the button off mid-press.
- `held` keeps every control focusable and ignores it, so a check in flight never drops focus.
  Typing that has begun goes on through it, and its last value is sent as the hold ends.
--- */

/** One choice of a row's decision. */
export interface ChangeReviewAnswer {
  /** What `onAnswer` is called with. */
  value: string;
  /** "Update to 104 lm/W". */
  label: string;
  /** What the choice does, shown under the row while it is the picked one. @default undefined */
  description?: string;
}

/** A value the person fills in for a row. */
export interface ChangeReviewField {
  /** A select, a text field, or a number field. */
  kind: "choice" | "text" | "number";
  /** The control's accessible name ("CRI for every version"). */
  label: string;
  /** The value, or `null` for none yet. */
  value: string | null;
  /** The choices of a `choice` field. @default undefined */
  options?: readonly { value: string; label: string; disabled?: boolean }[];
  /** @default "Choose" for a choice */
  placeholder?: string;
  /** A first choice that clears the value ("Leave empty"): `onFieldChange` gets `null`. @default undefined */
  clearLabel?: string;
  /** A muted word beside the field: its unit, or what it accepts. @default undefined */
  hint?: string;
  /**
   * Why the value can't be used; the field shows as invalid with this under it. A text or number
   * field shows it once left, not while it is typed in. @default undefined
   */
  invalid?: string;
}

/** One line of the review. */
export interface ChangeReviewRow {
  /** Unique across the whole review: `onAnswer` and `onFieldChange` name the row by it. */
  id: string;
  /** What changes ("Efficacy", a version's name). */
  title: React.ReactNode;
  /** The record's page, opened in a new tab so the answers here stay. @default undefined */
  href?: string;
  /** The muted line under the title ("16 items · 2 For Sale"). @default undefined */
  detail?: React.ReactNode;
  /** The value before and after, beside the title. @default undefined */
  change?: { before?: React.ReactNode; after?: React.ReactNode };
  /** An amber line: why the row needs a look, or was skipped. @default undefined */
  note?: React.ReactNode;
  /** A quiet word after the title ("Required", "Optional", "Needs a value"). @default undefined */
  tag?: string;
  /** It appeared after the review opened, so it is marked and has no answer yet. @default false */
  isNew?: boolean;
  /** Its decision or value is still missing, so the change can't be applied. @default false */
  missing?: boolean;
  /** The decision: two or three show as segments, more as a select. @default undefined */
  answers?: readonly ChangeReviewAnswer[];
  /** The picked answer, or `null` while none is. @default undefined */
  value?: string | null;
  /** Why the decision can't be changed; the controls are disabled and this says so. @default undefined */
  disabledReason?: string;
  /** The value to fill in. @default undefined */
  field?: ChangeReviewField;
  /** What happens when there is no decision to make ("Set to 90"). @default undefined */
  fixed?: React.ReactNode;
  /** How far a row with its own rows is ("3 of 3 set"). @default undefined */
  progress?: string;
  /** Anything else on the row's end: a "Fill" link, a ✓. @default undefined */
  trailing?: React.ReactNode;
  /** The row's own rows: the versions of a "Per version" value. @default undefined */
  rows?: readonly ChangeReviewRow[];
  /** More of `rows` to load, with its loading and error states. @default undefined */
  more?: LoadMoreState;
}

/** Rows under one heading. */
export interface ChangeReviewGroup {
  /** Unique in its tab. */
  id: string;
  /** "Values", "Items that need attention · 1". @default undefined */
  title?: React.ReactNode;
  /** @default undefined */
  description?: React.ReactNode;
  /** `danger` for rows that stop the change (versions that would become identical). @default "default" */
  tone?: "default" | "danger";
  /** The rows. */
  rows: readonly ChangeReviewRow[];
  /** Rows known but not listed: "and 39 more". @default undefined */
  remaining?: number;
  /** More rows to load as the list is read, with its loading and error states. @default undefined */
  more?: LoadMoreState;
}

/** One tab of the review. A review with one tab shows no tab strip. */
export interface ChangeReviewTab {
  /** Unique in the review. */
  id: string;
  /** "Changing", "Outdated", "Unchanged". */
  label: string;
  /**
   * How many records it covers: more than the rows listed, or none while a row still needs its
   * answer (a value only lists hold). A tab is disabled when it counts nothing and lists nothing.
   */
  count: number;
  /** Keep it usable with a count of 0 and no rows (Generate's "New"). @default false */
  keepOpen?: boolean;
  /** A sentence over the rows. @default undefined */
  intro?: React.ReactNode;
  /** The tab's own button ("Disable outdated"), beside the sentence. @default undefined */
  action?: React.ReactNode;
  /** What an empty tab says. @default "Nothing left here", unless it has an `intro` */
  empty?: React.ReactNode;
  /** The rows, under their headings. */
  groups: readonly ChangeReviewGroup[];
}

/** A line over the tabs that holds for the whole change. */
export interface ChangeReviewNotice {
  /** Unique in the review. */
  id: string;
  /** `danger` stops the change, `warning` is worth knowing, `muted` is a fact. @default "muted" */
  tone?: "muted" | "warning" | "danger";
  /** "2 For Sale items move back to Draft." */
  title: React.ReactNode;
  /** @default undefined */
  description?: React.ReactNode;
  /** A link or button on its end ("Review again", "Open settings"). @default undefined */
  action?: React.ReactNode;
}

/** The words `ChangeReview` says itself. */
export interface ChangeReviewLabels {
  /** The tab strip's name. @default "Changes" */
  tabs: string;
  /** Marks a row that is new since the review opened. @default "New" */
  isNew: string;
  /** @default "and {n} more" */
  remaining: (count: number) => string;
  /** The placeholder of a select. @default "Choose" */
  choose: string;
  /** Said when an answer moves its row to another tab. @default "Moved to {tab}" */
  moved: (tab: string) => string;
  /** A number field's own error. @default "Enter a number" */
  notANumber: string;
  /** @default "opens in a new tab" */
  newTab: string;
  /** A tab that counts and lists nothing, with no words of its own. @default "Nothing left here" */
  empty: string;
}

const DEFAULT_LABELS: ChangeReviewLabels = {
  tabs: "Changes",
  isNew: "New",
  remaining: (count) => `and ${count.toLocaleString("en")} more`,
  choose: "Choose",
  moved: (tab) => `Moved to ${tab}`,
  notANumber: "Enter a number",
  newTab: "opens in a new tab",
  empty: "Nothing left here",
};

/** Props accepted by `ChangeReview`. */
export interface ChangeReviewProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /** What changes, in a fixed order. */
  tabs: readonly ChangeReviewTab[];
  /** What holds for the whole change, over the tabs. @default undefined */
  notices?: readonly ChangeReviewNotice[];
  /** The person picked an answer. @default undefined */
  onAnswer?: (rowId: string, value: string) => void;
  /**
   * The person filled in a value: a choice as it is picked, text and numbers as they are typed, so
   * Apply can wait for the value on screen. `null` when cleared. A check that costs something waits
   * for a pause in the calls, or sets `held`: the last value then comes once, as the hold ends. A
   * `number` field sends text that isn't a number too, and says "Enter a number" once left: keep it
   * as the row's value and `missing`, so what shows is what you hold. @default undefined
   */
  onFieldChange?: (rowId: string, value: string | null) => void;
  /**
   * The change is being applied or checked: every control keeps its focus and does nothing. A field
   * being typed in goes on, and sends its last value when the hold ends. @default false
   */
  held?: boolean;
  /** The tab it opens on, when that one can be used. @default the first that can */
  defaultTab?: string;
  /**
   * The height the rows scroll in, under the tabs ("24rem"), for a review inside a page. In a dialog
   * the dialog's body scrolls. @default undefined
   */
  maxHeight?: string;
  /** The first read of the change: a skeleton in place of the rows. @default false */
  loading?: boolean;
  /** The words shown. @default English */
  labels?: Partial<ChangeReviewLabels>;
}

/** How many rows a group mounts at first, and adds each time its end comes into reach. */
const PAGE = 50;
/** Two or three answers fit as segments; more are a select. */
const SEGMENTS = 3;
/** Base UI's Select has no empty item value of its own, so clearing has a private one. */
const CLEAR = "\0clear";

/** Equal by value through plain objects and arrays; elements, functions and the rest by identity. */
function same(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || typeof b !== "object" || !a || !b) return false;
  if (Array.isArray(a))
    return (
      Array.isArray(b) &&
      a.length === b.length &&
      a.every((item, i) => same(item, b[i]))
    );
  if (React.isValidElement(a) || React.isValidElement(b)) return false;
  if (
    Object.getPrototypeOf(a) !== Object.prototype ||
    Object.getPrototypeOf(b) !== Object.prototype
  )
    return false;
  const left = a as Record<string, unknown>;
  const right = b as Record<string, unknown>;
  const keys = Object.keys(left);
  return (
    keys.length === Object.keys(right).length &&
    keys.every((key) => key in right && same(left[key], right[key]))
  );
}

interface RowHandlers {
  answer: (rowId: string, value: string) => void;
  field: (rowId: string, value: string | null) => void;
  /** A value typed during a hold whose field went before the hold ended. */
  keep: (rowId: string, value: string | null) => void;
}

/** The first rows, and more as `LoadMore`'s sentinel comes into reach; then the host's own `more`. */
function usePagedRows(
  rows: readonly ChangeReviewRow[],
  more: LoadMoreState | undefined,
) {
  const [shown, setShown] = React.useState(PAGE);
  const local = rows.length > shown;
  return {
    visible: local ? rows.slice(0, shown) : rows,
    // Keyed: one `LoadMore` serving both in turn would wait for the host's page to end the local one.
    tail: local ? (
      <LoadMore
        key="local"
        hasMore
        skeleton={null}
        onLoadMore={() => setShown((count) => count + PAGE)}
      />
    ) : more ? (
      <LoadMore key="host" {...more} />
    ) : null,
  };
}

function RowList({
  rows,
  more,
  nested = false,
  ...shared
}: {
  rows: readonly ChangeReviewRow[];
  more?: LoadMoreState;
  nested?: boolean;
  held: boolean;
  handlers: RowHandlers;
  labels: ChangeReviewLabels;
  labelledBy?: string;
}) {
  const { labelledBy, ...row } = shared;
  const { visible, tail } = usePagedRows(rows, more);
  return (
    <>
      <ul
        aria-labelledby={labelledBy}
        data-slot="change-review-rows"
        className={cn("flex min-w-0 flex-col", nested && "ps-4")}
      >
        {visible.map((item) => (
          <ReviewRow key={item.id} row={item} {...row} />
        ))}
      </ul>
      {tail}
    </>
  );
}

const ReviewRow = React.memo(
  function ReviewRow({
    row,
    held,
    handlers,
    labels,
  }: {
    row: ChangeReviewRow;
    held: boolean;
    handlers: RowHandlers;
    labels: ChangeReviewLabels;
  }) {
    const titleId = React.useId();
    const reasonId = React.useId();
    const disabled = row.disabledReason != null;
    const picked = row.answers?.find((answer) => answer.value === row.value);
    const describedBy = disabled ? reasonId : undefined;
    return (
      <li
        data-slot="change-review-row"
        data-row={row.id}
        data-new={row.isNew ? "" : undefined}
        data-missing={row.missing ? "" : undefined}
        className="min-w-0"
      >
        <div
          className={cn(
            "flex min-h-10 min-w-0 flex-wrap items-center gap-x-4 gap-y-1.5 rounded-item py-1.5 max-sm:py-2.5",
            row.isNew && "-mx-2.5 bg-tag-orange-subtle px-2.5",
          )}
        >
          <div className="flex min-w-48 flex-1 flex-col gap-0.5">
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 text-sm">
              <span id={titleId} className="min-w-0 wrap-anywhere">
                {row.href ? (
                  <AppLink
                    href={row.href}
                    target="_blank"
                    className="inline-flex min-h-6 max-w-full items-center gap-1 text-inherit"
                  >
                    <span className="min-w-0 wrap-anywhere">{row.title}</span>
                    <ArrowUpRightIcon
                      aria-hidden
                      className="size-3.5 shrink-0 text-muted-foreground"
                    />
                    <span className="sr-only"> ({labels.newTab})</span>
                  </AppLink>
                ) : (
                  row.title
                )}
              </span>
              {row.change ? <ValueChange {...row.change} /> : null}
              {row.isNew ? (
                <span className="text-xs font-medium text-tag-orange-text">
                  {labels.isNew}
                </span>
              ) : null}
              {row.tag ? (
                <span
                  data-slot="change-review-tag"
                  className={cn(
                    "text-xs",
                    row.missing ? "text-warning-text" : "text-muted-foreground",
                  )}
                >
                  {row.tag}
                </span>
              ) : null}
            </div>
            {row.detail != null ? (
              <span className="min-w-0 text-small wrap-anywhere text-muted-foreground tabular-nums">
                {row.detail}
              </span>
            ) : null}
            {row.note != null ? (
              <span className="min-w-0 text-small wrap-anywhere text-warning-text">
                {row.note}
              </span>
            ) : null}
            {picked?.description ? (
              <span className="text-small text-muted-foreground">
                {picked.description}
              </span>
            ) : null}
            {row.disabledReason ? (
              <span id={reasonId} className="text-small text-muted-foreground">
                {row.disabledReason}
              </span>
            ) : null}
          </div>
          {row.answers || row.field || hasEnd(row) ? (
            <div
              data-slot="change-review-controls"
              className="flex max-w-full min-w-0 flex-wrap items-center gap-2"
            >
              {row.answers ? (
                <Answers
                  row={row}
                  answers={row.answers}
                  labelledBy={titleId}
                  describedBy={describedBy}
                  held={held}
                  disabled={disabled}
                  onAnswer={handlers.answer}
                  choose={labels.choose}
                />
              ) : null}
              {row.field ? (
                <ValueField
                  field={row.field}
                  missing={row.missing}
                  held={held}
                  disabled={disabled}
                  describedBy={describedBy}
                  labels={labels}
                  onCommit={(value) => handlers.field(row.id, value)}
                  onGone={(value) => handlers.keep(row.id, value)}
                />
              ) : null}
              {row.fixed != null ? (
                <span className="text-sm">{row.fixed}</span>
              ) : null}
              {row.progress ? (
                <span className="text-small text-muted-foreground tabular-nums">
                  {row.progress}
                </span>
              ) : null}
              {row.trailing}
            </div>
          ) : null}
        </div>
        {row.rows ? (
          <RowList
            nested
            rows={row.rows}
            more={row.more}
            labelledBy={titleId}
            held={held}
            handlers={handlers}
            labels={labels}
          />
        ) : null}
      </li>
    );
  },
  (a, b) =>
    a.held === b.held &&
    a.handlers === b.handlers &&
    a.labels === b.labels &&
    same(a.row, b.row),
);

const hasEnd = (row: ChangeReviewRow) =>
  row.fixed != null || row.progress != null || row.trailing != null;

/** A row's select: a long label ends in an ellipsis, with the whole of it on hover. */
function ChoiceSelect({
  items,
  value,
  held,
  onPick,
  placeholder,
  disabled,
  ...trigger
}: {
  items: readonly { value: string; label: string; disabled?: boolean }[];
  value: string | null;
  held: boolean;
  onPick: (value: string) => void;
  placeholder: string;
} & Omit<React.ComponentProps<typeof SelectTrigger>, "value">) {
  const picked = items.find((item) => item.value === value);
  return (
    <Select
      items={items}
      value={value}
      readOnly={held}
      disabled={disabled}
      onValueChange={(next: string | null) => {
        if (next != null) onPick(next);
      }}
    >
      <SelectTrigger
        {...trigger}
        size="sm"
        title={picked?.label}
        className="w-52 max-w-full"
      >
        <SelectValue placeholder={placeholder}>
          {picked ? (
            <span className="min-w-0 truncate">{picked.label}</span>
          ) : undefined}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            title={item.label}
            className="*:first:min-w-0 *:first:shrink"
          >
            <span className="min-w-0 truncate">{item.label}</span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function Answers({
  row,
  answers,
  labelledBy,
  describedBy,
  held,
  disabled,
  onAnswer,
  choose,
}: {
  row: ChangeReviewRow;
  answers: readonly ChangeReviewAnswer[];
  labelledBy: string;
  describedBy?: string;
  held: boolean;
  disabled: boolean;
  onAnswer: RowHandlers["answer"];
  choose: string;
}) {
  if (answers.length > SEGMENTS)
    return (
      <ChoiceSelect
        items={answers}
        value={row.value ?? null}
        held={held}
        onPick={(value) => onAnswer(row.id, value)}
        placeholder={choose}
        disabled={disabled}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        aria-invalid={row.missing || undefined}
      />
    );
  // Answered, a row goes quiet: only its pick keeps a fill. The ones still to decide keep their
  // edges, so they are what a long list shows.
  const settled = row.value != null && row.value !== "";
  return (
    <ToggleGroup
      size="sm"
      variant={settled ? "default" : "outline"}
      spacing={1}
      wrap
      deselectable={false}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      disabled={disabled}
      value={row.value ? [row.value] : []}
      onValueChange={(value) => {
        if (!held && value[0] != null) onAnswer(row.id, String(value[0]));
      }}
    >
      {answers.map((answer) => (
        <ToggleGroupItem
          key={answer.value}
          value={answer.value}
          aria-disabled={held || undefined}
          className={cn(
            "h-auto min-h-7 max-w-full py-1 text-start whitespace-normal aria-disabled:opacity-50",
            // The edge's room stays, so an answer never shifts the row.
            settled && "border border-transparent",
          )}
        >
          {answer.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

function ValueField({
  field,
  missing,
  held,
  disabled,
  describedBy,
  labels,
  onCommit,
  onGone,
}: {
  field: ChangeReviewField;
  missing?: boolean;
  held: boolean;
  disabled: boolean;
  describedBy?: string;
  labels: ChangeReviewLabels;
  onCommit: (value: string | null) => void;
  /** The field left the page with a value the host doesn't have yet. */
  onGone: (value: string | null) => void;
}) {
  const id = React.useId();
  // What is being typed, until the field is left; null shows the host's value. The host gets it as it
  // is typed (`sent` is what it has), but may write it another way ("1." is 1), or answer later.
  const [draft, setDraft] = React.useState<string | null>(null);
  const [sent, setSent] = React.useState("");
  const [left, setLeft] = React.useState(false);
  const shown = draft ?? field.value ?? "";
  const notANumber =
    field.kind === "number" &&
    shown.trim() !== "" &&
    !Number.isFinite(Number(shown));
  // The host's word on the value waits until the field is left, so it never turns red halfway through
  // a number; and through a hold, when it is still about the value before.
  const judged = draft == null || (left && !held);
  const error =
    notANumber && (left || draft == null)
      ? labels.notANumber
      : judged
        ? field.invalid
        : undefined;
  const described =
    [
      error ? `${id}-error` : null,
      field.hint ? `${id}-hint` : null,
      describedBy,
    ]
      .filter(Boolean)
      .join(" ") || undefined;
  // The value the host doesn't have yet, for a field that goes (its row moved) before it is sent.
  const unsent = React.useRef<string | null>(null);
  const send = (text: string) => {
    const next = text.trim();
    unsent.current = null;
    setSent(next);
    onCommit(next === "" ? null : next);
  };
  const type = (text: string) => {
    const had = draft == null ? (field.value ?? "") : sent;
    setLeft(false);
    setDraft(text);
    if (held || text.trim() === had) {
      setSent(had);
      unsent.current = text.trim() === had ? null : text.trim();
    } else send(text);
  };
  // Typed during a hold: it goes as the hold ends, before Apply can show ready without it.
  const waiting = !held && draft != null && draft.trim() !== sent;
  const sendWaiting = React.useEffectEvent(() => send(draft ?? ""));
  React.useLayoutEffect(() => {
    if (waiting) sendWaiting();
  }, [waiting]);
  const sendGone = React.useEffectEvent((value: string) =>
    onGone(value === "" ? null : value),
  );
  React.useEffect(
    () => () => {
      const value = unsent.current;
      unsent.current = null;
      if (value != null) sendGone(value);
    },
    [],
  );
  // Left, and the host has it: the host's value shows again. Text that isn't a number stays as
  // typed, whatever the host does with it.
  if (
    left &&
    draft != null &&
    !held &&
    !waiting &&
    (!notANumber || draft.trim() === field.value)
  )
    setDraft(null);
  const shared = {
    "aria-label": field.label,
    "aria-invalid": error || (missing && judged) ? true : undefined,
    "aria-describedby": described,
    disabled,
  };
  const items = [
    ...(field.clearLabel ? [{ value: CLEAR, label: field.clearLabel }] : []),
    ...(field.options ?? []),
  ];
  return (
    <span
      data-slot="change-review-field"
      className="flex max-w-full min-w-0 flex-col gap-1"
    >
      <span className="flex min-w-0 items-center gap-2">
        {field.kind === "choice" ? (
          <ChoiceSelect
            {...shared}
            items={items}
            value={field.value}
            held={held}
            onPick={(value) => onCommit(value === CLEAR ? null : value)}
            placeholder={field.placeholder ?? labels.choose}
          />
        ) : (
          <Input
            {...shared}
            size="sm"
            credential={false}
            inputMode={field.kind === "number" ? "decimal" : undefined}
            placeholder={field.placeholder}
            value={shown}
            readOnly={held && draft == null}
            onChange={(event) => type(event.target.value)}
            onBlur={() => setLeft(true)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.nativeEvent.isComposing)
                return;
              // Enter ends the typing; it never submits the form around the review.
              event.preventDefault();
              setLeft(true);
            }}
            className={cn(
              field.kind === "number" ? "w-28 tabular-nums" : "w-52",
              "max-w-full",
            )}
          />
        )}
        {field.hint ? (
          <span
            id={`${id}-hint`}
            className="min-w-0 text-small text-muted-foreground"
          >
            {field.hint}
          </span>
        ) : null}
      </span>
      {error ? (
        <span
          id={`${id}-error`}
          role="alert"
          className="text-small text-destructive-text"
        >
          {error}
        </span>
      ) : null}
    </span>
  );
}

function Notice({ notice }: { notice: ChangeReviewNotice }) {
  const { tone = "muted", title, description, action } = notice;
  if (tone === "danger")
    return (
      <Alert variant="destructive">
        <TriangleAlertIcon aria-hidden />
        <AlertTitle>{title}</AlertTitle>
        {description != null ? (
          <AlertDescription>{description}</AlertDescription>
        ) : null}
        {action != null ? <AlertAction>{action}</AlertAction> : null}
      </Alert>
    );
  const Icon = tone === "warning" ? TriangleAlertIcon : InfoIcon;
  return (
    <div
      data-slot="change-review-notice"
      data-tone={tone}
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-small",
        tone === "warning" ? "text-warning-text" : "text-muted-foreground",
      )}
    >
      <span className="flex min-w-0 flex-1 items-start gap-2">
        <Icon aria-hidden className="mt-0.5 size-3.5 shrink-0" />
        <span className="min-w-0">
          {title}
          {description != null ? (
            <span className="block text-muted-foreground">{description}</span>
          ) : null}
        </span>
      </span>
      {action}
    </div>
  );
}

function TabBody({
  tab,
  ...shared
}: {
  tab: ChangeReviewTab;
  held: boolean;
  handlers: RowHandlers;
  labels: ChangeReviewLabels;
}) {
  const id = React.useId();
  const groups = tab.groups.filter(
    (group) => group.rows.length > 0 || group.more || group.remaining,
  );
  const empty =
    tab.empty ??
    (tab.count === 0 && tab.intro == null ? shared.labels.empty : null);
  return (
    <div className="flex min-w-0 flex-col gap-5">
      {tab.intro != null || tab.action != null ? (
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p className="min-w-0 text-small text-muted-foreground">
            {tab.intro}
          </p>
          {tab.action}
        </div>
      ) : null}
      {groups.map((group) => {
        const headingId = group.title != null ? `${id}-${group.id}` : undefined;
        return (
          <section
            key={group.id}
            data-slot="change-review-group"
            data-tone={group.tone ?? "default"}
            aria-labelledby={headingId}
            className="flex min-w-0 flex-col gap-1"
          >
            {group.title != null ? (
              <h3
                id={headingId}
                className={cn(
                  "text-small font-medium",
                  group.tone === "danger"
                    ? "text-destructive-text"
                    : "text-muted-foreground",
                )}
              >
                {group.title}
              </h3>
            ) : null}
            {group.description != null ? (
              <p className="text-small text-muted-foreground">
                {group.description}
              </p>
            ) : null}
            <RowList
              rows={group.rows}
              more={group.more}
              labelledBy={headingId}
              {...shared}
            />
            {group.remaining ? (
              <p className="py-1.5 text-small text-muted-foreground tabular-nums">
                {shared.labels.remaining(group.remaining)}
              </p>
            ) : null}
          </section>
        );
      })}
      {groups.length === 0 && empty != null ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          {empty}
        </p>
      ) : null}
    </div>
  );
}

/** Whether a control is in sight, in the window and in every scroller around it. */
function onScreen(node: HTMLElement) {
  const box = node.getBoundingClientRect();
  let top = 0;
  let bottom = window.innerHeight;
  for (
    let el = node.parentElement;
    el && el !== document.body;
    el = el.parentElement
  )
    if (getComputedStyle(el).overflowY !== "visible") {
      const area = el.getBoundingClientRect();
      top = Math.max(top, area.top);
      bottom = Math.min(bottom, area.bottom);
    }
  return box.height > 0 && box.top >= top - 1 && box.bottom <= bottom + 1;
}

/** A tab with something in it, whatever its count says: a row behind a disabled tab can't be answered. */
const usable = (tab: ChangeReviewTab) =>
  tab.count > 0 ||
  !!tab.keepOpen ||
  tab.groups.some((group) => group.rows.length > 0);

/** The tab a row (or a row inside a row) is in now. */
function tabOfRow(tabs: readonly ChangeReviewTab[], rowId: string) {
  const inRows = (rows: readonly ChangeReviewRow[]): boolean =>
    rows.some((row) => row.id === rowId || (row.rows && inRows(row.rows)));
  return tabs.find((tab) => tab.groups.some((group) => inRows(group.rows)));
}

/**
 * `ChangeReview` — what a change to many records will do, in tabs with counts, with the decisions
 * it needs: an answer per row, a value to fill in, or a value per version. Drawn from data; the
 * host keeps the answers and owns the buttons, beside a `ChangeReviewStatus`.
 *
 * @example
 * <ChangeReview
 *   notices={[{ id: "draft", tone: "warning", title: "2 For Sale items move back to Draft." }]}
 *   tabs={[
 *     { id: "changing", label: "Changing", count: 4, groups: [{ id: "values", title: "Values", rows: [
 *       { id: "efficacy", title: "Efficacy", detail: "16 items · 2 For Sale",
 *         answers: [{ value: "update", label: "Update to 104 lm/W" }, { value: "keep", label: "Keep 98 lm/W" }],
 *         value: "update" },
 *     ] }] },
 *     { id: "outdated", label: "Outdated", count: 1, groups: outdated },
 *   ]}
 *   onAnswer={setAnswer}
 * />
 */
export function ChangeReview({
  tabs,
  notices,
  onAnswer,
  onFieldChange,
  held = false,
  loading = false,
  defaultTab,
  maxHeight,
  labels: labelsProp,
  className,
  ...props
}: ChangeReviewProps) {
  const [chosen, setChosen] = React.useState<string | null>(null);
  const { announce, Announcer } = useAnnouncer();
  // Kept by value, so an inline `labels` object never re-renders every row.
  const labelsRef = React.useRef(DEFAULT_LABELS);
  const nextLabels = { ...DEFAULT_LABELS, ...labelsProp };
  if (!same(labelsRef.current, nextLabels)) labelsRef.current = nextLabels;
  const labels = labelsRef.current;

  const openTabs = tabs.filter(usable);
  const current = tabs.find((tab) => tab.id === chosen);
  const active =
    current ??
    openTabs.find((tab) => tab.id === defaultTab) ??
    openTabs[0] ??
    tabs[0];
  // The tab it opens on is chosen from then on, so a later read of the counts never moves it.
  if (!loading && !current && active && usable(active)) setChosen(active.id);

  const body = React.useRef<HTMLDivElement>(null);
  const answered = React.useRef<{ row: string; tab: string } | null>(null);
  const latest = React.useRef({
    onAnswer,
    onFieldChange,
    held,
    tab: active?.id,
  });
  /** Values whose field went during a hold, sent as it ends; at once when the review itself goes. */
  const kept = React.useRef(new Map<string, string | null>());
  const gone = React.useRef(false);
  // An insertion effect, not a layout one: a field sends what waited for a hold from its own layout
  // effect, which runs before its parent's and would reach the last render's handler.
  React.useInsertionEffect(() => {
    latest.current = { onAnswer, onFieldChange, held, tab: active?.id };
  });
  // One stable pair for every row, so an answer re-renders its own row only.
  const [handlers] = React.useState<RowHandlers>(() => {
    const note = (row: string) => {
      const tab = latest.current.tab;
      if (tab) answered.current = { row, tab };
    };
    const field = (row: string, value: string | null) => {
      note(row);
      // A later value of the same row stands in for one still waiting.
      kept.current.delete(row);
      latest.current.onFieldChange?.(row, value);
    };
    return {
      answer: (row, value) => {
        note(row);
        latest.current.onAnswer?.(row, value);
      },
      field,
      keep: (row, value) => {
        if (latest.current.held && !gone.current) kept.current.set(row, value);
        else field(row, value);
      },
    };
  });
  React.useEffect(() => {
    gone.current = false;
    return () => {
      gone.current = true;
    };
  }, []);
  React.useEffect(() => {
    if (held) return;
    for (const [row, value] of [...kept.current]) handlers.field(row, value);
  }, [held, handlers]);

  // The answered row went elsewhere: say where, and keep focus in the review, on the row itself when
  // its new place is on screen.
  const focused = React.useRef<HTMLElement | null>(null);
  React.useEffect(() => {
    const last = answered.current;
    if (!last) return;
    const now = tabOfRow(tabs, last.row);
    const left = now?.id !== last.tab;
    const nowhere =
      !document.activeElement || document.activeElement === document.body;
    // Its control had the focus and is gone; a press on empty ground takes focus too, but leaves it.
    const lost = nowhere && focused.current?.isConnected === false;
    if (!left && !lost) return;
    answered.current = null;
    focused.current = null;
    if (left && now) announce(labels.moved(now.label));
    if (!nowhere) return;
    const row = body.current?.querySelector(
      `[data-row="${CSS.escape(last.row)}"]`,
    );
    const control =
      row?.querySelector<HTMLElement>('[aria-pressed="true"]') ??
      row?.querySelector<HTMLElement>("input, button");
    const target = control && onScreen(control) ? control : body.current;
    target?.focus({ preventScroll: true });
    // Typing goes on where it stopped.
    if (target instanceof HTMLInputElement)
      target.setSelectionRange(target.value.length, target.value.length);
  }, [tabs, announce, labels]);

  const content = active ? (
    <TabBody tab={active} held={held} handlers={handlers} labels={labels} />
  ) : null;
  const scrolled =
    maxHeight && active ? (
      <ScrollArea
        aria-label={active.label}
        // The gutter holds a new row's tint and a control's focus ring inside the scroller.
        className="-mx-2.5"
        viewportClassName="h-auto max-h-(--change-review-max-height) px-2.5 py-0.5"
        style={
          { "--change-review-max-height": maxHeight } as React.CSSProperties
        }
      >
        {content}
      </ScrollArea>
    ) : (
      content
    );
  return (
    <div
      data-slot="change-review"
      data-held={held ? "" : undefined}
      aria-busy={held || loading || undefined}
      className={cn("relative flex min-w-0 flex-col gap-4", className)}
      {...props}
      onFocusCapture={(event) => {
        focused.current = event.target as HTMLElement;
        props.onFocusCapture?.(event);
      }}
      onBlurCapture={(event) => {
        focused.current = null;
        props.onBlurCapture?.(event);
      }}
    >
      {notices?.map((notice) => (
        <Notice key={notice.id} notice={notice} />
      ))}
      {loading ? (
        <ChangeReviewSkeleton />
      ) : tabs.length > 1 && active ? (
        <Tabs
          value={active.id}
          onValueChange={(value: string) => setChosen(value)}
          className="gap-4"
        >
          <TabsList
            size="sm"
            // A few tabs never scroll, so a finger keeps its 44px (the trigger's own hit area).
            overflow="visible"
            aria-label={labels.tabs}
          >
            {tabs.map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                disabled={tab !== active && !usable(tab)}
              >
                <TabsLabel text={tab.label} />
                <span className="font-normal text-muted-foreground tabular-nums">
                  {tab.count.toLocaleString("en")}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent
            key={active.id}
            ref={body}
            value={active.id}
            tabIndex={-1}
          >
            {scrolled}
          </TabsContent>
        </Tabs>
      ) : active ? (
        <div ref={body} tabIndex={-1} className="outline-none">
          {scrolled}
        </div>
      ) : null}
      <Announcer />
    </div>
  );
}

/** Props accepted by `ChangeReviewSkeleton`. */
export interface ChangeReviewSkeletonProps extends React.ComponentPropsWithRef<"div"> {
  /** How many rows it holds the place of. @default 6 */
  rows?: number;
}

/**
 * `ChangeReviewSkeleton` — the review while its first read runs: the tab strip and the rows.
 *
 * @example
 * <ChangeReviewSkeleton rows={4} />
 */
export function ChangeReviewSkeleton({
  rows = 6,
  className,
  ...props
}: ChangeReviewSkeletonProps) {
  return (
    <div
      data-slot="change-review-skeleton"
      aria-hidden
      className={cn("flex min-w-0 flex-col gap-4", className)}
      {...props}
    >
      <Skeleton className="h-8 w-72 max-w-full" />
      <div className="flex flex-col gap-3">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="flex h-7 items-center gap-4">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="ms-auto h-7 w-40 max-w-1/3" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Props accepted by `ChangeReviewStatus`. */
export interface ChangeReviewStatusProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * `checking` spins; `blocked` says in amber what still stops Apply; `error` is a check that failed,
   * with Try again. @default "ready"
   */
  state?: "ready" | "checking" | "blocked" | "error";
  /** Runs the failed check again. @default undefined */
  onRetry?: () => void;
  /** @default "Try again" */
  retryLabel?: string;
}

/**
 * `ChangeReviewStatus` — the line at the start of the review's footer, said aloud as it changes:
 * what is being checked, what is still missing, or that the check failed.
 *
 * @example
 * <DialogFooter>
 *   <ChangeReviewStatus state="checking" />
 *   <Button variant="ghost" onClick={close}>Cancel</Button>
 *   <Button disabled>Apply 4 changes</Button>
 * </DialogFooter>
 */
export function ChangeReviewStatus({
  state = "ready",
  onRetry,
  retryLabel = "Try again",
  className,
  children = state === "checking"
    ? "Checking your answers…"
    : state === "error"
      ? "Couldn't check your answers."
      : undefined,
  ...props
}: ChangeReviewStatusProps) {
  return (
    <div
      data-slot="change-review-status"
      data-state={state}
      className={cn(
        "me-auto flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-small",
        // On a phone what it says takes its own line, so the footer's buttons stay together.
        children != null && "max-sm:basis-full",
        state === "error"
          ? "text-destructive-text"
          : state === "blocked"
            ? "text-warning-text"
            : "text-muted-foreground",
        className,
      )}
      {...props}
    >
      <span role="status" className="flex min-w-0 items-center gap-2">
        {state === "checking" ? (
          <Spinner aria-hidden className="size-3.5" />
        ) : null}
        {children}
      </span>
      {state === "error" && onRetry ? (
        <Button variant="inline" className="text-small" onClick={onRetry}>
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}
