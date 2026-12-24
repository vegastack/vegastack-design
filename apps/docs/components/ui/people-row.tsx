// @vegastack people-row@0.196.0 sha256-jQ5Fl0DPNXbMvvOA/JvLwZ1NvMDkMGsHqPY6zj96jkc=

import * as React from "react";
import { cn } from "@vegastack/design";

import {
  AgentActivity,
  type AgentActivityState,
} from "@/components/ui/agent-activity";
import { Button } from "@/components/ui/button";
import { membersTuck } from "@/components/ui/members-stack";
import {
  personAccessibleName,
  PersonAvatar,
  type Person,
} from "@/components/ui/person-avatar";
import { PersonName } from "@/components/ui/person-hover-card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusGlyph } from "@/components/ui/status-glyph";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/* ---
`PeopleRow` is a task's people on one line, under its title (decision 36: faces): the Assignee, then
the Contributors, each a label and one chip, then whatever the host adds (Due). While an agent among the Contributors works, one loader follows the names; one that needs you keeps its ring, and its name says either. It
wraps, never clips.

With `renderField` a chip is the trigger of the host's picker; without it the row is read-only and
the Assignee's name opens their card. The Assignee is never also a Contributor: the host's data
says so, the row does not filter.
--- */

/** One Contributor: a person, or an agent with what it is doing. */
export interface PeopleRowContributor extends Person {
  /** What the agent is doing, drawn as the loader or the ring; people have none. @default "idle" */
  state?: AgentActivityState;
}

/** The two groups a host can make editable. */
export type PeopleRowField = "assignee" | "contributors";

/** Every string `PeopleRow` writes. */
export interface PeopleRowLabels {
  /** Before the Assignee. @default "Assignee" */
  assignee: string;
  /** The Assignee's chip when there is none. @default "Nobody" */
  nobody: string;
  /** Before the Contributors. @default "Contributors" */
  contributors: string;
  /** The Contributors' chip when there are none and the viewer can add one. @default "Add" */
  add: string;
  /** After the name of an agent at work, in the row's name and tooltip. @default "working" */
  working: string;
  /** After the name of an agent that waits for a person. @default "needs you" */
  needsYou: string;
}

const LABELS: PeopleRowLabels = {
  assignee: "Assignee",
  nobody: "Nobody",
  contributors: "Contributors",
  add: "Add",
  working: "working",
  needsYou: "needs you",
};

/** Props accepted by `PeopleRow`. */
export interface PeopleRowProps extends React.ComponentPropsWithRef<"div"> {
  /** The one person the task is with. @default undefined */
  assignee?: Person | null;
  /** Everyone else on it, in the host's order: people, then agents. @default [] */
  contributors?: readonly PeopleRowContributor[];
  /** How many Contributors show by face and name before "+N". @default 3 */
  max?: number;
  /**
   * Wraps a group's chip in the host's picker: called with the field and the chip as a button, it
   * returns the picker with that button as its trigger. Omit it, or return the chip as given, where
   * the viewer may not edit.
   * @default undefined
   */
  renderField?: (
    field: PeopleRowField,
    trigger: React.ReactElement<Record<string, unknown>>,
  ) => React.ReactNode;
  /** What follows the people on the line: the Due chip. @default undefined */
  children?: React.ReactNode;
  /** Replace any of the strings (`PeopleRowLabels`). @default undefined */
  labels?: Partial<PeopleRowLabels>;
}

/**
 * The chip both groups draw: 32px, a faint fill, the face at its start. `shrink` and the wrap undo
 * `Button`'s own: a chip never runs past the line, and its names take a second line, never a cut.
 */
const CHIP =
  "inline-flex h-auto min-h-8 max-w-full min-w-0 shrink items-center gap-2 rounded-capsule bg-foreground/4 py-1 text-start text-small font-normal whitespace-normal";

/** A person's first name; an agent keeps its whole name ("Quote check"). */
function shortName(person: Person): string {
  return person.kind === "agent"
    ? person.name
    : (person.name.trim().split(/\s+/)[0] ?? person.name);
}

/**
 * `PeopleRow` — a task's Assignee and Contributors on one line, with the host's Due after them.
 *
 * @example
 * <PeopleRow
 *   assignee={priya}
 *   contributors={[manoj, { name: "Sales agent", kind: "agent", state: "working" }]}
 *   renderField={(field, trigger) =>
 *     canEdit ? <PeoplePicker trigger={trigger} … /> : trigger
 *   }
 * >
 *   <DueChip … />
 * </PeopleRow>
 */
