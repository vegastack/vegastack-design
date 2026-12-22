"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ListToolbar } from "@/components/ui/list-toolbar";
import { useViewTransition } from "@/components/ui/use-view-transition";
import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker";
import { WorkLog, type ChatPart } from "@/components/ui/work-log";
import { pageDensityProps } from "@/lib/page-layout";

/* ----------------------------------------------------------------------------
 * shimmer
 * --------------------------------------------------------------------------*/

export function shimmer(): ReactNode {
  return (
    <Wrapper>
      <p className="shimmer text-muted-foreground">Generating response…</p>
    </Wrapper>
  );
}

type LiveDemoState = "thinking" | "working" | "done";

const LIVE_DEMO_STATES: { id: LiveDemoState; label: string }[] = [
  { id: "thinking", label: "Thinking" },
  { id: "working", label: "Working" },
  { id: "done", label: "Done" },
];

const LIVE_DEMO_PARTS = (done: boolean): ChatPart[] => [
  {
    type: "dynamic-tool",
    toolName: "search",
    toolCallId: "search",
    state: done ? "output-available" : "input-available",
    callProviderMetadata: {
      vegastack: {
        kind: "search",
        live: "Searching the web for TM-21 data",
        verb: "Searched the web for TM-21 data",
      },
    },
  },
];

/** MOT-19: the live line's words sweep while it thinks or works and settle when it's done. */
export function shimmerLive(): ReactNode {
  const [state, setState] = useState<LiveDemoState>("thinking");
  return (
    <Wrapper className="flex-col items-start justify-start gap-6 bg-background">
      <div className="flex gap-1" role="group" aria-label="Turn state">
        {LIVE_DEMO_STATES.map((option) => (
          <Button
            key={option.id}
            size="sm"
            variant={state === option.id ? "secondary" : "ghost"}
            aria-pressed={state === option.id}
            onClick={() => setState(option.id)}
          >
            {option.label}
          </Button>
        ))}
      </div>
      <div className="w-full max-w-120 ps-6" data-slot="shimmer-live-demo">
        <WorkLog
          parts={state === "thinking" ? [] : LIVE_DEMO_PARTS(state === "done")}
          live={state !== "done"}
          summary="Searched 3 times, opened 4 sites"
          open={false}
          agentName="Scout"
        />
      </div>
    </Wrapper>
  );
}

/** MOT-19: every skeleton on a page sweeps together, one barely-there band. */
export function skeletonSweep(): ReactNode {
  return (
    <Wrapper className="items-start justify-start bg-background">
      <div aria-busy="true" className="flex w-full max-w-180 flex-col gap-6">
        <span className="sr-only">Loading deals</span>
        <div className="flex items-center gap-3">
          <Skeleton className="size-10 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-72" />
          </div>
          <Skeleton className="h-8 w-24 rounded-control" />
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-20 rounded-card" />
          ))}
        </div>
        <div className="flex flex-col gap-2">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="size-6 rounded-full" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
      </div>
    </Wrapper>
  );
}

export function shimmerWithMarker(): ReactNode {
  return (
    <Wrapper>
      <Marker className="w-64">
        <MarkerIcon>
          <Spinner />
        </MarkerIcon>
        <MarkerContent className="shimmer">Reading 4 files…</MarkerContent>
      </Marker>
    </Wrapper>
  );
}

export function shimmerColor(): ReactNode {
  return (
    <Wrapper>
      <div className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
        <p className="shimmer shimmer-color-primary">Highlight: primary ink</p>
        <p className="shimmer shimmer-color-info">Highlight: info blue</p>
        <p className="shimmer shimmer-color-info/60">Highlight: info / 60%</p>
      </div>
    </Wrapper>
  );
}

export function shimmerDuration(): ReactNode {
  return (
    <Wrapper>
      <div className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
        <p className="shimmer">Default (2s)</p>
        <p className="shimmer shimmer-duration-1000">Faster (1s)</p>
      </div>
    </Wrapper>
  );
}

export function shimmerSpread(): ReactNode {
  return (
    <Wrapper>
      <div className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
        <p className="shimmer shimmer-spread-4">Narrow highlight band</p>
        <p className="shimmer shimmer-spread-24">Wide highlight band</p>
      </div>
    </Wrapper>
  );
}

export function shimmerAngle(): ReactNode {
  return (
    <Wrapper>
      <div className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
        <p className="shimmer">Default tilt (20°)</p>
        <p className="shimmer shimmer-angle-45">Steeper tilt (45°)</p>
      </div>
    </Wrapper>
  );
}

