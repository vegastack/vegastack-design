// @vegastack activity-type-chips@0.174.0 sha256-LkQFxHhwG0MwuVPnQ3iV/plL8hG5CgIC5VVFsB/g7u4=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  Circle,
  HardHat,
  Mail,
  MessageCircle,
  Phone,
  StickyNote,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/* ---
The type chips at the top of Log activity: the workspace's activity types in its order, one
chosen. The host passes the types and maps each seed key to its icon through
`ACTIVITY_TYPE_ICONS` (a custom type takes `Circle`), so the web, the docs and the touchpoint
kinds share one set. The row wraps; on a phone width it scrolls sideways.
--- */

/**
 * The icon of each seeded activity type, by seed key — the same icons as the touchpoint kinds. A
 * custom type (no seed key) takes `custom`.
 */
export const ACTIVITY_TYPE_ICONS: Record<
  "call" | "whatsapp" | "email" | "meeting" | "site_visit" | "note" | "custom",
  LucideIcon
> = {
  call: Phone,
  whatsapp: MessageCircle,
  email: Mail,
  meeting: Users,
  site_visit: HardHat,
  note: StickyNote,
  custom: Circle,
};

/** One activity type. */
export interface ActivityTypeChip {
  /** The type's id — what `value` and `onChange` carry. */
  id: string;
  /** The type's name. */
  label: string;
  /** The type's icon (`ACTIVITY_TYPE_ICONS`). */
  icon: React.ReactNode;
}

/** Props accepted by `ActivityTypeChips`. */
export interface ActivityTypeChipsProps {
  /** The workspace's activity types, in its order. */
  types: ActivityTypeChip[];
  /** The chosen type's id; `null` when none is chosen yet. */
  value: string | null;
  /** Called with the type the person chooses. */
  onChange: (id: string) => void;
  /**
   * The chips can't be pressed.
   * @default false
   */
  disabled?: boolean;
  /**
   * Six chip-sized skeletons while the types load.
   * @default false
   */
  loading?: boolean;
  /**
   * The group's accessible name.
   * @default "Activity type"
   */
  "aria-label"?: string;
  /** Extra classes for the row. @default undefined */
  className?: string;
}

const ROW =
  "relative w-full flex-wrap gap-2 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:overscroll-x-contain max-sm:scroll-fade-x max-sm:scrollbar-none";

/**
 * `ActivityTypeChips` — one activity type chosen from the workspace's list: chips with an icon
 * and a name, the chosen one filled. A preselected `value` shows chosen; choosing the chosen chip
 * again keeps it.
 *
 * @example
 * <ActivityTypeChips
 *   types={types.map((t) => ({ id: t.id, label: t.name, icon: <Icon /> }))}
 *   value={typeId}
 *   onChange={setTypeId}
 * />
 */
export function ActivityTypeChips({
  types,
  value,
  onChange,
  disabled = false,
  loading = false,
  "aria-label": ariaLabel = "Activity type",
  className,
}: ActivityTypeChipsProps) {
  if (loading)
    return (
      <div
        data-slot="activity-type-chips"
        data-loading=""
        aria-busy="true"
        aria-label={ariaLabel}
        role="group"
        className={cn("flex", ROW, className)}
      >
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-8 w-20 shrink-0 rounded-capsule" />
        ))}
      </div>
    );

  return (
    <ToggleGroup
      data-slot="activity-type-chips"
      aria-label={ariaLabel}
      value={value === null ? [] : [value]}
      onValueChange={(next) => {
        const id = next[0];
        if (id !== undefined) onChange(id);
      }}
      deselectable={false}
      disabled={disabled}
      className={cn(ROW, className)}
    >
      {types.map((type) => (
        <ToggleGroupItem
          key={type.id}
          value={type.id}
          data-slot="activity-type-chip"
          className="h-8 rounded-capsule bg-muted px-3 aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:**:[svg:not([data-icon-tone])]:text-primary-foreground"
        >
          <span aria-hidden="true" className="flex">
            {type.icon}
          </span>
          {type.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
