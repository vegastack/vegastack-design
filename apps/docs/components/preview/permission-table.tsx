"use client";

import { useState, type ReactNode } from "react";
import { FolderOpen } from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/permission-table` (dogfoods the registry) → auto-scanned.
import {
  PermissionTable,
  PermissionTableSkeleton,
  type PermissionTableOption,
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

const ORIGINAL = new Map<string, Level>();
(function index(rows: PermissionTableRow<Level>[]) {
  for (const row of rows) {
    ORIGINAL.set(row.id, row.value);
    if (row.children) index(row.children);
  }
})(ROWS);

/** "Use the default": the row's own rules go and it follows its default again. */
function reset(
  rows: PermissionTableRow<Level>[],
  id: string,
): PermissionTableRow<Level>[] {
  return rows.map((row) => {
    const next: PermissionTableRow<Level> =
      row.id === id
        ? {
            ...row,
            rules: undefined,
            value: ORIGINAL.get(row.id) ?? row.value,
            inherited: true,
            inheritedFrom: row.defaultFrom ?? row.inheritedFrom,
          }
        : row;
    return next.children
      ? { ...next, children: reset(next.children, id) }
      : next;
  });
}

/** Changes one rule of one row: `null` removes it. */
function editRule(
  rows: PermissionTableRow<Level>[],
  rowId: string,
  ruleKey: string,
  change: { locked: boolean } | null,
): PermissionTableRow<Level>[] {
  return rows.map((row) => {
    const next: PermissionTableRow<Level> =
      row.id === rowId
        ? {
            ...row,
            rules: (row.rules ?? []).flatMap((rule) =>
              rule.key !== ruleKey
                ? [rule]
                : change
                  ? [{ ...rule, ...change }]
                  : [],
            ),
          }
        : row;
    return next.children
      ? { ...next, children: editRule(next.children, rowId, ruleKey, change) }
      : next;
  });
}

/** "Add a condition": a fixed example condition stands in for the caller's editor. */
function addRule(
  rows: PermissionTableRow<Level>[],
  rowId: string,
): PermissionTableRow<Level>[] {
  return rows.map((row) => {
    const next: PermissionTableRow<Level> =
      row.id === rowId
        ? {
            ...row,
            rules: [
              ...(row.rules ?? []),
              {
                key: `${row.id}-${(row.rules?.length ?? 0) + 1}`,
                value: row.value,
                condition: "Only in working hours",
                editable: true,
              },
            ],
          }
        : row;
    return next.children
      ? { ...next, children: addRule(next.children, rowId) }
      : next;
  });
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

function Live({ admin = false, width }: { admin?: boolean; width?: string }) {
  const [rows, setRows] = useState<PermissionTableRow<Level>[]>(() =>
    admin
      ? ROWS.map(function lockable(row): PermissionTableRow<Level> {
          return {
            ...row,
            lockable: !row.locked || row.locked.by === "you",
            children: row.children?.map(lockable),
          };
        })
      : ROWS,
  );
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
        rows={rows}
        onChange={(id, change) =>
          setRows((current) => apply(current, id, change))
        }
        onUseDefault={(id) => setRows((current) => reset(current, id))}
        onAddRule={(id) => setRows((current) => addRule(current, id))}
        onRemoveRule={(id, key) =>
          setRows((current) => editRule(current, id, key, null))
        }
        onRuleLockChange={
          admin
            ? (id, key, locked) =>
                setRows((current) => editRule(current, id, key, { locked }))
            : undefined
        }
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
    <Column>
      <PermissionTable
        title="Team drive"
        options={OPTIONS}
        rows={[{ ...ROWS[0]!, mixed: true }, ...ROWS.slice(1)]}
        onChange={() => undefined}
      />
    </Column>
  );
}

export function permissionTableMany(): ReactNode {
  const many: PermissionTableRow<Level>[] = [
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
  return (
    <Column>
      <PermissionTable
        title="Archive"
        options={OPTIONS}
        rows={many}
        onChange={() => undefined}
      />
    </Column>
  );
}

export function permissionTableLabels(): ReactNode {
  return (
    <Column>
      <PermissionTable
        title="Team drive"
        options={OPTIONS}
        rows={ROWS.slice(0, 2)}
        labels={{
          inheritedFrom: (from) => `Inherited from ${from}`,
          reset: "Inherit again",
          resetDescription: (from) => `Matches ${from}.`,
        }}
        onChange={() => undefined}
        onUseDefault={() => undefined}
      />
    </Column>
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
