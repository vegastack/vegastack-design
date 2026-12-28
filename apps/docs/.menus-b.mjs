// H2-3 browser proof of the table menus repairs on the docs preview (test machine).
import { chromium } from "playwright";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const BASE = "http://127.0.0.1:4619/docs/components";
const OUT = "/home/mk/projects/.wt-ds-h1-shots/h1-5/menus-b";
mkdirSync(OUT, { recursive: true });
const log = [];
const note = (k, v) => {
  const line = `${k}: ${typeof v === "string" ? v : JSON.stringify(v)}`;
  log.push(line);
  console.log(line);
};
const md5 = (f) => createHash("md5").update(readFileSync(`${OUT}/${f}`)).digest("hex").slice(0, 10);
const only = process.argv[2];

// Bars as a person sees them: Playwright hides them by default.
const browser = await chromium.launch({ ignoreDefaultArgs: ["--hide-scrollbars"] });

async function open(path, { width = 1440, height = 1000, dark = false, touch = false } = {}) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    colorScheme: dark ? "dark" : "light",
    hasTouch: touch,
    isMobile: touch,
    deviceScaleFactor: 2,
  });
  await ctx.addInitScript((t) => localStorage.setItem("theme", t), dark ? "dark" : "light");
  const page = await ctx.newPage();
  await page.goto(`${BASE}/${path}`, { waitUntil: "networkidle", timeout: 240000 });
  await page.waitForTimeout(800);
  // Next's dev badge is not the product: kept out of the pictures.
  await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  return { page, ctx };
}
const preview = (page, name) => page.locator(`[data-vrt-preview="${name}"]`).first();
const POPS =
  '[data-slot="add-filter-menu-content"], [data-slot="select-content"], [data-slot="combobox-content"], [data-slot="dropdown-menu-content"], [data-slot="drawer-content"]';
const popup = (page) => page.locator(POPS).filter({ visible: true }).last();

// A shot of the open panel with a margin, so the pictures read at a glance.
async function shot(page, file, loc) {
  const el = loc ?? popup(page);
  await el.scrollIntoViewIfNeeded().catch(() => {});
  await page.waitForTimeout(100);
  let box = await el.boundingBox().catch(() => null);
  const vp = page.viewportSize();
  if (box) {
    const m = 24;
    const x = Math.max(0, box.x - m), y = Math.max(0, box.y - m);
    const clip = { x, y, width: Math.min(vp.width - x, box.width + 2 * m), height: Math.min(vp.height - y, box.height + 2 * m) };
    await page.screenshot({ path: `${OUT}/${file}`, clip });
  } else await page.screenshot({ path: `${OUT}/${file}` });
  return md5(file);
}
const active = (page) =>
  page.evaluate(() => {
    const a = document.activeElement;
    return a ? `${a.tagName.toLowerCase()}${a.getAttribute("role") ? "[" + a.getAttribute("role") + "]" : ""} "${a.getAttribute("aria-label") ?? a.getAttribute("placeholder") ?? a.textContent?.trim().slice(0, 30)}"` : "none";
  });

const sheet = (page) => page.locator('[data-slot="drawer-content"]').filter({ visible: true }).last();
const rowsOf = (loc, sel) => loc.evaluate((el, sel) => [...el.querySelectorAll(sel)].filter((r) => r.getBoundingClientRect().height > 0).map((r) => ({ t: r.innerText.replace(/\n/g, " | ").slice(0, 40), h: Math.round(r.getBoundingClientRect().height), fs: getComputedStyle(r).fontSize, check: !!r.querySelector("svg.lucide-check, [data-slot$=indicator] svg") })), sel);

