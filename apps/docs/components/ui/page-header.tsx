// @vegastack page-header@0.221.0 sha256-qSAc9xf3UeBOL9TdP8WQ2IB+HAaQFYuF5bElNg/Pkzs=

"use client";

import * as React from "react";
import { AppLink } from "@/components/ui/link-provider";
import { useRender } from "@base-ui/react/use-render";
import { ChevronLeft } from "lucide-react";
import { cn } from "@vegastack/design";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  HeroSurface,
  type HeroSurfaceTone,
  type HeroSurfaceVariant,
} from "@/components/ui/hero-surface";
import { ItemGroup, ItemSkeleton } from "@/components/ui/item";
import type { ListToolbarProps } from "@/components/ui/list-toolbar";
import { loadPart } from "@/lib/load-part";
import { Skeleton, SkeletonText } from "@/components/ui/skeleton";
import { TruncatedText } from "@/components/ui/truncated-text";

// A list page's toolbar (its search, filters, menus and sheets) loads with the first header that
// has one: a header without `toolbar` (a section heading, a record page) never carries it. Server
// rendering draws it in place, and until its code arrives the row keeps its height. Code that
// couldn't be fetched leaves the row as it is; a press there, or the connection coming back,
// fetches it again.
const LazyListToolbar = /* @__PURE__ */ loadPart<ListToolbarProps>(
  () => import("@/components/ui/list-toolbar").then((m) => m.ListToolbar),
  {
    loading: ({ tabs }) => <ToolbarStandIn tabs={tabs} />,
    failed: ({ again }, { tabs }) => (
      <ToolbarStandIn tabs={tabs} onRetry={again} />
    ),
  },
);

/** The toolbar's rows before it is here: its tabs (shown as given) over the 32px toolbar row. */
function ToolbarStandIn({
  tabs,
  onRetry,
}: {
  tabs?: React.ReactNode;
  onRetry?: () => void;
}) {
  React.useEffect(() => {
    if (!onRetry) return;
    window.addEventListener("online", onRetry);
    return () => window.removeEventListener("online", onRetry);
  }, [onRetry]);
  return (
    <div className="flex w-full min-w-0 flex-col gap-2" onPointerDown={onRetry}>
      {tabs != null ? (
        <div className="flex w-full min-w-0 items-center pb-1 *:min-w-0 *:flex-1">
          {tabs}
        </div>
      ) : null}
      <div aria-hidden="true" className="h-8 w-full" />
    </div>
  );
}

/** Props accepted by `PageHeader`. */
export interface PageHeaderProps extends Omit<
  React.ComponentPropsWithRef<"header">,
  "title"
