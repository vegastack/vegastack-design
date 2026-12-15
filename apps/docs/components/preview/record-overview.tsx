"use client";

import * as React from "react";
import type { ReactNode } from "react";
import {
  FileText,
  MoreHorizontal,
  Plus,
  Presentation,
  UserPlus,
} from "lucide-react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { ContactMenu } from "@/components/ui/contact-menu";
import { ContactValue } from "@/components/ui/contact-value";
import { MembersStack } from "@/components/ui/members-stack";
import { MiniStages } from "@/components/ui/mini-stages";
import type { StageInput } from "@/lib/stage-color";
import {
  MoreDetails,
  type MoreDetailsField,
} from "@/components/ui/more-details";
import {
  PeopleStrip,
  type PeopleStripPerson,
} from "@/components/ui/people-strip";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { PreviewCard, PreviewCardGrid } from "@/components/ui/preview-card";
import { RecordBrief } from "@/components/ui/record-brief";
import { RecordHeader } from "@/components/ui/record-header";
import {
  RecordLayout,
  RecordLayoutMain,
  RecordPanel,
  RecordPanelDetails,
  RecordPanelProvider,
  RecordPanelToggle,
  PageActions,
  PageFavoriteToggle,
  PageShareButton,
} from "@/components/ui/record-layout";
import {
  RecordOverview,
  RecordOverviewSection,
} from "@/components/ui/record-overview";
import { ScopeTabs } from "@/components/ui/scope-tabs";
import { ShellTopBar, ShellTopBarTitle } from "@/components/ui/shell";
import {
  TouchpointItem,
  TouchpointName,
} from "@/components/ui/touchpoint-item";
import { UpNext, type UpNextItem } from "@/components/ui/up-next";

/** One fixed clock, Tuesday 15 Dec 2026, 10:00 in Pune, so every relative date reads the same. */
export const NOW = Date.parse("2026-12-15T10:00:00+05:30");
const at = (days: number, hour = 11) =>
  new Date(NOW + days * 86_400_000 + (hour - 10) * 3_600_000);

const PRIYA = { name: "Priya Deshpande", hue: "blue" } as const;
const RAVI = { name: "Ravi Joshi", hue: "green" } as const;
const SALES_AGENT = {
  name: "Sales agent",
  kind: "agent",
  face: { v: 1, preset: "squish", palette: "violet" },
} as const;

const UP_NEXT: UpNextItem[] = [
  {
    id: "boq",
    kind: "task",
    title: "Collect signed BOQ for Metro Depot",
    detail: "Metro Depot deal",
    at: at(-1, 18),
    overdue: true,
    owner: PRIYA,
  },
  {
    id: "visit",
    kind: "activity",
    title: "Site visit · Hotel Pune",
    detail: "Ravi Joshi with Mr Shah",
    at: at(2, 11),
  },
  {
    id: "quote",
    kind: "task",
    title: "Send revised quote for the 24 W downlight",
    detail: "Wants it before the visit",
    at: at(3, 17),
    owner: PRIYA,
  },
  {
    id: "call",
    kind: "activity",
    title: "Call · Kiran Patil",
    detail: "Follow up on the façade samples",
    at: at(7, 15),
  },
];

const PEOPLE: PeopleStripPerson[] = [
  {
    id: "priya",
    person: PRIYA,
    role: "Purchase head",
    lastTouch: at(-2, 16),
    strength: "Very strong",
    href: "#priya",
  },
  {
    id: "ravi",
    person: RAVI,
    role: "Site engineer",
    lastTouch: at(-4, 12),
    strength: "Strong",
    href: "#ravi",
  },
  {
    id: "kiran",
    person: { name: "Kiran Patil", hue: "orange" },
    role: "Architect",
    lastTouch: at(-12, 15),
    strength: "Moderate",
    href: "#kiran",
  },
  {
    id: "nitin",
    person: { name: "Nitin Shah", hue: "purple" },
    role: "Director",
    lastTouch: at(-41, 11),
    strength: "Weak",
    href: "#nitin",
  },
];

/**
 * The side panel's facts (R5): the ones people reach for daily show up front — owner, status, tier,
 * phones, email, website, address, domains, tax id and the workspace's own fields; "More details"
 * holds only the rarely used.
 */
