// @vegastack alert@0.166.1 sha256-CFgty6nwcsiZBQLs4dlF3L2mCSroMTqf4kYIHU/OJIQ=

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { XIcon } from "lucide-react";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";

const alertVariants = cva(
  [
    // One anatomy in every form: icon · title · text · actions · dismiss, five tracks (a banner puts
    // the title and the description on one line). An empty `auto`
    // track takes no room because the spacing lives on the parts, not in a column gap.
    "group/alert @container/alert relative outline-none grid w-full grid-cols-[auto_auto_minmax(0,1fr)_auto_auto] items-start px-4 py-3 text-start text-sm",
    "bg-(--alert-tint) text-foreground",
    // The icon sits on the first text line (a 16px glyph on a 20px line), never centred on the block.
    "*:[svg]:col-start-1 *:[svg]:row-span-2 *:[svg]:me-2.5 *:[svg]:translate-y-0.5 *:[svg]:text-(--alert-icon) *:[svg:not([class*='size-'])]:size-4",
    // Every non-primary button inside takes the variant's ink, and its hover and pressed layers
    // are the variant's own tint, never the neutral grey.
    "[&_[data-slot=button]:not([data-variant=default])]:text-(--alert-ink) [&_[data-slot=button]:not([data-variant=default])_svg:not([data-icon-tone])]:text-current",
    // The dismiss is the quieter ink of the two.
    "[&_[data-slot=alert-dismiss]:not([data-variant=default])]:text-muted-foreground [&_[data-slot=alert-dismiss]:not([data-variant=default])_svg:not([data-icon-tone])]:text-current",
    "[--state-hover:var(--alert-hover)] [--state-pressed:var(--alert-pressed)]",
  ],
  {
    variants: {
      variant: {
        default:
          "[--alert-tint:color-mix(in_oklab,var(--foreground)_4%,transparent)] [--alert-ink:var(--foreground)] [--alert-icon:var(--muted-foreground)] [--alert-hover:color-mix(in_oklab,var(--foreground)_6%,transparent)] [--alert-pressed:color-mix(in_oklab,var(--foreground)_10%,transparent)] dark:[--alert-tint:color-mix(in_oklab,var(--foreground)_6%,transparent)]",
        destructive:
          "[--alert-tint:color-mix(in_oklab,var(--destructive)_8%,transparent)] [--alert-ink:var(--destructive-text)] [--alert-icon:var(--destructive-text)] [--alert-accent:var(--destructive)] [--alert-hover:color-mix(in_oklab,var(--destructive)_10%,transparent)] [--alert-pressed:color-mix(in_oklab,var(--destructive)_18%,transparent)] dark:[--alert-tint:color-mix(in_oklab,var(--destructive)_12%,transparent)]",
        success:
          "[--alert-tint:color-mix(in_oklab,var(--success)_8%,transparent)] [--alert-ink:var(--success-text)] [--alert-icon:var(--success-text)] [--alert-accent:var(--success)] [--alert-hover:color-mix(in_oklab,var(--success)_10%,transparent)] [--alert-pressed:color-mix(in_oklab,var(--success)_18%,transparent)] dark:[--alert-tint:color-mix(in_oklab,var(--success)_12%,transparent)]",
        warning:
          "[--alert-tint:color-mix(in_oklab,var(--warning)_8%,transparent)] [--alert-ink:var(--warning-text)] [--alert-icon:var(--warning-text)] [--alert-accent:var(--warning)] [--alert-hover:color-mix(in_oklab,var(--warning)_10%,transparent)] [--alert-pressed:color-mix(in_oklab,var(--warning)_18%,transparent)] dark:[--alert-tint:color-mix(in_oklab,var(--warning)_12%,transparent)]",
        info: "[--alert-tint:color-mix(in_oklab,var(--info)_8%,transparent)] [--alert-ink:var(--info-text)] [--alert-icon:var(--info-text)] [--alert-accent:var(--info)] [--alert-hover:color-mix(in_oklab,var(--info)_10%,transparent)] [--alert-pressed:color-mix(in_oklab,var(--info)_18%,transparent)] dark:[--alert-tint:color-mix(in_oklab,var(--info)_12%,transparent)]",
        // An agent speaking: the neutral ground, its presence only in the mark (COL-32).
        agent:
          "[--alert-tint:color-mix(in_oklab,var(--foreground)_4%,transparent)] [--alert-ink:var(--foreground)] [--alert-icon:var(--presence-text)] [--alert-accent:var(--presence)] [--alert-hover:color-mix(in_oklab,var(--foreground)_6%,transparent)] [--alert-pressed:color-mix(in_oklab,var(--foreground)_10%,transparent)] dark:[--alert-tint:color-mix(in_oklab,var(--foreground)_6%,transparent)]",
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
        "col-start-2 col-end-4 text-sm text-pretty text-muted-foreground group-has-data-[slot=alert-title]/alert:mt-0.5 @2xl/alert:group-data-[layout=banner]/alert:col-start-3 @2xl/alert:group-data-[layout=banner]/alert:row-start-1 @2xl/alert:group-data-[layout=banner]/alert:mt-0 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4",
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
        "col-start-2 col-end-4 mt-2 -ms-2.5 flex flex-wrap items-center gap-1",
        // Wide: its own column, centred on the first text line (a 32px button on a 20px line, its
        // 14px label on the text's baseline).
        "@md/alert:col-start-4 @md/alert:col-end-5 @md/alert:row-span-2 @md/alert:row-start-1 @md/alert:-mt-1.5 @md/alert:-mb-1.5 @md/alert:ms-4 @md/alert:flex-nowrap",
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
