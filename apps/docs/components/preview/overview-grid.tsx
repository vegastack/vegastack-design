"use client";

import type { ReactNode } from "react";
import type { IconValue } from "@/lib/icon-data";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/overview-grid` (dogfoods the registry) → auto-scanned.
import {
  LivingCard,
  OverviewGrid,
  type LivingCardProps,
} from "@/components/ui/overview-grid";
import { JoinRow } from "@/components/ui/join-row";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { DEMO_ANCHOR } from "@/lib/demo-now";

const MIN = 60_000;
const ago = (minutes: number) => new Date(DEMO_ANCHOR - minutes * MIN);
const join = () => new Promise<void>((resolve) => setTimeout(resolve, 400));

type Space = Omit<LivingCardProps, "kind">;

const yourSpaces: Space[] = [
  {
    name: "Product",
    icon: { kind: "icon", name: "package" },
    hue: "orange",
    brief: "Launch moved to Thursday; release notes are drafted.",
    working: [
      { name: "Scout", kind: "agent", state: "working" },
      { name: "Asha Rao", hue: "green" },
      { name: "Daniel Moss", hue: "blue" },
    ],
    needs: 3,
    activeAt: ago(4),
  },
  {
    name: "Sales",
    icon: { kind: "icon", name: "briefcase-business" },
    hue: "blue",
    private: true,
    brief: "Two renewals close this week; Northwind waits on legal.",
    work: [
      { title: "Northwind redlines", done: false, meta: "Today" },
      { title: "Halcyon renewal call", done: false, meta: "Thu" },
      { title: "Update the Q1 forecast", done: true },
    ],
    needs: "Approve the Halcyon discount",
    activeAt: ago(55),
  },
  {
    name: "Everyone",
    icon: { kind: "icon", name: "building-complex" },
    hue: "purple",
    brief: "The all-hands agenda is up, with 14 questions so far.",
    working: [{ name: "Ledger", kind: "agent", state: "working" }],
    activeAt: ago(180),
  },
  {
    name: "Design",
    icon: { kind: "icon", name: "palette" },
    hue: "magenta",
    brief: "Icons are signed off; onboarding screens are next.",
    work: [
      { title: "Onboarding screens", done: false, meta: "Fri" },
      { title: "Icon set review", done: true },
    ],
    activeAt: ago(60 * 26),
  },
];

const moreSpaces: {
  name: string;
  icon: IconValue;
  hue: NonNullable<LivingCardProps["hue"]>;
  description: string;
}[] = [
  {
    name: "Engineering",
    icon: { kind: "icon", name: "wrench" },
    hue: "cyan",
    description: "Releases, incidents and the platform roadmap · 12 people",
  },
  {
    name: "Marketing",
    icon: { kind: "icon", name: "megaphone" },
    hue: "pink",
    description: "Campaigns, launches and the brand · 12 people",
  },
  {
    name: "Events",
    icon: { kind: "icon", name: "calendar-days" },
    hue: "yellow",
    description: "Conferences, meetups and the offsite · 3 people",
  },
  {
    name: "Operations",
    icon: { kind: "icon", name: "warehouse" },
    hue: "lime",
    description: "Suppliers, shipping and the warehouse · 12 people",
  },
];

function SpacesAfter({ rows = 4 }: { rows?: number }) {
  return (
    <div className="flex w-full min-w-0 flex-col gap-8">
      <OverviewGrid kind="space">
        {yourSpaces.map((space) => (
          <LivingCard
            key={space.name}
            kind="space"
            href={`#${space.name.toLowerCase()}`}
            {...space}
          />
        ))}
      </OverviewGrid>
      <OverviewGrid kind="space" layout="rows" total={6} allHref="#all">
        {moreSpaces.slice(0, rows).map((space) => (
          <JoinRow
            key={space.name}
            kind="space"
            href={`#${space.name.toLowerCase()}`}
            onJoin={join}
            {...space}
          />
        ))}
      </OverviewGrid>
    </div>
  );
}

/** Spaces: yours as living cards, the rest as Join rows. */
export function overviewGrid(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <SpacesAfter />
    </Wrapper>
  );
}

/** The operator's Spaces page as it was, and the same spaces drawn with OverviewGrid. */
export function overviewGridBeforeAfter(): ReactNode {
  return (
    <Wrapper className="@container/before-after block bg-background p-4 sm:p-6">
      <div className="grid min-w-0 grid-cols-1 gap-8 @5xl/before-after:grid-cols-2">
        <figure className="flex min-w-0 flex-col gap-3">
          <figcaption className="text-sm font-medium text-muted-foreground">
            Before
          </figcaption>
          <Image
            src="/preview/spaces-before.webp"
            alt="The old Spaces page: eleven identical boxes, each with an icon, a name, the word Open or Private, four initials and +N, and a Join button."
            width={1500}
            height={740}
            rounded="card"
          />
        </figure>
        <figure className="flex min-w-0 flex-col gap-3">
          <figcaption className="text-sm font-medium text-muted-foreground">
            After
          </figcaption>
          <SpacesAfter rows={3} />
        </figure>
      </div>
    </Wrapper>
  );
}

