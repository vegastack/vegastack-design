---
name: performance
description: Client-side snappiness for VegaStack UI — the budgets (LCP ≤ 1.8s, INP ≤ 150ms, CLS ≤ 0.02, route transition ≤ 200ms perceived), skeletons within 100ms with no layout shift, optimistic updates with Undo, virtualised long lists, image and media sizing, prefetch on intent, and animations that never block input. Use when building or reviewing a component, list, page shell, image, media, mutation or loading state; when something feels slow, janky, jumpy or laggy; when a capture pass records Web Vitals; or when asked "make this snappy". Not for server and API latency (p95, payload shaping, queries, indexes, RSC streaming, caching: the web app's Phase B Snappy track) or for choosing motion tokens (motion).
---

# Performance (client side)

**Perceived speed is a design property.** A page that misses a budget is a defect like any
visual one. This skill covers what the design system and the browser control. Server and API
work (p95 ≤ 250ms reads / ≤ 400ms writes, view-shaped payloads, batched queries and indexes, RSC
streaming, `use cache` and partial prerendering, realtime deltas) lives in the **web app's Phase B
Snappy track** and its skill; point findings there instead of fixing them here, and still give the
client half: skeletons in the real shape, late sections crossfading into reserved space, prefetch on
intent.

## Budgets (per page type, measured on the shared dev deployment with its seed data)

| Metric           | Budget            | What breaks it on the client                                                                              |
| ---------------- | ----------------- | --------------------------------------------------------------------------------------------------------- |
| LCP              | ≤ 1.8s            | an unsized hero image, a font swap on the title, a spinner before content                                 |
| INP              | ≤ 150ms           | a mutation awaited before the UI changes, a re-render of a long list, layout-animating motion             |
| CLS              | ≤ 0.02            | skeletons of the wrong shape, unsized media, late banners pushing content, fonts without fallback metrics |
| Route transition | ≤ 200ms perceived | no prefetch, a blank page while loading, a full-page spinner                                              |

## The six rules

1. **Skeleton within 100ms, in the real shape.** Loading states render the final layout's boxes
   (`Skeleton`, each part's exported skeleton, `LoadMore`'s skeleton rows) at the final sizes, so content replaces
   them with **zero shift**, crossfading with `motion-stagger`. Never a centred spinner for a page or
   list; never a skeleton that is taller or shorter than what replaces it.
2. **Optimistic with Undo.** A mutation changes the UI immediately; the request follows. Success has
   no extra motion; failure rolls back with `motion-shake` and an error toast ("Couldn't {verb}
   {object}" + Try again). Destructive actions show a success toast with **Undo** instead of a
   blocking "Are you sure?" wherever the action is reversible. Where a pending state must show, the
   spinner waits ~300 ms and then stays at least 500 ms (`useDelayedPending`), so fast actions never
   flash it.
3. **Virtualise long lists.** Lists that can exceed ~100 rows render only what is visible
   (`@tanstack/react-virtual` in the web app; DS `DataList` does not virtualise on its own) with a
   fixed or measured row height, plus keyset paging (`LoadMore`, `CursorPager`) — never render
   thousands of rows or fetch everything up front.
4. **Size every image and medium.** `width`/`height` or `aspect-ratio` on every image, video, avatar,
   thumbnail and embed (`Image`, `Thumbnail`, `MediaCard`, `MessageMedia` reserve their box);
   below-the-fold media lazy-loads; the LCP image loads eagerly with priority. Fonts use the preset's
   fallback metrics so the swap does not move text.
5. **Prefetch on intent.** Links prefetch when they become visible or on hover/focus (Next `Link`
   default); menus and drawers that open often preload their content on pointer-enter; a row hover
   can warm its record. Never prefetch a whole list's details eagerly.
6. **Animations never block input.** Transform and opacity only (compositor); no JS animation loops
   on the main thread during input; a transition never delays a click handler or focus; route
   transitions are interruptible. See `motion`.

## Also

- Keep interaction handlers cheap: defer non-urgent work (`startTransition`, `useDeferredValue` for
  filtering a big list as you type), memoise row components in long lists.
- No layout thrash: read layout once, then write; avoid measuring in render.
- Reserve space for content that arrives late (banners, toasts are overlays, never pushing content).
- Bundle: heavy editors, charts and viewers load on demand (dynamic import) behind a sized skeleton.

## How to measure

Record Web Vitals for every page the capture pass shoots (`vegastack-screen-review`): Playwright with the
`web-vitals` library or a `PerformanceObserver` for `largest-contentful-paint` and `layout-shift`,
INP from an interaction script (open a menu, tick a row, type in search). Report each metric
against its budget per page; a miss is a defect row with what · page · probable cause.

Detail and worked fixes: [references/patterns.md](references/patterns.md).
Evals: [evals/evals.json](evals/evals.json).
