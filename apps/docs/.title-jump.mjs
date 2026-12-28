import { chromium } from "playwright";
const base = "http://127.0.0.1:4619/docs/components/list-toolbar";
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
const page = await ctx.newPage();
page.setDefaultTimeout(8000);
await page.goto(base, { waitUntil: "networkidle", timeout: 200000 });
const tb = page.locator('xpath=//*[self::h2 or self::h3][contains(normalize-space(.), "A table: views, tools and the second row")]/following::*[@data-slot="list-toolbar"][1]');
await tb.scrollIntoViewIfNeeded();
await tb.getByRole("button", { name: /View options/ }).click();
await page.waitForTimeout(700);
const head = async (label) => {
  const r = await page.evaluate(() => {
    const d = document.querySelector("[data-slot=drawer-content]");
    const t = d?.querySelector("[data-slot=drawer-title]");
    const h = d?.querySelector("[data-slot=drawer-header]");
    const box = (e) => e ? (({ top, bottom, left, right, height }) => ({ top, bottom, left, right, height }))(e.getBoundingClientRect()) : null;
    const top = d.getBoundingClientRect().top;
    const rel = (e) => e ? Math.round((e.getBoundingClientRect().top - top) * 10) / 10 : null;
    const row = t?.parentElement;
    return { title: t?.textContent, rel: rel(t), relRow: rel(row), rowH: row?.getBoundingClientRect().height, rowCls: row?.className, sibs: [...(row?.children ?? [])].map((c) => [c.tagName, c.getAttribute("data-slot"), rel(c), c.getBoundingClientRect().height]), btns: [...(h?.querySelectorAll("button") ?? [])].map((b) => [b.getAttribute("aria-label") ?? b.textContent, box(b)]) };
  });
  console.log(label, JSON.stringify(r));
};
await head("root");
await page.getByRole("button", { name: /^Fields/ }).last().click();
await page.waitForTimeout(700);
await head("fields");
await browser.close();
