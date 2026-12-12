"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { UserCheck, UserMinus } from "lucide-react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { PermissionMenu } from "@/components/ui/permission-menu";
import {
  PEOPLE_AND_AGENTS_GROUPS,
  PeoplePicker,
  PeoplePickerContent,
  type PeoplePickerOption,
  type PeoplePickerSearch,
} from "@/components/ui/people-picker";

const SALES = { id: "g1", name: "Sales" };
const DESIGN = { id: "g2", name: "Design" };
const FIELD = { id: "g3", name: "Field engineers" };

const DIRECTORY: PeoplePickerOption[] = [
  {
    id: "u1",
    name: "Asha Rao",
    email: "asha@acme.com",
    hue: "blue",
    groups: [SALES, DESIGN],
  },
  {
    id: "u2",
    name: "Dev Menon",
    email: "dev@acme.com",
    hue: "green",
    image: "/preview/avatar-2.svg",
    groups: [FIELD],
  },
  {
    id: "u3",
    name: "Lena Ortiz",
    email: "lena@acme.com",
    hue: "purple",
    groups: [DESIGN],
  },
  {
    id: "u5",
    name: "Asha Rao",
    email: "asha.rao@acme.com",
    hue: "orange",
    groups: [FIELD],
  },
  {
    id: "u4",
    name: "Ravi Kumar",
    email: "ravi@acme.com",
    hue: "red",
    status: "inactive",
  },
  { id: "t1", name: "Sales", kind: "team", memberCount: 8, hue: "green" },
  {
    id: "t2",
    name: "Field engineers",
    kind: "team",
    memberCount: 6,
    hue: "cyan",
  },
];

const PEOPLE = DIRECTORY.filter((o) => o.kind !== "team");

/** A stand-in for the app's directory search: a short delay, then a case-insensitive match. */
function searchIn(list: PeoplePickerOption[]): PeoplePickerSearch {
  return (query, { signal }) =>
    new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        const q = query.trim().toLowerCase();
        resolve({
          items: list.filter(
            (o) =>
              o.name.toLowerCase().includes(q) ||
              (o.email ?? "").toLowerCase().includes(q),
          ),
        });
      }, 400);
      signal.addEventListener("abort", () => {
        clearTimeout(timer);
        reject(signal.reason);
      });
    });
}

const LEVELS = [
  { value: "edit", label: "Can edit" },
  { value: "view", label: "Can view" },
];

/** One person, with "Assign to me" and "Unassign" in the footer; the viewer reads "(you)". */
export function peoplePicker(): ReactNode {
  const [value, setValue] = React.useState<PeoplePickerOption | null>(null);
  return (
    <Wrapper className="items-stretch">
      <div className="mx-auto w-full max-w-xs">
        <PeoplePicker
          aria-label="Assignee"
          placeholder="Unassigned"
          value={value}
          onValueChange={setValue}
          search={searchIn(PEOPLE)}
          viewerId="u2"
          actions={[
            {
              label: "Assign to me",
              icon: <UserCheck aria-hidden />,
              disabled: value?.id === "u2",
              onSelect: () => setValue(PEOPLE[1]!),
            },
            {
              label: "Unassign",
              icon: <UserMinus aria-hidden />,
              disabled: !value,
              onSelect: () => setValue(null),
            },
          ]}
        />
      </div>
    </Wrapper>
  );
}

/** Several people and groups beside the batch's level and Add — one height for all three. */
export function peoplePickerMultiple(): ReactNode {
  const [value, setValue] = React.useState<PeoplePickerOption[]>([]);
  const [level, setLevel] = React.useState("edit");
  return (
    <Wrapper className="items-stretch">
      <div className="mx-auto flex w-full max-w-md items-start gap-2">
        <div className="min-w-0 flex-1">
          <PeoplePicker
            multiple
            aria-label="Add people or groups"
            placeholder="Add people or groups…"
            value={value}
            onValueChange={setValue}
            search={searchIn(DIRECTORY)}
          />
        </div>
        <PermissionMenu
          variant="outline"
          value={level}
          options={LEVELS}
          onValueChange={setLevel}
          aria-label="Access"
        />
        <Button disabled={value.length === 0}>Add</Button>
      </div>
    </Wrapper>
  );
}

