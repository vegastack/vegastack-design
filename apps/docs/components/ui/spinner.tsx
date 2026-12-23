// @vegastack spinner@0.192.0 sha256-Fpawkuf4KJiZWFHd/Aj/Q5jrfV+FKRkYPz0BAOWYU88=

import { cn } from "@vegastack/design";
import { LoaderIcon } from "lucide-react";

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <LoaderIcon
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  );
}

export { Spinner };
