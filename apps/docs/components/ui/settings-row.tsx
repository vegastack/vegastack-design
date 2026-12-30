// @vegastack settings-row@0.231.8 sha256-s1AibO4lrut/GFQw3WJ/GQs7DHFlaa8cxAzcUhGQywc=

import * as React from "react";
import { ChevronRight, ChevronsUpDown } from "lucide-react";
import { cn } from "@vegastack/design";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";

/**
 * Heading levels `SettingsSection` will render its `title` as. A settings page nests
 * sections at different depths, and a heading level is a DOCUMENT-STRUCTURE fact the page
 * owns, not something the component can infer — a screen-reader user navigating by heading
 * gets a broken outline when every section hard-codes `<h3>`.
 */
export type SettingsSectionTitleTag = "h2" | "h3" | "h4" | "h5" | "h6";

/** Props accepted by `SettingsSection`. */
export interface SettingsSectionProps extends Omit<
  React.ComponentProps<"section">,
  "title"
> {
  /**
   * Section heading rendered above the grouped content.

   * @default undefined
   */
  title?: React.ReactNode;
  /**
   * Heading element the `title` renders as. Pick the level that continues the page's
   * outline — `h2` directly under the page `h1`, `h3` inside an `h2` group, and so on.
   * The visual size never changes (it is the `text-base font-medium` role either way); only the
   * document structure does.
   *
   * `as` rather than Base UI `render` on purpose: `useRender` calls `React.useRef`
   * internally, which would force `'use client'` onto this file and cost the whole
   * settings family its server-safe status for a prop that only picks a tag name.
   *
   * @default 'h3'
   */
  titleAs?: SettingsSectionTitleTag;
  /**
   * Supporting description rendered under the title (muted).

   * @default undefined
   */
  description?: React.ReactNode;
  /**
   * Section-level actions ("Sign out other devices", "New attribute") on the SAME row as the
   * title, right-aligned. They wrap under the title only when the row runs out of room.
   * @default undefined
   */
  actions?: React.ReactNode;
  /**
   * How the header sits against the content. `stacked` puts the title, description and actions
   * above the children. `split` puts them in a left column beside the children once the SECTION
   * itself is 48rem (768px) wide — a container query (`@container/settings-section`), not a
   * viewport breakpoint, so a page squeezed by a side panel or a dialog stacks while the same page
   * at full width splits. The left column is 14rem at most, 18rem once the section reaches 64rem,
   * so the fields keep the room; it stays sticky under the page header (`top-20`) while the
   * settings scroll past. Narrower, it stacks exactly like `stacked`. In `split`, `className` and
   * `style` dress the section's own box (its spacing on the page, `scroll-mt-*`); the header and
   * content sit in an inner `data-slot="settings-section-grid"`, which owns their gap.
   * Use `split` for a long settings page where each section is one setting with room to explain it.
   * @default "stacked"
   */
  layout?: "stacked" | "split";
  /**
   * One line under the card that qualifies the whole group ("Security emails always send."), lined
   * up with the rows' text. A link in it is underlined.
   * @default undefined
   */
  footnote?: React.ReactNode;
}

/**
 * `SettingsSection` — a titled group of settings. Renders an optional `title`,
 * `description` and right-aligned `actions` above its `children` (typically a `SettingsCard`).
 * The actions stay on the title row beside a long description (top-aligned to the title), and
 * wrap under it only when the header is too narrow for both. `layout="split"` moves the header
 * into a sticky left column beside the children once the section itself is 48rem wide (a
 * container query, so a side panel or dialog that narrows the page stacks it).
 *
 * Pure presentational and server-safe — no hooks, no `'use client'`.
 *
 * @example
 * <SettingsSection titleAs="h2" title="Notifications" description="Choose what you hear about.">
 *   <SettingsCard>
 *     <SettingsRow label="Email" description="Product updates and tips.">
 *       <Switch defaultChecked />
 *     </SettingsRow>
 *   </SettingsCard>
 * </SettingsSection>
 * <SettingsSection layout="split" titleAs="h2" title="Web access" description="What it may open." actions={<Button>Reset</Button>}>
 *   <SettingsCard>…</SettingsCard>
 * </SettingsSection>
 */
