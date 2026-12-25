// @vegastack pick@0.205.10 sha256-NCj5bXcxulXeW6M0PWGW7mqoPBt4FC1sO+ngzo2TK3I=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Check, Plus } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Slider } from "@/components/ui/slider";
import { LeaveEmpty } from "@/components/ui/leave-empty";

/* ---
`Pick` is smart input's picker (smart-input.md › Pickers): the value is the trigger; the popover
asks one question with the current answer at its right, shows one body of options, then "Something
else", a free answer in your words. A single pick closes it; Esc closes; ↑ ↓ move between options.
The bodies, one per kind of value: `PickRows` (people and records), `PickChoice` (chips),
`PickDate` (relative chips and the month), `PickAmount` (presets and a field), `PickScale` (a
slider with stops), `PickTone` (two axes and a live preview), `PickStyle` (thumbnails) and
`PickColour` (swatches). `PickSheet` is the same on a phone, as a sheet.
--- */

interface PickContextValue {
  /** Close the picker after a single pick. */
  close: () => void;
  /** Drawn in a phone sheet: larger rows and chips. */
  sheet: boolean;
  /** The question's id: the options' listbox is named by it. */
  questionId?: string;
}

const PickContext = React.createContext<PickContextValue>({
  close: () => {},
  sheet: false,
});

/** The picker a body sits in: its close and whether it is a phone sheet. */
export function usePickContext(): PickContextValue {
  return React.useContext(PickContext);
}

/** Props shared by `Pick` and `PickSheet`. */
export interface PickProps {
  /** The trigger: an underlined value (`FillValue`), a field chip, a placeholder. */
  trigger: React.ReactElement;
  /** The one question it asks ("Who's it for?"). */
  question: React.ReactNode;
  /** The current answer, at the question's right. @default undefined */
  current?: React.ReactNode;
  /** Controlled open state. @default undefined */
  open?: boolean;
  /** Called when it opens or closes. @default undefined */
  onOpenChange?: (open: boolean) => void;
  /** A free answer in your words: "Something else" ends the list and calls this. @default undefined */
  onSomethingElse?: (text: string) => void;
  /** Offer "None fits", which leaves the field empty. @default false */
  allowEmpty?: boolean;
  /** Called by "None fits". @default undefined */
  onLeaveEmpty?: () => void;
  /** The "None fits" row's words, said for this field ("Nobody: leave it unassigned"). @default "None fits" */
  emptyLabel?: React.ReactNode;
  /** The popover's width. @default "default" */
  size?: "default" | "md" | "lg" | "fit";
  /** One body: `PickRows`, `PickChoice`, `PickDate`… */
  children: React.ReactNode;
}

function useOpen(
  open: boolean | undefined,
  onOpenChange: ((open: boolean) => void) | undefined,
) {
  const [inner, setInner] = React.useState(false);
  const shown = open ?? inner;
  const set = React.useCallback(
    (next: boolean) => {
      if (open === undefined) setInner(next);
      onOpenChange?.(next);
    },
    [open, onOpenChange],
  );
  return [shown, set] as const;
}

/**
 * ↑ and ↓ move focus between a picker's options. Only from an option: a nested control (the
 * month, a slider, the tone pad, a field) keeps its own arrow keys.
 */
function onArrowKeys(event: React.KeyboardEvent<HTMLElement>) {
  if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
  if (event.defaultPrevented) return;
  if (!(event.target as HTMLElement).hasAttribute?.("data-pick-option")) return;
  const options = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>("[data-pick-option]"),
  );
  if (!options.length) return;
  event.preventDefault();
  const at = options.indexOf(document.activeElement as HTMLElement);
  const next =
    event.key === "ArrowDown"
      ? options[(at + 1) % options.length]
      : options[(at - 1 + options.length) % options.length];
  next?.focus();
}

