// @vegastack use-delayed-pending@0.183.0 sha256-nLhyZk7qWG0qmuDeXE575E74HZni8hvb+KZzckwRHLo=

"use client";

import * as React from "react";

/* ---
`use-delayed-pending.ts` — pending without the flash (T4). A spinner that appears for 80 ms and
vanishes reads as a glitch, so a pending state shows only once it has lasted `delayMs` (300 ms by
default) and, once shown, stays at least `minMs` (500 ms) so it never blinks. Fast work shows
nothing; slow work shows a steady indicator.
--- */

/** Options for {@link useDelayedPending}. */
export interface DelayedPendingOptions {
  /** How long `pending` must hold before the indicator shows. @default 300 */
  delayMs?: number;
  /** Once shown, the indicator stays at least this long. @default 500 */
  minMs?: number;
}

/**
 * Whether to show a pending indicator for `pending`: false until it has held for `delayMs`, then
 * true for at least `minMs`, then false once `pending` is.
 *
 * @example
 * const showSpinner = useDelayedPending(isSaving);
 * return <Button disabled={isSaving}>{showSpinner ? <Spinner /> : "Save"}</Button>;
 */
export function useDelayedPending(
  pending: boolean,
  { delayMs = 300, minMs = 500 }: DelayedPendingOptions = {},
): boolean {
  const [shown, setShown] = React.useState(false);
  const shownAt = React.useRef(0);

  React.useEffect(() => {
    if (pending && !shown) {
      const timer = setTimeout(() => {
        shownAt.current = Date.now();
        setShown(true);
      }, delayMs);
      return () => clearTimeout(timer);
    }
    if (!pending && shown) {
      const left = minMs - (Date.now() - shownAt.current);
      if (left <= 0) {
        setShown(false);
        return undefined;
      }
      const timer = setTimeout(() => setShown(false), left);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [pending, shown, delayMs, minMs]);

  return shown;
}
