# Responsive and accessibility checklists

## Responsive

- **`min-w-0`/`truncate` split** — a flex child that should truncate needs `min-w-0` on itself (flex
  items default to `min-width: auto`, blocking shrink below content size); `truncate`/`line-clamp-*`
  goes on an INNER span, never on the same element as `flex`/`inline-flex` (`flex` always wins the
  display conflict and silently defeats the ellipsis — `flex-truncate-conflict` enforces this).
  Pattern: `<div className="flex min-w-0 …"><span className="truncate">…</span></div>`.
- **Unbounded text** — compose `TruncatedText`/`IconText`/`TableCellText` (`truncated-text.tsx`)
  rather than hand-rolling overflow detection. It already handles hover-only expansion, keyboard
  access, and the no-hover-device tap-to-toggle case.
- **Container queries, not viewport breakpoints**, whenever responsive behavior should follow the
  component's actual container — a settings row in a narrow sidebar card should stack even on a wide
  viewport. Name your own container (`@container/my-component`) and write `@sm/my-component:flex-row`
  (see `settings-row.tsx`, `shell.tsx`, `field.tsx`). Reach for a `ResizeObserver` variant only
  if a container query genuinely cannot express it.
- **CSS first, `useIsMobile` last.** The ladder is: a container query (follows the component's own
  width) → a viewport breakpoint (follows the page) → `useMediaQuery`/`useIsMobile` from
  `use-media-query.ts`. Only the third one costs a `'use client'` boundary and a hydration pass, so
  it is reserved for branches CSS cannot express — mounting a different component tree (a modal
  `Sheet` instead of a rail), enabling pointer drag, skipping a `requestAnimationFrame` loop. If both
  branches render and only their layout differs, it is a CSS job.
- **A JS media branch must DECLARE its server answer.** `useMediaQuery(query, { serverFallback })`
  reports `serverFallback` on the server render and the client's hydration render, then reconciles.
  The default `false` is a decision, not a neutral value: on a mobile-first surface it renders the
  DESKTOP branch on a phone until hydration finishes. Pass `serverFallback: true` there. Never add a
  second `matchMedia` subscription — `use-media-query.ts` is the system's only one, and
  `usePrefersReducedMotion` is its named reduced-motion reader.
- **Hit areas** (A11Y-2, A11Y-24): on a coarse pointer every control reaches 44×44 with the
  `hit-slop` utility, an invisible `::after`; the visible size is free and a hit area never overlaps
  an interactive neighbour. Verify with a real `elementFromPoint` boundary probe — `getComputedStyle`
  alone can lie (see [testing.md](testing.md)).
- **Safe-area insets** — any surface pinned to a viewport edge adds `env(safe-area-inset-*)` alongside
  its own spacing: `calc(var(--spacing) * N + env(safe-area-inset-top))` (see `toast.tsx`,
  `sheet.tsx`). Zero cost where the env var is 0.
- **`dvh` not `vh`** for viewport-relative heights that must survive mobile browser chrome
  show/hide. `svh` is the deliberate exception for a shell that should collapse to the SMALLEST
  viewport.
- **Viewport clamps for popups** — menus/comboboxes/selects cap width at
  `max-w-[var(--available-width)]` (a Base UI runtime var) so they never overflow a narrow viewport.

## Accessibility

- **WCAG 2.2 AA**, preserving every existing 2.1 assertion; every meaningfully-different UI state is
  in the preview, where the Sonnet preview pass checks it.
