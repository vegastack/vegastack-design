// @vegastack property-list@0.205.10 sha256-Llh99W/1AksAwLywAw2MW7QxM4cyoqWmluqvG5YxP04=

import * as React from "react";
import { cn } from "@vegastack/design";
import { CopyButton } from "@/components/ui/copy-button";

/* ------------------------------------------------------------------------------------------------
 * PropertyList — record-facts rows (Wave 2c, from the app-teardown facts-pane anatomy): an
 * icon + muted 12/500 label column beside a 14/500 value column, one row per attribute. Built as
 * a definition list (`<dl>/<dt>/<dd>`) so the label→value relationship is announced without extra
 * wiring. Server-safe, purely presentational — values are whatever you compose (text, a link,
 * a `TagGroup`). A row with no value is not drawn (L21): leave it out, or keep it under
 * `MoreDetails`; an editable empty value is one muted "Add …" prompt on the label's edge, never
 * "—": `PropertyValue` draws every empty editor that way (text, number, date, select, a record
 * link or a person picker), whatever its own empty look.
 * Verified NOT a `DataList` fit: DataList is a `<table>` renderer
 * for homogeneous collections; PropertyList is the heterogeneous key→value pane.
 * ----------------------------------------------------------------------------------------------*/

/** Props for `PropertyList`. */
export interface PropertyListProps extends React.ComponentPropsWithRef<"dl"> {
  /**
   * `stacked` — the label column beside the value, stacking when the pane is narrow. `inline` —
   * the record-details row for a narrow rail card. `panel` — the record side panel's row
   * (`RecordPanelSection`): the key at the value's size, in the muted ink, rows at least 30px
   * tall. Both share one key column down the whole list (a CSS subgrid): it is as wide as the
   * longest key, from 80px up to 128px, so every value starts at the same x as in Linear or
   * Notion; a key longer than that wraps to a second line before it truncates. Values wrap and
   * never truncate (an id or a code breaks anywhere, `PropertyValue kind="code"`); editable
   * values are one ghost inline-edit affordance — `RecordChip variant="ghost"` or an inline
   * `EditableCell`, whose empty state is the muted prompt ("Add …", "Required"), never a pill.
   * @default "stacked"
   */
  variant?: "stacked" | "inline" | "panel";
  /**
   * `2` flows the rows into two columns, left to right, once the list's own container is wide
   * enough (`@xl`, 36rem) — a wide record pane reads as two columns of facts, and the same list in
   * a narrow rail stays one column. Works with both variants; `inline` keeps its fixed label
   * column inside each column.
   * @default 1
   */
  columns?: 1 | 2;
}

/**
 * `PropertyList` — the container. Rows stack with tight rhythm; the label
 * column is a shared fixed track so values align down the pane.
 *
 * @example
 * <PropertyList aria-label="Record details">
 *   <PropertyRow>
 *     <PropertyLabel icon={<Globe />}>Domains</PropertyLabel>
 *     <PropertyValue><a className="text-info-text" href="…">attio.com</a></PropertyValue>
 *   </PropertyRow>
 *   <PropertyRow>
 *     <PropertyLabel icon={<UsersRound />}>Group</PropertyLabel>
 *     <PropertyValue>Enterprise</PropertyValue>
 *   </PropertyRow>
 * </PropertyList>
 */
