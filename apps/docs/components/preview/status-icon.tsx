"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
// Copied INTO apps/docs via `shadcn add @vegastack/status-icon` (dogfoods the registry) → auto-scanned.
import {
  StatusIcon,
  type StatusGroup,
  type StatusSemanticKey,
} from "@/components/ui/status-icon";
import type { ChipHue } from "@/components/ui/chip";

export function statusIcon(): ReactNode {
  return (
    <Wrapper>
      <StatusIcon group="started" />
    </Wrapper>
  );
}

/** Every group, in each record kind's order, then the three semantic keys. */
const GROUPS: StatusGroup[] = [
  "triage",
  "backlog",
  "unstarted",
  "planned",
  "started",
  "completed",
  "canceled",
  "open",
  "won",
  "lost",
  "new",
  "working",
  "qualified",
  "disqualified",
  "active",
  "inactive",
];
const KEYS: {
  group: StatusGroup;
  semanticKey: StatusSemanticKey;
  label: string;
}[] = [
  { group: "started", semanticKey: "in_review", label: "In review" },
  { group: "canceled", semanticKey: "duplicate", label: "Duplicate" },
  { group: "planned", semanticKey: "paused", label: "Paused" },
];

/** A group's name as people read it ("triage" → "Triage"); every group is one word. */
const groupName = (group: StatusGroup) =>
  group.charAt(0).toUpperCase() + group.slice(1);

