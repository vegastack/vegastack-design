// @vegastack round-action@0.205.10 sha256-RwhwLcyFDS6jEuOHyo8MrVZDyopDHT6sKiW8VA3AxCY=

import * as React from "react";
import { Button } from "@/components/ui/button";
import { AppLink } from "@/components/ui/link-provider";
import { cn } from "@vegastack/design";

/** Props accepted by `RoundAction`. */
export interface RoundActionProps extends Omit<
  React.ComponentProps<typeof Button>,
  "children" | "variant" | "size" | "shape"
> {
  /** The action's icon. */
  icon: React.ReactNode;
  /** Its word, shown under the circle and the control's name: "Call". */
  label: string;
  /**
   * Where it goes: a page of the app, or `tel:`, `mailto:` and a messaging site, which the device's
   * own app opens. Without it the action is a button. @default undefined
   */
  href?: string;
}

/**
 * `RoundAction` — one of the few things a person does most with a record, as an icon on a round
 * ground with its word under it: Call, Message, Email and Log under a contact's name. The word is
 * part of the target. Two to four in a row, `flex gap-1`.
 *
 * @example
 * <div className="flex gap-1">
 *   <RoundAction icon={<Phone />} label="Call" href={`tel:${phone}`} onClick={logCall} />
 *   <RoundAction icon={<NotebookPen />} label="Log" onClick={openLog} />
 * </div>
 */
export function RoundAction({
  icon,
  label,
  href,
  className,
  ...props
}: RoundActionProps) {
  return (
    <span
      data-slot="round-action"
      className="flex w-16 flex-col items-center gap-1.5 text-xs text-muted-foreground"
    >
      <Button
        variant="secondary"
        size="icon-lg"
        shape="pill"
        aria-label={label}
        {...(href
          ? { nativeButton: false, render: <AppLink href={href} /> }
          : {})}
        {...props}
        // The fill is translucent, so the circle shows on a card as it does on the page. The target
        // is the whole column, the word included.
        className={cn(
          "bg-state-tile after:absolute after:-inset-x-3.5 after:top-0 after:-bottom-5.5 pointer-coarse:after:-inset-x-3.5 pointer-coarse:after:top-0 pointer-coarse:after:-bottom-5.5 [&_svg:not([class*='size-'])]:size-4.5",
          className,
        )}
      >
        {icon}
      </Button>
      {/* The circle alone dims when it is disabled: the word stays readable (4.5:1). */}
      <span aria-hidden className="max-w-full truncate leading-4">
        {label}
      </span>
    </span>
  );
}
