"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { MoreVertical } from "lucide-react";
// Copied INTO apps/docs via `shadcn add @vegastack/page-header` (dogfoods the registry) → auto-scanned.
import { FilterRow, ListFacet } from "@/components/ui/filter-row";
import { Illustration } from "@/components/ui/illustration";
import { ListToolbar } from "@/components/ui/list-toolbar";
import {
  PageHeader,
  PageHeaderSkeleton,
  RowPageSkeleton,
} from "@/components/ui/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PlaceIcon } from "@/components/ui/place-icon";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Wrapper } from "./wrapper";

export function pageHeader(): ReactNode {
  return (
    <Wrapper className="block">
      <PageHeader
        title="Spaces"
        description="Organize work into shared spaces."
        actions={<Button>New space</Button>}
      />
    </Wrapper>
  );
}

export function pageHeaderWithBreadcrumb(): ReactNode {
  return (
    <Wrapper className="block">
      <PageHeader
        backHref="#"
        breadcrumb={
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#">Settings</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink href="#">Workspace</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>API Keys</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        }
        title="API Keys"
        description="Manage keys for this workspace."
        actions={
          <>
            <Button variant="outline">Docs</Button>
            <Button>Create key</Button>
          </>
        }
      />
    </Wrapper>
  );
}

export function pageHeaderMinimal(): ReactNode {
  return (
    <Wrapper className="block">
      <PageHeader title="Profile" />
    </Wrapper>
  );
}

export function pageHeaderBack(): ReactNode {
  return (
    <Wrapper className="block">
      <PageHeader
        title="Select plan"
        description="Choose a plan to continue. The back button closes the picker."
        onBack={() => {
          // app-local imperative action, e.g. closePlanPicker()
        }}
        actions={<Button>Continue</Button>}
      />
    </Wrapper>
  );
}

export function pageHeaderSecondaryMenu(): ReactNode {
  return (
    <Wrapper className="block">
      <PageHeader
        title="Spaces"
        description="The overflow menu renders to the right of the actions."
        actions={<Button>New space</Button>}
        secondaryMenu={
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button size="icon" variant="ghost" aria-label="More actions">
                  <MoreVertical />
                </Button>
              }
            />
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Rename</DropdownMenuItem>
              <DropdownMenuItem>Duplicate</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      />
    </Wrapper>
  );
}

export function pageHeaderLongTitle(): ReactNode {
  return (
    <Wrapper className="block">
      {/* Constrained to demonstrate truncation regardless of viewport width — in a real app the
          title row shrinks naturally against the page's own width. */}
      <div className="mx-auto w-full max-w-sm">
        <PageHeader
          title="Q3 Platform Reliability & Performance Engineering Project Retrospective"
          description="An overlong tenant or workspace title truncates instead of overflowing, and reveals in full on hover or focus (tap on touch)."
          actions={<Button>Export</Button>}
        />
      </div>
    </Wrapper>
  );
}

/**
 * DS-02: `backRender` takes the framework's link element — here a stand-in for Next.js `Link` —
 * and gives it the back affordance's classes, label and chevron.
 */
function RouterLink(props: ComponentProps<"a">) {
  // A real app passes `<Link href="…" />`; the preview keeps navigation inside the page.
  return <a {...props} onClick={(event) => event.preventDefault()} />;
}

export function pageHeaderBackRender(): ReactNode {
  return (
    <Wrapper className="block">
      <PageHeader
        backRender={<RouterLink href="/products" />}
        backLabel="Back to products"
        title="Linen shirt"
        description="The back link navigates client-side through the router's own Link."
      />
    </Wrapper>
  );
}

/** DS-02: `titleLines="none"` lets a record's name wrap instead of clipping. */
export function pageHeaderWrappingTitle(): ReactNode {
  return (
    <Wrapper className="block">
      <div className="mx-auto w-full max-w-sm">
        <PageHeader
          title="Q3 Platform Reliability & Performance Engineering Project Retrospective"
          titleLines="none"
          actions={<Button>Export</Button>}
        />
      </div>
    </Wrapper>
  );
}

/** `mark`: a space's tile beside its name; the tabs start on the page's edge, under the tile. */
export function pageHeaderMark(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <PageHeader
        mark={<PlaceIcon kind="space" size="lg" hue="blue" />}
        title="Hyatt Regency Pune fit-out"
        meta={<span>Private · 6 members</span>}
        tabs={
          <Tabs defaultValue="overview">
            <TabsList variant="line" aria-label="Space sections">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="tasks">Tasks</TabsTrigger>
              <TabsTrigger value="library">Library</TabsTrigger>
            </TabsList>
          </Tabs>
        }
      />
    </Wrapper>
  );
}

