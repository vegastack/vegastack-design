// @vegastack multi-value-field@0.249.0 sha256-uALH38ZH1oqXWCefzpG3VL0sKa22O7YKE85UHTBPCrk=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { addRowButtonProps, addRowHangClasses } from "@/lib/add-row";
import { Ellipsis, Plus, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InputGroupAddon, InputGroupText } from "@/components/ui/input-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

/* ---
`MultiValueField` holds several values of one kind — a contact's phones, emails, a company's
domains — primary first. Each value is ONE row: the host's input (`renderValue`) · an optional
kind (Mobile, Work…) and the primary state INSIDE the input's end, like the phone field's country
(R11): a compact select, "Mobile · Primary" on the primary row; with no kinds, a quiet "Primary"
there. The kind stays inside the input at every width: in a narrow field the trigger tightens and
"Primary" gives way to a star, and a long value ends in an ellipsis rather than a hard cut. Primary is a state, not a control, and a single value is primary implicitly and shows none.
Then one ⋯ menu with Make primary and Remove. "Add phone" adds a row. With no values one empty row is there, ready for
typing: there is no separate empty state. The values themselves, their checks and their storage are the host's.
--- */

/** One value's row: its id, whether it is the primary, its label. */
export interface MultiValueItem {
  id: string;
  primary: boolean;
  label?: string;
}

/** The words a `MultiValueField` shows. */
export interface MultiValueFieldLabels {
  /** The primary row's tag. @default "Primary" */
  primary: string;
  /** @default "Make primary" */
  makePrimary: string;
  /** @default "Remove" */
  remove: string;
  /** The row menu's name. @default "More actions" */
  actions: string;
  /** The label select's name. @default "Label" */
  label: string;
}

const LABELS: MultiValueFieldLabels = {
  primary: "Primary",
  makePrimary: "Make primary",
  remove: "Remove",
  actions: "More actions",
  label: "Label",
};

/** Props accepted by `MultiValueField`. */
export interface MultiValueFieldProps<T extends MultiValueItem> {
  /** The values, in the host's order; the primary is drawn first. */
  items: readonly T[];
  /**
   * The input for one value. `end` is the row's kind and primary state, to put inside the input at
   * its end (`PhoneInput`, `EmailInput` and `DomainInput` take it as their `end` prop); `null` when
   * the row shows neither.
   */
  renderValue: (item: T, end: React.ReactNode) => React.ReactNode;
  /** A label select on each row (Mobile, Work, Home, WhatsApp). @default undefined — no labels */
  labelOptions?: readonly { value: string; label: string }[];
  /** Called when a row's label changes. @default undefined */
  onLabelChange?: (id: string, label: string) => void;
  /** Adds an empty value (and is called when there are none, so one row is always there). */
  onAdd: () => void;
  /** Removes a value. */
  onRemove: (id: string) => void;
  /** Makes a value the primary. */
  onMakePrimary: (id: string) => void;
  /**
   * The value's words for its row menu's name ("More actions for abc.in"), so the menu says which
   * value its Make primary and Remove act on.
   * @default undefined — the menu is named "More actions"
   */
  itemLabel?: (item: T) => string;
  /** The add button's words ("Add phone", "Add email", "Add domain"). */
  addLabel: string;
  /** Read only: no menu, no label change, no Add. @default false */
  disabled?: boolean;
  /** The words it shows. @default the English words */
  labels?: Partial<MultiValueFieldLabels>;
  /** Extra classes for the root. @default undefined */
  className?: string;
}

/**
 * `MultiValueField` — several values, primary first, a label per value, Make primary and Remove in
 * each row's ⋯, and Add.
 *
 * @example
 * <MultiValueField
 *   items={emails}
 *   renderValue={(item) => <EmailInput aria-label="Email" value={item.text} onChange={(text) => edit(item.id, text)} />}
 *   onAdd={add} onRemove={remove} onMakePrimary={makePrimary} addLabel="Add email"
 * />
 */
