"use client";

import type { ReactNode } from "react";
import {
  CalendarDays,
  CircleCheck,
  FileText,
  Mail,
  Plane,
  Receipt,
} from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/preview-card` (dogfoods the registry) → auto-scanned.
import {
  PreviewCard,
  PreviewCardGrid,
  PreviewCardSkeleton,
} from "@/components/ui/preview-card";
import { MiniChart } from "@/components/ui/mini-chart";
import { MiniDoc } from "@/components/ui/mini-doc";
import { MiniList } from "@/components/ui/mini-list";
import { Button } from "@/components/ui/button";

const slots = (
  <MiniList
    items={[
      { title: "Mon, 11:00 AM", meta: "1 hour", icon: <CalendarDays /> },
      { title: "Tue, 1:00 PM", meta: "1 hour", icon: <CalendarDays /> },
      { title: "Wed, 9:00 AM", meta: "1 hour", icon: <CalendarDays /> },
      { title: "Thu, 2:00 PM", meta: "1 hour", icon: <CalendarDays /> },
    ]}
  />
);

const today = (
  <MiniList
    items={[
      { title: "Standup", meta: "9:00", icon: <CalendarDays /> },
      { title: "Design review", meta: "10:00", icon: <CalendarDays /> },
      { title: "Lunch with Asha", meta: "12:30", icon: <CalendarDays /> },
      { title: "Site visit", meta: "3:00", icon: <CalendarDays /> },
    ]}
  />
);

const replies = (
  <MiniList
    variant="stack"
    tag="Urgent"
    items={[
      {
        title: "Can you sign the Bay 3 quote by noon?",
        meta: "Priya Shah",
        from: { name: "Priya Shah", hue: "purple" },
      },
      { title: "Site visit moved" },
      { title: "Invoice 2041" },
    ]}
  />
);

const tasks = (
  <MiniList
    items={[
      { title: "Send the Bay 3 quote", meta: "Today", done: false },
      { title: "Book the site visit", meta: "Thu", done: false },
      { title: "Confirm fixture count", done: true },
      { title: "Share the lighting plan", done: true },
    ]}
  />
);

/** The gallery: the mini previews, all fed real-looking data. */
export function previewCard(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <PreviewCardGrid columns={3}>
        <PreviewCard
          title="Today"
          description="4 meetings, a free hour at 11"
          href="#today"
          preview={today}
        />
        <PreviewCard
          title="Your work"
          description="2 due today, 2 done"
          href="#work"
          preview={tasks}
        />
        <PreviewCard
          title="Sales"
          description="Won this month, by week"
          href="#sales"
          preview={
            <MiniChart
              type="sparkline"
              data={[12, 18, 15, 22, 21, 30, 34]}
              headline="$48.2k"
              caption="+12% this week"
              tone="positive"
            />
          }
        />
        <PreviewCard
          title="Lighting proposal"
          description="Edited by Asha 2 hours ago"
          href="#proposal"
          preview={
            <MiniDoc
              kicker="Library · Proposals"
              title="Warm white for the east wing"
              excerpt="The client wants a calmer lobby. We keep 3000K throughout and dim the corridor to 40% after eight."
            />
          }
        />
        <PreviewCard
          title="Scout"
          description="Finds what is overdue and chases it"
          href="#scout"
          preview={
            <MiniList
              items={[
                { title: "Invoice 2041", meta: "12 days", icon: <Receipt /> },
                { title: "Invoice 2038", meta: "9 days", icon: <Receipt /> },
                { title: "Invoice 2035", meta: "4 days", icon: <Receipt /> },
              ]}
            />
          }
        />
        <PreviewCard
          title="Bay 3 space"
          description="5 people and 2 agents"
          href="#bay-3"
          preview={
            <MiniList
              items={[
                {
                  title: "Asha Rao",
                  meta: "Lead",
                  from: { name: "Asha Rao", hue: "green" },
                },
                {
                  title: "Priya Shah",
                  from: { name: "Priya Shah", hue: "purple" },
                },
                {
                  title: "Scout",
                  meta: "Agent",
                  from: { name: "Scout", kind: "agent" },
                },
              ]}
            />
          }
        />
      </PreviewCardGrid>
    </Wrapper>
  );
}

/** Featured cards: the words on the left, the preview on the right, one action. */
export function previewCardFeatured(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <PreviewCardGrid columns={2}>
        <PreviewCard
          layout="side"
          title="Emails to answer"
          description="What needs a reply, sorted by urgency"
          href="#emails"
          preview={replies}
        />
        <PreviewCard
          layout="side"
          title="Travel watcher"
          description="Upcoming trips, flights and changes"
          href="#travel"
          preview={
            <MiniList
              items={[
                { title: "BLR to SIN", meta: "On time", icon: <Plane /> },
                { title: "SIN to HKG", meta: "Gate C4", icon: <Plane /> },
                { title: "HKG to BLR", meta: "Fri", icon: <Plane /> },
              ]}
            />
          }
        />
        <PreviewCard
          layout="side"
          size="lg"
          span={2}
          title="Calendar scheduler"
          description="Free slots this week, ready to offer"
          href="#scheduler"
          preview={slots}
          action={
            <Button variant="secondary" size="sm">
              Use template
            </Button>
          }
        />
      </PreviewCardGrid>
    </Wrapper>
  );
}

/**
 * Personality: serif for a Library document only (R3). One presence mark per card: `live` beside
 * the title when the preview has no face (an agent editing a document), else the working faces.
 */
export function previewCardAccents(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <PreviewCardGrid columns={3}>
        <PreviewCard
          accent="serif"
          live
          liveLabel="Pixel is editing"
          title="Fixture care guide"
          description="Library · Pixel is editing"
          href="#fixture-care"
          preview={
            <MiniDoc
              kicker="Library"
              title="Fixture care guide"
              excerpt="How to clean, store and re-lamp every fixture we sell."
            />
          }
        />
        <PreviewCard
          title="Agents at work"
          description="Ledger, Scout and Pixel"
          href="#agents"
          preview={
            <MiniList
              items={[
                {
                  title: "Ledger",
                  meta: "Working",
                  from: { name: "Ledger", kind: "agent" },
                },
                {
                  title: "Scout",
                  meta: "Thinking",
                  from: { name: "Scout", kind: "agent" },
                },
                {
                  title: "Pixel",
                  meta: "Writing",
                  from: { name: "Pixel", kind: "agent" },
                },
              ]}
            />
          }
        />
        <PreviewCard
          title="Pipeline"
          description="Lead to won, this quarter"
          href="#pipeline"
          preview={
            <MiniChart
              type="bars"
              data={[42, 31, 19, 11]}
              headline="11"
              caption="won of 42 leads"
            />
          }
        />
      </PreviewCardGrid>
    </Wrapper>
  );
}

/** Charts: a ring, bars and a trend with bad news. */
export function previewCardCharts(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <PreviewCardGrid columns={3} gap="md">
        <PreviewCard
          title="East wing project"
          description="18 of 25 milestones"
          href="#project"
          preview={
            <MiniChart
              type="ring"
              value={0.72}
              headline="72%"
              caption="on track"
              tone="accent"
            />
          }
        />
        <PreviewCard
          title="Deals won"
          description="By month"
          href="#won"
          preview={
            <MiniChart
              type="bars"
              metric="deals-won"
              data={[3, 5, 4, 6, 5, 8]}
              headline="8"
              caption="in December"
            />
          }
        />
        <PreviewCard
          title="Response time"
          description="Median first reply"
          href="#response"
          preview={
            <MiniChart
              type="sparkline"
              data={[2.1, 2.4, 2.2, 2.9, 3.4, 3.8]}
              headline="3.8h"
              caption="+0.4h this week"
              tone="negative"
            />
          }
        />
      </PreviewCardGrid>
    </Wrapper>
  );
}

/** Starters with icons as their preview, a button card and a static card. */
export function previewCardStarters(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <PreviewCardGrid columns={4} gap="md">
        <PreviewCard
          title="Daily todo"
          description="What's left today, every morning"
          href="#starter"
          preview={tasks}
        />
        <PreviewCard
          title="Expense filer"
          description="Receipts from your inbox, itemised"
          href="#starter"
          preview={
            <MiniList
              items={[
                { title: "Uber · ₹640", icon: <Receipt /> },
                { title: "Hotel Ibis · ₹5,200", icon: <Receipt /> },
                { title: "Flight BLR–SIN", icon: <Plane /> },
              ]}
            />
          }
        />
        <PreviewCard
          title="Meeting notes"
          description="Notes and follow-ups from today"
          href="#starter"
          preview={
            <MiniList
              items={[
                { title: "Notes · Design review", icon: <FileText /> },
                { title: "Follow-up to Priya", icon: <Mail /> },
                { title: "3 tasks created", icon: <CircleCheck /> },
              ]}
            />
          }
        />
        <PreviewCard
          title="Blank page"
          description="Start from scratch"
          preview={<MiniDoc title="Untitled" />}
        />
      </PreviewCardGrid>
    </Wrapper>
  );
}

/** Skeletons: the same height as the cards, so nothing shifts. */
export function previewCardSkeleton(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <PreviewCardGrid columns={3}>
        <PreviewCardSkeleton />
        <PreviewCardSkeleton />
        <PreviewCardSkeleton />
      </PreviewCardGrid>
    </Wrapper>
  );
}

/** MOT-20: point at a card; its background fill changes and nothing else does. */
export function previewCardHover(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <PreviewCardGrid columns={3}>
        <PreviewCard
          title="Today"
          description="4 meetings, a site visit at 3:00"
          href="#today"
          preview={today}
        />
        <PreviewCard
          title="Inbox"
          description="3 replies waiting on you"
          href="#inbox"
          preview={replies}
        />
        <PreviewCard
          title="Tasks"
          description="2 due today"
          href="#tasks"
          preview={tasks}
        />
      </PreviewCardGrid>
    </Wrapper>
  );
}
