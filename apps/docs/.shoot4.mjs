// H1 last pass: only the repaired states and the ones nobody has seen.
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
for (const theme of ["light", "dark"]) for (const [w, touch] of [[1038, false], [390, true]]) {
  const tag = `${theme}-${w}`;
  const step = async (name, fn) => { try { await fn(); } catch (e) { note(`${tag} ${name}: stopped: ${String(e).split("\n")[0]}`); } };
  const ctx = await browser.newContext({
    viewport: touch ? { width: 390, height: 844 } : { width: 1800, height: 1100 },
    hasTouch: touch, isMobile: touch, deviceScaleFactor: 2, colorScheme: theme,
  });
  await ctx.addInitScript((t) => localStorage.setItem("theme", t), theme);
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  await page.goto(base, { waitUntil: "networkidle" });
  const frameFor = async (text) => {
    const tb = page.locator("[data-slot=list-toolbar]", { hasText: text }).first();
    const frame = tb.locator("xpath=ancestor::div[contains(@class,\"rounded-card\")][1]");
    await frame.scrollIntoViewIfNeeded();
    return { tb, frame };
  };
  const shotPage = async (name) => { await page.waitForTimeout(450); await page.screenshot({ path: `${out}/${tag}-${name}.png` }); };
  // Requests.
  {
    const { tb, frame } = await frameFor("All requests");
    if (!touch) await frame.evaluate(widen, w);
    await page.waitForTimeout(500);
    const shot = async (name) => { await page.waitForTimeout(450); await frame.screenshot({ path: `${out}/${tag}-${name}.png` }); };
    const filter = tb.locator("[data-slot=list-toolbar-filter]");
    const pick = async (field, value) => { await filter.click(); await page.getByRole("button", { name: field }).last().click(); await page.getByRole("button", { name: value }).last().click(); await page.waitForTimeout(300); };
    await step("rest", () => shot("01-rest"));
    await step("keyboard", async () => {
      if (touch) return;
      await tb.getByRole("tab").first().focus();
      for (let i = 0; i < 2; i++) await page.keyboard.press("Tab");
      await shot("02-keyboard-focus");
      note(`${tag}: focus after two Tabs: ${await page.evaluate(() => document.activeElement?.getAttribute("aria-label") || document.activeElement?.textContent?.trim().slice(0, 30))}`);
      await page.keyboard.press("Escape");
    });
    await step("no rows", async () => {
      await tb.getByRole("button", { name: "Search or ask" }).click();
      await page.keyboard.type("walnut");
      await shot("03-search-no-rows");
      await page.keyboard.press("Escape");
      await page.keyboard.type("is walnut here?");
      await page.keyboard.press("Enter");
      await page.waitForTimeout(1500);
      await shot("07-no-answer");
      await page.keyboard.press("Escape"); await page.keyboard.press("Escape");
      await page.waitForTimeout(400);
    });
    await step("filters", async () => {
      await pick("Status", "Ordered");
      await shot("08-set-filter-icon");
      await pick("Owner", "Sam Lee"); await pick("Status", "Quoted"); await pick("Owner", "Jo Park"); await pick("Owner", "Alex Kim");
      await shot("10-chips-plus-n");
      const more = tb.locator("[data-slot=filter-row-more]");
      if (await more.count()) { await more.click(); await shotPage("10b-plus-n-open"); await page.keyboard.press("Escape"); }
      await tb.locator("[data-slot=filter-row-save-view]").click();
      await shotPage("11-save-view-open");
      await page.keyboard.press("Escape");
      const clear = tb.locator("[data-slot=filter-row-clear]");
      if (await clear.count()) await clear.click();
      await page.waitForTimeout(400);
      await pick("Status", "Ordered");
      await tb.locator("[data-slot=filter-row-save-view]").click();
      await page.getByRole("menuitem", { name: "Save for everyone" }).or(page.getByRole("button", { name: "Save for everyone" })).first().click();
      await page.waitForTimeout(1200);
      await tb.getByRole("button", { name: /Clear Status/ }).first().click();
      await page.waitForTimeout(500);
      await shot("13-save-view-alone");
    });
    await step("fields", async () => {
      await tb.getByRole("button", { name: /View options/ }).click();
      await page.getByRole("button", { name: /Fields/ }).last().click();
      await shotPage("15-fields");
      await page.keyboard.press("Escape");
    });
    if (touch) await step("views menu", async () => {
      await tb.locator("[data-slot=scope-tabs-fold-trigger]").click();
      await shotPage("17-views-menu");
      await page.keyboard.press("Escape");
    });
  }
  // Board and calendar View options.
  await step("view options", async () => {
    const { tb, frame } = await frameFor("Calendar");
    if (!touch) await frame.evaluate(widen, w);
    await page.waitForTimeout(500);
    await tb.locator("[data-slot=scope-tabs-name]:visible", { hasText: "Board" }).first().click().catch(() => {});
    await tb.getByRole("button", { name: /View options/ }).click();
    await shotPage("21-board-view-options");
    await page.keyboard.press("Escape");
    if (touch) {
      await tb.locator("[data-slot=scope-tabs-fold-trigger]").click();
      await page.getByRole("menuitemradio", { name: "Calendar" }).click();
    } else await tb.locator("[data-slot=scope-tabs-name]:visible", { hasText: "Calendar" }).first().click();
    await page.waitForTimeout(300);
    await tb.getByRole("button", { name: /View options/ }).click();
    await shotPage("22-calendar-view-options");
    await page.keyboard.press("Escape");
    await frame.evaluate((el) => { el.style.position = ""; el.style.width = ""; });
  });
  // The header's other states.
  for (const state of ["calendar", "ten-views", "view-only"]) await step(state, async () => {
    const fig = page.locator(`figure[data-state=${state}]`).first();
    await fig.scrollIntoViewIfNeeded();
    if (!touch) await fig.evaluate(widen, w);
    await page.waitForTimeout(500);
    await fig.screenshot({ path: `${out}/${tag}-20-${state}.png` });
    if (state === "ten-views" && !touch) {
      await fig.locator("[data-slot=scope-tabs-rest]").click();
      await shotPage("20-ten-views-plus-n-open");
      await page.keyboard.press("Escape");
    }
    await fig.evaluate((el) => { el.style.position = ""; el.style.width = ""; });
  });
  await ctx.close();
}
await browser.close();
fs.writeFileSync(`${out}/notes.txt`, log.join("\n"));
