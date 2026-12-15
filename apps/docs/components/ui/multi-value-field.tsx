// @vegastack multi-value-field@0.166.1 sha256-1qb7gdk2lqFuJieVhyf8m8ZWDXvw12Tfk4F+PsABbzY=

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
there. In a field under 20rem the kind moves to its own line under the input, so the value is never
cut. Primary is a state, not a control, and a single value is primary implicitly and shows none.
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
  const rows = [...items].sort((a, b) => Number(b.primary) - Number(a.primary));
  const several = rows.length > 1;
  // R11: the kind and the primary state live inside the input's end, in one compact control. In a
  // field under 20rem the value needs that room, so the kind moves to its own line under the input
  // (`place: "below"`), where the primary keeps its word.
  const primaryOf = (item: T, place: "end" | "below"): React.ReactNode =>
    several && item.primary ? (
      <span
        data-slot="multi-value-field-primary"
        className="inline-flex items-center gap-1 text-muted-foreground"
      >
        {place === "below" ? (
          <span>{labelOptions ? `· ${labels.primary}` : labels.primary}</span>
        ) : (
          <>
            {/* In a narrow field with no kinds, the word gives way to a star. */}
            <span className="@max-sm/multi-value-field:sr-only">
              {labelOptions ? `· ${labels.primary}` : labels.primary}
            </span>
            <Star
              aria-hidden
              className="hidden size-3 fill-current @max-sm/multi-value-field:inline"
            />
          </>
        )}
      </span>
    ) : null;
  const kindSelect = (item: T, place: "end" | "below"): React.ReactNode => {
    if (!labelOptions) return null;
    const current = labelOptions.find((o) => o.value === item.label);
    return (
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
          // The phone field's in-input button (InputGroupButton xs): 24px, segment corners.
          className={cn(
            "h-6 gap-1 rounded-segment border-0 px-1.5 font-normal text-foreground data-[size=default]:h-6 [&_svg:not([class*='size-'])]:size-3.5",
            // Under the input, hung by its padding so its words line up with the value's.
            place === "below" && "-ms-1.5 text-sm text-muted-foreground",
          )}
        >
          <SelectValue />
          {primaryOf(item, place)}
        </SelectTrigger>
        <SelectContent align={place === "end" ? "end" : "start"}>
          {labelOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  };
  const kindOf = (item: T): React.ReactNode => {
    if (!labelOptions) {
      const primary = primaryOf(item, "end");
      return primary ? (
        <InputGroupAddon align="inline-end">
          <InputGroupText className="font-normal">{primary}</InputGroupText>
        </InputGroupAddon>
      ) : null;
    }
    return (
      <InputGroupAddon
        align="inline-end"
        className="@max-xs/multi-value-field:hidden"
      >
        {kindSelect(item, "end")}
      </InputGroupAddon>
    );
  };
  return (
    <div
      data-slot="multi-value-field"
      data-disabled={disabled || undefined}
      className={cn(
        "@container/multi-value-field flex min-w-0 flex-col gap-2",
        className,
      )}
    >
      {rows.map((item) => (
        <div
          key={item.id}
          data-slot="multi-value-field-row"
          data-primary={item.primary || undefined}
          // One row per value: the input (kind and Primary inside its end, R11) · ⋯.
          className="flex min-w-0 flex-wrap items-start gap-x-1"
        >
          {/* Disabled: a disabled fieldset makes every input inside it read-only. */}
          <fieldset
            disabled={disabled}
            className="m-0 min-w-0 flex-1 border-0 p-0"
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
          {labelOptions ? (
            // A narrow field's kind: its own line under the input (the input's end is the value's).
            <div
              data-slot="multi-value-field-kind"
              className="hidden basis-full ps-2.5 pt-1 @max-xs/multi-value-field:block"
            >
              {kindSelect(item, "below")}
            </div>
          ) : null}
        </div>
      ))}
      {disabled ? null : (
        <Button
          {...addRowButtonProps}
          data-slot="multi-value-field-add"
          // Hung by its own padding, so its + lines up with the fields' edge.
          className={addRowHangClasses}
          onClick={onAdd}
        >
          <Plus aria-hidden />
          {addLabel}
        </Button>
      )}
    </div>
  );
}
