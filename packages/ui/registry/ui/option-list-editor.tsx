// @vegastack option-list-editor@0.235.0 sha256-KXyugxu4jxuoMasiaPaDAGneGoHda0gZZe+UySWrg8c=

"use client";

import * as React from "react";
import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { ChevronDown, GripVertical, Plus, Trash2 } from "lucide-react";
import { cn } from "@vegastack/design";
import { addRowButtonProps, addRowHangClasses } from "@/lib/add-row";
import { Button } from "@/components/ui/button";
import type { ChipHue } from "@/components/ui/chip";
import { ColorPicker, HUE_COLORS } from "@/components/ui/color-picker";
import {
  RowActionsMenu,
  type RowAction,
} from "@/components/ui/data-table-parts";
import { stopMenuTyping } from "@/components/ui/dropdown-menu-form";
import { Empty } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { SettingsCard, SettingsRow } from "@/components/ui/settings-row";
import { Skeleton } from "@/components/ui/skeleton";
import { SortableList } from "@/components/ui/sortable-list";
import { StageDot } from "@/components/ui/stage-dot";

/* ---
`OptionListEditor` is the one editor for every option list: add, rename, reorder, colour,
deactivate, merge into another, see what uses it, delete. It holds no data: the options are the
host's, `onChange` follows every edit (so the host can show it), and `onCommit` says an edit is
done (a name left, a hue picked, an option moved or removed), which is when a host saves.

Two layouts of the same part:
- `compact` (the default) — a field panel's list: rows of hue swatch, name field and the usage
  text, with a trash button, or the ⋯ menu when the host handles option actions.
- `page` — a settings page's list: one `SettingsCard` whose rows are `SettingsRow`s of one height
  (40px, 44px on touch). A row is its grip where the order can change, its colour dot where the list
  has colours, its name (Rename turns it into a field), and at its end, muted, its hint (the
  semantic-key word and the note; never a pill), its usage and the ⋯ menu. The grip is a sign, not a
  control: the whole row drags. Facts too long to stand beside the name go under it. Add is the
  card's last row. With `colourAt="end"` the row starts with its `marker` (a status glyph) and the
  colour button is a small outlined swatch before the ⋯.

An option is `selectable` (the default), `inactive` (kept on records, not offered) or `retired`
(history only). Inactive options sit after the selectable ones under "Inactive"; retired ones are
listed read-only under "Retired" on a page and not at all in compact. `reorderable` moves the
selectable rows by drag, touch and keyboard (`SortableList`): a `page` row drags whole, with Move up
and Move down in its ⋯; a `compact` row, whose name is a field, by its handle.

The row menu is, in order: Rename · Colour · Move up · Move down · Deactivate (Activate) · Merge into… · See what uses
it · Delete. Rename and Colour happen in place and reach the host through `onChange`/`onCommit`;
the rest go to `onOptionAction`. A `locked` option has no Delete; with `minOne`, the last
selectable option's Delete is disabled. Validation is the host's: it passes a row's `error`.
--- */

/** An option's state. `retired` options are kept for history only. */
export type OptionListOptionState = "selectable" | "inactive" | "retired";

/** An action the row menu hands to the host. */
export type OptionListAction =
  "deactivate" | "activate" | "merge" | "usage" | "delete";

/** A row-menu entry. `deactivate` shows as Activate on an inactive row. */
export type OptionListMenuItem =
  "rename" | "colour" | "deactivate" | "merge" | "usage" | "delete";

const ALL_MENU_ITEMS: readonly OptionListMenuItem[] = [
  "rename",
  "colour",
  "deactivate",
  "merge",
  "usage",
  "delete",
];

/** One option of a list. */
export interface OptionListOption {
  /** Stable id — what a value stores. */
  id: string;
  /** Its name. */
  label: string;
  /**
   * One of the tag hues (`HUE_COLORS` in `color-picker`).
   * @default undefined — neutral
   */
  hue?: ChipHue;
  /**
   * Whether it can be picked (`selectable`), is kept on records but not offered (`inactive`), or
   * is history only (`retired`).
   * @default "selectable"
   */
  state?: OptionListOptionState;
  /**
   * What uses it, as the host words it ("On 38 deals"): at the row's end, before its ⋯.
   * @default undefined
   */
  usage?: React.ReactNode;
  /**
   * Its semantic key (a system role), said once at the start of the row's hint line: the word in
   * `semanticKeyLabels[key]`, or "System" when the name already says it. Never a pill.
   * @default undefined
   */
  semanticKey?: string;
  /**
   * A short muted note the host words ("New deals start here", "Reserved"), after its semantic-key
   * word and before the row's usage.
   * @default undefined
   */
  note?: React.ReactNode;
  /**
   * A built-in option: it can be renamed and recoloured, never deleted.
   * @default false
   */
  locked?: boolean;
  /**
   * The host's message about this row (a duplicate name), shown under its name.
   * @default undefined
   */
  error?: string;
}

