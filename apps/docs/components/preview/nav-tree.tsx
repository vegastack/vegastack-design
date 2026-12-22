"use client";

import { useState, type ReactNode } from "react";
import {
  CalendarDays,
  Clock,
  LayoutDashboard,
  Library,
  ListChecks,
  MoreHorizontal,
  Plus,
  Settings2,
  Star,
} from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/nav-tree` (dogfoods the registry) → auto-scanned.
import { Button } from "@/components/ui/button";
import { PlaceIcon } from "@/components/ui/place-icon";
import { NavTree, NavTreeItem, NavTreeSection } from "@/components/ui/nav-tree";
import { ProjectRing } from "@/components/ui/project-ring";
import { StatusGlyph } from "@/components/ui/status-glyph";

function HomeColumn({ size }: { size?: "default" | "touch" | "drawer" }) {
  return (
    <nav
      aria-label={size === "touch" ? "Home (touch)" : "Home"}
      className="w-60 rounded-card border border-border bg-sidebar px-2 py-2 text-sidebar-foreground"
    >
      <NavTree size={size}>
        <NavTreeSection>
          <NavTreeItem
            label="Overview"
            icon={<LayoutDashboard />}
            href="#overview"
          />
        </NavTreeSection>
        <NavTreeSection label="Favourites">
          <NavTreeItem label="Launch plan" icon={<Star />} href="#launch" />
        </NavTreeSection>
        <NavTreeSection
          label="Work"
          action={
            <Button variant="ghost" size="icon-xs" aria-label="New view">
              <Plus />
            </Button>
          }
        >
          <NavTreeItem
            label="Tasks"
            icon={<ListChecks />}
            count={17}
            href="#tasks"
            defaultOpen
            action={
              <Button variant="ghost" size="icon-xs" aria-label="Tasks menu">
                <MoreHorizontal />
              </Button>
            }
          >
            <NavTreeItem label="My tasks" count={12} href="#mine" active />
            <NavTreeItem label="Created by me" count={5} href="#created" />
            <NavTreeItem label="Overdue" count={3} href="#overdue" />
          </NavTreeItem>
          <NavTreeItem
            label="Meetings"
            icon={<CalendarDays />}
            href="#meetings"
          >
            <NavTreeItem label="Upcoming" href="#upcoming" />
            <NavTreeItem label="Recordings" href="#recordings" />
          </NavTreeItem>
          <NavTreeItem label="Library" icon={<Library />} href="#library" />
        </NavTreeSection>
        <NavTreeSection label="Recent">
          <NavTreeItem
            label="Pricing review"
            icon={<Clock />}
            href="#pricing"
          />
        </NavTreeSection>
      </NavTree>
    </nav>
  );
}

/** Home's column: sections, a parent with its views one step in, counts and the current view. */
export function navTree(): ReactNode {
  return (
    <Wrapper className="items-start">
      <HomeColumn />
    </Wrapper>
  );
}

/** The touch size: 44px rows for a phone sheet. */
export function navTreeTouch(): ReactNode {
  return (
    <Wrapper className="items-start">
      <HomeColumn size="touch" />
    </Wrapper>
  );
}

/** A phone's navigation drawer: 52px rows, 44px for the ones nested under them. */
export function navTreeDrawer(): ReactNode {
  return (
    <Wrapper className="items-start">
      <HomeColumn size="drawer" />
    </Wrapper>
  );
}

const SPACES = [
  { id: "everyone", name: "Everyone", icon: "building-complex", hue: "blue" },
  { id: "launch", name: "Launch", icon: "rocket", hue: "purple" },
  { id: "purchase", name: "Purchase", icon: "receipt", hue: "green" },
  { id: "field", name: "Field service", icon: "hard-hat", hue: "orange" },
  { id: "design", name: "Design", icon: "palette", hue: "magenta" },
] as const;

/**
 * Stable order (L34): open a space and it moves to the top of Recent — but only once the pointer
 * leaves the list; while you are in it, nothing moves. Everyone is pinned.
 */
export function navTreeStable(): ReactNode {
  return <StableColumn />;
}

function StableColumn() {
  const [recent, setRecent] = useState<string[]>([
    "launch",
    "purchase",
    "field",
    "design",
  ]);
  const [current, setCurrent] = useState("launch");
  const visit = (id: string) => {
    setCurrent(id);
    setRecent((list) => [id, ...list.filter((item) => item !== id)]);
  };
  const space = (id: string) => SPACES.find((item) => item.id === id)!;
  return (
    <Wrapper className="items-start">
      <nav
        aria-label="Spaces"
        className="w-60 rounded-card bg-sidebar px-2 py-2 text-sidebar-foreground"
      >
        <NavTree>
          <NavTreeSection label="Recent spaces">
            <NavTreeItem
              key="everyone"
              pinned
              label="Everyone"
              icon={
                <PlaceIcon
                  kind="space"
                  icon={{ kind: "icon", name: "building-complex" }}
                  hue="blue"
                  size="2xs"
                />
              }
              active={current === "everyone"}
              onClick={() => setCurrent("everyone")}
            />
            {recent.map((id) => (
              <NavTreeItem
                key={id}
                label={space(id).name}
                icon={
                  <PlaceIcon
                    kind="space"
                    icon={{ kind: "icon", name: space(id).icon }}
                    hue={space(id).hue}
                    size="2xs"
                  />
                }
                active={current === id}
                onClick={() => visit(id)}
              />
            ))}
          </NavTreeSection>
        </NavTree>
      </nav>
    </Wrapper>
  );
}

/**
 * Settings' canonical labels at the column's default width (each fits on its one line), and at
 * the narrowest a person can drag it (the longest wraps to a second line, never cut).
 */
export function navTreeSettings(): ReactNode {
  return (
    <Wrapper className="items-start">
      <SettingsColumn width="w-(--shell-column-width)" name="Settings" />
      <SettingsColumn
        width="w-(--shell-column-width-min)"
        name="Settings, narrowest"
      />
    </Wrapper>
  );
}

function SettingsColumn({ width, name }: { width: string; name: string }) {
  const account = [
    "Profile",
    "Notifications",
    "My connections",
    "Agent permissions",
    "Your activity",
  ];
  const workspace = [
    "General",
    "Calendar and availability",
    "Members",
    "Workspace memory",
  ];
  return (
    <nav
      aria-label={name}
      className={`${width} rounded-card border border-border bg-sidebar px-2 py-2 text-sidebar-foreground`}
    >
      <NavTree>
        <NavTreeSection label="Account">
          {account.map((label) => (
            <NavTreeItem
              key={label}
              label={label}
              icon={<Settings2 />}
              href={`#${label}`}
            />
          ))}
        </NavTreeSection>
        <NavTreeSection label="Workspace">
          {workspace.map((label) => (
            <NavTreeItem
              key={label}
              label={label}
              icon={<Settings2 />}
              href={`#${label}`}
              active={label === "Calendar and availability"}
              count={label === "Members" ? 12 : undefined}
            />
          ))}
        </NavTreeSection>
      </NavTree>
    </nav>
  );
}

