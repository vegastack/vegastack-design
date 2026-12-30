// @vegastack select@0.234.0 sha256-tLMWCZ6yBM5OVnVljcWrovBBvu4jzOAa7R18P/h5dls=

"use client";

import * as React from "react";
import { Select as SelectPrimitive } from "@base-ui/react/select";
import { cva } from "class-variance-authority";
import { cn, FLOATING, mergeRefs } from "@vegastack/design";
import { useInternalThemeScope } from "@vegastack/design/theme-scope";
import { fieldTriggerClasses } from "@/lib/field-trigger";
import { loadPart } from "@/lib/load-part";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronDownIcon, CheckIcon, ChevronUpIcon } from "lucide-react";

import {
  ItemDescriptionContext,
  useItemDescriptionId,
} from "@/components/ui/item";
import { PersonAvatar, PersonBadge } from "@/components/ui/person-avatar";
import { NoNameCards } from "@/components/ui/person-hover-card";
import type { SearchableSelectProps } from "@/components/ui/searchable-select";

// `Select search` is the searchable picker (Base UI's Combobox, load more, the person rows): it loads
// with the first select that searches, so a plain select never carries it. Server rendering draws
// it in place; mounted in the browser, a closed plain select stands in until its code arrives, and
// stays when the code couldn't be fetched: its next press fetches it again.
const LazySearchableSelect = /* @__PURE__ */ loadPart<LoadedPickerProps>(
  () =>
    import("@/components/ui/searchable-select").then(
      ({ SearchableSelect }) =>
        function SearchableSelectLoaded({
          replay,
          trigger: _trigger,
          intent: _intent,
          ...props
        }: LoadedPickerProps) {
          return (
            <>
              <SearchableSelect {...props} />
              <OnShown run={replay} />
            </>
          );
        },
    ),
  {
    loading: ({ replay: _replay, ...props }) =>
      props.inline ? (
        <InlineLoading {...props} />
      ) : (
        <SelectStandIn {...props} />
      ),
    failed: ({ again }, { replay: _replay, ...props }) =>
      props.inline ? (
        <InlineLoading {...props} again={again} />
      ) : (
        <SelectStandIn {...props} fetchAgain={again} />
      ),
  },
);

/** Props of `<Select search …>`: the data-fed picker with a search field in its popup (DS-2.29). */
export type SelectSearchProps<
  Item,
  Multiple extends boolean | undefined = false,
> = SearchableSelectProps<Item, Multiple> & {
  /** A search field in the popup, over a data-fed list (`items`, `itemToStringLabel`, `itemToKey`). */
  search: true;
};

type PickerProps = SearchableSelectProps<unknown, boolean | undefined>;
/** What a reader did on the stand-in, replayed on the picker when it takes over. */
type Intent = { focused: boolean; opened: boolean };
type StandInProps = PickerProps & {
  intent: React.RefObject<Intent>;
  trigger: React.RefObject<HTMLButtonElement | null>;
};
type LoadedPickerProps = StandInProps & { replay: () => void };

/**
 * An inline list (a phone's page) has no trigger to stand in for: its rows load. When its code
 * couldn't be fetched, `again` fetches it once more.
 */
function InlineLoading({
  "data-slot": slot,
  again,
}: StandInProps & { again?: () => void }) {
  return (
    <div
      aria-busy={again ? undefined : true}
      data-slot={`${slot ?? "searchable-select"}-loading`}
      className="flex flex-col p-1.25"
    >
      {again ? (
        <Button
          variant="outline"
          size="sm"
          className="self-start"
          onClick={again}
        >
          Try again
        </Button>
      ) : (
        <OptionSkeletons count={3} />
      )}
    </div>
  );
}

/** Runs once its Suspense boundary shows its content, after the picker is in the page. */
function OnShown({ run }: { run: () => void }) {
  React.useLayoutEffect(run, [run]);
  return null;
}

/** `Select search`: the picker, with a stand-in that already works in a form while it loads. */
function SearchSelect({ ref, ...props }: PickerProps) {
  const trigger = React.useRef<HTMLButtonElement | null>(null);
  const intent = React.useRef<Intent>({ focused: false, opened: false });
  const setTrigger = React.useMemo(() => mergeRefs(trigger, ref), [ref]);
  const replay = React.useCallback(() => {
    const { focused, opened } = intent.current;
    intent.current = { focused: false, opened: false };
    if (!focused) return;
    trigger.current?.focus({ preventScroll: true });
    // A picker its page already opened stays open.
    if (opened && trigger.current?.getAttribute("aria-expanded") !== "true")
      trigger.current?.click();
  }, []);
  return (
    <LazySearchableSelect
      {...props}
      ref={setTrigger}
      trigger={trigger}
      intent={intent}
      replay={replay}
    />
  );
}

