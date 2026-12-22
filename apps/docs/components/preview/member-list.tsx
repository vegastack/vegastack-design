"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/member-list` (dogfoods the registry) → auto-scanned.
import {
  MemberList,
  MemberListAdd,
  type MemberListMember,
  type MemberListRow,
} from "@/components/ui/member-list";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import {
  PeoplePicker,
  type PeoplePickerOption,
} from "@/components/ui/people-picker";

const ROLES = [
  {
    value: "full",
    label: "Full access",
    description: "Edit, share and delete",
  },
  { value: "edit", label: "Can edit", description: "Edit and comment" },
  { value: "view", label: "Can view", description: "View and comment" },
];

const MEMBERS: MemberListMember[] = [
  {
    id: "u1",
    person: { name: "Manoj Kumar", hue: "blue" },
    description: "Owner",
    role: "full",
    locked: true,
    lockedReason: "Set by role: Owner",
    you: true,
  },
  {
    id: "t1",
    person: { name: "Product group", kind: "team", hue: "cyan" },
    description: "2 people",
    role: "full",
  },
  { id: "u2", person: { name: "Sanjay Desai", hue: "green" }, role: "edit" },
  { id: "u3", person: { name: "Priya Shah", hue: "orange" }, role: "view" },
  {
    id: "p1",
    person: { name: "Tower B", kind: "project", hue: "orange" },
    description: "12 members",
    role: "view",
    roleReadOnly: true,
  },
];

const DIRECTORY: PeoplePickerOption[] = [
  { id: "u5", name: "Lena Ortiz", email: "lena@acme.com", hue: "pink" },
  { id: "u6", name: "Omar Haddad", email: "omar@acme.com", hue: "red" },
  { id: "t2", name: "Sales", email: "8 members", kind: "team", hue: "green" },
];

const search = async (query: string) => ({
  items: DIRECTORY.filter((person) =>
    person.name.toLowerCase().includes(query.trim().toLowerCase()),
  ),
});

/** The add row, then 36px rows: avatar · name and a note · role chip · ⋯ with Remove. */
export function memberList(): ReactNode {
  const [members, setMembers] = React.useState(MEMBERS);
  const [chosen, setChosen] = React.useState<PeoplePickerOption[]>([]);
  const [role, setRole] = React.useState("edit");
  return (
    <Wrapper className="block">
      <MemberList
        className="mx-auto w-full max-w-lg"
        add={
          <MemberListAdd
            picker={
              <PeoplePicker
                multiple
                value={chosen}
                onValueChange={setChosen}
                search={search}
                placeholder="Add people or groups…"
                aria-label="Add people or groups"
              />
            }
            roles={ROLES}
            role={role}
            onRoleChange={setRole}
            disabled={chosen.length === 0}
            onAdd={() => {
              setMembers((current) => [
                ...current,
                ...chosen.map((person) => ({
                  id: person.id,
                  person,
                  description:
                    person.kind === "team" ? person.email : undefined,
                  role,
                })),
              ]);
              setChosen([]);
            }}
          />
        }
        members={members}
        roles={ROLES}
        onRoleChange={(id, next) =>
          setMembers((current) =>
            current.map((member) =>
              member.id === id ? { ...member, role: next } : member,
            ),
          )
        }
        onRemove={(id) =>
          setMembers((current) => current.filter((member) => member.id !== id))
        }
      />
    </Wrapper>
  );
}

/** A viewer who cannot manage: roles as text, no menus. Without `roles`, a role is plain text. */
export function memberListReadOnly(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch gap-6">
      <MemberList
        className="mx-auto w-full max-w-lg"
        members={MEMBERS}
        roles={ROLES}
        canManage={false}
      />
      <MemberList
        className="mx-auto w-full max-w-lg"
        labels={{ list: "Group members" }}
        members={[
          { id: "u2", person: { name: "Sanjay Desai" }, role: "Lead" },
          { id: "u3", person: { name: "Priya Shah" }, role: "Member" },
        ]}
      />
    </Wrapper>
  );
}

const INVITEES = [
  "Aarav Mehta",
  "Bhavna Iyer",
  "Chetan Rao",
  "Divya Pillai",
  "Esha Kapoor",
  "Farhan Qureshi",
  "Gauri Nair",
  "Harsh Vora",
  "Ishita Sen",
  "Jai Malhotra",
  "Kriti Bose",
  "Lakshmi Menon",
  "Manav Joshi",
  "Neha Gupta",
];