/** The three trigger sizes, each as tall as a Button of the same size. */
export function peoplePickerSizes(): ReactNode {
  return (
    <Wrapper className="items-stretch">
      <div className="mx-auto flex w-full max-w-md flex-col gap-3">
        {(["sm", "default", "lg"] as const).map((size) => (
          <div key={size} className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <PeoplePicker
                size={size}
                aria-label={`Owner (${size})`}
                value={PEOPLE[0]!}
                onValueChange={() => {}}
                options={PEOPLE}
              />
            </div>
            <Button size={size} variant="outline">
              Save
            </Button>
          </div>
        ))}
      </div>
    </Wrapper>
  );
}

/** The popover body on its own, for a trigger the host owns (a record pill). */
export function peoplePickerContent(): ReactNode {
  const [chosen, setChosen] = React.useState<string[]>(["u1"]);
  return (
    <Wrapper>
      <div className="w-72 rounded-card border border-border bg-popover">
        <PeoplePickerContent
          options={DIRECTORY}
          includeInactive
          selected={chosen}
          viewerId="u2"
          onSelect={(o) => setChosen([o.id])}
        />
      </div>
    </Wrapper>
  );
}

const MANOJ = { id: "u9", name: "Manoj Kumar", email: "manoj@acme.com" };

const AGENTS: PeoplePickerOption[] = [
  {
    id: "a1",
    name: "Claude Code",
    kind: "agent",
    forPerson: MANOJ,
    description: "Writes and reviews code in your repos",
  },
  {
    id: "a2",
    name: "Nightly digest",
    kind: "agent",
    forPerson: MANOJ,
    disabledReason: "Read only — can't be delegated",
  },
];

/**
 * A member's agents under a heading: each row is the agent's face, its name and what it does; an
 * agent the task can't go to says why and can't be picked.
 */
export function peoplePickerAgents(): ReactNode {
  const [chosen, setChosen] = React.useState<string[]>(["a1"]);
  return (
    <Wrapper>
      <div className="w-72 rounded-card border border-border bg-popover">
        <PeoplePickerContent
          options={AGENTS}
          heading="Your agents"
          searchPlaceholder="Search agents"
          selected={chosen}
          onSelect={(o) => setChosen([o.id])}
        />
      </div>
    </Wrapper>
  );
}

const [AGENTS_GROUP, PEOPLE_GROUP] = PEOPLE_AND_AGENTS_GROUPS;

const ASSIGNEES: PeoplePickerOption[] = [
  {
    id: "p1",
    name: "Asha Rao",
    email: "asha@acme.com",
    hue: "blue",
    groups: [SALES, DESIGN],
    group: PEOPLE_GROUP,
  },
  {
    id: "p2",
    name: "Dev Menon",
    email: "dev@acme.com",
    image: "/preview/avatar-2.svg",
    groups: [FIELD],
    group: PEOPLE_GROUP,
  },
  {
    id: "a1",
    name: "Field notes",
    kind: "agent",
    hue: "green",
    description: "Turns site visits into tasks",
    group: AGENTS_GROUP,
  },
  {
    id: "a2",
    name: "Orbit",
    kind: "agent",
    face: { v: 1, preset: "orbit", palette: "ink" },
    description: "Chases overdue quotes",
    hint: "Can't see this space yet",
    group: AGENTS_GROUP,
  },
];

/**
 * A picker that offers agents and people lists them under "Agents" then "People"
 * (`PEOPLE_AND_AGENTS_GROUPS` as `groupOrder` and each option's `group`): an agent's row is its
 * face, its name and what it does; one that can't see the record yet carries a `hint` without being
 * disabled.
 */
export function peoplePickerGroups(): ReactNode {
  const [chosen, setChosen] = React.useState<string[]>(["p1"]);
  return (
    <Wrapper>
      <div className="w-72 rounded-card border border-border bg-popover">
        <PeoplePickerContent
          options={ASSIGNEES}
          groupOrder={PEOPLE_AND_AGENTS_GROUPS}
          selected={chosen}
          onSelect={(o) => setChosen([o.id])}
        />
      </div>
    </Wrapper>
  );
}