/**
 * The picker's trigger before the picker is here: a closed plain select, so the field's label and
 * id, the value it posts and `required` hold from the first frame.
 */
function SelectStandIn({
  intent,
  trigger,
  fetchAgain,
  // The picker's own retry, for a failed search: never called before the picker is here.
  onRetry: _searchRetry,
  ...props
}: StandInProps & {
  /** The picker's code couldn't be fetched: a press fetches it again, and it opens once in. */
  fetchAgain?: () => void;
}) {
  const {
    value,
    multiple,
    itemToKey,
    itemToStringLabel: label,
    countLabel = (n) => `${n} selected`,
    placeholder = "Select an option",
    renderTrigger,
    renderTriggerValue,
    renderTriggerContent,
    variant = "outline",
    "data-slot": slot = "searchable-select",
  } = props;
  const list = (
    Array.isArray(value) ? value : value == null ? [] : [value]
  ) as unknown[];
  const chips = Boolean(multiple && props.wrap && list.length);
  const text =
    list.length > 2 && !props.wrap
      ? countLabel(list.length)
      : list.map(label).join(", ");
  // The picker's own face, so nothing in the field changes when it takes over.
  const isPerson = Boolean(props.itemToSecondaryLabel || props.itemToAvatar);
  const single = !multiple && list.length === 1;
  const person = single ? props.itemToAvatar?.(list[0]) : undefined;
  const drawn =
    single && !isPerson ? (props.renderValue ?? props.renderItem) : undefined;
  const valueFace =
    drawn?.(list[0]) ??
    (chips
      ? list.map((item, i) => (
          <PickedChip key={itemToKey(item)} last={i === list.length - 1}>
            {label(item)}
          </PickedChip>
        ))
      : text || placeholder);
  const face =
    renderTriggerContent?.(list) ?? renderTriggerValue?.(list) ?? valueFace;
  // DS-22, as the picker does: a label names the trigger; only one with none takes its own text.
  const [labelled, setLabelled] = React.useState(false);
  React.useLayoutEffect(() => {
    const node = trigger.current;
    setLabelled(
      Boolean(node?.getAttribute("aria-labelledby") || node?.labels?.length),
    );
  });
  return (
    <div
      ref={props.rootRef}
      data-slot={slot}
      className={cn(
        "relative min-w-0",
        variant === "ghost" ? "w-fit" : "w-full",
        props.containerClassName,
      )}
    >
      <SelectPrimitive.Root
        open={false}
        onOpenChange={(open) => {
          if (!open) return;
          intent.current.opened = true;
          fetchAgain?.();
        }}
        multiple={multiple}
        // The items themselves, as the picker holds them, so a Field sees one value throughout.
        value={multiple ? list : (list[0] ?? null)}
        itemToStringValue={itemToKey}
        isItemEqualToValue={(a, b) => itemToKey(a) === itemToKey(b)}
        name={props.name}
        required={props.required}
        disabled={props.disabled}
      >
        <SelectTrigger
          ref={props.ref}
          id={props.id}
          data-slot={`${slot}-trigger`}
          aria-label={
            props["aria-label"] ??
            (labelled
              ? undefined
              : (renderTriggerValue?.(list) ?? (text || placeholder)))
          }
          aria-invalid={props["aria-invalid"]}
          aria-describedby={props["aria-describedby"]}
          size={props.size}
          variant={variant}
          wrap={props.wrap}
          className={cn(
            "justify-start pe-9 *:last:absolute *:last:end-2.5",
            props.flat &&
              "border-transparent not-aria-invalid:hover:not-disabled:border-transparent dark:not-aria-invalid:border-transparent dark:not-aria-invalid:hover:not-disabled:border-transparent",
            props.className,
          )}
          onFocus={() => (intent.current.focused = true)}
          onBlur={() => (intent.current = { focused: false, opened: false })}
          onKeyDown={(event) => {
            if (event.key === "Escape") intent.current.opened = false;
          }}
          {...(renderTrigger ? { render: renderTrigger(list) } : undefined)}
        >
          {person && !renderTriggerValue ? (
            <PersonAvatar person={person} className="data-[size=sm]:size-5" />
          ) : null}
          <span
            // Its empty words carry the trigger's own mark, so a field that turns them red (a
            // filter's "Value required") reaches them as it reaches the trigger's.
            data-placeholder={list.length === 0 ? "" : undefined}
            className={cn(
              "min-w-0",
              !props.wrap && "truncate",
              list.length === 0 && "text-muted-foreground",
              drawn && !renderTriggerValue && "flex items-center gap-2",
              chips && !renderTriggerValue && "flex flex-wrap gap-1",
            )}
          >
            {face}
          </span>
        </SelectTrigger>
      </SelectPrimitive.Root>
    </div>
  );
}

