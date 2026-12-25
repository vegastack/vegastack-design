// @vegastack start-page-01@0.205.10 sha256-QGCxdeDtW47L1Dl2K0rhxnpN4s4e4t/yCXVKnS1Hg40=

import { Check } from "lucide-react";
import { cn } from "@vegastack/design";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { HeroArtifact } from "@/components/ui/hero-panel";
import { MiniChart } from "@/components/ui/mini-chart";
import { MiniStages } from "@/components/ui/mini-stages";

/**
 * The pipeline the sample deal moves through; its stage colours come from `stageColor` (R17).
 */
export const SAMPLE_PIPELINE = [
  { name: "Lead" },
  { name: "Site visit" },
  { name: "Quote" },
  { name: "Negotiation" },
  { name: "Won", outcome: "won" as const },
];

/**
 * A quote PDF: its kind, number, client, two lines and the total.
 *
 * @example
 * <QuoteArtifact />
 */
export function QuoteArtifact() {
  return (
    <HeroArtifact className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="rounded-mark bg-tag-red-subtle px-1.5 py-0.5 text-xs font-semibold text-tag-red-text">
          PDF
        </span>
        <span className="text-xs text-muted-foreground tabular-nums">
          Q-2041
        </span>
      </div>
      <span className="text-sm font-semibold">Quote · Bay 3</span>
      <span className="text-xs text-muted-foreground">Arora Builders</span>
      <div className="flex items-baseline justify-between border-t border-border pt-1.5 text-xs">
        <span className="text-muted-foreground">Total</span>
        <span className="font-semibold tabular-nums">₹12.4L</span>
      </div>
    </HeroArtifact>
  );
}

/**
 * A deal card: its name, value, owner and the stage track in the stage's colour.
 *
 * @example
 * <DealArtifact />
 */
export function DealArtifact() {
  return (
    <HeroArtifact className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <span className="truncate text-sm font-semibold">Bay 3 fit-out</span>
        <span className="text-xs text-muted-foreground tabular-nums">
          ₹12.4L
        </span>
      </div>
      <MiniStages
        stages={SAMPLE_PIPELINE}
        current={2}
        className="size-auto gap-1.5 px-0"
      />
      <div className="flex items-center gap-1.5">
        <Avatar className="size-5">
          <AvatarFallback hue="purple" className="text-xs">
            P
          </AvatarFallback>
        </Avatar>
        <span className="text-xs">Priya Shah</span>
      </div>
    </HeroArtifact>
  );
}

const TASKS = [
  { title: "Send the quote", meta: "Today", done: false },
  { title: "Book site visit", meta: "Thu", done: false },
  { title: "Confirm fixtures", meta: "", done: true },
];

/**
 * A short task list: two open, one done.
 *
 * @example
 * <TasksArtifact />
 */
export function TasksArtifact() {
  return (
    <HeroArtifact className="flex flex-col gap-2.5">
      {TASKS.map((task) => (
        <div key={task.title} className="flex items-center gap-2 text-xs">
          <span
            className={cn(
              "flex size-3.5 shrink-0 items-center justify-center rounded-capsule border",
              task.done
                ? "border-transparent bg-check text-background"
                : "border-control-boundary",
            )}
          >
            {task.done ? <Check aria-hidden className="size-2.5" /> : null}
          </span>
          <span
            className={cn(
              "min-w-0 flex-1 truncate",
              task.done && "text-muted-foreground line-through",
            )}
          >
            {task.title}
          </span>
          {task.meta ? (
            <span className="text-muted-foreground">{task.meta}</span>
          ) : null}
        </div>
      ))}
    </HeroArtifact>
  );
}

/**
 * A Library page: its place, serif title and the first lines.
 *
 * @example
 * <PageArtifact />
 */
export function PageArtifact() {
  return (
    <HeroArtifact className="flex flex-col gap-2">
      <span className="text-xs text-muted-foreground">Library</span>
      <span className="font-serif text-base leading-tight">
        Fixture care guide
      </span>
      <div className="flex flex-col gap-1">
        <span className="h-1.5 w-full rounded-capsule bg-state-tile" />
        <span className="h-1.5 w-full rounded-capsule bg-state-tile" />
        <span className="h-1.5 w-2/3 rounded-capsule bg-state-tile" />
      </div>
    </HeroArtifact>
  );
}

/**
 * The pipeline chart: a short headline over bars that read whole above the panel's edge.
 *
 * @example
 * <HeroPanel artifacts={[<ChartArtifact key="chart" />]} title="…" />
 */
export function ChartArtifact() {
  return (
    <HeroArtifact className="flex h-24 flex-col gap-1.5 p-3">
      <div className="flex items-baseline justify-between text-xs">
        <span className="font-semibold tabular-nums">₹42.6L</span>
        <span className="text-muted-foreground">Pipeline</span>
      </div>
      <div className="min-h-0 flex-1">
        <MiniChart type="bars" data={[12, 18, 15, 22, 28, 34]} highlightLast />
      </div>
    </HeroArtifact>
  );
}

/** The five artifacts a Make hero shows, left to right. */
export function makeArtifacts() {
  return [
    <QuoteArtifact key="quote" />,
    <DealArtifact key="deal" />,
    <TasksArtifact key="tasks" />,
    <PageArtifact key="page" />,
    <ChartArtifact key="chart" />,
  ];
}
