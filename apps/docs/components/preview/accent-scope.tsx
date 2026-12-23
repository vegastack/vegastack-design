"use client";

import * as React from "react";
import { ACCENTS, type AccentId } from "@vegastack/design-tokens/accents";
import { Inbox, ListTodo } from "lucide-react";
import { cn, proseClassName } from "@vegastack/design";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/accent-scope` (dogfoods the registry) → auto-scanned.
import {
  AccentPicker,
  AccentPickerSkeleton,
} from "@/components/ui/accent-picker";
import { AgentFace } from "@/components/ui/agent-face";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NavTree, NavTreeItem, NavTreeSection } from "@/components/ui/nav-tree";
import { NotificationDot } from "@/components/ui/notification-dot";
import { SettingsCard, SettingsRow } from "@/components/ui/settings-row";
import { Switch } from "@/components/ui/switch";
import { TextSpinner } from "@/components/ui/text-spinner";
import { WorkflowIcon } from "@/components/ui/workflow-icon";

const APPEARANCE = "block bg-background";

/** Settings › Appearance: a person's own colour, the workspace's as the first dot. */
export function accentScope(): React.ReactNode {
  return <PickerExample />;
}

function PickerExample() {
  const [value, setValue] = React.useState<AccentId | null>("violet");
  return (
    <Wrapper className={APPEARANCE}>
      <div className="mx-auto w-full max-w-2xl">
        <SettingsCard>
          <SettingsRow
            label="Colour"
            description="Selection, links and the unread dot."
          >
            <AccentPicker
              workspaceAccent="teal"
              value={value}
              onValueChange={setValue}
            />
          </SettingsRow>
          <SettingsRow label="Emoji style" meta="System" href="#emoji" />
        </SettingsCard>
      </div>
    </Wrapper>
  );
}

export function accentScopeColours(): React.ReactNode {
  return <ColoursExample />;
}

function ColoursExample() {
  const [value, setValue] = React.useState<AccentId>("black");
  return (
    <Wrapper className={APPEARANCE}>
      <div className="mx-auto w-full max-w-2xl">
        <SettingsCard>
          <SettingsRow
            label="Workspace colour"
            description="For everyone who hasn't picked their own."
          >
            <AccentPicker
              aria-label="Workspace colour"
              value={value}
              onValueChange={(next) => next && setValue(next)}
            />
          </SettingsRow>
        </SettingsCard>
      </div>
    </Wrapper>
  );
}

/** While the choice loads: the colours are there, only which one is chosen isn't. */
export function accentScopeLoading(): React.ReactNode {
  return (
    <Wrapper className={APPEARANCE}>
      <div className="mx-auto w-full max-w-2xl">
        <SettingsCard>
          <SettingsRow
            label="Colour"
            description="Selection, links and the unread dot."
          >
            <AccentPickerSkeleton follow />
          </SettingsRow>
        </SettingsCard>
      </div>
    </Wrapper>
  );
}

const ROW = "flex min-w-0 items-center gap-2";

/** What one colour changes (buttons, checks, the selected row, links) and, last, what it never does. */
function RolesExample({ accent }: { accent: AccentId }) {
  return (
    <div
      data-accent={accent}
      aria-hidden="true"
      inert
      className="grid gap-x-8 gap-y-4 rounded-card border bg-background p-4 text-sm select-none @min-[34rem]/accent-row:grid-cols-3"
    >
      <div className="flex min-w-0 flex-col gap-3">
        <div className={ROW}>
          <Checkbox checked readOnly />
          Pick two rug options
        </div>
        <div className={ROW}>
          <Switch checked readOnly />
          Notify the group
        </div>
        <Button size="sm" className="self-start">
          New task
        </Button>
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        <NavTree aria-label="My tasks">
          <NavTreeSection>
            <NavTreeItem icon={<ListTodo />} label="My tasks" active />
            <NavTreeItem
              icon={<Inbox />}
              label={
                <span className={ROW}>
                  Inbox
                  <NotificationDot />
                </span>
              }
            />
          </NavTreeSection>
        </NavTree>
        <span className={cn(proseClassName, "px-2")}>
          Priya shared the <a href="#accent">lighting plan</a>
        </span>
      </div>
      <div className="flex min-w-0 flex-col items-start gap-3">
        <span className="text-destructive-text">Overdue</span>
        <span className="flex items-center gap-1.5">
          <WorkflowIcon group="completed" label="" />
          Done
        </span>
        <Button size="sm" variant="destructive">
          Delete
        </Button>
      </div>
    </div>
  );
}

/**
 * Agent presence (COL-32) in one accent: the focused composer's glow, a working line in Geist Pixel
 * with the bolt, and an agent's presence dot — the one warm note, drawn in that accent.
 */
function PresenceExample({ accent }: { accent: AccentId }) {
  return (
    <div
      data-accent={accent}
      aria-hidden="true"
      inert
      className="grid gap-3 text-sm @min-[34rem]/accent-row:grid-cols-2"
    >
      <div className="flex h-12 min-w-0 items-center rounded-overlay border border-input-focus bg-raised px-3.5 text-muted-foreground glow-presence surface-grain">
        Ask William anything…
      </div>
      <div className="flex min-w-0 items-center gap-3 px-1">
        <AgentFace
          name="William"
          state="working"
          size={32}
          ring="var(--card)"
          label=""
        />
        <span className="flex min-w-0 items-center gap-2">
          <TextSpinner label="" className="text-presence" />
          <span className="min-w-0 truncate font-pixel text-muted-foreground">
            Searching the web
          </span>
        </span>
      </div>
    </div>
  );
}

export function accentScopeRoles(): React.ReactNode {
  return (
    // `flex-nowrap`: a wrapping column measured its sections at the samples' narrow container-query
    // layout and left ~1,200px of blank space under each one.
    <Wrapper className="flex-col flex-nowrap items-stretch gap-8">
      {ACCENTS.map(({ id, label }) => (
        <section
          key={id}
          aria-label={label}
          className="@container/accent-row flex flex-col gap-3"
        >
          <span className="text-sm font-medium">{label}</span>
          <RolesExample accent={id} />
          <PresenceExample accent={id} />
        </section>
      ))}
    </Wrapper>
  );
}