export function shimmerReverse(): ReactNode {
  return (
    <Wrapper>
      <p className="shimmer shimmer-reverse text-muted-foreground">
        Reversed sweep direction
      </p>
    </Wrapper>
  );
}

export function shimmerOnce(): ReactNode {
  return (
    <Wrapper>
      <p className="shimmer shimmer-once shimmer-duration-1100 text-foreground">
        Response generated.
      </p>
    </Wrapper>
  );
}

export function shimmerRtl(): ReactNode {
  return (
    <Wrapper>
      <p dir="rtl" className="shimmer text-muted-foreground">
        جارٍ إنشاء الرد…
      </p>
    </Wrapper>
  );
}

/* ----------------------------------------------------------------------------
 * scroll-fade
 * --------------------------------------------------------------------------*/

export function scrollFade(): ReactNode {
  return (
    <Wrapper>
      <div
        tabIndex={0}
        className="scroll-fade h-48 w-64 overflow-y-auto rounded-card border border-border"
      >
        <div className="flex flex-col gap-2 p-4">
          {Array.from({ length: 24 }, (_, i) => (
            <div
              key={i}
              className="rounded-item bg-muted px-3 py-2 text-sm text-muted-foreground"
            >
              Row {i + 1}
            </div>
          ))}
        </div>
      </div>
    </Wrapper>
  );
}

export function scrollFadeHorizontal(): ReactNode {
  return (
    <Wrapper>
      <div
        tabIndex={0}
        className="scroll-fade-x flex w-72 gap-2 overflow-x-auto rounded-card border border-border p-3"
      >
        {Array.from({ length: 16 }, (_, i) => (
          <div
            key={i}
            className="flex size-20 shrink-0 items-center justify-center rounded-tile bg-muted text-sm text-muted-foreground"
          >
            {i + 1}
          </div>
        ))}
      </div>
    </Wrapper>
  );
}

