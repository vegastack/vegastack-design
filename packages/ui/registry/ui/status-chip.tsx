// @vegastack status-chip@0.223.1 sha256-VQXWvne8GMHp5wS4cGJA/rfeHucc65yO+6QlUbRhQjo=

"use client";

import * as React from "react";
import { cva } from "class-variance-authority";
import { Check } from "lucide-react";
import { cn } from "@vegastack/design";
import { MetaStatus, type MetaLineStatus } from "@/components/ui/meta-line";

import { Button } from "@/components/ui/button";
import type { StageHue } from "@/lib/stage-color";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import { InlineEditTrigger } from "@/components/ui/editable-cell";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { RecordChip } from "@/components/ui/record-chip";
import {
  WorkflowIcon,
  type StatusGroup,
  type StatusSemanticKey,
} from "@/components/ui/workflow-icon";

/* ------------------------------------------------------------------------------------------------
 * StatusChip and StatusPicker — the one status look and the one way to change it (API-50).
 *
 * A status always reads as its group's glyph in the option's hue followed by its name: never a
 * filled pill, never a coloured word on its own. `StatusChip` draws it, `plain` in a sentence or a
 * cell, `chip` on a quiet tonal pill (`rounded-chip`) in a panel, a row or a header. `StatusPicker` is
 * that look opening the workspace's statuses: grouped under their group names in the order the
 * status-group model gives (the same groups `StatusGroupEditor` edits), searchable, keys 1–9 for
 * the first nine, a check on the current one, and a disabled row that says why. Its trigger is the
 * property chip (`chip`), the whole value in a list cell or board card (`inline`), or the glyph
 * alone in a dense row (`icon`); `readOnly` shows the same look with nothing to open.
 *
 * The DS holds no statuses: the host passes the options, the groups and every word.
 * ----------------------------------------------------------------------------------------------*/

/** A status as the picker and the chip draw it — the `Status` shape every record kind sends. */
export interface StatusOption {
  /** Stable id — what a record stores. */
  id: string;
  /** Its name, as the workspace wrote it. */
  label: string;
  /** Its fixed group: picks the glyph and the heading it sits under. */
  group: StatusGroup;
  /**
   * Its semantic key. `in_review`, `duplicate` and `paused` draw their own glyph; any other key
   * draws the group's.
   * @default undefined
   */
  semanticKey?: StatusSemanticKey | (string & {}) | null;
  /**
   * Its workspace colour. A deal stage passes `stageColor(stage, { stages }).hue` (R17), so the
   * picker, its trigger and the chip show the stage's one colour. Without it, the group's default
   * ink.
   * @default undefined
   */
  hue?: StageHue | null;
  /**
   * It cannot be picked here: `true`, or the reason shown muted at the row's end ("Needs Full
   * access").
   * @default false
   */
  disabled?: boolean | string;
}

/** One heading of the picker: a group and its name, in the order the list shows them. */
export interface StatusPickerGroup {
  /** The group. */
  key: StatusGroup;
  /** Its heading, as the host words it ("Backlog", "Open"). */
  label: string;
}

/** The words the picker shows. */
export interface StatusPickerLabels {
  /** The search field's placeholder and name. @default "Search statuses" */
  search: string;
  /** The list's name when there is no search field (`search={false}`). @default "Statuses" */
  list?: string;
  /** No status matches the search. @default "No statuses found" */
  empty: string;
  /** The trigger's name while nothing is set. @default "Set status" */
  placeholder: string;
  /** The trigger's name with a status. @default (name) => `Status: ${name}` */
  trigger: (name: string) => string;
}

const DEFAULT_LABELS: StatusPickerLabels = {
  search: "Search statuses",
  list: "Statuses",
  empty: "No statuses found",
  placeholder: "Set status",
  trigger: (name) => `Status: ${name}`,
};

/** The semantic keys that draw their own glyph; any other key draws its group's. */
const GLYPH_KEYS: ReadonlySet<string> = new Set([
  "in_review",
  "duplicate",
  "paused",
]);
const glyphKey = (key: StatusOption["semanticKey"]) =>
  key && GLYPH_KEYS.has(key) ? (key as StatusSemanticKey) : undefined;