export function PropertyList({
  className,
  variant = "stacked",
  columns = 1,
  ...props
}: PropertyListProps) {
  return (
    <dl
      data-slot="property-list"
      data-variant={variant}
      data-columns={columns}
      data-shared={columns === 1 && variant !== "stacked"}
      className={cn(
        "group/property-list",
        // Named container: rows stack or sit side by side according to the PANE's
        // width, not the viewport's — the same facts pane is a narrow sidebar on a
        // wide screen as often as it is a wide column on a narrow one.
        "@container/property-list m-0 flex min-w-0 flex-col gap-1",
        // Two columns: a two-track grid whose rows span both tracks until the container reaches
        // @xl (a container cannot query itself, so the ROWS read the width — see PropertyRow).
        columns === 2 && "grid grid-cols-2 gap-x-8",
        // One key column for the whole list (inline and panel): the rows are subgrids of these two
        // tracks, so the key column is as wide as the longest key — at least 80px, at most 128px
        // (the key's own `max-w-32` caps its max-content, so a longer key wraps; see
        // `PropertyLabel`) — and every value starts at the same x. (`fit-content()` is not allowed
        // inside `minmax()`: that template was invalid and dropped whole.)
        columns === 1 &&
          variant !== "stacked" &&
          "grid grid-cols-[minmax(calc(var(--spacing)*20),max-content)_minmax(0,1fr)] gap-x-3",
        // Panel: a 16px gutter between key and value, so a muted key never runs into a muted "Add …".
        variant === "panel" && "gap-x-4 gap-y-0",
        className,
      )}
      {...props}
    />
  );
}

/** Native container props for one property row. */
export type PropertyRowProps = React.ComponentPropsWithRef<"div">;

/** `PropertyRow` — one label→value row. @example <PropertyRow><PropertyLabel>Name</PropertyLabel><PropertyValue>VegaStack</PropertyValue></PropertyRow> */
export function PropertyRow({ className, ...props }: PropertyRowProps) {
  return (
    <div
      data-slot="property-row"
      className={cn(
        "group/property-row",
        // Below @xs the pane is too narrow for two tracks: the row stacks, so the
        // value gets the full width instead of being squeezed into a sliver.
        "grid min-h-7 items-start gap-x-2 gap-y-0.5 group-data-[shared=false]/property-list:grid-cols-1",
        // Stacked, each label sits 2px over its value, so the groups part by a clear 12px (4px gap
        // plus 8px) — a label reads as the start of the next pair, never the end of the last.
        "group-data-[shared=false]/property-list:@max-xs/property-list:not-first:mt-2",
        // At @xs and up the label track SHRINKS TO ITS CONTENT above a 20-unit
        // (80px) floor, instead of the old fixed 112px: short labels stop wasting
        // the value column's width, and long ones are no longer clipped by a
        // track that never negotiated with them.
        "group-data-[shared=false]/property-list:@xs/property-list:grid-cols-[minmax(calc(var(--spacing)*20),max-content)_minmax(0,1fr)] group-data-[shared=false]/property-list:@xs/property-list:gap-y-2",
        // Inline and panel in one column: the row is a subgrid of the list's two tracks (the list's
        // shared key column), so every value starts at the same x. The key stays beside its value at
        // every width, never over it: the record side panel's list is 287px wide (Regent operator,
        // 16-12-2026: "dont … show values below labels").
        "group-data-[shared=true]/property-list:col-span-2 group-data-[shared=true]/property-list:grid-cols-subgrid",
        // Inline in two columns: a fixed 112px key column inside each column.
        "group-data-[variant=inline]/property-list:group-data-[columns=2]/property-list:grid-cols-[--spacing(28)_minmax(0,1fr)] group-data-[variant=inline]/property-list:gap-x-3",
        // Panel in two columns: the same fixed key column, never stacked (the panel's rows keep
        // the key beside the value at every width).
        "group-data-[variant=panel]/property-list:group-data-[columns=2]/property-list:grid-cols-[--spacing(28)_minmax(0,1fr)]",
        // Panel: a row at least 30px tall; the key and the value's first line share one 20px line
        // box 5px down, so a value that wraps (or a key on two lines) keeps its first line beside
        // the other's (the record side panel, R3).
        "group-data-[variant=panel]/property-list:min-h-7.5 group-data-[variant=panel]/property-list:py-1.25 group-data-[variant=panel]/property-list:gap-x-4",
        // `columns={2}`: a row spans both tracks of the list's grid below @xl, one track above.
        "group-data-[columns=2]/property-list:col-span-2 @xl/property-list:group-data-[columns=2]/property-list:col-span-1",
        // Top-aligned, never centred: the label sits on the value's FIRST line, so a value that wraps
        // (or a multi-line note) keeps its label beside its opening line (see `PropertyLabel`).
        className,
      )}
      {...props}
    />
  );
}