function PickHead({
  id,
  question,
  description,
  current,
  sheet,
}: {
  id: string;
  question: React.ReactNode;
  description?: React.ReactNode;
  current?: React.ReactNode;
  sheet: boolean;
}) {
  return (
    <div
      id={id}
      data-slot="pick-question"
      className={cn(
        "flex gap-3",
        sheet
          ? "items-start px-2 pb-2 text-lg font-semibold"
          : "items-baseline px-2 pt-1 pb-1.5 text-xs",
      )}
    >
      {sheet ? (
        <span className="min-w-0 flex-1">
          <span className="block">{question}</span>
          {description ? (
            <span
              data-slot="pick-description"
              className="mt-0.5 block text-sm font-normal text-muted-foreground"
            >
              {description}
            </span>
          ) : null}
        </span>
      ) : (
        <span className="min-w-0 flex-1 text-muted-foreground">{question}</span>
      )}
      {current ? (
        <span
          className={cn(
            "shrink-0 font-medium tabular-nums",
            sheet && "text-sm font-normal text-muted-foreground",
          )}
        >
          {current}
        </span>
      ) : null}
    </div>
  );
}

/**
 * `PickSomethingElse` — "Something else": a free answer in your words, a row that opens into a
 * field. `Pick` adds it with `onSomethingElse`.
 *
 * @example
 * <PickSomethingElse onSubmit={setFreeText} />
 */
export function PickSomethingElse({
  onSubmit,
}: {
  onSubmit: (text: string) => void;
}) {
  const { sheet, close } = usePickContext();
  const [typing, setTyping] = React.useState(false);
  const [text, setText] = React.useState("");
  if (typing)
    return (
      <input
        autoFocus
        value={text}
        aria-label="Something else"
        placeholder="In your words"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          // Enter that accepts an IME candidate finishes the word, not the answer.
          if (e.nativeEvent.isComposing || e.keyCode === 229) return;
          if (e.key === "Enter" && text.trim()) {
            e.preventDefault();
            onSubmit(text.trim());
            close();
          }
          if (e.key === "Escape") setTyping(false);
        }}
        className={cn(
          "mt-1 w-full border border-thread-hairline bg-transparent px-2.5 outline-none",
          sheet
            ? "h-12 rounded-block text-base"
            : "h-9 rounded-item text-small",
        )}
      />
    );
  return (
    <button
      type="button"
      data-pick-option=""
      onClick={() => setTyping(true)}
      className={cn(
        "mt-1 flex w-full items-center gap-2 text-start text-muted-foreground state-layer hover:text-foreground",
        sheet
          ? "h-12 rounded-block px-2 text-base"
          : "h-8 rounded-item px-2 text-small",
      )}
    >
      <Plus aria-hidden className={sheet ? "size-4.5" : "size-3.5"} />
      Something else
    </button>
  );
}

function PickBody({
  question,
  description,
  current,
  onSomethingElse,
  allowEmpty,
  onLeaveEmpty,
  emptyLabel,
  children,
  sheet,
}: Omit<PickProps, "trigger" | "open" | "onOpenChange" | "size"> & {
  sheet: boolean;
  description?: React.ReactNode;
}) {
  const outer = usePickContext();
  const { close } = outer;
  const questionId = React.useId();
  const context = React.useMemo(
    () => ({ ...outer, questionId }),
    [outer, questionId],
  );
  return (
    <div
      data-slot="pick"
      onKeyDown={onArrowKeys}
      className="flex min-w-0 flex-col"
    >
      <PickHead
        id={questionId}
        question={question}
        description={description}
        current={current}
        sheet={sheet}
      />
      <PickContext.Provider value={context}>{children}</PickContext.Provider>
      {allowEmpty ? (
        <LeaveEmpty
          label={emptyLabel}
          // On a sheet it is a row like the others: a 32px dashed circle, body size.
          className={
            sheet
              ? "min-h-14 gap-3 rounded-block py-2 text-base [&>span:first-child]:w-8 [&>span:first-child>span]:size-8"
              : undefined
          }
          onSelect={() => {
            onLeaveEmpty?.();
            close();
          }}
        />
      ) : null}
      {onSomethingElse ? (
        <PickSomethingElse onSubmit={onSomethingElse} />
      ) : null}
    </div>
  );
}

/**
 * `Pick` — smart input's picker on web: one question, one body of options, "Something else".
 *
 * @example
 * <Pick
 *   trigger={<button><FillValue fill="sure">Priya</FillValue></button>}
 *   question="Who's it for?"
 *   onSomethingElse={setFreeText}
 * >
 *   <PickRows options={people} value={assignee} onValueChange={setAssignee} />
 * </Pick>
 */
