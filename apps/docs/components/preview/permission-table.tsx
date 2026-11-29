"use client";

import { useState, type ReactNode } from "react";
import { FolderOpen } from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/permission-table` (dogfoods the registry) → auto-scanned.
import {
  PermissionTable,
  PermissionTableSkeleton,
  type PermissionTableOption,
  type PermissionTableProps,
  type PermissionTableRow,
} from "@/components/ui/permission-table";

type Level = "edit" | "comment" | "view" | "none";

const OPTIONS: PermissionTableOption<Level>[] = [
  {
    value: "edit",
    label: "Can edit",
    description: "Change, comment and share.",
  },
  { value: "comment", label: "Can comment", description: "Read and comment." },
  { value: "view", label: "Can view", description: "Read only." },
  { value: "none", label: "No access", description: "Hidden from them." },
];

function doc(
  id: string,
  label: string,
  overrides: Partial<PermissionTableRow<Level>> = {},
): PermissionTableRow<Level> {
  return {
    id: `doc:${id}`,
    label,
    value: "view",
    inherited: true,
    inheritedFrom: "the folder",
    defaultFrom: "the folder",
    ...overrides,
  };
}

const ROWS: PermissionTableRow<Level>[] = [
  {
    id: "all",
    label: "Every document",
    value: "view",
    inherited: true,
    inheritedFrom: "the workspace",
  },
  {
    id: "folder:plans",
    label: "Plans · 3",
    hint: "Roadmaps and briefs",
    value: "comment",
    inherited: false,
    defaultFrom: "Every document",
    rules: [{ key: "plans", value: "comment", editable: true }],
    children: [
      doc("roadmap", "Roadmap", {
        value: "comment",
        rules: [
          {
            key: "roadmap-weekdays",
            value: "edit",
            condition: "Only on weekdays",
            note: "Planning sprint",
            editable: true,
          },
        ],
      }),
      doc("budget", "Budget", { value: "none", locked: { by: "Finance" } }),
      doc("brief", "Launch brief", {
        value: "comment",
        allowedValues: ["comment", "view", "none"],
      }),
    ],
  },
  {
    id: "folder:public",
    label: "Public · 2",
    hint: "Shared outside the team",
    value: "view",
    inherited: true,
    inheritedFrom: "Every document",
    children: [
      doc("pricing", "Pricing page", {
        warning: { value: "edit", text: "Edits go live on the website." },
      }),
      doc("press", "Press kit", {
        overriddenBy: { value: "none", reason: "the folder's owner" },
      }),
    ],
  },
];

function apply(
  rows: PermissionTableRow<Level>[],
  id: string,
  change: { value?: Level; locked?: boolean },
): PermissionTableRow<Level>[] {
  return rows.map((row) => {
    const next: PermissionTableRow<Level> =
      row.id === id
        ? {
            ...row,
            ...(change.value
              ? {
                  value: change.value,
                  inherited: false,
                  mixed: false,
                  rules: row.rules?.length
                    ? row.rules
                    : [
                        {
                          key: `${row.id}-own`,
                          value: change.value,
                          editable: true,
                        },
                      ],
                }
              : {}),
            ...(change.locked !== undefined
              ? { locked: change.locked ? { by: "you" } : undefined }
              : {}),
          }
        : row;
    return next.children
      ? { ...next, children: apply(next.children, id, change) }
      : next;
  });
}

/**
 * "Use the default": the row's own rules go and it follows the level above it again — a target its
 * group's answer, a group or a top-level row "Every document", and "Every document" the workspace's
 * Can view.
 */
function reset(
  rows: PermissionTableRow<Level>[],
  id: string,
  above?: Level,
): PermissionTableRow<Level>[] {
  const top = rows.find((row) => row.id === "all")?.value;
  return rows.map((row) => {
    // The workspace answers Can view for anything nothing else answers.
    const fallback = above ?? (row.id === "all" ? undefined : top) ?? "view";
    const next: PermissionTableRow<Level> =
      row.id === id
        ? {
            ...row,
            rules: undefined,
            value: fallback ?? row.value,
            inherited: true,
            inheritedFrom: row.defaultFrom ?? row.inheritedFrom,
          }
        : row;
    return next.children
      ? { ...next, children: reset(next.children, id, next.value) }
      : next;
  });
}

/** Applies `change` to the rules of one row. */
function mapRules(
  rows: PermissionTableRow<Level>[],
  rowId: string,
  change: (
    rules: NonNullable<PermissionTableRow<Level>["rules"]>,
    row: PermissionTableRow<Level>,
  ) => PermissionTableRow<Level>["rules"],
): PermissionTableRow<Level>[] {
  return rows.map((row) => {
    const next =
      row.id === rowId ? { ...row, rules: change(row.rules ?? [], row) } : row;
    return next.children
      ? { ...next, children: mapRules(next.children, rowId, change) }
      : next;
  });
}

let ruleCount = 0;

/** The rows as state, with every handler the table offers wired to them. */
function useRows(initial: PermissionTableRow<Level>[], admin = false) {
  const [rows, setRows] = useState(initial);
  return {
    rows,
    onChange: (id: string, change: { value?: Level; locked?: boolean }) =>
      setRows((current) => apply(current, id, change)),
    onUseDefault: (id: string) => setRows((current) => reset(current, id)),
    // A fixed example condition stands in for the caller's condition editor.
    onAddRule: (id: string) =>
      setRows((current) =>
        mapRules(current, id, (rules, row) => [
          ...rules,
          {
            key: `added-${++ruleCount}`,
            value: row.value,
            condition: "Only in working hours",
            editable: true,
          },
        ]),
      ),
    onRemoveRule: (id: string, key: string) =>
      setRows((current) =>
        mapRules(current, id, (rules) =>
          rules.filter((rule) => rule.key !== key),
        ),
      ),
    ...(admin
      ? {
          onRuleLockChange: (id: string, key: string, locked: boolean) =>
            setRows((current) =>
              mapRules(current, id, (rules) =>
                rules.map((rule) =>
                  rule.key === key ? { ...rule, locked } : rule,
                ),
              ),
            ),
        }
      : {}),
  };
}

function Column({
  children,
  width = "max-w-2xl",
}: {
  children: ReactNode;
  width?: string;
}) {
  return (
    <Wrapper className="items-stretch justify-start">
      <div className={`flex w-full ${width} flex-col gap-6`}>{children}</div>
    </Wrapper>
  );
}

const lockable = (
  row: PermissionTableRow<Level>,
): PermissionTableRow<Level> => ({
  ...row,
  lockable: !row.locked || row.locked.by === "you",
  ...(row.children ? { children: row.children.map(lockable) } : {}),
});

function Live({ admin = false, width }: { admin?: boolean; width?: string }) {
  const table = useRows(admin ? ROWS.map(lockable) : ROWS, admin);
  return (
    <Column width={width}>
      <PermissionTable
        title="Team drive"
        icon={
          <FolderOpen aria-hidden className="size-4 text-muted-foreground" />
        }
        meta="12 documents"
        note="New documents follow Every document."
        options={OPTIONS}
        {...table}
      />
    </Column>
  );
}

/** One stateful table, for the smaller examples. */
function Example({
  title,
  rows,
  labels,
}: {
  title: string;
  rows: PermissionTableRow<Level>[];
  labels?: PermissionTableProps<Level>["labels"];
}) {
  const table = useRows(rows);
  return (
    <Column>
      <PermissionTable
        title={title}
        options={OPTIONS}
        {...(labels ? { labels } : {})}
        {...table}
      />
    </Column>
  );
}

export function permissionTable(): ReactNode {
  return <Live />;
}

export function permissionTableAdmin(): ReactNode {
  return <Live admin />;
}

export function permissionTableReadOnly(): ReactNode {
  return (
    <Column>
      <PermissionTable
        title="Team drive"
        options={OPTIONS}
        rows={ROWS}
        readOnly
        onChange={() => undefined}
      />
    </Column>
  );
}

export function permissionTableMixed(): ReactNode {
  return (
    <Example
      title="Team drive"
      rows={[{ ...ROWS[0]!, mixed: true }, ...ROWS.slice(1)]}
    />
  );
}

const MANY: PermissionTableRow<Level>[] = [
  {
    id: "folder:archive",
    label: "Archive · 88",
    value: "view",
    inherited: true,
    inheritedFrom: "the workspace",
    children: Array.from({ length: 88 }, (_, index) =>
      doc(`archive-${index}`, `Archived report ${index + 1}`),
    ),
  },
];

export function permissionTableMany(): ReactNode {
  return <Example title="Archive" rows={MANY} />;
}

export function permissionTableLabels(): ReactNode {
  return (
    <Example
      title="Team drive"
      rows={ROWS.slice(0, 2)}
      labels={{
        inheritedFrom: (from) => `Inherited from ${from}`,
        reset: "Inherit again",
        resetDescription: (from) => `Matches ${from}.`,
      }}
    />
  );
}

export function permissionTableStates(): ReactNode {
  return (
    <Column>
      <PermissionTableSkeleton rows={3} />
      <PermissionTable
        title="Empty folder"
        options={OPTIONS}
        rows={[]}
        onChange={() => undefined}
      />
    </Column>
  );
}

export function permissionTableNarrow(): ReactNode {
  return <Live width="max-w-[390px]" />;
}
