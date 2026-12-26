// @vegastack use-media-query@0.183.0 sha256-lzh02ACgOLtPsjvZha2z9VQwwLHer6M5S4wVSY+DzvM=

"use client";

import * as React from "react";

/* ---
`use-media-query.ts` is the system's ONE `matchMedia` subscription. Before it, four files
each hand-rolled the same `useState(false)` + `useEffect` + `addEventListener('change')`
shape (`animated-number` and `message-scroller` each defined a private
`usePrefersReducedMotion`; `use-mobile` and `use-platform` were two more copies), and every
one of them shared the same defect: the first render is hard-coded `false`, so a phone gets
the DESKTOP branch of every JS-driven layout until an effect runs, and a user who asked for
reduced motion gets one frame of full motion.

MECHANISM — `useSyncExternalStore`, not `useState` + `useEffect`:
- `getServerSnapshot` runs on the server AND on the client's hydration render, so a caller
  can DECLARE what the server should assume (`serverFallback`) instead of being forced to
  `false`. React re-reads `getSnapshot` immediately after hydration and re-renders if the
  real media query disagrees — that is the sanctioned way to express "this value is
  unknowable on the server", and it is why it does not warn about a hydration mismatch the
  way rendering the real value in the first client pass would.
- The snapshot is a `boolean` — a primitive — so React's "the result of getSnapshot must be
  immutable" caveat is satisfied by construction; there is no cached-object trap here.
- Subscribing through the store (rather than an effect) also means a media change that
  lands BETWEEN render and commit is not missed: React re-reads the snapshot at commit.

Ref: https://react.dev/reference/react/useSyncExternalStore (React 19.2.8, installed).
--- */

/** Options for {@link useMediaQuery}. */
export interface UseMediaQueryOptions {
  /**
   * What the query reports on the server render and on the client's hydration
   * render, before the real `matchMedia` result is read.
   *
   * This is a DESIGN decision, not a technical default: pick the value that
   * makes the server-rendered markup correct for the majority of the traffic
   * that will see it. A layout hook on a mobile-first marketing page should
   * pass `true` for its `max-width` query so a phone never renders the desktop
   * branch first; an app behind a desktop-only login should leave it `false`.
   *
   * @default false
   */
  serverFallback?: boolean;
}

/*
 * One native `change` listener per query string, however many components read it. A component
 * that mounts by the hundred (a truncating grid cell reads `(hover: none)`) used to add its own
 * listener on every mount; now it joins a set.
 */
interface MediaQueryStore {
  /** The `matchMedia` that made `list`; a replaced one (a test's mock) gets a fresh store. */
  source: typeof window.matchMedia;
  list: MediaQueryList;
  listeners: Set<() => void>;
  onChange: () => void;
}
const stores = new Map<string, MediaQueryStore>();

function hasMatchMedia(): boolean {
  return (
    typeof window !== "undefined" && typeof window.matchMedia === "function"
  );
}

function storeFor(query: string): MediaQueryStore {
  let store = stores.get(query);
  if (!store || store.source !== window.matchMedia) {
    const list = window.matchMedia(query);
    const created: MediaQueryStore = {
      source: window.matchMedia,
      list,
      listeners: new Set(),
      onChange: () => created.listeners.forEach((listener) => listener()),
    };
    store = created;
    stores.set(query, store);
    list.addEventListener("change", store.onChange);
  }
  return store;
}

function subscribeTo(query: string, onStoreChange: () => void): () => void {
  if (!hasMatchMedia()) return () => {};
  const store = storeFor(query);
  store.listeners.add(onStoreChange);
  return () => {
    store.listeners.delete(onStoreChange);
    // The last reader leaves: drop the list and its listener, so nothing outlives its readers.
    if (store.listeners.size > 0) return;
    store.list.removeEventListener("change", store.onChange);
    if (stores.get(query) === store) stores.delete(query);
  };
}

/**
 * The layout tiers by name (`utilities.css` › LAYOUT TIERS): `phone` below 40rem, `tablet`
 * 40–64rem, `laptop` from 64rem up (wide screens included).
 */
export type MediaQueryTier = "phone" | "tablet" | "laptop";

