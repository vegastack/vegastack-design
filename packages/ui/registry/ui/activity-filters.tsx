// @vegastack activity-filters@0.176.0 sha256-cPS7Q9TXVZmMCUdVVCdBnMt17r0GsNMdElECnxdgpe4=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  DateRangeFilter,
  FilterRow,
  PeopleFacet,
  type DateRangeFilterValue,
} from "@/components/ui/filter-row";
import type { PeoplePickerOption } from "@/components/ui/people-picker";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/* ---
`ActivityFilters` is the filter row of a record's Activity tab. First the type chips, one chosen:
All, then the workspace's activity types in the order the host passes them (renamed and custom
types included — the component holds no list of its own), then Tasks and Changes. Then Teammate,
the date and, on a company or a project, the switch that rolls in the related records' entries.
The phone draws the same chips from the same list in the same order.
--- */

/** The chosen type: an activity type's id, or one of the fixed chips. */
export type ActivityFilterType = "all" | "tasks" | "changes" | (string & {});

/** What the Activity tab shows. */
export interface ActivityFiltersValue {
  /** The chosen type chip. */
  type: ActivityFilterType;
  /** The teammates' ids; empty for everyone. */
  teammates: string[];
  /** The date range, or `null` for any date. */
  range: DateRangeFilterValue | null;
  /** Include the related records' entries (with `rollupLabel`). */
  rollup: boolean;
}

/** The words of `ActivityFilters`. */
export interface ActivityFiltersLabels {
  /** The row's name. @default "Activity filters" */
  filters: string;
  /** The type chips' name. @default "Type" */
  type: string;
  /** @default "All" */
  all: string;
  /** @default "Tasks" */
  tasks: string;
  /** @default "Changes" */
  changes: string;
  /** The people facet. @default "Teammate" */
  teammate: string;
  /** The date facet while unset. @default "Any date" */
  anyDate: string;
  /** The date facet's name once a range is chosen ("Date: This week"). @default "Date" */
  date: string;
}

const DEFAULT_LABELS: ActivityFiltersLabels = {
  filters: "Activity filters",
  type: "Type",
  all: "All",
  tasks: "Tasks",
  changes: "Changes",
  teammate: "Teammate",
  anyDate: "Any date",
  date: "Date",
};

/** Props accepted by `ActivityFilters`. */
export interface ActivityFiltersProps {
  /** The workspace's selectable activity types, in its order, with their names as stored. */
  types: readonly { id: string; name: string }[];
  /** What the tab shows (controlled). */
  value: ActivityFiltersValue;
  /** Called with the new filters. */
  onChange: (value: ActivityFiltersValue) => void;
  /** The teammates the Teammate facet offers. @default [] */
  people?: readonly PeoplePickerOption[];
  /**
   * The roll-up switch's words — "Include contacts, leads and deals" on a company, "Include tagged
   * work" on a project. Absent: no switch.
   * @default undefined
   */
  rollupLabel?: string;
  /** Every filter is off (the tab is loading). @default false */
  disabled?: boolean;
  /** The component's words. @default English */
  labels?: Partial<ActivityFiltersLabels>;
  /** Classes for the row. @default undefined */
  className?: string;
}

/**
 * `ActivityFilters` — the Activity tab's filters on a `FilterRow`: the type chips (All, the
 * workspace's types, Tasks, Changes), Teammate, the date and the roll-up switch.
 *
 * @example
 * <ActivityFilters
 *   types={activityTypes}
 *   people={members}
 *   rollupLabel="Include contacts, leads and deals"
 *   value={filters}
 *   onChange={setFilters}
 * />
 */
export function ActivityFilters({
  types,
  value,
  onChange,
  people = [],
  rollupLabel,
  disabled = false,
  labels: labelsProp,
  className,
}: ActivityFiltersProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const rollupId = React.useId();
  const chips = [
    { id: "all", name: labels.all },
    ...types,
    { id: "tasks", name: labels.tasks },
    { id: "changes", name: labels.changes },
  ];
  const chosenPeople = people.filter((person) =>
    value.teammates.includes(person.id),
  );
  const set = (patch: Partial<ActivityFiltersValue>) =>
    onChange({ ...value, ...patch });
  const activeCount =
    (value.type !== "all" ? 1 : 0) +
    (value.teammates.length ? 1 : 0) +
    (value.range ? 1 : 0) +
    (value.rollup ? 1 : 0);
  return (
    <FilterRow
      labels={{ filters: labels.filters }}
      activeCount={activeCount}
      className={className}
      facets={
        <>
          <ToggleGroup
            data-slot="activity-filters-types"
            aria-label={labels.type}
            value={[value.type]}
            onValueChange={(next) => {
              const type = next[0];
              if (type !== undefined) set({ type });
            }}
            deselectable={false}
            disabled={disabled}
            variant="outline"
            size="sm"
            shape="pill"
            spacing={1.5}
            className="shrink-0"
          >
            {chips.map((chip) => (
              <ToggleGroupItem
                key={chip.id}
                value={chip.id}
                data-slot="activity-filters-type"
                className="text-xs font-medium"
              >
                {chip.name}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <PeopleFacet
            label={labels.teammate}
            multiple
            options={people}
            value={chosenPeople}
            onValueChange={(next) =>
              set({ teammates: next.map((person) => person.id) })
            }
            disabled={disabled}
          />
          <DateRangeFilter
            label={value.range ? labels.date : labels.anyDate}
            value={value.range}
            onValueChange={(range) => set({ range })}
            disabled={disabled}
          />
          {rollupLabel ? (
            <label
              htmlFor={rollupId}
              data-slot="activity-filters-rollup"
              className={cn(
                "inline-flex min-h-7 shrink-0 items-center gap-2 ps-1 text-xs font-medium whitespace-nowrap",
                disabled && "text-muted-foreground",
              )}
            >
              <Switch
                id={rollupId}
                size="sm"
                checked={value.rollup}
                disabled={disabled}
                onCheckedChange={(rollup) => set({ rollup })}
              />
              {rollupLabel}
            </label>
          ) : null}
        </>
      }
    />
  );
}
