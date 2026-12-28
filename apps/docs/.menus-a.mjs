// H2-2 browser proof of the table menus repairs on the docs preview (test machine).
import { chromium } from "playwright";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const BASE = "http://127.0.0.1:4619/docs/components";
const OUT = "/home/mk/projects/.wt-ds-h1-shots/h1-5/menus-a";
mkdirSync(OUT, { recursive: true });
const log = [];
const note = (k, v) => {
  const line = `${k}: ${typeof v === "string" ? v : JSON.stringify(v)}`;
  log.push(line);
  console.log(line);
};
const md5 = (f) => createHash("md5").update(readFileSync(`${OUT}/${f}`)).digest("hex").slice(0, 10);
const only = process.argv[2];

const browser = await chromium.launch();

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

// Visible rows of a scroller: whole and cut.
const rowsIn = (loc, rowSel) =>
  loc.evaluate((el, rowSel) => {
    const r = el.getBoundingClientRect();
    const rows = [...el.querySelectorAll(rowSel)].map((x) => x.getBoundingClientRect()).filter((b) => b.height > 0);
    const seen = rows.filter((b) => b.bottom > r.top + 0.5 && b.top < r.bottom - 0.5);
    const whole = seen.filter((b) => b.top >= r.top - 0.5 && b.bottom <= r.bottom + 0.5).length;
    return { height: Math.round(r.height), whole, cut: seen.length - whole, sideways: el.scrollWidth - el.clientWidth, fade: getComputedStyle(el).maskImage };
  }, rowSel);

