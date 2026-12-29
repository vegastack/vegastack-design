// @vegastack radio-group@0.221.0 sha256-QOWxwgKwSe6bvo6RzP+xJUTQO/QfqjlozZBnbIn8zuQ=

"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import * as React from "react";
import { cn } from "@vegastack/design";
import { useFieldScope } from "@/components/ui/field";
import { useServerLabel } from "@/lib/server-label";

// API-26: the Field a `RadioGroup` sits in names the GROUP. Base UI also hands that Field's label
// to every radio item, so each item would answer to the group's name; an item keeps its own name
// unless it sits in a `Field` of its own (the per-item choice-card pattern), whose label is its.
const RadioGroupFieldScope = React.createContext<object | false>(false);

function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
  const field = useFieldScope();
  return (
    <RadioGroupFieldScope.Provider value={field}>
      <RadioGroupPrimitive
        data-slot="radio-group"
        className={cn("grid w-full gap-3", className)}
        {...props}
      />
    </RadioGroupFieldScope.Provider>
  );
}

function RadioGroupItem({ className, ...props }: RadioPrimitive.Root.Props) {
  const groupField = React.useContext(RadioGroupFieldScope);
  const itemField = useFieldScope();
  // Same Field as the group: that Field's label is the group's, not this item's.
  const sharedField = groupField !== false && groupField === itemField;
  const serverLabel = useServerLabel(props);
  return (
    <RadioPrimitive.Root
      // A11Y-16: named on the server too, before Base UI reads the label.
      {...serverLabel}
      // Base UI resolves the item's `aria-labelledby` from the Field label after the props it is
      // given, so the shared-Field case drops it at render time instead.
      {...(sharedField
        ? {
            render: (itemProps: React.ComponentProps<"span">) => (
              <span {...itemProps} aria-labelledby={undefined} />
            ),
          }
        : {})}
      data-slot="radio-group-item"
      className={cn(
        "group/radio-group-item peer relative flex aspect-square size-4 shrink-0 mt-[var(--field-radio-nudge,0px)] rounded-full border border-control-boundary after:absolute after:-inset-x-3 after:-inset-y-2 pointer-coarse:after:-inset-3.5 data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-invalid:border-destructive aria-invalid:aria-checked:border-primary dark:bg-input/30 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground dark:data-checked:bg-primary",
        className,
      )}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="flex size-4 items-center justify-center"
      >
        <span className="absolute top-1/2 start-1/2 size-2 -translate-x-1/2 rtl:translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-foreground" />
      </RadioPrimitive.Indicator>
    </RadioPrimitive.Root>
  );
}

export { RadioGroup, RadioGroupItem };