/** A status's place among its group's statuses in `options`, so an ordered group fills by order. */
function placeOf(
  status: Pick<StatusOption, "group"> & { id?: string },
  options: readonly StatusOption[],
): { index: number; count: number } | undefined {
  const peers = options.filter((o) => o.group === status.group);
  const index = peers.findIndex((o) => o.id === status.id);
  return index < 0 ? undefined : { index, count: peers.length };
}

/** A status's glyph, decorative beside its name. */
function Glyph({
  status,
  size,
  label = "",
  animated,
  place,
}: {
  status: Pick<StatusOption, "group" | "semanticKey" | "hue">;
  size: "xs" | "sm";
  label?: string;
  animated?: boolean;
  /** Its place in its group (`placeOf`): an ordered group's pie fills by it. */
  place?: { index: number; count: number };
}) {
  return (
    <WorkflowIcon
      index={place?.index}
      count={place?.count}
      group={status.group}
      semanticKey={glyphKey(status.semanticKey)}
      hue={status.hue ?? undefined}
      size={size}
      label={label}
      animated={animated}
    />
  );
}

export const statusChipVariants = cva(
  // Baseline, with the glyph centred on its own (C31's box, unchanged): the chip's baseline is
  // its label's, not the glyph box's bottom edge, so in a table cell or a line of text the label
  // sits on the neighbours' baseline.
  "inline-flex max-w-full min-w-0 items-baseline text-foreground [&>span]:min-w-0 [&>span]:truncate",
  {
    variants: {
      variant: {
        plain: "",
        chip: "rounded-chip bg-muted",
      },
      size: {
        sm: "gap-1 text-xs",
        default: "gap-1.5 text-sm",
      },
    },
    compoundVariants: [
      // The 2px block padding centres the label's line in the capsule (items align to the start
      // under baseline alignment).
      { variant: "chip", size: "sm", className: "h-5 py-0.5 ps-1 pe-2" },
      {
        variant: "chip",
        size: "default",
        className: "h-6 py-0.5 ps-1.5 pe-2.5",
      },
    ],
    defaultVariants: { variant: "plain", size: "default" },
  },
);

/** Props accepted by `StatusChip`. */
export interface StatusChipProps extends Omit<
  React.ComponentPropsWithRef<"span">,
  "children"
> {
  /** The status: its group, semantic key, hue and name. */
  status: Pick<StatusOption, "group" | "semanticKey" | "hue" | "label">;
  /**
   * `plain` — the glyph and the name inline, for a sentence, a cell or a property value. `chip` —
   * the same on a quiet tonal chip (`muted`, no border, `rounded-chip`), for a status shown on a
   * card or in a header. Neither fills with the status colour: the glyph carries it.
   * @default "plain"
   */
  variant?: "plain" | "chip";
  /**
   * `sm` — 12px text and a 14px glyph, for dense rows and cards; `default` — 14px text and a 16px
   * glyph.
   * @default "default"
   */
  size?: "sm" | "default";
  /**
   * Spin a started or working glyph — for one live item, never a list.
   * @default false
   */
  animated?: boolean;
}

/** Props accepted by `StatusChip variant="meta"`: a status said in words, with no workflow group. */
export interface StatusChipMetaProps extends Omit<
  React.ComponentPropsWithRef<"span">,
  "children"
> {
  /** `meta`: the status in words, as a `MetaLine` says it (slop 11). */
  variant: "meta";
  /** The word in its state's colour (or `tone`), an optional glyph and the reason after a dot. */
  status: MetaLineStatus;
}

/**
 * `StatusChip` — a status as its group's glyph, in its hue, and its name. The one status look:
 * no filled pills. `variant="meta"` says a status in words instead ("Needs you · reason"), as a
 * `MetaLine` does, with no workflow status group.
 *
 * @example
 * <StatusChip status={{ group: "started", semanticKey: "in_review", label: "In review" }} />
 * <StatusChip variant="chip" size="sm" status={{ group: "won", label: "Won" }} />
 * <StatusChip variant="meta" status={{ state: "needs", word: "Needs you", reason: "Approve the quote" }} />
 */
export function StatusChip(props: StatusChipProps | StatusChipMetaProps) {
  if (props.variant === "meta") {
    const { status, variant, className, ...rest } = props;
    return (
      <MetaStatus
        data-slot="status-chip"
        data-variant={variant}
        {...status}
        {...rest}
        className={cn("inline-flex max-w-full text-sm", className)}
      />
    );
  }
  return <WorkflowStatusChip {...props} />;
}

