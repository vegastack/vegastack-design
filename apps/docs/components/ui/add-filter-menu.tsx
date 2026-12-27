// @vegastack add-filter-menu@0.210.0 sha256-jMsXoiz03JXwiiMKfr2uSLb6860n8YQ1e8KEnJRaE2w=

"use client";

import * as React from "react";
import { ChevronRight, Plus, Search, Sparkles } from "lucide-react";
import { cn } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  ListToolbarDrillHeader,
  ListToolbarPopover,
} from "@/components/ui/list-toolbar";
import { FieldCounter } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";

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
}

const DEFAULT_LABELS: AddFilterMenuLabels = {
  filter: "Filter",
  placeholder: "Filter by…",
  fields: "Fields",
  withAi: (text) => `Filter with AI: “${text}”`,
  working: "Working…",
  noMatch: "No field matches",
  allInUse: "Every filter is in use",
  nothingAdded: "No filters added.",
  unavailable: "AI filters aren't available right now; pick a field instead.",
  unmatched: (terms) =>
    `Couldn't match ${terms.map((term) => `“${term}”`).join(", ")}.`,
  back: "Back",
  advanced: "Advanced filter",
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
  initialQuery = "",
  labels: labelsProp,
}: AddFilterMenuProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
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

  // Every opening starts fresh, focus in the input.
  React.useEffect(() => {
    if (!open) return;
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

  // Keep the highlighted option in sight in what scrolls: the list, or the phone's sheet round it.
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const activeId = options[active]?.id;
  React.useEffect(() => {
    const list = listRef.current;
    const option = activeId ? document.getElementById(activeId) : null;
    if (!list || !option || !list.contains(option)) return;
    let box: HTMLElement = list;
    while (
      box.scrollHeight <= box.clientHeight ||
      !/auto|scroll/.test(getComputedStyle(box).overflowY)
    ) {
      if (!box.parentElement || box.parentElement === document.body) return;
      box = box.parentElement;
    }
    const row = option.getBoundingClientRect();
    const view = box.getBoundingClientRect();
    // Clear of the fade at an edge the list runs past.
    const fade = 24;
    if (row.top < view.top + fade) box.scrollTop -= view.top + fade - row.top;
    else if (row.bottom > view.bottom - fade)
      box.scrollTop += row.bottom - view.bottom + fade;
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

  const body =
    drilledTitle != null ? (
      <div
        data-slot={
          page === ADVANCED
            ? "add-filter-menu-advanced-page"
            : "add-filter-menu-editor"
        }
        className="flex min-w-0 flex-col gap-1"
      >
        <ListToolbarDrillHeader
          title={drilledTitle}
          backLabel={labels.back}
          onBack={() => setPage(null)}
        />
        {page === ADVANCED ? (
          // A long condition builder scrolls inside the popover, never past the viewport.
          <div
            data-slot="add-filter-menu-advanced-body"
            className="relative max-h-[min(28rem,60dvh)] min-h-0 overflow-y-auto overscroll-contain px-2 pb-1"
          >
            {drilledContent}
          </div>
        ) : (
          drilledContent
        )}
      </div>
    ) : (
      <div data-slot="add-filter-menu-body" className="flex min-w-0 flex-col">
        {/* The people dropdown's input: a quiet filled field inside the menu's inset, no divider. */}
        <InputGroup
          data-slot="add-filter-menu-input"
          className="mb-1 shrink-0 border-input/30 bg-input/30"
        >
          <InputGroupAddon align="inline-start" aria-hidden="true">
            <Search />
          </InputGroupAddon>
          <InputGroupInput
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
          {pending ? (
            <InputGroupAddon align="inline-end" aria-hidden="true">
              <Spinner />
            </InputGroupAddon>
          ) : null}
        </InputGroup>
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
              "px-1.5 py-1 text-sm",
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
          // The field keeps the focus and moves the highlight, so the scroller is no Tab stop. The
          // rows scroll under it, in a phone's sheet too.
          tabIndex={-1}
          className="relative flex max-h-72 min-w-0 flex-col overflow-y-auto overscroll-contain scroll-fade-y"
        >
          {options.map((option, index) =>
            option.kind === "ai" ? (
              <div
                key={option.id}
                id={option.id}
                role="option"
                aria-selected={index === active}
                data-slot="add-filter-menu-ai"
                data-highlighted={index === active ? "" : undefined}
                onPointerMove={() => setActive(index)}
                onClick={() => choose(option)}
                className="flex h-7 min-w-0 cursor-default items-center gap-1.5 rounded-item px-2 text-sm data-highlighted:bg-state-hover pointer-coarse:touch-row"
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
                key={option.id}
                id={option.id}
                role="option"
                aria-selected={index === active}
                data-slot="add-filter-menu-field"
                data-highlighted={index === active ? "" : undefined}
                onPointerMove={() => setActive(index)}
                onClick={() => choose(option)}
                className="flex h-7 min-w-0 cursor-default items-center gap-1.5 rounded-item px-2 text-sm data-highlighted:bg-state-hover pointer-coarse:touch-row [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground"
              >
                {option.field.icon}
                <span className="min-w-0 flex-1 truncate">
                  {option.field.label}
                </span>
                {option.field.editor != null ? (
                  <ChevronRight aria-hidden className="size-4" />
                ) : null}
              </div>
            ),
          )}
          {/* "No field matches" answers a search; with nothing typed and only the advanced page
              left (every field already a facet), the menu just offers that page. */}
          {options.length === 0 && (text !== "" || advanced == null) ? (
            <p className="px-2 py-1 text-sm text-muted-foreground">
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
                className="-mx-1.25 my-1 h-px bg-border"
              />
            ) : null}
            <Button
              variant="ghost"
              data-slot="add-filter-menu-advanced"
              className="h-7 w-full min-w-0 justify-between gap-1.5 rounded-item px-2 text-sm font-normal pointer-coarse:touch-row [&_svg]:text-muted-foreground"
              onClick={() => setPage(ADVANCED)}
            >
              <span className="min-w-0 truncate">{labels.advanced}</span>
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
      size={page === ADVANCED ? "lg" : "md"}
      open={open}
      onOpenChange={setOpen}
      data-slot="add-filter-menu-content"
      trigger={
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
      }
    >
      {body}
    </ListToolbarPopover>
  );
}
