"use client";

import type { ReactNode } from "react";
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  Clock,
  Component,
  Flag,
  Folder,
  Plus,
  Timer,
  UserRound,
  X,
} from "lucide-react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item";
import { PriorityIcon } from "@/components/ui/priority-icon";
import {
  PropertyLabel,
  PropertyList,
  PropertyRow,
  PropertySection,
  PropertyValue,
} from "@/components/ui/property-list";
import {
  ActionList,
  ActionListChips,
  ActionListItem,
  ActionListSkeleton,
  PropertyClamp,
  PropertyListSkeleton,
  PropertyPerson,
  PropertySectionSkeleton,
  RecordDetailsSectionSkeleton,
  RecordDetailsAction,
  RecordDetails,
  RecordDetailsSection,
} from "@/components/ui/record-details";
import { MembersStack } from "@/components/ui/members-stack";
import { RecordChip } from "@/components/ui/record-chip";
import { WorkflowIcon } from "@/components/ui/workflow-icon";

// One person, one hue: Asha is blue wherever she appears (Created by, Participants).
const PEOPLE = [
  { name: "Asha Rao", email: "asha@acme.com", hue: "blue" },
  { name: "Dev Menon", email: "dev@acme.com", hue: "green" },
  { name: "Lena Ortiz", email: "lena@acme.com", hue: "orange" },
  { name: "Northwind FM leads", hue: "purple" },
  { name: "Yuki Tan", email: "yuki@acme.com", hue: "pink" },
  { name: "Omar Haddad", email: "omar@acme.com", hue: "cyan" },
  { name: "Ines Costa", hue: "red" },
] as const;

function Details() {
  return (
    <RecordDetailsSection title="Details">
      <PropertyList variant="inline" aria-label="Meeting details">
        <PropertyRow>
          <PropertyLabel icon={<Component />}>Type</PropertyLabel>
          <PropertyValue>Client call</PropertyValue>
        </PropertyRow>
        <PropertyRow>
          <PropertyLabel icon={<Timer />}>Duration</PropertyLabel>
          <PropertyValue>42 min</PropertyValue>
        </PropertyRow>
        <PropertyRow>
          <PropertyLabel icon={<UserRound />}>Created by</PropertyLabel>
          <PropertyValue>
            <PropertyPerson name="Asha Rao" hue="blue" />
          </PropertyValue>
        </PropertyRow>
        <PropertyRow>
          <PropertyLabel icon={<Clock />}>Created at</PropertyLabel>
          <PropertyValue>25 Sep, 10:30</PropertyValue>
        </PropertyRow>
      </PropertyList>
      <PropertySection title="Participants">
        <MembersStack people={PEOPLE} label="Participants" />
      </PropertySection>
      <PropertySection title="Linked to">
        <RecordChip icon={<Building2 />} value="Acme Industries" />
        <RecordChip icon={<Folder />} value="Plant 2 retrofit" />
      </PropertySection>
      <PropertySection title="Notes">
        <PropertyClamp>
          The company wants the retrofit quote split into two phases, with the
          first phase covering the compressors only. Finance needs the revised
          numbers before the Thursday review, and the site team asked for a
          walkthrough the week after.
        </PropertyClamp>
      </PropertySection>
    </RecordDetailsSection>
  );
}