/** The option type under its earlier name. */
export type OptionListEditorOption = OptionListOption;

/** The words the editor shows; each is a function of what it names, or the label itself. */
export interface OptionListEditorLabels {
  /** A row's name field, by its place in the list (1-based). @default (n) => `Option ${n}` */
  option: (position: number) => string;
  /** A row's colour control, by the option's name. @default (name) => `Colour of ${name}` */
  hue: (name: string) => string;
  /** A row's remove button, by the option's name. @default (name) => `Remove ${name}` */
  remove: (name: string) => string;
  /** A row's ⋯ menu, by the option's name. @default (name) => `Actions for ${name}` */
  actions: (name: string) => string;
  /** The add button, and the empty state's action. @default "Add option" */
  add: string;
  /** The empty state's line. @default "No options" */
  empty: string;
  /** The heading over inactive options. @default "Inactive" */
  inactive: string;
  /** The heading over retired options. @default "Retired" */
  retired: string;
  /** The list's accessible name. @default "Options" */
  list: string;
  /** Menu item. @default "Rename" */
  rename: string;
  /** Menu item. @default "Colour" */
  colour: string;
  /** Menu item on a `page` row that can move. @default "Move up" */
  moveUp: string;
  /** Menu item on a `page` row that can move. @default "Move down" */
  moveDown: string;
  /** Menu item. @default "Deactivate" */
  deactivate: string;
  /** Menu item on an inactive row. @default "Activate" */
  activate: string;
  /** Menu item. @default "Merge into…" */
  merge: string;
  /** Menu item. @default "See what uses it" */
  usage: string;
  /** Menu item. @default "Delete" */
  delete: string;
  /** The hint for a semantic-key option whose name already says its role. @default "System" */
  system: string;
}

const DEFAULT_LABELS: OptionListEditorLabels = {
  option: (position) => `Option ${position}`,
  hue: (name) => `Colour of ${name}`,
  remove: (name) => `Remove ${name}`,
  actions: (name) => `Actions for ${name}`,
  add: "Add option",
  empty: "No options",
  inactive: "Inactive",
  retired: "Retired",
  list: "Options",
  rename: "Rename",
  colour: "Colour",
  moveUp: "Move up",
  moveDown: "Move down",
  deactivate: "Deactivate",
  activate: "Activate",
  merge: "Merge into…",
  usage: "See what uses it",
  delete: "Delete",
  system: "System",
};

