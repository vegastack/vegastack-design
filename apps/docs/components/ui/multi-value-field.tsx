// @vegastack multi-value-field@0.159.1 sha256-4Zp9hZH2/vJqaZmFy+8zB9pNnJyVBYNeMiipyiZIbBI=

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
domains — primary first. Each row is the host's input (`renderValue`), an optional label
(Mobile, Work…), "Primary" on the primary row, and one ⋯ menu with Make primary and Remove; "Add
phone" adds a row. With no values one empty row is there, ready for typing: there is no separate
empty state. The values themselves, their checks and their storage are the host's.
--- */

/** One value's row: its id, whether it is the primary, its label. */
export interface MultiValueItem {
  id: string;
  primary: boolean;
  label?: string;
}

/** The words a `MultiValueField` shows. */
export interface MultiValueFieldLabels {
  /** The primary row's badge. @default "Primary" */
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
  return (
    <div
      data-slot="multi-value-field"
      data-disabled={disabled || undefined}
      className={cn("flex min-w-0 flex-col gap-2", className)}
    >
      {rows.map((item) => (
        <div
          key={item.id}
          data-slot="multi-value-field-row"
          data-primary={item.primary || undefined}
          className="flex min-w-0 flex-wrap items-start gap-2"
        >
          {/* Disabled: a disabled fieldset makes every input inside it read-only. */}
          <fieldset
            disabled={disabled}
            className="m-0 min-w-48 flex-1 border-0 p-0"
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
                className="w-28 shrink-0"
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
          {item.primary ? (
            <Badge variant="outline" className="mt-1.5 shrink-0">
              {labels.primary}
            </Badge>
          ) : null}
          {disabled ? null : (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={labels.actions}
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
          className="self-start"
          onClick={onAdd}
        >
          <Plus aria-hidden />
          {addLabel}
        </Button>
      )}
    </div>
  );
}