export function PeopleRow({
  assignee,
  contributors = [],
  max = 3,
  renderField,
  children,
  labels: labelsProp,
  className,
  ...props
}: PeopleRowProps) {
  const labels = { ...LABELS, ...labelsProp };
  return (
    <div
      data-slot="people-row"
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2",
        className,
      )}
      {...props}
    >
      <Group field="assignee" label={labels.assignee}>
        {renderField ? (
          renderField(
            "assignee",
            <Button
              variant="ghost"
              aria-label={`${labels.assignee}: ${assignee ? personAccessibleName(assignee) : labels.nobody}`}
              className={cn(CHIP, assignee ? "ps-1 pe-3" : "px-3")}
            >
              <AssigneeFace assignee={assignee} nobody={labels.nobody} />
            </Button>,
          )
        ) : assignee ? (
          <span className={cn(CHIP, "ps-1 pe-3")}>
            <PersonAvatar person={assignee} size="sm" aria-hidden />
            <span className="min-w-0 truncate">
              <PersonName person={assignee} />
            </span>
          </span>
        ) : (
          <span className={cn(CHIP, "px-3 text-muted-foreground")}>
            {labels.nobody}
          </span>
        )}
      </Group>
      {contributors.length > 0 || renderField ? (
        <Group field="contributors" label={labels.contributors}>
          <Contributors
            people={contributors}
            max={max}
            labels={labels}
            renderField={renderField}
          />
        </Group>
      ) : null}
      {children}
    </div>
  );
}

/** A label and its chip: on one line while both fit whole, else the chip under its label. */
function Group({
  field,
  label,
  children,
}: {
  field: PeopleRowField;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <span
      data-slot="people-row-group"
      data-field={field}
      className="flex max-w-full min-w-0 flex-wrap items-center gap-x-2 gap-y-1"
    >
      <span className="shrink-0 text-small text-muted-foreground">{label}</span>
      {children}
    </span>
  );
}

/** The Assignee inside an editable chip: the face and the name, or "Nobody". */
function AssigneeFace({
  assignee,
  nobody,
}: {
  assignee?: Person | null;
  nobody: string;
}) {
  if (!assignee) return <span className="text-muted-foreground">{nobody}</span>;
  return (
    <>
      <PersonAvatar person={assignee} size="sm" aria-hidden />
      <span className="min-w-0 truncate">{assignee.name}</span>
    </>
  );
}

const isBusy = (person: PeopleRowContributor) =>
  person.kind === "agent" &&
  (person.state === "working" || person.state === "thinking");

function Contributors({
  people,
  max,
  labels,
  renderField,
}: {
  people: readonly PeopleRowContributor[];
  max: number;
  labels: PeopleRowLabels;
  renderField?: PeopleRowProps["renderField"];
}) {
  const shown = people.slice(0, Math.max(1, max));
  const extra = people.length - shown.length;
  const all = people
    .map((p) => {
      const word = isBusy(p)
        ? labels.working
        : p.kind === "agent" && p.state === "needs-you"
          ? labels.needsYou
          : null;
      return word
        ? `${personAccessibleName(p)} (${word})`
        : personAccessibleName(p);
    })
    .join(", ");
  const face =
    people.length === 0 ? (
      labels.add
    ) : (
      <>
        <span aria-hidden className="inline-flex shrink-0 items-center">
          {shown.map((person, i) => (
            <span
              key={`${person.id ?? person.name}-${i}`}
              className={i > 0 ? membersTuck(20) : "inline-flex shrink-0"}
            >
              {person.kind === "agent" ? (
                <AgentActivity
                  size="mark"
                  faceSize={20}
                  // The loader stands after the names, never between two faces.
                  state={isBusy(person) ? "idle" : (person.state ?? "idle")}
                  agent={person}
                />
              ) : (
                <PersonAvatar person={person} size="xs" />
              )}
            </span>
          ))}
        </span>

        <span className="min-w-0 wrap-break-word">
          {shown.map(shortName).join(", ")}
        </span>
        {extra > 0 ? (
          <span className="shrink-0 text-muted-foreground tabular-nums">
            +{extra}
          </span>
        ) : null}
        {shown.some(isBusy) ? (
          <StatusGlyph state="working" size={14} label={null} />
        ) : null}
      </>
    );
  if (renderField)
    return renderField(
      "contributors",
      <Button
        variant="ghost"
        aria-label={`${labels.contributors}: ${all || labels.add}`}
        className={cn(
          CHIP,
          people.length === 0 ? "px-3 text-muted-foreground" : "ps-1.5 pe-3",
        )}
      >
        {face}
      </Button>,
    );
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <span
            role="img"
            aria-label={all}
            className={cn(CHIP, "ps-1.5 pe-3")}
          />
        }
      >
        {face}
      </TooltipTrigger>
      <TooltipContent>{all}</TooltipContent>
    </Tooltip>
  );
}

/**
 * `PeopleRowSkeleton` — the row while the task loads: two groups at their heights.
 *
 * @example
 * <PeopleRowSkeleton />
 */
export function PeopleRowSkeleton({
  className,
  ...props
}: React.ComponentPropsWithRef<"div">) {
  return (
    <div
      aria-hidden
      data-slot="people-row-skeleton"
      className={cn("flex flex-wrap items-center gap-x-4 gap-y-2", className)}
      {...props}
    >
      {["w-14", "w-20"].map((label) => (
        <span key={label} className="flex h-8 items-center gap-2">
          <Skeleton className={cn("h-3", label)} />
          <Skeleton className="h-8 w-32 rounded-capsule" />
        </span>
      ))}
    </div>
  );
}