/** More than eight rows scroll inside the list; `menuItems` adds to a row's ⋯ menu. */
export function memberListScrolling(): ReactNode {
  const many: MemberListMember[] = Array.from({ length: 14 }, (_, i) => ({
    id: `p${i}`,
    person: { name: INVITEES[i % INVITEES.length]! },
    description: i % 3 === 0 ? "Invited" : undefined,
    role: "view",
  }));
  return (
    <Wrapper className="block">
      <MemberList
        className="mx-auto w-full max-w-lg"
        members={many}
        roles={ROLES}
        onRemove={() => {}}
        menuItems={(member) =>
          member.description === "Invited" ? (
            <DropdownMenuItem>Resend invite</DropdownMenuItem>
          ) : null
        }
      />
    </Wrapper>
  );
}

/**
 * A space's members, standalone: an agent held to two roles (`roles` per row), a "Lead" tag, and
 * Leave space on your own row (`onLeave`) for a viewer who doesn't manage it.
 */
export function memberListLeave(): ReactNode {
  return (
    <Wrapper className="items-stretch">
      <MemberList
        className="w-full max-w-md"
        canManage={false}
        roles={ROLES}
        onLeave={() => {}}
        labels={{ leave: "Leave space" }}
        members={[
          {
            id: "u2",
            person: { name: "Sanjay Desai", hue: "green" },
            role: "full",
            tag: "Lead",
          },
          {
            id: "a1",
            person: { id: "a1", name: "Scout", kind: "agent" },
            description: "Agent",
            role: "edit",
            roles: ROLES.slice(1),
          },
          {
            id: "u1",
            person: { name: "Manoj Kumar", hue: "blue" },
            role: "view",
            you: true,
          },
        ]}
      />
    </Wrapper>
  );
}

const PROJECT_ROWS: MemberListRow[] = [
  {
    type: "space",
    space: {
      name: "Sales",
      icon: { kind: "icon", name: "handshake" },
      hue: "orange",
    },
    memberCount: 9,
    faces: [
      { name: "Priya Shah", hue: "orange" },
      { name: "Sanjay Desai", hue: "green" },
      { name: "Manoj Kumar", hue: "blue" },
    ],
  },
  {
    type: "person",
    group: "also",
    id: "u3",
    person: { name: "Anu George", hue: "pink" },
    meta: "Purchase",
    role: "edit",
  },
  {
    type: "person",
    group: "also",
    id: "a1",
    person: { id: "a1", name: "Scout", kind: "agent" },
    meta: "Agent",
    role: "view",
  },
];

/** Who can see a project: its space stands for its members; people added by name come after it. */
export function memberListProject(): ReactNode {
  return (
    <Wrapper className="items-stretch">
      <MemberList
        className="mx-auto w-full max-w-lg"
        rows={PROJECT_ROWS}
        roles={ROLES}
        onRoleChange={() => {}}
        onRemove={() => {}}
      />
    </Wrapper>
  );
}

const PRIVATE_ROWS: MemberListRow[] = [
  {
    type: "person",
    group: "members",
    id: "u1",
    person: { name: "Manoj Kumar", hue: "blue" },
    description: "Owner",
    locked: true,
    you: true,
  },
  {
    type: "person",
    group: "members",
    id: "u2",
    person: { name: "Sanjay Desai", hue: "green" },
  },
  {
    type: "person",
    group: "members",
    id: "u3",
    person: { name: "Priya Shah", hue: "orange" },
  },
  {
    type: "person",
    group: "also",
    id: "u5",
    person: { name: "Anu George", hue: "pink" },
    meta: "Purchase",
  },
];

/** A private project: tick who is on it. The owner's tick is held. */
export function memberListPrivate(): ReactNode {
  const [selected, setSelected] = React.useState(["u1", "u2", "u5"]);
  return (
    <Wrapper className="items-stretch">
      <MemberList
        className="mx-auto w-full max-w-lg"
        rows={PRIVATE_ROWS}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        labels={{ membersGroup: "Everyone in Sales" }}
      />
    </Wrapper>
  );
}
