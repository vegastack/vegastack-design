# Capturing for a screen review

Headless Chromium from the repository's own Playwright, against the docs or app server already
running. Captures are local working files, not committed. Use one scratch folder per agent and run:
parallel agents sharing one overwrote each other's scripts.

## File names

| Capture        | Name                                                      |
| -------------- | --------------------------------------------------------- |
| Element crop   | `<part>-<n>-<width>-<theme>-<accent>.png`                 |
| Open state     | `<part>-open-<width>-<theme>-<accent>.png`                |
| Full page      | `<part>-full-<width>-<theme>.png`                         |
| Step of a flow | `<page>-<flow>-<step>-<width>-<theme>-{before,after}.png` |
| Phone          | `<Widget>-<theme>-<accent>.png`                           |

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

Confirm the theme took (`html.dark` is present only in dark). Set the accent with the app's accent
setting or the docs' switcher, and confirm it in the image: selected fills carry its hue.

## Element crops

Hide the docs banner, the sticky header, the "On this page" bar and the Next dev badge first, or they
cover the crop. Don't run this before an open-state shot: the open layers are fixed too.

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

Then crop each docs preview frame (`[data-vrt-preview]`) or app region (page bar, toolbar, a row, the
side panel, the composer), scrolled into view: `await frame.screenshot({ path, animations: "disabled" })`.
If docs chrome still shows, retake. A scrolled sticky sidebar can shift a full-page shot left
("egaStack"): check with a viewport shot before filing it as a defect.

## Open states

1. Find the trigger inside the preview frame (`frame.locator(…)`). The first matching button on the page
   is often docs chrome.
2. Open it (click, or hover for a tooltip) and wait for the layer:
   `page.locator('[role=menu],[role=dialog],[role=alertdialog],[role=listbox],[role=tooltip],[data-sonner-toast],[role=status]').first().waitFor({ state: "visible" })`.
3. Screenshot the viewport, since the layer may portal outside the frame.
4. Read the image. If the layer isn't in it, fix the selector and retake.
5. Escape before the next one.

## Alongside

- Per page: console errors, hydration warnings and horizontal overflow
  (`document.documentElement.scrollWidth > innerWidth`).
- **Accessibility**, both themes, layers open: `pnpm a11y:sweep` in the design system
  (`--base <url> --only <slugs>` against a running server); in an app, axe through Playwright over the
  same pages.

## Walking a flow in the app (C27)

For every page the change can reach, on the dev environment or a seeded local app, at both sizes and
themes:

1. **Open every layer** on the page, and check that it reads as a layer over what is beneath it (C26).
2. **Create and edit something** end to end: New {thing}, fill, save, edit inline, delete with Undo.
   Capture each step, the toast and the result in the list.
3. **Hover and focus** rows and cards (S1, S2, C23), and Tab through: visible focus on every stop, in the
   visual order.
4. **Scroll long content:** the sticky header with content under it, the end of the list, load-more.
5. **States:** empty, one item, crowded, error, and loading with the network throttled.
6. **Before and after:** the same steps on the current build and on the change, same seed, viewport and
   theme. Call each difference intended, unintended or uncertain.

## Phone

`fvm flutter test tool/ds_capture --plain-name <Widget>` writes the widget's states in light and dark; no
simulator. Run it for the default accent and teal, and judge it beside the design's `phone` state and the
web twin: same words and behaviour, shaped for the device.
