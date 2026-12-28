// H1 after the merge: search offers, View options of board and calendar with their selects,
// +N on the chips' line, Row height and Layout segmented. Light, dark, 1038 and 390.
import { chromium } from "playwright";
import fs from "node:fs";
const base = "http://127.0.0.1:4619/docs/components/list-toolbar";
const out = process.env.OUT;
fs.mkdirSync(out, { recursive: true });
const log = [];
const note = (s) => { log.push(s); console.log(s); };
const browser = await chromium.launch();
const widen = (el, w) => {
  Object.assign(el.style, { position: "fixed", left: "0px", top: "88px", width: `${w}px`, maxWidth: "none", zIndex: "40", background: "var(--background)", padding: "16px" });
};
for (const theme of ["light", "dark"]) for (const [w, touch] of [[1038, false], [768, false], [390, true]]) {
  const tag = `${theme}-${w}`;
  const step = async (name, fn) => { try { await fn(); } catch (e) { note(`${tag} ${name}: stopped: ${String(e).split("\n")[0]}`); } };
  const ctx = await browser.newContext({
    viewport: touch ? { width: 390, height: 844 } : { width: 1800, height: 1100 },
    hasTouch: touch, isMobile: touch, deviceScaleFactor: 2, colorScheme: theme,
  });
  await ctx.addInitScript((t) => localStorage.setItem("theme", t), theme);
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  await page.goto(base, { waitUntil: "networkidle", timeout: 120000 });
  const after = (heading) => {
    const tb = page.locator(`xpath=//*[self::h2 or self::h3][contains(normalize-space(.), "${heading}")]/following::*[@data-slot="list-toolbar"][1]`);
    const frame = tb.locator("xpath=ancestor::div[contains(@class,\"rounded-card\")][1]");
    return { tb, frame };
  };
  const shotPage = async (name) => { await page.waitForTimeout(450); await page.screenshot({ path: `${out}/${tag}-${name}.png` }); };
  const prep = async (frame) => { await frame.scrollIntoViewIfNeeded(); if (!touch) await frame.evaluate(widen, w); await page.waitForTimeout(500); };
  const unprep = (frame) => frame.evaluate((el) => { el.style.position = ""; el.style.width = ""; el.style.top = ""; el.style.left = ""; el.style.zIndex = ""; });
  // 1. Search offers: Ask, then Go to Due.
  await step("offers", async () => {
    const { tb, frame } = after("A table: views, tools and the second row");
    await prep(frame);
    await tb.getByRole("button", { name: "Search or ask" }).click();
    await page.keyboard.type("due this week");
    await page.waitForTimeout(400);
    note(`${tag}: offers ${await page.locator('[data-slot=list-toolbar-suggestion] [role=option]').allTextContents()}`);
    await shotPage("31-offers-first");
    await page.keyboard.press("ArrowDown");
    await shotPage("32-offers-second");
    await page.keyboard.press("Escape"); await page.keyboard.press("Escape"); await page.keyboard.press("Escape");
    // +N on the chips' line: many filters.
    const filter = tb.locator("[data-slot=list-toolbar-filter]");
    const pick = async (field, value) => { await filter.click(); await page.getByRole("button", { name: field }).last().click(); await page.getByRole("button", { name: value }).last().click(); await page.waitForTimeout(300); };
    await pick("Status", "Ordered"); await pick("Owner", "Sam Lee"); await pick("Status", "Quoted"); await pick("Owner", "Jo Park"); await pick("Owner", "Alex Kim");
    await page.keyboard.press("Escape");
    const more = tb.locator("[data-slot=filter-row-more]");
    if (await more.count()) { await more.click(); await shotPage("33-chips-plus-n-open"); await page.keyboard.press("Escape"); }
    else note(`${tag}: no +N on the chips' line`);
    await tb.getByRole("button", { name: /View options/ }).click();
    await shotPage("34-grid-view-options");
    await page.keyboard.press("Escape");
    await unprep(frame);
  });
  // 2. Board and calendar View options.
  await step("views", async () => {
    const { tb, frame } = after("What each view adds");
    await prep(frame);
    await tb.getByRole("button", { name: /View options/ }).click();
    await shotPage("35-board-view-options");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
    if (touch) {
      await tb.locator("[data-slot=scope-tabs-fold-trigger]").click();
      await page.getByRole("menuitemradio", { name: "Calendar" }).click();
    } else await tb.getByRole("tab", { name: "Calendar" }).click();
    await page.waitForTimeout(400);
    await tb.getByRole("button", { name: /View options/ }).click();
    await shotPage("36-calendar-view-options");
    await page.getByRole("button", { name: /^Colour/ }).last().click();
    await shotPage("37-calendar-colour-select");
    await page.getByRole("radio", { name: "Owner" }).click();
    await page.waitForTimeout(300);
    note(`${tag}: Colour row after picking Owner: ${await page.locator("[data-slot=display-menu-page]").allTextContents()}`);
    await shotPage("38-calendar-colour-set");
    await page.keyboard.press("Escape");
    await unprep(frame);
  });
  await ctx.close();
}
await browser.close();
fs.writeFileSync(`${out}/notes.txt`, log.join("\n"));