const FIELDS: MoreDetailsField[] = [
  {
    id: "owner",
    label: "Owner",
    essential: true,
    value: (
      <span className="flex min-w-0 items-start gap-2">
        <PersonAvatar person={PRIYA} size="xs" aria-hidden />
        <span className="min-w-0">Priya Deshpande</span>
      </span>
    ),
  },
  {
    id: "status",
    label: "Status",
    essential: true,
    value: (
      <span className="flex items-center gap-2">
        <span aria-hidden className="size-2 rounded-full bg-success" />
        Active
      </span>
    ),
  },
  { id: "types", label: "Types", essential: true, value: "Contractor" },
  { id: "tier", label: "Tier", essential: true, value: "A" },
  {
    id: "phone",
    label: "Phone",
    essential: true,
    value: (
      <ContactValue
        kind="phone"
        value={{ e164: "+912026123456" }}
        homeCountry="IN"
      />
    ),
  },
  {
    id: "mobile",
    label: "Mobile",
    essential: true,
    value: (
      <ContactValue
        kind="phone"
        value={{ e164: "+919822041234" }}
        homeCountry="IN"
      />
    ),
  },
  {
    id: "email",
    label: "Email",
    essential: true,
    value: <ContactValue kind="email" value="purchase@abc.in" />,
  },
  {
    id: "website",
    label: "Website",
    essential: true,
    value: <ContactValue kind="url" value="https://abc.in" />,
  },
  {
    id: "address",
    label: "Address",
    essential: true,
    value: "Plot 14, Baner Road, Pune 411045",
  },
  {
    id: "domains",
    label: "Domains",
    essential: true,
    value: <ContactValue kind="domain" value="abcgroup.in" />,
  },
  {
    id: "gstin",
    label: "GSTIN",
    essential: true,
    value: <span className="font-mono text-sm">27AABCA1234F1Z5</span>,
  },
  { id: "region", label: "Region", essential: true, value: "Pune West" },
  {
    id: "credit",
    label: "Credit limit",
    essential: true,
    value: <span className="tabular-nums">₹5,00,000</span>,
  },
  { id: "industry", label: "Industry", value: "Electrical contracting" },
  { id: "size", label: "Size", value: "51–200 people" },
  { id: "founded", label: "Founded", value: "2009" },
  { id: "source", label: "Source", value: "Trade fair, Mumbai 2024" },
  { id: "parent", label: "Parent company", value: null },
  { id: "linkedin", label: "LinkedIn", value: "" },
];

/** The brief, as the Sales agent wrote it this morning, with its change line. */
function CompanyBrief() {
  const [undone, setUndone] = React.useState(false);
  const [dismissed, setDismissed] = React.useState(false);
  return (
    <RecordBrief
      state="ready"
      now={NOW}
      updatedAt={at(0, 8)}
      onRegenerate={() => undefined}
      text="ABC Contractors is waiting on a revised quote for the 24 W downlight, and the signed BOQ for Metro Depot is a day late. Ravi's site visit at Hotel Pune on Thursday is the next step."
      sources={[
        {
          id: "call",
          label:
            "Call with Vikram Rao, 13 Dec: “Send the revised quote before the visit.”",
        },
        { id: "task", label: "Task: Collect signed BOQ for Metro Depot" },
        { id: "visit", label: "Calendar: Site visit, Hotel Pune, Thu 17 Dec" },
      ]}
      actions={[
        {
          id: "quote",
          label: "Draft revised quote",
          icon: <FileText />,
          onSelect: () => undefined,
        },
        {
          id: "visit",
          label: "Prepare site visit",
          icon: <Presentation />,
          onSelect: () => undefined,
        },
      ]}
      changes={
        dismissed
          ? undefined
          : {
              agent: SALES_AGENT,
              summary: "Sales agent filled in 3 fields",
              undone,
              onUndo: () => setUndone(true),
              onRedo: () => setUndone(false),
              changesHref: "#run",
              onDismiss: () => setDismissed(true),
            }
      }
    />
  );
}

/** The deal pipeline: each stage in its one colour (R17) — Quote configured purple, Won the check ink. */
const STAGES = [
  { name: "Lead" },
  { name: "Qualified" },
  { name: "Quote", hue: "purple" },
  { name: "Negotiation" },
  { name: "Won", outcome: "won" },
] satisfies StageInput[];

function DealCard({
  title,
  amount,
  closes,
  current,
}: {
  title: string;
  amount: string;
  closes: string;
  current: number;
}) {
  // A deal has no cover: the title and amount on one line, the stage track (which names the
  // stage), then when it closes. Each fact once.
  return (
    <PreviewCard
      title={title}
      meta={amount}
      description={closes}
      href="#deal"
      inline={
        <MiniStages
          className="px-0"
          stages={STAGES}
          current={current}
          label={`${STAGES[current]!.name}, stage ${current + 1} of ${STAGES.length}`}
        />
      }
    />
  );
}