export function MultiValueField<T extends MultiValueItem>({
  items,
  renderValue,
  labelOptions,
  onLabelChange,
  itemLabel,
  onAdd,
  onRemove,
  onMakePrimary,
  addLabel,
  disabled = false,
  labels: labelsProp,
  className,
}: MultiValueFieldProps<T>) {
  const labels = { ...LABELS, ...labelsProp };
  const none = items.length === 0;
  // No values: one empty row, ready for typing.
  // Asked once per emptying: StrictMode's replayed effect must not add a second row.
  const asked = React.useRef(false);
  React.useEffect(() => {
    if (!none) asked.current = false;
    else if (!disabled && !asked.current) {
      asked.current = true;
      onAdd();
    }
    // Only when the last value goes (or there were none).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [none, disabled]);
  // Add puts the cursor in the row it made. The rows there at the press tell the new one apart,
  // also when the host adds it later; the first empty row above takes no focus.
  const root = React.useRef<HTMLDivElement>(null);
  const known = React.useRef<ReadonlySet<string> | null>(null);
  React.useEffect(() => {
    const before = known.current;
    const added = before && items.find((item) => !before.has(item.id));
    if (!added) return;
    known.current = null;
    // Only while the focus is still on Add, or on nothing in particular (Safari doesn't focus a
    // pressed button): never out of a dialog the host opened, or a field the person moved on to.
    const at = document.activeElement;
    if (
      !at?.matches("[data-slot=multi-value-field-add]") &&
      !at?.contains(root.current)
    )
      return;
    root.current
      ?.querySelector<HTMLElement>(
        `[data-item="${CSS.escape(added.id)}"] :is(input:not([type=hidden]), textarea)`,
      )
      ?.focus();
  }, [items]);
  const rows = [...items].sort((a, b) => Number(b.primary) - Number(a.primary));
  const several = rows.length > 1;
  // R11: the kind and the primary state live inside the input's end, in one compact control, at
  // every width. In a narrow field the word "Primary" gives way to a star and the trigger tightens,
  // so the value keeps the room it can and ends in an ellipsis.
  const primaryOf = (item: T): React.ReactNode =>
    several && item.primary ? (
      <span
        data-slot="multi-value-field-primary"
        className="inline-flex items-center gap-1 text-muted-foreground"
      >
        <span className="@max-sm/multi-value-field:sr-only">
          {labelOptions ? `· ${labels.primary}` : labels.primary}
        </span>
        <Star
          aria-hidden
          className="hidden size-3 fill-current @max-sm/multi-value-field:inline"
        />
      </span>
    ) : null;
  const kindOf = (item: T): React.ReactNode => {
    if (!labelOptions) {
      const primary = primaryOf(item);
      return primary ? (
        <InputGroupAddon align="inline-end">
          <InputGroupText className="font-normal">{primary}</InputGroupText>
        </InputGroupAddon>
      ) : null;
    }
    const current = labelOptions.find((o) => o.value === item.label);
    return (
      <InputGroupAddon
        align="inline-end"
        className="@max-sm/multi-value-field:pe-1"
      >
        <Select
          items={labelOptions}
          value={item.label ?? null}
          disabled={disabled}
          onValueChange={(next) => {
            if (typeof next === "string") onLabelChange?.(item.id, next);
          }}
        >
          <SelectTrigger
            variant="ghost"
            aria-label={
              several && item.primary
                ? `${labels.label}: ${current?.label ?? ""}, ${labels.primary}`
                : labels.label
            }
            data-slot="multi-value-field-label"
            // The phone field's in-input button (InputGroupButton xs): 24px, segment corners. In a
            // narrow field it tightens to its words and a star, 4px apart, with no chevron.
            className="h-6 gap-1 rounded-segment border-0 px-1.5 font-normal text-foreground data-[size=default]:h-6 @max-sm/multi-value-field:px-1 [&_svg:not([class*='size-'])]:size-3.5 @max-sm/multi-value-field:[&_svg:not([class*='size-'])]:size-3"
          >
            <SelectValue />
            {primaryOf(item)}
          </SelectTrigger>
          <SelectContent align="end">
            {labelOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </InputGroupAddon>
    );
  };
  return (
    <div
      ref={root}
      data-slot="multi-value-field"
      data-disabled={disabled || undefined}
      className={cn(
        "@container/multi-value-field flex min-w-0 flex-col gap-2",
        // A narrow field gives the value its room before anything else (R11): the in-input pickers
        // (the kind, a phone's country) drop their chevrons — each is still the button, its words
        // and flag still say what it picks — a phone's country shows its flag alone (the dial code
        // stays in its name), and the input's padding beside a picker tightens, so a number reads whole (a row with no
        // picker at its start keeps its text edge, in line with the rows below).
        "@max-sm/multi-value-field:[&_[data-slot=phone-input-country]>span:not([data-slot])]:hidden @max-sm/multi-value-field:[&_[data-slot=multi-value-field-label]>svg:last-child]:hidden @max-sm/multi-value-field:[&_[data-slot=phone-input-country]>svg:last-child]:hidden @max-sm/multi-value-field:[&_[data-slot=input-group]>[data-slot=input-group-control]:is(:has(~[data-align=inline-start]),[data-align=inline-start]~*)]:ps-1 @max-sm/multi-value-field:[&_[data-slot=input-group]>[data-slot=input-group-control]:is(:has(~[data-align=inline-end]),[data-align=inline-end]~*)]:pe-1",
        className,
      )}
    >
      {rows.map((item) => (
        <div
          key={item.id}
          data-slot="multi-value-field-row"
          data-item={item.id}
          data-primary={item.primary || undefined}
          // One row per value: the input (kind and Primary inside its end, R11) · ⋯.
          className="flex min-w-0 items-start gap-x-1"
        >
          {/* Disabled: a disabled fieldset makes every input inside it read-only. A value longer
              than its room ends in an ellipsis at rest, never a hard cut. */}
          <fieldset
            disabled={disabled}
            className="m-0 min-w-0 flex-1 border-0 p-0 [&_input]:text-ellipsis"
          >
            {renderValue(item, kindOf(item))}
          </fieldset>
          {disabled ? null : (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    // Names the value it acts on ("More actions for abc.in"), so a screen reader
                    // knows which row's Make primary or Remove it is opening.
                    aria-label={
                      itemLabel?.(item)
                        ? `${labels.actions} for ${itemLabel(item)}`
                        : labels.actions
                    }
                    data-slot="multi-value-field-actions"
                    className="shrink-0"
                  />
                }
              >
                <Ellipsis aria-hidden />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {item.primary ? null : (
                  <DropdownMenuItem onClick={() => onMakePrimary(item.id)}>
                    {labels.makePrimary}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => onRemove(item.id)}
                >
                  {labels.remove}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      ))}
      {disabled ? null : (
        <Button
          {...addRowButtonProps}
          data-slot="multi-value-field-add"
          // Hung by its own padding, so its + lines up with the fields' edge.
          className={addRowHangClasses}
          onClick={() => {
            known.current = new Set(items.map((item) => item.id));
            onAdd();
          }}
        >
          <Plus aria-hidden />
          {addLabel}
        </Button>
      )}
    </div>
  );
}