> {
  /**
   * The page title — rendered as the `<h1>`. Accepts a string or rich nodes.
   * Two lines at most (`titleLines`); past them `TruncatedText` clips it and reveals
   * the full title on hover/focus (tap on touch) — see the component doc.
   */
  title: React.ReactNode;
  /**
   * The page's mark beside its title, description and meta: a space's `PlaceIcon size="lg"`. The
   * tabs and the toolbar stay on the page's edge, under the mark.
   * @default undefined
   */
  mark?: React.ReactNode;
  /**
   * Optional supporting copy rendered under the title (muted).

   * @default undefined
   */
  description?: React.ReactNode;
  /**
   * Optional breadcrumb trail (or section name) rendered above the title row.
   * Pass a `Breadcrumb` element or any node — the header is presentational and
   * does not build the trail for you.

   * @default undefined
   */
  breadcrumb?: React.ReactNode;
  /**
   * Renders a back button (`ChevronLeft`) before the title as a link to this
   * href. Use for declarative navigation; prefer over `onBack` when you have a
   * URL. Ignored when `onBack` is also set.

   * @default undefined
   */
  backHref?: string;
  /**
   * Renders the back link through your framework's link element — pass an element such as
   * `<Link href="/products" />` (Next.js) and it receives the back affordance's classes,
   * `aria-label`, `data-slot` and chevron, so navigation stays client-side instead of a full
   * page load. `backHref` is the shorthand for `backRender={<a href={backHref} />}`. Ignored when
   * `onBack` is set; wins over `backHref`.

   * @default undefined
   */
  backRender?: React.ReactElement;
  /**
   * Renders a back button (`ChevronLeft`) before the title that calls this
   * handler. Use for app-local imperative behavior, such as closing a picker
   * or returning to the previous in-app state. Prefer `backHref` for URL-backed
   * navigation.

   * @default undefined
   */
  onBack?: () => void;
  /**
   * Accessible name for the back button.
   * @default 'Go back'
   */
  backLabel?: string;
  /**
   * How many lines the title may take before it clips with an ellipsis (the full title then
   * shows in a Tooltip). `"none"` lets a long title wrap freely, with no truncation at all —
   * for record pages whose name is the content.
   * @default 2
   */
  titleLines?: number | "none";
  /**
   * Metadata under the title — status badges, owners, dates, or inline pickers. Unlike
   * `description` (a `<p>`), this is a `<div>` row, so it can hold buttons, selects and other
   * interactive controls without invalid HTML. Muted, `text-sm`, wrapping.

   * @default undefined
   */
  meta?: React.ReactNode;
  /**
   * Right-aligned action slot — typically one or more `Button`s. Rendered on the
   * title row, opposite the title block.

   * @default undefined
   */
  actions?: React.ReactNode;
  /**
   * Optional overflow / secondary menu slot, rendered after `actions` on the
   * right. Compose your own menu trigger (e.g. a `DropdownMenu` with an
   * icon `Button` trigger) — kept as a slot so the header stays presentational.

   * @default undefined
   */
  secondaryMenu?: React.ReactNode;
  /**
   * The page's scope tabs, on their own row 24px under the title (12px above the page below in a
   * `ShellPage`: the `ListToolbar` tabs rhythm) — a default (pill) `Tabs`
   * such as "My tasks | Created by me | My reports" that switches whose records a list page shows.
   * Tabs that change content in place belong here, above the list's toolbar, not inside it.
   * How the records are laid out ("List | Board") is not a tab: it is the `ListToolbar`'s Layout
   * tool.

   * @default undefined
   */
  tabs?: React.ReactNode;
  /**
   * A list page's toolbar row (DS-2.31): `ListToolbar`'s props
   * (search, filter, sort, layout, display, more, primary), its `primary` the page's one primary
   * action. With a toolbar, `tabs` ride in the toolbar's own row above it, 24px under the title
   * block (16px on a phone), as a list page lays them out.
   * @default undefined
   */
  toolbar?: Omit<ListToolbarProps, "tabs" | "ref">;
  /**
   * Sits the title, description, meta and actions on one of `HeroSurface`'s grounds, held still:
   * the page's one moment of colour. For a main page a person arrives at (Library, Agents,
   * Spaces); a dense working view, a record and a settings page keep the quiet header. The
   * breadcrumb stays above the ground, tabs and the toolbar below it.
   * @default undefined
   */
  ground?: HeroSurfaceVariant;
  /** The ground's colour: the accent's, lilac, warm or the module's own tag hue. @default "accent" */
  tone?: HeroSurfaceTone;
  /**
   * One drawing at the ground's end, decorative: an `<Illustration name="sketch-library" />`. The
   * header sizes it (160px, 112px in a narrow column, 80px on a phone). Drawn only on a `ground`.
   * @default undefined
   */
  art?: React.ReactNode;
}

