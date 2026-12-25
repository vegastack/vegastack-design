// @vegastack collapsible@0.205.10 sha256-wRUxPiH3JACcdpzdveSpQiOsvdHmftCl9EuGc0F7kIc=

"use client";

import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";
import { ChevronRightIcon } from "lucide-react";
import { cn } from "@vegastack/design";
import { disclosureTriggerClasses } from "@/lib/disclosure-trigger";

function Collapsible({ ...props }: CollapsiblePrimitive.Root.Props) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />;
}

/**
 * API-69 (DS-2.31): `variant="disclosure"` is the quiet section toggle — muted ink that turns to
 * foreground under the pointer, the row's state layer, a leading chevron that turns as the panel
 * opens, and no popup-open fill while expanded (`lib/disclosure-trigger`). The 8px inset lines its
 * label up with the text above it. `default` is upstream's bare trigger.
 */
const DISCLOSURE =
  "group/disclosure state-layer -ms-2 inline-flex min-h-7 w-fit max-w-[calc(100%+--spacing(2))] min-w-0 items-center gap-2 rounded-item px-2 text-start text-sm text-muted-foreground transition-colors duration-instant ease-standard outline-none hover:text-foreground aria-expanded:text-foreground [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

/**
 * API-69: `variant="row"` is the same toggle across the whole line, for one under a form's or a
 * panel's own rows: the label at the start, the chevron at the end. The row reaches 8px past its
 * container on both sides, so the label and the chevron keep its edges.
 */
const ROW =
  "group/disclosure state-layer -mx-2 flex min-h-8 w-[calc(100%+--spacing(4))] min-w-0 items-center justify-between gap-2 rounded-item px-2 py-1 text-start text-sm text-muted-foreground transition-colors duration-instant ease-standard outline-none hover:text-foreground [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

function CollapsibleTrigger({
  variant = "default",
  className,
  children,
  ...props
}: CollapsiblePrimitive.Trigger.Props & {
  /**
   * `disclosure`: the quiet section toggle with its own chevron. `row`: that toggle across the
   * whole line, its chevron at the end.
   * @default "default"
   */
  variant?: "default" | "disclosure" | "row";
}) {
  if (variant === "default")
    return (
      <CollapsiblePrimitive.Trigger
        data-slot="collapsible-trigger"
        className={className}
        {...props}
      >
        {children}
      </CollapsiblePrimitive.Trigger>
    );
  const row = variant === "row";
  const chevron = (
    <ChevronRightIcon
      aria-hidden
      data-slot="collapsible-chevron"
      className="transition-transform duration-state ease-standard group-data-panel-open/disclosure:rotate-90 rtl:-scale-x-100 rtl:group-data-panel-open/disclosure:rotate-90"
    />
  );
  return (
    <CollapsiblePrimitive.Trigger
      data-slot="collapsible-trigger"
      data-variant={variant}
      data-disclosure=""
      className={(state) =>
        cn(
          row ? ROW : DISCLOSURE,
          disclosureTriggerClasses,
          typeof className === "function" ? className(state) : className,
        )
      }
      {...props}
    >
      {row ? null : chevron}
      {children}
      {row ? chevron : null}
    </CollapsiblePrimitive.Trigger>
  );
}

/** LAY-34 (DS-2.31): the body stacks in a column, 16px apart unless `gap` says otherwise. */
const BODY_GAP = {
  0: "gap-0",
  2: "gap-2",
  3: "gap-3",
  4: "gap-4",
  6: "gap-6",
} as const;

function CollapsibleContent({
  className,
  gap = 4,
  children,
  ...props
}: Omit<CollapsiblePrimitive.Panel.Props, "className"> & {
  className?: string;
  /** The space between the children, in spacing steps. @default 4 */
  gap?: keyof typeof BODY_GAP;
}) {
  return (
    <CollapsiblePrimitive.Panel
      data-slot="collapsible-content"
      className="h-(--collapsible-panel-height) w-full min-w-0 overflow-hidden transition-[height,opacity] duration-state ease-enter data-ending-style:h-0 data-ending-style:opacity-0 data-ending-style:duration-state-exit data-ending-style:ease-exit data-starting-style:h-0 data-starting-style:opacity-0"
      {...props}
    >
      <div
        data-slot="collapsible-content-body"
        className={cn("flex flex-col", BODY_GAP[gap] ?? BODY_GAP[4], className)}
      >
        {children}
      </div>
    </CollapsiblePrimitive.Panel>
  );
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
