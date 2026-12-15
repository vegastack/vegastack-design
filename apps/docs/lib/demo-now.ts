import * as React from "react";

/**
 * A fixed instant the server render and the hydration render both read, so a demo that derives
 * its timestamps from "now" emits the same `<time dateTime>` on both sides. Reading `Date.now()`
 * while rendering gave the server and the browser instants a few hundred milliseconds apart, and
 * React reported the attribute mismatch on every RelativeTime it fed.
 */
export const DEMO_ANCHOR = Date.UTC(2026, 11, 15, 9, 0, 0);

const noSubscription = () => () => {};
// Read once per page load, so every demo on the page agrees on one instant.
let clientNow: number | undefined;
const readClientNow = () => (clientNow ??= Date.now());
const readServerNow = () => DEMO_ANCHOR;

/**
 * `DEMO_ANCHOR` on the server and during hydration, the page-load instant right after it — a
 * demo reads "5 minutes ago" against the real clock without a hydration mismatch.
 */
export function useDemoNow(): number {
  return React.useSyncExternalStore(
    noSubscription,
    readClientNow,
    readServerNow,
  );
}