export function SettingsSection({
  className,
  title,
  titleAs: TitleTag = "h3",
  description,
  actions,
  layout = "stacked",
  footnote,
  children,
  ref,
  ...props
}: SettingsSectionProps) {
  const split = layout === "split";
  const note =
    footnote != null ? (
      <p
        data-slot="settings-section-footnote"
        className="px-5 text-small text-pretty text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-foreground"
      >
        {footnote}
      </p>
    ) : null;
  const header =
    title != null || description != null || actions != null ? (
      <div
        data-slot="settings-section-header"
        className={cn(
          "flex flex-wrap items-center justify-between gap-x-4 gap-y-2 has-data-[slot=settings-section-description]:items-start",
          // Split: one sticky column, the actions under the text rather than beside it.
          split &&
            "@3xl/settings-section:sticky @3xl/settings-section:top-20 @3xl/settings-section:flex-col @3xl/settings-section:flex-nowrap @3xl/settings-section:items-start @3xl/settings-section:justify-start @3xl/settings-section:gap-y-3",
        )}
      >
        <div
          className={cn(
            "flex min-w-0 flex-col gap-1 has-data-[slot=settings-section-description]:flex-[1_1_16rem]",
            split &&
              "@3xl/settings-section:has-data-[slot=settings-section-description]:flex-none",
          )}
        >
          {title != null && (
            <TitleTag
              data-slot="settings-section-title"
              className="font-heading text-base font-medium text-foreground"
            >
              {title}
            </TitleTag>
          )}
          {description != null && (
            <p
              data-slot="settings-section-description"
              className="text-sm text-muted-foreground"
            >
              {description}
            </p>
          )}
        </div>
        {actions != null && (
          <div
            data-slot="settings-section-actions"
            className={cn(
              "ms-auto flex shrink-0 items-center gap-2",
              split &&
                "@3xl/settings-section:ms-0 @3xl/settings-section:flex-wrap",
            )}
          >
            {actions}
          </div>
        )}
      </div>
    ) : null;
  if (!split)
    return (
      <section
        ref={ref}
        data-slot="settings-section"
        data-layout={layout}
        className={cn("flex flex-col gap-3", className)}
        {...props}
      >
        {header}
        {children}
        {note}
      </section>
    );
  // Split: the section is the container its own width is measured on, so the columns follow the
  // room the section is given (a side panel, a dialog), never the viewport.
  return (
    <section
      ref={ref}
      data-slot="settings-section"
      data-layout={layout}
      className={cn("@container/settings-section", className)}
      {...props}
    >
      <div
        data-slot="settings-section-grid"
        className="flex flex-col gap-4 @3xl/settings-section:grid @3xl/settings-section:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] @3xl/settings-section:items-start @3xl/settings-section:gap-x-8 @5xl/settings-section:grid-cols-[minmax(0,18rem)_minmax(0,1fr)]"
      >
        {header}
        {/* One grid cell for every child, in the right column even when there is no header. */}
        <div
          data-slot="settings-section-content"
          className="flex min-w-0 flex-col gap-3 @3xl/settings-section:col-start-2"
        >
          {children}
          {note}
        </div>
      </div>
    </section>
  );
}

/** Props accepted by `SettingsCard`. */
export type SettingsCardProps = React.ComponentProps<typeof Card>;

/**
 * `SettingsCard` — the container that groups `SettingsRow`s into one surface.
 *
 * **It IS upstream's `Card`**, not a second card recipe: the radius comes from `card.tsx`, so a
 * settings card and every other card on the page are the same object. One look (DS-2.31, the
 * design's Settings): a tonal `bg-surface` card with no edge and no outline — `variant` is ignored
 * (kept in the props until R2 so callers compile) and the `--surface-edge` outline is not drawn
 * (`data-surface="flat"`; forced colours still give it an edge). Its rows keep inset dividers
 * (BRD-14) and reach the card's own edges, whose corners clip a hovered row. A group of one row is
 * a `SettingsCapsule`.
 * Content that is not rows goes in `SettingsCardContent`.
 *
 * Pure presentational and server-safe — no hooks, no `'use client'` (`Card` has none either).
 *
 * @example
 * <SettingsCard>
 *   <SettingsRow label="Email notifications"><Switch /></SettingsRow>
 * </SettingsCard>
 */
export function SettingsCard({
  className,
  ref,
  // Ignored: one look (DS-2.31). Removed from the type in R2 (DS-3.11).
  variant: _variant,
  ...props
}: SettingsCardProps) {
  return (
    <Card
      ref={ref}
      data-slot="settings-card"
      data-surface="flat"
      className={cn("gap-0 border-0 bg-surface py-0", className)}
      {...props}
    />
  );
}

/** Props accepted by `SettingsCardContent`. */
export type SettingsCardContentProps = React.ComponentProps<"div">;

/**
 * `SettingsCardContent` — content in a `SettingsCard` that is not a row (a paragraph, a list, a
 * preview, a form block), padded as a row is, so it lines up with the rows above and below and
 * the app never restates `p-3`/`p-4` (DS-2.31).
 *
 * @example
 * <SettingsCard>
 *   <SettingsCardContent>These skills are always on for this agent.</SettingsCardContent>
 * </SettingsCard>
 */