function WorkflowStatusChip({
  status,
  variant = "plain",
  size = "default",
  animated = false,
  className,
  ...props
}: StatusChipProps) {
  return (
    <span
      data-slot="status-chip"
      data-variant={variant}
      data-size={size}
      data-group={status.group}
      className={cn(statusChipVariants({ variant, size }), className)}
      {...props}
    >
      {/* The one glyph box (`glyph-box`): 14px at 12px text, 16px at 14px. */}
      <span data-slot="status-chip-glyph" className="glyph-box self-center">
        <Glyph
          status={status}
          size={size === "sm" ? "xs" : "sm"}
          animated={animated}
        />
      </span>
      <span>{status.label}</span>
    </span>
  );
}

/** Props accepted by `StatusPicker`. */
export interface StatusPickerProps {
  /** The statuses that can be shown, in the order they read within each group. */
  options: readonly StatusOption[];
  /** The current status's id; `null` while none is set. */
  value: string | null;
  /** A status was picked (never called with the current one). */
  onValueChange: (id: string, option: StatusOption) => void;
  /**
   * The headings, in order — the status-group model's groups as the host names them. With them the
   * list is grouped under each heading (a group with no options is skipped, one whose only option has
   * its name shows no heading, options of a group not listed come last); without them the options show as one list in the order given.
   * @default undefined
   */
  groups?: readonly StatusPickerGroup[];
  /**
   * What opens the list:
   * - `chip` — the property chip (`RecordChip`): ghost in a property panel, filled with
   *   `variant="outline"`.
   * - `inline` — the whole value in a list cell (`layout="cell"`) or a board card
   *   (`layout="card"`), as `InlineEditTrigger`.
   * - `icon` — the glyph alone on a 24px button, for a dense row's leading status.
   * @default "chip"
   */
  trigger?: "chip" | "inline" | "icon";
  /**
   * `chip` only: `ghost` for a property value, `outline` for a filled chip (a create dialog, a
   * toolbar).
   * @default "ghost"
   */
  variant?: "ghost" | "outline";
  /**
   * `inline` only: `cell` fills a list cell; `card` sizes to a board card's field.
   * @default "cell"
   */
  layout?: "cell" | "card";
  /**
   * A trigger of your own (a selection bar's button): its children are the status's look.
   * Overrides `trigger`.
   * @default undefined
   */
  render?: React.ReactElement;
  /**
   * Show the status with nothing to open: the plain chip (or the glyph alone with `trigger="icon"`).
   * @default false
   */
  readOnly?: boolean;
  /**
   * The trigger is disabled.
   * @default false
   */
  disabled?: boolean;
  /**
   * Keys 1–9 pick the first nine statuses while the search is empty, shown at each row's end.
   * @default true
   */
  shortcuts?: boolean;
  /**
   * The search field. Off for a list of a handful.
   * @default true
   */
  search?: boolean;
  /**
   * ⌥/Alt-click on the trigger picks this status at once, without opening the list — the
   * `complete` binding, so a task is marked done in one click.
   * @default undefined
   */
  quickValue?: string;
  /**
   * The record the status belongs to, for the trigger's name ("Status: Todo — change status of
   * Fix login").
   * @default undefined
   */
  recordLabel?: string;
  /**
   * The chip's and the glyph's size.
   * @default "default"
   */
  size?: "sm" | "default";
  /**
   * Controlled open state.
   * @default undefined
   */
  open?: boolean;
  /**
   * Called when the list opens or closes.
   * @default undefined
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * The list's alignment to its trigger.
   * @default "start"
   */
  align?: "start" | "center" | "end";
  /**
   * The words shown, in part or whole.
   * @default English
   */
  labels?: Partial<StatusPickerLabels>;
  /**
   * Classes on the trigger.
   * @default undefined
   */
  className?: string;
}

/** The options in display order, with their headings. */
function sections(
  options: readonly StatusOption[],
  groups: readonly StatusPickerGroup[] | undefined,
): { heading?: string; key: string; options: StatusOption[] }[] {
  if (!groups) return [{ key: "all", options: [...options] }];
  const listed = new Set(groups.map((g) => g.key));
  const out: { heading?: string; key: string; options: StatusOption[] }[] =
    groups
      .map((g) => {
        const own = options.filter((o) => o.group === g.key);
        // A group whose one status has its name needs no heading: it would say the word twice.
        const said = own.length === 1 && own[0]!.label === g.label;
        return {
          heading: said ? undefined : g.label,
          key: g.key,
          options: own,
        };
      })
      .filter((s) => s.options.length > 0);
  const rest = options.filter((o) => !listed.has(o.group));
  if (rest.length > 0) out.push({ key: "other", options: rest });
  return out;
}