/**
 * One pick of a multiple choice whose field shows the whole answer (`wrap`): a quiet chip, its words
 * in full. The control corner is a pill on one line and stays a corner on two. It lives here, not in the lazy picker, so the stand-in draws the same face.
 */
export function PickedChip({
  last = false,
  children,
}: {
  /** Nothing follows it: a screen reader hears a comma after the others. @default false */
  last?: boolean;
  children: React.ReactNode;
}) {
  return (
    <span
      data-slot="picked-chip"
      className="inline-flex min-h-5 max-w-full items-center rounded-control bg-secondary px-1.75 text-small text-secondary-foreground wrap-anywhere"
    >
      {children}
      {last ? null : <span className="sr-only">, </span>}
    </span>
  );
}

/**
 * `Select` — the root of a select (Base UI's `Select.Root`, composed with `SelectTrigger`,
 * `SelectContent` and `SelectItem`). With `search` it is the data-fed picker instead: one full-width
 * trigger that reads like a select, a search field inside the popup, a check on the selected row,
 * optional clear, create, groups, remote search and load more (absorbs `SearchableSelect`, DS-2.29).
 *
 * @example
 * <Select search items={people} itemToStringLabel={(p) => p.name} itemToKey={(p) => p.id}
 *   value={owner} onValueChange={setOwner} placeholder="Choose an owner" />
 */
// The search overload comes first, so `React.ComponentProps<typeof Select>` (the last overload)
// stays the root's props.
function Select<Item, Multiple extends boolean | undefined = false>(
  props: SelectSearchProps<Item, Multiple>,
): React.JSX.Element;
function Select<Value, Multiple extends boolean | undefined = false>(
  props: SelectPrimitive.Root.Props<Value, Multiple> & { search?: false },
): React.JSX.Element;
function Select(
  props:
    | (SelectPrimitive.Root.Props<unknown, boolean | undefined> & {
        search?: false;
      })
    | SelectSearchProps<unknown, boolean | undefined>,
): React.JSX.Element {
  if (props.search) {
    const { search: _search, ...rest } = props;
    return <SearchSelect {...rest} />;
  }
  const { search: _search, ...rest } = props;
  return <SelectPrimitive.Root {...rest} />;
}

// API-24: the default (outline) trigger takes its width from its parent like every form control;
// `ghost` is the inline tier — content width, no border at rest and the border on hover; focus
// and an open popup never change it (FOC-14). A variant, so a consumer width or border class still wins.
const selectTriggerVariants = cva(
  "flex items-center justify-between gap-1.5 rounded-control border border-border bg-transparent py-2 pe-2 ps-2.5 text-sm whitespace-nowrap transition-colors select-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive data-placeholder:text-muted-foreground data-[size=default]:h-8 data-[size=sm]:h-7 pointer-coarse:data-[size=default]:text-base *:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 state-layer dark:bg-input/30 dark:aria-invalid:border-destructive/50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        outline: cn("w-full", fieldTriggerClasses),
        ghost:
          "w-fit border-transparent hover:border-input dark:bg-transparent",
      },
      // API-35: `wrap` shows the whole value — the trigger grows a line at a time from its fixed
      // height, and a long unbroken word breaks rather than overflow.
      wrap: {
        true: "py-1 text-start whitespace-normal wrap-anywhere data-[size=default]:h-auto data-[size=default]:min-h-8 data-[size=sm]:h-auto data-[size=sm]:min-h-7 data-[size=sm]:py-0.5",
        // One line, ending in "…" where it runs out of room. Text alone needs a block for that: a
        // flex box cuts its bare text with no ellipsis.
        false:
          "*:data-[slot=select-value]:truncate *:data-[slot=select-value]:not-has-[>*]:block **:data-[slot=select-value-text]:truncate",
      },
    },
    defaultVariants: { variant: "outline", wrap: false },
  },
);

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn("scroll-my-1.25", className)}
      {...props}
    />
  );
}

