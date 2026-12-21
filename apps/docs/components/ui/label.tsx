// @vegastack label@0.183.0 sha256-YWEuYbHOv/8pvGiN9Ihc7mXHrQtIGcEE+SmRoIaB0sw=

import * as React from "react";
import { cn } from "@vegastack/design";

function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      // A11Y-16: the id Base UI gives a label with none; `useServerLabel` points a control at it.
      // The same rule as `labelIdFor`: a space would split the reference in two.
      id={
        props.htmlFor
          ? `${props.htmlFor.replace(/\s+/g, "-")}-label`
          : undefined
      }
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export { Label };