export function Pick({
  trigger,
  open,
  onOpenChange,
  size = "default",
  ...body
}: PickProps) {
  const [shown, setShown] = useOpen(open, onOpenChange);
  const context = React.useMemo(
    () => ({ close: () => setShown(false), sheet: false }),
    [setShown],
  );
  return (
    <Popover open={shown} onOpenChange={setShown} modal={false}>
      <PopoverTrigger render={trigger} />
      <PopoverContent
        align="start"
        size={size}
        sideOffset={8}
        className="gap-0 p-1.5"
      >
        <PickContext.Provider value={context}>
          <PickBody {...body} sheet={false} />
        </PickContext.Provider>
      </PopoverContent>
    </Popover>
  );
}

/**
 * `PickSheetContext` — the picker context for a body drawn in a sheet (`PickSheet`).
 *
 * @example
 * <PickSheetContext close={close}><PickSheetBody question="Who?">…</PickSheetBody></PickSheetContext>
 */
export function PickSheetContext({
  close,
  children,
}: {
  close: () => void;
  children: React.ReactNode;
}) {
  const value = React.useMemo(() => ({ close, sheet: true }), [close]);
  return <PickContext.Provider value={value}>{children}</PickContext.Provider>;
}

/**
 * `PickSheetBody` — a picker's body drawn in a sheet: the question, the body, "None fits",
 * "Something else".
 *
 * @example
 * <PickSheetBody question="Who's it for?"><PickRows … /></PickSheetBody>
 */
export function PickSheetBody(
  props: Omit<PickProps, "trigger" | "open" | "onOpenChange" | "size"> & {
    /** A line under the question: why the options are in this order. @default undefined */
    description?: React.ReactNode;
  },
) {
  return <PickBody {...props} sheet />;
}

/* ------------------------------------------------------------------------------------ bodies */

/** One option in `PickRows`. */
export interface PickRowOption {
  id: string;
  label: React.ReactNode;
  /** Why it's ranked here, or what it is ("Priya · Sales"). @default undefined */
  meta?: React.ReactNode;
  /** A face, a mark, a logo. @default undefined */
  lead?: React.ReactNode;
  /**
   * The group it's listed under ("Likely", "Everyone"). A label is drawn where the group
   * changes. @default undefined
   */
  section?: string;
}

/** Props accepted by `PickRows`. */
export interface PickRowsProps {
  /** The people or records, ranked. */
  options: readonly PickRowOption[];
  /** The picked id, or ids with `multiple`. */
  value: string | readonly string[] | null;
  /** Several can be picked; the picker stays open. @default false */
  multiple?: boolean;
  /** Called with the picked id, or ids with `multiple`. */
  onValueChange: (value: string | string[]) => void;
}

/**
 * `PickRows` — people or records: a lead, the name, why it's here, a check on the current one.
 *
 * @example
 * <PickRows options={people} value="priya" onValueChange={setAssignee} />
 */
export function PickRows({
  options,
  value,
  multiple = false,
  onValueChange,
}: PickRowsProps) {
  const { close, sheet, questionId } = usePickContext();
  const picked = new Set(
    value == null ? [] : typeof value === "string" ? [value] : value,
  );
  return (
    <div
      role="listbox"
      aria-labelledby={questionId}
      aria-multiselectable={multiple || undefined}
      className="flex flex-col"
    >
      {options.map((option, index) => {
        const on = picked.has(option.id);
        const section =
          option.section && option.section !== options[index - 1]?.section
            ? option.section
            : null;
        return (
          <React.Fragment key={option.id}>
            {section ? (
              <div
                role="presentation"
                data-slot="pick-section"
                className={cn(
                  "text-muted-foreground",
                  sheet ? "px-2 pt-3 pb-1 text-sm" : "px-2 pt-2 pb-0.5 text-xs",
                )}
              >
                {section}
              </div>
            ) : null}
            <button
              type="button"
              role="option"
              aria-selected={on}
              data-pick-option=""
              onClick={() => {
                if (multiple) {
                  const next = new Set(picked);
                  if (on) next.delete(option.id);
                  else next.add(option.id);
                  onValueChange([...next]);
                } else {
                  onValueChange(option.id);
                  close();
                }
              }}
              className={cn(
                "flex w-full items-center text-start state-layer",
                sheet
                  ? "min-h-14 gap-3 rounded-block px-2 py-2 aria-selected:bg-foreground/5"
                  : "min-h-9 gap-2.5 rounded-item px-2 py-1.5",
              )}
            >
              {option.lead ? (
                <span
                  className={cn(
                    "flex shrink-0 items-center justify-center",
                    sheet ? "w-8" : "w-5",
                  )}
                >
                  {option.lead}
                </span>
              ) : null}
              <span className="min-w-0 flex-1">
                <span
                  className={cn(
                    "block truncate",
                    sheet ? "text-base" : "text-small",
                  )}
                >
                  {option.label}
                </span>
                {option.meta ? (
                  <span
                    className={cn(
                      "block truncate text-muted-foreground",
                      sheet ? "text-sm" : "text-xs",
                    )}
                  >
                    {option.meta}
                  </span>
                ) : null}
              </span>
              {on ? (
                <Check
                  aria-hidden
                  className={cn(
                    "shrink-0",
                    sheet ? "size-5 text-tag-blue-text" : "size-4",
                  )}
                />
              ) : null}
            </button>
          </React.Fragment>
        );
      })}
    </div>
  );
}

