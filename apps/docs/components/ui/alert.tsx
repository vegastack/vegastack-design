// @vegastack alert@0.196.0 sha256-tQwitSvhFxZxWFDOKFhbM2FbE1wRe5/9Q96kVQpEDNM=

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { XIcon } from "lucide-react";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";

// With no family of its own, an outline action is the foreground: its line at 18%, its hover at 6%.
const NEUTRAL_ACTION =
  "[--alert-action:var(--foreground)] [--alert-hover:color-mix(in_oklab,var(--foreground)_6%,transparent)] [--alert-line:color-mix(in_oklab,var(--foreground)_18%,transparent)]";

const alertVariants = cva(
  [
    // One anatomy in every form: icon · title · text · actions · dismiss, five tracks (a banner puts
    // the title and the description on one line). An empty `auto`
    // track takes no room because the spacing lives on the parts, not in a column gap.
    "group/alert @container/alert relative outline-none grid w-full grid-cols-[auto_auto_minmax(0,1fr)_auto_auto] items-start px-4 py-3 text-start text-sm",
    "bg-(--alert-tint) text-foreground",
    // An outline action: the family's ink, its line at 35% and its hover at 10%.
    "[--alert-action:var(--alert-icon)] [--alert-hover:color-mix(in_oklab,var(--alert-accent)_10%,transparent)] [--alert-line:color-mix(in_oklab,var(--alert-accent)_35%,transparent)]",
    // The icon sits on the first text line (a 16px glyph on a 20px line), never centred on the block.
    // R10: the icon carries the variant, and an outline action wears its line and ink (`AlertAction`);
    // every other action stays neutral.
    "*:[svg]:col-start-1 *:[svg]:row-span-2 *:[svg]:me-2.5 *:[svg]:translate-y-0.5 *:[svg]:text-(--alert-icon) *:[svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        default: [
          NEUTRAL_ACTION,
          "[--alert-tint:color-mix(in_oklab,var(--foreground)_4%,transparent)] [--alert-icon:var(--muted-foreground)] [--alert-text:var(--muted-foreground)] dark:[--alert-tint:color-mix(in_oklab,var(--foreground)_6%,transparent)]",
        ],
        destructive:
          "[--alert-tint:color-mix(in_oklab,var(--destructive)_8%,transparent)] [--alert-icon:var(--destructive-text)] [--alert-text:var(--foreground)] [--alert-accent:var(--destructive)] dark:[--alert-tint:color-mix(in_oklab,var(--destructive)_12%,transparent)]",
        success:
          "[--alert-tint:color-mix(in_oklab,var(--success)_8%,transparent)] [--alert-icon:var(--success-text)] [--alert-text:var(--foreground)] [--alert-accent:var(--success)] dark:[--alert-tint:color-mix(in_oklab,var(--success)_12%,transparent)]",
        warning:
          "[--alert-tint:color-mix(in_oklab,var(--warning)_8%,transparent)] [--alert-icon:var(--warning-text)] [--alert-text:var(--foreground)] [--alert-accent:var(--warning)] dark:[--alert-tint:color-mix(in_oklab,var(--warning)_12%,transparent)]",
        info: "[--alert-tint:color-mix(in_oklab,var(--info)_8%,transparent)] [--alert-icon:var(--info-text)] [--alert-text:var(--foreground)] [--alert-accent:var(--info)] dark:[--alert-tint:color-mix(in_oklab,var(--info)_12%,transparent)]",
        // An agent speaking: the neutral ground and ink; its one presence mark is the face's presence
        // ring (COL-32, R14). Never a tinted glyph, never presence-coloured text.
        agent: [
          NEUTRAL_ACTION,
          "[--alert-tint:color-mix(in_oklab,var(--foreground)_4%,transparent)] [--alert-icon:var(--muted-foreground)] [--alert-text:var(--muted-foreground)] *:[svg]:rounded-full *:[svg]:outline-1 *:[svg]:outline-offset-1 *:[svg]:outline-presence dark:[--alert-tint:color-mix(in_oklab,var(--foreground)_6%,transparent)]",
        ],
      },
      layout: {
        // In the reading flow: a block corner.
        inline: "rounded-block",
        // Across the top of a region, edge to edge: square, one line where it fits, and a 2px leading
        // accent in the family so a row of banners scans by tone.
        banner:
          "rounded-none before:pointer-events-none before:absolute before:inset-y-0 before:start-0 before:w-0.5 before:bg-(--alert-accent,transparent)",
      },
    },
    defaultVariants: {
      variant: "default",
      layout: "inline",
    },
  },
);