- **`:focus-visible` is centralized** — `base.css` provides a global background tint (`accent` at
  50%, laid as an image over the fill), text entry included. A focus cue base.css cannot reach must
  be restated as that same background tint, never a border: the OTP active slot's
  `data-[active=true]:bg-accent/50`, the questionnaire choice card's `accent`/50 gradient, or Base
  UI's `data-[highlighted]`/`data-[selected]`/`data-[focused]` background styling. A bordered field
  group carries `data-field-group` so base.css tints the group; a caret-only editor declares
  `data-focus-cue="caret"`. `outline-none` on a
  genuinely non-focusable fixed viewport container (a dialog's outer positioner) is fine. There is
  no file-level exemption list any more — the shadcn reset deleted it along with the rule that
  read it — so a file that needs one is a stop-and-ask, not an entry to add.
- **Live regions — use `useAnnouncer`; do not hand-roll one.** Destructure `announce` and
  `Announcer` from `useAnnouncer()` (`registry/ui/use-announcer.ts`) and render ONE `Announcer`
  element per component, mounted for its whole life. The hook owns the three things a hand-rolled region gets wrong: it is mounted
  **empty from first paint** (a region inserted at the moment it gains text is often never
  announced), its child is **keyed by a monotonic sequence** so repeating an identical string still
  re-announces (a same-value `setState` is a React bail-out), and its state lives in the hook's own
  store so an announcement re-renders the region rather than the host. It replaced five identical
  `{text, seq}` copies in this registry — writing a sixth is the defect, not the fix. Announce the
  **destination**, never every intermediate frame; `role="alert"` stays a separate, per-component
  decision (polite `status` by default, `alert` only for destructive/warning content rendered after
  mount). A visible status slot is never also the live region — it would announce its own icon
  swaps. Base UI's `Combobox.Empty`/`Combobox.Status` are ALREADY live regions: they must stay
  mounted — toggle their CHILDREN, never wrap the component in a conditional, and keep them as
  SIBLINGS of the listbox (nesting `role="status"` inside `role="listbox"` trips
  `aria-required-children`). Since Batch 4 of the shadcn reset, `command` is upstream's **cmdk**
  build, and cmdk ships NO live region at all: the palette mounts one `useAnnouncer` region and
  announces the filtered result count (A11Y-3/A11Y-4, `packages/ui/upstream/patches/command.patch`).
  Upstream's `toast` needs no such hunk — Base UI's `Toast.Viewport` already IS one polite region,
  mounted for the life of the toaster. (`sonner` carried the same exemption until it was retired
  on 2026-09-22; Toast is now the only notification engine.)
- **Live regions are polite by default; assertive is opt-in and rare (D23).** A region already in the
  DOM at page load announces nothing, so `role="status"` is free on a static surface — while
  `role="alert"` is ASSERTIVE and interrupts the screen reader mid-sentence. So a visible status
  surface (Alert) is `role="status"` for every intent, and takes the assertive `alert` role only when
  the caller passes an explicit `live` prop AND the intent is `destructive`/`warning` — i.e. the
  message appeared after mount because of something the user did. **Page chrome present at load gets
  no live role at all**: announcing it competes with the page's own heading.
  Test the policy, not the markup: a static banner must resolve to `status`, a live destructive one
  to `alert`.
- **A role that requires a parent is licensed by a CONTEXT, never by a default.** `role="listitem"`
  needs a `list` ancestor, `option` a `listbox`, `gridcell` a `grid`. A part that applies such a role
  unconditionally is an axe `aria-required-parent` critical the moment anyone uses it standalone —
  and the workaround it forces on consumers (`role="none"`) is the tell. Have the container provide a
  React context and the child take the role only inside it; outside, render no role at all. `Item` /
  `ItemGroup` is the reference case (B7-01).
- **Keyboard** — every interactive affordance reachable and operable by keyboard alone. Base UI gives
  this for free for its own interaction model; anything hand-rolled (a custom roving-tabindex group,
  a hit-area expansion) declares its keyboard contract in `invariants` and carries its test.
- **Auto-motion never fires on mount** — a cue reacts to a live transition, never to initial
  state, so a form pre-rendered with server-side errors does not shake on first paint. Two
  mechanisms are wrong (B7-03): a ref read during render (the effect that flips it schedules no
  re-render, so the class lands on whatever unrelated re-render happens next), and replaying by
  `key`-remount when a class toggle must reach the node. Hold the previous value in STATE, compare
  it in an effect, and gate the cue on what the user can actually SEE changing, not on the raw prop.
- **Cursor cues** — do not force `cursor-default` onto native standard controls or restate
  `cursor-pointer` on a native link (`standard-control-cursor`); `cursor-default` on a text-entry
  control destroys its I-beam affordance.

## Server-safe, at runtime

"Server-safe" is a _runtime_ claim, enforced by `tooling/verify-rsc-safety.mjs`. Under the
`react-server` condition React exports `createContext`, `useContext`, `useState`, `useRef`,
`useEffect`, `useLayoutEffect`, `useReducer`, `useImperativeHandle`, `useSyncExternalStore`,
`useTransition`, and `useDeferredValue` as **`undefined`** — so touching any of them, or importing
`@base-ui/react/use-render` (which calls `useRef` internally), without the directive throws a
`TypeError` on import in an RSC. `useCallback`, `useMemo`, `useId`, `use`, `forwardRef`, and `memo`
are available server-side. The same rule binds the published entries: `@vegastack/design`'s root
entry must stay RSC-importable, because server-safe components import `cn` from it — which is why
the client-only theme-scope plumbing lives at the `@vegastack/design/theme-scope` subpath and is
never re-exported from the root.