/**
 * `PageHeader` — the standardized header at the top of a page: an optional back
 * button, breadcrumb trail, the title (plus optional description), and a
 * right-aligned actions row with an optional secondary menu.
 *
 * **Presentational only** — navigation is owned by the host. Pass
 * `backHref`/`onBack` for back navigation, a `breadcrumb` node for the trail,
 * and `actions`/`secondaryMenu` nodes for the right side.
 *
 * Renders a `<header>` — a banner landmark when `PageHeader` sits at the top of
 * the page (not nested inside `<article>`/`<aside>`/`<main>`/`<nav>`/`<section>`).
 * The title routes through `TruncatedText`, so an overlong tenant/workspace name
 * clips with an ellipsis instead of overflowing, and reveals in full via a
 * tooltip on hover/focus (a tap-to-toggle disclosure on touch) — see
 * `TruncatedText`'s doc for the full behavior.
 *
 * @example
 * // Simple
 * <PageHeader title="Profile" />
 *
 * @example
 * // A framework back link, a wrapping title and a metadata row with a picker
 * <PageHeader
 *   backRender={<Link href="/products" />}
 *   backLabel="Back to products"
 *   title={product.name}
 *   titleLines="none"
 *   meta={<><StatusBadge status="active" /><Select>…</Select></>}
 * />
 *
 * @example
 * // A list page: scope tabs under the title (the layout switch is the ListToolbar's `layout`)
 * <PageHeader
 *   title="Tasks"
 *   actions={<Button>New task</Button>}
 *   tabs={<Tabs value={scope} onValueChange={setScope}><TabsList><TabsTrigger value="mine">My tasks</TabsTrigger><TabsTrigger value="group">Group</TabsTrigger></TabsList></Tabs>}
 * />
 *
 * @example
 * // A main page's own look: a still ground with one drawing
 * <PageHeader
 *   ground="mesh"
 *   tone="green"
 *   art={<Illustration name="sketch-spaces" />}
 *   title="Spaces"
 *   description="Twelve spaces. Three have something new for you."
 *   actions={<Button>New space</Button>}
 * />
 *
 * @example
 * // A space: its mark beside the title, its tabs on the page's edge
 * <PageHeader mark={<PlaceIcon kind="space" size="lg" icon={space.icon} />} title={space.name} tabs={<ScopeTabs … />} />
 *
 * @example
 * // With breadcrumb, back button and actions
 * <PageHeader
 *   breadcrumb={<Breadcrumb>…</Breadcrumb>}
 *   backHref="/settings"
 *   title="API Keys"
 *   description="Manage keys for this workspace."
 *   actions={<Button>New key</Button>}
 * />
 */