for (const dark of [false, true]) {
  const mode = dark ? "dark" : "light";
  if (!only || only === "filter") {
    const { page, ctx } = await open("add-filter-menu", { dark });
    const p = preview(page, "addFilterMenuKinds");
    await p.scrollIntoViewIfNeeded();
    const trigger = p.getByRole("button", { name: "Filter" });
    await trigger.click();
    await page.waitForTimeout(400);
    note(`${mode} filter fields`, await shot(page, `01-filter-fields-${mode}.png`));
    note(`${mode} focus on open`, await active(page));
    // 1. Focus on a field's page.
    await page.keyboard.type("own");
    await page.keyboard.press("Enter");
    await page.waitForTimeout(350);
    const a = await shot(page, `02-owner-page-opened-${mode}.png`);
    note(`${mode} owner page focus`, await active(page));
    await page.keyboard.press("ArrowDown");
    await page.waitForTimeout(150);
    const b = await shot(page, `03-owner-arrowdown-${mode}.png`);
    await page.keyboard.press("Space");
    await page.waitForTimeout(250);
    const c = await shot(page, `04-owner-space-toggled-${mode}.png`);
    const checked = await popup(page).locator('[role=option][aria-selected="true"], [role=option][aria-checked="true"]').allTextContents();
    note(`${mode} owner after Space: checked`, checked);
    note(`${mode} focus pictures differ (opened/arrow/space)`, { a, b, c, allDifferent: new Set([a, b, c]).size === 3 });
    const list = popup(page).locator('[data-slot="filter-value-options"]').first();
    if (await list.count()) note(`${mode} owner list`, await rowsIn(list, "[role=option]"));
    const hair = await popup(page).evaluate((el) => {
      const pr = el.getBoundingClientRect();
      return [...el.querySelectorAll('[data-slot="add-filter-menu-divider"], [data-slot="filter-value-divider"]')]
        .filter((d) => d.getBoundingClientRect().height > 0)
        .map((d) => { const b = d.getBoundingClientRect(); return { left: Math.round(b.left - pr.left), right: Math.round(pr.right - b.right) }; });
    });
    note(`${mode} owner page hairlines inset from panel edges`, hair);
    // Back returns to the search, on Owner.
    await popup(page).getByRole("button", { name: "Back" }).first().click();
    await page.waitForTimeout(300);
    note(`${mode} focus after Back`, await active(page));
    note(`${mode} highlighted after Back`, await popup(page).locator("[data-highlighted]").first().textContent().catch(() => "none"));
    await shot(page, `05-back-to-fields-${mode}.png`);
    // Status with tags.
    await page.keyboard.press("Escape");
    await page.waitForTimeout(250);
    if (!(await popup(page).isVisible().catch(() => false))) { await trigger.click(); await page.waitForTimeout(300); }
    await popup(page).getByRole("option", { name: /^Status/ }).click();
    await page.waitForTimeout(350);
    note(`${mode} status page`, await shot(page, `06-status-tags-${mode}.png`));
    note(`${mode} status page highlight starts on`, await popup(page).locator("[data-highlighted]").first().textContent().catch(() => "none"));
    await popup(page).getByRole("button", { name: "Back" }).first().click();
    await page.waitForTimeout(250);
    await popup(page).getByRole("option", { name: /^Priority/ }).click();
    await page.waitForTimeout(350);
    note(`${mode} priority page`, await shot(page, `07-priority-${mode}.png`));
    await popup(page).getByRole("button", { name: "Back" }).first().click();
    await page.waitForTimeout(250);
    await popup(page).getByRole("option", { name: /^Due/ }).click();
    await page.waitForTimeout(350);
    note(`${mode} due page`, await shot(page, `08-due-date-${mode}.png`));
    await popup(page).getByRole("button", { name: "Back" }).first().click();
    await page.waitForTimeout(250);
    // The head's condition picker after a click: no border.
    await popup(page).getByRole("option", { name: /^Amount/ }).click().catch(() => {});
    await page.waitForTimeout(300);
    const op = page.locator('[aria-label="Condition"], [aria-label="Operator"]').filter({ visible: true }).first();
    if (await op.count()) {
      await op.click();
      await page.waitForTimeout(250);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(250);
      note(`${mode} head condition picker border after a click`, await op.evaluate((el) => getComputedStyle(el).borderTopColor + " / " + getComputedStyle(el).borderTopWidth));
      await shot(page, `08b-amount-after-condition-click-${mode}.png`);
    } else note(`${mode} head condition picker`, "not found");
    if (await popup(page).isVisible().catch(() => false)) {
      const back = popup(page).getByRole("button", { name: "Back" }).first();
      if (await back.count()) { await back.click(); await page.waitForTimeout(250); }
    } else { await trigger.click(); await page.waitForTimeout(300); }
    // Advanced filter.
    const adv = popup(page).locator('[data-slot="add-filter-menu-advanced"]');
    const field0 = popup(page).locator('[data-slot="add-filter-menu-field"]').first();
    const align = await page.evaluate(() => {
      const f = document.querySelector('[data-slot="add-filter-menu-field"]');
      const a = document.querySelector('[data-slot="add-filter-menu-advanced"]');
      const pos = (row) => [...row.querySelectorAll("svg, span")].slice(0, 3).map((n) => { const b = n.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.width)]; });
      return { field: pos(f), advanced: pos(a), fieldH: f.getBoundingClientRect().height, advH: a.getBoundingClientRect().height, fieldRight: Math.round(f.querySelector("svg:last-of-type")?.getBoundingClientRect().right ?? 0), advRight: Math.round(a.querySelector("svg:last-of-type").getBoundingClientRect().right) };
    });
    note(`${mode} field row vs Advanced row (left,width of icon/text)`, align);
    void field0;
    await adv.click();
    await page.waitForTimeout(400);
    note(`${mode} advanced`, await shot(page, `09-advanced-${mode}.png`));
    const seg = await page.evaluate(() => {
      const el = document.querySelector('[aria-label="Match type"]');
      if (!el) return "none";
      const items = [...el.querySelectorAll("button")].map((b) => ({ t: b.textContent, h: b.getBoundingClientRect().height, pressed: b.getAttribute("aria-pressed"), color: getComputedStyle(b).color, bg: getComputedStyle(b).backgroundColor }));
      return { h: el.getBoundingClientRect().height, bg: getComputedStyle(el).backgroundColor, items };
    }).catch((e) => "none: " + e.message.slice(0, 60));
    note(`${mode} Match switch`, seg);
    const editors = await popup(page).evaluate((el) => [...el.querySelectorAll('[data-slot="filter-builder-row"], [data-slot=filter-builder-condition]')].map((r) => [...r.querySelectorAll("button, input")].filter((c) => c.getBoundingClientRect().height > 0).map((c) => { const b = c.getBoundingClientRect(); return `${Math.round(b.height)}h@${Math.round(b.right)}`; })));
    note(`${mode} advanced row controls (height@right edge)`, editors);
    // Many conditions: add until it scrolls.
    for (let i = 0; i < 16; i++) {
      const add = popup(page).getByRole("button", { name: "Add condition" });
      if (!(await add.isEnabled().catch(() => false))) break;
      await add.click();
      await page.waitForTimeout(150);
    }
    await page.waitForTimeout(300);
    const scroll = await popup(page).evaluate((el) => {
      const rows = el.querySelector('[data-slot="filter-builder-rows"]');
      const head = el.querySelector('[data-slot="filter-builder-head"]');
      const foot = el.querySelector('[data-slot="filter-builder-foot"]');
      const pr = el.getBoundingClientRect();
      const inView = (n) => { if (!n) return null; const b = n.getBoundingClientRect(); return b.top >= pr.top - 1 && b.bottom <= pr.bottom + 1; };
      const a = document.activeElement;
      const ab = a?.getBoundingClientRect(), rb = rows?.getBoundingClientRect();
      return { rowsScroll: rows ? rows.scrollHeight - rows.clientHeight : null, scrollTop: rows?.scrollTop, headInView: inView(head), footInView: inView(foot), focusInRowsView: ab && rb ? ab.top >= rb.top - 1 && ab.bottom <= rb.bottom + 1 : null, focus: a?.getAttribute("aria-label") };
    });
    note(`${mode} advanced with many conditions`, scroll);
    note(`${mode} advanced many`, await shot(page, `10-advanced-many-${mode}.png`));
    await ctx.close();
  }

  if (!only || only === "states") {
    const { page, ctx } = await open("add-filter-menu", { dark });
    const p = preview(page, "addFilterMenuStates");
    await p.scrollIntoViewIfNeeded();
    for (const [name, file] of [["Filter · loading", "11-owner-loading"], ["Filter · load failed", "11b-owner-failed"], ["Filter · 50 fields", "12-fields-50"]]) {
      await p.getByRole("button", { name }).click();
      await page.waitForTimeout(450);
      if (name !== "Filter · 50 fields") {
        await page.getByRole("option", { name: /^Owner/ }).click();
        await page.waitForTimeout(400);
        note(`${mode} ${name} owner page height`, await popup(page).evaluate((el) => Math.round(el.getBoundingClientRect().height)));
      }
      note(`${mode} ${name}`, await shot(page, `${file}-${mode}.png`));
      const list = popup(page).locator('[data-slot="add-filter-menu-list"]').first();
      if (await list.count()) note(`${mode} ${name} list`, await rowsIn(list, "[role=option]"));
      const gap = await page.evaluate(() => {
        const vis = (sel) => [...document.querySelectorAll(sel)].find((n) => n.getBoundingClientRect().height > 0);
        const s = vis('[data-slot="panel-search"], [data-slot="filter-value-search"]');
        const r = vis('[data-slot="add-filter-menu-field"], [data-slot="filter-value-option"], [data-slot="option-skeleton"]');
        return s && r ? Math.round(r.getBoundingClientRect().top - s.getBoundingClientRect().bottom) : null;
      });
      note(`${mode} ${name} gap under search`, gap);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(250);
    }
    await ctx.close();
  }

  if (!only || only === "ss") {
    const { page, ctx } = await open("searchable-select", { dark });
    const p = preview(page, "searchableSelectRowCounts");
    await p.scrollIntoViewIfNeeded();
    const heights = {};
    for (const [label, file] of [["50 rows", "13-ss-50"], ["Loading", "14-ss-loading"], ["Load failed", "15-ss-failed"], ["10 rows", "16-ss-10"]]) {
      const t0 = Date.now();
      await p.getByRole("combobox", { name: label }).or(p.getByText(label, { exact: true })).first().click();
      // first frame: as soon as the panel is attached
      await popup(page).waitFor({ timeout: 5000 });
      const first = await popup(page).evaluate((el) => ({ h: Math.round(el.getBoundingClientRect().height), search: !!el.querySelector("input") }));
      await page.waitForTimeout(400);
      const settled = await popup(page).evaluate((el) => ({ h: Math.round(el.getBoundingClientRect().height), search: !!el.querySelector("input"), text: el.innerText.slice(0, 80).replace(/\n/g, " | ") }));
      heights[label] = { first, settled, ms: Date.now() - t0 };
      note(`${mode} SearchableSelect ${label}`, heights[label]);
      const list = popup(page).locator('[data-slot="combobox-list"], [role=listbox]').first();
      if (await list.count()) note(`${mode} SearchableSelect ${label} list`, await rowsIn(list, "[role=option], [data-slot=skeleton]"));
      note(`${mode} ss ${label}`, await shot(page, `${file}-${mode}.png`));
      await page.keyboard.press("Escape");
      await page.waitForTimeout(250);
    }
    // Opening on a chosen value far down: choose row 37 in 50 rows, reopen.
    await p.getByText("50 rows", { exact: true }).first().click();
    await page.waitForTimeout(300);
    const o37 = page.getByRole("option", { name: "Repository 37", exact: true });
    await o37.scrollIntoViewIfNeeded();
    await o37.click();
    await page.waitForTimeout(400);
    note(`${mode} trigger after choosing 37`, await p.locator("button").nth(2).innerText().catch(() => "?"));
    await p.locator("button").nth(2).click();
    await page.waitForTimeout(450);
    const list = popup(page).locator('[data-slot="combobox-list"], [role=listbox]').first();
    note(`${mode} SearchableSelect reopened on a chosen value`, await rowsIn(list, "[role=option]"));
    note(`${mode} ss reopened`, await shot(page, `17-ss-reopened-chosen-${mode}.png`));
    await ctx.close();
  }

  if (!only || only === "select") {
    // A plain Select with 16 options that opens over its trigger.
    const { page, ctx } = await open("select", { dark });
    const found = await page.evaluate(() => [...document.querySelectorAll("[data-vrt-preview]")].map((n) => n.getAttribute("data-vrt-preview")));
    note(`${mode} select previews`, found);
    const triggers = page.locator('[data-slot="select-trigger"]');
    const n = await triggers.count();
    let best = null;
    for (let i = 0; i < n && i < 40; i++) {
      const t = triggers.nth(i);
      if (!(await t.isVisible()) || !(await t.isEnabled())) continue;
      await t.scrollIntoViewIfNeeded();
      await t.click();
      await page.waitForTimeout(300);
      const list = page.locator('[data-slot="select-content"] [role=listbox], [data-slot="select-list"]').filter({ visible: true }).first();
      const count = await page.locator("[role=option]").filter({ visible: true }).count().catch(() => 0);
      const total = await page.locator('[data-slot="select-content"]').filter({ visible: true }).locator("[role=option]").count().catch(() => 0);
      if (total > 10 && (await list.count())) {
        best = { i, total, ...(await rowsIn(list, "[role=option]")) };
        note(`${mode} plain Select with ${total} options`, best);
        await shot(page, `18-select-long-${mode}.png`);
        // Choose the 13th option, reopen: the list opens on it at a whole row.
        const o = page.locator('[data-slot="select-content"]').filter({ visible: true }).locator("[role=option]").nth(12);
        const name = (await o.innerText()).trim();
        await o.scrollIntoViewIfNeeded();
        await o.click();
        await page.waitForTimeout(350);
        await t.click();
        await page.waitForTimeout(400);
        const list2 = page.locator('[data-slot="select-content"] [role=listbox], [data-slot="select-list"]').filter({ visible: true }).first();
        note(`${mode} plain Select reopened on "${name}"`, { trigger: (await t.innerText()).trim(), ...(await rowsIn(list2, "[role=option]")), highlighted: await page.locator('[data-slot="select-content"] [data-highlighted], [data-slot="select-content"] [aria-selected=true]').first().innerText().catch(() => "?") });
        await shot(page, `18b-select-reopened-${mode}.png`);
        await page.keyboard.press("Escape");
        break;
      }
      void count;
      await page.keyboard.press("Escape");
      await page.waitForTimeout(150);
    }
    if (!best) note(`${mode} plain Select`, "no preview with more than ten options found");
    await ctx.close();
  }

  if (!only || only === "builder") {
    const { page, ctx } = await open("filter-builder", { dark });
    for (const [name, file] of [["filterBuilderConditionList", "19-condition-list"], ["sortBuilderStates", "20-sort-states"]]) {
      const p = preview(page, name);
      await p.scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
      note(`${mode} ${name}`, await shot(page, `${file}-${mode}.png`, p));
    }
    note(`${mode} group tile colour`, await preview(page, "filterBuilderConditionList").evaluate((el) => { const g = el.querySelector('[data-slot="filter-builder-group"][data-depth="2"]'); return g ? getComputedStyle(g).backgroundColor : "none"; }));
    const sorts = preview(page, "sortBuilderStates");
    const geo = await sorts.evaluate((el) => {
      const rows = [...el.querySelectorAll('[data-slot="sortable-list-item"]')].map((r) => Math.round(r.getBoundingClientRect().top));
      const x = el.querySelector('[data-slot="sort-builder-remove"]');
      const xs = x ? { box: Math.round(x.getBoundingClientRect().height), icon: Math.round(x.querySelector("svg").getBoundingClientRect().width) } : null;
      const dirs = [...el.querySelectorAll('[data-slot="sort-builder-direction"]')].map((d) => d.textContent);
      return { rowTops: rows, remove: xs, directions: dirs };
    });
    note(`${mode} sort geometry`, geo);
    // Focus to the direction after Add sort (first panel).
    const p1 = sorts.locator("> * > *").first();
    const addSort = sorts.getByRole("button", { name: "Add sort" }).first();
    if (await addSort.count()) {
      await addSort.click();
      await page.waitForTimeout(300);
      await page.keyboard.press("Enter").catch(() => {});
    } else {
      await sorts.getByRole("option").first().click();
    }
    await page.waitForTimeout(350);
    note(`${mode} focus after first sort`, await active(page));
    void p1;
    await ctx.close();
  }

  if (!only || only === "phone") {
    const { page, ctx } = await open("filter-builder", { dark, width: 390, height: 844, touch: true });
    const p = preview(page, "filterBuilderNarrow");
    await p.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    note(`${mode} narrow summary`, await shot(page, `21-narrow-summary-${mode}.png`, p));
    const groupNames = await p.evaluate((el) => [...el.querySelectorAll("span.text-muted-foreground")].map((s) => s.textContent).filter((t) => /Match/.test(t)));
    note(`${mode} narrow group names`, groupNames);
    await p.locator('[data-slot="filter-builder-summary"]').first().click();
    await page.waitForTimeout(300);
    note(`${mode} narrow edit page`, await shot(page, `22-narrow-edit-${mode}.png`, p));
    const rows = await p.evaluate((el) => [...el.querySelectorAll('[data-slot="filter-builder-edit-row"], [data-slot="filter-builder-edit-remove"]')].map((r) => ({ t: r.innerText.replace(/\n/g, " | "), h: Math.round(r.getBoundingClientRect().height), fs: getComputedStyle(r).fontSize, color: getComputedStyle(r).color, icon: r.querySelector("svg") ? getComputedStyle(r.querySelector("svg")).color : null })));
    note(`${mode} narrow edit rows`, rows);
    await p.locator('[data-slot="filter-builder-edit-row"][data-step="operator"]').click();
    await page.waitForTimeout(300);
    note(`${mode} narrow operator page`, await shot(page, `23-narrow-operator-${mode}.png`, p));
    await p.getByRole("menuitemradio").last().click();
    await page.waitForTimeout(300);
    note(`${mode} narrow after choosing operator`, await p.locator('[data-slot="filter-builder-edit-row"]').allInnerTexts());
    await ctx.close();
    // Sort at 390 and several choices at 390.
    const s = await open("filter-builder", { dark, width: 390, height: 844, touch: true });
    const sp = preview(s.page, "sortBuilderStates");
    await sp.scrollIntoViewIfNeeded();
    note(`${mode} sort 390`, await shot(s.page, `24-sort-390-${mode}.png`, sp));
    const sgeo = await sp.evaluate((el) => {
      const r = el.querySelector('[data-slot="sort-builder-field"] span');
      const x = el.querySelector('[data-slot="sort-builder-remove"]');
      const add = [...el.querySelectorAll("button")].find((b) => /Add sort/.test(b.textContent));
      const item = el.querySelector('[data-slot="sortable-list-item"]');
      return { row: item && Math.round(item.getBoundingClientRect().height), rowFont: r && getComputedStyle(r).fontSize, x: x && [Math.round(x.getBoundingClientRect().height), Math.round(x.querySelector("svg").getBoundingClientRect().width)], add: add && [Math.round(add.getBoundingClientRect().height), getComputedStyle(add).fontSize, Math.round(add.querySelector("svg").getBoundingClientRect().width)] };
    });
    note(`${mode} sort 390 sizes (row, x [box, icon], add [h, font, plus])`, sgeo);
    await s.ctx.close();
    const f = await open("add-filter-menu", { dark, width: 390, height: 844, touch: true });
    const fp = preview(f.page, "addFilterMenuKinds");
    await fp.scrollIntoViewIfNeeded();
    await fp.getByRole("button", { name: "Filter" }).click();
    await f.page.waitForTimeout(500);
    note(`${mode} filter 390`, await shot(f.page, `25-filter-390-${mode}.png`, f.page.locator("body")));
    await f.page.getByRole("option", { name: /^Owner/ }).click();
    await f.page.waitForTimeout(400);
    const opts = f.page.locator('[data-slot="filter-value-options"] [role=option]');
    for (const i of [1, 2]) await opts.nth(i).click().catch(() => {});
    await f.page.waitForTimeout(300);
    note(`${mode} several choices 390`, await shot(f.page, `26-several-390-${mode}.png`, f.page.locator("body")));
    await f.ctx.close();
  }
}

writeFileSync(`${OUT}/proof-log.txt`, log.join("\n") + "\n");
await browser.close();
