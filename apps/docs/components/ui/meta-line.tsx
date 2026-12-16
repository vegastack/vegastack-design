// @vegastack meta-line@0.176.0 sha256-YiCj+6oGUm3FxAulC/CHj+fTkOZh8FOIR5gA8Uv2VSc=

import * as React from "react";
import { cn } from "@vegastack/design";

/** Props accepted by `MetaLine`. */
export interface MetaLineProps extends React.ComponentProps<"div"> {
  /**
   * `MetaLineItem`s.
   * @default undefined
   */
  children?: React.ReactNode;
}

/**
 * `MetaLine` — a wrapping line of small icon + text facts about a record (type, date and time,
 * duration, owner, status). Muted ink, one step below the title it sits under. Every item is one
 * 20px line: its leading mark — a 14px icon, a status dot or glyph, a 20px avatar — sits in a
 * 20px box centred on the text's line, so a dot, an avatar and a name share one centre line.
 *
 * @example
 * <MetaLine>
 *   <MetaLineItem icon={<Video />}>Video call</MetaLineItem>
 *   <MetaLineItem icon={<Calendar />}>25 Sep, 10:30</MetaLineItem>
 * </MetaLine>
 */
export function MetaLine({ className, ...props }: MetaLineProps) {
  return (
    <div
      data-slot="meta-line"
      className={cn(
        "flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 text-sm leading-5 text-muted-foreground",
        className,
      )}
      {...props}
    />
  );
}

/** Props accepted by `MetaLineItem`. */
export interface MetaLineItemProps extends React.ComponentProps<"span"> {
  /**
   * The leading mark: an icon (drawn at 14px in the muted ink), a status dot or glyph, or a 20px
   * avatar. It sits in a 20px box centred on the text's line. Decorative: the text carries the
   * meaning.
   * @default undefined
   */
  icon?: React.ReactNode;
}

/**
 * `MetaLineItem` — one fact in a `MetaLine`: an optional icon and its text.
 *
 * @example
 * <MetaLineItem icon={<Clock />}>42 min</MetaLineItem>
 */
export function MetaLineItem({
  icon,
  className,
  children,
  ...props
}: MetaLineItemProps) {
  return (
    <span
      data-slot="meta-line-item"
      className={cn(
        // One 20px line: the mark's box and the text's line box are the same height and centred,
        // so a dot, an avatar and a name never sit on different lines (polish Sales feedback).
        "flex h-5 min-w-0 items-center gap-1.5 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5",
        className,
      )}
      {...props}
    >
      {icon ? (
        <span
          aria-hidden
          data-slot="meta-line-item-mark"
          className="flex size-5 shrink-0 items-center justify-center [&_[data-slot=avatar]]:size-5"
        >
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 truncate leading-5">{children}</span>
    </span>
  );
}
