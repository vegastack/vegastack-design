"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  StatusChip,
  StatusPicker,
  type StatusOption,
  type StatusPickerGroup,
} from "@/components/ui/status-chip";
import { stageColor, type StageInput } from "@/lib/stage-color";

const GROUPS: StatusPickerGroup[] = [
  { key: "triage", label: "Triage" },
  { key: "backlog", label: "Backlog" },
  { key: "unstarted", label: "Todo" },
  { key: "started", label: "In progress" },
  { key: "completed", label: "Done" },
  { key: "canceled", label: "Canceled" },
];

const STATUSES: StatusOption[] = [
  { id: "triage", label: "Triage", group: "triage" },
  { id: "backlog", label: "Backlog", group: "backlog" },
  { id: "todo", label: "Todo", group: "unstarted" },
  { id: "doing", label: "In progress", group: "started" },
  {
    id: "review",
    label: "In review",
    group: "started",
    semanticKey: "in_review",
  },
  { id: "done", label: "Done", group: "completed" },
  { id: "canceled", label: "Canceled", group: "canceled" },
  {
    id: "duplicate",
    label: "Duplicate",
    group: "canceled",
    semanticKey: "duplicate",
    disabled: "Needs an existing task",
  },
];

/** A deal pipeline: Proposal configured pink, the open stages by place, Won green, Lost muted. */
const PIPELINE = [
  { id: "lead", name: "Lead" },
  { id: "qualified", name: "Qualified" },
  { id: "proposal", name: "Proposal", hue: "pink" },
  { id: "negotiation", name: "Negotiation" },
  { id: "won", name: "Won", outcome: "won" },
  { id: "lost", name: "Lost", outcome: "lost" },
] satisfies StageInput[];

/** Every deal stage as a status option, each in its one colour (R17) through `stageColor`. */
const DEAL_STAGES: StatusOption[] = PIPELINE.map((stage) => ({
  id: stage.id,
  label: stage.name,
  group: ("outcome" in stage && stage.outcome) || "open",
  hue: stageColor(stage, { stages: PIPELINE }).hue,
}));

const DEAL_GROUPS: StatusPickerGroup[] = [
  { key: "open", label: "Open" },
  { key: "won", label: "Won" },
  { key: "lost", label: "Lost" },
];

/** The deal stage picker: each stage's glyph in the stage's colour, the same as its board lane. */
export function statusChipDeal(): ReactNode {
  const [value, setValue] = React.useState<string | null>("proposal");
  return (
    <Wrapper>
      <StatusPicker
        options={DEAL_STAGES}
        groups={DEAL_GROUPS}
        value={value}
        onValueChange={setValue}
        recordLabel="ABC – Metro Depot"
      />
    </Wrapper>
  );
}

/** The property chip: the status's glyph and name, a grouped, searchable list on click. */
export function statusChipPicker(): ReactNode {
  const [value, setValue] = React.useState<string | null>("doing");
  return (
    <Wrapper>
      <StatusPicker
        options={STATUSES}
        groups={GROUPS}
        value={value}
        onValueChange={setValue}
        recordLabel="Fix the login redirect"
      />
    </Wrapper>
  );
}

/** Every trigger: the outlined chip, a list cell, a board card's field and a row's glyph. */
export function statusChipTriggers(): ReactNode {
  const [value, setValue] = React.useState<string | null>("review");
  return (
    <Wrapper className="flex-col flex-nowrap items-start gap-4">
      <StatusPicker
        variant="outline"
        options={STATUSES}
        groups={GROUPS}
        value={value}
        onValueChange={setValue}
      />
      <div className="w-56">
        <StatusPicker
          trigger="inline"
          options={STATUSES}
          groups={GROUPS}
          value={value}
          onValueChange={setValue}
        />
      </div>
      <StatusPicker
        trigger="inline"
        layout="card"
        size="sm"
        options={STATUSES}
        groups={GROUPS}
        value={value}
        onValueChange={setValue}
      />
      <StatusPicker
        trigger="icon"
        options={STATUSES}
        groups={GROUPS}
        value={value}
        quickValue="done"
        recordLabel="Fix the login redirect"
        onValueChange={setValue}
      />
    </Wrapper>
  );
}

/** Read-only and unset: the same look with nothing to open, and the placeholder. */
export function statusChipStates(): ReactNode {
  const [value, setValue] = React.useState<string | null>(null);
  return (
    <Wrapper className="gap-6">
      <StatusPicker
        readOnly
        options={STATUSES}
        value="done"
        onValueChange={() => {}}
      />
      <StatusPicker
        options={STATUSES}
        groups={GROUPS}
        value={value}
        onValueChange={setValue}
      />
      <StatusPicker
        trigger="icon"
        readOnly
        options={STATUSES}
        value="todo"
        onValueChange={() => {}}
      />
    </Wrapper>
  );
}

/** StatusChip: plain and on its capsule, at both sizes — never a filled pill. */
export function statusChipOnly(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-start gap-3">
      <div className="flex flex-wrap items-center gap-4">
        {STATUSES.slice(0, 7).map((status) => (
          <StatusChip key={status.id} status={status} />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <StatusChip variant="chip" status={STATUSES[3]!} />
        <StatusChip variant="chip" size="sm" status={STATUSES[4]!} />
        <StatusChip variant="chip" size="sm" status={DEAL_STAGES[4]!} />
        <StatusChip variant="chip" size="sm" status={DEAL_STAGES[5]!} />
      </div>
    </Wrapper>
  );
}

/** `variant="meta"`: a status in words, no workflow group (slop 11). */
export function statusChipMeta(): ReactNode {
  return (
    <Wrapper className="flex-col items-start">
      <StatusChip
        variant="meta"
        status={{
          state: "needs",
          word: "Needs you",
          reason: "Approve the Halo quote",
        }}
      />
      <StatusChip
        variant="meta"
        status={{ state: "working", word: "Working" }}
      />
      <StatusChip variant="meta" status={{ word: "In R&D", tone: "purple" }} />
    </Wrapper>
  );
}