export function SettingsCardContent({
  className,
  ...props
}: SettingsCardContentProps) {
  return (
    <div
      data-slot="settings-card-content"
      className={cn("flex flex-col gap-3 px-5 py-3.5 text-sm", className)}
      {...props}
    />
  );
}

/** A sized control slot: its first child (the control) fills it; a trailing icon keeps its size. */
const CONTROL_FILL = "w-full [&>:first-child]:min-w-0 [&>:first-child]:flex-1";

/**
 * No `controlSize`: `md` when the slot holds one of the system's field controls, found by its
 * `data-slot` — written out literally, because Tailwind only generates the classes it can read.
 */
const FIELD_CONTROL_DEFAULT =
  "has-[[data-slot=input],[data-slot=input-group],[data-slot=textarea],[data-slot=select-trigger],[data-slot=combobox-chips],[data-slot=native-select-wrapper],[data-slot=date-picker-trigger],[data-slot=date-range-picker-trigger],[data-slot=people-picker],[data-slot=searchable-select],[data-slot=number-field],[data-slot=chip-input-root]]:w-full @sm/settings-row:has-[[data-slot=input],[data-slot=input-group],[data-slot=textarea],[data-slot=select-trigger],[data-slot=combobox-chips],[data-slot=native-select-wrapper],[data-slot=date-picker-trigger],[data-slot=date-range-picker-trigger],[data-slot=people-picker],[data-slot=searchable-select],[data-slot=number-field],[data-slot=chip-input-root]]:w-64 @sm/settings-row:has-[[data-slot=input],[data-slot=input-group],[data-slot=textarea],[data-slot=select-trigger],[data-slot=combobox-chips],[data-slot=native-select-wrapper],[data-slot=date-picker-trigger],[data-slot=date-range-picker-trigger],[data-slot=people-picker],[data-slot=searchable-select],[data-slot=number-field],[data-slot=chip-input-root]]:max-w-1/2 [&>:first-child:is([data-slot=input],[data-slot=input-group],[data-slot=textarea],[data-slot=select-trigger],[data-slot=combobox-chips],[data-slot=native-select-wrapper],[data-slot=date-picker-trigger],[data-slot=date-range-picker-trigger],[data-slot=people-picker],[data-slot=searchable-select],[data-slot=number-field],[data-slot=chip-input-root],:has(:is([data-slot=input],[data-slot=input-group],[data-slot=textarea],[data-slot=select-trigger],[data-slot=combobox-chips],[data-slot=native-select-wrapper],[data-slot=date-picker-trigger],[data-slot=date-range-picker-trigger],[data-slot=people-picker],[data-slot=searchable-select],[data-slot=number-field],[data-slot=chip-input-root]),~:is([data-slot=input],[data-slot=input-group],[data-slot=textarea],[data-slot=select-trigger],[data-slot=combobox-chips],[data-slot=native-select-wrapper],[data-slot=date-picker-trigger],[data-slot=date-range-picker-trigger],[data-slot=people-picker],[data-slot=searchable-select],[data-slot=number-field],[data-slot=chip-input-root]),~*_:is([data-slot=input],[data-slot=input-group],[data-slot=textarea],[data-slot=select-trigger],[data-slot=combobox-chips],[data-slot=native-select-wrapper],[data-slot=date-picker-trigger],[data-slot=date-range-picker-trigger],[data-slot=people-picker],[data-slot=searchable-select],[data-slot=number-field],[data-slot=chip-input-root])))]:min-w-0 [&>:first-child:is([data-slot=input],[data-slot=input-group],[data-slot=textarea],[data-slot=select-trigger],[data-slot=combobox-chips],[data-slot=native-select-wrapper],[data-slot=date-picker-trigger],[data-slot=date-range-picker-trigger],[data-slot=people-picker],[data-slot=searchable-select],[data-slot=number-field],[data-slot=chip-input-root],:has(:is([data-slot=input],[data-slot=input-group],[data-slot=textarea],[data-slot=select-trigger],[data-slot=combobox-chips],[data-slot=native-select-wrapper],[data-slot=date-picker-trigger],[data-slot=date-range-picker-trigger],[data-slot=people-picker],[data-slot=searchable-select],[data-slot=number-field],[data-slot=chip-input-root]),~:is([data-slot=input],[data-slot=input-group],[data-slot=textarea],[data-slot=select-trigger],[data-slot=combobox-chips],[data-slot=native-select-wrapper],[data-slot=date-picker-trigger],[data-slot=date-range-picker-trigger],[data-slot=people-picker],[data-slot=searchable-select],[data-slot=number-field],[data-slot=chip-input-root]),~*_:is([data-slot=input],[data-slot=input-group],[data-slot=textarea],[data-slot=select-trigger],[data-slot=combobox-chips],[data-slot=native-select-wrapper],[data-slot=date-picker-trigger],[data-slot=date-range-picker-trigger],[data-slot=people-picker],[data-slot=searchable-select],[data-slot=number-field],[data-slot=chip-input-root])))]:flex-1";

/** Props accepted by `SettingsCardSkeleton`. */
export interface SettingsCardSkeletonProps extends SettingsCardProps {
  /** How many rows the loaded card shows. @default 3 */
  rows?: number;
  /** Whether the loaded rows carry a description under their label. @default true */
  description?: boolean;
}

/**
 * `SettingsCardSkeleton` — a settings card while its rows load, at the rows' own height, so the
 * content replaces it with no shift.
 *
 * @example
 * <SettingsCardSkeleton rows={4} />
 */
export function SettingsCardSkeleton({
  rows = 3,
  description = true,
  ...props
}: SettingsCardSkeletonProps) {
  return (
    <SettingsCard aria-hidden {...props}>
      {Array.from({ length: rows }, (_, i) => (
        <SettingsRow
          key={i}
          label={<Skeleton className="my-0.5 h-4 w-40 max-w-full" />}
          description={
            description ? (
              <Skeleton className="my-1 h-3 w-64 max-w-full" />
            ) : undefined
          }
          controlSize="auto"
        >
          <Skeleton className="h-5 w-9 rounded-full" />
        </SettingsRow>
      ))}
    </SettingsCard>
  );
}

/** Props accepted by `SettingsRow`. */
export interface SettingsRowProps extends React.ComponentProps<"div"> {
  /**
   * The row's leading mark: an icon, a `Logo`, an avatar. The divider above the row starts at the
   * label, past it.
   * @default undefined
   */
  lead?: React.ReactNode;
  /**
   * `inline` puts a muted label in a fixed 120px column with the value or field beside it (a
   * profile's Name, Email). In a row under 320px the label sits above it, so the field keeps the width.
   * @default "default"
   */
  layout?: "default" | "inline";
  /** `destructive` writes the label in the destructive ink ("Delete account"). @default "default" */
  tone?: "default" | "destructive";
  /**
   * Where the whole row goes. The label becomes the link and its hit area covers the row; a control
   * in `children` stays its own target above it.
   * @default undefined
   */
  href?: string;
  /**
   * The element that opens the row, when it is not a plain `<a href>`: the app's router link, or a
   * `<button type="button" onClick>` for a row that acts in place.
   * @default undefined
   */
  render?: React.ReactElement<{
    className?: string;
    children?: React.ReactNode;
  }>;
  /**
   * What a row that opens something ends in: `chevron` for a page, `menu` for a pick-list, `none`
   * for an action.
   * @default "chevron", or "none" when `tone` is "destructive"
   */
  affordance?: "chevron" | "menu" | "none";
  /**
   * The row label rendered on the left (heading line of the row).
   */
  label: React.ReactNode;
  /**
   * Optional supporting description rendered under the label (muted).

   * @default undefined
   */
  description?: React.ReactNode;
  /**
   * The control rendered on the right — a `Switch`, `Input`, `Button`, badge,
   * or read-only value.

   * @default undefined
   */
  children?: React.ReactNode;
  /**
   * A button that goes with the control ("Set up" beside a switch). It sits before the control; on
   * a narrow row it goes under the description, and the control stays beside the label. For a plain
   * row: one that opens something (`href`, `render`) or is `inline` keeps its own layout.
   * @default undefined
   */
  action?: React.ReactNode;
  /**
   * ID of the form control rendered in `children`. When provided, the visual
   * row label renders as a real `<label htmlFor={controlId}>`.

   * @default undefined
   */
  controlId?: string;
  /**
   * Props merged onto the generated label element when `controlId` is provided.

   * @default undefined
   */
  labelProps?: React.ComponentProps<"label">;
  /**
   * The control's width once the row sits side by side, so every row's control shares one
   * width and one right edge: `sm` 160px, `md` 256px, `lg` 320px, and never more than half the
   * row, so a narrow row (a side panel open beside the page) keeps room for its label and
   * description — the first child of the control slot fills it (a trailing status icon or button
   * keeps its own size). `auto` keeps the
   * control's own width (a switch, a button, a read-only value). Below the row's side-by-side
   * width the control spans the row whatever the size. Never set a width class on the control
   * itself — pick a size.
   * @default "md" for a field control (input, input group, textarea, select, combobox, searchable, country or region select, date or people picker, number field), otherwise "auto"
   */
  controlSize?: "sm" | "md" | "lg" | "auto";
  /**
   * The row's trailing fact ("At work", "62%", when it was added). With `children`, the control
   * (Remove, a menu) swaps in over it on hover, on focus within the row and while its menu is open
   * (API-66), so no gutter is kept for the control; on touch the control shows.
   * @default undefined
   */
  meta?: React.ReactNode;
}

