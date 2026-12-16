# Test conventions

Vitest browser mode (real Chromium), `vitest-browser-react`.

## What earns a test (DOC-13)

Tests hold invariants only (Regent operator 2026-12-15: "no unit tests its a waste of time … focus on
sonnet tests"). The look — renders, classes, data attributes, styling, geometry, per-variant smoke —
is the Sonnet preview pass's job over the docs previews, so none of it is a test. Accessibility is
checked by one sweep over every preview, not per component: `tooling/a11y-sweep.mjs` runs axe on each
preview frame in light and dark, at rest and with its layers opened, and serious and critical
findings fail. CI runs it in the docs job after the export; the Sonnet capture pass runs
`pnpm a11y:sweep --base http://localhost:<port>` against its running dev server. A test exists
only for a behaviour invariant that can break silently: an async confirm runs once per press, data
is never lost (Undo, drafts, round-trips), sanitisation and URL safety, shortcuts never fire while
typing, roving focus and list navigation, focus return, Escape closes the top layer. Name it in the
contract record's `invariants` (one short line each) and list the file in `testFiles`;
`verify-component-contracts` requires both or neither.

## Contents

- [Rendering and querying](#rendering-and-querying)
- [Locators and text match EXACTLY](#locators-and-text-match-exactly)
- [The CSS-less harness](#the-css-less-harness)
- [Style-mirror technique](#style-mirror-technique)
- [elementFromPoint boundary probes](#elementfrompoint-boundary-probes)
- [Compiled-CSS exception files](#compiled-css-exception-files)
- [Running tests](#running-tests)
- [Cross-browser](#cross-browser)

## Rendering and querying

`render` is ASYNC — always `await` it:

```tsx
const screen = await render(<Foo />);
await expect.element(screen.getByRole("button")).toBeInTheDocument();
```

Query via `screen.getByRole(...)`; assert via `await expect.element(locator)` with
`.toBeInTheDocument()` / `.toHaveAttribute(...)` / `.toHaveClass(...)`.

`userEvent` comes from `vitest/browser`, **not** `@testing-library/user-event`.

## Locators and text match EXACTLY

Vitest 5 matches locator text and accessible names **whole-string** by default
(`browser.locators.exact`, previously a substring match), and `toHaveTextContent` is whole-string
equality that no longer accepts a RegExp. This is not a detail — it changes what a passing query
proves, and it caught real sloppiness on the way in (`getByRole('tab', { name: 'A' })` was silently
resolving a tab whose accessible name is `Activity3`).

So write the WHOLE name, including the parts a component appends for assistive technology:

```tsx
// a trailing count badge is part of the trigger's accessible name
screen.getByRole("tab", { name: "Activity3" });
// an sr-only external-link affordance is part of the link's
screen.getByRole("link", { name: "link (opens in new tab)" });
// an sr-only state prefix is part of the row's text
screen.getByText("Met: At least 8 characters");
```

That is a feature: the query now asserts the accessible name a screen-reader user hears, so a
component that changes its sr-only text fails the test instead of sliding past a substring.

Reach for a partial match only when the omitted part is genuinely not the component's contract —
a host-dependent time of day, say. Then say so locally, never globally:

| want                                | use                                            |
| ----------------------------------- | ---------------------------------------------- |
| partial / RegExp text on an element | `toMatchTextContent(...)` (the old `toHave…`)  |
| partial locator text                | `getByText("…", { exact: false })` or a RegExp |

**Never** set `browser.locators.exact: false` in `vitest.config.ts` to make a query pass — that
turns the strictness off for the whole suite to hide one loose assertion.

When the name changes with the state under test — `AutoSaveInput`'s polite status text lives inside
its `<label>`, so the field is `Display name` at rest and `Display name Saving` mid-save — query by
role instead of restating a moving target.

## The CSS-less harness

This harness compiles NO Tailwind CSS for most files (`test/geometry.css` and `test/stacking.css`
are compiled for the tests that import them). Layout classes like `size-4` therefore collapse to
zero size elsewhere.

Consequence: prefer a native `.click()`/`dispatchEvent` on `element()` over a Playwright-style
pointer click that depends on real visible geometry.

## Style-mirror technique

For anything that needs a REAL computed-style or hit-area assertion, inject a literal `<style>` tag
that is a 1:1 hand-transcription of what the exact Tailwind utility values you shipped compile to.
Key it off `data-slot`/`data-size`, which are real regardless of compiled CSS. Then assert against
`getComputedStyle` for real.

## elementFromPoint boundary probes

Combine the style mirror with `document.elementFromPoint(x, y)` to verify an expanded hit-area for
real: sample a point just inside vs. just outside the claimed boundary (computed from
`getBoundingClientRect()`) and assert which element resolves.

This is what caught the real Chromium-only bug where a native `<button>`'s `appearance: button`
Preflight clips an overflowing `::before` — `getComputedStyle` alone reported the right box, but the
real hit-test did not match it. `getComputedStyle` can lie; a boundary probe cannot.

## Compiled-CSS exception files

Cross-overlay z-stacking assertions live in `test/stacking.browser.test.tsx`, which imports
compiled CSS. If you introduce a new overlay/portal interaction, add a case there rather than
creating a new file.

## Running tests

```bash
pnpm check:component <name>      # invariant tests of the component + transitive reverse dependents
pnpm check:affected              # derive the same scope from local changes
```

## Cross-browser

```bash
pnpm test:full --engines chromium # manual complete Chromium audit
pnpm test:full --engines all      # manual Chromium + WebKit + Firefox audit
```

Pull-request CI runs full static verification once, then Chromium tests selected from
`component-contracts.json`: the invariant tests of changed registry items and their transitive
reverse dependents, plus the owned cross-cutting suites. The complete component suite is manual-only and never part of ordinary release/deploy.