/**
 * Words beside an icon take a box of their own, so they can end in "…" (a flex box's bare text can't).
 * Text written in pieces (`{count} selected`) is one run of words, so it takes one box.
 */
function valueFace(face: React.ReactNode): React.ReactNode {
  if (
    React.isValidElement<{ children?: React.ReactNode }>(face) &&
    face.type === React.Fragment
  )
    return valueFace(face.props.children);
  if (!Array.isArray(face)) return face;
  const parts: React.ReactNode[] = [];
  for (const part of React.Children.toArray(face)) {
    const last = parts.length - 1;
    if (typeof part !== "string" && typeof part !== "number") parts.push(part);
    else if (typeof parts[last] === "string") parts[last] += String(part);
    else parts.push(String(part));
  }
  return parts.map((part, index) =>
    typeof part === "string" ? (
      <span key={index} data-slot="select-value-text" className="min-w-0">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

function SelectValue({
  className,
  children,
  ...props
}: SelectPrimitive.Value.Props) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("flex flex-1 text-start", className)}
      {...props}
    >
      {typeof children === "function"
        ? (value) => valueFace(children(value))
        : valueFace(children)}
    </SelectPrimitive.Value>
  );
}

function SelectTrigger({
  className,
  size = "default",
  variant = "outline",
  wrap = false,
  children,
  ...props
}: SelectPrimitive.Trigger.Props & {
  size?: "sm" | "default";
  variant?: "outline" | "ghost";
  wrap?: boolean;
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      data-variant={variant}
      data-wrap={wrap ? "" : undefined}
      className={cn(
        selectTriggerVariants({ variant, wrap }),
        // API-24: upstream's ButtonGroup sizes an unsized trigger to its content
        // (`[&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit`), which a `w-full` default
        // would defeat — so an outline trigger with no width of its own, as a group's direct child,
        // keeps upstream's content width there.
        variant === "outline" &&
          !(typeof className === "string" && /(^|[\s:])w-/.test(className)) &&
          "[[data-slot=button-group]>&]:w-fit",
        className,
      )}
      {...props}
    >
      {children}
      {/* Base UI's Icon brings a "▼" of its own as children, which the svg drew as text: the
          trigger then read "Cinder▼". No children, only the chevron. */}
      <SelectPrimitive.Icon
        render={
          <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
        }
      >
        {null}
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

/**
 * OVL-32: the least room the list takes over its field: five rows, or all of a shorter list. With
 * less, Base UI (which reads the positioner's `min-height`, 100px unless set) opens it beside the
 * field instead, on the side with room.
 */
function measureLeastRoom(positioner: HTMLElement | null) {
  const list = positioner?.querySelector<HTMLElement>(
    '[data-slot="select-list"]',
  );
  const row = list?.querySelector<HTMLElement>('[role="option"]');
  // Hidden, as it is from the moment its field has focus: measured once it opens.
  if (!positioner || !list || !row?.offsetHeight) return;
  const room = Math.min(list.scrollHeight, row.offsetHeight * 5 + 10);
  positioner.style.setProperty("--select-least-room", `${room}px`);
}

/** Measures as a list already in the page opens, before Base UI places it. */
function MeasureOnOpen({
  open,
  positioner,
}: {
  open: boolean;
  positioner: React.RefObject<HTMLDivElement | null>;
}) {
  React.useLayoutEffect(() => {
    if (open) measureLeastRoom(positioner.current);
  }, [open, positioner]);
  return null;
}

/**
 * The dropdown standard (TBH-7): a list shows exactly ten whole rows, then scrolls; never a cut row.
 * Loading draws the same ten rows, so the panel never resizes when the options arrive.
 */
export const LIST_VISIBLE_ROWS = 10;

/** The dropdown standard (TBH-7): a list gets its search row from this many options on (more than 8). */
export const LIST_SEARCH_FROM = 9;

/**
 * Skeleton rows the height of real options — one line, or two with a secondary label — shown while
 * a list loads. Ten by default, the list's own height (TBH-7), so nothing moves when the rows come.
 *
 * @example
 * <OptionSkeletons />
 */
/** The loading rows' lengths: varied, never a striped pattern. */
const SKELETON_WIDTHS = [
  "w-2/5",
  "w-3/5",
  "w-1/3",
  "w-1/2",
  "w-2/5",
  "w-1/4",
  "w-1/2",
  "w-1/3",
  "w-3/5",
  "w-2/5",
];

export function OptionSkeletons({
  count = LIST_VISIBLE_ROWS,
  twoLine = false,
  face = false,
  leading,
  className,
}: {
  /** How many rows. @default 10 */
  count?: number;
  /** Two lines per row (name over email). @default false */
  twoLine?: boolean;
  /** A face circle before the words, for a list of people. @default false */
  face?: boolean;
  /** What stands before each row's words (a list's empty checkbox). @default undefined */
  leading?: React.ReactNode;
  /** Extra classes for each row. @default undefined */
  className?: string;
}) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          aria-hidden
          data-slot="option-skeleton"
          // Each row its own length, and the rows fade downwards (TBH-7's loading list).
          style={{ opacity: 1 - (i / Math.max(count, 1)) * 0.7 }}
          className={cn(
            "flex shrink-0 items-center gap-2 px-2 pointer-coarse:px-3",
            twoLine ? "h-11 pointer-coarse:h-12.5" : "h-7 pointer-coarse:h-11",
            className,
          )}
        >
          {leading}
          {face ? <Skeleton className="size-5 shrink-0 rounded-full" /> : null}
          <span className="flex min-w-0 flex-1 flex-col justify-center gap-1.5">
            <Skeleton
              className={cn("h-3", SKELETON_WIDTHS[i % SKELETON_WIDTHS.length])}
            />
            {twoLine ? (
              <Skeleton
                className={cn(
                  "h-3",
                  SKELETON_WIDTHS[(i + 3) % SKELETON_WIDTHS.length],
                )}
              />
            ) : null}
          </span>
        </div>
      ))}
    </>
  );
}