/**
 * `SettingsRow` — one setting: a `label` (plus optional `description`) on the
 * left and a control slot (`children`) on the right. Stacked rows in a `SettingsCard` keep an inset
 * divider (BRD-14) that starts at the label and never moves or fades. With `href` or `render` the
 * whole row opens something: a hover fill from edge to edge, line to line, and a chevron.
 *
 * The row is its OWN named `@container` (`@container/settings-row`) — its
 * label/control layout stacks or goes horizontal based on the row's own measured
 * width, not the viewport. That means a row placed in a narrow card on a wide
 * screen still stacks (e.g. a settings panel in a split view or a dialog), while
 * the same row in a full-width page goes horizontal — something a `sm:` viewport
 * breakpoint can't express. Works standalone (no `SettingsCard` required): the
 * outer element establishes the container, the inner layout row queries it.
 *
 * The control slot has one measure per `controlSize` (160/256/320px, at most half the row), so stacked rows line their
 * controls up on one right edge AND one left edge. Left unset, a row holding a field control
 * (input, input group, textarea, select, combobox, date or people picker) takes `md`, detected
 * in CSS from the control's `data-slot`, and any other control keeps its own width.
 *
 * Pure presentational and server-safe — no hooks, no `'use client'`.
 *
 * @example
 * <SettingsRow label="Workspace name" description="Shown across the product.">
 *   <Input defaultValue="Acme" />
 * </SettingsRow>
 * <SettingsRow label="Language" controlSize="lg"><LanguagePicker /></SettingsRow>
 * <SettingsRow lead={<Bell />} label="Devices" meta="3" render={<Link href="/settings/devices" />} />
 * <SettingsRow layout="inline" label="Email">mk@aster.in</SettingsRow>
 * <SettingsRow tone="destructive" label="Delete account" render={<button type="button" onClick={open} />} />
 */