/** Props accepted by `PickChoice`. */
export interface PickChoiceProps {
  /** The choices, each with an optional icon. */
  options: readonly {
    id: string;
    label: React.ReactNode;
    icon?: React.ReactNode;
  }[];
  /** The chosen id, or ids with `multiple`. */
  value: string | readonly string[] | null;
  /** Several can be on; the picker stays open. @default false */
  multiple?: boolean;
  /** Called with the chosen id, or ids with `multiple`. */
  onValueChange: (value: string | string[]) => void;
}

/**
 * `PickChoice` — chips with an optional icon; the current one filled.
 *
 * @example
 * <PickChoice options={[{ id: "high", label: "High" }, { id: "urgent", label: "Urgent" }]} value="high" onValueChange={setPriority} />
 */
export function PickChoice({
  options,
  value,
  multiple = false,
  onValueChange,
}: PickChoiceProps) {
  const { close } = usePickContext();
  const picked = new Set(
    value == null ? [] : typeof value === "string" ? [value] : value,
  );
  return (
    <PickChips
      items={options.map((o) => ({ ...o, on: picked.has(o.id) }))}
      onPick={(id) => {
        if (multiple) {
          const next = new Set(picked);
          if (next.has(id)) next.delete(id);
          else next.add(id);
          onValueChange([...next]);
        } else {
          onValueChange(id);
          close();
        }
      }}
    />
  );
}

/** A row of choice chips, the current one filled (`PickChoice`, `PickDate`, `PickAmount`). */
function PickChips({
  items,
  onPick,
}: {
  items: {
    id: string;
    label: React.ReactNode;
    icon?: React.ReactNode;
    on: boolean;
  }[];
  onPick: (id: string) => void;
}) {
  const { sheet } = usePickContext();
  return (
    <div
      className={cn(
        "flex flex-wrap",
        sheet ? "gap-2 px-1 py-1" : "gap-1.5 px-2 pt-0.5 pb-1.5",
      )}
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={item.on}
          data-pick-option=""
          onClick={() => onPick(item.id)}
          className={cn(
            "inline-flex items-center rounded-full whitespace-nowrap",
            sheet
              ? "h-10 gap-2 px-3.5 text-base [&_svg]:size-4"
              : "h-7 gap-1.5 px-2.5 text-small [&_svg]:size-3.5",
            item.on
              ? "bg-foreground text-background"
              : "bg-foreground/6 state-layer",
          )}
        >
          {item.icon ? (
            <span className={cn("flex", !item.on && "text-muted-foreground")}>
              {item.icon}
            </span>
          ) : null}
          {item.label}
        </button>
      ))}
    </div>
  );
}

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

/**
 * The picker's month, as drawn: the title at the start and the arrows at the end, one-letter
 * weekdays, no days of the next or last month, today in blue, past days muted (AA), the pick a filled
 * foreground circle (not the accent). 28px rows on the web, 40px in the sheet.
 */
