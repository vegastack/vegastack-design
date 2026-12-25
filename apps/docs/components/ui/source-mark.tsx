// @vegastack source-mark@0.205.10 sha256-ozvlifma1IFN5b7ZTBloA3NFUpsIMsNqhxSlMqPu2TQ=

"use client";

import * as React from "react";
import {
  AudioLines,
  Building2,
  IdCard,
  Mail,
  PenLine,
  Sparkles,
  Type,
} from "lucide-react";
import { cn } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { DateTime } from "@/components/ui/relative-time";
import { Skeleton } from "@/components/ui/skeleton";
import { SiteIcon } from "@/components/ui/source-list";
import { useMediaQuery } from "@/components/ui/use-media-query";

/* ---
`SourceMark` is the small ✦ after a value an agent or a source filled. Hover or focus it (with a
mouse; on touch a tap opens it in a popover) for `SourcePopover`: who filled it and how sure it is, then each source — its icon, its name
and date, and the quote it was read from. A value a person typed carries no mark: the host doesn't
render one. The host leaves `quote` out for a reader who can't open the source.
--- */

/** How sure the filler is of a value. */
export type SourceConfidence = "high" | "medium" | "low";

/** Where a value was read from. */
export type SourceKind =
  "web" | "email" | "card" | "recording" | "signature" | "provider" | "typed";

/** One source of a value. */
export interface SourceEntry {
  /** What the source is; picks its icon (a web page shows its site's icon). */
  kind: SourceKind;
  /** Its name: the site, "Email of 3 Dec", "Business card", a recording's title, a provider. */
  label: string;
  /** A web page's address. @default undefined */
  href?: string;
  /** A web page's site icon, served by the host. Absent: a globe. @default undefined */
  icon?: string | null;
  /** When the value was seen there. */
  date: Date | string;
  /**
   * The words it was read from; left out for a reader who can't open the source. Plain text the host prepares for this reader, not Markdown (Text Edit › Restricted mentions, rule (f)).
   * @default undefined
   */
  quote?: string;
}

/** The words of `SourcePopover` and `SourceMark`. */
export interface SourceLabels {
  /** The mark's accessible name. @default "Source" */
  mark: string;
  /** The confidence words. @default "High confidence" · "Medium confidence" · "Low confidence" */
  confidence: Record<SourceConfidence, string>;
  /** The error line. @default "Couldn't load the source." */
  error: string;
}

const DEFAULT_LABELS: SourceLabels = {
  mark: "Source",
  confidence: {
    high: "High confidence",
    medium: "Medium confidence",
    low: "Low confidence",
  },
  error: "Couldn't load the source.",
};

const KIND_ICONS: Record<
  Exclude<SourceKind, "web">,
  React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>
> = {
  email: Mail,
  card: IdCard,
  recording: AudioLines,
  signature: PenLine,
  provider: Building2,
  typed: Type,
};

/** Props accepted by `SourcePopover`. */
export interface SourcePopoverProps {
  /** Who filled the value: "Sales agent", a person's name, "Business card". @default undefined */
  by?: React.ReactNode;
  /** How sure the filler is. @default undefined */
  confidence?: SourceConfidence;
  /** The value's sources, newest first. @default [] */
  sources?: readonly SourceEntry[];
  /** Two skeleton lines while the sources load. @default false */
  loading?: boolean;
  /** The sources failed to load: one line in the destructive ink. @default false */
  error?: boolean;
  /** The component's words. @default English */
  labels?: Partial<SourceLabels>;
  /** Classes for the body. @default undefined */
  className?: string;
}

/**
 * `SourcePopover` — the body of a value's Source card: "Sales agent · Medium confidence", then one
 * box per source with its icon, name and date, and the quote in italics. `SourceMark` opens it;
 * render it alone inside a phone sheet or a docs page.
 *
 * @example
 * <SourcePopover by="Sales agent" confidence="medium" sources={[{ kind: "web", label: "abc.in", href: "https://abc.in", date: "2026-12-03", quote: "Head office, Pune" }]} />
 */