/** A section's one-click create action, in its header (R5): "New task", "New deal". */
function SectionAction({
  icon = <Plus />,
  children,
}: {
  icon?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Button variant="ghost" size="sm">
      {icon}
      {children}
    </Button>
  );
}

/**
 * The company's Overview column: Brief → Up next → Deals → People → Recent (L21). `empty` is a
 * company added today: no brief yet, and every section is one quiet line with its starter (R4).
 */
function CompanyOverview({
  settle = true,
  empty = false,
}: {
  settle?: boolean;
  empty?: boolean;
}) {
  return (
    <RecordOverview settle={settle}>
      {empty ? null : <CompanyBrief />}
      <RecordOverviewSection
        title="Up next"
        action={<SectionAction>New task</SectionAction>}
        empty={empty}
        emptyLabel="Nothing scheduled"
        emptyStarter={<SectionAction>Plan a follow-up</SectionAction>}
      >
        <UpNext items={UP_NEXT} now={NOW} seeAllHref="#work" />
      </RecordOverviewSection>
      <RecordOverviewSection
        title="Deals"
        count={2}
        action={<SectionAction>New deal</SectionAction>}
        empty={empty}
        emptyLabel="No deals yet"
        emptyStarter={<SectionAction>New deal</SectionAction>}
      >
        <PreviewCardGrid columns={2} gap="md">
          <DealCard
            title="ABC – Metro Depot"
            amount="₹8,40,000"
            closes={"Closes\u00a030\u00a0Dec"}
            current={3}
          />
          <DealCard
            title="ABC – Airport T2 façade"
            amount="₹19,20,000"
            closes={"Closes\u00a022\u00a0Jan"}
            current={2}
          />
        </PreviewCardGrid>
      </RecordOverviewSection>
      <RecordOverviewSection
        title="People at ABC Contractors"
        count={4}
        action={<SectionAction icon={<UserPlus />}>Add person</SectionAction>}
        empty={empty}
        emptyLabel="No people yet"
        emptyStarter={
          <SectionAction icon={<UserPlus />}>Add person</SectionAction>
        }
      >
        <PeopleStrip people={PEOPLE} now={NOW} />
      </RecordOverviewSection>
      <RecordOverviewSection
        title="Recent"
        action={
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<a href="#activity" />}
          >
            See all activity
          </Button>
        }
        empty={empty}
        emptyLabel="No activity yet"
      >
        <div className="-mx-2 flex flex-col">
          <TouchpointItem
            kind="call"
            now={NOW}
            at={at(-2, 16)}
            title={
              <>
                Call · with <TouchpointName>Vikram Rao</TouchpointName>
              </>
            }
            secondary="Wants a revised quote before the visit"
          />
          <TouchpointItem
            kind="email"
            now={NOW}
            at={at(-4, 12)}
            title={
              <>
                Email · to <TouchpointName>Vikram Rao</TouchpointName>
              </>
            }
            secondary="Re: Façade lighting, sample timeline"
          />
          <TouchpointItem
            kind="site-visit"
            now={NOW}
            at={at(-7, 15)}
            title="Site visit · Studio X HQ, Baner"
            secondary="Measured the façade; 6 photos"
          />
        </div>
      </RecordOverviewSection>
    </RecordOverview>
  );
}

/** The page bar: where the record lives, then its actions in the bar's fixed order, ▥ last. */
function CompanyBar({ name = "ABC Contractors" }: { name?: string }) {
  const [starred, setStarred] = React.useState(false);
  return (
    <ShellTopBar data-slot="company-bar" className="border-b">
      <ShellTopBarTitle
        parents={[
          <a key="sales" href="#sales">
            Sales
          </a>,
          <a key="companies" href="#companies">
            Companies
          </a>,
        ]}
      >
        {name}
      </ShellTopBarTitle>
      <PageActions
        members={
          <MembersStack
            mode="access"
            label="Who can see this company"
            people={[
              { name: "Manoj Kumar", hue: "orange", you: true },
              PRIYA,
              RAVI,
            ]}
          />
        }
        share={<PageShareButton access="shared" />}
        favorite={
          <PageFavoriteToggle pressed={starred} onPressedChange={setStarred} />
        }
        menu={
          <Button variant="ghost" size="icon-sm" aria-label="More actions">
            <MoreHorizontal />
          </Button>
        }
        panelToggle={<RecordPanelToggle />}
      />
    </ShellTopBar>
  );
}