/** Whether a list holds no option, read from what it draws (a group, a wrapper and all). */
function useNoOptions() {
  const [node, setNode] = React.useState<HTMLElement | null>(null);
  const [none, setNone] = React.useState(false);
  // The list mounts with the popup (a portal), later than the content's first render: the
  // callback ref hands over the node whenever it arrives.
  React.useLayoutEffect(() => {
    if (!node) return;
    const read = () => setNone(!node.querySelector("[role=option]"));
    read();
    const observer = new MutationObserver(read);
    observer.observe(node, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [node]);
  return [none, setNode] as const;
}

/** How many `SelectItem`s a popup's children hold, through groups and fragments. */
function countItems(children: React.ReactNode): number {
  let count = 0;
  React.Children.forEach(children, (child) => {
    if (!React.isValidElement<{ children?: React.ReactNode }>(child)) return;
    if (child.type === SelectItem) count += 1;
    else count += countItems(child.props.children);
  });
  return count;
}

function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  alignItemWithTrigger = true,
  wrap = false,
  loading = false,
  error,
  onRetry,
  loadingLabel = "Loading…",
  errorLabel = "Couldn't load the options.",
  retryLabel = "Try again",
  emptyLabel = "Nothing to choose",
  ...props
}: SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger"
  > & {
    wrap?: boolean;
    /**
     * API-38: the options are being fetched — a spinner row (`loadingLabel`) so an async list is
     * never an empty popup.
     * @default false
     */
    loading?: boolean;
    /**
     * API-38: the options could not be fetched — an error row (`error` itself when a string, else
     * `errorLabel`) with a Try again button when `onRetry` is set. Wins over `loading`.
     * @default undefined
     */
    error?: React.ReactNode;
    /** API-38: fetch the options again. @default undefined */
    onRetry?: () => void;
    /** @default "Loading…" */
    loadingLabel?: React.ReactNode;
    /** @default "Couldn't load the options." */
    errorLabel?: React.ReactNode;
    /** @default "Try again" */
    retryLabel?: string;
    /** The line a list with no options shows, so it never opens as an empty strip. @default "Nothing to choose" */
    emptyLabel?: React.ReactNode;
  }) {
  const themeScope = useInternalThemeScope();
  const positioner = React.useRef<HTMLDivElement>(null);

  const [noOptions, list] = useNoOptions();
  // TBH-7: a list longer than ten rows opens under its trigger, not over it — over it, Base UI
  // sizes the list to the room around the trigger and the ten-row limit can't hold.
  const aligned =
    alignItemWithTrigger && countItems(children) <= LIST_VISIBLE_ROWS;
  // Mounted open, by a first click: measured as it enters the page.
  const setPositioner = React.useMemo(
    () => mergeRefs(positioner, measureLeastRoom),
    [],
  );

  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        ref={setPositioner}
        // Ahead of the list, so it measures before the list is placed.
        render={(box, { open }) => (
          <div {...box}>
            <MeasureOnOpen open={open} positioner={positioner} />
            {box.children}
          </div>
        )}
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={aligned}
        collisionPadding={FLOATING.collisionPadding}
        className={cn(
          "isolate z-50 data-[side=none]:min-h-(--select-least-room)",
          themeScope,
        )}
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          data-align-trigger={aligned}
          data-wrap={wrap ? "" : undefined}
          className={cn(
            "group/select-content relative has-[[data-selected],[aria-multiselectable=true]]:[--item-end:--spacing(8)] isolate z-50 max-h-(--available-height) w-max min-w-[min(var(--available-width),max(--spacing(32),var(--anchor-width)))] max-w-[min(var(--available-width),max(--spacing(96),var(--anchor-width)))] not-pointer-coarse:data-wrap:w-(--anchor-width) origin-(--transform-origin) flex flex-col overflow-hidden rounded-card bg-popover text-popover-foreground shadow-md border border-popover-border surface-popup data-open:duration-instant data-open:ease-enter data-closed:duration-quick-exit data-closed:ease-exit data-[align-trigger=true]:min-w-[min(var(--available-width),calc(var(--anchor-width)+--spacing(1.5)))] data-[align-trigger=true]:animate-none data-[side=bottom]:slide-in-from-top-1 data-[side=inline-end]:slide-in-from-start-1 data-[side=inline-start]:slide-in-from-end-1 data-[side=left]:slide-in-from-right-1 data-[side=right]:slide-in-from-left-1 data-[side=top]:slide-in-from-bottom-1 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-98 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-98",
            // A11Y-24: a finger's rows are wider than the trigger they open from, so the popup grows with
            // them, never past the screen.
            "pointer-coarse:w-max pointer-coarse:max-w-(--available-width)",
            className,
          )}
          {...props}
        >
          <SelectPrimitive.List
            ref={list}
            data-slot="select-list"
            className="relative my-1.25 max-h-[min(--spacing(70),calc(var(--available-height)---spacing(2.5)))] min-h-0 overflow-x-hidden overflow-y-auto scrollbar-shown px-1.25 py-0 pointer-coarse:max-h-[min(--spacing(110),calc(var(--available-height)---spacing(2.5)))] pointer-coarse:min-w-[calc(min(var(--available-width),var(--anchor-width))-2px)]"
          >
            {children}
          </SelectPrimitive.List>
          {loading || error ? (
            <div
              data-slot="select-status"
              data-state={error ? "error" : "loading"}
              role="status"
              aria-busy={error ? undefined : true}
              className="flex items-center gap-2 px-2 py-1.5 text-sm text-muted-foreground"
            >
              {error ? (
                <>
                  <span className="min-w-0 flex-1">
                    {typeof error === "string" ? error : errorLabel}
                  </span>
                  {onRetry ? (
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      onClick={onRetry}
                    >
                      {retryLabel}
                    </Button>
                  ) : null}
                </>
              ) : noOptions ? (
                // Nothing to show yet: the list's ten rows as skeletons, so it never resizes.
                <>
                  <span className="sr-only">{loadingLabel}</span>
                  <div className="-mx-2 -my-1.5 flex w-full flex-col p-1.25">
                    <OptionSkeletons />
                  </div>
                </>
              ) : (
                <>
                  <Spinner />
                  {loadingLabel}
                </>
              )}
            </div>
          ) : (
            // Shown by what is drawn, not by counting children: only while no option is there.
            <div
              data-slot="select-empty"
              role="status"
              className={cn(
                "px-3.25 pb-2.5 text-sm text-muted-foreground",
                !noOptions && "hidden",
              )}
            >
              {emptyLabel}
            </div>
          )}
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
}

