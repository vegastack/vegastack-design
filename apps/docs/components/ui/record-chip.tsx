// @vegastack record-chip@0.203.0 sha256-pxwDMgUZIRbbRHzOPsanfyfLn/uV5TEWA9K15qUd9rc=

import * as React from "react";
import { AppLink } from "@/components/ui/link-provider";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { cn } from "@vegastack/design";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PersonAvatar, type Person } from "@/components/ui/person-avatar";
import { PopoverContent } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { withoutIdentifying } from "@/lib/text-edit-grammar";

// Bundlers replace `process.env.NODE_ENV` at build time; declared here so consumers without
// @types/node still type-check the dev-only warning below.
declare const process: { env: { NODE_ENV?: string } };

let warnedPersonValue = false;

/** Warns once per page load that `value` is ignored beside `person` (development only). Module
 * scope, not render: a component must not reassign a module-level variable. */
function warnPersonValueOnce() {
  if (warnedPersonValue || process.env.NODE_ENV === "production") return;
  warnedPersonValue = true;
  console.warn(
    "RecordChip: `value` is ignored with `person`, which draws the avatar and the name once. Remove `value`.",
  );
}

/** Props accepted by `RecordChip`. */
export interface RecordChipProps extends Omit<
  React.ComponentProps<"button">,
  "children" | "value"
> {
  /**
   * `default` — the filled chip, for a value chosen in a form ("Assignee", "Due") and a record's
   * links ("Linked to"): 28px tall (32px under a finger), 13px, a light fill, no border and no ▾.
   * Empty, the same fill with the placeholder in the muted ink. `data-empty` is set when empty, in
   * both variants.
   * `ghost` — a property value that reads as plain body text (empty: the muted placeholder alone,
   * the one ghost "Add …" affordance a `PropertyValue` uses): no border, no leading icon (a
   * status or priority icon stays), the standard tint on hover and keyboard focus, and a ▾ that
   * fades in then. Its padding hangs outside `PropertyValue`, so its text lines up with plain
   * values.
   * @default "default"
   */
  variant?: "default" | "ghost";
  /**
   * A person value: a 20px avatar (initials when there is no image) before the name, and a
   * `badge` such as "Inactive" after it. Sets the value to the person's name — the person wins
   * over `value`, which is not used (passing both warns in development).
   * @default undefined
   */
  person?: RecordChipPerson | null;
  /**
   * The record type's icon (a building for a company, a folder for a project).
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * The linked record's name. Empty shows `placeholder` in the muted ink.
   * @default undefined
   */
  value?: React.ReactNode;
  /**
   * Shown when there is no `value`, e.g. "Add company". `null` shows the icon alone (no text) — an unset chip in a dense row; name the button with `aria-label`.
   * @default "Select"
   */
  placeholder?: React.ReactNode;
  /**
   * Opens the linked record. With a `value`, a ↗ link sits after the picker.
   * @default undefined
   */
  href?: string;
  /**
   * Accessible name of the ↗ link.
   * @default "Open"
   */
  linkLabel?: string;
  /**
   * Renders the ↗ link. The default follows `LinkProvider` (an in-app link opens in place).
   * @default `AppLink`
   */
  renderLink?: (props: {
    href: string;
    className: string;
    "aria-label": string;
    children: React.ReactNode;
    onClick?: React.MouseEventHandler<HTMLElement>;
  }) => React.ReactNode;
  /**
   * Opens the linked record in the app's peek: a click on ↗ calls it with `href` instead of
   * navigating; a ⌘- or Ctrl-click still follows the link. Wire it to `Peek`.
   * @default undefined
   */
  onOpen?: (href: string) => void;
  /**
   * The person can't see the linked record: the value reads "Private item", with no ↗ and no
   * `onOpen`.
   * @default false
   */
  restricted?: boolean;
  /**
   * The value is still loading: a 10ch skeleton stands in for it.
   * @default false
   */
  loading?: boolean;
}

/** A person shown by a RecordChip. */
export interface RecordChipPerson {
  /** The name shown, and the avatar's initials. */
  name: string;
  /** The avatar image. @default undefined */
  image?: string | null;
  /** The person's colour behind their initials. @default undefined */
  hue?: Person["hue"];
  /** A status after the name, such as "Inactive" — a string is a small muted outline badge. @default undefined */
  badge?: React.ReactNode;
}

const defaultRenderLink: NonNullable<RecordChipProps["renderLink"]> = (
  props,
) => <AppLink {...props} />;