/** Props for the term/label cell in a property row. */
export interface PropertyLabelProps extends React.ComponentPropsWithRef<"dt"> {
  /** Leading inline-role icon (decorative — the text carries the meaning). @default undefined */
  icon?: React.ReactNode;
}

/** `PropertyLabel` — the muted label cell. @example <PropertyLabel>Name</PropertyLabel> */
export function PropertyLabel({
  className,
  icon,
  children,
  ...props
}: PropertyLabelProps) {
  return (
    <dt
      data-slot="property-label"
      className={cn(
        // `leading-5` is the value's line height (`text-sm`), so the label's line box IS the value's
        // first line box and the two share a centre whatever the value's length.
        "flex min-w-0 items-start gap-1.5 text-xs leading-5 font-medium text-muted-foreground",
        // Panel: the key reads at the value's size, in the muted ink, at regular weight.
        "group-data-[variant=panel]/property-list:text-sm group-data-[variant=panel]/property-list:font-normal",
        // In the shared key column the key is at most 128px wide, so the column is too.
        "group-data-[shared=true]/property-list:max-w-32",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        className,
      )}
      {...props}
    >
      {icon ? (
        <span aria-hidden className="flex h-5 shrink-0 items-center">
          {icon}
        </span>
      ) : null}
      {/* A long key wraps to a second line before it truncates ("Expected close date"). */}
      <span
        className="line-clamp-2 min-w-0 wrap-break-word"
        title={typeof children === "string" ? children : undefined}
      >
        {children}
      </span>
    </dt>
  );
}

/** Props for the description/value cell in a property row. */
export interface PropertyValueProps extends React.ComponentPropsWithRef<"dd"> {
  /**
   * `text` — words wrap at word boundaries and a long unbroken word (an email address) breaks
   * only where it must. `code` — an id, a code or a hash ("DEAL-MHF", a SKU): it breaks anywhere
   * and keeps tabular figures. Neither ever truncates.
   * @default "text"
   */
  kind?: "text" | "code";
  /**
   * A copy affordance after the value: the text written to the clipboard. A quiet 24px
   * `CopyButton` that shows on the row's hover or keyboard focus (always on a touch screen).
   * Use it for identifiers people paste elsewhere — an email, a phone number, a record code.
   * @default undefined
   */
  copyValue?: string;
  /** The copy button's accessible name. @default "Copy" */
  copyLabel?: string;
}

/**
 * `PropertyValue` — the value cell. It wraps, never truncates; `kind="code"` breaks an id
 * anywhere, and `copyValue` adds a copy affordance.
 *
 * @example
 * <PropertyValue>VegaStack</PropertyValue>
 * @example
 * <PropertyValue kind="code" copyValue="DEAL-MHF">DEAL-MHF</PropertyValue>
 */