/** DS-02: `meta` is a `<div>` row, so it can hold badges and interactive controls. */
export function pageHeaderMeta(): ReactNode {
  return (
    <Wrapper className="block">
      <PageHeader
        title="Onboarding redesign"
        meta={
          <>
            <Badge variant="secondary">In progress</Badge>
            <span>Updated 2 hours ago</span>
            <Button variant="outline" size="xs">
              Owner: Asha Rao
            </Button>
          </>
        }
        actions={<Button>Share</Button>}
      />
    </Wrapper>
  );
}

export function pageHeaderTabs(): ReactNode {
  const [scope, setScope] = useState("mine");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"list" | "board">("list");
  return (
    <Wrapper className="block space-y-4">
      <PageHeader
        title="Tasks"
        actions={<Button>New task</Button>}
        tabs={
          <Tabs value={scope} onValueChange={(next) => setScope(String(next))}>
            <TabsList aria-label="Tasks to show">
              <TabsTrigger value="mine">My tasks</TabsTrigger>
              <TabsTrigger value="created">Created by me</TabsTrigger>
              <TabsTrigger value="group">Group</TabsTrigger>
            </TabsList>
          </Tabs>
        }
      />
      {/* The layout switch is the toolbar's Layout tool, not the header's. */}
      <ListToolbar
        aria-label="Task toolbar"
        search={{
          value: query,
          onValueChange: setQuery,
          placeholder: "Search tasks",
        }}
        filterRow={
          <FilterRow
            facets={
              <ListFacet<{ id: string }>
                label="Status"
                items={[{ id: "Open" }, { id: "Done" }]}
                value={null}
                onValueChange={() => {}}
                itemToKey={(o) => o.id}
                itemToStringLabel={(o) => o.id}
              />
            }
          />
        }
        layout={{
          value: view,
          options: ["list", "board"],
          onValueChange: (next) => setView(next as "list" | "board"),
        }}
      />
    </Wrapper>
  );
}

export function pageHeaderToolbar(): ReactNode {
  const [query, setQuery] = useState("");
  return (
    <Wrapper className="block">
      <PageHeader
        title="Fixtures"
        description="Every luminaire on the Harbour Street retrofit."
        toolbar={{
          search: {
            value: query,
            onValueChange: setQuery,
            placeholder: "Search fixtures",
          },
          primary: <Button>New fixture</Button>,
        }}
      />
    </Wrapper>
  );
}

export function pageHeaderSkeleton(): ReactNode {
  return (
    <Wrapper className="block">
      <div aria-busy>
        <PageHeaderSkeleton description toolbar />
      </div>
    </Wrapper>
  );
}

export function rowPageSkeleton(): ReactNode {
  return (
    <Wrapper className="block">
      <div aria-busy>
        <RowPageSkeleton rows={4} />
      </div>
    </Wrapper>
  );
}

/** `ground`: a main page's title block on a still ground, with one drawing at its end. */
export function pageHeaderGround(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <PageHeader
        title="Spaces"
        description="Twelve spaces. Three have something new for you."
        actions={<Button>New space</Button>}
        ground="mesh"
        tone="green"
        art={<Illustration name="sketch-spaces" />}
      />
    </Wrapper>
  );
}

/** A `ground` with the list page's toolbar: the tools stay quiet, below the ground. */
export function pageHeaderGroundToolbar(): ReactNode {
  const [query, setQuery] = useState("");
  return (
    <Wrapper className="block bg-background">
      <PageHeader
        title="Projects"
        description="Seven are running. Two are due this week."
        ground="dots"
        tone="blue"
        art={<Illustration name="sketch-projects" />}
        toolbar={{
          "aria-label": "Project tools",
          search: {
            value: query,
            onValueChange: setQuery,
            placeholder: "Search projects",
          },
          primary: <Button>New project</Button>,
        }}
      />
    </Wrapper>
  );
}

/** Four neighbours in the sidebar: different grounds and drawings, one family. */
export function pageCharacter(): ReactNode {
  return (
    <Wrapper className="flex flex-col gap-8 bg-background">
      <PageHeader
        title="Spaces"
        description="Twelve spaces. Three have something new for you."
        actions={<Button>New space</Button>}
        ground="mesh"
        tone="green"
        art={<Illustration name="sketch-spaces" />}
      />
      <PageHeader
        title="Projects"
        description="Seven are running. Two are due this week."
        actions={<Button>New project</Button>}
        ground="dots"
        tone="blue"
        art={<Illustration name="sketch-projects" />}
      />
      <PageHeader
        title="Recordings"
        description="Four this week. One is still being written up."
        ground="daylight"
        tone="pink"
        art={<Illustration name="sketch-recordings" />}
      />
      <PageHeader
        title="Products"
        description="1,240 products in 38 families."
        ground="grain-soft"
        art={<Illustration name="sketch-products" />}
      />
    </Wrapper>
  );
}
