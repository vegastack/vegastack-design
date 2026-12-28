// @vegastack add-filter-menu@0.219.0 sha256-FFOtnfIwL3mQofyIpxT6Fa82f/JNuQz3/ICMdDelCUg=

"use client";

import * as React from "react";
import {
  Check,
  ChevronRight,
  ListTree,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import { cn } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import { PanelSearch, PanelSearchField } from "@/components/ui/panel-search";
import { FilterBuilderHeadContext } from "@/components/ui/filter-builder";
import {
  LIST_SEARCH_FROM,
  OptionSkeletons,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { checkMarkClasses } from "@/lib/panel-row";
import {
  ListToolbarDrillHeader,
  ListToolbarPopover,
  type ListToolbarPopoverProps,
  ListToolbarSheetDone,
} from "@/components/ui/list-toolbar";
import { FieldCounter } from "@/components/ui/field";
import { LoadMore } from "@/components/ui/load-more";
import { Spinner } from "@/components/ui/spinner";
import {
  useAsyncSearch,
  type AsyncSearchLoader,
} from "@/components/ui/use-async-search";

/**
 * + Filter and Clear: the row's ghost chips — the same 28px pill and 12px type as the facets, no
 * border, so the row is one family (a rectangle beside pills read as a different control).
 */
export const FILTER_ROW_ACTION =
  "h-7 shrink-0 gap-1 rounded-capsule ps-2 pe-2.5 text-xs font-medium text-muted-foreground [&_svg:not([class*='size-'])]:size-3.5";

/* ---
`AddFilterMenu` is `+ Filter`, at the end of a `FilterRow`. Its popover opens on one input,
"Filter by…", that takes both a field name and plain language. Typing narrows the field list; when
the page passes `ai` and the text reads as a phrase (two or more words, or a word no field
matches), the first item is "✦ Filter with AI: “…”", and Enter on it sends the text to the page's
AI filter, whose result comes back as ordinary chips. Nothing is sent while typing. Without `ai`
there is no ✦ anywhere and nothing else changes, so the feature hides cleanly. Picking a field
with an editor drills into it in the same popover (‹ back); a field without one goes to the host.
"Advanced filter" drills into the page's condition builder in the same popover, which widens for
it — never a dialog. The DS holds no AI: `ai.onSubmit` is the page's, and after a run that added
filters the popover closes and `ai.onApplied` fires, where the page toasts with Undo
(`useAiFilterApplied`).
--- */

/** A field + Filter offers. */
export interface AddFilterField {
  /** Stable key. */
  key: string;
  /** The field's name ("Priority"). */
  label: string;
  /**
   * A leading icon.
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * The value picker that opens in place when the field is picked. A function gets `done`, which
   * closes the popover. Omitted, picking the field calls `onPick` and closes.
   * @default undefined
   */
  editor?: React.ReactNode | ((done: () => void) => React.ReactNode);
  /**
   * Other words that find the field ("owner" for Assignee).
   * @default []
   */
  keywords?: readonly string[];
  /**
   * The field's part of the list: a hairline stands between two fields of different sections
   * (the choice fields first, then the rest).
   * @default undefined
   */
  section?: string;
  /**
   * What the field filters by now ("Ordered"), muted at the row's end.
   * @default undefined
   */
  summary?: React.ReactNode;
  /**
   * The comparisons the field's values page offers ("is", "is not", "contains"), as a quiet
   * picker at the end of its header. Omitted, the header has none.
   * @default undefined
   */
  operators?: readonly { value: string; label: string }[];
  /**
   * The comparison chosen now.
   * @default the first of `operators`
   */
  operator?: string;
  /**
   * Called with the next comparison.
   * @default undefined
   */
  onOperatorChange?: (operator: string) => void;
}

/** What the page's AI filter did with a request. */
export interface AiFilterResult {
  /** How many filters it added (as chips the page renders). */
  added: number;
  /**
   * The words it could not match — listed, never guessed.
   * @default []
   */
  unmatched?: readonly string[];
  /**
   * The request was refused (over a limit, the AI unavailable): this message shows under the
   * input, as a thrown error's does, and the fields stay usable.
   * @default undefined
   */
  error?: string | null;
}

/** The page's AI filter. Absent: no ✦ anywhere. */
export interface AddFilterAi {
  /**
   * Turn the request into filters. Reject (or throw) when the AI is unavailable or over its limit:
   * the thrown `Error`'s message shows under the input (`labels.unavailable` when it has none), or
   * resolve with `error` set to show that instead.
   */
  onSubmit: (text: string) => Promise<AiFilterResult> | AiFilterResult;
  /**
   * The most characters a request may hold (`String.length` of the trimmed text, as a server
   * counts it). Nothing typed or pasted is cut: past it the AI item is withheld (fields still
   * match) and `maxLengthMessage` shows under the input.
   * @default undefined
   */
  maxLength?: number;
  /**
   * What the input says while past `maxLength`, given how many characters are over — the host's
   * words ("A filter request can be up to 200 characters. Remove 12 to send.").
   * @default (excess) => `Remove ${excess} characters`
   */
  maxLengthMessage?: (excess: number) => string;
  /**
   * After a run that added filters, once the popover has closed: say what it did (a toast with
   * Undo — `useAiFilterApplied`).
   * @default undefined
   */
  onApplied?: (result: AiFilterResult, text: string) => void;
}

/** The words `AddFilterMenu` shows. */
export interface AddFilterMenuLabels {
  /** The trigger's text and the popover's name. */
  filter: string;
  /** The input's placeholder. */
  placeholder: string;
  /** The fields group's heading. */
  fields: string;
  /** The AI item ("Filter with AI: “…”"). */
  withAi: (text: string) => string;
  /** While the AI works. */
  working: string;
  /** No AI, and no field matches the text. */
  noMatch: string;
  /** Nothing typed and no field left: each one already has its chip. */
  allInUse: string;
  /** The AI added nothing. */
  nothingAdded: string;
  /** The AI could not run. */
  unavailable: string;
  /** The words it could not match. */
  unmatched: (terms: readonly string[]) => string;
  /** The drill-in's back button. */
  back: string;
  /** The advanced filter entry, and its page's title. */
  advanced: string;
  /** The comparison picker's accessible name on a field's page. */
  operator?: string;
  /** On a phone, a page's head end: closes the sheet, the choices already applied. */
  done?: string;
}

const DEFAULT_LABELS: Required<AddFilterMenuLabels> = {
  filter: "Filter",
  placeholder: "Search fields",
  fields: "Fields",
  withAi: (text) => `Filter with AI: “${text}”`,
  working: "Working…",
  noMatch: "No fields match",
  allInUse: "Every filter is in use",
  nothingAdded: "No filters added.",
  unavailable: "AI filters aren't available right now; pick a field instead.",
  unmatched: (terms) =>
    `Couldn't match ${terms.map((term) => `“${term}”`).join(", ")}.`,
  back: "Back",
  advanced: "Advanced filter",
  operator: "Condition",
  done: "Done",
};

/* ------------------------------------------------------------------------------------------------
 * AddFilterMenu
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `AddFilterMenu`. */
export interface AddFilterMenuProps {
  /** The fields that can filter, in the order offered. */
  fields: readonly AddFilterField[];
  /**
   * Called when a field without an `editor` is picked: add its chip, closed — the member opens it
   * to choose values. Nothing opens by itself.
   * @default undefined
   */
  onPick?: (key: string) => void;
  /**
   * The page's AI filter. Omit it where the AI module is off: no ✦ anywhere.
   * @default undefined
   */
  ai?: AddFilterAi;
  /**
   * "Advanced filter" at the foot: the page's condition builder (a `FilterBuilder`), drilled into
   * inside the same popover, which widens for it. A function gets `done`, which closes the popover.
   * @default undefined
   */
  advanced?: React.ReactNode | ((done: () => void) => React.ReactNode);
  /**
   * Whether the popover is open (controlled).
   * @default undefined
   */
  open?: boolean;
  /**
   * Called when it opens or closes.
   * @default undefined
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * What opens the menu: the toolbar's Filter button (`ListToolbar`'s `filter.menu`). It is passed
   * on unchanged, its props and ref kept.
   * @default the filter row's "+ Filter"
   */
  trigger?: React.ReactElement;
  /**
   * Open beside this element, with no trigger of its own: a table column's menu opens Filter for
   * that column (with `open`, `onOpenChange` and the column's field). Wins over `trigger`.
   * @default undefined
   */
  anchor?: ListToolbarPopoverProps["anchor"];
  /**
   * The text the input opens with — the last AI prompt when "Edit filters" reopens the menu from
   * a list with no results. Each opening starts from it.
   * @default ""
   */
  initialQuery?: string;
  /**
   * The component's words.
   * @default English
   */
  labels?: Partial<AddFilterMenuLabels>;
}

/** What the input says past the AI's limit when the host gave no words. */
const defaultExcessMessage = (excess: number) =>
  `Remove ${excess} ${excess === 1 ? "character" : "characters"}`;

/** The advanced filter page's key — never a field key. */
const ADVANCED = "\u0000advanced";

/** Words in the text: runs of non-space characters. */
const wordCount = (text: string) =>
  text === "" ? 0 : text.split(/\s+/u).length;

type Option =
  | { kind: "ai"; id: string }
  | { kind: "field"; id: string; field: AddFilterField };

/**
 * `AddFilterMenu` — `+ Filter`: one input ("Filter by…") that both narrows the field list and, when
 * the page passes `ai` and the text reads as a phrase, offers "✦ Filter with AI: “…”" first —
 * Enter on it sends the request. Arrow keys pick a field; a field with an editor opens it in the
 * same popover (‹ back).
 * A pending spinner, then the popover closes on success (the page shows the chips; `ai.onApplied`
 * toasts with Undo), or says what went wrong and keeps the fields usable. "Advanced filter" opens the
 * page's condition builder in the same, wider popover. A bottom sheet on a phone.
 *
 * @example
 * <AddFilterMenu
 *   fields={[{ key: "priority", label: "Priority", editor: <PriorityPicker /> }]}
 *   onPick={addFilter}
 *   ai={aiOn ? { onSubmit: (text) => applyAiFilter("tasks", text) } : undefined}
 * />
 */
export function AddFilterMenu({
  fields,
  onPick,
  ai,
  advanced,
  open: openProp,
  onOpenChange,
  trigger: triggerProp,
  anchor,
  initialQuery = "",
  labels: labelsProp,
}: AddFilterMenuProps) {
  const labels = {
    ...DEFAULT_LABELS,
    // The input takes plain language too while the AI is on.
    placeholder: ai ? "Filter by…" : DEFAULT_LABELS.placeholder,
    ...labelsProp,
  } as Required<AddFilterMenuLabels>;
  const [openState, setOpenState] = React.useState(false);
  const open = openProp ?? openState;
  const setOpen = React.useCallback(
    (next: boolean) => {
      if (openProp === undefined) setOpenState(next);
      onOpenChange?.(next);
    },
    [openProp, onOpenChange],
  );
  const [query, setQuery] = React.useState("");
  const [page, setPage] = React.useState<string | null>(null);
  const [active, setActive] = React.useState(0);
  const [pending, setPending] = React.useState(false);
  const [message, setMessage] = React.useState<{
    text: string;
    error: boolean;
  } | null>(null);
  const listId = React.useId();
  const messageId = React.useId();
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const lastField = React.useRef<string | null>(null);

  // Every opening starts fresh, focus in the input.
  React.useEffect(() => {
    if (!open) {
      lastField.current = null;
      return;
    }
    setQuery(initialQuery);
    setPage(null);
    setMessage(null);
    setActive(0);
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const text = query.trim();
  // How far a request is past the AI's limit (0 within it): the AI item waits, and says why.
  const overBy =
    ai?.maxLength !== undefined ? Math.max(0, text.length - ai.maxLength) : 0;
  const nearLimit =
    ai?.maxLength !== undefined && text.length >= ai.maxLength * 0.8;
  const counterId = React.useId();
  const needle = text.toLowerCase();
  const matches = fields.filter(
    (field) =>
      needle === "" ||
      field.label.toLowerCase().includes(needle) ||
      field.keywords?.some((word) => word.toLowerCase().includes(needle)),
  );
  const exact = matches.findIndex(
    (field) => field.label.toLowerCase() === needle,
  );
  // A phrase goes to the AI: two or more words, or a word no field matches.
  const offerAi =
    ai != null &&
    text !== "" &&
    // A request past the limit (an `initialQuery` longer than it) is never sent.
    (ai.maxLength === undefined || text.length <= ai.maxLength) &&
    (wordCount(text) >= 2 || matches.length === 0);
  const options: Option[] = [
    ...(offerAi ? [{ kind: "ai", id: `${listId}-ai` } as const] : []),
    ...matches.map((field) => ({
      kind: "field" as const,
      id: `${listId}-${field.key}`,
      field,
    })),
  ];
  // Typing points at the exact field if there is one, else at the AI item.
  React.useEffect(() => {
    setActive(exact >= 0 ? exact + (offerAi ? 1 : 0) : 0);
    setMessage(null);
  }, [query]); // eslint-disable-line react-hooks/exhaustive-deps

  // Where the keys go when a page opens or closes (TBH-4): a field's page hands them to its first
  // control (`data-autofocus`, else the first input, list or button under the header); Back hands
  // them to the search, on the field it came from. The popup's own focus handling moves focus to
  // the panel when the focused row unmounts, so the hand-over repeats until it holds.
  const pageBodyRef = React.useRef<HTMLDivElement | null>(null);
  React.useLayoutEffect(() => {
    if (!open) return;
    if (page == null && lastField.current != null) {
      const index = options.findIndex(
        (o) => o.kind === "field" && o.field.key === lastField.current,
      );
      if (index >= 0) setActive(index);
    }
    const target = (): HTMLElement | null => {
      if (page == null) return inputRef.current;
      const body = pageBodyRef.current;
      if (!body) return null;
      return (
        body.querySelector<HTMLElement>("[data-autofocus]") ??
        body.querySelector<HTMLElement>(
          'input:not([type=hidden]):not([disabled]), textarea, [role="listbox"][tabindex], [role="combobox"], button:not([disabled])',
        )
      );
    };
    const place = () => {
      const el = target();
      if (!el || document.activeElement === el) return;
      // Never take the keys back from a control the person is already in on this page.
      const current = document.activeElement as HTMLElement | null;
      if (
        page != null &&
        current &&
        pageBodyRef.current?.contains(current) &&
        current.matches(
          "input, textarea, [role=listbox], [role=combobox], button",
        )
      )
        return;
      el.focus({ preventScroll: true });
    };
    place();
    const frame = requestAnimationFrame(place);
    const timers = [50, 150].map((ms) => window.setTimeout(place, ms));
    return () => {
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
    };
  }, [page, open]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep the highlighted option in sight in everything that scrolls round it: the list, clear of
  // its fade (`scroll-py`), and a phone's sheet.
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const activeId = options[active]?.id;
  React.useEffect(() => {
    const option = activeId ? document.getElementById(activeId) : null;
    if (!option || !listRef.current?.contains(option)) return;
    option.scrollIntoView({ block: "nearest" });
    // Back from a field's editor remounts the list at the top: reveal the option again.
  }, [activeId, page]);

  const done = () => setOpen(false);
  const runAi = async (request: string) => {
    if (!ai || pending) return;
    if (ai.maxLength !== undefined && request.length > ai.maxLength) return;
    setPending(true);
    setMessage(null);
    try {
      const result = await ai.onSubmit(request);
      if (result.error) {
        setMessage({ text: result.error, error: true });
        return;
      }
      if (result.added > 0) {
        done();
        ai.onApplied?.(result, request);
        return;
      }
      setMessage({
        text: [
          labels.nothingAdded,
          result.unmatched?.length ? labels.unmatched(result.unmatched) : null,
        ]
          .filter(Boolean)
          .join(" "),
        error: false,
      });
    } catch (error) {
      // The host's words when it threw some; never swallowed.
      setMessage({
        text:
          error instanceof Error && error.message
            ? error.message
            : labels.unavailable,
        error: true,
      });
    } finally {
      setPending(false);
    }
  };
  const choose = (option: Option | undefined) => {
    if (!option) return;
    if (option.kind === "ai") {
      void runAi(text);
      return;
    }
    if (option.field.editor != null) {
      lastField.current = option.field.key;
      setPage(option.field.key);
      return;
    }
    onPick?.(option.field.key);
    done();
  };

  const drilled =
    page != null && page !== ADVANCED
      ? fields.find((field) => field.key === page)
      : undefined;
  const drilledTitle =
    page === ADVANCED ? labels.advanced : (drilled?.label ?? null);
  const drilledContent =
    page === ADVANCED
      ? typeof advanced === "function"
        ? advanced(done)
        : advanced
      : typeof drilled?.editor === "function"
        ? drilled.editor(done)
        : drilled?.editor;

  // The Advanced filter page's header end, where its builder puts "Match all | Match any".
  const [headSlot, setHeadSlot] = React.useState<HTMLElement | null>(null);
  const operatorPicker =
    drilled?.operators && drilled.operators.length > 0 ? (
      <Select
        items={Object.fromEntries(
          drilled.operators.map((o) => [o.value, o.label]),
        )}
        value={drilled.operator ?? drilled.operators[0]!.value}
        onValueChange={(next) => {
          if (next != null) drilled.onOperatorChange?.(String(next));
        }}
      >
        <SelectTrigger
          size="sm"
          variant="ghost"
          aria-label={labels.operator}
          data-slot="add-filter-menu-operator"
          // The pressed fill at most: no border after a click (judge 25).
          className="w-fit shrink-0 gap-1 border-transparent ps-2 pe-1.5 text-muted-foreground hover:border-transparent aria-expanded:border-transparent dark:border-transparent dark:hover:border-transparent"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} align="end">
          {drilled.operators.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    ) : undefined;

  const body =
    drilledTitle != null ? (
      <div
        data-slot={
          page === ADVANCED
            ? "add-filter-menu-advanced-page"
            : "add-filter-menu-editor"
        }
        className="flex min-w-0 flex-col"
      >
        {/* The header draws its own hairline (adv: one line under the head). On a phone it is
            the sheet's own head, with Done at its end (filter390, adv390), and this box holds at
            most the comparison picker, at the top of the page. */}
        <div className="empty:hidden">
          <ListToolbarDrillHeader
            title={drilledTitle}
            backLabel={labels.back}
            onBack={() => setPage(null)}
            sheetAction={
              <ListToolbarSheetDone>{labels.done}</ListToolbarSheetDone>
            }
            action={
              page === ADVANCED ? (
                <span
                  ref={setHeadSlot}
                  data-slot="add-filter-menu-advanced-switch"
                  className="flex shrink-0 items-center empty:hidden"
                />
              ) : (
                operatorPicker
              )
            }
          />
        </div>
        <div
          ref={pageBodyRef}
          data-slot="add-filter-menu-page-body"
          className="flex min-w-0 flex-col"
        >
          {page === ADVANCED ? (
            // The builder brings its own padding; a long one scrolls inside the panel, never past
            // the window.
            <FilterBuilderHeadContext.Provider value={headSlot}>
              <div
                data-slot="add-filter-menu-advanced-body"
                className="relative -mx-1.25 -mb-1.25 -mt-1.25 flex max-h-[min(28rem,60dvh)] min-h-0 flex-col overflow-hidden"
              >
                {drilledContent}
              </div>
            </FilterBuilderHeadContext.Provider>
          ) : (
            drilledContent
          )}
        </div>
      </div>
    ) : (
      <div data-slot="add-filter-menu-body" className="flex min-w-0 flex-col">
        {/* The one search row every list draws (TBH-7): as wide as the panel, a hairline under it. */}
        <PanelSearch
          data-slot="add-filter-menu-input"
          // The list scrolls on its own, so the search stands still without sticking (and keeps
          // its 5px over the first row).
          className="static -mx-1.25 -mt-1.25 mb-1.25"
        >
          <PanelSearchField
            ref={inputRef}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            aria-describedby={
              [
                message != null || overBy > 0 ? messageId : null,
                nearLimit ? counterId : null,
              ]
                .filter(Boolean)
                .join(" ") || undefined
            }
            aria-invalid={overBy > 0 || undefined}
            placeholder={labels.placeholder}
            aria-label={labels.filter}
            role="combobox"
            aria-expanded
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={options[active]?.id}
            className="[&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden"
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setActive((index) => Math.min(index + 1, options.length - 1));
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                setActive((index) => Math.max(index - 1, 0));
              } else if (
                event.key === "Enter" &&
                !event.nativeEvent.isComposing &&
                event.keyCode !== 229
              ) {
                event.preventDefault();
                choose(options[active]);
              }
            }}
          />
          {pending ? <Spinner aria-hidden /> : null}
        </PanelSearch>
        {ai?.maxLength !== undefined ? (
          <FieldCounter
            id={counterId}
            data-slot="add-filter-menu-counter"
            value={text}
            maxLength={ai.maxLength}
            className="self-end px-2"
          />
        ) : null}
        {message == null && overBy > 0 ? (
          <p
            id={messageId}
            data-slot="add-filter-menu-message"
            data-state="error"
            className="px-2 py-1 text-sm text-destructive-text"
          >
            {(ai?.maxLengthMessage ?? defaultExcessMessage)(overBy)}
          </p>
        ) : null}
        {message != null ? (
          <p
            id={messageId}
            role="status"
            data-slot="add-filter-menu-message"
            data-state={message.error ? "error" : undefined}
            className={cn(
              "px-2 py-1 text-sm",
              message.error ? "text-destructive-text" : "text-muted-foreground",
            )}
          >
            {message.text}
          </p>
        ) : null}
        <div
          id={listId}
          ref={listRef}
          role="listbox"
          aria-label={labels.fields}
          data-slot="add-filter-menu-list"
          // The field keeps the focus and moves the highlight, so the scroller is no Tab stop. Ten
          // whole rows, then it scrolls (TBH-7); a phone's sheet scrolls round it.
          tabIndex={-1}
          // Full-bleed (`-mx-1.25 px-1.25`), so a section's hairline runs from edge to edge inside
          // it with nothing to scroll sideways.
          className="relative -mx-1.25 flex max-h-70 min-w-0 flex-col overflow-x-hidden overflow-y-auto scrollbar-shown overscroll-contain px-1.25 pointer-coarse:max-h-110"
        >
          {options.map((option, index) => {
            const previous = options[index - 1];
            const divider =
              option.kind === "field" &&
              previous?.kind === "field" &&
              (previous.field.section ?? "") !== (option.field.section ?? "");
            return (
              <React.Fragment key={option.id}>
                {divider ? (
                  <div
                    aria-hidden
                    data-slot="add-filter-menu-divider"
                    className="-mx-1.25 my-1.25 h-px shrink-0 bg-border"
                  />
                ) : null}
                {option.kind === "ai" ? (
                  <div
                    id={option.id}
                    role="option"
                    aria-selected={index === active}
                    data-slot="add-filter-menu-ai"
                    data-highlighted={index === active ? "" : undefined}
                    onPointerMove={() => setActive(index)}
                    onClick={() => choose(option)}
                    className="flex h-7 min-w-0 shrink-0 cursor-default items-center gap-1.5 rounded-item px-2 text-sm data-highlighted:bg-state-hover pointer-coarse:touch-row"
                  >
                    <Sparkles
                      aria-hidden
                      className="size-4 shrink-0 text-muted-foreground pointer-coarse:size-5"
                    />
                    <span className="min-w-0 truncate">
                      {pending ? labels.working : labels.withAi(text)}
                    </span>
                  </div>
                ) : (
                  <div
                    id={option.id}
                    role="option"
                    aria-selected={index === active}
                    data-slot="add-filter-menu-field"
                    data-highlighted={index === active ? "" : undefined}
                    onPointerMove={() => setActive(index)}
                    onClick={() => choose(option)}
                    className="flex h-7 min-w-0 shrink-0 cursor-default items-center gap-1.5 rounded-item px-2 text-sm data-highlighted:bg-state-hover pointer-coarse:touch-row [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground"
                  >
                    {option.field.icon}
                    <span className="min-w-0 flex-1 truncate">
                      {option.field.label}
                    </span>
                    {option.field.summary != null ? (
                      <span
                        data-slot="add-filter-menu-summary"
                        className="min-w-0 max-w-1/2 truncate text-muted-foreground"
                      >
                        {option.field.summary}
                      </span>
                    ) : null}
                    {option.field.editor != null ? (
                      <ChevronRight aria-hidden className="size-4" />
                    ) : null}
                  </div>
                )}
              </React.Fragment>
            );
          })}
          {/* "No fields match" answers a search; with nothing typed and only the advanced page
              left (every field already a facet), the menu just offers that page. */}
          {options.length === 0 && (text !== "" || advanced == null) ? (
            <p className="flex h-7 shrink-0 items-center px-2 text-sm text-muted-foreground pointer-coarse:h-11">
              {text === "" ? labels.allInUse : labels.noMatch}
            </p>
          ) : null}
        </div>
        {advanced != null ? (
          <>
            {options.length > 0 || text !== "" ? (
              <div
                aria-hidden
                data-slot="add-filter-menu-divider"
                className="-mx-1.25 my-1.25 h-px bg-border"
              />
            ) : null}
            <Button
              variant="ghost"
              data-slot="add-filter-menu-advanced"
              // On the field rows' lines: no border box, the same inset, glyphs and touch sizes.
              className="h-7 w-full min-w-0 justify-start gap-1.5 rounded-item border-0 px-2 text-sm font-normal pointer-coarse:touch-row pointer-coarse:px-2 [&_svg]:text-muted-foreground"
              onClick={() => setPage(ADVANCED)}
            >
              <ListTree aria-hidden />
              <span className="min-w-0 flex-1 truncate text-start">
                {labels.advanced}
              </span>
              {/* 16px as the field rows' chevrons, on a phone too (a bare glyph grows to 20). */}
              <ChevronRight aria-hidden className="size-4" />
            </Button>
          </>
        ) : null}
      </div>
    );

  return (
    <ListToolbarPopover
      title={labels.filter}
      align="end"
      size={page === ADVANCED ? "lg" : "default"}
      open={open}
      onOpenChange={setOpen}
      data-slot="add-filter-menu-content"
      anchor={anchor}
      trigger={
        anchor != null
          ? undefined
          : (triggerProp ?? (
              <Button
                variant="ghost"
                size="sm"
                data-slot="add-filter-menu-trigger"
                className={cn(
                  FILTER_ROW_ACTION,
                  "aria-expanded:bg-state-selected aria-expanded:text-foreground",
                )}
              >
                <Plus aria-hidden />
                {labels.filter}
              </Button>
            ))
      }
    >
      {body}
    </ListToolbarPopover>
  );
}

/* ------------------------------------------------------------------------------------------------
 * FilterValueList, FilterValueInput — a field's values page inside Filter (TBH-4)
 * ----------------------------------------------------------------------------------------------*/

/** One value a `FilterValueList` offers. */
export interface FilterValueOption {
  /** Stable key, what the filter stores. */
  value: string;
  /** The words searched and read out ("Ordered", "Asha Rao"). */
  label: string;
  /**
   * What the row shows in place of the plain label: the option's coloured tag, a person's name.
   * @default the label
   */
  render?: React.ReactNode;
  /**
   * A leading picture: a person's avatar, a calendar glyph.
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * Muted words after the label ("(you)").
   * @default undefined
   */
  hint?: React.ReactNode;
  /**
   * An action instead of a value ("Choose a date…"): choosing the row calls it.
   * @default undefined
   */
  onSelect?: () => void;
}

/** The words `FilterValueList` shows. */
export interface FilterValueListLabels {
  /** The search row's placeholder and name. */
  search: string;
  /** No option matches the search. */
  noMatch: string;
  /** While the options load (read out). */
  loading: string;
  /** The options could not load. */
  error: string;
  /** The retry button. */
  retry: string;
  /** The list's name. */
  list: string;
}

const VALUE_LIST_LABELS: FilterValueListLabels = {
  search: "Search",
  noMatch: "No matches",
  loading: "Loading…",
  error: "Couldn't load the options",
  retry: "Try again",
  list: "Values",
};

const NO_VALUES: readonly FilterValueOption[] = [];
const NO_SEARCH: AsyncSearchLoader<FilterValueOption> = () =>
  Promise.resolve({ items: [] });

/** Props accepted by `FilterValueList`. */
export interface FilterValueListProps {
  /**
   * The values, in the order offered. Not with `search`, which brings them.
   * @default []
   */
  options?: readonly FilterValueOption[];
  /**
   * The values come from the server: a page for the words typed (debounced; an answer that comes
   * late is dropped), the next as the list nears its end. The search row always shows. Loading, a
   * failure and Try again are then the list's own, without `loading`, `error` and `onRetry`.
   * @default undefined
   */
  search?: AsyncSearchLoader<FilterValueOption>;
  /**
   * Rows after a hairline, after the options: "No owner", "Choose a date…", "No date".
   * @default []
   */
  extra?: readonly FilterValueOption[];
  /** The chosen values (one at most unless `multiple`). */
  value: readonly string[];
  /** Called with the next values on every choice: the list filters at once. */
  onValueChange: (value: string[]) => void;
  /**
   * Several values, each row with a checkbox; one value shows a check at the row's end instead.
   * @default true
   */
  multiple?: boolean;
  /**
   * The options are loading: ten skeleton rows, the list's own height, so nothing resizes.
   * @default false
   */
  loading?: boolean;
  /**
   * The options could not load: this message (or `labels.error`) and Try again.
   * @default undefined
   */
  error?: React.ReactNode;
  /**
   * Try loading again.
   * @default undefined
   */
  onRetry?: () => void;
  /**
   * The search row: by itself from nine options on (TBH-7).
   * @default more than 8 options
   */
  searchable?: boolean;
  /**
   * The loading rows' shape: `people` draws a face circle after each checkbox.
   * @default "plain"
   */
  skeleton?: "plain" | "people";
  /**
   * The component's words.
   * @default English
   */
  labels?: Partial<FilterValueListLabels>;
}

/** A checkbox's look, inside an option (the option is what takes the press). */
function CheckMark({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden
      data-slot="filter-value-check"
      data-checked={checked ? "" : undefined}
      className={checkMarkClasses}
    >
      {checked ? <Check /> : null}
    </span>
  );
}

/**
 * `FilterValueList` — a field's values on its page inside Filter: options (with a checkbox each,
 * or one choice with a check), the field's own extra rows after a hairline ("No owner", "Choose a
 * date…"), a search row from nine options on, ten skeleton rows while loading and a failed state
 * with Try again. Every choice reports at once, so the list filters as you pick.
 *
 * @example
 * <FilterValueList
 *   options={statuses.map((s) => ({ value: s.id, label: s.name, render: <StatusTag status={s} /> }))}
 *   value={chosen}
 *   onValueChange={setChosen}
 * />
 */
export function FilterValueList({
  options: given = NO_VALUES,
  search,
  extra = [],
  value,
  onValueChange,
  multiple = true,
  loading: loadingProp = false,
  error: errorProp,
  onRetry: onRetryProp,
  searchable,
  skeleton = "plain",
  labels: labelsProp,
}: FilterValueListProps) {
  const labels = { ...VALUE_LIST_LABELS, ...labelsProp };
  const [query, setQuery] = React.useState("");
  const remote = useAsyncSearch(search ?? NO_SEARCH, {
    enabled: search != null,
    errorMessage: () => labels.error,
  });
  const options = search ? remote.items : given;
  // Rows already there stay while the next words are asked; only an empty list shows the skeleton.
  const loading = search
    ? remote.items.length === 0 && !remote.settled && remote.error == null
    : loadingProp;
  // A failed next page keeps the rows above it.
  const error = search
    ? remote.items.length > 0 && remote.settled
      ? undefined
      : remote.error
    : errorProp;
  const onRetry = search ? remote.reload : onRetryProp;
  const [active, setActive] = React.useState(0);
  const listId = React.useId();
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const listRef = React.useRef<HTMLDivElement | null>(null);
  // One rule for the search row (TBH-7): from nine options, while loading (the count isn't known
  // yet), and while a search is typed. Once shown it stays until the page closes, so a list that
  // arrives short — or shrinks — never hides a query still filtering it.
  const wantsSearch =
    loading ||
    query !== "" ||
    options.length + extra.length >= LIST_SEARCH_FROM;
  const [searchShown, setSearchShown] = React.useState(false);
  React.useEffect(() => {
    if (wantsSearch) setSearchShown(true);
  }, [wantsSearch]);
  const showSearch =
    search != null || (searchable ?? (wantsSearch || searchShown));
  const needle = query.trim().toLowerCase();
  const shown = search
    ? options
    : options.filter(
        (o) => needle === "" || o.label.toLowerCase().includes(needle),
      );
  const tail = needle === "" ? extra : [];
  const rows = [...shown, ...tail];
  const busy = loading || error != null;

  // Focus lands where the keys work: the search row, else the list.
  React.useEffect(() => {
    const frame = requestAnimationFrame(() =>
      (showSearch ? inputRef.current : listRef.current)?.focus(),
    );
    return () => cancelAnimationFrame(frame);
  }, [showSearch]);
  // A search starts at the top; the page opens on the chosen value (judge 23).
  const firstChosen = Math.max(
    0,
    rows.findIndex((o) => value.includes(o.value)),
  );
  const searched = React.useRef(query);
  React.useEffect(() => {
    if (searched.current === query) setActive(firstChosen);
    else {
      searched.current = query;
      setActive(0);
    }
  }, [query]); // eslint-disable-line react-hooks/exhaustive-deps
  // Nothing points at, or picks, a row that isn't on screen: while loading or failed the rows
  // aren't drawn.
  const activeId =
    !busy && rows[active] ? `${listId}-${rows[active].value}` : undefined;
  React.useEffect(() => {
    if (!activeId) return;
    document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  const choose = (option: FilterValueOption | undefined) => {
    // Rows that still answer the words before are looked at, never picked.
    if (!option || busy || (search && !remote.settled)) return;
    if (option.onSelect) return option.onSelect();
    const on = value.includes(option.value);
    if (multiple)
      onValueChange(
        on ? value.filter((v) => v !== option.value) : [...value, option.value],
      );
    else onValueChange(on ? [] : [option.value]);
  };
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (busy) {
      if (event.key === "Enter") event.preventDefault();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => Math.min(i + 1, rows.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (event.key === "Home" && !showSearch) {
      event.preventDefault();
      setActive(0);
    } else if (event.key === "End" && !showSearch) {
      event.preventDefault();
      setActive(rows.length - 1);
    } else if (
      (event.key === "Enter" || (event.key === " " && !showSearch)) &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      choose(rows[active]);
    }
  };

  const row = (option: FilterValueOption, index: number) => {
    const checked = !option.onSelect && value.includes(option.value);
    return (
      <div
        key={option.value}
        id={`${listId}-${option.value}`}
        role="option"
        aria-selected={checked}
        data-slot="filter-value-option"
        data-highlighted={index === active ? "" : undefined}
        onPointerMove={() => setActive(index)}
        onClick={() => choose(option)}
        className="flex h-7 min-w-0 shrink-0 cursor-default items-center gap-2 rounded-item px-2 text-sm data-highlighted:bg-state-hover pointer-coarse:touch-row [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0"
      >
        {multiple && !option.onSelect ? <CheckMark checked={checked} /> : null}
        {option.icon != null ? (
          <span className="flex shrink-0 items-center text-muted-foreground">
            {option.icon}
          </span>
        ) : null}
        <span className="flex min-w-0 flex-1 items-center gap-1">
          <span className="min-w-0 truncate">
            {option.render ?? option.label}
          </span>
          {option.hint != null ? (
            <span className="text-muted-foreground">{option.hint}</span>
          ) : null}
        </span>
        {!multiple && checked ? (
          <Check aria-hidden className="ms-auto size-4" />
        ) : null}
      </div>
    );
  };

  return (
    <div data-slot="filter-value-list" className="flex min-w-0 flex-col">
      {showSearch && (error == null || search) ? (
        <PanelSearch
          data-slot="filter-value-search"
          // The list scrolls on its own, so the search stands still without sticking (and keeps
          // its 5px over the first row).
          className="static -mx-1.25 -mt-1.25 mb-1.25"
        >
          <PanelSearchField
            ref={inputRef}
            data-autofocus=""
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.currentTarget.value);
              if (search) remote.onSearchChange(event.currentTarget.value);
            }}
            placeholder={labels.search}
            aria-label={labels.search}
            role="combobox"
            aria-expanded
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={activeId}
            onKeyDown={onKeyDown}
            className="[&::-webkit-search-cancel-button]:hidden"
          />
        </PanelSearch>
      ) : null}
      {error != null ? (
        <div
          role="status"
          data-slot="filter-value-error"
          className="flex min-h-7 items-center gap-2 ps-2 text-sm text-muted-foreground pointer-coarse:min-h-11"
        >
          <span className="min-w-0 flex-1">
            {typeof error === "string" ? error : labels.error}
          </span>
          {onRetry ? (
            <Button variant="secondary" size="xs" onClick={onRetry}>
              {labels.retry}
            </Button>
          ) : null}
        </div>
      ) : loading ? (
        <div
          data-slot="filter-value-loading"
          role="status"
          className="flex flex-col"
        >
          <span className="sr-only">{labels.loading}</span>
          <OptionSkeletons
            leading={multiple ? <CheckMark checked={false} /> : null}
            face={skeleton === "people"}
          />
        </div>
      ) : (
        <div
          id={listId}
          ref={listRef}
          role="listbox"
          data-autofocus={showSearch ? undefined : ""}
          aria-label={labels.list}
          aria-multiselectable={multiple || undefined}
          aria-activedescendant={showSearch ? undefined : activeId}
          tabIndex={showSearch ? -1 : 0}
          onKeyDown={showSearch ? undefined : onKeyDown}
          data-slot="filter-value-options"
          // The list keeps the focus and points at its highlighted row, which is its focus cue:
          // the global tint over the whole list would read as every row chosen (TBH-4).
          className="relative -mx-1.25 flex max-h-70 min-w-0 flex-col overflow-x-hidden overflow-y-auto scrollbar-shown overscroll-contain px-1.25 outline-none focus-visible:bg-none pointer-coarse:max-h-110"
        >
          {shown.map((option, index) => row(option, index))}
          {shown.length === 0 ? (
            <p className="flex h-7 shrink-0 items-center px-2 text-sm text-muted-foreground pointer-coarse:h-11">
              {labels.noMatch}
            </p>
          ) : null}
          {search && remote.loadMore.hasMore ? (
            <LoadMore
              {...remote.loadMore}
              retryLabel={labels.retry}
              rootMargin="0px 0px 96px 0px"
              skeleton={
                <OptionSkeletons
                  count={2}
                  leading={multiple ? <CheckMark checked={false} /> : null}
                  face={skeleton === "people"}
                />
              }
            />
          ) : null}
          {tail.length > 0 ? (
            <>
              <div
                aria-hidden
                data-slot="filter-value-divider"
                className="-mx-1.25 my-1.25 h-px shrink-0 bg-border"
              />
              {tail.map((option, index) => row(option, shown.length + index))}
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}

/** Props accepted by `FilterValueInput`. */
export interface FilterValueInputProps {
  /** The typed value. */
  value: string;
  /** Called on every keystroke: the list filters as you type. */
  onValueChange: (value: string) => void;
  /**
   * `number` for a number field.
   * @default "text"
   */
  type?: "text" | "number";
  /** The field's accessible name ("Quantity"). */
  "aria-label": string;
  /**
   * Enter: the page closes the menu.
   * @default undefined
   */
  onSubmit?: () => void;
  /**
   * Shown while empty.
   * @default undefined
   */
  placeholder?: string;
}

/**
 * `FilterValueInput` — a number or text field's value page inside Filter: one input, focused, that
 * reports on every keystroke.
 *
 * @example
 * <FilterValueInput type="number" aria-label="Quantity" value={min} onValueChange={setMin} />
 */
export function FilterValueInput({
  value,
  onValueChange,
  type = "text",
  "aria-label": ariaLabel,
  onSubmit,
  placeholder,
}: FilterValueInputProps) {
  const ref = React.useRef<HTMLInputElement | null>(null);
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => ref.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <div data-slot="filter-value-input" className="p-1">
      <Input
        ref={ref}
        data-autofocus=""
        type={type}
        inputMode={type === "number" ? "decimal" : undefined}
        value={value}
        aria-label={ariaLabel}
        placeholder={placeholder}
        onChange={(event) => onValueChange(event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing)
            onSubmit?.();
        }}
      />
    </div>
  );
}