function SelectLabel({
  className,
  ...props
}: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cn(
        "px-2 py-1 text-xs text-muted-foreground pointer-coarse:px-3 pointer-coarse:text-small",
        className,
      )}
      {...props}
    />
  );
}

function SelectItem({
  className,
  children,
  ...props
}: SelectPrimitive.Item.Props) {
  const description = useItemDescriptionId(props["aria-describedby"]);
  return (
    <ItemDescriptionContext.Provider value={description.register}>
      <SelectPrimitive.Item
        data-slot="select-item"
        aria-describedby={description.id || undefined}
        className={cn(
          "relative flex w-full items-center gap-1.5 rounded-item py-1 pe-[var(--item-end,--spacing(2))] ps-2 text-sm pointer-coarse:touch-row pointer-coarse:ps-3 pointer-coarse:pe-10 outline-hidden select-none focus:bg-state-hover focus:text-accent-foreground not-data-[variant=destructive]:focus:**:[&:not([data-icon-tone],[data-icon-tone]_*)]:text-accent-foreground data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2 [&_svg:not([class*='text-']):not([data-icon-tone])]:text-muted-foreground focus:**:[svg:not([data-icon-tone])]:text-accent-foreground data-highlighted:**:[svg:not([data-icon-tone])]:text-accent-foreground",
          className,
        )}
        {...props}
      >
        <SelectPrimitive.ItemText className="flex flex-1 items-center gap-2 wrap-anywhere">
          {children}
        </SelectPrimitive.ItemText>
        <SelectPrimitive.ItemIndicator
          render={
            <span className="pointer-events-none absolute end-2 flex size-4 items-center justify-center pointer-coarse:end-3" />
          }
        >
          <CheckIcon className="pointer-events-none size-4" />
        </SelectPrimitive.ItemIndicator>
      </SelectPrimitive.Item>
    </ItemDescriptionContext.Provider>
  );
}