function monthProps(sheet: boolean) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return {
    weekStartsOn: 1 as const,
    showOutsideDays: false,
    className: cn(
      "w-full bg-transparent p-0 pb-1",
      sheet ? "[--cell-size:--spacing(10)]" : "[--cell-size:--spacing(7)]",
    ),
    formatters: {
      formatWeekdayName: (date: Date) =>
        date.toLocaleDateString(undefined, { weekday: "narrow" }),
    },
    modifiers: { past: { before: today } },
    modifiersClassNames: { past: "text-muted-foreground" },
    classNames: {
      root: "w-full",
      months: "relative flex flex-col",
      month: "flex w-full flex-col",
      nav: cn(
        "absolute end-0 top-0 flex items-center gap-2 text-muted-foreground",
        sheet ? "h-8 pe-1" : "h-6",
      ),
      button_previous:
        "grid size-5 place-items-center rounded-capsule outline-none state-layer aria-disabled:opacity-50 [&>svg]:size-4",
      button_next:
        "grid size-5 place-items-center rounded-capsule outline-none state-layer aria-disabled:opacity-50 [&>svg]:size-4",
      month_caption: cn(
        "flex items-center justify-start font-medium",
        sheet ? "h-8 px-1 text-chat" : "h-6 text-xs",
      ),
      caption_label: "select-none",
      month_grid: "w-full border-collapse",
      weekdays: "grid grid-cols-7",
      weekday: cn(
        "h-6 text-center leading-6 font-normal text-muted-foreground select-none",
        sheet ? "text-small" : "text-2xs",
      ),
      weeks: "flex flex-col gap-0.5",
      week: "grid grid-cols-7",
      day: cn(
        "group/day relative grid place-items-center p-0 text-center tabular-nums select-none",
        sheet ? "h-10 text-base" : "h-7 text-xs",
      ),
      day_button: cn(
        "aspect-auto min-w-0 p-0 text-[length:inherit] font-normal",
        sheet ? "size-9" : "size-6",
        "group-data-[today=true]/day:font-semibold group-data-[today=true]/day:text-tag-blue-text group-[[data-today=true]:not([data-selected=true])]/day:border-0",
        "data-[selected-single=true]:bg-foreground data-[selected-single=true]:font-medium data-[selected-single=true]:text-background",
        "data-[range-start=true]:bg-foreground data-[range-start=true]:text-background data-[range-end=true]:bg-foreground data-[range-end=true]:text-background data-[range-middle=true]:bg-transparent",
      ),
      range_start: "bg-foreground/7 rounded-s-capsule",
      range_middle: "bg-foreground/7",
      range_end: "bg-foreground/7 rounded-e-capsule",
      today: "",
      outside: "invisible",
      disabled: "text-muted-foreground opacity-50",
      hidden: "invisible",
    },
  };
}

/** Props accepted by `PickDate`. */
export interface PickDateProps {
  /** Relative chips first ("Today", "Tomorrow", "Fri", "Next week"). */
  presets: readonly { label: string; value: Date }[];
  /** The date, or the span with `range`. */
  value: Date | { from: Date; to: Date } | null;
  /** Pick a span of days. @default false */
  range?: boolean;
  /** Called with the picked date or span. */
  onValueChange: (value: Date | { from: Date; to: Date }) => void;
}

/**
 * `PickDate` — relative chips, then the month.
 *
 * @example
 * <PickDate presets={[{ label: "Today", value: today }]} value={due} onValueChange={setDue} />
 */
export function PickDate({
  presets,
  value,
  range = false,
  onValueChange,
}: PickDateProps) {
  const { close, sheet } = usePickContext();
  const single = value instanceof Date ? value : null;
  // A span takes two picks: the first day starts it, the second ends it and commits.
  const [start, setStart] = React.useState<Date | null>(null);
  const span = value && !(value instanceof Date) ? value : undefined;
  return (
    <>
      {presets.length ? (
        <PickChips
          items={presets.map((p, i) => ({
            id: String(i),
            label: p.label,
            on: !!single && sameDay(single, p.value),
          }))}
          onPick={(id) => {
            const preset = presets[Number(id)]!;
            onValueChange(preset.value);
            close();
          }}
        />
      ) : null}
      <div
        className={cn(
          "pt-1",
          sheet ? "px-2" : "mx-1 mt-1 border-t border-border/60 px-1.5 pt-2",
        )}
      >
        {range ? (
          <Calendar
            {...monthProps(sheet)}
            mode="range"
            selected={start ? { from: start, to: undefined } : span}
            defaultMonth={span?.from}
            onSelect={(_next, day) => {
              if (!start) {
                setStart(day);
                return;
              }
              const [from, to] = start <= day ? [start, day] : [day, start];
              setStart(null);
              onValueChange({ from, to });
              close();
            }}
          />
        ) : (
          <Calendar
            {...monthProps(sheet)}
            mode="single"
            selected={single ?? undefined}
            defaultMonth={single ?? undefined}
            onSelect={(next) => {
              if (next) {
                onValueChange(next);
                close();
              }
            }}
          />
        )}
      </div>
    </>
  );
}

