// @vegastack preview-card@0.205.10 sha256-laFw45mtsWwfSwIwhQfbyE730XNstVH/SdHKMJK9Dug=

import * as React from "react";
import { cn } from "@vegastack/design";

import { PersonAvatar, type Person } from "@/components/ui/person-avatar";
import { WorkflowIcon } from "@/components/ui/workflow-icon";

/* ------------------------------------------------------------------------------------------------
 * MiniList — a task or email stack drawn small for a PreviewCard (L12). `rows` is a short list
 * with checks, kind icons or avatars; `stack` is the first item as a floating card with the next
 * two peeking out behind it — a pile of things waiting. Real data in, static.
 * ----------------------------------------------------------------------------------------------*/

/** One item in a `MiniList`. */
export interface MiniListItem {
  /** A stable key. @default its index */
  id?: string;
  /** The line ("Send the Bay 3 quote", "Can you sign by noon?"). */
  title: string;
  /** A muted trailing word ("Today", "2h") or, in a stack, the sender's line. @default undefined */
  meta?: string;
  /** A task: whether it is done (a filled check, struck through). Draws the check marker. @default undefined */
  done?: boolean;
  /** A kind icon (a lucide icon) drawn in a small tile; wins over `done`. @default undefined */
  icon?: React.ReactNode;
  /** Who it is from: drawn as their avatar; wins over `icon` and `done`. @default undefined */
  from?: Pick<Person, "name" | "image" | "hue" | "kind" | "face">;
}

/** Props accepted by `MiniList`. */
export interface MiniListProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The items; `rows` shows up to four, `stack` reads the first and shows two behind it. */
  items: readonly MiniListItem[];
  /** `rows` a short list · `stack` the first item floating over the rest. @default "rows" */
  variant?: "rows" | "stack";
  /** A small tag on the stack's top card ("Example", "Urgent"). @default undefined */
  tag?: React.ReactNode;
  /**
   * What a screen reader hears ("3 tasks due today"). Without it the preview is decorative.
   * @default undefined
   */
  label?: string;
}

function Marker({ item }: { item: MiniListItem }) {
  if (item.from)
    return <PersonAvatar person={item.from} size="xs" aria-hidden />;
  if (item.icon)
    return (
      <span className="grid size-5 shrink-0 place-items-center rounded-mark bg-muted text-muted-foreground [&_svg]:size-3">
        {item.icon}
      </span>
    );
  if (item.done !== undefined)
    return (
      <WorkflowIcon
        group={item.done ? "completed" : "unstarted"}
        size="sm"
        label=""
      />
    );
  return null;
}

/**
 * `MiniList` — a short task or email stack: rows with checks, kind icons or avatars, or the first
 * item as a floating card over the next two. Fits a PreviewCard's preview area; static.
 *
 * @example
 * <MiniList items={[{ title: "Send the Bay 3 quote", done: false, meta: "Today" }, { title: "Book the venue", done: true }]} />
 * <MiniList variant="stack" tag="Example" items={[{ title: "Can you sign by noon?", meta: "Priya", from: { name: "Priya Shah", hue: "purple" } }, { title: "…" }, { title: "…" }]} />
 */
export function MiniList({
  items,
  variant = "rows",
  tag,
  label,
  className,
  ref,
  ...props
}: MiniListProps) {
  const a11y = {
    role: label ? "img" : undefined,
    "aria-label": label || undefined,
    "aria-hidden": label ? undefined : true,
  } as const;

  if (variant === "stack") {
    const [top, ...rest] = items;
    return (
      <div
        ref={ref}
        data-slot="mini-list"
        data-variant="stack"
        {...a11y}
        className={cn(
          "relative flex size-full min-w-0 items-center justify-center p-4 text-xs select-none",
          className,
        )}
        {...props}
      >
        <div className="relative w-full max-w-72">
          {rest.slice(0, 2).map((item, index) => (
            <div
              key={item.id ?? index}
              aria-hidden
              data-slot="mini-list-behind"
              className={cn(
                "absolute inset-x-0 top-0 h-full rounded-block border border-border bg-raised shadow-xs",
                index === 0
                  ? "translate-y-2 scale-x-95 opacity-80"
                  : "translate-y-4 scale-x-90 opacity-50",
              )}
            />
          ))}
          {top ? (
            <div
              data-slot="mini-list-top"
              className="relative flex min-w-0 items-center gap-2.5 rounded-block border border-border bg-raised px-3 py-2.5 shadow-sm"
            >
              <Marker item={top} />
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                {top.meta ? (
                  <span className="truncate font-medium text-foreground">
                    {top.meta}
                  </span>
                ) : null}
                <span
                  className={cn(
                    "truncate",
                    top.meta ? "text-muted-foreground" : "text-foreground",
                  )}
                >
                  {top.title}
                </span>
              </div>
              {tag != null ? (
                <span className="shrink-0 self-start text-muted-foreground">
                  {tag}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      data-slot="mini-list"
      data-variant="rows"
      {...a11y}
      className={cn(
        "flex size-full min-w-0 flex-col justify-center gap-0.5 p-3 text-xs select-none",
        className,
      )}
      {...props}
    >
      {items.slice(0, 4).map((item, index) => (
        <div
          key={item.id ?? index}
          data-slot="mini-list-row"
          data-done={item.done ? "" : undefined}
          className="flex min-w-0 items-center gap-2 rounded-segment px-1.5 py-1.5 odd:bg-surface/60"
        >
          <Marker item={item} />
          <span
            className={cn(
              "min-w-0 flex-1 truncate",
              item.done
                ? "text-muted-foreground line-through decoration-muted-foreground/60"
                : "text-foreground",
            )}
          >
            {item.title}
          </span>
          {item.meta ? (
            <span className="shrink-0 text-muted-foreground tabular-nums">
              {item.meta}
            </span>
          ) : null}
        </div>
      ))}
    </div>
  );
}