export function PageHeader({
  title,
  mark,
  description,
  breadcrumb,
  backHref,
  backRender,
  onBack,
  backLabel = "Go back",
  titleLines = 2,
  meta,
  actions,
  secondaryMenu,
  tabs,
  toolbar,
  ground,
  tone,
  art,
  className,
  children,
  ...props
}: PageHeaderProps) {
  const hasBack = Boolean(onBack || backRender || backHref);
  const hasRight = Boolean(actions || secondaryMenu);
  // The link form of the back affordance. It is NAVIGATION, so it stays a real link wearing the
  // button's classes — routing a link through `Button` would put `role="button"` on it.
  // `backRender` lets the host pass its framework link (client-side navigation); `backHref` is
  // the plain-anchor shorthand. `buttonVariants({ size: "icon-sm" })` is the same square the
  // button form renders, so every back affordance is pixel-identical.
  const backLink = useRender({
    render: backRender ?? <AppLink href={backHref} />,
    props: {
      "aria-label": backLabel,
      "data-slot": "page-header-back",
      className: cn(
        buttonVariants({ variant: "ghost", size: "icon-sm" }),
        "-ms-2 shrink-0",
      ),
      children: <ChevronLeft aria-hidden />,
    },
  });

  // The ground wears one colour a drawing can take: a tag hue or warm. `grain-soft` is always warm;
  // `conic` keeps its own colours.
  const tinted =
    ground === "grain-soft" ||
    (ground !== "conic" &&
      tone !== undefined &&
      tone !== "accent" &&
      tone !== "lilac");
  const muted = ground ? "text-hero-ink-muted" : "text-muted-foreground";
  const words = (
    <>
      <div className="flex items-center gap-1">
        {hasBack && onBack ? (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={backLabel}
            data-slot="page-header-back"
            // Logical, not physical: `-ml-2` pulled the back affordance the WRONG way in RTL
            // (B6-05). The anchor form beside it already used `-ms-2`.
            className="-ms-2 shrink-0"
            onClick={onBack}
          >
            <ChevronLeft />
          </Button>
        ) : null}
        {hasBack && !onBack ? backLink : null}
        {/* min-w-0 lets the h1 shrink below its content width inside the flex row above —
                without it, the flex item's default `min-width: auto` would stop TruncatedText's
                inner span from ever measuring an overflow. TruncatedText owns the actual
                truncate/line-clamp class; the h1 stays the accessible heading. */}
        <h1
          data-slot="page-header-title"
          data-title-lines={titleLines}
          className={cn(
            // A title never pushes the page sideways: an unbroken token breaks anywhere, both
            // when it wraps freely and inside a multi-line clamp (where a token wider than
            // the line was clipped with no ellipsis). The page-title step is 26/32 and carries
            // its weight, 600 (TYP-21, UI ground rules T1).
            "min-w-0 font-heading text-page-title text-balance wrap-anywhere",
            ground ? "text-hero-ink" : "text-foreground",
          )}
        >
          {titleLines === "none" ? (
            title
          ) : (
            <TruncatedText lines={titleLines}>{title}</TruncatedText>
          )}
        </h1>
      </div>
      {description ? (
        <p
          data-slot="page-header-description"
          className={cn(
            "text-sm wrap-break-word",
            muted,
            ground && "max-w-prose text-pretty",
          )}
        >
          {description}
        </p>
      ) : null}
      {meta ? (
        <div
          data-slot="page-header-meta"
          className={cn("flex flex-wrap items-center gap-2 text-sm", muted)}
        >
          {meta}
        </div>
      ) : null}
    </>
  );
  const titleBlock =
    mark != null ? (
      <div className="flex min-w-0 items-start gap-4">
        <div data-slot="page-header-mark" className="mt-0.5 flex shrink-0">
          {mark}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-1">{words}</div>
      </div>
    ) : (
      words
    );

  return (
    <header
      data-slot="page-header"
      data-ground={ground}
      className={cn(
        "flex flex-col gap-2",
        // A ground is sized by its container query, so it has no width of its own to shrink to.
        ground && "w-full",
        // Directly in a ShellPage (a 24px column) with the tabs
        // last, the page below sits 12px under the tabs (the 24px gap less 12px) — the
        // ListToolbar tabs rhythm. Anywhere else, spacing is the host's and nothing overlaps.
        "[[data-slot=shell-page]>&]:has-[>[data-slot=page-header-tabs]:last-child]:-mb-3",
        className,
      )}
      {...props}
    >
      {breadcrumb ? (
        <div data-slot="page-header-breadcrumb">{breadcrumb}</div>
      ) : null}

      {ground ? (
        <HeroSurface
          data-slot="page-header-ground"
          variant={ground}
          tone={tone}
          // A page is opened many times a day: its ground is a still frame.
          moving={false}
          className={cn(
            "@container/ground rounded-card",
            // The light falls where the drawing stands.
            ground === "daylight" && art != null && "[--wash-ax:86%]",
          )}
        >
          <div
            className={cn(
              "flex flex-col gap-5 p-5 @xl/ground:min-h-44 @xl/ground:justify-center @xl/ground:px-8 @xl/ground:py-7",
              art != null && "@xl/ground:pe-44 @3xl/ground:pe-60",
            )}
          >
            <div
              className={cn(
                "flex min-w-0 flex-col gap-1.5",
                // On a phone the drawing stands beside the title and the words run under both.
                art != null &&
                  "@max-xl/ground:*:first:min-h-15 @max-xl/ground:*:first:items-end @max-xl/ground:*:first:pe-22",
              )}
            >
              {titleBlock}
            </div>
            {hasRight ? (
              <div
                data-slot="page-header-actions"
                className="flex max-w-full flex-wrap items-center gap-2"
              >
                {actions}
                {secondaryMenu}
              </div>
            ) : null}
          </div>
          {art != null ? (
            <div
              data-slot="page-header-art"
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute end-4 top-5 flex w-20 items-center justify-center @xl/ground:inset-y-0 @xl/ground:end-8 @xl/ground:w-28 @3xl/ground:end-14 @3xl/ground:w-40 [--illustration-scale:0.6] @xl/ground:[--illustration-scale:0.8] @3xl/ground:[--illustration-scale:1] *:h-auto *:w-full",
                // A drawing's own pale accent washes out on a tinted ground: it takes the ground's hue.
                tinted && "ground-art",
              )}
            >
              {art}
            </div>
          ) : null}
        </HeroSurface>
      ) : (
        // flex-wrap + the title block's basis-48 let the actions row wrap BELOW the title once
        // the row can't give the h1 a readable minimum (~basis-48) — without it, the shrink-0
        // actions crushed the title to a few characters at narrow widths. On its own wrapped
        // line the actions row keeps the header's end alignment via ms-auto.
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          {/* Title block */}
          <div className="flex min-w-0 grow basis-48 flex-col gap-1">
            {titleBlock}
          </div>

          {/* Actions */}
          {hasRight ? (
            <div
              data-slot="page-header-actions"
              // On its own wrapped line a set wider than the screen wraps too, end-aligned, instead
              // of running off the edge (three secondary buttons on a phone).
              className="ms-auto flex max-w-full shrink-0 flex-wrap items-center justify-end gap-2"
            >
              {actions}
              {secondaryMenu}
            </div>
          ) : null}
        </div>
      )}

      {toolbar ? (
        <div
          data-slot="page-header-toolbar"
          // The list page rhythm: 24px under the title block (16px on a phone).
          className="mt-4 w-full min-w-0 max-md:mt-2"
        >
          <LazyListToolbar {...toolbar} tabs={tabs} />
        </div>
      ) : tabs != null ? (
        <div
          data-slot="page-header-tabs"
          // The list page rhythm (ListToolbar's tabs row): 24px under the title block.
          className="mt-4 flex flex-wrap items-center gap-2"
        >
          {tabs}
        </div>
      ) : null}

      {children}
    </header>
  );
}