/** Props accepted by `PickAmount`. */
export interface PickAmountProps {
  /** From this company's and this kind of deal's history. */
  presets: readonly number[];
  /** An ISO 4217 code: the field's symbol and the grouping, for `unit="currency"`. @default "INR" */
  currency?: string;
  /** Money (the currency's symbol before the figure) or a percentage (`%` after it). @default "currency" */
  unit?: "currency" | "percent";
  /** The line under the field: where the presets came from ("12% on Halo's last two quotes"). Left out, no line. @default undefined */
  note?: React.ReactNode;
  /** The amount, in whole units (or whole percent). */
  value: number | null;
  /** Called with the picked or typed amount. */
  onValueChange: (value: number) => void;
}

/**
 * `PickAmount` — presets, then a field (₹, Indian grouping; or a `%` after the figure with
 * `unit="percent"`), then an optional `note` saying where the presets came from.
 *
 * @example
 * <PickAmount presets={[150000, 250000]} value={amount} onValueChange={setAmount} />
 * <PickAmount unit="percent" presets={[10, 12, 15]} note="From Halo's last quotes." value={discount} onValueChange={setDiscount} />
 */
export function PickAmount({
  presets,
  currency = "INR",
  unit = "currency",
  note,
  value,
  onValueChange,
}: PickAmountProps) {
  const percent = unit === "percent";
  const { close, sheet } = usePickContext();
  const locale = currency === "INR" ? "en-IN" : undefined;
  const format = React.useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
        maximumFractionDigits: 0,
      }),
    [locale, currency],
  );
  const symbol =
    format.formatToParts(0).find((part) => part.type === "currency")?.value ??
    currency;
  const [text, setText] = React.useState(value == null ? "" : String(value));
  const input = (layout: string) => (
    <input
      inputMode="numeric"
      aria-label="Amount"
      value={text}
      onChange={(e) => setText(e.target.value.replace(/[^\d]/g, ""))}
      onKeyDown={(e) => {
        if (e.key === "Enter" && text) {
          e.preventDefault();
          onValueChange(Number(text));
          close();
        }
      }}
      className={cn("min-w-0 bg-transparent outline-none", layout)}
    />
  );
  return (
    <>
      <PickChips
        items={presets.map((amount) => ({
          id: String(amount),
          label: percent ? `${amount}%` : format.format(amount),
          on: value === amount,
        }))}
        onPick={(id) => {
          onValueChange(Number(id));
          close();
        }}
      />
      <label
        className={cn(
          "mx-2 mt-1 flex items-center gap-2 border border-thread-hairline tabular-nums",
          sheet
            ? "h-12 rounded-block px-3.5 text-lg"
            : "h-9 rounded-item px-2.5 text-sm",
        )}
      >
        {percent ? null : (
          <span className="text-muted-foreground">{symbol}</span>
        )}
        {percent ? (
          // A percentage's `%` follows the figure as typed: the field sits over an invisible
          // copy of its digits, so it is exactly as wide as them, and the label's gap is taken back.
          <span className="-me-2 grid min-w-0">
            <span
              aria-hidden
              className="invisible col-start-1 row-start-1 whitespace-pre"
            >
              {text || " "}
            </span>
            {input("col-start-1 row-start-1 w-0 min-w-full")}
          </span>
        ) : (
          input("flex-1")
        )}
        {percent ? (
          <span className="flex-1 text-muted-foreground">%</span>
        ) : null}
      </label>
      {note ? (
        <p
          className={cn(
            "px-2 pt-1.5 text-muted-foreground",
            sheet ? "text-sm" : "text-xs",
            "leading-normal",
          )}
        >
          {note}
        </p>
      ) : null}
    </>
  );
}

/** Props accepted by `PickScale`. */
export interface PickScaleProps {
  /** The stops, in order: their values and the words under the ends. */
  stops: readonly { value: number; label: React.ReactNode }[];
  /** The current stop's value. */
  value: number;
  /** Called with the stop's value. */
  onValueChange: (value: number) => void;
}