/** Each tier's query; the values are the tier boundaries, spelled literally (see `utilities.css`). */
const TIER_QUERIES: Record<MediaQueryTier, string> = {
  phone: "(width < 40rem)",
  tablet: "(40rem <= width < 64rem)",
  laptop: "(width >= 64rem)",
};

function isTier(query: string): query is MediaQueryTier {
  return query === "phone" || query === "tablet" || query === "laptop";
}

function readQuery(query: string): boolean {
  // Always the live answer: a cached one can lag the viewport (or a replaced `matchMedia`) until
  // a change event lands. Only the subscription is shared.
  return window.matchMedia(query).matches;
}

/**
 * `useMediaQuery` — subscribe to a CSS media query and re-render when it flips.
 *
 * SSR-safe by construction: the server render and the client's hydration render both report
 * `serverFallback`; React re-reads the live query immediately after hydration and re-renders
 * if it disagrees. Environments without `matchMedia` (a JSDOM harness, a non-browser runtime)
 * also report `serverFallback` and never subscribe, so the hook degrades instead of throwing.
 *
 * Prefer a CSS media query or a container query when the branch is purely visual — this hook
 * exists for the cases where JavaScript genuinely has to take a different code path (mount a
 * `Sheet` instead of a rail, skip a `requestAnimationFrame` loop entirely).
 *
 * @param query - A layout tier (`"phone"`, `"tablet"`, `"laptop"`), or any media query string
 *   exactly as CSS would spell it (`'(pointer: coarse)'`). The tiers replace `useIsMobile`.
 *
 * @example
 * // Mount a sheet instead of a popover on a phone, correct on the server too.
 * const phone = useMediaQuery("phone", { serverFallback: true });
 *
 * @example
 * // Branch on pointer type
 * const isCoarse = useMediaQuery('(pointer: coarse)');
 */
export function useMediaQuery(
  tierOrQuery: MediaQueryTier | (string & {}),
  { serverFallback = false }: UseMediaQueryOptions = {},
): boolean {
  const query = isTier(tierOrQuery) ? TIER_QUERIES[tierOrQuery] : tierOrQuery;
  const subscribe = React.useCallback(
    (onStoreChange: () => void) => subscribeTo(query, onStoreChange),
    [query],
  );

  const getSnapshot = React.useCallback(
    () => (hasMatchMedia() ? readQuery(query) : serverFallback),
    [query, serverFallback],
  );

  const getServerSnapshot = React.useCallback(
    () => serverFallback,
    [serverFallback],
  );

  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * `usePrefersReducedMotion` — whether the user asked the OS to reduce motion.
 *
 * The system-wide reader for `(prefers-reduced-motion: reduce)`, replacing the private
 * copies that used to live in `animated-number.tsx` and `message-scroller.tsx`.
 *
 * `serverFallback` is `false` here on purpose and is NOT configurable: the CSS reset in
 * `packages/design-tokens/src/base.css` already collapses every `motion-*` utility under the
 * media query, so the server-rendered frame is visually correct either way. This hook exists
 * only for motion that CSS cannot express — a `requestAnimationFrame` loop or a JS tween —
 * where the honest server answer is "assume motion, correct on hydration".
 *
 * @example
 * const prefersReducedMotion = usePrefersReducedMotion();
 * if (prefersReducedMotion) { drawStaticFrame(); return; }
 */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

/** A motion token's time in milliseconds; a minified stylesheet may write 220ms as .22s. */
export function tokenMs(style: CSSStyleDeclaration, name: string): number {
  const time = style.getPropertyValue(name).trim();
  return (parseFloat(time) || 0) * (/\ds$/.test(time) ? 1000 : 1);
}

/**
 * MOT-16: a WAAPI animation's timing read from the motion tokens on `node` (`--duration-*` and
 * `--motion-ease-*`), so a scripted slide moves on the same cadence as the CSS ones and reads
 * 0ms wherever base.css zeroes the durations.
 */
export function motionToken(
  node: HTMLElement,
  duration: string,
  easing: string,
): KeyframeAnimationOptions {
  const style = getComputedStyle(node);
  return {
    duration: tokenMs(style, duration),
    easing: style.getPropertyValue(easing).trim() || "ease",
  };
}
