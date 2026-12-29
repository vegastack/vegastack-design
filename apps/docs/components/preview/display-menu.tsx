"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  DisplayMenu,
  type DisplayMenuColumn,
} from "@/components/ui/display-menu";
import { GroupByPicker } from "@/components/ui/filter-builder";
import {
  SortMenu,
  sortSummary,
  type SortMenuValue,
} from "@/components/ui/sort-menu";

export function displayMenu(): ReactNode {
  const [height, setHeight] = React.useState("comfortable");
  const [subtasks, setSubtasks] = React.useState(true);
  const [closed, setClosed] = React.useState(false);
  const [archived, setArchived] = React.useState(false);
  const [columns, setColumns] = React.useState<DisplayMenuColumn[]>([
    { id: "name", label: "Name", visible: true, locked: true },
    { id: "assignee", label: "Assignee", visible: true },
    { id: "due", label: "Due", visible: true },
    { id: "priority", label: "Priority", visible: true },
    { id: "created", label: "Created", visible: false },
  ]);
  return (
    <Wrapper>
      <DisplayMenu
        rowHeight={{
          value: height,
          options: [
            { value: "compact", label: "Compact" },
            { value: "comfortable", label: "Comfortable" },
          ],
          onValueChange: setHeight,
        }}
        columns={{
          items: columns,
          onToggle: (id, visible) =>
            setColumns((all) =>
              all.map((c) => (c.id === id ? { ...c, visible } : c)),
            ),
          onReorder: (from, to) =>
            setColumns((all) => {
              const next = [...all];
              const [moved] = next.splice(from, 1);
              next.splice(to, 0, moved!);
              return next;
            }),
          onShowAll: () =>
            setColumns((all) => all.map((c) => ({ ...c, visible: true }))),
          // "New field" closes the menu first, then opens what the app adds a field with.
          onAdd: () => {},
        }}
        toggles={[
          {
            id: "subtasks",
            label: "Show subtasks",
            checked: subtasks,
            onCheckedChange: setSubtasks,
          },
          {
            id: "closed",
            label: "Show closed",
            checked: closed,
            onCheckedChange: setClosed,
          },
          {
            id: "archived",
            label: "Show archived",
            checked: archived,
            onCheckedChange: setArchived,
          },
        ]}
        isDefault={height === "comfortable" && subtasks && !closed && !archived}
        onReset={() => {
          setHeight("comfortable");
          setSubtasks(true);
          setClosed(false);
          setArchived(false);
        }}
      />
    </Wrapper>
  );
}

export function displayMenuTable(): ReactNode {
  const [groups, setGroups] = React.useState<string[]>(["status"]);
  const [height, setHeight] = React.useState("medium");
  return (
    <Wrapper>
      <DisplayMenu
        groupBy={
          <GroupByPicker
            vocabulary={[
              { key: "status", label: "Status" },
              { key: "owner", label: "Owner" },
            ]}
            value={groups}
            onChange={setGroups}
          />
        }
        rowHeight={{
          value: height,
          options: [
            { value: "short", label: "Short" },
            { value: "medium", label: "Medium" },
            { value: "tall", label: "Tall" },
          ],
          onValueChange: setHeight,
        }}
        toggles={[
          {
            id: "empty",
            label: "Show empty groups",
            checked: false,
            onCheckedChange: () => {},
          },
        ]}
        isDefault={groups.length === 1 && height === "medium"}
        onReset={() => {
          setGroups(["status"]);
          setHeight("medium");
        }}
        resetLabel="Reset to saved view"
      />
    </Wrapper>
  );
}

const SORT_FIELDS = [
  { key: "due", label: "Due date", type: "date" as const },
  { key: "priority", label: "Priority", type: "enum" as const },
  { key: "title", label: "Title", type: "text" as const },
];
const SORT_DEFAULT: SortMenuValue = { key: "due", direction: "asc" };

/** `sort`: the order lives in Display at every width, with no Sort tool of its own. */
export function displayMenuSort(): ReactNode {
  const [sort, setSort] = React.useState(SORT_DEFAULT);
  const [subtasks, setSubtasks] = React.useState(true);
  return (
    <Wrapper>
      <DisplayMenu
        sort={{
          content: (
            <SortMenu
              fields={SORT_FIELDS}
              value={sort}
              defaultValue={SORT_DEFAULT}
              onValueChange={setSort}
            />
          ),
          summary: sortSummary(SORT_FIELDS, sort),
          isDefault:
            sort.key === SORT_DEFAULT.key &&
            sort.direction === SORT_DEFAULT.direction,
        }}
        toggles={[
          {
            id: "subtasks",
            label: "Show subtasks",
            checked: subtasks,
            onCheckedChange: setSubtasks,
          },
        ]}
        isDefault={subtasks}
        onReset={() => setSubtasks(true)}
      />
    </Wrapper>
  );
}