/** Props accepted by `SplitChip`. */
export type SplitChipProps = React.ComponentProps<"span">;

/**
 * `SplitChip` — the chip shell for a "main action + icon action" (RecordChip lays its own fill over
 * it): a bordered `rounded-chip` (6px) container with one
 * shared `p-0.5` inset and a surface-aware fill (none in light, the outline Button's translucent
 * `input/30` in dark), so it sits one step above a page, card, dialog, sheet or popover alike, and every segment inside it (a `SplitChipButton` main action, a
 * `SplitChipSeparator`, an icon link or button with `splitChipIconActionClassName`) shows its hover and open background with the
 * same gap from the border on every side. Use it for any "main action + icon action in one chip".
 *
 * @example
 * <SplitChip>
 *   <SplitChipButton>Acme <ChevronDown /></SplitChipButton>
 *   <SplitChipSeparator />
 *   <a href="/companies/acme" aria-label="Open Acme" className={splitChipIconActionClassName}>
 *     <ArrowUpRight />
 *   </a>
 * </SplitChip>
 */
export function SplitChip({ className, ...props }: SplitChipProps) {
  return (
    <span
      data-slot="split-chip"
      className={cn(
        "inline-flex max-w-full min-w-0 items-center rounded-chip border border-border bg-transparent p-0.5 text-xs dark:bg-input/30 font-medium text-foreground",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Classes of a SplitChip's main (text) segment: 24px tall, concentric inside the chip (6 − 3 = 3,
 * erring round to `rounded-mark`), muted when open. It drops the Button's transparent 1px border, so its hover and open background fills the
 * whole 24px box and sits the same 2px from the chip's border as the icon segment does — at both ends,
 * top and bottom, and on either side of the separator. Before a separator its end padding drops to
 * 5px, so the chevron sits as far from the divider as the icon segment's glyph does on the other
 * side (2px margin + 5px of the 24px segment's inset). It never nudges on press.
 */
const splitChipButtonClassName =
  "h-6 min-w-0 shrink border-0 justify-start gap-1.5 rounded-mark px-2 text-xs text-inherit aria-expanded:bg-state-selected [&_svg:not([class*='size-'])]:size-3.5 [&:has(+[data-slot=split-chip-separator])]:pe-1.25";

/** Classes of a SplitChip's icon segment: a 24px square, concentric with the chip (the 24px hit area). */
export const splitChipIconActionClassName =
  "inline-flex size-6 shrink-0 items-center justify-center rounded-mark text-muted-foreground transition-colors state-layer hover:text-foreground [&_svg]:size-3.5";

/**
 * A SplitChip's main segment — a ghost `Button` sized to the shared inset.
 *
 * @example
 * <SplitChipButton onClick={pick}>Acme <ChevronDown /></SplitChipButton>
 */
export function SplitChipButton({
  className,
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      data-slot="split-chip-button"
      variant="ghost"
      className={cn(splitChipButtonClassName, className)}
      {...props}
    />
  );
}

/**
 * The 1px divider between two SplitChip segments.
 *
 * @example
 * <SplitChipSeparator />
 */
export function SplitChipSeparator({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden
      data-slot="split-chip-separator"
      className={cn("mx-0.5 h-4 w-px shrink-0 bg-border", className)}
      {...props}
    />
  );
}

/**
 * The filled chip (`variant="default"`): the hover step as its rest fill (5% of the ink, so it sits
 * one step above a page, card or dialog alike), no border. The chip owns its one fill: open, the
 * selected step REPLACES it, for on a stack of the two the placeholder's muted ink falls under AA.
 */
const FILLED_CHIP =
  "h-7 border-0 bg-state-hover text-small font-normal transition-colors duration-instant ease-standard data-empty:text-muted-foreground dark:bg-state-hover pointer-coarse:h-8 has-[>button[aria-expanded=true]]:bg-state-selected";
/** With no ↗ the picker is the whole chip, so its hover replaces the fill too. */
const FILLED_CHIP_WHOLE =
  "p-0 has-[>button:not([data-disabled])]:hover:bg-state-selected";
const FILLED_TRIGGER_WHOLE = "hover:not-active:bg-none";
/** With one, both keep SplitChip's 2px inset and each lays its own hover on the chip's fill. */
const FILLED_TRIGGER =
  "h-full rounded-chip px-2.5 text-small font-normal aria-expanded:bg-transparent [&:has(+[data-slot=split-chip-separator])]:rounded-mark [&:has(+[data-slot=split-chip-separator])]:ps-2 [&:has(+[data-slot=split-chip-separator])]:pe-1.5";

/** An agent's face draws at its own pixel size: it is told the glyph box's solid size. */
const GLYPH_SOLID: React.CSSProperties = {
  width: "var(--inline-glyph-solid)",
  height: "var(--inline-glyph-solid)",
};

/**
 * Ghost rows start at the top (the value wraps), so the glyph box is centred on the first line
 * itself.
 */
const GHOST_GLYPH = "mt-[calc((1lh-var(--inline-glyph-box))/2)]";

/**
 * `RecordChip` — a chip that shows which record something belongs to and picks another: an icon and
 * the record's name on a light fill, plus a ↗ link to the record. Every other prop — and the ref — goes to
 * the picker button, so it drops into a trigger's `render`:
 * `<PopoverTrigger render={<RecordChip … />} />`.
 *
 * `variant="ghost"` is the quiet form for a `PropertyValue`: the value as plain body text, tinted on
 * hover and keyboard focus with a ▾ fading in at the end.
 *
 * @example
 * <PopoverTrigger
 *   render={
 *     <RecordChip icon={<Building2 />} value="Acme" placeholder="Add company" href="/companies/acme" linkLabel="Open Acme" />
 *   }
 * />
 * <PopoverTrigger render={<RecordChip variant="ghost" person={{ name: "Asha Rao" }} placeholder="Unassigned" />} />
 */
export function RecordChip({
  variant = "default",
  person,
  icon,
  value: valueProp,
  placeholder = "Select",
  href,
  linkLabel = "Open",
  renderLink = defaultRenderLink,
  onOpen,
  restricted = false,
  loading = false,
  className,
  type = "button",
  ...props
}: RecordChipProps) {
  // A record the person can't see gives away nothing: no name, no photo, no badge, no actions.
  if (restricted) person = null;
  const value = restricted ? "Private item" : person ? person.name : valueProp;
  if (person && valueProp !== undefined) warnPersonValueOnce();
  const hasValue = value != null && value !== false && value !== "";
  const showLink = hasValue && !restricted && !loading && href !== undefined;
  const openInPeek =
    onOpen && href !== undefined
      ? (event: React.MouseEvent<HTMLElement>) => {
          // A modifier-click keeps the browser's own behaviour: open the record's page.
          if (event.metaKey || event.ctrlKey || event.shiftKey) return;
          event.preventDefault();
          onOpen(href);
        }
      : undefined;
  const ghost = variant === "ghost";
  // The one glyph box (`glyph-box`): a face is a solid mark at 87.5%, an icon fills it, so a
  // person's face is never larger than a record's icon beside it.
  const lead = person ? (
    <span
      data-slot="record-chip-glyph"
      className={cn("glyph-box", ghost && GHOST_GLYPH)}
    >
      <PersonAvatar
        person={person}
        size="xs"
        data-slot="record-chip-avatar"
        style={GLYPH_SOLID}
      />
    </span>
  ) : icon ? (
    <span
      aria-hidden
      data-slot="record-chip-icon"
      className={cn(
        "glyph-box",
        ghost && GHOST_GLYPH,
        ghost
          ? // Ghost keeps only a semantic icon — a status circle or a priority flag, in its own
            // colour; any other record-type icon is dropped.
            "[&:not(:has([data-slot=workflow-icon],[data-slot=priority-icon]))]:hidden"
          : "text-muted-foreground",
      )}
    >
      {icon}
    </span>
  ) : null;
  const badge =
    person?.badge == null ||
    person.badge === false ? null : typeof person.badge === "string" ? (
      <Badge
        variant="outline"
        data-slot="record-chip-badge"
        className="shrink-0 text-xs font-normal text-muted-foreground group-hover/button:text-foreground"
      >
        {person.badge}
      </Badge>
    ) : (
      person.badge
    );
  return (
    <SplitChip
      data-slot="record-chip"
      data-variant={variant}
      data-empty={hasValue ? undefined : ""}
      data-restricted={restricted ? "" : undefined}
      aria-busy={loading || undefined}
      className={cn(
        ghost
          ? // No border and no fill: the chip is the value's text; the button carries the tint. A name
            // that wraps keeps its link on the first line, at one height in every row.
            "items-start gap-1 border-0 bg-transparent p-0 text-sm font-normal text-inherit data-empty:text-muted-foreground dark:bg-transparent"
          : cn(FILLED_CHIP, !showLink && FILLED_CHIP_WHOLE),
        className,
      )}
    >
      <SplitChipButton
        data-slot="record-chip-trigger"
        type={type}
        className={
          ghost
            ? cn(
                // 24px tall and 6px of padding — the one ghost inline-edit tint every property value
                // shares (`rounded-segment`, the 24px compact tier), with a value or without:
                // `PropertyValue` hangs it outside the row, so the text starts where plain values
                // do and the row keeps its height. The ▾ is always laid out (only its opacity
                // changes), so nothing moves on hover or open. Empty is the muted placeholder in
                // the same box — no border, no pill (polish Sales feedback, 2026-12-15).
                // Like every other property value it wraps rather than truncate in a narrow
                // column ("Manoj / Kumar", not "Manoj …"): the box grows from 24px, the face and
                // the ▾ stay on the first line.
                "h-auto min-h-6 items-start gap-2 rounded-segment px-1.5 py-0.5 text-start text-sm font-normal whitespace-normal [&:has(+[data-slot=split-chip-separator])]:pe-1.5 [&_svg:not([class*='size-'])]:size-3.5 [&>svg]:mt-0.75",
              )
            : cn(FILLED_TRIGGER, !showLink && FILLED_TRIGGER_WHOLE)
        }
        // A record the person can't see: none of the caller's attributes that could name it
        // (`id`, `title`, `aria-*`, `data-*`) reach the button (`withoutIdentifying`).
        {...(restricted ? withoutIdentifying(props) : props)}
        {...(restricted || loading
          ? {
              disabled: true,
              onClick: undefined,
              "aria-label": loading ? "Loading" : "Private item",
            }
          : {})}
      >
        {lead}
        {hasValue || placeholder !== null ? (
          <>
            {loading ? (
              <Skeleton
                data-slot="record-chip-skeleton"
                className="h-3 w-[10ch]"
              />
            ) : (
              <span
                className={cn(
                  "min-w-0",
                  ghost ? "wrap-break-word" : "truncate",
                  restricted && "text-muted-foreground",
                )}
              >
                {hasValue ? value : placeholder}
              </span>
            )}
            {badge}
            {ghost ? (
              <ChevronDown
                aria-hidden
                data-slot="record-chip-chevron"
                className="-ms-1 text-muted-foreground opacity-0 transition-opacity group-hover/button:opacity-100 group-focus-visible/button:opacity-100 group-aria-expanded/button:opacity-100"
              />
            ) : null}
          </>
        ) : null}
      </SplitChipButton>
      {showLink ? (
        <>
          {ghost ? null : <SplitChipSeparator />}
          {renderLink({
            href,
            "aria-label": linkLabel,
            className: ghost
              ? cn(splitChipIconActionClassName, "size-6")
              : splitChipIconActionClassName,
            children: <ArrowUpRight aria-hidden />,
            onClick: openInPeek,
          })}
        </>
      ) : null}
    </SplitChip>
  );
}

/** Props for `RecordChipMenu`: `PopoverContent`'s own, plus how wide it is. */
export type RecordChipMenuProps = React.ComponentProps<
  typeof PopoverContent
> & {
  /**
   * `list` — a 288px panel for a searchable `Command` list (room for a name and an email).
   * `fit` — as wide as its content, e.g. a `Calendar`.
   * @default "list"
   */
  width?: "list" | "fit";
};

/**
 * `RecordChipMenu` — the popover a RecordChip (or any chip) opens: start-aligned, no inner padding,
 * so a `Command` list or a `Calendar` sits flush. A calendar inside it is transparent: `calendar`
 * clears its own `bg-background` only inside `popover-content`, and this popup renames that slot,
 * so without it the calendar's square, opaque box painted over the popup's rounded border at the
 * corners (the "clipped" border).
 *
 * @example
 * <Popover><PopoverTrigger render={<RecordChip … />} /><RecordChipMenu><Command>…</Command></RecordChipMenu></Popover>
 */
export function RecordChipMenu({
  width = "list",
  align = "start",
  className,
  ...props
}: RecordChipMenuProps) {
  return (
    <PopoverContent
      data-slot="record-chip-menu"
      data-width={width}
      align={align}
      className={cn(
        width === "fit" ? "w-auto p-0" : "w-72 p-0",
        "**:data-[slot=calendar]:bg-transparent",
        className,
      )}
      {...props}
    />
  );
}
