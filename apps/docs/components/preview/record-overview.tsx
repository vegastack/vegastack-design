"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { FileText, MoreHorizontal, Plus, Presentation } from "lucide-react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { MembersStack } from "@/components/ui/members-stack";
import { MiniStages } from "@/components/ui/mini-stages";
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
  { id: "priya", person: PRIYA, role: "Purchase head", strength: 4 },
  { id: "ravi", person: RAVI, role: "Site engineer", strength: 3 },
  {
    id: "kiran",
    person: { name: "Kiran Patil", hue: "orange" },
    role: "Architect",
    strength: 2,
  },
  {
    id: "nitin",
    person: { name: "Nitin Shah", hue: "purple" },
    role: "Director",
    strength: 1,
  },
];

const FIELDS: MoreDetailsField[] = [
  {
    id: "owner",
    label: "Owner",
    essential: true,
    value: (
      <span className="flex min-w-0 items-center gap-2">
        <PersonAvatar person={PRIYA} size="xs" aria-hidden />
        <span className="truncate">Priya Deshpande</span>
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
  { id: "tier", label: "Tier", essential: true, value: "A" },
  {
    id: "website",
    label: "Website",
    essential: true,
    value: (
      <a href="#website" className="text-info-text no-underline">
        abc.in
      </a>
    ),
  },
  { id: "phone", label: "Phone", essential: true, value: "020 2612 3456" },
  { id: "industry", label: "Industry", value: "Electrical contracting" },
  { id: "size", label: "Size", value: "51–200 people" },
  { id: "founded", label: "Founded", value: "2009" },
  {
    id: "address",
    label: "Address",
    value: "Plot 14, Baner Road, Pune 411045",
  },
  {
    id: "gstin",
    label: "GSTIN",
    value: <span className="font-mono text-sm">27AABCA1234F1Z5</span>,
  },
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

const STAGES = ["Lead", "Qualified", "Quote", "Negotiation", "Won"];

function DealCard({
  title,
  description,
  current,
}: {
  title: string;
  description: string;
  current: number;
}) {
  return (
    <PreviewCard
      title={title}
      description={description}
      href="#deal"
      preview={
        <MiniStages
          stages={STAGES}
          current={current}
          label={`${STAGES[current]}, stage ${current + 1} of ${STAGES.length}`}
        />
      }
    />
  );
}

/** The company's Overview column: Brief → Up next → Deals → People → Recent (L21). */
function CompanyOverview({ settle = true }: { settle?: boolean }) {
  return (
    <RecordOverview settle={settle}>
      <CompanyBrief />
      <RecordOverviewSection title="Up next">
        <UpNext items={UP_NEXT} now={NOW} seeAllHref="#work" />
      </RecordOverviewSection>
      <RecordOverviewSection title="Deals" count={2}>
        <PreviewCardGrid columns={2} gap="md">
          <DealCard
            title="ABC – Metro Depot"
            description={"₹8,40,000 · Negotiation · closes\u00a030\u00a0Dec"}
            current={3}
          />
          <DealCard
            title="ABC – Airport T2 façade"
            description={"₹19,20,000 · Quote · closes\u00a022\u00a0Jan"}
            current={2}
          />
        </PreviewCardGrid>
      </RecordOverviewSection>
      <RecordOverviewSection title="People" count={4}>
        <PeopleStrip people={PEOPLE} />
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
function CompanyBar() {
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
        ABC Contractors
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
 * A company record built to the one record anatomy (L21): the header (title, one line, four
 * tabs), the Overview column, and the side panel with its essentials and "More details".
 */
export function CompanyRecord({ settle = true }: { settle?: boolean }) {
  return (
    <RecordPanelProvider dockAt={74} shortcut={false}>
      <div
        data-slot="company-record"
        className="flex flex-col overflow-hidden rounded-card border bg-background"
      >
        <CompanyBar />
        <div className="flex min-h-0 flex-1 flex-col p-8 max-sm:p-4">
          <RecordLayout>
            <RecordLayoutMain>
              <div className="mx-auto flex w-full max-w-reading flex-col gap-8">
                <RecordHeader
                  title="ABC Contractors"
                  description="Contractor · Pune"
                  primary={
                    <Button size="sm">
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
                <CompanyOverview settle={settle} />
              </div>
            </RecordLayoutMain>
            <RecordPanel>
              <RecordPanelDetails>
                <MoreDetails fields={FIELDS} />
              </RecordPanelDetails>
            </RecordPanel>
          </RecordLayout>
        </div>
      </div>
    </RecordPanelProvider>
  );
}

/**
 * Lays a 1280px page out at its real width and scales it to the room it has, so the side panel
 * docks as it would on a laptop. Under 640px of room it is the phone layout, unscaled, unless
 * `alwaysScale` (a side-by-side comparison, where both pages must be drawn at the same width).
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

/** Up next with nothing planned. */
export function upNextEmpty(): ReactNode {
  return (
    <Wrapper className="block p-6">
      <UpNext items={[]} now={NOW} />
    </Wrapper>
  );
}

/** People: faces, roles and one quiet strength meter each; past `max`, a "+n" face. */
export function peopleStrip(): ReactNode {
  return (
    <Wrapper className="block p-6">
      <div className="mx-auto flex max-w-reading flex-col gap-6">
        <PeopleStrip people={PEOPLE} />
        <PeopleStrip
          people={[
            ...PEOPLE,
            {
              id: "deepak",
              person: { name: "Deepak Kulkarni", hue: "cyan" },
              role: "Director",
            },
            { id: "kunal", person: { name: "Kunal Pawar" }, role: "Accounts" },
          ]}
          max={4}
          moreHref="#people"
        />
      </div>
    </Wrapper>
  );
}

/** The side panel's Details: five essentials, the rest under More details, empties left out. */
export function moreDetails(): ReactNode {
  return (
    <Wrapper className="block p-6">
      <div className="mx-auto w-panel rounded-card bg-surface p-4">
        <MoreDetails fields={FIELDS} />
      </div>
    </Wrapper>
  );
}
