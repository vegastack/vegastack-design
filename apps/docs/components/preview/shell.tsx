"use client";

import type { ReactNode } from "react";
import {
  Bell,
  ChevronLeft,
  CircleHelp,
  Lock,
  Menu,
  MoreHorizontal,
  PanelRight,
  Search,
  Star,
} from "lucide-react";
import { Wrapper } from "./wrapper";
import Shell01Page from "../../../../packages/ui/registry/blocks/shell-01/page";
// Copied INTO apps/docs via `shadcn add @vegastack/shell` (dogfoods the registry) → auto-scanned.
import { Button } from "@/components/ui/button";
import { MembersStack } from "@/components/ui/members-stack";
import {
  ShellBottomBar,
  ShellBottomBarItem,
  ShellTopBar,
  ShellTopBarActions,
  ShellTopBarStart,
  ShellTopBarAccount,
  ShellTopBarFavorite,
  ShellTopBarLabel,
  ShellTopBarMore,
  ShellTopBarMembers,
  ShellTopBarPanel,
  ShellTopBarShare,
  ShellTopBarTitle,
  ShellTopBarWatch,
} from "@/components/ui/shell";
import { MODULE_ICONS } from "@/lib/module-icons";

/** The whole frame, in a preview box: global bar, rail, column, top bar and page; a task opens in a peek. */
export function shell(): ReactNode {
  return (
    <Wrapper
      className="block h-160 overflow-hidden p-0"
      style={{ contain: "paint" }}
    >
      <Shell01Page fill="parent" />
    </Wrapper>
  );
}

/** The same frame at a phone's 390px: the menu's circle, the page's large title, the actions' capsule. */
export function shellPhone(): ReactNode {
  return (
    <Wrapper className="justify-center p-0">
      <div
        className="h-160 w-97.5 overflow-hidden border-x border-border"
        style={{ contain: "paint" }}
      >
        <Shell01Page fill="parent" />
      </div>
    </Wrapper>
  );
}

/** The phone's bottom bar: a tab you are on, a count, and a dot for something new with no number. */
export function shellBottomBar(): ReactNode {
  return (
    <Wrapper className="justify-center p-0">
      <div
        className="relative h-40 w-97.5 max-w-full overflow-hidden border-x border-border"
        style={{ contain: "paint" }}
      >
        <ShellBottomBar label="Example" className="absolute">
          <ShellBottomBarItem
            icon={<MODULE_ICONS.home />}
            label="Home"
            href="#home"
            active
          />
          <ShellBottomBarItem
            icon={<MODULE_ICONS.inbox />}
            label="Inbox"
            href="#inbox"
            badge={4}
          />
          <ShellBottomBarItem
            icon={<MODULE_ICONS.tasks />}
            label="Tasks"
            href="#tasks"
          />
          <ShellBottomBarItem
            icon={<MODULE_ICONS.agents />}
            label="Agents"
            href="#agents"
            dot
          />
        </ShellBottomBar>
      </div>
    </Wrapper>
  );
}

function Bar() {
  return (
    <ShellTopBar className="rounded-block border border-border">
      <ShellTopBarMore>
        <Button variant="ghost" size="icon-sm" aria-label="More">
          <MoreHorizontal />
        </Button>
      </ShellTopBarMore>
      <ShellTopBarFavorite>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Favourite"
          aria-pressed={false}
        >
          <Star />
        </Button>
      </ShellTopBarFavorite>
      <ShellTopBarWatch>
        <Button variant="ghost" size="icon-sm" aria-label="Watch" aria-pressed>
          <Bell />
        </Button>
      </ShellTopBarWatch>
      <ShellTopBarShare>
        <Button variant="ghost" size="sm">
          <Lock />
          <ShellTopBarLabel>Share</ShellTopBarLabel>
        </Button>
      </ShellTopBarShare>
      <ShellTopBarMembers>
        <MembersStack
          total={23}
          people={[
            { name: "Asha Chen", hue: "blue", active: true },
            { name: "Ravi Shah", hue: "green" },
            { name: "Kavya Iyer", hue: "orange" },
          ]}
        />
      </ShellTopBarMembers>
      <ShellTopBarTitle parents={<a href="#library">Library</a>}>
        Q3 pricing review
      </ShellTopBarTitle>
    </ShellTopBar>
  );
}

/** The top bar's fixed order, written in reverse on purpose, at a wide and a narrow width. */
export function shellTopBar(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch gap-4">
      <Bar />
      <div className="max-w-sm">
        <Bar />
      </div>
    </Wrapper>
  );
}

/**
 * The divider before ▥ is drawn only between two present groups: Share and ▥ (top), Share alone
 * with an empty panel slot (no divider), and ▥ alone (no divider).
 */
export function shellTopBarDivider(): ReactNode {
  const share = (
    <ShellTopBarShare>
      <Button variant="ghost" size="sm">
        <Lock />
        <ShellTopBarLabel>Share</ShellTopBarLabel>
      </Button>
    </ShellTopBarShare>
  );
  const panel = (
    <ShellTopBarPanel>
      <Button variant="ghost" size="icon-sm" aria-label="Show details">
        <PanelRight />
      </Button>
    </ShellTopBarPanel>
  );
  return (
    <Wrapper className="flex-col items-stretch gap-4">
      <ShellTopBar className="rounded-block bg-surface" data-surface="">
        <ShellTopBarTitle>Share and the panel toggle</ShellTopBarTitle>
        {share}
        {panel}
      </ShellTopBar>
      <ShellTopBar className="rounded-block bg-surface" data-surface="">
        <ShellTopBarTitle>Share, an empty panel slot</ShellTopBarTitle>
        {share}
        <ShellTopBarPanel>
          <div className="flex items-center">
            <span />
          </div>
        </ShellTopBarPanel>
      </ShellTopBar>
      <ShellTopBar className="rounded-block bg-surface" data-surface="">
        <ShellTopBarTitle>The panel toggle alone</ShellTopBarTitle>
        {panel}
      </ShellTopBar>
    </Wrapper>
  );
}

/** One phone bar in the shell's own container, over rows that pass under its glass. */
function PhoneBar({ children }: { children: ReactNode }) {
  return (
    <div
      className="h-60 w-full max-w-97.5 overflow-y-auto overscroll-contain rounded-card border border-border bg-background no-scrollbar"
      style={{ containerName: "shell", containerType: "inline-size" }}
    >
      {children}
      <div className="flex flex-col gap-3 px-4 py-3 text-sm">
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i}>Phoenix Marketcity façade upgrade, step {i + 1}</p>
        ))}
      </div>
    </div>
  );
}

const barMore = (
  <ShellTopBarMore>
    <Button variant="ghost" size="icon-sm" aria-label="More actions">
      <MoreHorizontal />
    </Button>
  </ShellTopBarMore>
);

/**
 * The bar at phone width, in its two forms: a root page's (the menu's glass circle, the actions'
 * capsule, the page's own large title under them) and a pushed page's (the way back, the title
 * centred). A long title is cut short between the two; the glass blurs what scrolls under it.
 */
export function shellPhoneBar(): ReactNode {
  return (
    <Wrapper className="flex-col items-center gap-4">
      <PhoneBar>
        <ShellTopBar className="sticky top-0 z-10">
          <ShellTopBarStart>
            <Button variant="ghost" size="icon-lg" aria-label="Open menu">
              <Menu />
            </Button>
          </ShellTopBarStart>
          <ShellTopBarTitle headingShown>Agents</ShellTopBarTitle>
          <ShellTopBarActions>
            <ShellTopBarMore>
              <Button variant="ghost" size="icon-sm" aria-label="Search">
                <Search />
              </Button>
            </ShellTopBarMore>
            <ShellTopBarAccount>
              <Button variant="ghost" size="icon" aria-label="Help">
                <CircleHelp />
              </Button>
            </ShellTopBarAccount>
          </ShellTopBarActions>
        </ShellTopBar>
        <h2 className="px-4 pt-3 text-[1.875rem]/9 font-bold tracking-tight">
          Agents
        </h2>
      </PhoneBar>
      <PhoneBar>
        <ShellTopBar phone="pushed" className="sticky top-0 z-10">
          <ShellTopBarStart>
            <Button
              variant="ghost"
              size="icon-lg"
              aria-label="Back to Settings"
            >
              <ChevronLeft />
            </Button>
          </ShellTopBarStart>
          <ShellTopBarTitle>Models and keys</ShellTopBarTitle>
          <ShellTopBarActions>{barMore}</ShellTopBarActions>
        </ShellTopBar>
      </PhoneBar>
      <PhoneBar>
        <ShellTopBar phone="pushed" className="sticky top-0 z-10">
          <ShellTopBarStart>
            <Button
              variant="ghost"
              size="icon-lg"
              aria-label="Back to Projects"
            >
              <ChevronLeft />
            </Button>
          </ShellTopBarStart>
          <ShellTopBarTitle>Phoenix Marketcity façade upgrade</ShellTopBarTitle>
          <ShellTopBarActions>
            <ShellTopBarWatch>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Watch"
                aria-pressed={false}
              >
                <Bell />
              </Button>
            </ShellTopBarWatch>
            {barMore}
          </ShellTopBarActions>
        </ShellTopBar>
      </PhoneBar>
    </Wrapper>
  );
}
