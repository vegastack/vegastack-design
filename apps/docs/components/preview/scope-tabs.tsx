"use client";

import { useState, type ReactNode } from "react";
import {
  FileText,
  Kanban,
  ListChecks,
  SquareKanban,
  Table2,
  TextCursorInput,
  Users,
} from "lucide-react";
import { Wrapper } from "./wrapper";
import { ScopeTabs } from "@/components/ui/scope-tabs";
import { TabsContent } from "@/components/ui/tabs";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { ListToolbar } from "@/components/ui/list-toolbar";

/** State mode: the list below re-filters in place; counts in tabular figures (the Tasks list). */
export function scopeTabs(): ReactNode {
  const [scope, setScope] = useState("mine");
  return (
    <Wrapper className="justify-start">
      <ScopeTabs
        value={scope}
        onValueChange={setScope}
        items={[
          { value: "mine", label: "Mine", count: 11 },
          { value: "created", label: "Created", count: 5 },
          { value: "shared", label: "Shared", count: 3 },
          { value: "all", label: "All" },
        ]}
      />
    </Wrapper>
  );
}

/** Link mode: each tab is a page; the current one follows the pathname. */
export function scopeTabsLinks(): ReactNode {
  const [path, setPath] = useState("/projects/12/tasks");
  return (
    <Wrapper className="justify-start">
      <ScopeTabs
        label="Project tabs"
        currentHref={path}
        linkRender={
          <a
            onClick={(event) => {
              event.preventDefault();
              setPath(event.currentTarget.getAttribute("href") ?? path);
            }}
          />
        }
        items={[
          { value: "overview", label: "Overview", href: "/projects/12" },
          {
            value: "tasks",
            label: "Tasks",
            href: "/projects/12/tasks",
            count: 8,
          },
          { value: "files", label: "Files", href: "/projects/12/files" },
          {
            value: "activity",
            label: "Activity",
            href: "/projects/12/activity",
          },
        ]}
      />
    </Wrapper>
  );
}

/** With icons and panels: a record's tabs that switch content in place. */
export function scopeTabsPanels(): ReactNode {
  return (
    <Wrapper className="justify-start">
      <ScopeTabs
        label="Record tabs"
        defaultValue="details"
        items={[
          {
            value: "details",
            label: "Details",
            icon: <FileText aria-hidden />,
          },
          {
            value: "tasks",
            label: "Tasks",
            icon: <ListChecks aria-hidden />,
            count: 3,
          },
          { value: "people", label: "People", icon: <Users aria-hidden /> },
        ]}
      >
        <TabsContent value="details" className="pt-3 text-muted-foreground">
          The record's details.
        </TabsContent>
        <TabsContent value="tasks" className="pt-3 text-muted-foreground">
          Three open tasks.
        </TabsContent>
        <TabsContent value="people" className="pt-3 text-muted-foreground">
          Who works on it.
        </TabsContent>
      </ScopeTabs>
    </Wrapper>
  );
}

/** Narrow room: the row folds into one menu — never clipped, never scrolled. */
export function scopeTabsFolded(): ReactNode {
  const [scope, setScope] = useState("mine");
  return (
    <Wrapper className="justify-start">
      <div className="w-56">
        <ScopeTabs
          value={scope}
          onValueChange={setScope}
          items={[
            { value: "mine", label: "My tasks", count: 12 },
            { value: "created", label: "Created by me" },
            { value: "reports", label: "My reports" },
            { value: "overdue", label: "Overdue", count: 2 },
          ]}
        />
      </div>
    </Wrapper>
  );
}

/** Narrow room, `overflow="rest"`: the tabs that fit stay, the rest are in a menu. */
export function scopeTabsRest(): ReactNode {
  const [view, setView] = useState("all");
  return (
    <Wrapper className="justify-start">
      <div className="w-72">
        <ScopeTabs
          label="Views"
          overflow="rest"
          value={view}
          onValueChange={setView}
          items={[
            { value: "all", label: "All orders", icon: <Table2 /> },
            { value: "status", label: "By status", icon: <SquareKanban /> },
            { value: "late", label: "Late this month", icon: <Table2 /> },
            { value: "large", label: "Large orders", icon: <Table2 /> },
          ]}
        />
      </div>
    </Wrapper>
  );
}

const FAMILIES = [
  "Lighting",
  "Seating",
  "Tables and desks",
  "Storage",
  "Rugs",
  "Outdoor furniture",
  "Bathroom fittings",
  "Kitchen fittings",
].map((label) => ({
  value: label.toLowerCase().replace(/ /g, "-"),
  label,
  href: `/products/${label.toLowerCase().replace(/ /g, "-")}`,
}));

/** Links with `overflow="rest"`: the pages that fit stay, the rest are links in "+n" (cmd-click
 * opens a new tab). In a toolbar the same, and on a phone one filled menu of links. */
export function scopeTabsLinksRest(): ReactNode {
  const [path, setPath] = useState("/products/lighting");
  const link = (
    <a
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        setPath(event.currentTarget.getAttribute("href") ?? path);
      }}
    />
  );
  return (
    <Wrapper className="flex-col items-stretch gap-6">
      <div className="w-80 max-w-full">
        <ScopeTabs
          label="Families"
          overflow="rest"
          currentHref={path}
          linkRender={link}
          items={FAMILIES}
        />
      </div>
      <ListToolbar
        tabsPlacement="inline"
        tabs={
          <ScopeTabs
            label="Families"
            currentHref={path}
            linkRender={link}
            items={FAMILIES}
          />
        }
        search={{ value: "", onValueChange: () => {}, placeholder: "Search" }}
      />
    </Wrapper>
  );
}

