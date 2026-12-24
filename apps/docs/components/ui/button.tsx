// @vegastack button@0.200.0 sha256-7taFy2I58K1tkOizxzzZHmjYBRJmUveBnkyGahxyXfA=

import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@vegastack/design";

import { ButtonPending } from "@/components/ui/button-pending";

const buttonRecipe = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center rounded-control border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-[color,background-color,border-color,box-shadow,opacity,scale] duration-instant ease-standard select-none pointer-coarse:after:absolute pointer-coarse:after:content-[''] pointer-coarse:[:is(button,a[href],input,select,textarea,[role=button])+&]:after:start-0 pointer-coarse:[&:has(+:is(button,a[href],input,select,textarea,[role=button]))]:after:end-0 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 data-disabled:not-data-loading:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary-hover focus-visible:bg-primary-focus focus-visible:bg-none active:not-data-disabled:bg-primary-pressed [&_[data-slot=kbd]]:bg-current/15 [&_[data-slot=kbd]]:text-current",
        outline:
          "state-layer border-border bg-background hover:text-foreground aria-expanded:layer-selected aria-expanded:text-foreground [&_svg:not([class*='text-']):not([data-icon-tone])]:text-muted-foreground hover:**:[svg:not([data-icon-tone])]:text-foreground aria-expanded:**:[svg:not([data-icon-tone])]:text-foreground dark:border-input dark:bg-input/30",
        secondary:
          "state-layer bg-secondary text-secondary-foreground aria-expanded:layer-selected aria-expanded:text-secondary-foreground",
        ghost:
          "state-layer hover:text-foreground aria-expanded:bg-state-selected aria-expanded:text-foreground [&_svg:not([class*='text-']):not([data-icon-tone])]:text-muted-foreground hover:**:[svg:not([data-icon-tone])]:text-foreground aria-expanded:**:[svg:not([data-icon-tone])]:text-foreground",
        destructive:
          "bg-destructive/10 text-destructive-text hover:bg-destructive/20 active:not-data-disabled:bg-destructive/25 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:active:not-data-disabled:bg-destructive/35 [&_[data-slot=kbd]]:bg-current/10 [&_[data-slot=kbd]]:text-current",
        link: "text-ink underline-offset-4 hover:underline",
        /**
         * API-70 (DS-2.31): an action inside a line of text or under a field ("Show all",
         * "Clear", "Add a note") — no height, padding or fill, muted ink that turns to foreground
         * under the pointer, and a 44px hit area on touch. `link` stays for underlined prose links.
         */
        inline:
          "text-muted-foreground hover:text-foreground aria-expanded:text-foreground [&_svg:not([class*='text-']):not([data-icon-tone])]:text-current",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2 pointer-coarse:after:-inset-1.75",
        xs: "h-6 gap-1 rounded-segment px-2 text-xs has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [&_svg:not([class*='size-'])]:size-3 pointer-coarse:after:-inset-2.75",
        sm: "h-7 gap-1 px-2.5 text-xs has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 [&_svg:not([class*='size-'])]:size-3.5 pointer-coarse:after:-inset-2.25",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2 pointer-coarse:after:-inset-1.25",
        icon: "size-8 rounded-icon pointer-coarse:after:-inset-1.75",
        "icon-xs":
          "size-6 rounded-segment [&_svg:not([class*='size-'])]:size-3 pointer-coarse:after:-inset-2.75",
        "icon-sm": "size-7 rounded-icon pointer-coarse:after:-inset-2.25",
        "icon-lg": "size-9 rounded-icon pointer-coarse:after:-inset-1.25",
      },
      /**
       * BRD-12 (corner shapes round 2): `rect` takes the corner of its context — `control` in the
       * page, a capsule inside a `capsule-scope` (the top bar, floating bars). `pill` makes one
       * button a capsule where its row is pills (a chip row's add button); it is never a way to
       * pick a look button by button.
       */
      shape: {
        rect: "",
        pill: "rounded-capsule",
      },
      /**
       * `shrink` gives a little under a press. `none` stays still: a button that fills its window
       * or is also a drag handle.
       */
      press: {
        shrink: "active:not-aria-[haspopup]:not-data-disabled:scale-97",
        none: "",
      },
    },
    compoundVariants: [
      {
        // Last, so it wins over every size's height, padding and hit-area inset.
        variant: "inline",
        class:
          "h-auto gap-1 rounded-inline p-0 has-data-[icon=inline-end]:pe-0 has-data-[icon=inline-start]:ps-0 pointer-coarse:after:-inset-3 active:not-aria-[haspopup]:not-data-disabled:scale-100",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
      shape: "rect",
      press: "shrink",
    },
  },
);

/**
 * The button's classes, merged (API-25): a recipe worn by an element that is not a `Button` — a
 * `Link`, an `<a>` — gets what `Button` gets. Unmerged, the base's `border-transparent` and a
 * variant's own border colour (`outline`'s `border-border`) both reach the element and the
 * stylesheet's order decides, so an outline link drew no border.
 */
const buttonVariants: typeof buttonRecipe = (props) => cn(buttonRecipe(props));

function Button({
  className,
  variant = "default",
  size = "default",
  shape = "rect",
  press = "shrink",
  loading = false,
  disabled,
  focusableWhenDisabled,
  children,
  "aria-busy": ariaBusy,
  ...props
}: ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    /**
     * Shows a spinner over the label, blocks activation and sets `aria-busy`. The label keeps its
     * box at `opacity: 0`, so the button's width does not move and its accessible name survives
     * (API-5, A11Y-12).
     */
    loading?: boolean;
  }) {
  return (
    <ButtonPrimitive
      data-slot="button"
      data-variant={variant}
      data-shape={shape === "pill" ? "pill" : undefined}
      data-loading={loading ? "" : undefined}
      aria-busy={loading ? true : ariaBusy}
      disabled={disabled || loading}
      focusableWhenDisabled={focusableWhenDisabled ?? true}
      className={buttonVariants({ variant, size, shape, press, className })}
      {...props}
    >
      {/* The file stays server-safe, so `buttonVariants` can be called from a server component;
          only the delayed spinner (T4, DS-2.15) is a client part, mounted while loading. */}
      {loading ? <ButtonPending>{children}</ButtonPending> : children}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants };
