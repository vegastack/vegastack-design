// @vegastack toggle@0.223.1 sha256-yCMqx99Q+XA5LCC77WKob9HtLpg883/UyEdVDZGcaqo=

"use client";

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@vegastack/design";

import { Spinner } from "@/components/ui/spinner";

const toggleVariants = cva(
  "group/toggle relative inline-flex items-center justify-center gap-1 rounded-control text-sm font-medium whitespace-nowrap transition-colors duration-instant ease-standard state-layer hover:text-foreground aria-invalid:border-destructive disabled:not-data-loading:opacity-50 aria-pressed:bg-state-selected aria-pressed:text-foreground data-[state=on]:bg-state-selected data-[state=on]:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-']):not([data-icon-tone])]:text-muted-foreground hover:**:[svg:not([data-icon-tone])]:text-foreground aria-pressed:**:[svg:not([data-icon-tone])]:text-foreground data-[state=on]:**:[svg:not([data-icon-tone])]:text-foreground",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        // Pressed on no border onto the quiet grey (`muted`) a chip stands on, on a white ground
        // (a start page's choices). On a grey ground it would not show: there, `default`.
        quiet: "bg-transparent aria-pressed:bg-muted data-[state=on]:bg-muted",
        outline:
          "border border-input bg-transparent aria-pressed:border-ink/30 data-[state=on]:border-ink/30",
        // A choice whose pressed state is a solid primary fill (a week's day chips). The focus tint
        // cannot show on that fill (about 1.2:1), so a pressed chip with keyboard focus steps to
        // `primary-focus`, 3:1 or more from the resting fill with the label still at AA — not a
        // ring (FOC-13) and not a border (FOC-14). An unpressed chip takes the tint like any other.
        solid:
          "border border-input bg-transparent aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground aria-pressed:**:[svg:not([data-icon-tone])]:text-primary-foreground data-[state=on]:**:[svg:not([data-icon-tone])]:text-primary-foreground aria-pressed:focus-visible:bg-primary-focus aria-pressed:focus-visible:bg-none data-[state=on]:focus-visible:bg-primary-focus data-[state=on]:focus-visible:bg-none",
        // A page bar's star or bell: pressed takes no fill — the icon says it (a filled gold
        // star, a ringing bell) — and still takes the hover layer, never over the focus tint or while disabled (API-39).
        bare: "bg-transparent aria-pressed:bg-transparent data-[state=on]:bg-transparent aria-pressed:not-focus-visible:not-disabled:hover:layer-hover data-[state=on]:not-focus-visible:not-disabled:hover:layer-hover",
        // A segmented choice inside a `ToggleGroup variant="segmented"` (Match all | Match any,
        // a menu's Layout and Row height): the chosen segment is raised on the group's quiet
        // track — panel fill, a hairline, a small shadow, the words in full ink — and the other
        // words stay muted. In dark the segment is a lighter step instead of a shadow (TBH-5).
        segmented:
          "border border-transparent bg-transparent font-medium text-muted-foreground aria-pressed:border-border aria-pressed:bg-popover aria-pressed:text-foreground aria-pressed:shadow-xs dark:aria-pressed:border-transparent dark:aria-pressed:bg-foreground/10 dark:aria-pressed:shadow-none",
      },
      size: {
        default:
          "h-8 min-w-8 px-2.5 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2",
        sm: "h-7 min-w-7 px-2.5 text-xs has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 min-w-9 px-2.5 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2",
      },
    },
    compoundVariants: [
      // One height for the segments at every size: 22px on a 2px track inset, 26px in all, with
      // 12px medium words (TBH-5); 16px under a finger.
      {
        variant: "segmented",
        class:
          "h-5.5 min-w-0 rounded-segment px-2 text-xs pointer-coarse:h-10 pointer-coarse:text-base",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Toggle({
  className,
  variant = "default",
  size = "default",
  loading = false,
  disabled,
  children,
  "aria-busy": ariaBusy,
  ...props
}: TogglePrimitive.Props &
  VariantProps<typeof toggleVariants> & {
    /**
     * Shows a spinner over the label, blocks activation and sets `aria-busy`. The label keeps its
     * box at `opacity: 0`, so the toggle's width does not move and its accessible name survives
     * (API-5, A11Y-12). The wrapper is a real `inline-flex` box inheriting the root's `gap`, never
     * `display: contents`: a box-less element accepts no `opacity`, so the label would paint at
     * full strength under the spinner.
     */
    loading?: boolean;
  }) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      data-loading={loading ? "" : undefined}
      aria-busy={loading ? true : ariaBusy}
      disabled={disabled || loading}
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    >
      {loading ? (
        <>
          <span
            aria-hidden
            className="absolute inset-0 flex items-center justify-center"
          >
            <Spinner aria-label={undefined} />
          </span>
          <span className="inline-flex items-center justify-center gap-[inherit] opacity-0">
            {children}
          </span>
        </>
      ) : (
        children
      )}
    </TogglePrimitive>
  );
}

export { Toggle, toggleVariants };