/** Props accepted by `PageHeaderSkeleton`. */
export interface PageHeaderSkeletonProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /** Draws a description line under the title. @default false */
  description?: boolean;
  /** Draws the toolbar row (a list page). @default false */
  toolbar?: boolean;
  /** Holds the height of a header on a `ground`, on the quiet surface. @default false */
  ground?: boolean;
}

/**
 * `PageHeaderSkeleton` — a page header's placeholder (API-67, DS-2.31): the title at the page
 * title's height, an optional description and an optional toolbar row, in the header's own
 * rhythm, hidden from assistive technology.
 *
 * @example
 * <PageHeaderSkeleton description toolbar />
 */
export function PageHeaderSkeleton({
  description = false,
  toolbar = false,
  ground = false,
  className,
  ...props
}: PageHeaderSkeletonProps) {
  const title = (
    <>
      <SkeletonText size="title" />
      {description ? <SkeletonText className="mt-1" /> : null}
    </>
  );
  return (
    <div
      aria-hidden
      data-slot="page-header-skeleton"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    >
      {ground ? (
        <div data-surface className="@container/ground rounded-card bg-surface">
          <div className="flex min-h-26 flex-col justify-center gap-1.5 p-5 @xl/ground:min-h-44 @xl/ground:px-8 @xl/ground:py-7">
            {title}
          </div>
        </div>
      ) : (
        title
      )}
      {toolbar ? (
        <div className="mt-4 flex items-center gap-2 max-md:mt-2">
          <Skeleton className="h-8 w-56 rounded-control" />
          <Skeleton className="ms-auto h-8 w-24 rounded-control" />
        </div>
      ) : null}
    </div>
  );
}