/**
 * `PickScale` — a slider over a count or a length, with its stops.
 *
 * @example
 * <PickScale stops={[{ value: 1, label: "Short" }, { value: 3, label: "Long" }]} value={2} onValueChange={setLength} />
 */
export function PickScale({ stops, value, onValueChange }: PickScaleProps) {
  const { sheet } = usePickContext();
  const index = Math.max(
    0,
    stops.findIndex((s) => s.value === value),
  );
  const first = stops[0];
  const last = stops[stops.length - 1];
  return (
    <div className={sheet ? "px-3 pt-3 pb-2" : "px-2 pt-2 pb-1.5"}>
      <Slider
        aria-label="Scale"
        min={0}
        max={Math.max(0, stops.length - 1)}
        step={1}
        value={[index]}
        onValueChange={(next) => {
          const at = Array.isArray(next) ? next[0]! : (next as number);
          const stop = stops[at];
          if (stop) onValueChange(stop.value);
        }}
      />
      {first && last ? (
        <div
          className={cn(
            "mt-2 flex justify-between text-muted-foreground",
            sheet ? "text-sm" : "text-2xs",
          )}
        >
          <span>{first.label}</span>
          <span>{last.label}</span>
        </div>
      ) : null}
    </div>
  );
}

/** One axis of `PickTone`: its name and its two ends. */
export interface PickToneAxis {
  label: string;
  low: string;
  high: string;
}

/** Props accepted by `PickTone`. */
export interface PickToneProps {
  /** The horizontal axis, then the vertical one (formal ↔ warm, short ↔ detailed). */
  axes: readonly [PickToneAxis, PickToneAxis];
  /** Where the dot is, each from 0 to 1. */
  value: { x: number; y: number };
  /** The live preview under the pad (the draft's opening line). */
  preview: (value: { x: number; y: number }) => React.ReactNode;
  /** Called as the dot moves. */
  onValueChange: (value: { x: number; y: number }) => void;
}

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/**
 * `PickTone` — a pad over two axes; dragging moves the dot and the preview rewrites live.
 *
 * @example
 * <PickTone axes={[{ label: "Tone", low: "Formal", high: "Warm" }, { label: "Length", low: "Short", high: "Detailed" }]}
 *   value={tone} preview={(v) => openingLine(v)} onValueChange={setTone} />
 */
export function PickTone({
  axes,
  value,
  preview,
  onValueChange,
}: PickToneProps) {
  const { sheet } = usePickContext();
  const pad = React.useRef<HTMLDivElement>(null);
  const size = sheet ? 188 : 132;
  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = pad.current?.getBoundingClientRect();
    if (!box) return;
    onValueChange({
      x: clamp((event.clientX - box.left) / box.width),
      y: clamp((event.clientY - box.top) / box.height),
    });
  };
  const step = 0.1;
  const [h, v] = axes;
  return (
    <div className={sheet ? "px-2 pt-1" : "px-2 pt-0.5"}>
      <div
        className={cn(
          "grid items-center justify-center text-muted-foreground",
          sheet ? "text-sm" : "text-2xs",
        )}
        style={{ gridTemplateColumns: `1fr ${size}px 1fr` }}
      >
        <span />
        <span className="pb-1.5 text-center">{v.low}</span>
        <span />
        <span className="pe-2.5 text-end">{h.low}</span>
        <div
          ref={pad}
          role="slider"
          tabIndex={0}
          aria-label={`${h.label} and ${v.label}`}
          aria-valuetext={`${h.label} ${Math.round(value.x * 100)}%, ${v.label} ${Math.round(value.y * 100)}%`}
          aria-valuenow={Math.round(value.x * 100)}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            move(e);
          }}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
          }}
          onKeyDown={(e) => {
            const d = {
              ArrowLeft: [-step, 0],
              ArrowRight: [step, 0],
              ArrowUp: [0, -step],
              ArrowDown: [0, step],
            }[e.key];
            if (!d) return;
            e.preventDefault();
            onValueChange({
              x: clamp(value.x + d[0]!),
              y: clamp(value.y + d[1]!),
            });
          }}
          className="relative touch-none rounded-block bg-foreground/5"
          style={{ width: size, height: size }}
        >
          <span
            aria-hidden
            className="absolute inset-y-3 start-1/2 border-s border-dashed border-foreground/15"
          />
          <span
            aria-hidden
            className="absolute inset-x-3 top-1/2 border-t border-dashed border-foreground/15"
          />
          <span
            aria-hidden
            className={cn(
              "absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground shadow-[0_0_0_4px_color-mix(in_oklch,var(--foreground)_12%,transparent)]",
              sheet ? "size-5" : "size-3.5",
            )}
            style={{ left: `${value.x * 100}%`, top: `${value.y * 100}%` }}
          />
        </div>
        <span className="ps-2.5">{h.high}</span>
        <span />
        <span className="pt-1.5 text-center">{v.high}</span>
        <span />
      </div>
      <div
        aria-live="polite"
        className={cn(
          "mt-2.5 rounded-item bg-foreground/4 text-foreground/85",
          sheet
            ? "mb-1 min-h-24 px-3.5 py-3 text-base"
            : "min-h-19 px-3 py-2.5 text-sm",
        )}
      >
        {preview(value)}
      </div>
    </div>
  );
}