export function SettingsRow({
  className,
  label,
  description,
  children,
  action,
  controlId,
  labelProps,
  controlSize,
  meta,
  lead,
  layout = "default",
  tone = "default",
  href,
  render,
  affordance = tone === "destructive" ? "none" : "chevron",
  ref,
  ...props
}: SettingsRowProps) {
  const id = React.useId();
  const inline = layout === "inline";
  const press = href !== undefined || render !== undefined;
  const fact = meta != null;
  const swap = fact && children != null;
  const control = children != null || (fact && !press);
  const labelClass = cn(
    "text-sm font-medium text-foreground",
    inline && "font-normal text-muted-foreground",
    tone === "destructive" && "text-destructive-text",
    labelProps?.className,
  );
  const described = press && description != null;
  let name: React.ReactNode;
  if (press) {
    // The label is the one control and its hit area is the row, so the row never nests a control
    // inside a link; anything in `children` sits above it.
    // Only what this row sets: an undefined key would erase the element's own.
    const opener = {
      ...(href !== undefined && { href }),
      ...(described && { "aria-describedby": `${id}-description` }),
      "data-slot": "settings-row-opener",
      // In a sortable card the row drags by its whole self, its opener included.
      "data-drag-surface": "",
      className: cn(
        labelClass,
        "text-start outline-none after:absolute after:inset-0 after:rounded-[inherit] focus-visible:bg-none",
        render?.props.className,
      ),
      children: label,
    };
    name = render ? (
      React.cloneElement(render, opener)
    ) : (
      <a {...opener}>{label}</a>
    );
  } else {
    const LabelTag = controlId ? "label" : "span";
    name = (
      <LabelTag
        {...(controlId ? { htmlFor: controlId } : {})}
        {...(controlId ? labelProps : undefined)}
        className={labelClass}
      >
        {label}
      </LabelTag>
    );
  }
  const factText = fact ? (
    <span
      data-slot="settings-row-meta"
      className={cn(
        "min-w-0 truncate text-sm text-muted-foreground tabular-nums",
        swap &&
          "transition-opacity duration-instant pointer-coarse:invisible pointer-fine:group-hover/settings-row:opacity-0 pointer-fine:group-focus-within/settings-row:opacity-0 pointer-fine:group-has-data-popup-open/settings-row:opacity-0",
      )}
    >
      {meta}
    </span>
  ) : null;
  const Affordance = affordance === "menu" ? ChevronsUpDown : ChevronRight;
  return (
    <div
      ref={ref}
      data-slot="settings-row"
      data-divided=""
      data-press={press ? "" : undefined}
      data-tone={tone === "default" ? undefined : tone}
      data-layout={inline ? "inline" : undefined}
      className={cn(
        "group/settings-row @container/settings-row relative flex items-center gap-3 px-5",
        // A row between lines is a band (BRD-12): it fills the card's width and the lines stay.
        press &&
          "transition-colors duration-instant hover:bg-state-hover has-data-popup-open:bg-state-hover has-[[data-slot=settings-row-opener]:focus-visible]:bg-state-focus",
        className,
      )}
      {...props}
    >
      {lead != null && (
        <span
          data-slot="settings-row-lead"
          className={cn(
            "flex shrink-0 items-center [&>svg:not([class*='size-'])]:size-4.5",
            // Beside two lines or more its own height decides (LAY-27): an icon (under 22px) is centred
            // on the label's line, a tile or a face on the label and the description's first line, so
            // a third line leaves it at the top. `100%` is the mark's height.
            description != null &&
              !inline &&
              "mt-3.5 translate-y-[calc(clamp(0.625rem,(100%-1.375rem)*99,1.3125rem)-50%)] self-start",
            tone === "destructive"
              ? "text-destructive-text"
              : "text-muted-foreground",
          )}
        >
          {lead}
        </span>
      )}
      <div
        data-slot="settings-row-body"
        className={cn(
          "row-divider flex min-w-0 flex-1 self-stretch py-3.5",
          press
            ? "items-center gap-4"
            : inline
              ? "flex-col gap-1 @xs/settings-row:flex-row @xs/settings-row:items-center @xs/settings-row:gap-4"
              : action != null
                ? [
                    "grid items-center gap-x-4 gap-y-3",
                    // No control, no column for one: the button keeps the row's edge.
                    control
                      ? "grid-cols-[minmax(0,1fr)_auto] @sm/settings-row:grid-cols-[minmax(0,1fr)_auto_auto]"
                      : "@sm/settings-row:grid-cols-[minmax(0,1fr)_auto]",
                  ]
                : [
                    "flex-col gap-3 @sm/settings-row:flex-row @sm/settings-row:items-center @sm/settings-row:justify-between @sm/settings-row:gap-4",
                    // A switch is narrow: its row stays side by side at every width, a phone's included.
                    "has-[>[data-slot=settings-row-control]>[data-slot=switch]]:flex-row has-[>[data-slot=settings-row-control]>[data-slot=switch]]:items-center has-[>[data-slot=settings-row-control]>[data-slot=switch]]:justify-between has-[>[data-slot=settings-row-control]>[data-slot=switch]]:gap-4",
                    // So does a row whose control is its ⋯, or the × a sortable card gives it.
                    "has-[>[data-slot=settings-row-control]>:is([data-slot=row-actions-menu-trigger],[data-slot=sortable-list-remove])]:flex-row has-[>[data-slot=settings-row-control]>:is([data-slot=row-actions-menu-trigger],[data-slot=sortable-list-remove])]:items-center has-[>[data-slot=settings-row-control]>:is([data-slot=row-actions-menu-trigger],[data-slot=sortable-list-remove])]:justify-between has-[>[data-slot=settings-row-control]>:is([data-slot=row-actions-menu-trigger],[data-slot=sortable-list-remove])]:gap-4",
                    // And one whose control is a single button, one that opens a dialog too, as long as the words
                    // keep 10rem beside it. Not a menu's: it has company in the slot while it is open.
                    "@max-sm/settings-row:has-[>[data-slot=settings-row-control]>:is([data-slot=button],[data-slot$=dialog-trigger],[data-slot=drawer-trigger]):only-child]:flex-row @max-sm/settings-row:has-[>[data-slot=settings-row-control]>:is([data-slot=button],[data-slot$=dialog-trigger],[data-slot=drawer-trigger]):only-child]:flex-wrap @max-sm/settings-row:has-[>[data-slot=settings-row-control]>:is([data-slot=button],[data-slot$=dialog-trigger],[data-slot=drawer-trigger]):only-child]:items-center @max-sm/settings-row:has-[>[data-slot=settings-row-control]>:is([data-slot=button],[data-slot$=dialog-trigger],[data-slot=drawer-trigger]):only-child]:gap-x-4",
                    // The theme's pictures go under its words at every width.
                    "@sm/settings-row:has-[>[data-slot=settings-row-control]>[data-slot=theme-picker]]:flex-col @sm/settings-row:has-[>[data-slot=settings-row-control]>[data-slot=theme-picker]]:items-stretch @sm/settings-row:has-[>[data-slot=settings-row-control]>[data-slot=theme-picker]]:gap-3",
                  ],
        )}
      >
        <div
          data-slot="settings-row-label"
          className={cn(
            // A word longer than the column (an address, an id) breaks, never running under the control.
            "flex min-w-0 flex-col gap-0.5 wrap-anywhere",
            !inline
              ? [
                  "flex-1",
                  // Beside a single button: see the body's own classes above.
                  !press &&
                    action == null &&
                    "@max-sm/settings-row:has-[+[data-slot=settings-row-control]>:is([data-slot=button],[data-slot$=dialog-trigger],[data-slot=drawer-trigger]):only-child]:basis-40",
                ]
              : press
                ? "w-30 shrink-0"
                : "@xs/settings-row:w-30 @xs/settings-row:shrink-0",
          )}
        >
          {name}
          {description != null && (
            <span
              id={described ? `${id}-description` : undefined}
              data-slot="settings-row-description"
              className="text-small text-muted-foreground"
            >
              {description}
            </span>
          )}
        </div>
        {action != null ? (
          <div
            data-slot="settings-row-action"
            className="relative z-1 row-start-2 flex items-center justify-self-start @sm/settings-row:col-start-2 @sm/settings-row:row-start-1"
          >
            {action}
          </div>
        ) : null}
        {control ? (
          <div
            data-slot="settings-row-control"
            data-control-size={controlSize}
            className={cn(
              "flex items-center gap-2",
              inline
                ? "w-full min-w-0 text-sm @xs/settings-row:w-auto @xs/settings-row:flex-1 [&>:first-child]:min-w-0"
                : "shrink-0 @sm/settings-row:justify-end @sm/settings-row:has-[>[data-slot=theme-picker]]:justify-start",
              !inline &&
                (controlSize === undefined
                  ? FIELD_CONTROL_DEFAULT
                  : controlSize !== "auto" && [
                      CONTROL_FILL,
                      controlSize === "sm" && "@sm/settings-row:w-40",
                      controlSize === "md" && "@sm/settings-row:w-64",
                      controlSize === "lg" && "@sm/settings-row:w-80",
                      // Never more than half the row: the label and its description keep the rest.
                      "@sm/settings-row:max-w-1/2",
                    ]),
              // Above the row's own hit area.
              press && "relative z-1",
            )}
          >
            {swap ? (
              <span className="grid items-center justify-items-end *:col-start-1 *:row-start-1">
                {factText}
                <span className="flex items-center gap-2 opacity-0 transition-opacity duration-instant group-hover/settings-row:opacity-100 group-focus-within/settings-row:opacity-100 group-has-data-popup-open/settings-row:opacity-100 pointer-coarse:opacity-100">
                  {children}
                </span>
              </span>
            ) : (
              (children ?? factText)
            )}
          </div>
        ) : null}
        {press && fact && !swap ? (
          <span className="flex max-w-[45%] min-w-0 shrink-0">{factText}</span>
        ) : null}
        {press && affordance !== "none" ? (
          <Affordance
            aria-hidden
            data-slot="settings-row-affordance"
            className={cn(
              "shrink-0 text-muted-foreground",
              affordance === "menu" ? "size-3.5" : "size-4 rtl:rotate-180",
            )}
          />
        ) : null}
      </div>
    </div>
  );
}

