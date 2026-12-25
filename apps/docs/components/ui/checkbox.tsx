// @vegastack checkbox@0.205.10 sha256-41RVGZQNdZFoMMyDgXlLmBbGExTNdwKYBMuYvGXchIc=

"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { cn } from "@vegastack/design";
import { CheckIcon, MinusIcon } from "lucide-react";

import { useServerLabel } from "@/lib/server-label";

function Checkbox({
  className,
  shape = "square",
  ...props
}: CheckboxPrimitive.Root.Props & {
  /** `circle` marks something done (a task, a to-do); `square` selects and fills in forms. */
  shape?: "square" | "circle";
}) {
  return (
    <CheckboxPrimitive.Root
      // A11Y-16: named on the server too, before Base UI reads the label.
      {...useServerLabel(props)}
      data-slot="checkbox"
      data-shape={shape}
      className={cn(
        "peer relative flex size-4 shrink-0 items-center justify-center rounded-mark border border-control-boundary transition-colors duration-instant ease-standard group-has-disabled/field:opacity-50 after:absolute after:-inset-x-3 after:-inset-y-2 pointer-coarse:after:-inset-3.5 data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-invalid:border-destructive aria-invalid:aria-checked:border-primary dark:bg-input/30 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground dark:data-checked:bg-primary",
        shape === "circle" && "rounded-full",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-[opacity,scale] duration-quick ease-enter data-starting-style:scale-90 data-starting-style:opacity-0 data-ending-style:scale-90 data-ending-style:opacity-0 data-ending-style:duration-quick-exit data-ending-style:ease-exit [&>svg]:size-3.5"
        render={(props, state) => (
          <span {...props}>
            {state.indeterminate ? <MinusIcon /> : <CheckIcon />}
          </span>
        )}
      />
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