/** Props accepted by `PickStyle`. */
export interface PickStyleProps {
  /** Styles drawn from the workspace's own past work. */
  options: readonly { id: string; label: string; thumbnail: string }[];
  /** The current style's id. */
  value: string | null;
  /** Called with the picked style's id. */
  onValueChange: (value: string) => void;
}

/**
 * `PickStyle` — small thumbnails; the current one ringed.
 *
 * @example
 * <PickStyle options={styles} value="clean" onValueChange={setStyle} />
 */
export function PickStyle({ options, value, onValueChange }: PickStyleProps) {
  const { close, sheet } = usePickContext();
  return (
    <div
      className={cn(
        "grid grid-cols-4",
        sheet ? "gap-3 px-2 pt-1 pb-1" : "gap-2 px-2 pt-0.5 pb-1.5",
      )}
    >
      {options.map((option) => {
        const on = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={on}
            data-pick-option=""
            onClick={() => {
              onValueChange(option.id);
              close();
            }}
            className="min-w-0 text-center"
          >
            <span
              className={cn(
                "block aspect-[60/76] overflow-hidden rounded-item border border-thread-hairline",
                on && "outline-2 outline-offset-2 outline-foreground",
              )}
            >
              <img
                src={option.thumbnail}
                alt=""
                className="size-full object-cover"
              />
            </span>
            <span
              className={cn(
                "mt-1.5 block truncate",
                sheet ? "text-sm" : "text-2xs",
                on ? "font-medium" : "text-muted-foreground",
              )}
            >
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Props accepted by `PickColour`. */
export interface PickColourProps {
  /** Swatches, the brand's own first: an id, a CSS colour and its name. */
  options: readonly { id: string; colour: string; label: string }[];
  /** The picked swatch's id; its name shows under the row. */
  value: string | null;
  /** Called with the picked swatch's id. */
  onValueChange: (value: string) => void;
}

/**
 * `PickColour` — swatches; the current one ringed and named.
 *
 * @example
 * <PickColour options={[{ id: "brand", colour: "oklch(0.6 0.2 30)", label: "Halo orange" }]} value="brand" onValueChange={setColour} />
 */
export function PickColour({ options, value, onValueChange }: PickColourProps) {
  const { close, sheet } = usePickContext();
  const current = options.find((o) => o.id === value);
  return (
    <div className={sheet ? "px-2 pt-1 pb-1" : "px-2 pt-0.5 pb-1.5"}>
      <div className={cn("flex flex-wrap", sheet ? "gap-3.5" : "gap-2.5")}>
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-label={option.label}
            aria-pressed={option.id === value}
            data-pick-option=""
            onClick={() => {
              onValueChange(option.id);
              close();
            }}
            className={cn(
              "block rounded-full border border-foreground/10",
              sheet ? "size-10" : "size-7",
              option.id === value &&
                "outline-2 outline-offset-2 outline-foreground",
            )}
            style={{ background: option.colour }}
          />
        ))}
      </div>
      {current ? (
        <div
          className={cn(
            "mt-2 text-muted-foreground",
            sheet ? "text-sm" : "text-xs",
          )}
        >
          {current.label}
        </div>
      ) : null}
    </div>
  );
}