/** Props accepted by `OptionListEditor`. */
export interface OptionListEditorProps {
  /** The options, in order. */
  options: readonly OptionListOption[];
  /** The list after every edit, keystrokes included. */
  onChange: (options: OptionListOption[]) => void;
  /**
   * The list when an edit is done: a name left (blur) or confirmed with Enter, a hue picked, an
   * option moved or removed. An added option is not committed until it is named.
   */
  onCommit: (options: OptionListOption[]) => void;
  /**
   * `compact` — a field panel's list (name fields, trash or ⋯). `page` — a settings page's list, a
   * `SettingsCard` of its own (the name as text until renamed, Add as the last row, Inactive and
   * Retired sections).
   * @default "compact"
   */
  variant?: "compact" | "page";
  /**
   * The selectable rows move by drag, touch and keyboard: a `page` row is dragged whole and has Move
   * up and Move down in its ⋯, a `compact` row has a handle (while two or more can move). A move emits `onChange` with the new
   * order, then `onCommit`.
   * @default false
   */
  reorderable?: boolean;
  /**
   * Handle a row-menu action. Set, compact rows show the ⋯ menu in place of the trash button, and
   * the menu offers Deactivate, Merge into… and See what uses it. Delete goes here too; without
   * this prop Delete removes the option itself.
   * @default undefined
   */
  onOptionAction?: (id: string, action: OptionListAction) => void;
  /**
   * The row-menu entries offered, in the menu's fixed order.
   * @default every entry
   */
  menuItems?: readonly OptionListMenuItem[];
  /**
   * The list keeps at least one selectable option: the last one's Delete is disabled.
   * @default false
   */
  minOne?: boolean;
  /**
   * The words for each semantic key (`in_review` → "In review"), said in the row's hint line. A
   * key with no word says nothing.
   * @default undefined
   */
  semanticKeyLabels?: Record<string, string>;
  /**
   * `page` only: what the colour button shows for an option.
   * @default the option's `StageDot`
   */
  marker?: (option: OptionListOption) => React.ReactNode;
  /**
   * `page` only: where the colour button sits. `marker`: the row's leading marker is the colour
   * button. `end`: the leading marker is static and the colour button is an outlined swatch with a
   * chevron before the ⋯ (deal stages: the glyph says the group, the swatch the stage's hue).
   * @default "marker"
   */
  colourAt?: "marker" | "end";
  /**
   * Show the Add button (and the empty state's action). A host that adds from its own control
   * turns it off.
   * @default true
   */
  addable?: boolean;
  /**
   * Handle Add yourself: the host puts the new, unnamed option in the list and its name field opens.
   * @default appends an option with `createId`'s id
   */
  onAdd?: () => void;
  /**
   * The options are loading: skeleton rows in their place.
   * @default false
   */
  loading?: boolean;
  /**
   * Read only: no handles, menus, fields or Add; every name stays readable.
   * @default false
   */
  disabled?: boolean;
  /**
   * Make an id for an added option.
   * @default crypto.randomUUID
   */
  createId?: () => string;
  /**
   * The most characters a name holds.
   * @default 200
   */
  maxLength?: number;
  /**
   * The editor sits inside a menu: typing in a name stays the field's own (the menu's arrow-key
   * and type-ahead handling does not see it), and it brings its own 280px width.
   * @default false
   */
  inMenu?: boolean;
  /**
   * The words shown, in part or whole.
   * @default English
   */
  labels?: Partial<OptionListEditorLabels>;
  /** Extra classes for the root. @default undefined */
  className?: string;
}

/** A `page` row's marker at rest: the width of a `SettingsRow` lead's icon. */
const staticMarkerClasses =
  "flex h-5 w-4.5 shrink-0 items-center justify-center";

/**
 * A `page` row's height: 40px, 44px on touch, whatever it holds; only a wrapped name, facts under
 * it or an error make it taller. Its lead stays on the name's line.
 */
const pageRowClasses =
  "[&>[data-slot=settings-row-body]]:min-h-10 [&>[data-slot=settings-row-body]]:flex-row [&>[data-slot=settings-row-body]]:items-center [&>[data-slot=settings-row-body]]:gap-3 [&>[data-slot=settings-row-body]]:py-1.5 pointer-coarse:[&>[data-slot=settings-row-body]]:min-h-11";

const isInactive = (o: OptionListOption) => o.state === "inactive";
const isRetired = (o: OptionListOption) => o.state === "retired";
const isSelectable = (o: OptionListOption) => !isInactive(o) && !isRetired(o);

/**
 * `OptionListEditor` — an option list as rows, in a field panel (`compact`) or on a settings page
 * (`page`): add, rename, reorder, colour, deactivate, merge, see what uses it, delete. `onChange`
 * follows every edit; `onCommit` fires when an edit is done. Enter in a name commits it (and never
 * submits a form around the editor).
 *
 * @example
 * <OptionListEditor options={options} onChange={setOptions} onCommit={save} />
 * <OptionListEditor
 *   variant="page"
 *   reorderable
 *   minOne
 *   options={stages}
 *   semanticKeyLabels={{ won: "Won" }}
 *   onChange={setStages}
 *   onCommit={save}
 *   onOptionAction={(id, action) => open(action, id)}
 * />
 */
