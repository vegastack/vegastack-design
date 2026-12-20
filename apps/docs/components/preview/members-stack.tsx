"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import {
  MembersStack,
  RecordViewers,
  type MembersStackPerson,
} from "@/components/ui/members-stack";
import { Wrapper } from "./wrapper";

const PEOPLE: MembersStackPerson[] = [
  { name: "Manoj Kumar", email: "manoj@acme.com", hue: "blue", you: true },
  { name: "Asha Rao", email: "asha@acme.com", hue: "green", active: true },
  {
    name: "Dev Menon",
    email: "dev@acme.com",
    image: "/preview/avatar-2.svg",
  },
  { name: "Lena Ortiz", email: "lena@acme.com", hue: "purple" },
  { name: "Yuki Tan", email: "yuki@acme.com", hue: "orange" },
];

/** Five loaded of 23: three faces (Asha, active now, first; you never first), then "+20". */
export function membersStack(): ReactNode {
  return (
    <Wrapper>
      <MembersStack
        people={PEOPLE}
        total={23}
        footer={
          <Button variant="ghost" size="sm" className="w-full justify-start">
            Manage members
          </Button>
        }
      />
    </Wrapper>
  );
}

/** Every combination, top to bottom: only you, one other, three, many, 140, a space, a group. */
export function membersStackCases(): ReactNode {
  const rows: { label: string; node: ReactNode }[] = [
    {
      label: "Only you",
      node: <MembersStack people={[{ name: "Manoj Kumar", you: true }]} />,
    },
    {
      label: "You and one other",
      node: <MembersStack people={PEOPLE.slice(0, 2)} />,
    },
    { label: "Three", node: <MembersStack people={PEOPLE.slice(0, 3)} /> },
    { label: "Four or more", node: <MembersStack people={PEOPLE} /> },
    {
      label: "Past 99",
      node: <MembersStack people={PEOPLE} total={140} />,
    },
    {
      label: "A whole space",
      node: (
        <MembersStack
          audience="everyone"
          group={{ name: "General", kind: "workspace", hue: "blue" }}
        />
      ),
    },
    {
      label: "Open to the workspace",
      node: (
        <MembersStack
          everyone={{ name: "Acme", kind: "workspace", hue: "purple" }}
          people={[{ name: "Manoj Kumar", you: true }]}
        />
      ),
    },
    {
      label: "A group",
      node: (
        <MembersStack
          audience="team"
          total={8}
          group={{ name: "Sales", kind: "team", hue: "green" }}
        />
      ),
    },
  ];
  return (
    <Wrapper className="flex-col items-stretch">
      <div className="mx-auto grid grid-cols-[auto_auto] items-center gap-x-6 gap-y-2 text-sm">
        {rows.map(({ label, node }) => (
          <div key={label} className="contents">
            <span className="text-muted-foreground">{label}</span>
            <span className="flex">{node}</span>
          </div>
        ))}
      </div>
    </Wrapper>
  );
}

/** A list row's Members cell: the stack, then the count 8px on. */
export function membersStackRow(): ReactNode {
  return (
    <Wrapper className="flex-col items-start">
      <MembersStack people={PEOPLE} total={23} count />
      <MembersStack people={PEOPLE.slice(0, 1)} count />
    </Wrapper>
  );
}

/** The page bar's viewers stack: who has seen the record, the one viewing now first and ringed. */
export function membersStackViewers(): ReactNode {
  const now = Date.now();
  return (
    <Wrapper>
      <RecordViewers
        people={[
          {
            name: "Asha Rao",
            email: "asha@acme.com",
            hue: "green",
            active: true,
          },
          {
            name: "Dev Menon",
            image: "/preview/avatar-2.svg",
            viewedAt: now - 2 * 3_600_000,
          },
          { name: "Lena Ortiz", hue: "purple", viewedAt: now - 26 * 3_600_000 },
          { name: "Yuki Tan", hue: "orange", viewedAt: now - 9 * 86_400_000 },
        ]}
        footer={
          <Button variant="ghost" size="sm" className="w-full justify-start">
            Manage access
          </Button>
        }
      />
    </Wrapper>
  );
}

/** A task's people (decision 36): the Assignee whole and on top, Contributors tucked under it. */
export function membersStackAssignee(): ReactNode {
  const [you, asha, dev, lena, yuki] = PEOPLE as [
    MembersStackPerson,
    MembersStackPerson,
    MembersStackPerson,
    MembersStackPerson,
    MembersStackPerson,
  ];
  return (
    <Wrapper className="flex-col items-start gap-4">
      <MembersStack
        variant="assignee"
        assignee={asha}
        contributors={[lena, yuki]}
      />
      <MembersStack
        variant="assignee"
        assignee={you}
        contributors={[asha, dev, lena, yuki]}
      />
      <MembersStack variant="assignee" contributors={[lena]} />
      <MembersStack
        variant="assignee"
        size={20}
        assignee={asha}
        contributors={[lena, yuki, dev]}
        maxContributors={1}
      />
    </Wrapper>
  );
}

/** Both sizes of the faces look: same-size faces, first on top, a cut-out between them. */
export function membersStackSizes(): ReactNode {
  return (
    <Wrapper className="flex-col items-start gap-4">
      <MembersStack people={PEOPLE} total={23} />
      <MembersStack people={PEOPLE} total={23} size={20} />
    </Wrapper>
  );
}
