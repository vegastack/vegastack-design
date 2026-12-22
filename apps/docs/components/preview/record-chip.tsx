"use client";

import { useState, type ReactNode } from "react";
import { Building2, Calendar, Ellipsis, Folder, Lock } from "lucide-react";
import { Wrapper } from "./wrapper";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PriorityIcon } from "@/components/ui/priority-icon";
import {
  PropertyLabel,
  PropertyList,
  PropertyRow,
  PropertyValue,
} from "@/components/ui/property-list";
import { RecordChip } from "@/components/ui/record-chip";
import {
  Peek,
  PeekBody,
  PeekClose,
  PeekHeader,
  PeekOpen,
  PeekActions,
  PeekTitle,
} from "@/components/ui/peek";
import { DateTime, DueLabel } from "@/components/ui/relative-time";
import { WorkflowIcon } from "@/components/ui/workflow-icon";

/** Each status of this demo as its group and semantic key. */
const STATUS_ICON = {
  backlog: { group: "backlog" },
  todo: { group: "unstarted" },
  progress: { group: "started" },
  review: { group: "started", semanticKey: "in_review" },
  done: { group: "completed" },
  canceled: { group: "canceled" },
  duplicate: { group: "canceled", semanticKey: "duplicate" },
  triage: { group: "triage" },
  planned: { group: "planned" },
  paused: { group: "planned", semanticKey: "paused" },
} as const;

const COMPANIES = ["Acme Corp", "Globex", "Initech"];
const PROJECTS = ["Q4 rollout", "Website refresh"];