function SelectSeparator({
  className,
  ...props
}: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn(
        "pointer-events-none -mx-1.5 my-1 h-px bg-border",
        className,
      )}
      {...props}
    />
  );
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpArrow>) {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={cn(
        "top-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      <ChevronUpIcon />
    </SelectPrimitive.ScrollUpArrow>
  );
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownArrow>) {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={cn(
        "bottom-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      <ChevronDownIcon />
    </SelectPrimitive.ScrollDownArrow>
  );
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
};

// The person row `Select search` draws from `itemToSecondaryLabel`/`itemToAvatar`, for a list of
// your own (DS-2.29). It lives here, not in the lazy picker, so a list that draws it never loads
// the picker; `searchable-select` re-exports it.
/** Props accepted by `PersonOption`. */
export interface PersonOptionProps {
  /** The person's name. */
  name: React.ReactNode;
  /**
   * The smaller, muted second line — usually the email.
   * @default undefined
   */
  email?: React.ReactNode;
  /**
   * A leading avatar.
   * @default undefined
   */
  avatar?: React.ReactNode;
  /**
   * A status beside the name on the same line, such as "Inactive". A string renders as a small
   * muted outline `Badge`; pass any node for something else.
   * @default undefined
   */
  badge?: React.ReactNode;
}

/**
 * `PersonOption` — the standard person row wherever people are listed (pickers, menus, submenus
 * such as "Assign ›"): an avatar (`PersonAvatar`), then the name on the first line and a smaller muted email on
 * the second — stacked, never inline. `SearchableSelect` and `ListFacet` draw it for you,
 * once, from `itemToSecondaryLabel` and `itemToAvatar` — never return it from their `renderItem`.
 * Use it directly in a `DropdownMenuItem` or a list of your own. Give the popup that lists people at least `min-w-72` (a `RowActionItem`
 * `submenu` and a `SearchableSelect` with `itemToSecondaryLabel` do this themselves).
 *
 * `badge` adds a status after the name ("Inactive").
 *
 * @example
 * <PersonOption name="Arjun Mehta" email="arjun@acme.com" badge="Inactive" />
 */
export function PersonOption({
  name,
  email,
  avatar,
  badge,
}: PersonOptionProps) {
  return (
    <span data-slot="person-option" className="flex min-w-0 items-center gap-2">
      {avatar}
      <span className="flex min-w-0 flex-col">
        <span className="flex min-w-0 items-center gap-1.5">
          {/* The row is the action: a name in it is text, with no card of its own. */}
          <NoNameCards>
            <span className="truncate">{name}</span>
          </NoNameCards>
          <PersonBadge badge={badge} />
        </span>
        {email != null ? (
          <span
            data-slot="person-option-email"
            className="truncate text-xs text-muted-foreground"
          >
            {email}
          </span>
        ) : null}
      </span>
    </span>
  );
}