for (const dark of [false, true]) {
  const mode = dark ? "dark" : "light";
  // 1. SearchableSelect as a phone sheet (drop390).
  if (!only || only === "ss") {
    const { page, ctx } = await open("searchable-select", { dark, width: 390, height: 844, touch: true });
    const p = preview(page, "searchableSelectRowCounts");
    await p.scrollIntoViewIfNeeded();
    const trig = (name) => p.locator('[data-slot="searchable-select-trigger"]').filter({ hasText: name }).first();
    // Single choice, short: the options as 44px rows with a check.
    await trig("3 rows").click();
    await page.waitForTimeout(600);
    note(`${mode} sheet short`, await shot(page, `01-sheet-single-${mode}.png`, sheet(page)));
    note(`${mode} sheet short rows`, await rowsOf(sheet(page), '[data-slot="searchable-select-item"]'));
    note(`${mode} sheet head`, await sheet(page).locator('[data-slot="drawer-header"]').innerText());
    note(`${mode} sheet focus`, await active(page));
    await sheet(page).locator('[data-slot="searchable-select-item"]').nth(1).click();
    await page.waitForTimeout(600);
    note(`${mode} after pick: sheet open?`, await sheet(page).count());
    note(`${mode} trigger reads`, await trig("Repository").innerText().catch(() => p.locator('[data-slot="searchable-select-trigger"]').first().innerText()));
    note(`${mode} focus after pick`, await active(page));
    // 50: search row, searching, no results.
    await trig("50 rows").click();
    await page.waitForTimeout(600);
    note(`${mode} sheet 50`, await shot(page, `02-sheet-50-${mode}.png`, sheet(page)));
    note(`${mode} sheet 50 rows`, (await rowsOf(sheet(page), '[role="option"]')).slice(0, 3));
    note(`${mode} sheet 50 search`, await sheet(page).locator('[data-slot="combobox-input"]').count());
    await page.keyboard.type("1");
    await page.waitForTimeout(400);
    note(`${mode} sheet searching`, await shot(page, `03-sheet-searching-${mode}.png`, sheet(page)));
    await page.keyboard.type("zz");
    await page.waitForTimeout(400);
    note(`${mode} sheet no results`, await shot(page, `04-sheet-no-results-${mode}.png`, sheet(page)));
    note(`${mode} no results text`, await sheet(page).innerText());
    await page.keyboard.press("Escape");
    await page.waitForTimeout(600);
    note(`${mode} focus after Escape`, await active(page));
    // Load failed.
    await trig("Load failed").click();
    await page.waitForTimeout(600);
    note(`${mode} sheet failed`, await shot(page, `05-sheet-failed-${mode}.png`, sheet(page)));
    note(`${mode} failed text`, await sheet(page).innerText());
    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);
    // Multiple choice.
    const m = preview(page, "searchableSelectMultiple");
    await m.scrollIntoViewIfNeeded();
    await m.locator('[data-slot="searchable-select-trigger"]').first().click();
    await page.waitForTimeout(600);
    const mrows = sheet(page).locator('[data-slot="searchable-select-item"], [role="option"]');
    for (const i of [0, 2]) await mrows.nth(i).click().catch(() => {});
    await page.waitForTimeout(400);
    note(`${mode} sheet multiple`, await shot(page, `06-sheet-multiple-${mode}.png`, sheet(page)));
    note(`${mode} multiple still open`, await sheet(page).count());
    note(`${mode} multiple head`, await sheet(page).locator('[data-slot="drawer-header"]').innerText());
    await ctx.close();
  }

  // 2. Phone Advanced filter, its condition pages.
  if (!only || only === "adv") {
    const { page, ctx } = await open("add-filter-menu", { dark, width: 390, height: 844, touch: true });
    const p = preview(page, "addFilterMenuKinds");
    await p.scrollIntoViewIfNeeded();
    await p.getByRole("button", { name: "Filter" }).click();
    await page.waitForTimeout(500);
    const chev = await page.evaluate(() => {
      const r = (row) => { const s = [...row.querySelectorAll("svg")].pop(); const b = s.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.right)]; };
      const fields = [...document.querySelectorAll('[data-slot="add-filter-menu-field"]')].filter((f) => f.querySelectorAll("svg").length > 1);
      return { field: fields[0] ? r(fields[0]) : null, advanced: r(document.querySelector('[data-slot="add-filter-menu-advanced"]')) };
    });
    note(`${mode} last chevron [width, right] field vs Advanced`, chev);
    await page.locator('[data-slot="add-filter-menu-advanced"]').click();
    await page.waitForTimeout(500);
    note(`${mode} adv 390`, await shot(page, `07-adv-390-${mode}.png`, sheet(page)));
    const geo = await page.evaluate(() => {
      const q = (s) => document.querySelector(s);
      const sizes = (el) => el && { sh: el.scrollHeight, ch: el.clientHeight, sw: el.scrollWidth, cw: el.clientWidth };
      const head = q('[data-slot="filter-builder-head"]');
      const sw = q('[aria-label="Match type"]');
      const hb = head?.getBoundingClientRect(), sb = sw?.getBoundingClientRect();
      return { body: sizes(q('[data-slot="add-filter-menu-advanced-body"]')), rows: sizes(q('[data-slot="filter-builder-rows"]')), drawerBody: sizes(q('[data-slot="drawer-body"]')), head: head?.innerText.replace(/\n/g, " | "), switchWhole: hb && sb ? sb.top >= hb.top && sb.bottom <= hb.bottom : null, switchH: sb && Math.round(sb.height) };
    });
    note(`${mode} adv 390 geometry`, geo);
    const addGeo = await page.evaluate(() => {
      const add = document.querySelector('[data-slot="filter-builder-add"]');
      const sum = document.querySelector('[data-slot="filter-builder-summary"]');
      const b = (n) => { const r = n.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.width)]; };
      return { add: { h: Math.round(add.getBoundingClientRect().height), fs: getComputedStyle(add).fontSize, fw: getComputedStyle(add).fontWeight, icon: b(add.querySelector("svg")), center: Math.round(add.querySelector("svg").getBoundingClientRect().left + add.querySelector("svg").getBoundingClientRect().width / 2) }, summary: { icon: b(sum.querySelector("svg")), center: Math.round(sum.querySelector("svg").getBoundingClientRect().left + sum.querySelector("svg").getBoundingClientRect().width / 2), fs: getComputedStyle(sum).fontSize, fw: getComputedStyle(sum).fontWeight } };
    });
    note(`${mode} Add condition vs summary row`, addGeo);
    // A condition's page: rows and the actions.
    await page.locator('[data-slot="filter-builder-summary"]').first().click();
    await page.waitForTimeout(500);
    note(`${mode} edit page`, await shot(page, `08-edit-390-${mode}.png`, sheet(page)));
    note(`${mode} edit page focus`, await active(page));
    note(`${mode} edit rows`, await rowsOf(sheet(page), '[data-slot="filter-builder-edit-row"], [data-slot="filter-builder-edit-action"], [data-slot="filter-builder-edit-remove"]'));
    // Field page.
    await page.locator('[data-slot="filter-builder-edit-row"][data-step="field"]').click();
    await page.waitForTimeout(500);
    note(`${mode} field page`, await shot(page, `09-field-page-${mode}.png`, sheet(page)));
    note(`${mode} field page focus`, await active(page));
    note(`${mode} field page rows`, (await rowsOf(sheet(page), '[data-slot="filter-builder-edit-step"] [role="option"], [data-slot="filter-builder-edit-step"] [data-slot="searchable-select-item"]')).slice(0, 4));
    const back = sheet(page).locator('[data-slot="filter-builder-edit-back"]').first();
    if (await back.count()) await back.click();
    await page.waitForTimeout(400);
    note(`${mode} focus after Back`, await active(page));
    // Value page: the options in the page.
    const valueRow = page.locator('[data-slot="filter-builder-edit-row"][data-step="value"]');
    if (await valueRow.count()) {
      await valueRow.click();
      await page.waitForTimeout(500);
      note(`${mode} value page`, await shot(page, `10-value-page-${mode}.png`, sheet(page)));
      note(`${mode} value page rows`, await rowsOf(sheet(page), '[data-slot="filter-builder-edit-step"] [data-slot="searchable-select-item"], [data-slot="filter-builder-edit-step"] [role="option"]'));
      note(`${mode} value page popups`, await page.locator('[data-slot="select-content"], [data-slot="combobox-content"]').filter({ visible: true }).count());
    } else note(`${mode} value row`, "none");
    await ctx.close();
  }

  // 3. Desktop: rows 32 apart; a long list's bar at rest.
  if (!only || only === "desk") {
    const { page, ctx } = await open("filter-builder", { dark });
    const p = preview(page, "filterBuilderConditionList");
    await p.scrollIntoViewIfNeeded();
    const tops = await p.evaluate((el) => [...el.querySelectorAll('[data-slot="filter-builder-condition"]')].map((r) => Math.round(r.getBoundingClientRect().top)));
    note(`${mode} condition row steps`, tops.slice(1).map((t, i) => t - tops[i]));
    note(`${mode} condition list`, await shot(page, `11-rows-32-${mode}.png`, p));
    await ctx.close();
    const s = await open("searchable-select", { dark });
    const sp = preview(s.page, "searchableSelectRowCounts");
    await sp.scrollIntoViewIfNeeded();
    await sp.locator('[data-slot="searchable-select-trigger"]').filter({ hasText: "50 rows" }).click();
    await s.page.waitForTimeout(500);
    const bar = await s.page.evaluate(() => {
      const l = [...document.querySelectorAll('[role="listbox"]')].find((x) => x.checkVisibility());
      const cs = getComputedStyle(l);
      return { scrollbarWidth: cs.scrollbarWidth, scrollbarColor: cs.scrollbarColor, gutter: l.offsetWidth - l.clientWidth, thumb: getComputedStyle(l, "::-webkit-scrollbar-thumb").backgroundColor };
    });
    note(`${mode} long list bar`, bar);
    note(`${mode} long list`, await shot(s.page, `12-long-list-bar-${mode}.png`));
    await s.ctx.close();
  }

  // 4. Phone Sort: Clear 16px, Add sort's picker.
  if (!only || only === "sort") {
    const { page, ctx } = await open("filter-builder", { dark, width: 390, height: 844, touch: true });
    const sp = preview(page, "sortBuilderStates");
    await sp.scrollIntoViewIfNeeded();
    note(`${mode} sort Clear font`, await sp.locator('[data-slot="sort-builder-clear"]').first().evaluate((b) => getComputedStyle(b).fontSize));
    const one = sp.locator('[data-slot="sort-builder"]').nth(1);
    await one.getByRole("button", { name: "Add sort" }).click();
    await page.waitForTimeout(400);
    note(`${mode} Add sort 390`, await shot(page, `13-add-sort-390-${mode}.png`, one));
    note(`${mode} Add sort focus`, await active(page));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
    note(`${mode} focus after Escape`, await active(page));
    await ctx.close();
  }
}

writeFileSync(`${OUT}/proof-log.txt`, log.join("\n") + "\n");
await browser.close();