export function scrollFadeEdge(): ReactNode {
  return (
    <Wrapper>
      {/* `flex-wrap`: two 160px panels plus the gap exceed a 320px viewport, so the pair
          stacks rather than forcing the page to scroll sideways (WCAG 2.2 §1.4.10). At the
          docs' own width both still sit side by side, unchanged. */}
      <div className="flex flex-wrap justify-center gap-6">
        {(["scroll-fade-t", "scroll-fade-b"] as const).map((edge) => (
          <div key={edge} className="flex flex-col items-center gap-2">
            <span className="font-mono text-xs text-muted-foreground">
              {edge}
            </span>
            <div
              tabIndex={0}
              className={`${edge} h-44 w-40 overflow-y-auto rounded-card border border-border`}
            >
              <div className="flex flex-col gap-2 p-3">
                {Array.from({ length: 20 }, (_, i) => (
                  <div
                    key={i}
                    className="rounded-item bg-muted px-3 py-2 text-sm text-muted-foreground"
                  >
                    Row {i + 1}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Wrapper>
  );
}

export function scrollFadeSize(): ReactNode {
  return (
    <Wrapper>
      {/* `flex-wrap` for the same reason as `scrollFadeEdge` — see the note there. */}
      <div className="flex flex-wrap justify-center gap-6">
        {(["scroll-fade-4", "scroll-fade-24"] as const).map((size) => (
          <div key={size} className="flex flex-col items-center gap-2">
            <span className="font-mono text-xs text-muted-foreground">
              {size}
            </span>
            <div
              tabIndex={0}
              className={`scroll-fade ${size} h-44 w-40 overflow-y-auto rounded-card border border-border`}
            >
              <div className="flex flex-col gap-2 p-3">
                {Array.from({ length: 20 }, (_, i) => (
                  <div
                    key={i}
                    className="rounded-item bg-muted px-3 py-2 text-sm text-muted-foreground"
                  >
                    Row {i + 1}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Wrapper>
  );
}

/* ----------------------------------------------------------------------------
 * motion-stagger, view transitions, optimistic Undo
 * --------------------------------------------------------------------------*/

const STAGGER_ROWS = [
  { title: "Design review", meta: "Today · Priya" },
  { title: "Ship the release", meta: "Tomorrow · Arjun" },
  { title: "Write the docs", meta: "Fri · Mei" },
  { title: "Plan Q4", meta: "Next week · Sam" },
  { title: "Retro", meta: "Next week · Team" },
];

/** A list that arrives row by row: rows are tone on the surface, never outlined (L1). */
function StaggerDemo(): ReactNode {
  const [loaded, setLoaded] = useState(true);
  const [round, setRound] = useState(0);
  const reload = () => {
    setLoaded(false);
    setTimeout(() => {
      setLoaded(true);
      setRound((r) => r + 1);
    }, 800);
  };
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-medium">This week</h3>
        <Button variant="outline" size="sm" onClick={reload}>
          Reload
        </Button>
      </div>
      {loaded ? (
        <ul key={round} className="motion-stagger flex flex-col gap-1">
          {STAGGER_ROWS.map((row) => (
            <li
              key={row.title}
              className="flex min-h-row items-center justify-between gap-3 rounded-item bg-card px-3 text-sm"
            >
              <span className="min-w-0 truncate">{row.title}</span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {row.meta}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col gap-1">
          {Array.from({ length: STAGGER_ROWS.length }, (_, i) => (
            <Skeleton key={i} className="h-10 w-full rounded-item" />
          ))}
        </div>
      )}
    </div>
  );
}

export function motionStagger(): ReactNode {
  return (
    // The page ground (canvas) under resting rows on the surface step, as in the app (BRD-14).
    <Wrapper className="bg-background">
      <StaggerDemo />
    </Wrapper>
  );
}

const VT_ITEMS = [
  { title: "Showroom launch", meta: "12 tasks" },
  { title: "Q4 pricing", meta: "5 tasks" },
  { title: "Venue walk-through", meta: "3 tasks" },
];

/**
 * The layout switch inside its toolbar, the way a list page shows it: one button that names the
 * view it switches to. Each item keeps its `view-transition-name`, so it moves to its new place.
 */
function ViewTransitionDemo(): ReactNode {
  const { start } = useViewTransition();
  const [view, setView] = useState<"list" | "grid">("list");
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-medium">Projects</h3>
        <ListToolbar
          aria-label="Demo layout"
          layout={{
            value: view,
            options: ["list", "grid"],
            onValueChange: (next) =>
              void start(() => setView(next as "list" | "grid")),
          }}
        />
      </div>
      <div
        className={
          view === "grid"
            ? "grid grid-cols-1 gap-2 sm:grid-cols-3"
            : "flex flex-col gap-1"
        }
      >
        {VT_ITEMS.map((item) => (
          <div
            key={item.title}
            className={
              view === "grid"
                ? "flex min-h-24 flex-col justify-end gap-1 rounded-block bg-card p-3"
                : "flex min-h-row items-center justify-between gap-3 rounded-item bg-card px-3"
            }
            style={{
              viewTransitionName: `vt-demo-${item.title.toLowerCase().replace(/\W+/g, "-")}`,
            }}
          >
            <span className="min-w-0 truncate text-sm">{item.title}</span>
            <span className="shrink-0 text-xs text-muted-foreground">
              {item.meta}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function viewTransition(): ReactNode {
  return (
    <Wrapper className="bg-background">
      <ViewTransitionDemo />
    </Wrapper>
  );
}

/* ----------------------------------------------------------------------------
 * density (L13) — utilities/density.mdx
 * --------------------------------------------------------------------------*/

const DENSITY_ROWS = [
  "Approve the lighting quote",
  "Review the Q3 pricing deck",
  "Book the venue walk-through",
];

function DensityRegion({ density }: { density: "comfortable" | "airy" }) {
  return (
    <section
      {...pageDensityProps(density)}
      aria-label={density}
      // `basis-64`: two regions sit side by side only while each keeps 256px; narrower, they stack.
      className="flex min-w-0 flex-1 basis-64 flex-col gap-section rounded-card bg-card p-4"
    >
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-medium">
          {density === "airy" ? "Airy" : "Comfortable"}
        </h3>
        <p className="text-body text-muted-foreground">
          {density === "airy"
            ? "Home, overviews, empty states and settings landings breathe."
            : "Lists, tables and Inbox stay quick to scan."}
        </p>
      </div>
      <ul className="flex flex-col">
        {DENSITY_ROWS.map((row) => (
          <li key={row} className="flex min-h-row items-center text-row">
            {row}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The two densities side by side — the same markup, read through the density variables. */
export function density(): ReactNode {
  return (
    <Wrapper className="items-stretch bg-background">
      <DensityRegion density="comfortable" />
      <DensityRegion density="airy" />
    </Wrapper>
  );
}