/** Props accepted by `RowPageSkeleton`. */
export interface RowPageSkeletonProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /** How many rows. @default 8 */
  rows?: number;
  /** The rows' lead, as `ItemSkeleton`'s `media`: a tile, a circle or the 16px status glyph. @default true */
  media?: boolean | "tile" | "circle" | "glyph";
  /** Draws the page header's toolbar row. @default true */
  toolbar?: boolean;
}

/**
 * `RowPageSkeleton` — a list page while it loads (API-67, DS-2.31): the page header's skeleton,
 * then `rows` item rows, so the page keeps its layout when the rows arrive. Hidden from assistive
 * technology; the page's region carries `aria-busy`.
 *
 * @example
 * <ShellPage aria-busy><RowPageSkeleton rows={10} /></ShellPage>
 */
export function RowPageSkeleton({
  rows = 8,
  media = true,
  toolbar = true,
  className,
  ...props
}: RowPageSkeletonProps) {
  return (
    <div
      aria-hidden
      data-slot="row-page-skeleton"
      className={cn("flex flex-col gap-6 max-md:gap-4", className)}
      {...props}
    >
      <PageHeaderSkeleton toolbar={toolbar} />
      <ItemGroup variant="flush">
        {Array.from({ length: Math.max(0, rows) }, (_, i) => (
          <ItemSkeleton key={i} media={media} description trailing />
        ))}
      </ItemGroup>
    </div>
  );
}

/** Props accepted by `SectionHeading`. */
export interface SectionHeadingProps extends React.ComponentPropsWithRef<"h2"> {
  /**
   * `md` titles a page section (16px, medium); `sm` titles a card or panel section (14px,
   * medium).
   * @default "md"
   */
  size?: "sm" | "md";
  /**
   * `eyebrow` is the quiet label above a group — 12px, muted, medium — instead of a title.
   * @default "default"
   */
  variant?: "default" | "eyebrow";
  /**
   * Content at the end of the row — a "View all" link, a small action.
   * @default undefined
   */
  actions?: React.ReactNode;
  /**
   * The heading element, for the document outline.
   * @default "h2"
   */
  as?: "h2" | "h3" | "h4";
}

/**
 * `SectionHeading` — the title of an in-page section, below the `PageHeader`: `md` for a page
 * section, `sm` inside a card, and the muted `eyebrow` for a quiet group label. Optional trailing
 * `actions` sit on the same row.
 *
 * @example
 * <SectionHeading actions={<Button variant="ghost" size="sm">View all</Button>}>Recent activity</SectionHeading>
 * @example
 * <SectionHeading variant="eyebrow" as="h3">Pinned</SectionHeading>
 */
export function SectionHeading({
  size = "md",
  variant = "default",
  actions,
  as: Heading = "h2",
  className,
  children,
  ...props
}: SectionHeadingProps) {
  const heading = (
    <Heading
      data-slot="section-heading"
      data-size={size}
      data-variant={variant}
      className={cn(
        "min-w-0 truncate",
        variant === "eyebrow"
          ? "text-xs font-medium text-muted-foreground"
          : size === "sm"
            ? "text-sm font-medium text-foreground"
            : "text-base font-medium text-foreground",
        actions == null && className,
      )}
      {...(actions == null ? props : {})}
    >
      {children}
    </Heading>
  );
  if (actions == null) return heading;
  return (
    <div
      data-slot="section-heading-row"
      className={cn(
        "flex min-w-0 items-center justify-between gap-2",
        className,
      )}
    >
      {heading}
      <div className="flex shrink-0 items-center gap-1.5">{actions}</div>
    </div>
  );
}