export function OptionListEditor({
  options,
  onChange,
  onCommit,
  variant = "compact",
  reorderable = false,
  onOptionAction,
  menuItems = ALL_MENU_ITEMS,
  minOne = false,
  semanticKeyLabels,
  marker,
  colourAt = "marker",
  addable = true,
  loading = false,
  disabled = false,
  onAdd,
  createId = () => crypto.randomUUID(),
  maxLength = 200,
  inMenu = false,
  labels: labelsProp,
  className,
}: OptionListEditorProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const uid = React.useId();
  const page = variant === "page";
  const list = [...options];
  const selectable = list.filter(isSelectable);
  const inactive = list.filter(isInactive);
  const retired = page ? list.filter(isRetired) : [];
  // The row being renamed on a page (its name turns into a field), with the name it had.
  const [renaming, setRenaming] = React.useState<{
    id: string;
    original: string;
  } | null>(null);
  // Page rows named for the first time: they stay fields until the name is left or confirmed.
  const [drafts, setDrafts] = React.useState<ReadonlySet<string>>(new Set());
  const [colourOpen, setColourOpen] = React.useState<string | null>(null);
  const inputs = React.useRef(new Map<string, HTMLInputElement>());
  const [focusId, setFocusId] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (!focusId) return;
    // After a menu closes it hands focus back to its trigger; take it once that has settled.
    const timer = window.setTimeout(() => {
      inputs.current.get(focusId)?.focus();
      setFocusId(null);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [focusId, options]);
  // A row that arrives unnamed (Add here, or the host's own add) takes focus.
  const seen = React.useRef<ReadonlySet<string> | null>(null);
  React.useEffect(() => {
    const before = seen.current;
    seen.current = new Set(options.map((o) => o.id));
    const fresh = before
      ? options.find((o) => !before.has(o.id) && o.label === "")
      : undefined;
    if (fresh) setFocusId(fresh.id);
  }, [options]);

  const set = (
    id: string,
    patch: Partial<OptionListOption>,
    commit: boolean,
  ) => {
    const next = list.map((o) => (o.id === id ? { ...o, ...patch } : o));
    onChange(next);
    if (commit) onCommit(next);
  };
  const remove = (id: string) => {
    const next = list.filter((o) => o.id !== id);
    onChange(next);
    onCommit(next);
  };
  const add = () =>
    onAdd ? onAdd() : onChange([...list, { id: createId(), label: "" }]);
  const endEdit = (id: string) => {
    setRenaming((current) => (current?.id === id ? null : current));
    setDrafts((current) => {
      if (!current.has(id)) return current;
      const next = new Set(current);
      next.delete(id);
      return next;
    });
  };
  /** After a page row's field closes, focus its colour button or ⋯ so the keyboard keeps its place. */
  const refocusRow = (from: HTMLElement) => {
    const row = from.closest<HTMLElement>(
      '[data-slot="option-list-editor-row"], [data-slot="sortable-list-item"]',
    );
    window.setTimeout(() =>
      row
        ?.querySelector<HTMLElement>(
          // The row's colour button: its marker, or with `colourAt="end"` its swatch.
          // A list without colours has neither: its ⋯.
          'button[data-slot="option-list-editor-marker"], button[data-slot="option-list-editor-swatch"], [data-slot="row-actions-menu-trigger"]',
        )
        ?.focus(),
    );
  };

  const offeredColour = menuItems.includes("colour");
  const nameOf = (option: OptionListOption) =>
    option.label || labels.option(list.indexOf(option) + 1);

  const menuFor = (
    option: OptionListOption,
    moves: RowAction[] = [],
  ): RowAction[] => {
    const offered = (item: OptionListMenuItem) => menuItems.includes(item);
    const out: RowAction[] = [];
    if (offered("rename"))
      out.push({
        label: labels.rename,
        onSelect: () => {
          if (page) setRenaming({ id: option.id, original: option.label });
          setFocusId(option.id);
        },
      });
    if (offered("colour"))
      out.push({
        label: labels.colour,
        onSelect: () => setColourOpen(option.id),
      });
    out.push(...moves);
    if (onOptionAction) {
      if (offered("deactivate"))
        out.push(
          isInactive(option)
            ? {
                label: labels.activate,
                onSelect: () => onOptionAction(option.id, "activate"),
              }
            : {
                label: labels.deactivate,
                onSelect: () => onOptionAction(option.id, "deactivate"),
              },
        );
      if (offered("merge"))
        out.push({
          label: labels.merge,
          onSelect: () => onOptionAction(option.id, "merge"),
        });
      if (offered("usage"))
        out.push({
          label: labels.usage,
          onSelect: () => onOptionAction(option.id, "usage"),
        });
    }
    if (offered("delete") && !option.locked) {
      const last = minOne && isSelectable(option) && selectable.length <= 1;
      out.push({
        label: labels.delete,
        destructive: true,
        separatorBefore: out.length > 0,
        disabled: last,
        onSelect: () =>
          onOptionAction
            ? onOptionAction(option.id, "delete")
            : remove(option.id),
      });
    }
    return out;
  };

  const rowActions = (option: OptionListOption, moves?: RowAction[]) => {
    if (disabled) return null;
    const name = nameOf(option);
    if (!page && !onOptionAction) {
      if (option.locked) return null;
      return (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={minOne && isSelectable(option) && selectable.length <= 1}
          aria-label={labels.remove(name)}
          onClick={() => remove(option.id)}
        >
          <Trash2 aria-hidden />
        </Button>
      );
    }
    return (
      <RowActionsMenu
        label={name}
        alwaysMenu={page}
        actions={menuFor(option, moves)}
        actionsLabel={labels.actions}
      />
    );
  };

  /** The row's usage. A count is never cut: the note beside it truncates instead. */
  const usageOf = (option: OptionListOption) =>
    option.usage == null ? null : (
      <span
        data-slot="option-list-editor-usage"
        className={cn(
          "text-muted-foreground tabular-nums",
          !page &&
            "shrink-0 whitespace-nowrap @max-3xs/options:shrink @max-3xs/options:whitespace-normal",
        )}
      >
        {option.usage}
      </span>
    );

  /**
   * The row's hint: its semantic-key word (a system role; "System" when the name already says it),
   * then the host's note. Said once here, never as a pill beside the name (L22, C22).
   */
  const hintOf = (option: OptionListOption): React.ReactNode => {
    const word = option.semanticKey
      ? semanticKeyLabels?.[option.semanticKey]
      : undefined;
    const role =
      word == null
        ? undefined
        : word.trim().toLocaleLowerCase() ===
            option.label.trim().toLocaleLowerCase()
          ? labels.system
          : word;
    if (role == null) return option.note;
    if (option.note == null) return role;
    return (
      <>
        {role} · {option.note}
      </>
    );
  };

  /** The row's hint, before its usage. */
  const noteOf = (option: OptionListOption) =>
    hintOf(option) == null ? null : (
      <span
        data-slot="option-list-editor-note"
        className={cn(
          "text-muted-foreground",
          !page && "min-w-0 truncate @max-3xs/options:whitespace-normal",
        )}
      >
        {hintOf(option)}
      </span>
    );

  const errorId = (option: OptionListOption) =>
    `${uid}-error-${list.indexOf(option)}`;

  const nameField = (option: OptionListOption, index: number) => (
    <Input
      ref={(node) => {
        if (node) inputs.current.set(option.id, node);
        else inputs.current.delete(option.id);
      }}
      value={option.label}
      maxLength={maxLength}
      disabled={disabled}
      aria-label={labels.option(index + 1)}
      aria-invalid={option.error ? true : undefined}
      aria-describedby={option.error ? errorId(option) : undefined}
      onChange={(event) => {
        if (page && option.label === "" && !drafts.has(option.id))
          setDrafts((current) => new Set(current).add(option.id));
        set(option.id, { label: event.target.value }, false);
      }}
      onBlur={() => {
        endEdit(option.id);
        onCommit(list);
      }}
      onKeyDown={(event) => {
        if (inMenu) stopMenuTyping(event);
        if (event.key === "Enter" && !event.nativeEvent.isComposing) {
          event.preventDefault();
          if (page) refocusRow(event.currentTarget);
          endEdit(option.id);
          onCommit(list);
        } else if (event.key === "Escape" && page && !inMenu) {
          // Escape puts the name back (an unnamed new row goes away) without saving.
          event.preventDefault();
          refocusRow(event.currentTarget);
          endEdit(option.id);
          if (renaming?.id === option.id) {
            set(option.id, { label: renaming.original }, false);
          } else if (drafts.has(option.id) || !option.label) {
            onChange(list.filter((o) => o.id !== option.id));
          }
        }
      }}
    />
  );

  const errorOf = (option: OptionListOption) =>
    option.error ? (
      <p
        id={errorId(option)}
        data-slot="option-list-editor-error"
        className="text-xs text-destructive-text"
      >
        {option.error}
      </p>
    ) : null;

  const colourAtEnd = page && colourAt === "end";
  // A page row shows a dot only in a list that has colours, and a grip only while rows can move.
  const marked =
    marker != null || offeredColour || list.some((o) => o.hue !== undefined);
  const grips = page && reorderable && !disabled && selectable.length > 1;

  /** A page row's lead: its grip's column, then its marker's. Names start at one place. */
  const pageLead = (mark: React.ReactNode, grip?: React.ReactNode) =>
    grips || mark != null ? (
      <span className="flex items-center gap-2">
        {grips ? (
          <span
            aria-hidden
            className="flex h-5 w-4 shrink-0 items-center justify-center [&>svg]:size-4"
          >
            {grip}
          </span>
        ) : null}
        {mark}
      </span>
    ) : undefined;

  /** `colourAt="end"`: the row's leading marker, static. */
  const leadingMarker = (option: OptionListOption) => (
    <span data-slot="option-list-editor-marker" className={staticMarkerClasses}>
      {marker ? marker(option) : <StageDot hue={option.hue ?? "neutral"} />}
    </span>
  );

  /** `colourAt="end"`: the outlined swatch before the ⋯. */
  const endSwatch = (option: OptionListOption, readOnly: boolean) => {
    const swatch = <StageDot hue={option.hue ?? "neutral"} />;
    if (readOnly || disabled)
      return (
        <span
          data-slot="option-list-editor-swatch"
          className="flex h-6 shrink-0 items-center px-1.5"
        >
          {swatch}
        </span>
      );
    return (
      <ColorPicker
        colors={HUE_COLORS}
        value={option.hue ?? ""}
        open={colourOpen === option.id}
        onOpenChange={(open) => setColourOpen(open ? option.id : null)}
        closeOnSelect
        onValueChange={(hue) => set(option.id, { hue: hue as ChipHue }, true)}
        trigger={
          <Button
            type="button"
            variant="outline"
            size="xs"
            aria-label={labels.hue(nameOf(option))}
            data-slot="option-list-editor-swatch"
            className="shrink-0 gap-1 px-1.5"
          >
            {swatch}
            <ChevronDown aria-hidden className="size-3 text-muted-foreground" />
          </Button>
        }
      />
    );
  };

  const colourControl = (option: OptionListOption, readOnly: boolean) => {
    const name = nameOf(option);
    if (page && !marked) return null;
    if (!page && disabled)
      return (
        <span
          data-slot="option-list-editor-marker"
          className="flex size-7 shrink-0 items-center justify-center"
        >
          <StageDot hue={option.hue ?? "neutral"} />
        </span>
      );
    if (!page)
      return (
        <ColorPicker
          colors={HUE_COLORS}
          value={option.hue ?? ""}
          disabled={disabled}
          open={colourOpen === option.id ? true : undefined}
          onOpenChange={(open) => {
            if (!open && colourOpen === option.id) setColourOpen(null);
          }}
          onValueChange={(hue) => set(option.id, { hue: hue as ChipHue }, true)}
          aria-label={labels.hue(name)}
        />
      );
    const shown = marker ? (
      marker(option)
    ) : (
      <StageDot hue={option.hue ?? "neutral"} />
    );
    if (readOnly || disabled || !offeredColour)
      return (
        <span
          data-slot="option-list-editor-marker"
          className={staticMarkerClasses}
        >
          {shown}
        </span>
      );
    return (
      <ColorPicker
        colors={HUE_COLORS}
        value={option.hue ?? ""}
        open={colourOpen === option.id}
        onOpenChange={(open) => setColourOpen(open ? option.id : null)}
        closeOnSelect
        onValueChange={(hue) => set(option.id, { hue: hue as ChipHue }, true)}
        trigger={
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={labels.hue(name)}
            data-slot="option-list-editor-marker"
            // A 28px target in a glyph's 18px, so names start where Add's words do.
            className="-mx-1.25 -my-1"
          >
            {shown}
          </Button>
        }
      />
    );
  };

  /**
   * A compact row's content: everything but its handle and actions. The note and the usage sit after
   * the name, and under it in a narrow row (a drawer, a phone), so the name keeps the width.
   */
  const compactContent = (option: OptionListOption, readOnly = false) => {
    const note = noteOf(option);
    const usage = usageOf(option);
    const facts = note != null || usage != null;
    return (
      <div className="flex min-w-0 flex-1 flex-col gap-1 @max-3xs/options:contents @max-3xs/options:[&_:is(input,[data-slot=option-list-editor-name],[data-slot=option-list-editor-facts],[data-slot=option-list-editor-error])]:order-1 @max-3xs/options:[&_:is(input,[data-slot=option-list-editor-name],[data-slot=option-list-editor-facts],[data-slot=option-list-editor-error])]:basis-full">
        <div
          className={cn(
            "@max-3xs/options:contents grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 gap-y-1",
            facts &&
              "@lg/options:grid-cols-[auto_minmax(0,1fr)_fit-content(50%)]",
          )}
        >
          {colourControl(option, readOnly)}
          {disabled ? (
            <span
              data-slot="option-list-editor-name"
              className="min-w-0 truncate text-sm"
            >
              {option.label}
            </span>
          ) : (
            nameField(option, list.indexOf(option))
          )}
          {facts ? (
            <span
              data-slot="option-list-editor-facts"
              className="col-start-2 flex min-w-0 items-center gap-2 text-xs @max-3xs/options:flex-wrap @max-3xs/options:gap-y-0 @lg/options:col-start-3"
            >
              {note}
              {note != null && usage != null ? (
                <span
                  aria-hidden="true"
                  className="-mx-1 text-muted-foreground @max-3xs/options:hidden"
                >
                  ·
                </span>
              ) : null}
              {usage}
            </span>
          ) : null}
        </div>
        {errorOf(option)}
      </div>
    );
  };

  /** A page row: its grip and marker, its name, its hint and usage at the end, then its actions. */
  const pageRow = (
    option: OptionListOption,
    actions: React.ReactNode,
    readOnly = false,
  ) => {
    const editing =
      !readOnly &&
      !disabled &&
      (renaming?.id === option.id ||
        option.label === "" ||
        drafts.has(option.id));
    const facts = [noteOf(option), usageOf(option)].filter(Boolean);
    const swatch = colourAtEnd ? endSwatch(option, readOnly) : null;
    return (
      <SettingsRow
        data-state={option.state ?? "selectable"}
        className={pageRowClasses}
        lead={pageLead(
          colourAtEnd ? leadingMarker(option) : colourControl(option, readOnly),
          isSelectable(option) ? (
            <GripVertical data-slot="option-list-editor-grip" />
          ) : undefined,
        )}
        label={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
            {editing ? (
              <span className="min-w-0 flex-[1_1_8rem]">
                {nameField(option, list.indexOf(option))}
              </span>
            ) : (
              <span
                data-slot="option-list-editor-name"
                className={cn(
                  "min-w-0 flex-[1_1_6rem]",
                  readOnly && "text-muted-foreground",
                )}
              >
                {option.label}
              </span>
            )}
            {facts.length > 0 ? (
              <span
                data-slot="option-list-editor-facts"
                className="max-w-full text-small font-normal text-muted-foreground"
              >
                {facts[0]}
                {facts.length > 1 ? " · " : null}
                {facts[1]}
              </span>
            ) : null}
          </span>
        }
        description={errorOf(option) ?? undefined}
        controlSize="auto"
      >
        {swatch || actions ? (
          <>
            {swatch}
            {actions}
          </>
        ) : null}
      </SettingsRow>
    );
  };

  const plainRow = (option: OptionListOption, readOnly = false) => (
    <li
      key={option.id}
      data-slot="option-list-editor-row"
      data-divided={page ? "" : undefined}
      data-state={option.state ?? "selectable"}
      className={page ? undefined : "flex items-center gap-2"}
    >
      {page ? (
        pageRow(option, readOnly ? null : rowActions(option), readOnly)
      ) : (
        <>
          {compactContent(option, readOnly)}
          {readOnly ? null : rowActions(option)}
        </>
      )}
    </li>
  );

  const heading = (text: string) => (
    <p
      data-slot="option-list-editor-heading"
      className={cn(
        "text-xs text-muted-foreground",
        page ? "px-5 pt-4 pb-1" : "pt-1",
      )}
    >
      {text}
    </p>
  );

  const rowsGap = page ? undefined : "flex flex-col gap-2";

  // Page: Add is the card's last row, under the rows' own divider.
  const addRow =
    page && addable && !disabled ? (
      <SettingsRow
        data-add-row=""
        className={pageRowClasses}
        // The + stands in the last of the rows' columns, so "Add" starts where the names do.
        lead={
          grips && marked ? (
            pageLead(
              <span className={staticMarkerClasses}>
                <Plus aria-hidden className="size-4.5" />
              </span>,
            )
          ) : grips ? (
            pageLead(null, <Plus />)
          ) : (
            <Plus aria-hidden />
          )
        }
        label={labels.add}
        render={
          <ButtonPrimitive
            // Several lists share a settings page: each Add says which it adds to.
            aria-label={
              labelsProp?.list ? `${labels.add} · ${labels.list}` : undefined
            }
            onClick={add}
          />
        }
        affordance="none"
      />
    ) : null;

  let body: React.ReactNode;
  if (loading && page) {
    body = (
      <div data-slot="option-list-editor-loading" aria-busy="true">
        {Array.from({ length: Math.max(list.length, 1) }, (_, i) => (
          <SettingsRow
            key={i}
            className={pageRowClasses}
            lead={<Skeleton className="size-4 rounded-full" />}
            label={<Skeleton className="my-0.5 h-4 w-32 max-w-full" />}
          />
        ))}
      </div>
    );
  } else if (loading) {
    body = (
      <div
        data-slot="option-list-editor-loading"
        aria-busy="true"
        className={rowsGap}
      >
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-9" />
        ))}
      </div>
    );
  } else if (list.length === 0 && !inMenu && !addRow) {
    body = (
      <Empty
        tier="inline"
        data-slot="option-list-editor-empty"
        title={labels.empty}
        action={
          addable && !disabled ? (
            <Button type="button" variant="outline" size="sm" onClick={add}>
              <Plus aria-hidden />
              {labels.add}
            </Button>
          ) : undefined
        }
      />
    );
  } else {
    body = (
      <>
        {!disabled && (page || (reorderable && selectable.length > 0)) ? (
          <SortableList
            aria-label={labels.list}
            items={selectable}
            {...(page
              ? { layout: "settings" as const, footer: addRow }
              : { flush: true })}
            moveLabels={{ up: labels.moveUp, down: labels.moveDown }}
            orderLocked={!reorderable}
            onReorder={({ id, to }) => {
              const ids = selectable.map((o) => o.id).filter((x) => x !== id);
              ids.splice(to.index, 0, id);
              const byId = new Map(list.map((o) => [o.id, o]));
              const next = [
                ...ids.map((x) => byId.get(x)!),
                ...list.filter((o) => !isSelectable(o)),
              ];
              onChange(next);
              onCommit(next);
            }}
            renderItem={(option, actions) =>
              page ? pageRow(option, actions) : compactContent(option)
            }
            renderActions={(option, moves) => rowActions(option, moves)}
          />
        ) : selectable.length > 0 ? (
          <ul aria-label={labels.list} className={rowsGap}>
            {selectable.map((option) => plainRow(option))}
          </ul>
        ) : null}
        {inactive.length > 0 ? (
          <>
            {heading(labels.inactive)}
            <ul aria-label={labels.inactive} className={rowsGap}>
              {inactive.map((option) => plainRow(option))}
            </ul>
          </>
        ) : null}
        {retired.length > 0 ? (
          <>
            {heading(labels.retired)}
            <ul aria-label={labels.retired} className={rowsGap}>
              {retired.map((option) => plainRow(option, true))}
            </ul>
          </>
        ) : null}
      </>
    );
  }

  const showFooter =
    !page &&
    addable &&
    !disabled &&
    !loading &&
    !(list.length === 0 && !inMenu);

  return (
    <div
      data-slot="option-list-editor"
      data-variant={variant}
      data-disabled={disabled ? "" : undefined}
      // In a menu it brings its own width (a sub-menu otherwise shrinks to the inputs' minimum).
      className={cn(
        // The container has no width of its own content, so it states one (a menu's 280px, less on a
        // narrow or enlarged screen) for a box sized by it.
        !page &&
          "@container/options flex min-w-0 flex-col gap-2 [contain-intrinsic-inline-size:min(17.5rem,calc(100vw-4rem))]",
        // A narrow row's handle and actions stand on its name, not between the name and its facts.
        !page &&
          "@3xs/options:@max-lg/options:[&_:is([data-slot=sortable-list-item],[data-slot=option-list-editor-row]):has([data-slot=option-list-editor-facts])]:items-start @3xs/options:@max-lg/options:[&_[data-slot=sortable-list-handle]:has(~*_[data-slot=option-list-editor-facts])]:mt-0.5",
        // Narrower still (a phone with enlarged text): the handle, the colour and the actions share a
        // line, and the name has the whole of the next one.
        !page &&
          "@max-3xs/options:[&_:is([data-slot=sortable-list-item],[data-slot=option-list-editor-row])]:flex-wrap @max-3xs/options:[&_:is([data-slot=sortable-list-item],[data-slot=option-list-editor-row])>[data-slot=item-content]]:contents @max-3xs/options:[&_:is([data-slot=sortable-list-item],[data-slot=option-list-editor-row])>:last-child]:ms-auto",
        inMenu && "w-70",
        className,
      )}
    >
      {page ? <SettingsCard>{body}</SettingsCard> : body}
      {showFooter ? (
        <Button
          type="button"
          {...addRowButtonProps}
          className={addRowHangClasses}
          onClick={add}
        >
          <Plus aria-hidden />
          {labels.add}
        </Button>
      ) : null}
    </div>
  );
}