/** A status the trigger shows while none is set: the dashed ring, muted. */
const UNSET: Pick<StatusOption, "group" | "semanticKey" | "hue"> = {
  group: "backlog",
  hue: "neutral",
};

/**
 * `StatusPicker` — a record's status, and the list to change it: grouped under the status-group
 * headings, searchable, keys 1–9, a check on the current one. The trigger is the property chip,
 * the whole value in a cell or card, or the glyph alone.
 *
 * @example
 * <StatusPicker
 *   options={statuses}
 *   groups={[{ key: "backlog", label: "Backlog" }, { key: "unstarted", label: "Todo" }, { key: "started", label: "In progress" }, { key: "completed", label: "Done" }]}
 *   value={task.statusId}
 *   onValueChange={(id) => update({ statusId: id })}
 * />
 * @example
 * <StatusPicker trigger="icon" options={statuses} value={row.statusId} quickValue={doneId}
 *   recordLabel={row.title} onValueChange={setStatus} />
 */
export function StatusPicker({
  options,
  value,
  onValueChange,
  groups,
  trigger = "chip",
  variant = "ghost",
  layout = "cell",
  render,
  readOnly = false,
  disabled = false,
  shortcuts = true,
  search = true,
  quickValue,
  recordLabel,
  size = "default",
  open: openProp,
  onOpenChange,
  align = "start",
  labels: labelsProp,
  className,
}: StatusPickerProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  // cmdk pins its listbox at `tabIndex={-1}`; without a search field the listbox is the control
  // (it carries `aria-activedescendant`), so it becomes the tab stop. React never re-applies the
  // unchanged -1, so setting it once on mount holds.
  const listRef = React.useRef<HTMLDivElement | null>(null);
  const focusableList = React.useCallback((node: HTMLDivElement | null) => {
    listRef.current = node;
    if (node) node.tabIndex = 0;
  }, []);
  const [openState, setOpenState] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const open = openProp ?? openState;
  const setOpen = (next: boolean) => {
    setOpenState(next);
    if (!next) setQuery("");
    onOpenChange?.(next);
  };
  const current = options.find((o) => o.id === value) ?? null;
  const list = sections(options, groups);
  const ordered = list.flatMap((s) => s.options);
  const shortcutOf = (id: string) => {
    if (!shortcuts) return undefined;
    const index = ordered.findIndex((o) => o.id === id);
    return index >= 0 && index < 9 ? String(index + 1) : undefined;
  };
  const pick = (option: StatusOption | undefined) => {
    setOpen(false);
    if (!option || option.disabled || option.id === value) return;
    onValueChange(option.id, option);
  };

  const glyphSize = size === "sm" ? "xs" : "sm";
  const name = current ? labels.trigger(current.label) : labels.placeholder;
  const accessibleName = recordLabel
    ? `${name} — change status of ${recordLabel}`
    : name;

  if (readOnly) {
    if (trigger === "icon")
      return (
        <span
          data-slot="status-picker"
          data-readonly=""
          className={cn(
            "inline-flex size-6 shrink-0 items-center justify-center",
            className,
          )}
        >
          <Glyph
            status={current ?? UNSET}
            size={glyphSize}
            label={current?.label ?? labels.placeholder}
            place={current ? placeOf(current, options) : undefined}
          />
        </span>
      );
    return current ? (
      <StatusChip
        data-readonly=""
        status={current}
        size={size}
        className={className}
      />
    ) : (
      <span
        data-slot="status-picker"
        data-readonly=""
        className={cn("text-sm text-muted-foreground", className)}
      >
        {labels.placeholder}
      </span>
    );
  }

  const face = current ? (
    <>
      <Glyph
        status={current}
        size={glyphSize}
        place={placeOf(current, options)}
      />
      <span>{current.label}</span>
    </>
  ) : (
    <span className="text-muted-foreground">{labels.placeholder}</span>
  );

  const onTriggerClick =
    quickValue !== undefined
      ? (
          event: React.MouseEvent<HTMLElement> & {
            preventBaseUIHandler?: () => void;
          },
        ) => {
          if (!event.altKey) return;
          event.preventBaseUIHandler?.();
          event.preventDefault();
          pick(options.find((o) => o.id === quickValue));
        }
      : undefined;

  const triggerElement = render ? (
    render
  ) : trigger === "icon" ? (
    <Button
      variant="ghost"
      size="icon-xs"
      className={cn("shrink-0", className)}
      aria-label={accessibleName}
    />
  ) : trigger === "inline" ? (
    <InlineEditTrigger
      layout={layout === "card" ? "chip" : "cell"}
      aria-label={accessibleName}
      className={className}
    />
  ) : (
    <RecordChip
      variant={variant === "outline" ? "default" : "ghost"}
      icon={
        current ? (
          <Glyph
            status={current}
            size={glyphSize}
            place={placeOf(current, options)}
          />
        ) : undefined
      }
      value={current?.label}
      placeholder={labels.placeholder}
      aria-label={accessibleName}
      className={className}
    />
  );
  // RecordChip draws its own face from `icon` and `value`; every other trigger takes it as children.
  const children =
    render || trigger !== "chip" ? (
      trigger === "icon" && !render ? (
        <Glyph
          status={current ?? UNSET}
          size={glyphSize}
          place={current ? placeOf(current, options) : undefined}
        />
      ) : (
        face
      )
    ) : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        data-slot="status-picker-trigger"
        data-trigger={render ? "custom" : trigger}
        disabled={disabled}
        render={triggerElement}
        onClick={onTriggerClick}
        title={
          quickValue !== undefined && trigger === "icon"
            ? "Change status. Alt-click to mark done."
            : undefined
        }
      >
        {children}
      </PopoverTrigger>
      <PopoverContent
        align={align}
        // Without a search field the listbox itself takes focus: arrows move, Enter and 1–9 pick.
        initialFocus={search ? undefined : listRef}
        data-slot="status-picker"
        className="w-64 gap-0 p-0"
        // Menu clicks bubble through the portal in React's tree: a row behind must not open.
        onClick={(event) => event.stopPropagation()}
      >
        <Command
          onKeyDown={(event) => {
            if (
              !shortcuts ||
              query !== "" ||
              event.metaKey ||
              event.ctrlKey ||
              event.altKey ||
              !/^[1-9]$/.test(event.key)
            )
              return;
            const hit = ordered[Number(event.key) - 1];
            if (!hit) return;
            event.preventDefault();
            pick(hit);
          }}
        >
          {search ? (
            <CommandInput
              placeholder={labels.search}
              aria-label={labels.search}
              value={query}
              onValueChange={setQuery}
            />
          ) : null}
          <CommandList
            ref={search ? undefined : focusableList}
            label={search ? undefined : labels.list}
          >
            <CommandEmpty>{labels.empty}</CommandEmpty>
            {list.map((section) => (
              <CommandGroup
                key={section.key}
                heading={section.heading}
                // Without headings the rows stand one under the other.
                className={section.heading ? undefined : "py-0 first:pt-1.25"}
              >
                {section.options.map((option) => {
                  const reason =
                    typeof option.disabled === "string"
                      ? option.disabled
                      : null;
                  const shortcut = shortcutOf(option.id);
                  return (
                    <CommandItem
                      key={option.id}
                      value={`${option.label} ${option.id}`}
                      keywords={section.heading ? [section.heading] : undefined}
                      disabled={Boolean(option.disabled)}
                      aria-current={option.id === value ? "true" : undefined}
                      data-slot="status-picker-item"
                      onSelect={() => pick(option)}
                    >
                      <Glyph
                        status={option}
                        size="sm"
                        place={placeOf(option, options)}
                      />
                      <span className="min-w-0 flex-1 truncate">
                        {option.label}
                      </span>
                      {reason ? (
                        <span
                          title={reason}
                          className="max-w-1/2 shrink-0 truncate text-xs text-muted-foreground"
                        >
                          {reason}
                        </span>
                      ) : null}
                      {option.id === value ? (
                        <Check
                          aria-hidden
                          data-slot="status-picker-check"
                          className="text-foreground"
                        />
                      ) : null}
                      {shortcut ? (
                        <CommandShortcut className="ms-0 min-w-3 text-end">
                          {shortcut}
                        </CommandShortcut>
                      ) : null}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