/**
 * A company record built to the one record anatomy (L21): the header (title, one line, Contact ▾
 * and Log activity one click away, four tabs), the Overview column, and the side panel with the
 * facts people use up front and "More details" for the rare ones. The panel runs from the bar to
 * the page's bottom, flush with the bar and the frame's edge (R2): the frame sets the page gutter
 * that `RecordLayout` reaches past, as `ShellPage` does in the app.
 */
export function CompanyRecord({
  settle = true,
  empty = false,
}: {
  settle?: boolean;
  empty?: boolean;
}) {
  return (
    <RecordPanelProvider dockAt={74} shortcut={false}>
      <div
        data-slot="company-record"
        className="flex flex-col overflow-hidden rounded-card border bg-background"
      >
        <CompanyBar
          name={empty ? "Shree Ganesh Electricals" : "ABC Contractors"}
        />
        <div className="flex min-h-0 flex-1 flex-col p-(--page-gutter) [--page-gutter:--spacing(8)] max-sm:[--page-gutter:--spacing(4)]">
          <RecordLayout>
            <RecordLayoutMain>
              <div className="mx-auto flex w-full max-w-reading flex-col gap-8">
                <RecordHeader
                  title={empty ? "Shree Ganesh Electricals" : "ABC Contractors"}
                  actions={
                    <ContactMenu
                      phones={empty ? EMPTY_PHONES : PHONES}
                      emails={empty ? [] : [{ address: "purchase@abc.in" }]}
                    />
                  }
                  primary={
                    <Button>
                      <Plus />
                      Log activity
                    </Button>
                  }
                  tabs={
                    <ScopeTabs
                      label="Company views"
                      defaultValue="overview"
                      items={[
                        { value: "overview", label: "Overview" },
                        { value: "activity", label: "Activity" },
                        { value: "work", label: "Work" },
                        { value: "files", label: "Files" },
                      ]}
                    />
                  }
                />
                <CompanyOverview settle={settle} empty={empty} />
              </div>
            </RecordLayoutMain>
            <RecordPanel>
              <RecordPanelDetails>
                <MoreDetails fields={empty ? EMPTY_FIELDS : FIELDS} />
              </RecordPanelDetails>
            </RecordPanel>
          </RecordLayout>
        </div>
      </div>
    </RecordPanelProvider>
  );
}

const PHONES = [
  { e164: "+912026123456", label: "Office", homeCountry: "IN" },
  { e164: "+919822041234", label: "Mobile", homeCountry: "IN" },
] as const;
const EMPTY_PHONES = [
  { e164: "+919890011223", label: "Mobile", homeCountry: "IN" },
] as const;

/** A company added today: the owner, status and the one number taken at the counter. */
const EMPTY_FIELDS: MoreDetailsField[] = [
  FIELDS[0]!,
  FIELDS[1]!,
  { id: "types", label: "Types", essential: true, value: "Dealer" },
  { id: "address", label: "Address", essential: true, value: "Nashik" },
  {
    id: "mobile",
    label: "Mobile",
    essential: true,
    value: (
      <ContactValue
        kind="phone"
        value={{ e164: "+919890011223" }}
        homeCountry="IN"
      />
    ),
  },
];

/**
 * Lays a 1280px page out at its real width and scales it to the room it has, so the side panel
 * docks as it would on a laptop. Under 640px of room it is the phone layout, unscaled, unless
 * `alwaysScale` (a side-by-side comparison, where both pages must be drawn at the same width).
 * A scaled page is a picture: inert, because its menus and popovers portal out at full size over
 * a miniature. At phone width it is the real layout and stays live.
 */