/** One row of a `SettingsMatrix`: a setting and its on/off value per column. */
export interface SettingsMatrixRow {
  /** A stable key for the row. @default the row's index */
  id?: string;
  /** The setting's name, on the left; with a column's name it names each switch ("Mentions Email"). */
  label: React.ReactNode;
  /** A muted line under the label. @default undefined */
  description?: React.ReactNode;
  /** On or off, one per column, in the columns' order. */
  values: readonly boolean[];
  /** Called when a switch in this row changes, with its column's index. @default undefined */
  onChange?: (column: number, checked: boolean) => void;
  /**
   * Switches that cannot change — `true` for the whole row, or one flag per column.
   * @default false
   */
  disabled?: boolean | readonly boolean[];
  /**
   * What sits beside each switch, one per column: the delay an email waits ("10 min ⌄"), say. Its
   * own control, never part of the switch's label. The column widens to hold it, and a row with
   * none keeps its switch in line with the others.
   * @default undefined
   */
  cells?: readonly React.ReactNode[];
}

/** Props accepted by `SettingsMatrix`. */
export interface SettingsMatrixProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The column names ("Push", "Email"), shown once above the switches. */
  columns: readonly React.ReactNode[];
  /** The settings, one row each. */
  rows: readonly SettingsMatrixRow[];
  /**
   * The header above the row labels ("What you hear about"). Omit for an empty corner.
   * @default undefined
   */
  label?: React.ReactNode;
}

/**
 * `SettingsMatrix` — settings × channels as one tonal surface (BRD-14): the column names ("Push",
 * "Email") once, in a header that sticks to the top of the scrolling page, a switch per row
 * under each, and the row labels on the left — instead of repeating "Push" and "Email" beside
 * every switch. It sits where a `SettingsCard` would, inside a `SettingsSection`.
 *
 * It follows its own width (`@container/settings-matrix`): below 28rem the header goes and each
 * row stacks its switches under its label, each switch with its column name beside it. Every
 * switch is named by its row and its column ("Mentions Email") in both layouts.
 *
 * Server-safe — no state of its own (`useId` only); the values and `onChange` are the host's.
 *
 * @example
 * <SettingsMatrix
 *   label="What you hear about"
 *   columns={["Push", "Email"]}
 *   rows={[
 *     { label: "Assigned to me", values: [true, true], onChange: (c, on) => set("assigned", c, on) },
 *     { label: "Mentions", values: [true, false], onChange: (c, on) => set("mentions", c, on) },
 *   ]}
 * />
 */
