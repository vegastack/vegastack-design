"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  AddFilterMenu,
  FilterValueList,
} from "@/components/ui/add-filter-menu";
import { ListToolbar } from "@/components/ui/list-toolbar";
import { StatusChip, type StatusOption } from "@/components/ui/status-chip";
import {
  DateRangeFilter,
  FilterRow,
  FilterToggleChip,
  ListFacet,
  type DateRangeFilterValue,
  type FilterRowChip,
} from "@/components/ui/filter-row";

type Opt = { id: string; name: string };
const optProps = {
  itemToKey: (o: Opt) => o.id,
  itemToStringLabel: (o: Opt) => o.name,
  isItemEqualToValue: (a: Opt, b: Opt) => a.id === b.id,
};

export function filterRow(): ReactNode {
  const [status, setStatus] = React.useState<Opt[]>([]);
  const [due, setDue] = React.useState<DateRangeFilterValue | null>(null);
  const [discontinued, setDiscontinued] = React.useState(false);
  const [chips, setChips] = React.useState<FilterRowChip[]>(() => [
    {
      id: "category",
      label: "Category",
      value: "Downlights",
      onRemove: () => remove("category"),
    },
    {
      id: "ip",
      label: "IP rating",
      value: "IP65",
      source: "ai",
      onRemove: () => remove("ip"),
    },
    {
      id: "finish",
      label: "Finish",
      value: "Black",
      source: "ai",
      onRemove: () => remove("finish"),
    },
  ]);
  function remove(id: string) {
    setChips((all) => all.filter((chip) => chip.id !== id));
  }
  return (
    <Wrapper className="block p-4">
      <FilterRow
        addFilter={
          <AddFilterMenu fields={[{ key: "specs", label: "Specs" }]} />
        }
        facets={
          <>
            <ListFacet<Opt, true>
              label="Status"
              multiple
              items={[
                { id: "draft", name: "Draft" },
                { id: "ready", name: "Ready" },
              ]}
              value={status}
              onValueChange={setStatus}
              {...optProps}
            />
            <DateRangeFilter
              label="Due"
              presets={[
                "overdue",
                "today",
                "thisWeek",
                "next7",
                "thisMonth",
                "none",
                "custom",
              ]}
              value={due}
              onValueChange={setDue}
            />
            <FilterToggleChip
              label="Include discontinued"
              pressed={discontinued}
              onPressedChange={setDiscontinued}
            />
          </>
        }
        chips={chips}
        // A list whose views are saved by name: Update the open one, or save it to a space.
        saveView={{
          changed: chips.length > 0,
          onSave: () => {},
          update: { name: "Downlights", onUpdate: () => {} },
          onSaveToSpace: () => {},
          onCopyLink: () => {},
          onReset: () => {},
        }}
        onClear={() => {
          setStatus([]);
          setDue(null);
          setDiscontinued(false);
          setChips([]);
        }}
      />
    </Wrapper>
  );
}

const DELIVERY: (Pick<StatusOption, "group" | "hue" | "label"> & {
  id: string;
})[] = [
  { id: "to-order", group: "new", hue: "orange", label: "To order" },
  { id: "ordered", group: "new", hue: "blue", label: "Ordered" },
  { id: "on-the-way", group: "active", hue: "purple", label: "On the way" },
  { id: "delivered", group: "completed", hue: "green", label: "Delivered" },
  { id: "damaged", group: "inactive", hue: "red", label: "Damaged" },
];

const VISIT_TYPES = [
  { value: "survey", label: "Site survey" },
  { value: "handover", label: "Handover" },
  { value: "inspection", label: "Inspection" },
];

/** A chip's editor: beside the chip on a wide screen; on a phone in the toolbar's sheet, headed by
 *  the field, with Clear and ✓. A long value ends in "…" inside its chip, the × always showing. */
export function filterRowChipEditor(): ReactNode {
  const [status, setStatus] = React.useState<string[]>([
    "ordered",
    "on-the-way",
  ]);
  const [op, setOp] = React.useState("is");
  const [visit, setVisit] = React.useState<string[]>(["survey"]);
  const [visitOp, setVisitOp] = React.useState("is");
  const operators = [
    { value: "is", label: "is" },
    { value: "is-not", label: "is not" },
  ];
  const values = (
    <FilterValueList
      value={status}
      onValueChange={setStatus}
      options={DELIVERY.map((x) => ({
        value: x.id,
        label: x.label,
        render: <StatusChip status={x} />,
      }))}
    />
  );
  const visitValues = (
    <FilterValueList
      value={visit}
      onValueChange={setVisit}
      options={VISIT_TYPES}
    />
  );
  const summary = status
    .map((id) => DELIVERY.find((x) => x.id === id)?.label)
    .join(" or ");
  const visitSummary = visit
    .map((id) => VISIT_TYPES.find((x) => x.value === id)?.label)
    .join(" or ");
  const chips: FilterRowChip[] = [
    ...(status.length > 0
      ? [
          {
            id: "status",
            label: "Status",
            operator: operators.find((o) => o.value === op)?.label,
            value: summary,
            editorHead: {
              label: "Status",
              operators,
              operator: op,
              onOperatorChange: setOp,
            },
            editor: values,
            onRemove: () => setStatus([]),
          },
        ]
      : []),
    ...(visit.length > 0
      ? [
          {
            id: "visit",
            label: "Type of visit",
            operator: operators.find((o) => o.value === visitOp)?.label,
            value: visitSummary,
            editorHead: {
              label: "Type of visit",
              operators,
              operator: visitOp,
              onOperatorChange: setVisitOp,
            },
            editor: visitValues,
            onRemove: () => setVisit([]),
          },
        ]
      : []),
  ];
  const clearAll = () => {
    setStatus([]);
    setVisit([]);
  };
  return (
    <Wrapper className="block p-4">
      <ListToolbar
        aria-label="Site deliveries"
        // Filter opens the filter menu: the row shows while it holds something.
        filter={{
          menu: (trigger) => (
            <AddFilterMenu
              trigger={trigger}
              fields={[
                {
                  key: "status",
                  label: "Status",
                  summary: summary || undefined,
                  operators,
                  operator: op,
                  onOperatorChange: setOp,
                  editor: values,
                },
                {
                  key: "visit",
                  label: "Type of visit",
                  summary: visitSummary || undefined,
                  operators,
                  operator: visitOp,
                  onOperatorChange: setVisitOp,
                  editor: visitValues,
                },
              ]}
            />
          ),
        }}
        filterRow={
          <FilterRow
            chips={chips}
            onClear={clearAll}
            saveView={{
              changed: chips.length > 0,
              onSave: () => {},
              onReset: clearAll,
            }}
          />
        }
      />
    </Wrapper>
  );
}
