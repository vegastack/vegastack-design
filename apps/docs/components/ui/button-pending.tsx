// @vegastack button@0.205.10 sha256-6cfXZKC3IsSjL6UCyNprH+pQlVepAtV3QOIYbSFkC0w=

"use client";

import * as React from "react";

import { Spinner } from "@/components/ui/spinner";
import { useDelayedPending } from "@/components/ui/use-delayed-pending";

/**
 * `ButtonPending` — a loading `Button`'s label (T4, DS-2.15): the label keeps its box at
 * `opacity: 0` once the spinner shows, so the width does not move and the accessible name
 * survives (API-5, A11Y-12). The spinner shows only after 300 ms and then stays at least 500 ms,
 * so a quick save never flashes one. The press is already blocked by `Button` itself.
 *
 * Internal to `button`: it is the one stateful piece, kept out of `button.tsx` so that file (and
 * `buttonVariants`) stays callable from a server component.
 */
export function ButtonPending({ children }: { children?: React.ReactNode }) {
  const showSpinner = useDelayedPending(true);
  if (!showSpinner) return <>{children}</>;
  return (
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
  );
}
