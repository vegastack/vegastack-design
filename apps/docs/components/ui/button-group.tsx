// @vegastack button-group@0.212.0 sha256-9wrjeSaBb9DtP6p07caoQyPes/Hk2WCnsmowy4rsDyU=

"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@vegastack/design";

import { Separator } from "@/components/ui/separator";

const buttonGroupVariants = cva(
  // A button's edge is see-through: beside a separator it would show the page as a second line.
  "flex w-fit items-stretch data-[orientation=vertical]:[&>[data-slot]:has(+[data-slot=button-group-separator])]:border-b-0 not-data-[orientation=vertical]:[&>[data-slot]:has(+[data-slot=button-group-separator])]:border-e-0 *:focus-visible:relative *:focus-visible:z-10 has-[>[data-slot=button-group]]:gap-2 has-[select[aria-hidden=true]:last-child]:[&>[data-slot=select-trigger]:last-of-type]:rounded-e-control [&>[data-slot=select-trigger]:not([class*='w-'])]:w-fit [&>input]:flex-1",
  {
    variants: {
      orientation: {
        horizontal:
          "*:data-slot:rounded-e-none [&>[data-slot]:not(:has(~[data-slot]))]:rounded-e-control! [&>[data-slot]~[data-slot]]:rounded-s-none [&>[data-slot]~[data-slot]]:border-s-0",
        vertical:
          "flex-col *:data-slot:rounded-t-item *:data-slot:rounded-b-none [&>[data-slot]:not(:has(~[data-slot]))]:rounded-b-item! [&>[data-slot]~[data-slot]]:rounded-t-none [&>[data-slot]~[data-slot]]:border-t-0",
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  },
);

function ButtonGroup({
  className,
  orientation,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof buttonGroupVariants>) {
  return (
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  );
}

function ButtonGroupText({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "flex items-center gap-2 rounded-control border bg-muted px-2.5 text-sm font-medium [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
          className,
        ),
      },
      props,
    ),
    render,
    state: {
      slot: "button-group-text",
    },
  });
}

/**
 * `ButtonGroupSeparator` — the line between two buttons of one group. `on="primary"` between solid
 * (`variant="default"`) buttons, so the two read as one button with a fine line in it.
 *
 * @example
 * <ButtonGroup aria-label="New page">
 *   <Button>New page</Button>
 *   <ButtonGroupSeparator on="primary" />
 *   <Button size="icon" aria-label="More to make"><ChevronDown /></Button>
 * </ButtonGroup>
 */
function ButtonGroupSeparator({
  className,
  orientation = "vertical",
  on = "surface",
  ...props
}: React.ComponentProps<typeof Separator> & {
  /**
   * What it is drawn on: the buttons' own ground.
   * @default "surface"
   */
  on?: "surface" | "primary";
}) {
  return (
    <Separator
      data-slot="button-group-separator"
      orientation={orientation}
      className={cn(
        "relative self-stretch",
        on === "primary"
          ? "bg-[color-mix(in_oklab,var(--primary-foreground)_25%,var(--primary))]"
          : "bg-input",
        "data-horizontal:mx-px data-horizontal:w-auto data-vertical:my-px data-vertical:h-auto",
        className,
      )}
      {...props}
    />
  );
}

export {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
};
