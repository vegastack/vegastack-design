"use client";

import type { ReactNode } from "react";
import {
  Bell,
  Bot,
  CircleCheck,
  CircleHelp,
  House,
  Lock,
  MoreHorizontal,
  PanelRight,
  Star,
} from "lucide-react";
import { Wrapper } from "./wrapper";
import Shell01Page from "../../../../packages/ui/registry/blocks/shell-01/page";
// Copied INTO apps/docs via `shadcn add @vegastack/shell` (dogfoods the registry) → auto-scanned.
import { BreadcrumbTrail } from "@/components/ui/breadcrumb-cascade";
import { Button } from "@/components/ui/button";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { MembersStack } from "@/components/ui/members-stack";
import {
  ShellBottomBar,
  ShellBottomBarItem,
  ShellTopBar,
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

/** The same frame at a phone's 390px: the places button, Help and the avatar in the top bar. */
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
            icon={<House />}
            label="Home"
            href="#home"
            active
          />
          <ShellBottomBarItem
            icon={<Bell />}
            label="Inbox"
            href="#inbox"
            badge={4}
          />
          <ShellBottomBarItem
            icon={<CircleCheck />}
            label="Tasks"
            href="#tasks"
          />
          <ShellBottomBarItem
            icon={<Bot />}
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

/** One phone record bar: `‹ <parent>`, Watch, ⋯, ▥, Help and the avatar. */
function PhoneRecordBar({ parent, width }: { parent: string; width: string }) {
  return (
    // The shell's own container, so the bar takes its phone shape at this width.
    <div
      className={width}
      style={{ containerName: "shell", containerType: "inline-size" }}
    >
      <ShellTopBar className="rounded-block border border-border">
        <div className="order-1 flex min-w-0 flex-1 items-center">
          {/* The way back takes its natural width, with no cap of its own: it shrinks only when
              the bar is full, and then shows ‹ alone. */}
          <BreadcrumbTrail
            compact
            steps={[
              { label: parent, href: "#parent" },
              { label: "Phoenix Marketcity façade upgrade" },
            ]}
          />
        </div>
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
        <ShellTopBarMore>
          <Button variant="ghost" size="icon-sm" aria-label="More actions">
            <MoreHorizontal />
          </Button>
        </ShellTopBarMore>
        <ShellTopBarPanel>
          <Button variant="ghost" size="icon-sm" aria-label="Show details">
            <PanelRight />
          </Button>
        </ShellTopBarPanel>
        <ShellTopBarAccount>
          <Button variant="ghost" size="icon" aria-label="Help">
            <CircleHelp />
          </Button>
          <PersonAvatar
            person={{ name: "Wren Okafor", hue: "blue" }}
            size="default"
            aria-hidden
          />
        </ShellTopBarAccount>
      </ShellTopBar>
    </div>
  );
}

/**
 * A phone's record bar with ▥: at 390px the way back keeps its whole name ("‹ Projects",
 * "‹ Companies", "‹ Assistant"), the bar draws no divider before ▥, and in a 240px bar the
 * link drops to ‹ alone, still named "Back to …", never a name cut mid-word.
 */
export function shellPhoneRecordBar(): ReactNode {
  return (
    <Wrapper className="flex-col items-center gap-3">
      <PhoneRecordBar parent="Projects" width="w-full max-w-97.5" />
      <PhoneRecordBar parent="Companies" width="w-full max-w-97.5" />
      <PhoneRecordBar parent="Assistant" width="w-full max-w-97.5" />
      <PhoneRecordBar parent="Purchase orders" width="w-full max-w-60" />
    </Wrapper>
  );
}
