// @vegastack preview-card@0.176.0 sha256-ezXDc8a6qEsdyMDm6dSXTUv27Nx7WGKcw5880xCoo8Y=

import * as React from "react";
import { cn } from "@vegastack/design";

import { AgentActivity } from "@/components/ui/agent-activity";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * `MiniStages` is its own item since DS-2.27; `PreviewCard` still installs it until R2, so a card's
 * `inline` stage track keeps working. Import it from `@/components/ui/mini-stages`.
 * @deprecated Kept until R2.
 */
export { MiniStages } from "@/components/ui/mini-stages";

/* ------------------------------------------------------------------------------------------------
 * PreviewCard — a designed card (L12, API-50): a title, one line, a small living preview of the
 * thing drawn with real data by a mini preview (`MiniCalendar`, `MiniList`, `MiniChart`, `MiniDoc`,
 * `MiniThread`, `MiniRoute`, `MiniFaces`), and one action. It introduces, summarises or launches
 * something: Home, spaces, the agent directory, templates and starters, empty states, Connections
 * and the settings overview. Never a list of fields.
 *
 * A resting tonal surface (BRD-14): `bg-surface`, no border (`data-surface` gives forced colours
 * its edge), airy padding. A linked card lifts its tone one step on hover through the interaction
 * state layer (COL-24), never a border or a shadow; keyboard focus on its link tints the whole
 * card (FOC-15). The title is the card's one link, stretched over it, so the one action sits above
 * it and nothing interactive nests inside a link.
 *
 * Server-safe: no hooks, no `'use client'`. A router link comes in through `linkRender`.
 * ----------------------------------------------------------------------------------------------*/

/** Heading levels the title renders as. */
export type PreviewCardTitleTag = "h2" | "h3" | "h4" | "p";

/** Props accepted by `PreviewCard`. */
export interface PreviewCardProps extends Omit<
  React.ComponentProps<"article">,
  "title"
> {
  /** The card's name ("Calendar scheduler"); its one link when `href` is set. */
  title: React.ReactNode;
  /** One line under the title ("Free slots this week, ready to offer"). Clamped to two lines. @default undefined */
  description?: React.ReactNode;
  /**
   * The preview: one mini preview fed real data (`<MiniCalendar events={…} />`). It fills a framed
   * area of a fixed height, so the card never shifts when the data arrives.
   * @default undefined
   */
  preview?: React.ReactNode;
  /** The one action ("Use template"), a `Button`; it sits above the card's link. @default undefined */
  action?: React.ReactNode;
  /** Where the card goes; the title becomes a link stretched over the card. @default undefined */
  href?: string;
  /**
   * The link element to render instead of `<a>` (a router `Link`); it receives `href`,
   * `className`, `data-slot` and children. @default undefined
   */
  linkRender?: React.ReactElement<Record<string, unknown>>;
  /**
   * `stacked` draws the preview above the words (a grid of starters, the settings overview);
   * `side` puts the words on the left and the preview on the right, for a wide or featured card.
   * Side stacks again when the card is narrower than 28rem.
   * @default "stacked"
   */
  layout?: "stacked" | "side";
  /**
   * The preview area's height: `sm` sizes to its content up to 128px and sets the title at
   * 16/600 — a dense grid of many cards (an overview); `md` 144px; `lg` 208px for a featured card.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /** In a `PreviewCardGrid`, how many columns it spans once the grid has two or more. @default 1 */
  span?: 1 | 2;
  /**
   * The personality accent (L11): `serif` sets the title in Geist Serif: a Library document only (R3).
   * Use it sparingly. @default "none"
   */
  accent?: "none" | "serif";
  /**
   * An agent is at work on this card's thing: a presence dot (`AgentActivity`'s dot, COL-32) beside the
   * title, with `liveLabel` for a screen reader. Every card keeps one anatomy — preview · title ·
   * one line — so an agent's state goes here or into the preview (`MiniThread`, working faces),
   * never both (one presence mark per card) and never a line of its own. @default false
   */
  live?: boolean;
  /** What a screen reader hears for `live`. @default "Working" */
  liveLabel?: string;
  /** The element the title renders as, continuing the page's outline. @default "h3" */
  titleAs?: PreviewCardTitleTag;
  /**
   * One short fact at the end of the title's line, muted with tabular figures (R7: meta sits on
   * the title line): a deal's amount, when it last changed ("3h"). It sits outside the title's
   * link. @default undefined
   */
  meta?: React.ReactNode;
  /**
   * A compact living line between the title and the description, for a card with no cover (a
   * deal's `MiniStages` track): the card stays short instead of framing an empty preview area.
   * Use `preview` or `inline`, not both. @default undefined
   */
  inline?: React.ReactNode;
  /**
   * The hover lift (MOT-20): on hover, or keyboard focus on its link, the card's surface widens
   * 6px each side with one soft shadow step, and nothing else moves. For overview cards (Home, a
   * space's overview) and template cards only; never a dense grid. Takes effect on a linked card.
   * @default false
   */
  lift?: boolean;
}