export function statusIconStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-start gap-3">
      <div className="flex flex-wrap gap-3">
        {GROUPS.map((group) => (
          <span key={group} className="flex items-center gap-2 text-sm">
            <StatusIcon group={group} size="sm" label="" />
            {groupName(group)}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        {KEYS.map(({ label, ...k }) => (
          <span key={k.semanticKey} className="flex items-center gap-2 text-sm">
            <StatusIcon {...k} size="sm" label="" />
            {label}
          </span>
        ))}
      </div>
    </Wrapper>
  );
}

const HUES: ChipHue[] = [
  "neutral",
  "blue",
  "cyan",
  "green",
  "lime",
  "yellow",
  "orange",
  "red",
  "pink",
  "magenta",
  "purple",
  "gray",
];

/** A status in its workspace colour: the glyph takes the hue's tag ink. */
export function statusIconHues(): ReactNode {
  return (
    <Wrapper className="flex-col items-start gap-3">
      {(["started", "completed", "canceled"] as const).map((group) => (
        <div key={group} className="flex flex-wrap gap-3">
          {HUES.map((hue) => (
            <StatusIcon
              key={hue}
              group={group}
              hue={hue}
              size="sm"
              label={`${group}, ${hue}`}
            />
          ))}
        </div>
      ))}
    </Wrapper>
  );
}

export function statusIconAnimated(): ReactNode {
  return (
    <Wrapper>
      <StatusIcon group="started" />
      <StatusIcon group="started" animated />
    </Wrapper>
  );
}

export function statusIconSizes(): ReactNode {
  return (
    <Wrapper>
      <StatusIcon group="completed" size="xs" />
      <StatusIcon group="completed" size="sm" />
      <StatusIcon group="completed" size="md" />
      <StatusIcon group="completed" size="lg" />
    </Wrapper>
  );
}

export function statusIconWithLabel(): ReactNode {
  return (
    <Wrapper className="flex-col items-start gap-3">
      {STATUSES.map((s) => (
        <span key={s.value} className="flex items-center gap-2 text-sm">
          <StatusIcon {...s.icon} size="sm" label="" />
          {s.label}
        </span>
      ))}
    </Wrapper>
  );
}

export function statusIconStatusSizeMatrix(): ReactNode {
  const sizes = ["xs", "sm", "md", "lg"] as const;
  return (
    <Wrapper>
      <div className="grid grid-cols-4 place-items-center gap-6">
        {STATUSES.map((s) =>
          sizes.map((size) => (
            <StatusIcon key={`${s.value}-${size}`} {...s.icon} size={size} />
          )),
        )}
      </div>
    </Wrapper>
  );
}

type Status =
  | "backlog"
  | "todo"
  | "progress"
  | "review"
  | "done"
  | "canceled"
  | "duplicate"
  | "triage";

/** A task list's statuses: each a name, its group and semantic key, and a menu shortcut. */
const STATUSES: {
  value: Status;
  label: string;
  key: string;
  icon: { group: StatusGroup; semanticKey?: StatusSemanticKey };
}[] = [
  { value: "backlog", label: "Backlog", key: "1", icon: { group: "backlog" } },
  { value: "todo", label: "Todo", key: "2", icon: { group: "unstarted" } },
  {
    value: "progress",
    label: "In progress",
    key: "3",
    icon: { group: "started" },
  },
  {
    value: "review",
    label: "In review",
    key: "4",
    icon: { group: "started", semanticKey: "in_review" },
  },
  { value: "done", label: "Done", key: "5", icon: { group: "completed" } },
  {
    value: "canceled",
    label: "Canceled",
    key: "6",
    icon: { group: "canceled" },
  },
  {
    value: "duplicate",
    label: "Duplicate",
    key: "7",
    icon: { group: "canceled", semanticKey: "duplicate" },
  },
  { value: "triage", label: "Triage", key: "0", icon: { group: "triage" } },
];

/**
 * Recipe: Status menu — DropdownMenu + StatusIcon + DropdownMenuShortcut. Keys 1–7 and 0 pick a
 * status while the menu is open; ⌥/Alt-click on the circle marks it Done without opening the menu.
 */
export function statusIconMenu(): ReactNode {
  return <StatusMenuDemo />;
}

function StatusMenuDemo() {
  const [status, setStatus] = React.useState<Status>("todo");
  const [open, setOpen] = React.useState(false);
  const current = STATUSES.find((s) => s.value === status)!;
  return (
    <Wrapper>
      <DropdownMenu open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Status: ${current.label}. Alt-click to mark done`}
              onClick={(e) => {
                if (!e.altKey) return;
                e.preventBaseUIHandler();
                setStatus("done");
              }}
            />
          }
        >
          <StatusIcon {...current.icon} size="sm" label="" />
        </DropdownMenuTrigger>
        <DropdownMenuContent
          className="w-44"
          onKeyDown={(e) => {
            const hit = STATUSES.find((s) => s.key === e.key);
            if (!hit) return;
            e.preventDefault();
            setStatus(hit.value);
            setOpen(false);
          }}
        >
          {STATUSES.map((s) => (
            <DropdownMenuItem key={s.value} onClick={() => setStatus(s.value)}>
              <StatusIcon {...s.icon} size="sm" label="" />
              {s.label}
              <DropdownMenuShortcut>{s.key}</DropdownMenuShortcut>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </Wrapper>
  );
}

/** Recipe: StatusIcon as the leading icon of Select options. */
export function statusIconSelect(): ReactNode {
  return (
    <Wrapper>
      <Select items={STATUSES} defaultValue="progress">
        <SelectTrigger className="w-44" aria-label="Status">
          {/* The chosen value carries its icon, as every option does. */}
          <SelectValue className="items-center gap-2">
            {(value: Status) => {
              const s = STATUSES.find((x) => x.value === value);
              return s ? (
                <>
                  <StatusIcon {...s.icon} size="sm" label="" />
                  {s.label}
                </>
              ) : null;
            }}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {STATUSES.map((s) => (
            <SelectItem key={s.value} value={s.value}>
              <StatusIcon {...s.icon} size="sm" label="" />
              {s.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Wrapper>
  );
}

/** Recipe: StatusIcon as the leading icon of Combobox options. */
export function statusIconCombobox(): ReactNode {
  return (
    <Wrapper className="items-stretch">
      <div className="mx-auto w-full max-w-xs">
        <Combobox
          items={STATUSES}
          itemToStringLabel={(s: (typeof STATUSES)[number]) => s.label}
        >
          <ComboboxInput placeholder="Set status" aria-label="Status" />
          <ComboboxContent>
            <ComboboxEmpty>No status found.</ComboboxEmpty>
            <ComboboxList>
              {(s: (typeof STATUSES)[number]) => (
                <ComboboxItem key={s.value} value={s}>
                  <StatusIcon {...s.icon} size="sm" label="" />
                  {s.label}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </div>
    </Wrapper>
  );
}

/** A Started group of three statuses, then the same group with a fourth: each fills by its place. */
export function statusIconOrder(): ReactNode {
  const three = ["Scoping", "In progress", "In review"];
  const four = ["Scoping", "In progress", "Testing", "In review"];
  const row = (names: string[]) => (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
      {names.map((name, index) => (
        <span key={name} className="inline-flex items-center gap-1.5 text-sm">
          <StatusIcon
            group="started"
            index={index}
            count={names.length}
            size="sm"
            label=""
          />
          {name}
        </span>
      ))}
    </div>
  );
  return (
    <Wrapper className="flex-col items-start gap-4">
      {row(three)}
      {row(four)}
    </Wrapper>
  );
}