/** Saved views: locked and changed marks, a "Mine" section, a + menu and the current view's ⋯. */
export function scopeTabsViews(): ReactNode {
  const [view, setView] = useState("all");
  return (
    <Wrapper className="justify-start">
      <ScopeTabs
        label="Views"
        value={view}
        onValueChange={setView}
        items={[
          { value: "all", label: "All requests", icon: <Table2 aria-hidden /> },
          {
            value: "status",
            label: "By status",
            icon: <Kanban aria-hidden />,
            locked: true,
          },
          {
            value: "mine",
            label: "My follow-ups",
            icon: <Table2 aria-hidden />,
            changed: true,
            section: "Mine",
          },
        ]}
        onCreate={() => {}}
        createKinds={[
          { value: "grid", label: "Grid", icon: <Table2 aria-hidden /> },
          { value: "board", label: "Board", icon: <Kanban aria-hidden /> },
          {
            value: "form",
            label: "Form",
            icon: <TextCursorInput aria-hidden />,
            description: "Others fill it in, each answer is a row",
            apart: true,
          },
        ]}
        getItemActions={(item) =>
          item.locked ? null : (
            <>
              <DropdownMenuItem>Rename</DropdownMenuItem>
              <DropdownMenuItem>Duplicate</DropdownMenuItem>
              <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
            </>
          )
        }
      />
    </Wrapper>
  );
}

/** `actionsIn="tab"`: the open tab, pressed again, holds its actions; there is no ⋯. */
export function scopeTabsMenu(): ReactNode {
  const [view, setView] = useState("all");
  return (
    <Wrapper className="justify-start">
      <ScopeTabs
        label="Views"
        actionsIn="tab"
        // The views that don't fit go to "+n"; the + for a new view stays.
        overflow="rest"
        value={view}
        onValueChange={setView}
        items={[
          { value: "all", label: "All items", icon: <Table2 aria-hidden /> },
          {
            value: "status",
            label: "By status",
            icon: <SquareKanban aria-hidden />,
          },
          { value: "due", label: "Due dates", icon: <Table2 aria-hidden /> },
          {
            value: "late",
            label: "Late deliveries",
            icon: <Table2 aria-hidden />,
            section: "Mine",
          },
          {
            value: "suppliers",
            label: "By supplier",
            icon: <Table2 aria-hidden />,
            section: "Mine",
          },
        ]}
        onCreate={() => {}}
        getItemActions={() => (
          <>
            <DropdownMenuItem>Rename</DropdownMenuItem>
            <DropdownMenuItem>Duplicate</DropdownMenuItem>
            <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
          </>
        )}
      />
    </Wrapper>
  );
}

/** `onReorder`: drag a tab, or Alt+Shift with an arrow key, to move it in its section. */
export function scopeTabsReorder(): ReactNode {
  const [view, setView] = useState("all");
  const [items, setItems] = useState([
    { value: "all", label: "All items" },
    { value: "status", label: "By status" },
    { value: "week", label: "This week" },
    { value: "late", label: "Late" },
  ]);
  return (
    <Wrapper className="justify-start">
      <ScopeTabs
        label="Views"
        value={view}
        onValueChange={setView}
        items={items}
        onReorder={(value, to) =>
          setItems((all) => {
            const rest = all.filter((item) => item.value !== value);
            const moved = all.find((item) => item.value === value)!;
            return rest.toSpliced(to, 0, moved);
          })
        }
      />
    </Wrapper>
  );
}

/** `variant="capsule"`: no track, pill tabs, the current one a soft fill (Search's scope). */
export function scopeTabsCapsule(): ReactNode {
  const [scope, setScope] = useState("all");
  return (
    <Wrapper className="justify-start">
      <ScopeTabs
        variant="capsule"
        value={scope}
        onValueChange={setScope}
        items={[
          { value: "all", label: "All", count: 11 },
          { value: "tasks", label: "Tasks", count: 4 },
          { value: "rec", label: "Recordings", count: 1 },
          { value: "lib", label: "Library", count: 3 },
          { value: "sales", label: "Sales", count: 3 },
        ]}
      />
    </Wrapper>
  );
}

/** `variant="pill"`: Open and Resolved at the head of a floating list of comments. */
export function scopeTabsPill(): ReactNode {
  const [scope, setScope] = useState("open");
  return (
    <Wrapper className="justify-start">
      <ScopeTabs
        variant="pill"
        value={scope}
        onValueChange={setScope}
        items={[
          { value: "open", label: "Open", count: 4 },
          { value: "resolved", label: "Resolved", count: 6 },
        ]}
      />
    </Wrapper>
  );
}

/** `variant="track"`: a segmented control, the current tab a raised thumb (the Inbox's filter). */
export function scopeTabsTrack(): ReactNode {
  const [tab, setTab] = useState("you");
  return (
    <Wrapper className="justify-start">
      <ScopeTabs
        variant="track"
        label="Show"
        value={tab}
        onValueChange={setTab}
        items={[
          { value: "you", label: "For you", count: 13 },
          { value: "updates", label: "Updates", count: 7 },
          { value: "done", label: "Done" },
        ]}
      />
    </Wrapper>
  );
}

/** `variant="line"`: a settings page's sub-pages, underlined on a full-width hairline. */
export function scopeTabsLine(): ReactNode {
  const [tab, setTab] = useState("statuses");
  return (
    <Wrapper className="justify-start">
      <ScopeTabs
        variant="line"
        label="Deals settings"
        value={tab}
        onValueChange={setTab}
        items={[
          { value: "fields", label: "Fields" },
          { value: "lists", label: "Lists" },
          { value: "statuses", label: "Statuses" },
        ]}
      />
    </Wrapper>
  );
}