function Actions() {
  return (
    <>
      <RecordDetailsSection
        title="Tasks from this meeting"
        count={2}
        action={
          <RecordDetailsAction
            label="View in all tasks"
            icon={<ArrowUpRight />}
          />
        }
      >
        <ActionList>
          <ActionListItem render={<button type="button" />}>
            <WorkflowIcon group="started" size="sm" />
            <ItemContent className="min-w-0">
              <ItemTitle>Send the phase 1 quote</ItemTitle>
              <ItemDescription className="flex items-center gap-1.5">
                Asha Rao · 30 Sep
                <PriorityIcon priority="high" size="xs" />
              </ItemDescription>
            </ItemContent>
          </ActionListItem>
          <ActionListItem render={<button type="button" />}>
            <WorkflowIcon group="unstarted" size="sm" />
            <ItemContent className="min-w-0">
              <ItemTitle>Book the site walkthrough</ItemTitle>
              <ItemDescription className="flex items-center gap-1.5">
                Dev Menon · No due date
                <PriorityIcon priority="none" size="xs" />
              </ItemDescription>
            </ItemContent>
          </ActionListItem>
        </ActionList>
      </RecordDetailsSection>
      <RecordDetailsSection
        title="Action items"
        count={1}
        action={<Button size="xs">Create 1 task</Button>}
      >
        <ActionList>
          <ActionListItem>
            <Checkbox aria-label="Select Share the revised numbers" />
            <ItemContent className="min-w-0">
              <ItemTitle>Share the revised numbers with finance</ItemTitle>
              <ActionListChips>
                <Button variant="ghost" size="xs">
                  <UserRound data-icon="inline-start" />
                  Assignee
                </Button>
                <Button variant="ghost" size="xs">
                  <CalendarDays data-icon="inline-start" />
                  Due
                </Button>
                <Button variant="ghost" size="xs">
                  <Flag data-icon="inline-start" />
                  Priority
                </Button>
              </ActionListChips>
            </ItemContent>
            <Button variant="ghost" size="icon-xs" aria-label="Dismiss">
              <X />
            </Button>
          </ActionListItem>
        </ActionList>
      </RecordDetailsSection>
    </>
  );
}

export function recordDetails(): ReactNode {
  return (
    <Wrapper>
      <div className="w-80">
        <RecordDetails>
          <Details />
        </RecordDetails>
      </div>
    </Wrapper>
  );
}

export function recordDetailsActions(): ReactNode {
  return (
    <Wrapper>
      <div className="w-80">
        <RecordDetails>
          <Actions />
        </RecordDetails>
      </div>
    </Wrapper>
  );
}

export function recordDetailsSkeleton(): ReactNode {
  return (
    <Wrapper>
      <div className="flex w-80 flex-col gap-4">
        <RecordDetails>
          <RecordDetailsSectionSkeleton>
            <PropertyListSkeleton rows={4} />
          </RecordDetailsSectionSkeleton>
          <PropertySectionSkeleton chips={2} />
        </RecordDetails>
        <RecordDetails>
          <RecordDetailsSectionSkeleton>
            <ActionListSkeleton rows={2} />
          </RecordDetailsSectionSkeleton>
        </RecordDetails>
      </div>
    </Wrapper>
  );
}

export function recordDetailsEmpty(): ReactNode {
  return (
    <Wrapper>
      <div className="w-80">
        <RecordDetails>
          {/* Nothing in a section: one quiet line, its title and its action (R4). */}
          <RecordDetailsSection
            title="Tasks from this meeting"
            count={0}
            action={<RecordDetailsAction label="Add task" icon={<Plus />} />}
          />
          <RecordDetailsSection title="Action items" count={0} />
        </RecordDetails>
      </div>
    </Wrapper>
  );
}

/** Sections that fold from their title; the empty one is its header alone. */
export function recordDetailsCollapsible(): ReactNode {
  return (
    <Wrapper className="block">
      <div className="mx-auto flex w-full max-w-sm flex-col gap-4">
        <RecordDetailsSection
          collapsible
          headingLevel="h3"
          title="Attachments"
          count={2}
          action={
            <RecordDetailsAction label="Add attachment" icon={<Plus />} />
          }
        >
          <p className="text-sm text-muted-foreground">
            pricing-q4.pdf · brief.docx
          </p>
        </RecordDetailsSection>
        <RecordDetailsSection
          collapsible
          headingLevel="h3"
          title="Related"
          count={0}
          action={<RecordDetailsAction label="Add related" icon={<Plus />} />}
        />
      </div>
    </Wrapper>
  );
}