function RecordChipDemo(): ReactNode {
  const [company, setCompany] = useState<string | undefined>("Acme Corp");
  const [project, setProject] = useState<string | undefined>();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <RecordChip
              icon={<Building2 />}
              value={company}
              placeholder="Add company"
              href={company ? "#company" : undefined}
              linkLabel={`Open ${company ?? "company"}`}
            />
          }
        />
        <DropdownMenuContent>
          {COMPANIES.map((name) => (
            <DropdownMenuItem key={name} onClick={() => setCompany(name)}>
              {name}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {company ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <RecordChip
                icon={<Folder />}
                value={project}
                placeholder="Add project"
                href={project ? "#project" : undefined}
                linkLabel={`Open ${project ?? "project"}`}
              />
            }
          />
          <DropdownMenuContent>
            {PROJECTS.map((name) => (
              <DropdownMenuItem key={name} onClick={() => setProject(name)}>
                {name}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </div>
  );
}

export function recordChip(): ReactNode {
  return (
    <Wrapper>
      <RecordChipDemo />
    </Wrapper>
  );
}

const DAY = 86_400_000;

/** One labelled ghost chip in the states grid. */
function GhostRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <PropertyRow>
      <PropertyLabel>{label}</PropertyLabel>
      <PropertyValue>{children}</PropertyValue>
    </PropertyRow>
  );
}

function RecordChipGhostDemo(): ReactNode {
  const [status, setStatus] = useState<"todo" | "progress" | "done">(
    "progress",
  );
  const labels = { todo: "Todo", progress: "In progress", done: "Done" };
  return (
    <div className="flex w-80 flex-col gap-5">
      <PropertyList variant="inline" aria-label="Ghost chip states">
        <GhostRow label="Status">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <RecordChip
                  variant="ghost"
                  icon={
                    <WorkflowIcon {...STATUS_ICON[status]} size="xs" label="" />
                  }
                  value={labels[status]}
                  aria-label={`Status: ${labels[status]}`}
                />
              }
            />
            <DropdownMenuContent align="start">
              {(["todo", "progress", "done"] as const).map((s) => (
                <DropdownMenuItem key={s} onClick={() => setStatus(s)}>
                  <WorkflowIcon {...STATUS_ICON[s]} size="sm" label="" />
                  {labels[s]}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </GhostRow>
        <GhostRow label="Priority">
          <RecordChip
            variant="ghost"
            icon={<PriorityIcon priority="high" size="xs" label="" />}
            value="High"
            aria-label="Priority: High"
          />
        </GhostRow>
        <GhostRow label="Assignee">
          <RecordChip
            variant="ghost"
            person={{ name: "Asha Rao", hue: "blue" }}
            aria-label="Assignee: Asha Rao"
          />
        </GhostRow>
        <GhostRow label="Reviewer">
          <RecordChip
            variant="ghost"
            person={{ name: "Priya Nair", hue: "pink", badge: "Inactive" }}
            aria-label="Reviewer: Priya Nair"
          />
        </GhostRow>
        <GhostRow label="Owner">
          <RecordChip
            variant="ghost"
            placeholder="Unassigned"
            aria-label="Set owner"
          />
        </GhostRow>
        <GhostRow label="Due">
          <RecordChip
            variant="ghost"
            value={
              <DueLabel
                date={Date.now() - 4 * DAY}
                title={false}
                focusable={false}
              />
            }
            aria-label="Change due date"
          />
        </GhostRow>
        <GhostRow label="Follow-up">
          <RecordChip
            variant="ghost"
            placeholder="Set due date"
            aria-label="Set follow-up date"
          />
        </GhostRow>
        <GhostRow label="Open">
          <RecordChip
            variant="ghost"
            value="Hover, focus or open"
            aria-expanded
            aria-label="Open state"
          />
        </GhostRow>
        <GhostRow label="Disabled">
          <RecordChip
            variant="ghost"
            value="Locked"
            disabled
            aria-label="Disabled: Locked"
          />
        </GhostRow>
        <GhostRow label="Created">
          <DateTime date={Date.now() - 2 * DAY} variant="datetime" />
        </GhostRow>
      </PropertyList>
    </div>
  );
}

export function recordChipGhost(): ReactNode {
  return (
    <Wrapper>
      <RecordChipGhostDemo />
    </Wrapper>
  );
}

export function recordChipStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-start gap-4">
      {/* A form's row of chips: each holds its default, More is empty. */}
      <div className="flex flex-wrap items-center gap-1.5">
        <RecordChip icon={<Lock />} value="My space" />
        <RecordChip person={{ name: "Asha Rao", hue: "blue" }} />
        <RecordChip icon={<Calendar />} value="Fri 11 Dec" aria-expanded />
        <RecordChip
          icon={<PriorityIcon priority="high" size="xs" label="" />}
          value="High"
        />
        <RecordChip icon={<Ellipsis />} placeholder="More" />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <RecordChip placeholder="Add company" icon={<Building2 />} />
        <RecordChip
          placeholder={null}
          icon={<Folder />}
          aria-label="Add project"
        />
        <RecordChip
          icon={<Building2 />}
          value="Acme Corp"
          href="#company"
          linkLabel="Open Acme Corp"
        />
        <RecordChip
          icon={<Folder />}
          value="Q4 rollout"
          aria-expanded
          href="#project"
          linkLabel="Open Q4 rollout"
        />
        <RecordChip icon={<Folder />} value="Archived" disabled />
      </div>
    </Wrapper>
  );
}

/** `onOpen`: a click on ↗ opens the record in the peek; a ⌘- or Ctrl-click opens its page. */
function RecordChipPeekDemo(): ReactNode {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <RecordChip
        icon={<Folder />}
        value="Q4 rollout"
        href="#project-q4-rollout"
        linkLabel="Open Q4 rollout"
        onOpen={setOpen}
      />
      <RecordChip icon={<Folder />} restricted href="#private" />
      <RecordChip icon={<Folder />} loading />
      <Peek
        open={open !== null}
        onOpenChange={(next) => !next && setOpen(null)}
        label="Project"
      >
        <PeekHeader>
          <PeekActions>
            {open ? <PeekOpen href={open} /> : null}
            <PeekClose />
          </PeekActions>
        </PeekHeader>
        <PeekBody>
          <PeekTitle>Q4 rollout</PeekTitle>
          <p className="text-sm text-muted-foreground">
            The project in the peek: its fields, its tasks and its latest
            comments. ⤢ opens the full page.
          </p>
        </PeekBody>
      </Peek>
    </div>
  );
}

export function recordChipPeek(): ReactNode {
  return (
    <Wrapper>
      <RecordChipPeekDemo />
    </Wrapper>
  );
}