const LINK_STRETCH =
  "min-w-0 outline-none after:absolute after:inset-0 after:rounded-[inherit] after:content-['']";

/**
 * `PreviewCard` — title, one line, a living preview and one action, on a borderless surface that
 * lifts its tone on hover. Feed the preview with a mini preview and real data.
 *
 * @example
 * <PreviewCard
 *   title="Calendar scheduler"
 *   description="Free slots this week, ready to offer"
 *   href="/templates/scheduler"
 *   layout="side"
 *   size="lg"
 *   preview={<MiniCalendar days={["Mon", "Tue", "Wed"]} events={slots} />}
 *   action={<Button variant="secondary" size="sm">Use template</Button>}
 * />
 * <PreviewCard title="Inbox" description="3 replies waiting" href="/inbox" preview={<MiniList items={replies} variant="stack" />} />
 */
export function PreviewCard({
  title,
  description,
  preview,
  action,
  href,
  linkRender,
  layout = "stacked",
  size = "md",
  span = 1,
  accent = "none",
  live = false,
  liveLabel = "Working",
  titleAs: TitleTag = "h3",
  meta,
  inline,
  lift = false,
  className,
  ref,
  ...props
}: PreviewCardProps) {
  const interactive = href !== undefined;
  // MOT-20: the lifted card draws its surface on its own layer (`hover-lift`), which carries the
  // fill and the edge, so the card's own fill, edge and hover layer stand down.
  const lifted = lift && interactive;
  const side = layout === "side";

  let titleNode: React.ReactNode = title;
  if (href !== undefined) {
    const linkProps = {
      href,
      "data-slot": "preview-card-link",
      className: LINK_STRETCH,
      children: title,
    };
    titleNode = linkRender ? (
      React.cloneElement(linkRender, linkProps)
    ) : (
      <a {...linkProps} />
    );
  }

  return (
    <article
      ref={ref}
      data-slot="preview-card"
      data-layout={layout}
      data-size={size}
      data-span={span}
      data-accent={accent}
      data-interactive={interactive ? "" : undefined}
      data-lift={lifted ? "" : undefined}
      data-surface={lifted ? undefined : ""}
      className={cn(
        "@container/preview-card relative flex min-w-0 flex-col rounded-card p-2 text-card-foreground",
        lifted
          ? "hover-lift"
          : cn(
              "bg-surface",
              interactive &&
                "state-layer has-[[data-slot=preview-card-link]:focus-visible]:layer-focus",
            ),
        span === 2 && "@2xl/preview-card-grid:col-span-2",
        className,
      )}
      {...props}
    >
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col gap-1",
          side &&
            "@md/preview-card:grid @md/preview-card:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] @md/preview-card:items-stretch @md/preview-card:gap-2",
        )}
      >
        {preview != null && (
          <div
            data-slot="preview-card-preview"
            className={cn(
              "relative min-w-0 overflow-hidden rounded-block bg-canvas",
              size === "lg" ? "h-52" : size === "sm" ? "max-h-32" : "h-36",
              side && "@md/preview-card:order-2 @md/preview-card:h-auto",
              side &&
                (size === "lg"
                  ? "@md/preview-card:min-h-52"
                  : "@md/preview-card:min-h-36"),
            )}
          >
            {preview}
          </div>
        )}
        <div
          data-slot="preview-card-body"
          className={cn(
            "flex min-w-0 flex-1 flex-col gap-1 px-3 pt-3 pb-3",
            side && "@md/preview-card:justify-center @md/preview-card:px-4",
          )}
        >
          {meta != null ? (
            <div
              data-slot="preview-card-heading"
              className="flex min-w-0 items-baseline gap-3"
            >
              <PreviewCardTitle
                TitleTag={TitleTag}
                titleNode={titleNode}
                live={live}
                liveLabel={liveLabel}
                accent={accent}
                size={size}
                className="flex-1"
              />
              <span
                data-slot="preview-card-meta"
                className="relative z-10 shrink-0 text-sm text-muted-foreground tabular-nums"
              >
                {meta}
              </span>
            </div>
          ) : (
            <PreviewCardTitle
              TitleTag={TitleTag}
              titleNode={titleNode}
              live={live}
              liveLabel={liveLabel}
              accent={accent}
              size={size}
            />
          )}
          {inline != null ? (
            <div data-slot="preview-card-inline" className="min-w-0 py-2">
              {inline}
            </div>
          ) : null}
          {description != null && (
            <p
              data-slot="preview-card-description"
              className="line-clamp-2 text-sm text-muted-foreground"
            >
              {description}
            </p>
          )}
          {action != null && (
            <div
              data-slot="preview-card-action"
              className="relative z-10 mt-auto flex items-center gap-2 pt-3"
            >
              {action}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

/** The card's title: its heading, the stretched link, and the live dot. */
function PreviewCardTitle({
  TitleTag,
  titleNode,
  live,
  liveLabel,
  accent,
  size,
  className,
}: {
  TitleTag: PreviewCardTitleTag;
  titleNode: React.ReactNode;
  live: boolean;
  liveLabel: string;
  accent: "none" | "serif";
  size: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <TitleTag
      data-slot="preview-card-title"
      className={cn(
        "min-w-0 text-foreground",
        live && "flex items-center gap-2",
        accent === "serif"
          ? "font-serif text-lg leading-snug font-normal"
          : size === "sm"
            ? "text-base leading-snug font-semibold"
            : "text-base leading-snug font-medium",
        className,
      )}
    >
      {titleNode}
      {live ? (
        // R15: an agent at work on this card's thing is the presence dot on Strike's beat.
        <AgentActivity
          data-slot="preview-card-live"
          size="dot"
          state="working"
          label={liveLabel}
        />
      ) : null}
    </TitleTag>
  );
}

/** Props accepted by `PreviewCardGrid`. */
export interface PreviewCardGridProps extends React.ComponentProps<"div"> {
  /**
   * The most columns it reaches. It follows its own width, not the viewport: one column under
   * 32rem, two from 32rem, three from 48rem, four from 64rem — capped here.
   * @default 3
   */
  columns?: 2 | 3 | 4;
  /** The gap between cards: `md` 16px (a dense overview), `lg` 24px (airy). @default "lg" */
  gap?: "md" | "lg";
}

/**
 * `PreviewCardGrid` — the 2–4 column grid PreviewCards sit in, responsive to its own width (a page
 * squeezed by a side panel drops a column), 16 or 24px gaps. A card with `span={2}` takes two
 * columns once there are two.
 *
 * Server-safe — no hooks.
 *
 * @example
 * <PreviewCardGrid columns={3}>
 *   <PreviewCard title="Inbox" description="3 replies waiting" href="/inbox" preview={<MiniList items={replies} />} />
 *   <PreviewCard title="Today" description="4 meetings" href="/calendar" preview={<MiniCalendar events={today} />} />
 * </PreviewCardGrid>
 */
export function PreviewCardGrid({
  columns = 3,
  gap = "lg",
  className,
  children,
  ref,
  ...props
}: PreviewCardGridProps) {
  return (
    <div
      ref={ref}
      data-slot="preview-card-grid"
      data-columns={columns}
      data-gap={gap}
      className={cn("@container/preview-card-grid min-w-0", className)}
      {...props}
    >
      <div
        className={cn(
          "grid grid-cols-1 @lg/preview-card-grid:grid-cols-2",
          columns >= 3 && "@3xl/preview-card-grid:grid-cols-3",
          columns === 4 && "@5xl/preview-card-grid:grid-cols-4",
          gap === "lg" ? "gap-6" : "gap-4",
        )}
      >
        {children}
      </div>
    </div>
  );
}

/** Props accepted by `PreviewCardSkeleton`. */
export interface PreviewCardSkeletonProps extends React.ComponentProps<"div"> {
  /** The preview area's height, as the card it stands in for. @default "md" */
  size?: "md" | "lg";
  /** The description's lines in the card it stands in for (`0` for a card without one). @default 1 */
  lines?: 0 | 1 | 2;
  /** The card has an `action`: hold its row. @default false */
  action?: boolean;
}

/**
 * `PreviewCardSkeleton` — a card's shape while its data loads, the same height as the card, so
 * nothing shifts when it arrives (L18, L36): each bar sits in the line box of the text it stands
 * for (a 22px title, 20px description lines, a 28px action row), so match `lines` and `action` to
 * the card.
 *
 * @example
 * <PreviewCardGrid>{Array.from({ length: 3 }, (_, i) => <PreviewCardSkeleton key={i} />)}</PreviewCardGrid>
 */
export function PreviewCardSkeleton({
  size = "md",
  lines = 1,
  action = false,
  className,
  ref,
  ...props
}: PreviewCardSkeletonProps) {
  return (
    <div
      data-surface=""
      ref={ref}
      data-slot="preview-card-skeleton"
      data-size={size}
      aria-hidden
      className={cn(
        "flex flex-col gap-1 rounded-card bg-surface p-2",
        className,
      )}
      {...props}
    >
      <Skeleton
        className={cn("rounded-block", size === "lg" ? "h-52" : "h-36")}
      />
      <div className="flex flex-col gap-1 px-3 pt-3 pb-3">
        <div className="flex h-5.5 items-center">
          <Skeleton className="h-4 w-2/5" />
        </div>
        {lines > 0 ? (
          <div className="flex flex-col">
            {Array.from({ length: lines }, (_, index) => (
              <div key={index} className="flex h-5 items-center">
                <Skeleton
                  className={cn(
                    "h-3.5",
                    index === lines - 1 ? "w-3/4" : "w-11/12",
                  )}
                />
              </div>
            ))}
          </div>
        ) : null}
        {action ? (
          <div className="pt-3">
            <Skeleton className="h-7 w-24 rounded-control" />
          </div>
        ) : null}
      </div>
    </div>
  );
}
