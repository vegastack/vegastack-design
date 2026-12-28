// @vegastack toggle-group@0.215.0 sha256-FbST1Viw1LleLzAe6vTtPkHpmnlU3EcwS915GV0KPao=

"use client";

import * as React from "react";
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { type VariantProps } from "class-variance-authority";
import { cn, mergeRefs } from "@vegastack/design";

import { toggleVariants } from "@/components/ui/toggle";

const ToggleGroupContext = React.createContext<
  VariantProps<typeof toggleVariants> & {
    spacing?: number;
    orientation?: "horizontal" | "vertical";
    layout?: "inline" | "stacked";
  }
>({
  size: "default",
  variant: "default",
  spacing: 2,
  orientation: "horizontal",
  layout: "inline",
});

/**
 * Mark the first and last item of every visual row of a wrapped, joined (`spacing={0}`) group, so
 * each row gets its own rounded ends and its own leading border — a row start is not `:first-child`
 * once the items wrap, and CSS has no selector for it. Re-marked whenever the group resizes or
 * its items change.
 */
function useWrappedRowEnds(group: HTMLElement | null, active: boolean) {
  React.useLayoutEffect(() => {
    if (!group || !active) return;
    const items = () => [
      ...group.querySelectorAll<HTMLElement>('[data-slot="toggle-group-item"]'),
    ];
    const mark = () => {
      const list = items();
      const rects = list.map((item) => item.getBoundingClientRect());
      list.forEach((item, index) => {
        const previous = rects[index - 1];
        const next = rects[index + 1];
        const rect = rects[index]!;
        item.toggleAttribute(
          "data-row-start",
          !previous || rect.top >= previous.bottom - 0.5,
        );
        item.toggleAttribute(
          "data-row-end",
          !next || next.top >= rect.bottom - 0.5,
        );
      });
    };
    mark();
    const resize = new ResizeObserver(mark);
    resize.observe(group);
    const mutation = new MutationObserver(mark);
    mutation.observe(group, { childList: true, subtree: true });
    return () => {
      resize.disconnect();
      mutation.disconnect();
      for (const item of items()) {
        item.removeAttribute("data-row-start");
        item.removeAttribute("data-row-end");
      }
    };
  }, [group, active]);
}

function ToggleGroup({
  className,
  variant,
  size,
  spacing = 2,
  orientation = "horizontal",
  deselectable = true,
  wrap = false,
  shape = "rect",
  layout = "inline",
  multiple,
  onValueChange,
  ref,
  children,
  ...props
}: ToggleGroupPrimitive.Props &
  VariantProps<typeof toggleVariants> & {
    spacing?: number;
    orientation?: "horizontal" | "vertical";
    deselectable?: boolean;
    wrap?: boolean;
    /**
     * BRD-12 (corner shapes round 2): `rect` is a segmented control or a toolbar's toggles
     * (`control`); `pill` is a row of quick filters that read as chips (Home's All · Overdue ·
     * Today) — every item, and a joined group's ends, become capsules.
     * @default 'rect'
     */
    shape?: "rect" | "pill";
    /**
     * `inline` puts an item's icon before its label; `stacked` puts the icon over the label, for a
     * few choices worth a picture (Screen · Window · Area).
     * @default 'inline'
     */
    layout?: "inline" | "stacked";
  }) {
  const [group, setGroup] = React.useState<HTMLDivElement | null>(null);
  const mergedRef = React.useMemo(() => mergeRefs(setGroup, ref), [ref]);
  useWrappedRowEnds(
    group,
    wrap && spacing === 0 && orientation === "horizontal",
  );
  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      data-orientation={orientation}
      orientation={orientation}
      data-wrap={wrap ? "" : undefined}
      data-shape={shape === "pill" ? "pill" : undefined}
      data-layout={layout}
      style={{ "--gap": spacing } as React.CSSProperties}
      className={cn(
        "group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] rounded-control data-vertical:rounded-card data-vertical:flex-col data-vertical:items-stretch",
        "data-wrap:flex-wrap data-wrap:data-[spacing=0]:gap-y-2",
        // `segmented`: the group is the quiet track the chosen segment is raised on.
        "data-[variant=segmented]:bg-muted data-[variant=segmented]:p-0.5",
        shape === "pill" && "capsule-scope",
        className,
      )}
      ref={mergedRef}
      multiple={multiple}
      onValueChange={(value, eventDetails) => {
        // A single-mode view switch always has a view: pressing the pressed item would empty the
        // group, so that one change is cancelled before Base UI commits it.
        if (!deselectable && !multiple && value.length === 0) {
          eventDetails.cancel();
          return;
        }
        onValueChange?.(value, eventDetails);
      }}
      {...props}
    >
      <ToggleGroupContext.Provider
        value={{ variant, size, spacing, orientation, layout }}
      >
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive>
  );
}

function ToggleGroupItem({
  className,
  children,
  variant = "default",
  size = "default",
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  const context = React.useContext(ToggleGroupContext);

  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      data-variant={context.variant || variant}
      data-size={context.size || size}
      data-spacing={context.spacing}
      className={cn(
        "shrink-0 group-data-[spacing=0]/toggle-group:rounded-none group-data-[spacing=0]/toggle-group:px-2 focus:z-10 focus-visible:z-10 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-end]:pe-1.5 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-start]:ps-1.5 group-data-horizontal/toggle-group:data-[spacing=0]:first:rounded-s-control group-data-vertical/toggle-group:data-[spacing=0]:first:rounded-t-item group-data-horizontal/toggle-group:data-[spacing=0]:last:rounded-e-control group-data-vertical/toggle-group:data-[spacing=0]:last:rounded-b-item group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:-ms-px group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:-mt-px group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:first:ms-0 group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:first:mt-0 group-data-[spacing=0]/toggle-group:aria-pressed:z-10",
        "group-data-wrap/toggle-group:data-[spacing=0]:data-row-start:rounded-s-control group-data-wrap/toggle-group:data-[spacing=0]:data-row-end:rounded-e-control group-data-wrap/toggle-group:data-[spacing=0]:data-[variant=outline]:data-row-start:ms-0",
        toggleVariants({
          variant: context.variant || variant,
          size: context.size || size,
        }),
        // Over the label: the icon a step larger, the words a step smaller, a target 56px tall
        // (48px at `sm`).
        context.layout === "stacked" &&
          (context.size === "sm"
            ? "h-auto min-h-12 flex-col gap-1 px-3 py-1.5 text-xs"
            : "h-auto min-h-14 flex-col gap-1 px-3 py-2 text-xs [&_svg:not([class*='size-'])]:size-5"),
        className,
      )}
      {...props}
    >
      {children}
    </TogglePrimitive>
  );
}

export { ToggleGroup, ToggleGroupItem };
