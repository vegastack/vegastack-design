"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { FileText, Link2, MoreHorizontal } from "lucide-react";
import { Wrapper } from "./wrapper";
import { FitFrame } from "./record-overview";
import {
  PropertyLabel,
  PropertyList,
  PropertyRow,
  PropertyValue,
} from "@/components/ui/property-list";
import {
  RecordLayout,
  RecordLayoutMain,
  RecordPanel,
  RecordPanelAction,
  RecordPanelItem,
  RecordPanelList,
  RecordPanelProvider,
  RecordPanelSection,
  RecordPanelToggle,
  PageActions,
  PageCopyLinkButton,
  PageFavoriteToggle,
  PageShareButton,
  PageWatchToggle,
} from "@/components/ui/record-layout";
import { RecordPanelSkeleton } from "@/components/ui/record-panel";
import { MembersStack } from "@/components/ui/members-stack";
import { Button } from "@/components/ui/button";
import { ShellTopBar, ShellTopBarTitle } from "@/components/ui/shell";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

/** The task's sections, in the order R4 fixes: Details · Related · Files · Watching. */
function TaskSections() {
  return (
    <>
      <RecordPanelSection value="details" title="Details">
        <PropertyList variant="panel" aria-label="Task details">
          <PropertyRow>
            <PropertyLabel>Status</PropertyLabel>
            <PropertyValue>Todo</PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel>Assignee</PropertyLabel>
            <PropertyValue>Amol Adlakha</PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel>Due</PropertyLabel>
            <PropertyValue className="text-destructive-text">
              Overdue 2w
            </PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel>Priority</PropertyLabel>
            <PropertyValue>Medium</PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel>Space</PropertyLabel>
            <PropertyValue>Dev Ops for App</PropertyValue>
          </PropertyRow>
        </PropertyList>
      </RecordPanelSection>
      <RecordPanelSection
        value="related"
        title="Related"
        count={2}
        action={<RecordPanelAction label="Link a task" />}
      >
        <RecordPanelList>
          <RecordPanelItem
            render={<a href="#related" />}
            icon={<Link2 />}
            detail="Blocks"
          >
            {`#${131}`} Product master export
          </RecordPanelItem>
          <RecordPanelItem
            render={<a href="#related" />}
            icon={<Link2 />}
            detail="Relates"
          >
            {`#${88}`} Datasheet template
          </RecordPanelItem>
        </RecordPanelList>
      </RecordPanelSection>
      <RecordPanelSection
        value="files"
        title="Files"
        count={1}
        action={<RecordPanelAction label="Add file" />}
      >
        <RecordPanelList>
          <RecordPanelItem
            render={<a href="#files" />}
            icon={<FileText />}
            detail="1.2 MB"
          >
            Strada-Urban-Road-90W.pdf
          </RecordPanelItem>
        </RecordPanelList>
      </RecordPanelSection>
      <RecordPanelSection value="watching" title="Watching" count={3}>
        <RecordPanelList>
          <RecordPanelItem>You, Amol and Simran</RecordPanelItem>
        </RecordPanelList>
      </RecordPanelSection>
    </>
  );
}

/** The page bar: where the task lives, then ▥, the bar's only control here (no divider before it). */
function Bar() {
  return (
    <ShellTopBar className="shrink-0">
      <ShellTopBarTitle
        parents={[
          <a key="tasks" href="#tasks">
            Tasks
          </a>,
          <a key="project" href="#project">
            Dev Ops for App
          </a>,
        ]}
      >
        {`#${129}`}
      </ShellTopBarTitle>
      <PageActions panelToggle={<RecordPanelToggle />} />
    </ShellTopBar>
  );
}

/** The work, in reading order, centred in the room the panel leaves. */
function Work() {
  return (
    <div className="mx-auto flex w-full max-w-180 flex-col gap-3">
      <span className="text-xs text-muted-foreground">
        {`Dev Ops for App · #${129}`}
      </span>
      <h2 className="text-2xl font-semibold">
        Technical Datasheet design format
      </h2>
      <p className="text-sm">
        Create a sample TDS PDF and share it for reference. Review the LightUp
        Black DALI-2 family for what Product Master captures today.
      </p>
      <h3 className="pt-3 text-base font-semibold">Activity</h3>
      <p className="text-sm text-muted-foreground">
        Manoj attached a sample PDF for your reference.
      </p>
    </div>
  );
}

/** One record page in a frame: the bar, then the layout filling the rest. */
function RecordFrame({
  width,
  height = 520,
  defaultOpen = true,
}: {
  width?: number;
  height?: number;
  defaultOpen?: boolean;
}) {
  return (
    <RecordPanelProvider
      defaultOpen={defaultOpen}
      shortcut={false}
      // On a phone the named button stands under the header, first in the main column.
      phoneToggle="page"
    >
      <div
        className="flex flex-col overflow-hidden rounded-card border bg-background"
        style={{ width: width ?? "100%", height }}
      >
        <Bar />
        <div className="flex min-h-0 flex-1 flex-col [--page-gutter:--spacing(8)]">
          <div className="flex min-h-0 flex-1 flex-col p-(--page-gutter)">
            <RecordLayout>
              <RecordLayoutMain>
                <Work />
              </RecordLayoutMain>
              <RecordPanel>
                <TaskSections />
              </RecordPanel>
            </RecordLayout>
          </div>
        </div>
      </div>
    </RecordPanelProvider>
  );
}

export function recordLayout(): ReactNode {
  return (
    <Wrapper className="block p-4">
      {/* A laptop's page scaled to the column, so the panel docks as it does in the app. */}
      <FitFrame>
        <RecordFrame />
      </FitFrame>
    </Wrapper>
  );
}

/**
 * The same page at 1440 and 1024: docked and open on load from 1104px (the default `dockAt`, 69rem) of record width; below it,
 * closed, and ▥ floats the panel over the page edge to edge. At a phone's width the Details
 * button opens the sections as a sheet.
 */
export function recordLayoutWidths(): ReactNode {
  return (
    <Wrapper className="block p-4">
      <div className="flex flex-col gap-6">
        {[1440, 1024].map((w) => (
          <figure key={w} className="flex min-w-0 flex-col gap-2">
            <figcaption className="text-xs text-muted-foreground tabular-nums">
              {w}px
            </figcaption>
            {/* Laid out at its real width and scaled to the room, so each page docks or floats
                as it would at that width. */}
            <FitFrame width={w} alwaysScale>
              <RecordFrame height={460} />
            </FitFrame>
          </figure>
        ))}
      </div>
    </Wrapper>
  );
}

/** Tabs in the main column: `RecordLayoutPanels` under the tab row. */
export function recordLayoutTabs(): ReactNode {
  return (
    <Wrapper>
      <RecordLayout className="w-full">
        <RecordLayoutMain>
          <Tabs defaultValue="summary">
            <TabsList>
              <TabsTrigger value="summary">Summary</TabsTrigger>
              <TabsTrigger value="transcript">Transcript</TabsTrigger>
            </TabsList>
            <TabsContent value="summary" className="pt-2 text-sm">
              The team agreed the rollout plan and the next review date.
            </TabsContent>
            <TabsContent value="transcript" className="pt-2 text-sm">
              Transcript…
            </TabsContent>
          </Tabs>
        </RecordLayoutMain>
      </RecordLayout>
    </Wrapper>
  );
}

/**
 * The page bar's actions as typed slots: members · Share · Watch · ☆ · ⋯ · ▥, in that order
 * whatever a page has. Every control ghost and 28px.
 */
export function recordLayoutPageActions(): ReactNode {
  const [watching, setWatching] = React.useState(true);
  const [starred, setStarred] = React.useState(false);
  return (
    <Wrapper className="block">
      <RecordPanelProvider>
        <ShellTopBar className="rounded-block bg-surface" data-surface="">
          <ShellTopBarTitle parents={<a href="#projects">Projects</a>}>
            Q4 range launch
          </ShellTopBarTitle>
          <PageActions
            members={
              <MembersStack
                everyone={{ name: "Acme", kind: "workspace", hue: "purple" }}
                people={[
                  { name: "Asha Chen", hue: "blue" },
                  { name: "Ravi Shah", hue: "green" },
                ]}
              />
            }
            share={<PageShareButton />}
            watch={
              <PageWatchToggle
                pressed={watching}
                onPressedChange={setWatching}
              />
            }
            favorite={
              <PageFavoriteToggle
                pressed={starred}
                onPressedChange={setStarred}
              />
            }
            menu={
              <Button variant="ghost" size="icon-sm" aria-label="More actions">
                <MoreHorizontal />
              </Button>
            }
            panelToggle={<RecordPanelToggle />}
          />
        </ShellTopBar>
      </RecordPanelProvider>
    </Wrapper>
  );
}

/**
 * Share honesty: a page with people to share with opens the Share dialog; a page that has only a
 * link to give copies it with "Copy link", never a "Share" label that copies silently.
 */
export function recordLayoutCopyLink(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch gap-4">
      <ShellTopBar className="rounded-block bg-surface" data-surface="">
        <ShellTopBarTitle parents={<a href="#projects">Projects</a>}>
          Q4 range launch
        </ShellTopBarTitle>
        <PageActions share={<PageShareButton access="shared" />} />
      </ShellTopBar>
      <ShellTopBar className="rounded-block bg-surface" data-surface="">
        <ShellTopBarTitle parents={<a href="#settings">Settings</a>}>
          Analytics
        </ShellTopBarTitle>
        <PageActions
          share={
            <PageCopyLinkButton href="https://example.com/settings/analytics" />
          }
        />
      </ShellTopBar>
    </Wrapper>
  );
}

export function recordPanelSkeleton(): ReactNode {
  return (
    <Wrapper>
      <div aria-busy className="w-full max-w-72">
        <RecordPanelSkeleton rows={6} />
      </div>
    </Wrapper>
  );
}