/** Projects: open work in the preview when nobody is working now. */
export function overviewGridProjects(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <OverviewGrid kind="project">
        <LivingCard
          kind="project"
          name="Tower B fit-out"
          href="#tower-b"
          hue="orange"
          brief="Electrical is two days behind; the lighting order ships Monday."
          working={[
            { name: "Foreman", kind: "agent", state: "working" },
            { name: "Priya Shah", hue: "purple" },
          ]}
          needs={2}
          activeAt={ago(12)}
        />
        <LivingCard
          kind="project"
          name="Website relaunch"
          href="#website"
          hue="cyan"
          brief="Copy is final for four of six pages. Design review is tomorrow at 11."
          work={[
            { title: "Review the pricing page", done: false, meta: "Today" },
            { title: "Swap the hero photo", done: false, meta: "Wed" },
            { title: "Approve the nav labels", done: true },
          ]}
          needs="Review the pricing page"
          activeAt={ago(240)}
        />
        <LivingCard
          kind="project"
          name="Supplier audit"
          href="#audit"
          hue="green"
          private
          brief="All eight suppliers have answered; two certificates expire in March."
          activeAt={ago(60 * 26)}
        />
      </OverviewGrid>
    </Wrapper>
  );
}

/** Agents: what each is doing now, and what needs your answer. */
export function overviewGridAgents(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <div className="flex w-full min-w-0 flex-col gap-8">
        <OverviewGrid kind="agent">
          <LivingCard
            kind="agent"
            name="Scout"
            href="#scout"
            brief="Two of three write-ups done; Acme cut its price 20%."
            thread={[
              {
                from: "person",
                text: "Compare our pricing with the top three",
              },
              { from: "step", text: "Read 14 pricing pages" },
              {
                from: "step",
                text: "Reading Halcyon",
                state: "running",
              },
            ]}
            needs="Approve the brief for Priya"
            activeAt={ago(1)}
          />
          <LivingCard
            kind="agent"
            name="Ledger"
            href="#ledger"
            brief="Filed ₹48,300 of expenses to Xero this week."
            thread={[
              { from: "person", text: "File this week's receipts" },
              { from: "step", text: "Read 44 receipts · Gmail" },
              { from: "step", text: "Matched 41 to cards · Xero" },
            ]}
            needs="Pick categories for 3 receipts"
            activeAt={ago(35)}
          />
          <LivingCard
            kind="agent"
            name="Herald"
            href="#herald"
            brief="The Monday digest went out to #general on time."
            activeAt={ago(60 * 50)}
          />
        </OverviewGrid>
        <OverviewGrid kind="agent" layout="rows">
          <JoinRow
            kind="agent"
            name="Recruiter"
            href="#recruiter"
            description="Screens applicants and books first calls · by Asha Rao"
            onJoin={join}
          />
          <JoinRow
            kind="agent"
            name="Closer"
            href="#closer"
            description="Drafts follow-ups after every sales call · by Daniel Moss"
            onJoin={join}
          />
        </OverviewGrid>
      </div>
    </Wrapper>
  );
}

/** Loading: skeletons hold the cards' and rows' exact size, so nothing shifts. */
export function overviewGridLoading(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <div className="flex w-full min-w-0 flex-col gap-8">
        <OverviewGrid kind="space" state="loading" />
        <OverviewGrid kind="space" layout="rows" state="loading" />
      </div>
    </Wrapper>
  );
}

/** Empty: a quiet tier-2 empty with one action, and the rows' one line. */
export function overviewGridEmpty(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <div className="flex w-full min-w-0 flex-col gap-8">
        <OverviewGrid
          kind="space"
          state="empty"
          emptyAction={<Button size="sm">New space</Button>}
        />
        <OverviewGrid kind="space" layout="rows" state="empty" />
      </div>
    </Wrapper>
  );
}

/** No access: one line that says why and what to do. */
export function overviewGridNoAccess(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <OverviewGrid kind="space" state="no-access" className="w-full" />
    </Wrapper>
  );
}

const many: Space[] = [
  ...yourSpaces,
  {
    name: "Engineering",
    icon: { kind: "icon", name: "wrench" },
    hue: "cyan",
    brief: "Release 2.4 is frozen; two fixes are waiting on review.",
    working: [
      { name: "Patch", kind: "agent", state: "working" },
      { name: "Tomás Lee", hue: "yellow" },
      { name: "Mei Chen", hue: "pink" },
      { name: "Omar Haddad", hue: "red" },
    ],
    needs: 2,
    activeAt: ago(9),
  },
  {
    name: "Marketing",
    icon: { kind: "icon", name: "megaphone" },
    hue: "pink",
    brief: "The launch email is scheduled for Thursday at 9 AM.",
    activeAt: ago(300),
  },
  {
    name: "Social",
    icon: { kind: "icon", name: "coffee" },
    hue: "red",
    brief: "Lunch on Friday is at the usual place; 11 people are in.",
    activeAt: ago(60 * 30),
  },
  {
    name: "Agents lab",
    icon: { kind: "icon", name: "zap" },
    hue: "blue",
    private: true,
    brief: "Testing a new triage agent on last month's support tickets.",
    activeAt: ago(60 * 72),
  },
];

/** Many: the first six, then "All 14 spaces". */
export function overviewGridMany(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <OverviewGrid kind="space" total={14} allHref="#all" className="w-full">
        {many.map((space) => (
          <LivingCard
            key={space.name}
            kind="space"
            href={`#${space.name.toLowerCase()}`}
            {...space}
          />
        ))}
      </OverviewGrid>
    </Wrapper>
  );
}
