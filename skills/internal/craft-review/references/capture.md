# Capturing for a craft review

Headless only. Captures are local working files: never commit them (the repository keeps no
screenshot baselines).

## Setup

- Serve the docs from the working tree (`pnpm -F @vegastack/docs dev`) or use the running server you
  were given; do not start a second one on the same port.
- Playwright Chromium from this repo's `node_modules/playwright`.
- **One scratch folder per agent and per run** for scripts and logs; unique file names. Parallel
  agents that share a folder overwrite each other's scripts.
- Output names: `<part>-<n>-<width>-<theme>.png` for element crops, `<part>-open-<width>-<theme>.png`
  for open states, `<part>-full-<width>-<theme>.png` for full pages.

## Each context

```js
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 }, // and { width: 390, height: 844 }
  deviceScaleFactor: 2, // 2× crops: hairlines, 1px rings and icon alignment are visible
  colorScheme: theme, // "light" | "dark"
});
await page.addInitScript((t) => localStorage.setItem("theme", t), theme);
await page.goto(url, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
```

Confirm the theme took: `html.dark` is present for dark and absent for light.

## Hide the chrome before element shots

The docs banner (Fumadocs `Banner`, "Component installs need the registry setup"), the sticky header
(`#nd-subnav` at phone width), the "On this page" bar and the Next dev badge sit over element crops
when the element scrolls under them (a settings-row crop at 390 lost its top to them). Before any
element shot, hide every sticky or fixed element outside the preview frames:

```js
await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
await page.evaluate(() => {
  for (const el of document.querySelectorAll("body *")) {
    const { position } = getComputedStyle(el);
    if (
      (position === "sticky" || position === "fixed") &&
      !el.closest("[data-vrt-preview]")
    )
      el.style.visibility = "hidden";
  }
});
```

Do this for element crops only: open-state layers are fixed and portalled, so never run it before an
open-state shot. If a crop still shows docs chrome, retake.

## Element crops (what you judge)

- One crop per docs preview frame (`[data-vrt-preview]`) or app region, scrolled into view:
  `await frame.screenshot({ path, animations: "disabled" })`.
- For app pages, crop by region (page bar, list toolbar, a row, the side panel, the composer), not
  the whole page.
- Full-page shots (`fullPage: true`) are for overall layout and horizontal overflow only. A scrolled
  sticky sidebar can shift a full page left ("egaStack"): verify with a viewport shot before filing.

## Open states

1. Find the trigger **inside the preview frame** (`frame.locator(...)`), never a page-level "Open" or
   copy menu, and never the first matching button on the page.
2. Click (or focus and press Enter / hover for tooltips) and wait for the layer:
   `page.locator('[role=menu],[role=dialog],[role=alertdialog],[role=listbox],[role=tooltip],[data-sonner-toast],[role=status]').first().waitFor({ state: "visible" })`.
3. Screenshot the viewport (the layer may portal outside the frame).
4. **Read the image and confirm the layer is in it.** If it shows only the trigger, the capture
   failed: fix the selector and retake. File it as `retake`, never as `good`.
5. Escape to close before the next one.

## Log alongside

Per page: console errors, horizontal overflow (`document.documentElement.scrollWidth > innerWidth`),
hydration warnings. Logs point at defects; they never replace reading the image.

## Accessibility sweep

Run `pnpm a11y:sweep` (or `--base <url> --only <slugs>` against a running server) in the same pass.
Serious and critical findings fail it; include them in the report with the part they belong to.
