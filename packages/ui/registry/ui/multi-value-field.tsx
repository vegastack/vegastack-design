// @vegastack multi-value-field@0.166.1 sha256-vpSwUnPB0K3VRULQyTzKblSZ6pUzI/GXhkzyPge+03U=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Ellipsis, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
kind (Mobile, Work…) · a quiet "Primary" tag on the primary row (a state, not a control; a single
value is primary implicitly and shows none) · one ⋯ menu with Make primary and Remove; only in a field narrower than 20rem does the
value take its own line. "Add phone" adds a row. With no values one empty row is there, ready for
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
  /** The input (or display) for one value. */
  renderValue: (item: T) => React.ReactNode;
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
          // One row per value: value · kind · Primary · ⋯ (polish Sales feedback). Only in a field
          // narrower than 20rem does the value take its own line, the rest under it.
          className="flex min-w-0 items-start gap-2 @max-xs/multi-value-field:flex-wrap"
        >
          {/* Disabled: a disabled fieldset makes every input inside it read-only. */}
          <fieldset
            disabled={disabled}
            className="m-0 min-w-0 flex-1 border-0 p-0 @max-xs/multi-value-field:basis-full"
          >
            {renderValue(item)}
          </fieldset>
          {labelOptions ? (
            <Select
              items={labelOptions}
              value={item.label ?? null}
              disabled={disabled}
              onValueChange={(next) => {
                if (typeof next === "string") onLabelChange?.(item.id, next);
              }}
            >
              <SelectTrigger
                aria-label={labels.label}
                data-slot="multi-value-field-label"
                className="w-24 shrink-0"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {labelOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : null}
          {/* Primary is a state, not a control: a quiet tag on the primary row, in a slot every row
              keeps so the ⋯ column lines up. One value is primary implicitly: no tag, no slot. */}
          {several ? (
            <span
              data-slot="multi-value-field-primary-slot"
              className="flex h-8 w-16 shrink-0 items-center"
            >
              {item.primary ? (
                <Badge
                  variant="outline"
                  data-slot="multi-value-field-primary"
                  className="font-normal text-muted-foreground"
                >
                  {labels.primary}
                </Badge>
              ) : null}
            </span>
          ) : null}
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
          variant="ghost"
          size="sm"
          data-slot="multi-value-field-add"
          // Hung by its own padding, so its + lines up with the fields' edge.
          className="-ms-2.5 self-start"
          onClick={onAdd}
        >
          <Plus aria-hidden />
          {addLabel}
        </Button>
      )}
    </div>
  );
}
