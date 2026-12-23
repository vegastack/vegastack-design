"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import type { OptionListOption } from "@/components/ui/option-list-editor";
import {
  StatusDeleteDialog,
  StatusGroupEditor,
  type StatusGroupEditorBinding,
  type StatusGroupEditorGroup,
} from "@/components/ui/status-group-editor";
import type { StatusGroup } from "@/components/ui/workflow-icon";

const KEY_LABELS = {
  in_review: "In review",
  duplicate: "Duplicate",
  paused: "Paused",
  won: "Won",
  other: "Other",
};

const TASK_GROUPS: StatusGroupEditorGroup[] = [
  {
    key: "triage",
    label: "Triage",
    caption: "Exactly one status",
    single: true,
    statuses: [
      { id: "triage", label: "Triage", locked: true, usage: "3 tasks" },
    ],
  },
  {
    key: "backlog",
    label: "Backlog",
    statuses: [
      { id: "backlog", label: "Backlog", locked: true, usage: "41 tasks" },
    ],
  },
  {
    key: "unstarted",
    label: "Unstarted",
    statuses: [{ id: "todo", label: "Todo", locked: true, usage: "18 tasks" }],
  },
  {
    key: "started",
    label: "Started",
    statuses: [
      { id: "progress", label: "In progress", locked: true, usage: "9 tasks" },
      {
        id: "review",
        label: "In review",
        semanticKey: "in_review",
        locked: true,
        usage: "4 tasks",
      },
      {
        id: "waiting",
        label: "Waiting on client",
        hue: "orange",
        usage: "2 tasks",
      },
    ],
  },
  {
    key: "completed",
    label: "Completed",
    caption: "Closes the task",
    statuses: [{ id: "done", label: "Done", locked: true, usage: "212 tasks" }],
  },
  {
    key: "canceled",
    label: "Canceled",
    caption: "Closes the task",
    statuses: [
      { id: "canceled", label: "Canceled", locked: true, usage: "17 tasks" },
      {
        id: "duplicate",
        label: "Duplicate",
        semanticKey: "duplicate",
        locked: true,
        usage: "5 tasks",
      },
    ],
  },
];

const BINDING_KEYS = [
  ["create", "On create", "todo"],
  ["start", "On start", "progress"],
  ["review", "On review", "review"],
  ["complete", "On complete", "done"],
  ["cancel", "On cancel", "canceled"],
] as const;

function useGroups(initial: StatusGroupEditorGroup[]) {
  const [groups, setGroups] = React.useState(initial);
  const setStatuses = (key: StatusGroup, statuses: OptionListOption[]) =>
    setGroups((prev) =>
      prev.map((g) => (g.key === key ? { ...g, statuses } : g)),
    );
  return { groups, setGroups, setStatuses };
}

function Demo({ hues = false, initial = TASK_GROUPS, withBindings = true }) {
  const { groups, setGroups, setStatuses } = useGroups(initial);
  const all = groups.flatMap((g) => g.statuses);
  const [bound, setBound] = React.useState<Record<string, string>>(
    Object.fromEntries(BINDING_KEYS.map(([key, , id]) => [key, id])),
  );
  const [deleting, setDeleting] = React.useState<string | null>(null);
  const deletingGroup = groups.find((g) =>
    g.statuses.some((s) => s.id === deleting),
  );
  const deletingStatus = all.find((s) => s.id === deleting);
  const bindings: StatusGroupEditorBinding[] = BINDING_KEYS.map(
    ([key, label]) => ({
      key,
      label,
      value: bound[key] ?? null,
      options: all.map((s) => ({ id: s.id, label: s.label })),
    }),
  );
  return (
    <Wrapper className="block bg-background">
      <div className="mx-auto w-full max-w-180">
        <StatusGroupEditor
          groups={groups}
          bindings={withBindings ? bindings : undefined}
          hues={hues}
          labels={hues ? { add: "Add stage" } : undefined}
          semanticKeyLabels={KEY_LABELS}
          onAdd={(key) =>
            setGroups((prev) =>
              prev.map((g) =>
                g.key === key
                  ? {
                      ...g,
                      statuses: [
                        ...g.statuses,
                        { id: crypto.randomUUID(), label: "" },
                      ],
                    }
                  : g,
              ),
            )
          }
          onChange={setStatuses}
          onCommit={() => {}}
          onStatusDelete={setDeleting}
          onBindingChange={(key, id) =>
            setBound((prev) => ({ ...prev, [key]: id }))
          }
        />
      </div>
      {deletingStatus && deletingGroup ? (
        <StatusDeleteDialog
          open={deleting !== null}
          onOpenChange={(open) => {
            if (!open) setDeleting(null);
          }}
          status={{ label: deletingStatus.label, group: deletingGroup.key }}
          count={Number.parseInt(String(deletingStatus.usage ?? 0), 10)}
          targets={deletingGroup.statuses
            .filter((s) => s.id !== deleting)
            .map((s) => ({ id: s.id, label: s.label, hue: s.hue }))}
          rebind={BINDING_KEYS.filter(([key]) => bound[key] === deleting).map(
            ([key, label]) => ({
              key,
              label,
              options: all
                .filter((s) => s.id !== deleting)
                .map((s) => ({ id: s.id, label: s.label })),
            }),
          )}
          onDelete={({ rebind }) => {
            setBound((prev) => ({ ...prev, ...rebind }));
            setStatuses(
              deletingGroup.key,
              deletingGroup.statuses.filter((s) => s.id !== deleting),
            );
            setDeleting(null);
          }}
        />
      ) : null}
    </Wrapper>
  );
}

/** A task list's statuses in their groups, with the defaults under them. */
export function statusGroupEditor(): ReactNode {
  return <Demo />;
}

const DEAL_GROUPS: StatusGroupEditorGroup[] = [
  {
    key: "open",
    label: "Open",
    statuses: [
      { id: "enquiry", label: "Enquiry", hue: "gray", usage: "14 deals" },
      { id: "qualified", label: "Qualified", hue: "blue", usage: "9 deals" },
      { id: "proposal", label: "Proposal", hue: "purple", usage: "6 deals" },
      {
        id: "negotiation",
        label: "Negotiation",
        hue: "orange",
        usage: "3 deals",
      },
    ],
  },
  {
    key: "won",
    label: "Won",
    statuses: [
      {
        id: "won",
        label: "Won",
        hue: "green",
        semanticKey: "won",
        locked: true,
        note: "Offers Open project",
        usage: "28 deals",
      },
    ],
  },
  {
    key: "lost",
    label: "Lost",
    statuses: [
      {
        id: "lost",
        label: "Lost",
        hue: "red",
        locked: true,
        usage: "11 deals",
      },
      {
        id: "no-decision",
        label: "No decision",
        hue: "gray",
        usage: "4 deals",
      },
    ],
  },
];

/** Deal stages: each colour button is the stage's dot and a chevron. */
export function statusGroupEditorStages(): ReactNode {
  return <Demo hues initial={DEAL_GROUPS} withBindings={false} />;
}

/** Loading, then read only. */
export function statusGroupEditorStates(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
        <StatusGroupEditor
          groups={[]}
          loading
          onAdd={() => {}}
          onChange={() => {}}
          onCommit={() => {}}
          onStatusDelete={() => {}}
        />
        <StatusGroupEditor
          groups={TASK_GROUPS.slice(3, 5)}
          disabled
          semanticKeyLabels={KEY_LABELS}
          onAdd={() => {}}
          onChange={() => {}}
          onCommit={() => {}}
          onStatusDelete={() => {}}
        />
      </div>
    </Wrapper>
  );
}
