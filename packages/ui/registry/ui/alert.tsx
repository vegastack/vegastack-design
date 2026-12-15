// @vegastack alert@0.166.1 sha256-86rrbHxt9wptuJPMQ2x8zYKElhDbW1sqAxM71dP9ieo=

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { XIcon } from "lucide-react";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";

const alertVariants = cva(
  [
    // One anatomy in every form: icon · text · actions · dismiss, four tracks. An empty `auto`
    // track takes no room because the spacing lives on the parts, not in a column gap.
    "group/alert @container/alert relative outline-none grid w-full grid-cols-[auto_minmax(0,1fr)_auto_auto] items-start px-4 py-3 text-start text-sm",
    "bg-(--alert-tint) text-(--alert-ink)",
    // The icon sits on the first text line (a 16px glyph on a 20px line), never centred on the block.
    "*:[svg]:col-start-1 *:[svg]:row-span-2 *:[svg]:me-2.5 *:[svg]:translate-y-0.5 *:[svg]:text-(--alert-icon) *:[svg:not([class*='size-'])]:size-4",
    // Every non-primary button inside takes the variant's ink, and its hover and pressed layers
    // are the variant's own tint, never the neutral grey.
    "[&_[data-slot=button]:not([data-variant=default])]:text-(--alert-ink) [&_[data-slot=button]:not([data-variant=default])_svg:not([data-icon-tone])]:text-current",
    // The dismiss is the quieter ink of the two.
    "[&_[data-slot=alert-dismiss]:not([data-variant=default])]:text-(--alert-muted) [&_[data-slot=alert-dismiss]:not([data-variant=default])_svg:not([data-icon-tone])]:text-current",
    "[--state-hover:var(--alert-hover)] [--state-pressed:var(--alert-pressed)]",
  ],
  {
    variants: {
      variant: {
        default:
          "[--alert-tint:color-mix(in_oklab,var(--foreground)_4%,transparent)] [--alert-ink:var(--foreground)] [--alert-muted:var(--muted-foreground)] [--alert-icon:var(--muted-foreground)] [--alert-hover:color-mix(in_oklab,var(--foreground)_6%,transparent)] [--alert-pressed:color-mix(in_oklab,var(--foreground)_10%,transparent)] dark:[--alert-tint:color-mix(in_oklab,var(--foreground)_6%,transparent)]",
        destructive:
          "[--alert-tint:color-mix(in_oklab,var(--destructive)_8%,transparent)] [--alert-ink:var(--destructive-text)] [--alert-muted:var(--destructive-text)] [--alert-icon:var(--destructive-text)] [--alert-hover:color-mix(in_oklab,var(--destructive)_10%,transparent)] [--alert-pressed:color-mix(in_oklab,var(--destructive)_18%,transparent)] dark:[--alert-tint:color-mix(in_oklab,var(--destructive)_12%,transparent)]",
        success:
          "[--alert-tint:color-mix(in_oklab,var(--success)_8%,transparent)] [--alert-ink:var(--success-text)] [--alert-muted:var(--success-text)] [--alert-icon:var(--success-text)] [--alert-hover:color-mix(in_oklab,var(--success)_10%,transparent)] [--alert-pressed:color-mix(in_oklab,var(--success)_18%,transparent)] dark:[--alert-tint:color-mix(in_oklab,var(--success)_12%,transparent)]",
        warning:
          "[--alert-tint:color-mix(in_oklab,var(--warning)_8%,transparent)] [--alert-ink:var(--warning-text)] [--alert-muted:var(--warning-text)] [--alert-icon:var(--warning-text)] [--alert-hover:color-mix(in_oklab,var(--warning)_10%,transparent)] [--alert-pressed:color-mix(in_oklab,var(--warning)_18%,transparent)] dark:[--alert-tint:color-mix(in_oklab,var(--warning)_12%,transparent)]",
        info: "[--alert-tint:color-mix(in_oklab,var(--info)_8%,transparent)] [--alert-ink:var(--info-text)] [--alert-muted:var(--info-text)] [--alert-icon:var(--info-text)] [--alert-hover:color-mix(in_oklab,var(--info)_10%,transparent)] [--alert-pressed:color-mix(in_oklab,var(--info)_18%,transparent)] dark:[--alert-tint:color-mix(in_oklab,var(--info)_12%,transparent)]",
        // An agent speaking: the neutral ground, its presence only in the mark (COL-32).
        agent:
          "[--alert-tint:color-mix(in_oklab,var(--foreground)_4%,transparent)] [--alert-ink:var(--foreground)] [--alert-muted:var(--muted-foreground)] [--alert-icon:var(--presence-text)] [--alert-hover:color-mix(in_oklab,var(--foreground)_6%,transparent)] [--alert-pressed:color-mix(in_oklab,var(--foreground)_10%,transparent)] dark:[--alert-tint:color-mix(in_oklab,var(--foreground)_6%,transparent)]",
      },
      layout: {
        // In the reading flow: a block corner.
        inline: "rounded-block",
        // Across the top of a region, edge to edge: square; the region draws the edge.
        banner: "rounded-none",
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
        "col-start-2 font-medium [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground",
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
        "col-start-2 text-sm text-pretty text-(--alert-muted) group-has-data-[slot=alert-title]/alert:mt-0.5 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
        className,
      )}
      {...props}
    />
  );
}

function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      // A filled button on a status ground is ink, whatever the page's accent (COL-27).
      data-accent="black"
      className={cn(
        // Narrow: a row under the text, the first ghost label on the text column.
        "col-start-2 mt-2 -ms-2.5 flex flex-wrap items-center gap-1",
        // Wide: its own column, centred on the first text line (a 28px button on a 20px line).
        "@md/alert:col-start-3 @md/alert:row-span-2 @md/alert:row-start-1 @md/alert:-mt-1 @md/alert:-mb-1 @md/alert:ms-4 @md/alert:flex-nowrap",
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
        "col-start-4 row-start-1 -my-1 ms-2 -me-1.5",
        className,
      )}
      {...props}
    >
      {children ?? <XIcon aria-hidden="true" />}
    </Button>
  );
}

export { Alert, AlertTitle, AlertDescription, AlertAction, AlertDismiss };