export function PropertyValue({
  className,
  kind = "text",
  copyValue,
  copyLabel = "Copy",
  children,
  ...props
}: PropertyValueProps) {
  return (
    <dd
      data-slot="property-value"
      data-kind={kind}
      className={cn(
        // Wraps rather than truncates (D18's rule applied outside the table): a value is the
        // point of the row, and `truncate` also meant `overflow: hidden`, which CLIPPED the focus
        // ring of any link inside it (SP-03). Words break at word boundaries; an id or a code
        // breaks anywhere (`kind="code"`).
        "m-0 min-w-0 text-sm wrap-break-word text-foreground",
        kind === "code" && "break-all tabular-nums",
        copyValue != null && "flex items-start gap-1",
        // A 28px quiet control (picker button, select trigger) hangs 4px above and below the 20px
        // first line, so its text shares the label's centre like a plain value does.
        "[&>[data-slot=button]]:-my-1 [&>[data-slot=select-trigger]]:-my-1 [&>[data-slot=popover-trigger]]:-my-1",
        // A tag group's 28px tags hang the same way, so its first row centres on the label.
        "[&>[data-slot=tag-group]]:-my-1",
        // A ghost RecordChip is a value that reads as plain text: its 24px box hangs 2px above and
        // below the line, and its 6px padding hangs past the column's start, so its text (or its
        // status icon or avatar) starts where plain values do and its tint sits in the gutter. A row
        // holding a chip is exactly as tall as a row holding text, whatever the pane's width.
        "[&>[data-slot=record-chip][data-variant=ghost]]:-my-0.5 [&>[data-slot=record-chip][data-variant=ghost]]:-ms-1.5 [&>[data-slot=record-chip][data-variant=ghost]]:max-w-[calc(100%+--spacing(1.5))]",
        // So does one inside an element that draws no box of its own (`contents`: a mark or a provider
        // an app puts around its picker).
        "[&>.contents>[data-slot=record-chip][data-variant=ghost]]:-my-0.5 [&>.contents>[data-slot=record-chip][data-variant=ghost]]:-ms-1.5 [&>.contents>[data-slot=record-chip][data-variant=ghost]]:max-w-[calc(100%+--spacing(1.5))]",
        // A ghost SpaceChip is the same 24px capsule with 6px of padding: hung the same way, so its
        // tile starts where a status icon or an avatar does.
        "[&>[data-chip=ghost]]:-my-0.5 [&>[data-chip=ghost]]:-ms-1.5 [&>.contents>[data-chip=ghost]]:-my-0.5 [&>.contents>[data-chip=ghost]]:-ms-1.5",
        // A ContactValue (a phone, an email, a website) keeps its link's 24px target but hangs it
        // 2px above and below the line, so its text sits on the key's baseline and the row is as
        // tall as a plain one; it wraps here rather than truncating (see ContactValue).
        "[&>[data-slot=contact-value]]:-my-0.5",
        // A date with its absolute-time tooltip owns a 24px target box: hung the same 2px, so its
        // text sits on the key's line.
        "[&>time[data-slot]]:-my-0.5",
        // An inline EditableCell gets the same compact box as a ghost chip, in every state: 6px and
        // 2px of padding hung outside the value by equal negative margins, so its text starts, sits
        // and wraps exactly where a read-only value's does, and the hover/focus tint extends just
        // past the text. The field laid over it while editing carries the same padding, so the
        // caret starts on the text and nothing moves entering or leaving edit.
        "[&>[data-slot=editable-cell][data-variant=inline]_[data-slot=editable-cell-display]]:-mx-1.5 [&>[data-slot=editable-cell][data-variant=inline]_[data-slot=editable-cell-display]]:-my-0.5 [&>[data-slot=editable-cell][data-variant=inline]_[data-slot=editable-cell-display]]:max-w-[calc(100%+0.75rem)] [&>[data-slot=editable-cell][data-variant=inline]_[data-slot=editable-cell-display]]:rounded-segment [&>[data-slot=editable-cell][data-variant=inline]_[data-slot=editable-cell-display]]:px-1.5 [&>[data-slot=editable-cell][data-variant=inline]_[data-slot=editable-cell-display]]:py-0.5",
        "[&>[data-slot=editable-cell][data-variant=inline]_[data-slot=editable-cell-input]]:rounded-segment [&>[data-slot=editable-cell][data-variant=inline]_[data-slot=editable-cell-input]]:px-1.5 [&>[data-slot=editable-cell][data-variant=inline]_[data-slot=editable-cell-input]]:py-0.5",
        // An EditableCell `select` editor: its 28px trigger hangs 4px above and below the line and
        // its start padding plus border past the column, so the chosen option's text starts where
        // plain values do.
        "[&>[data-slot=editable-cell]_[data-slot=select-trigger]:not([data-empty],[data-placeholder])]:-my-1 [&>[data-slot=editable-cell]_[data-slot=select-trigger]:not([data-empty],[data-placeholder])]:-ms-[calc(var(--spacing)*2.5+1px)]",
        // An EditableCell `date` editor with a date hangs the same way, so the date starts where
        // plain values do instead of a padding-width in.
        "[&>[data-slot=editable-cell]_[data-slot=date-picker-trigger]:not([data-empty])]:-my-1 [&>[data-slot=editable-cell]_[data-slot=date-picker-trigger]:not([data-empty])]:-ms-[calc(var(--spacing)*2.5+1px)]",
        // Inline: a quiet picker's ghost padding hangs past the column's start so its text lines
        // up with plain values.
        "group-data-[variant=inline]/property-list:flex group-data-[variant=inline]/property-list:min-w-0 group-data-[variant=inline]/property-list:[&>[data-slot=button]:not([data-variant=link],[data-variant=inline])]:-ms-2",
        // Panel: a quiet picker hangs into the gutter as inline. A value never truncates.
        "group-data-[variant=panel]/property-list:[&>[data-slot=button]:not([data-variant=link],[data-variant=inline])]:-ms-2",
        // An editable value with nothing in it is the one ghost inline-edit affordance every row
        // uses (RecordChip ghost's): the muted prompt ("Add …", "Required") in the value's own
        // box, the hover tint around it — never a pill, a dashed border or a dropdown.
        "[&_[data-slot=editable-cell-display][data-empty]:not([data-editing])]:text-muted-foreground",
        // L21, enforced here whatever editor a caller passes: every EMPTY trigger at any depth — a
        // date picker, a select, a record link or person picker (`RecordChip`, ghost or filled) —
        // is the text editor's prompt exactly: a borderless 24px box with 6px of padding hung into the gutter
        // so "Add …" starts on the label's edge, muted 14px text, no border, fill, dashed edge or
        // leading glyph. The hover and focus tint is the trigger's own; a ▾ appears only on hover,
        // keyboard focus or while open, as it does on a filled ghost value.
        "[&_:is([data-slot=date-picker-trigger][data-empty],[data-slot=select-trigger][data-empty],[data-slot=select-trigger][data-placeholder])]:-my-0.5 [&_:is([data-slot=date-picker-trigger][data-empty],[data-slot=select-trigger][data-empty],[data-slot=select-trigger][data-placeholder])]:-ms-1.5 [&_:is([data-slot=date-picker-trigger][data-empty],[data-slot=select-trigger][data-empty],[data-slot=select-trigger][data-placeholder])]:h-auto [&_:is([data-slot=date-picker-trigger][data-empty],[data-slot=select-trigger][data-empty],[data-slot=select-trigger][data-placeholder])]:min-h-6 [&_:is([data-slot=date-picker-trigger][data-empty],[data-slot=select-trigger][data-empty],[data-slot=select-trigger][data-placeholder])]:gap-1 [&_:is([data-slot=date-picker-trigger][data-empty],[data-slot=select-trigger][data-empty],[data-slot=select-trigger][data-placeholder])]:rounded-segment [&_:is([data-slot=date-picker-trigger][data-empty],[data-slot=select-trigger][data-empty],[data-slot=select-trigger][data-placeholder])]:border-0 [&_:is([data-slot=date-picker-trigger][data-empty],[data-slot=select-trigger][data-empty],[data-slot=select-trigger][data-placeholder])]:px-1.5 [&_:is([data-slot=date-picker-trigger][data-empty],[data-slot=select-trigger][data-empty],[data-slot=select-trigger][data-placeholder])]:py-0.5 [&_:is([data-slot=date-picker-trigger][data-empty],[data-slot=select-trigger][data-empty],[data-slot=select-trigger][data-placeholder])]:text-sm [&_:is([data-slot=date-picker-trigger][data-empty],[data-slot=select-trigger][data-empty],[data-slot=select-trigger][data-placeholder])]:font-normal [&_:is([data-slot=date-picker-trigger][data-empty],[data-slot=select-trigger][data-empty],[data-slot=select-trigger][data-placeholder])]:text-muted-foreground [&_:is([data-slot=date-picker-trigger][data-empty],[data-slot=select-trigger][data-empty],[data-slot=select-trigger][data-placeholder])]:shadow-none",
        "[&_[data-slot=date-picker-trigger][data-empty]>svg]:hidden",
        "[&_[data-slot=record-chip][data-empty]]:-my-0.5 [&_[data-slot=record-chip][data-empty]]:-ms-1.5 [&_[data-slot=record-chip][data-empty]]:border-0 [&_[data-slot=record-chip][data-empty]]:h-auto [&_[data-slot=record-chip][data-empty]]:bg-transparent [&_[data-slot=record-chip][data-empty]]:hover:bg-transparent [&_[data-slot=record-chip][data-empty]]:p-0 [&_[data-slot=record-chip][data-empty]]:text-sm [&_[data-slot=record-chip][data-empty]]:font-normal [&_[data-slot=record-chip][data-empty]]:text-muted-foreground [&_[data-slot=record-chip][data-empty]]:shadow-none",
        "[&_[data-slot=record-chip][data-empty]>button]:h-auto [&_[data-slot=record-chip][data-empty]>button]:min-h-6 [&_[data-slot=record-chip][data-empty]>button]:gap-1 [&_[data-slot=record-chip][data-empty]>button]:rounded-segment [&_[data-slot=record-chip][data-empty]>button]:px-1.5 [&_[data-slot=record-chip][data-empty]>button]:py-0.5 [&_[data-slot=record-chip][data-empty]>button]:text-sm [&_[data-slot=record-chip][data-empty]>button]:font-normal [&_[data-slot=record-chip][data-empty]>button]:hover:bg-state-hover [&_[data-slot=record-chip][data-empty]>button[aria-expanded=true]]:bg-state-selected",
        "[&_[data-slot=record-chip][data-empty]_[data-slot=record-chip-icon]]:hidden",
        "[&_[data-slot=record-chip][data-empty]>button:not(:hover,:focus-visible,[aria-expanded=true])_[data-slot=record-chip-chevron]]:opacity-0 [&_[data-slot=select-trigger]:is([data-empty],[data-placeholder]):not(:hover,:focus-visible,[aria-expanded=true])>svg]:opacity-0",
        className,
      )}
      {...props}
    >
      {copyValue != null ? (
        <>
          <span data-slot="property-value-text" className="min-w-0 flex-1">
            {children}
          </span>
          <CopyButton
            data-slot="property-value-copy"
            value={copyValue}
            copyLabel={copyLabel}
            variant="ghost"
            size="icon-xs"
            // Hangs 2px above and below the 20px line, so the row keeps its height. Quiet until
            // the row is hovered or focused on a fine pointer; always shown on touch.
            className="-my-0.5 shrink-0 text-muted-foreground opacity-0 transition-opacity duration-quick ease-standard group-focus-within/property-row:opacity-100 group-hover/property-row:opacity-100 pointer-coarse:opacity-100"
          />
        </>
      ) : (
        children
      )}
    </dd>
  );
}

/** Props for `PropertySection`. */
export interface PropertySectionProps extends Omit<
  React.ComponentPropsWithRef<"section">,
  "title"
> {
  /** The section's small muted title, e.g. "Participants" or "Linked to". */
  title: React.ReactNode;
}

/**
 * `PropertySection` — a group under a small muted title, its content (chips, a list of people)
 * stacked below. Use it after a `PropertyList` for values too big for one row.
 *
 * @example
 * <PropertySection title="Linked to"><RecordChip … /><RecordChip … /></PropertySection>
 */
export function PropertySection({
  className,
  title,
  children,
  ...props
}: PropertySectionProps) {
  const id = React.useId();
  return (
    <section
      data-slot="property-section"
      aria-labelledby={id}
      className={cn("flex min-w-0 flex-col gap-2", className)}
      {...props}
    >
      <h3
        id={id}
        data-slot="property-section-title"
        className="text-xs font-medium text-muted-foreground"
      >
        {title}
      </h3>
      <div className="flex min-w-0 flex-col items-start gap-1.5">
        {children}
      </div>
    </section>
  );
}