/** The Spaces column's two levels: each space opens to its projects, a project marked by its
 *  progress ring; a row's end can hold a state (working, unread) where the ⋯ swaps in. */
export function navTreeSpaces(): ReactNode {
  return (
    <Wrapper className="block">
      <nav
        aria-label="Spaces"
        className="mx-auto w-60 rounded-card border border-border bg-sidebar px-2 py-2 text-sidebar-foreground"
      >
        <NavTree>
          <NavTreeSection>
            <NavTreeItem
              icon={<LayoutDashboard />}
              label="All spaces"
              href="#all"
            />
            <NavTreeItem
              icon={<ListChecks />}
              label="All projects"
              href="#projects"
            />
          </NavTreeSection>
          <NavTreeSection label="Your spaces">
            <NavTreeItem
              icon={<Star />}
              label="Sales"
              href="#sales"
              defaultOpen
            >
              <NavTreeItem
                label="Halo Pune rollout"
                href="#halo"
                mark={
                  <ProjectRing
                    done={7}
                    total={10}
                    hue="orange"
                    size={14}
                    label={null}
                  />
                }
                trail={
                  <StatusGlyph state="working" size={14} label="Working" />
                }
                active
              />
              <NavTreeItem
                label="Price list v7"
                href="#pricelist"
                mark={
                  <ProjectRing
                    done={3}
                    total={6}
                    hue="cyan"
                    size={14}
                    label={null}
                  />
                }
                trail={<StatusGlyph state="unread" size={14} label="Unread" />}
                action={
                  <Button
                    size="icon-xs"
                    variant="ghost"
                    aria-label="More for Price list v7"
                  >
                    <MoreHorizontal />
                  </Button>
                }
              />
            </NavTreeItem>
            <NavTreeItem icon={<Library />} label="Design" href="#design" />
          </NavTreeSection>
        </NavTree>
      </nav>
    </Wrapper>
  );
}