export function SourcePopover({
  by,
  confidence,
  sources = [],
  loading = false,
  error = false,
  labels: labelsProp,
  className,
}: SourcePopoverProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const head = [
    by != null && by !== "" ? <span key="by">{by}</span> : null,
    confidence ? (
      <span key="confidence">{labels.confidence[confidence]}</span>
    ) : null,
  ].filter(Boolean);
  return (
    <div
      data-slot="source-popover"
      data-state={loading ? "loading" : error ? "error" : undefined}
      className={cn("flex min-w-0 flex-col gap-2", className)}
    >
      {head.length ? (
        <p data-slot="source-popover-head" className="text-sm">
          {head.map((part, index) => (
            <React.Fragment key={index}>
              {index > 0 ? <span aria-hidden> · </span> : null}
              {part}
            </React.Fragment>
          ))}
        </p>
      ) : null}
      {loading ? (
        <div aria-busy="true" className="flex flex-col gap-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ) : error ? (
        <p className="text-sm text-destructive-text">{labels.error}</p>
      ) : sources.length ? (
        <ul className="flex flex-col gap-1.5">
          {sources.map((source, index) => (
            <SourceBox key={index} source={source} />
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function SourceBox({ source }: { source: SourceEntry }) {
  const Icon = source.kind === "web" ? null : KIND_ICONS[source.kind];
  return (
    <li
      data-slot="source-popover-source"
      data-kind={source.kind}
      className="flex min-w-0 flex-col gap-1 rounded-block border border-border p-2"
    >
      <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
        {Icon ? (
          <Icon aria-hidden className="size-3.5 shrink-0" />
        ) : (
          <SiteIcon src={source.icon} name={source.label} />
        )}
        <span className="min-w-0 truncate">{source.label}</span>
        <span aria-hidden>·</span>
        <DateTime date={source.date} title={false} className="shrink-0" />
      </span>
      {source.quote ? (
        <p data-slot="source-popover-quote" className="text-sm italic">
          {source.quote}
        </p>
      ) : null}
    </li>
  );
}

/** Props accepted by `SourceMark`. */
export interface SourceMarkProps extends SourcePopoverProps {
  /** Called when the card opens or closes — load the sources on the first open. @default undefined */
  onOpenChange?: (open: boolean) => void;
}

/**
 * `SourceMark` — the 14px ✦ after a filled value, a button named "Source". With a mouse, hover or
 * focus opens the value's `SourcePopover` in a hover card; on touch (a coarse pointer) a tap opens
 * it in a popover, the button reporting it expanded, and a tap outside or Escape closes it.
 *
 * @example
 * <span>Pune <SourceMark by="Sales agent" confidence="medium" sources={sources} /></span>
 */
export function SourceMark({
  onOpenChange: onOpenChangeProp,
  className,
  ...popover
}: SourceMarkProps) {
  const labels = { ...DEFAULT_LABELS, ...popover.labels };
  const coarse = useMediaQuery("(pointer: coarse)");
  const [open, setOpen] = React.useState(false);
  const onOpenChange = (next: boolean) => {
    setOpen(next);
    onOpenChangeProp?.(next);
  };
  const trigger = (
    <Button
      variant="ghost"
      size="icon-xs"
      aria-label={labels.mark}
      data-slot="source-mark"
      className={cn(
        "-my-1 translate-y-[calc((1ex-1cap)/2)] align-middle text-muted-foreground",
        className,
      )}
    />
  );
  // The one glyph box (`glyph-box`), at the text's size, inside the button's 24px target.
  const mark = (
    <span aria-hidden data-slot="source-mark-glyph" className="glyph-box">
      <Sparkles />
    </span>
  );
  const body = <SourcePopover {...popover} />;
  if (coarse)
    return (
      <Popover open={open} onOpenChange={onOpenChange}>
        <PopoverTrigger render={trigger}>{mark}</PopoverTrigger>
        <PopoverContent
          align="start"
          data-slot="source-mark-popover"
          aria-label={labels.mark}
        >
          {body}
        </PopoverContent>
      </Popover>
    );
  return (
    <HoverCard open={open} onOpenChange={onOpenChange}>
      <HoverCardTrigger render={trigger}>{mark}</HoverCardTrigger>
      <HoverCardContent align="start" className="w-72">
        {body}
      </HoverCardContent>
    </HoverCard>
  );
}