function Alert({
  className,
  variant,
  layout,
  live = false,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof alertVariants> & {
    live?: boolean;
  }) {
  return (
    <div
      data-slot="alert"
      data-variant={variant ?? "default"}
      data-layout={layout ?? "inline"}
      role={
        live && (variant === "destructive" || variant === "warning")
          ? "alert"
          : "status"
      }
      className={cn(alertVariants({ variant, layout }), className)}
      {...props}
    />
  );
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "col-start-2 col-end-4 font-medium text-foreground @2xl/alert:group-data-[layout=banner]/alert:col-end-3 @2xl/alert:group-data-[layout=banner]/alert:me-2 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "col-start-2 col-end-4 text-sm text-pretty text-(--alert-text) group-has-data-[slot=alert-title]/alert:mt-0.5 @2xl/alert:group-data-[layout=banner]/alert:col-start-3 @2xl/alert:group-data-[layout=banner]/alert:row-start-1 @2xl/alert:group-data-[layout=banner]/alert:mt-0 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
        className,
      )}
      {...props}
    />
  );
}

function AlertAction({
  className,
  placement = "auto",
  ...props
}: React.ComponentProps<"div"> & {
  /**
   * Where the actions stand. `auto` puts them under the text in a narrow alert and at the end of
   * the first line once it has room. `end` keeps them on the first line at every width: one short
   * action in a small window.
   * @default "auto"
   */
  placement?: "auto" | "end";
}) {
  return (
    <div
      data-slot="alert-action"
      data-placement={placement}
      // A filled button on a status ground is ink, whatever the page's accent (COL-27).
      data-accent="black"
      className={cn(
        // LAY-34 (DS-2.31): actions 8px apart, so the app never restates the gap.
        "flex items-center gap-2",
        // An outline button is see-through on the tint, in the alert's own colour, at rest and under
        // the pointer. Both attributes, so it outweighs the button's own dark and hover rules.
        "[&_[data-slot=button][data-variant=outline]]:border-(--alert-line) [&_[data-slot=button][data-variant=outline]]:bg-transparent [&_[data-slot=button][data-variant=outline]]:text-(--alert-action) [&_[data-slot=button][data-variant=outline]]:[--state-hover:var(--alert-hover)] [&_[data-slot=button][data-variant=outline]]:[--state-pressed:var(--alert-hover)] [&_[data-slot=button][data-variant=outline]_svg]:text-current",
        placement === "end"
          ? // Its own column on the first text line: as tall as the line, so a button of any height
            // centres on it.
            "col-start-4 col-end-5 row-span-2 row-start-1 ms-4 h-5"
          : [
              // Narrow: a row under the text. A ghost first button hangs by its padding, so its label
              // starts on the text's edge; one with a box of its own puts that box there.
              "col-start-2 col-end-4 mt-2 -ms-2.5 flex-wrap @max-md/alert:has-[>:is([data-variant=default],[data-variant=outline],[data-variant=secondary],[data-variant=destructive],[data-variant=inline]):first-child]:ms-0",
              // Wide: the same place as `end`.
              "@md/alert:col-start-4 @md/alert:col-end-5 @md/alert:row-span-2 @md/alert:row-start-1 @md/alert:mt-0 @md/alert:ms-4 @md/alert:h-5 @md/alert:flex-nowrap",
            ],
        className,
      )}
      {...props}
    />
  );
}

function AlertDismiss({
  className,
  children,
  "aria-label": ariaLabel = "Dismiss",
  ...props
}: React.ComponentProps<typeof Button>) {
  return (
    <Button
      data-slot="alert-dismiss"
      variant="ghost"
      size="icon-sm"
      aria-label={ariaLabel}
      className={cn(
        // The corner of the first line: centred on it, the glyph on the padding edge.
        "col-start-5 row-start-1 -my-1 ms-2 -me-1.5",
        className,
      )}
      {...props}
    >
      {children ?? <XIcon aria-hidden="true" />}
    </Button>
  );
}

export { Alert, AlertTitle, AlertDescription, AlertAction, AlertDismiss };