export function FitFrame({
  children,
  width = 1280,
  alwaysScale = false,
}: {
  children: ReactNode;
  width?: number;
  alwaysScale?: boolean;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [room, setRoom] = React.useState<number | null>(null);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setRoom(entry?.contentRect.width ?? null),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const phone = !alwaysScale && room !== null && room < 640;
  const zoom = room && !phone ? Math.min(1, room / width) : 1;
  return (
    <div ref={ref} className="w-full min-w-0">
      {room === null ? null : (
        <div
          inert={zoom < 1}
          style={phone ? undefined : ({ width, zoom } as React.CSSProperties)}
        >
          {children}
        </div>
      )}
    </div>
  );
}

/** A company record, built to L21: header, Overview, essentials and More details. */
export function recordOverviewCompany(): ReactNode {
  return (
    <Wrapper className="block p-4">
      <FitFrame>
        <CompanyRecord />
      </FitFrame>
    </Wrapper>
  );
}

/** A company added today: every Overview section is one quiet line with its starter (R4). */
export function recordOverviewEmpty(): ReactNode {
  return (
    <Wrapper className="block p-4">
      <FitFrame>
        <CompanyRecord empty />
      </FitFrame>
    </Wrapper>
  );
}

/** Before: the C3 company frame as it shipped. After: the same record to L19–L22. */
export function recordOverviewBeforeAfter(): ReactNode {
  return (
    <Wrapper className="block p-4">
      <div className="grid gap-6 lg:grid-cols-2">
        <figure className="flex min-w-0 flex-col gap-2">
          <figcaption className="text-sm font-medium">Before</figcaption>
          <img
            src="/preview/record-anatomy-before.png"
            width={1440}
            height={900}
            alt="The old company page: a counter strip, two summary boxes, a team table with strength bars and words, open work, open deals, and a side panel of eighteen fields including empty ones."
            className="h-auto w-full rounded-card border"
          />
        </figure>
        <figure className="flex min-w-0 flex-col gap-2">
          <figcaption className="text-sm font-medium">After</figcaption>
          <FitFrame alwaysScale>
            <CompanyRecord settle={false} />
          </FitFrame>
        </figure>
      </div>
    </Wrapper>
  );
}

/** The Overview column alone, as it settles in on a first visit. */
export function recordOverview(): ReactNode {
  return (
    <Wrapper className="block p-6">
      <CompanyOverview />
    </Wrapper>
  );
}

/** Up next: an overdue task, the next visit, open work and a call, soonest first. */
export function upNext(): ReactNode {
  return (
    <Wrapper className="block p-6">
      <div className="mx-auto max-w-reading">
        <UpNext items={UP_NEXT} now={NOW} max={3} seeAllHref="#work" />
      </div>
    </Wrapper>
  );
}

/** Up next with nothing scheduled: one quiet line and one starter (R4). */
export function upNextEmpty(): ReactNode {
  return (
    <Wrapper className="block p-6">
      <UpNext
        items={[]}
        now={NOW}
        emptyStarter={
          <Button variant="ghost" size="sm">
            <Plus />
            Plan a follow-up
          </Button>
        }
      />
    </Wrapper>
  );
}

/** Nobody on the record yet: one quiet line and one starter, never a heading over nothing (R4). */
export function peopleStripEmpty(): ReactNode {
  return (
    <Wrapper className="block p-6">
      <PeopleStrip
        people={[]}
        emptyLabel="No people yet"
        emptyStarter={
          <Button variant="ghost" size="sm">
            <UserPlus />
            Add person
          </Button>
        }
      />
    </Wrapper>
  );
}

/** People as a team: small cards with face, name, role, last touch and strength; past `max`, "+n more". */
export function peopleStrip(): ReactNode {
  const more: PeopleStripPerson[] = [
    {
      id: "deepak",
      person: { name: "Deepak Kulkarni", hue: "cyan" },
      role: "Director",
      lastTouch: at(-20, 12),
      strength: "Moderate",
    },
    {
      id: "kunal",
      person: { name: "Kunal Pawar" },
      role: "Accounts",
      lastTouch: at(-60, 10),
      strength: "Weak",
    },
    {
      id: "meera",
      person: { name: "Meera Iyer", hue: "pink" },
      role: "Procurement",
    },
  ];
  return (
    <Wrapper className="block p-6">
      <div className="mx-auto flex max-w-reading flex-col gap-8">
        <PeopleStrip people={PEOPLE} now={NOW} />
        <PeopleStrip people={[...PEOPLE, more[0]!]} now={NOW} />
        <PeopleStrip
          people={[...PEOPLE, ...more]}
          now={NOW}
          moreHref="#people"
        />
      </div>
    </Wrapper>
  );
}

/** The side panel's Details: the everyday facts up front, the rare ones under More details, empties left out. */
export function moreDetails(): ReactNode {
  return (
    <Wrapper className="block p-4">
      <div className="mx-auto w-full max-w-panel rounded-card bg-surface p-4">
        <MoreDetails fields={FIELDS} />
      </div>
    </Wrapper>
  );
}