export function SettingsMatrix({
  columns,
  rows,
  label,
  className,
  style,
  ref,
  ...props
}: SettingsMatrixProps) {
  const id = React.useId();
  // The columns where some row puts a control beside its switch.
  const wide = columns.map((_, i) => rows.some((row) => row.cells?.[i]));
  return (
    <div
      ref={ref}
      data-slot="settings-matrix"
      data-surface="flat"
      className={cn(
        "@container/settings-matrix rounded-card bg-surface text-sm text-foreground",
        className,
      )}
      style={
        {
          "--settings-matrix-columns": columns
            .map((_, i) =>
              wide[i]
                ? "calc(var(--spacing) * 34)"
                : "calc(var(--spacing) * 16)",
            )
            .join(" "),
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <div
        data-slot="settings-matrix-header"
        aria-hidden
        className="sticky top-0 z-10 hidden grid-cols-[minmax(0,1fr)_var(--settings-matrix-columns)] items-center gap-x-4 rounded-t-card border-b border-border bg-surface px-5 pt-3.5 pb-2 text-xs font-medium text-muted-foreground @md/settings-matrix:grid"
      >
        <span className="min-w-0 truncate">{label}</span>
        {columns.map((column, index) => (
          <span key={index} className="truncate text-center">
            {column}
          </span>
        ))}
      </div>
      {rows.map((row, rowIndex) => {
        const rowId = `${id}-${rowIndex}`;
        return (
          <div
            key={row.id ?? rowIndex}
            data-slot="settings-matrix-row"
            data-divided=""
            className="px-5"
          >
            <div className="row-divider flex flex-col gap-3 py-3.5 @md/settings-matrix:grid @md/settings-matrix:grid-cols-[minmax(0,1fr)_var(--settings-matrix-columns)] @md/settings-matrix:items-center @md/settings-matrix:gap-x-4">
              <div
                data-slot="settings-matrix-label"
                className="flex min-w-0 flex-col gap-0.5"
              >
                <span
                  id={`${rowId}-label`}
                  className="text-sm font-medium text-foreground"
                >
                  {row.label}
                </span>
                {row.description != null ? (
                  <span className="text-small text-muted-foreground">
                    {row.description}
                  </span>
                ) : null}
              </div>
              <div
                data-slot="settings-matrix-cells"
                className={cn(
                  "flex @md/settings-matrix:contents",
                  // With a control beside a switch, each channel takes a line of its own.
                  wide.some(Boolean)
                    ? "flex-col gap-2"
                    : "flex-wrap items-center gap-x-6 gap-y-2",
                )}
              >
                {columns.map((column, columnIndex) => {
                  const cellId = `${rowId}-${columnIndex}`;
                  const disabled = Array.isArray(row.disabled)
                    ? row.disabled[columnIndex] === true
                    : row.disabled === true;
                  const control = (
                    <label
                      key={columnIndex}
                      data-slot="settings-matrix-cell"
                      className="flex items-center gap-2 @md/settings-matrix:justify-center"
                    >
                      <Switch
                        aria-labelledby={`${rowId}-label ${cellId}`}
                        checked={row.values[columnIndex] === true}
                        disabled={disabled}
                        // No handler, no change: say so rather than offer a switch that never moves.
                        readOnly={!row.onChange}
                        // Only a host with a handler gets one: a read-only matrix stays renderable
                        // from a Server Component, which cannot hand a closure to a client leaf.
                        onCheckedChange={
                          row.onChange
                            ? (checked) => row.onChange?.(columnIndex, checked)
                            : undefined
                        }
                      />
                      <span
                        id={cellId}
                        data-slot="settings-matrix-cell-label"
                        className="text-sm @md/settings-matrix:sr-only"
                      >
                        {column}
                      </span>
                    </label>
                  );
                  if (!wide[columnIndex]) return control;
                  return (
                    <span
                      key={columnIndex}
                      data-slot="settings-matrix-cell-group"
                      // Side by side in equal halves, so the switches keep one line down the
                      // column whether or not a row has the extra.
                      className="flex min-h-7 items-center justify-between gap-1 @md/settings-matrix:grid @md/settings-matrix:grid-cols-[auto_minmax(0,1fr)]"
                    >
                      {control}
                      <span
                        data-slot="settings-matrix-cell-extra"
                        className="flex min-w-0 items-center"
                      >
                        {row.cells?.[columnIndex]}
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
