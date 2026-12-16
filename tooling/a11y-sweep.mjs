#!/usr/bin/env node
// One accessibility sweep over every docs preview (DOC-13): axe-core in real Chromium, on the
// compiled CSS, in light and dark, at rest and with each preview's layers opened.
//
//   node tooling/a11y-sweep.mjs                          serve apps/docs/out (built if missing) and sweep it
//   node tooling/a11y-sweep.mjs --base http://localhost:4320   sweep a running docs server (dev or export)
//   node tooling/a11y-sweep.mjs --only button,dialog     only these page slugs (last path segment or full path)
//   node tooling/a11y-sweep.mjs --json report.json       also write every finding as JSON
//   node tooling/a11y-sweep.mjs --self-test              prove a serious violation fails and a clean page passes
//   Tuning: --concurrency <n> (pages at once, default 4), --max-open <n> (layers opened per page and
//   theme, default 24; a page that reaches it is named in the report).
//
// WHAT IT CHECKS. Every page under /docs/{components,blocks,foundations,utilities} that shows a
// preview, derived from apps/docs/content/docs/**: its frontmatter `preview` (the hero) and every
// `<ComponentPreview name>` are the page's inventory, and a page whose scanned frames miss any of
// them — or that yields no frame at all — fails, so a preview that never rendered never passes. On each page, in light (`colorScheme: light`) and then dark (`colorScheme:
// dark`; next-themes is on `system`, so the media change sets `html.dark`), axe runs once over every
// `[data-vrt-preview]` frame (the docs shell is out of scope). Then, per theme and capped at
// `--max-open`, each closed trigger inside a frame (`[aria-haspopup]`, `[aria-expanded=false]`,
// `[data-slot$=-trigger]`) is clicked; a newly visible dialog, alertdialog, menu, listbox or tooltip is
// scanned on its own, then closed with Escape. Inline disclosures (a trigger that opens no layer) are
// clicked and left open, and the frames are scanned again once every trigger has been tried
// (state `expanded`; a finding the rest scan already reported is not repeated).
//
// THE AXE CONFIG is the one the retired per-test helper used (`packages/ui/test/a11y.ts`): WCAG 2.0,
// 2.1 and 2.2 A/AA tags, Base UI's WebKit focus guards excluded, `target-size` off. `color-contrast`
// is ON here: the helper switched it off only because its harness had no CSS. `target-size` stays off
// for a reason that holds on the compiled site too: our controls meet the 24px floor with an
// invisible `::after` hit area (A11Y-2, A11Y-24), and axe measures the element's own box, never a
// pseudo-element, so it reports every 16px checkbox whose real target is 40×32. The floor is judged
// in the Sonnet preview pass (design.md § Accessibility).
//
// SEVERITY. `serious` and `critical` fail the run (exit 1); `moderate` and `minor` print as warnings.
// No retries: a page that fails to load is itself a failure, so nothing is hidden by trying again.
//
// ALLOWLIST. Two short lists, each entry with its reason: `EXCLUDE` (nodes axe never scans: framework
// machinery only, never a consumer-owned element) and `SKIP_NODES` (one rule dropped inside, or around, one
// context, where axe cannot see what makes the node pass). Add to either only with the same evidence.

import { spawn } from "node:child_process";
import {
  createReadStream,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { extname, join, relative, resolve, sep } from "node:path";
import { ROOT } from "./lib/fs.mjs";

const DOCS = join(ROOT, "apps/docs");
const OUT = join(DOCS, "out");
const CONTENT = join(DOCS, "content/docs");
const SECTIONS = ["components", "blocks", "foundations", "utilities"];

const AXE_PATH = createRequire(join(ROOT, "packages/ui/package.json")).resolve(
  "axe-core/axe.min.js",
);

const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/** Nodes axe never scans. Framework machinery only. */
const EXCLUDE = [
  // Base UI's focus-trap sentinels: visually hidden, given role=button only in WebKit so VoiceOver can
  // activate the trap; they are not application commands (same exclusion as packages/ui/test/a11y.ts).
  "[data-base-ui-focus-guard]",
];

/**
 * Rule-scoped exclusions: a finding of rule `<id>` is dropped when its node sits `within` the
 * selector, or is `containing` it. Only where axe cannot see what makes the node pass.
 */
const SKIP_NODES = {
  // A scroller inside an editable rich-text root (Tiptap's `contenteditable="true"`), or one that
  // holds the editable root (TextEdit's `max-h` content box, the chat composer's), is reached by the
  // text caret: moving it scrolls the box. axe counts an editable root as focusable only when it is
  // the scroller itself, never as focusable content inside it (axe 4.13 `focusable-content` tests
  // tab order alone). Read-only, the same scroller holds no editable root, is still checked, and
  // must be a tab stop (A11Y-6).
  "scrollable-region-focusable": {
    within: '[contenteditable="true"]',
    containing: '[contenteditable="true"]',
  },
};

const FRAME = "[data-vrt-preview]";
const TRIGGER = [
  '[aria-haspopup]:not([aria-haspopup="false"])',
  '[aria-expanded="false"]',
  '[data-slot$="-trigger"]:not([aria-expanded="true"])',
].join(", ");
const LAYER = [
  '[role="dialog"]',
  '[role="alertdialog"]',
  '[role="menu"]',
  '[role="listbox"]',
  '[role="tooltip"]',
].join(", ");

const FAILING = new Set(["serious", "critical"]);

// ── arguments ───────────────────────────────────────────────────────────────────────────────────
function parseArgs(argv) {
  const opts = {
    base: null,
    only: null,
    json: null,
    selfTest: false,
    concurrency: 4,
    maxOpen: 24,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const value = () => {
      const v = argv[++i];
      if (v === undefined) usage(`${arg} needs a value`);
      return v;
    };
    if (arg === "--base") opts.base = value().replace(/\/$/, "");
    else if (arg === "--only")
      opts.only = value()
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
    else if (arg === "--json") opts.json = resolve(value());
    else if (arg === "--self-test") opts.selfTest = true;
    else if (arg === "--concurrency") opts.concurrency = Number(value());
    else if (arg === "--max-open") opts.maxOpen = Number(value());
    else if (arg === "--help" || arg === "-h") usage();
    else usage(`unknown argument ${arg}`);
  }
  if (!(opts.concurrency >= 1) || !(opts.maxOpen >= 0))
    usage("--concurrency must be ≥1 and --max-open ≥0");
  return opts;
}

function usage(error) {
  const text = `usage: node tooling/a11y-sweep.mjs [--base <url>] [--only <slug,…>] [--json <file>]
                                [--concurrency <n>] [--max-open <n>] [--self-test]`;
  if (error) {
    console.error(`a11y-sweep: ${error}\n${text}`);
    process.exit(2);
  }
  console.log(text);
  process.exit(0);
}

// ── routes ──────────────────────────────────────────────────────────────────────────────────────
function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, out);
    else if (name.endsWith(".mdx")) out.push(path);
  }
  return out;
}

/** Every docs route in the swept sections, sorted, from the MDX content tree. */
export function docsRoutes() {
  const routes = [];
  for (const section of SECTIONS) {
    const dir = join(CONTENT, section);
    if (!existsSync(dir)) continue;
    for (const file of walk(dir)) {
      const rel = relative(CONTENT, file).split(sep).join("/");
      const path = rel.replace(/\.mdx$/, "").replace(/(^|\/)index$/, "");
      routes.push(`/docs/${path}`);
    }
  }
  return [...new Set(routes)].sort();
}

/**
 * The previews each swept page must show: its frontmatter `preview` (the hero) and every
 * `<ComponentPreview name="…">`. Route → names; a page with none is not swept (it has no frame).
 */
export function previewInventory() {
  const inventory = new Map();
  for (const section of SECTIONS) {
    const dir = join(CONTENT, section);
    if (!existsSync(dir)) continue;
    for (const file of walk(dir)) {
      const rel = relative(CONTENT, file).split(sep).join("/");
      const route = `/docs/${rel.replace(/\.mdx$/, "").replace(/(^|\/)index$/, "")}`;
      const source = readFileSync(file, "utf8").replace(
        /^```[\s\S]*?^```/gm,
        "",
      );
      const names = new Set();
      const hero =
        /^---\n[\s\S]*?^preview:\s*["']?([\w-]+)["']?\s*$[\s\S]*?^---/m.exec(
          source,
        );
      if (hero) names.add(hero[1]);
      for (const m of source.matchAll(
        /<ComponentPreview\b[^>]*?\bname=["']([^"']+)["']/g,
      ))
        names.add(m[1]);
      inventory.set(route, names);
    }
  }
  return inventory;
}

function filterRoutes(routes, only) {
  if (!only) return routes;
  const picked = routes.filter((route) =>
    only.some(
      (slug) =>
        route === slug ||
        route.endsWith(`/${slug.replace(/^\/+/, "")}`) ||
        route.split("/").at(-1) === slug,
    ),
  );
  const missed = only.filter(
    (slug) =>
      !picked.some(
        (route) =>
          route.endsWith(`/${slug.replace(/^\/+/, "")}`) ||
          route.split("/").at(-1) === slug,
      ),
  );
  if (missed.length) usage(`--only matched no page for: ${missed.join(", ")}`);
  return picked;
}

// ── the static server ───────────────────────────────────────────────────────────────────────────
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".xml": "application/xml",
  ".webmanifest": "application/manifest+json",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

/** A tiny static server for a Next export: `/a/b` resolves to `a/b`, `a/b.html` or `a/b/index.html`. */
export function serveDir(dir) {
  const root = resolve(dir);
  const server = createServer((req, res) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url, "http://x").pathname);
    } catch {
      res.writeHead(400).end();
      return;
    }
    const base = resolve(root, `.${pathname}`);
    if (base !== root && !base.startsWith(root + sep)) {
      res.writeHead(403).end();
      return;
    }
    const candidates = [base, `${base}.html`, join(base, "index.html")];
    const file = candidates.find((p) => existsSync(p) && statSync(p).isFile());
    if (!file) {
      const notFound = join(root, "404.html");
      res.writeHead(404, { "content-type": MIME[".html"] });
      if (existsSync(notFound)) createReadStream(notFound).pipe(res);
      else res.end("not found");
      return;
    }
    res.writeHead(200, {
      "content-type": MIME[extname(file)] ?? "application/octet-stream",
    });
    createReadStream(file).pipe(res);
  });
  return new Promise((done, fail) => {
    server.once("error", fail);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      done({ url: `http://127.0.0.1:${port}`, close: () => server.close() });
    });
  });
}

function run(argv, env) {
  return new Promise((done) => {
    const child = spawn(argv[0], argv.slice(1), {
      cwd: ROOT,
      stdio: "inherit",
      env: { ...process.env, ...env },
    });
    child.on("close", (code) => done(code ?? 1));
    child.on("error", () => done(2));
  });
}

// ── the sweep ───────────────────────────────────────────────────────────────────────────────────

/** Runs axe in the page over `include` (selectors or the marked layer) and returns its violations. */
async function axeRun(page, include) {
  return page.evaluate(
    async ({ include, exclude, tags, skipNodes }) => {
      const context = {
        include: include.map((s) => [s]),
        exclude: exclude.map((s) => [s]),
      };
      const results = await window.axe.run(context, {
        runOnly: { type: "tag", values: tags },
        resultTypes: ["violations"],
        rules: { "target-size": { enabled: false } },
      });
      const nodeOf = (n) => {
        try {
          return document.querySelector(n.target.at(-1));
        } catch {
          return null; // a shadow or iframe target
        }
      };
      return results.violations
        .map((v) => ({
          id: v.id,
          impact: v.impact,
          help: v.help,
          helpUrl: v.helpUrl.replace(/\?.*$/, ""),
          nodes: v.nodes
            .filter((n) => {
              const skip = skipNodes[v.id];
              const node = nodeOf(n);
              if (!skip || !node) return true;
              return !(
                (skip.within && node.closest(skip.within)) ||
                (skip.containing && node.querySelector(skip.containing))
              );
            })
            .map((n) => ({
              target: n.target.join(" > "),
              frame:
                nodeOf(n)
                  ?.closest("[data-vrt-preview]")
                  ?.getAttribute("data-vrt-preview") ?? null,
              html: n.html.slice(0, 300),
              summary: n.failureSummary ?? "",
            })),
        }))
        .filter((v) => v.nodes.length > 0);
    },
    { include, exclude: EXCLUDE, tags: AXE_TAGS, skipNodes: SKIP_NODES },
  );
}

async function ensureAxe(page) {
  const loaded = await page.evaluate(() => typeof window.axe === "object");
  if (!loaded) await page.addScriptTag({ path: AXE_PATH });
}

async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((r) =>
      requestAnimationFrame(() => requestAnimationFrame(r)),
    );
  });
}

/** Visible layers right now, as stable indices into document.querySelectorAll(LAYER). */
async function visibleLayers(page) {
  return page.evaluate((sel) => {
    const out = [];
    document.querySelectorAll(sel).forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const style = getComputedStyle(el);
      if (r.width > 0 && r.height > 0 && style.visibility !== "hidden")
        out.push(i);
    });
    return out;
  }, LAYER);
}

async function sweepTheme(page, route, theme, opts, record) {
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await page.waitForFunction(
    (dark) => document.documentElement.classList.contains("dark") === dark,
    theme === "dark",
    { timeout: 10_000 },
  );
  await settle(page);
  await ensureAxe(page);

  const names = await page
    .locator(FRAME)
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-vrt-preview")));
  const frames = names.length;
  // Zero frames is a page that never rendered its previews, not a clean one.
  if (frames === 0) throw new Error(`${theme}: no preview frame rendered`);
  const missing = [...(opts.expected?.get(route) ?? [])].filter(
    (name) => !names.includes(name),
  );
  if (missing.length)
    throw new Error(`${theme}: preview frames missing: ${missing.join(", ")}`);
  const atRest = new Set();
  for (const v of await axeRun(page, [FRAME]))
    for (const node of v.nodes) {
      atRest.add(`${v.id}\u0000${node.target}`);
      record({ route, theme, state: "rest", v, node });
    }

  if (opts.maxOpen === 0) return { frames, opened: 0, capped: false };

  // Mark the candidate triggers once, in document order, so each one is addressed stably even as
  // the DOM changes while layers open and close.
  const triggers = await page.evaluate(
    ({ frame, trigger }) => {
      let n = 0;
      for (const f of document.querySelectorAll(frame))
        for (const el of f.querySelectorAll(trigger)) {
          if (
            el.closest("[inert]") ||
            el.matches(":disabled,[aria-disabled=true],[data-disabled]")
          )
            continue;
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          el.setAttribute("data-a11y-sweep-trigger", String(n++));
        }
      return n;
    },
    { frame: FRAME, trigger: TRIGGER },
  );

  // One cap keeps a page bounded: layers opened. An inline disclosure is recognised as soon as it
  // reports itself expanded, so trying one costs a frame or two, not the layer wait.
  let opened = 0;
  let expanded = 0;
  let i = 0;
  for (; i < triggers && opened < opts.maxOpen; i++) {
    const trigger = page.locator(`[data-a11y-sweep-trigger="${i}"]`);
    if ((await trigger.count()) === 0) continue;
    const before = new Set(await visibleLayers(page));
    try {
      await trigger.scrollIntoViewIfNeeded({ timeout: 2_000 });
      await trigger.click({ timeout: 2_000 });
    } catch {
      continue; // covered or detached: not a layer this pass can reach
    }
    let fresh = [];
    let inline = false;
    const started = Date.now();
    while (Date.now() < started + 1_500) {
      fresh = (await visibleLayers(page)).filter((i) => !before.has(i));
      if (fresh.length) break;
      // Expanded with no popup declared, and still no layer after a moment: inline content.
      inline =
        Date.now() - started >= 150 &&
        (await trigger
          .evaluate(
            (el) =>
              el.getAttribute("aria-expanded") === "true" &&
              [null, "false"].includes(el.getAttribute("aria-haspopup")),
            undefined,
            { timeout: 200 },
          )
          .catch(() => false));
      if (inline) break;
      await page.waitForTimeout(50);
    }
    if (!fresh.length) {
      if (inline) expanded++; // left open: the frames are scanned again after the last trigger
      continue;
    }
    opened++;
    await settle(page);
    // The trigger can unmount once its layer opens (a menu that replaces it): name it if it is
    // still there, and never wait on it.
    const { name, frame } = await trigger
      .evaluate(
        (el) => ({
          name: (
            el.getAttribute("aria-label") ||
            el.textContent ||
            el.getAttribute("data-slot") ||
            ""
          )
            .trim()
            .slice(0, 40),
          frame:
            el
              .closest("[data-vrt-preview]")
              ?.getAttribute("data-vrt-preview") ?? null,
        }),
        undefined,
        { timeout: 1_000 },
      )
      .catch(() => ({ name: "", frame: null }));
    await page.evaluate(
      ({ sel, idx }) => {
        const all = document.querySelectorAll(sel);
        for (const i of idx) all[i].setAttribute("data-a11y-sweep-layer", "");
      },
      { sel: LAYER, idx: fresh },
    );
    for (const v of await axeRun(page, ["[data-a11y-sweep-layer]"]))
      for (const node of v.nodes)
        record({
          route,
          theme,
          state: `open: ${name || `trigger ${i}`}`,
          v,
          node: { ...node, frame: node.frame ?? frame },
        });
    await page.evaluate(() =>
      document
        .querySelectorAll("[data-a11y-sweep-layer]")
        .forEach((el) => el.removeAttribute("data-a11y-sweep-layer")),
    );
    await page.keyboard.press("Escape");
    // A nested layer can need a second Escape; anything still open after that is reported as a
    // stuck layer by reloading, so the next trigger starts from rest.
    for (let attempt = 0; attempt < 2; attempt++) {
      await page.waitForTimeout(100);
      const still = (await visibleLayers(page)).filter((i) => !before.has(i));
      if (!still.length) break;
      await page.keyboard.press("Escape");
    }
  }
  if (expanded) {
    await settle(page);
    for (const v of await axeRun(page, [FRAME]))
      for (const node of v.nodes)
        if (!atRest.has(`${v.id}\u0000${node.target}`))
          record({ route, theme, state: "expanded", v, node });
  }
  return { frames, opened, expanded, capped: i < triggers };
}

async function sweepRoute(context, base, route, opts, record) {
  const page = await context.newPage();
  try {
    const response = await page.goto(`${base}${route}`, {
      waitUntil: "load",
      timeout: 60_000,
    });
    if (!response || response.status() >= 400)
      throw new Error(`HTTP ${response?.status() ?? "no response"}`);
    await page
      .waitForLoadState("networkidle", { timeout: 15_000 })
      .catch(() => {});
    const light = await sweepTheme(page, route, "light", opts, record);
    // Reload between themes so the dark pass starts from rest, not from layers the light pass opened.
    if (opts.maxOpen > 0) {
      await page.reload({ waitUntil: "load" });
      await page
        .waitForLoadState("networkidle", { timeout: 15_000 })
        .catch(() => {});
    }
    const dark = await sweepTheme(page, route, "dark", opts, record);
    return {
      route,
      frames: light.frames,
      opened: light.opened + dark.opened,
      expanded: (light.expanded ?? 0) + (dark.expanded ?? 0),
      capped: light.capped || dark.capped,
    };
  } finally {
    await page.close();
  }
}

/** Sweeps `routes` on `base`; returns { findings, pages, errors }. */
export async function sweep(base, routes, opts) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  const findings = [];
  const pages = [];
  const errors = [];
  const record = ({ route, theme, state, v, node }) =>
    findings.push({
      route,
      theme,
      state,
      frame: node.frame,
      rule: v.id,
      impact: v.impact,
      help: v.help,
      helpUrl: v.helpUrl,
      target: node.target,
      html: node.html,
      summary: node.summary,
    });
  try {
    const queue = [...routes];
    const workers = Array.from(
      { length: Math.min(opts.concurrency, queue.length) },
      async () => {
        const context = await browser.newContext({
          viewport: { width: 1280, height: 900 },
          reducedMotion: "reduce",
          colorScheme: "light",
        });
        try {
          while (queue.length) {
            const route = queue.shift();
            try {
              pages.push(await sweepRoute(context, base, route, opts, record));
            } catch (error) {
              errors.push({
                route,
                error: String(error?.message ?? error).split("\n")[0],
              });
            }
          }
        } finally {
          await context.close();
        }
      },
    );
    await Promise.all(workers);
  } finally {
    await browser.close();
  }
  const order = (a, b) =>
    a.route.localeCompare(b.route) ||
    a.theme.localeCompare(b.theme) ||
    a.state.localeCompare(b.state) ||
    a.rule.localeCompare(b.rule) ||
    a.target.localeCompare(b.target);
  findings.sort(order);
  pages.sort((a, b) => a.route.localeCompare(b.route));
  errors.sort((a, b) => a.route.localeCompare(b.route));
  return { findings, pages, errors };
}

// ── the report ──────────────────────────────────────────────────────────────────────────────────
function report({ findings, pages, errors }, seconds) {
  const failing = findings.filter((f) => FAILING.has(f.impact));
  const warnings = findings.filter((f) => !FAILING.has(f.impact));
  const line = (f) =>
    `  ${f.route} [${f.theme}] ${f.frame ?? "-"} (${f.state}) ${f.rule} ${f.impact}\n      ${f.target}\n      ${f.helpUrl}`;
  if (warnings.length) {
    console.log(`\nWarnings (moderate/minor): ${warnings.length}`);
    for (const f of warnings) console.log(line(f));
  }
  if (failing.length) {
    console.error(`\nViolations (serious/critical): ${failing.length}`);
    for (const f of failing) console.error(line(f));
  }
  if (errors.length) {
    console.error(`\nPages that could not be swept: ${errors.length}`);
    for (const e of errors) console.error(`  ${e.route}: ${e.error}`);
  }
  const byRule = new Map();
  for (const f of findings) {
    const key = `${f.rule} (${f.impact})`;
    byRule.set(key, (byRule.get(key) ?? 0) + 1);
  }
  if (byRule.size) {
    console.log("\nBy rule:");
    for (const [key, n] of [...byRule].sort((a, b) => b[1] - a[1]))
      console.log(`  ${String(n).padStart(4)}  ${key}`);
  }
  const frames = pages.reduce((n, p) => n + p.frames, 0);
  const opened = pages.reduce((n, p) => n + p.opened, 0);
  const expanded = pages.reduce((n, p) => n + (p.expanded ?? 0), 0);
  const capped = pages.filter((p) => p.capped).map((p) => p.route);
  if (capped.length)
    console.log(
      `\nPages that reached --max-open before their last trigger: ${capped.length}\n  ${capped.join("\n  ")}`,
    );
  console.log(
    `\na11y-sweep: ${pages.length} pages, ${frames} preview frames × 2 themes, ${opened} layers opened, ` +
      `${expanded} inline disclosures expanded and rescanned; ` +
      `${failing.length} serious/critical, ${warnings.length} moderate/minor, ${errors.length} page errors in ${seconds}s`,
  );
  return failing.length === 0 && errors.length === 0;
}

// ── self-test ───────────────────────────────────────────────────────────────────────────────────
const FIXTURE_HEAD = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>fixture</title>
<style>body{font:16px sans-serif;background:#fff;color:#111}.dark body{background:#000;color:#eee}
[role=dialog]{position:fixed;top:40px;left:40px;width:200px;height:100px;background:#fff;color:#111}</style>
<script>
  const m = matchMedia("(prefers-color-scheme: dark)");
  const apply = () => document.documentElement.classList.toggle("dark", m.matches);
  apply(); m.addEventListener("change", apply);
</script></head><body><main>`;
const FIXTURES = {
  // Clean, with a trigger that opens a correctly named dialog.
  "clean.html": `<div data-vrt-preview="clean"><button type="button" aria-haspopup="dialog"
    onclick="document.getElementById('d').hidden=false" style="padding:8px">Open</button>
    <div id="d" role="dialog" aria-label="Settings" hidden><p>Body</p></div></div>`,
  // A nameless button at rest: axe's button-name, critical.
  "rest.html": `<div data-vrt-preview="rest"><button type="button" style="width:32px;height:32px"></button></div>`,
  // Clean at rest; the layer it opens is an unnamed dialog holding a nameless button (critical).
  "open.html": `<div data-vrt-preview="open"><button type="button" aria-haspopup="dialog"
    onclick="document.getElementById('d').hidden=false" style="padding:8px">Open</button>
    <div id="d" role="dialog" aria-label="Edit" hidden><button type="button" style="width:32px;height:32px"></button></div></div>`,
  // Only a minor finding (a deprecated ARIA role): warns, never fails.
  "minor.html": `<div data-vrt-preview="minor"><div role="directory">Links</div></div>`,
  // Clean at rest; an inline disclosure reveals a nameless button (critical) in the frame itself.
  "inline.html": `<div data-vrt-preview="inline"><button type="button" aria-expanded="false"
    onclick="this.setAttribute('aria-expanded','true');document.getElementById('r').hidden=false"
    style="padding:8px">More</button><div id="r" hidden><button type="button" style="width:32px;height:32px"></button></div></div>`,
  // No preview frame at all: a page that never rendered its previews.
  "empty.html": `<p>Nothing rendered</p>`,
  // One of the two previews its inventory names is missing.
  "partial.html": `<div data-vrt-preview="partial"><p>Here</p></div>`,
};

async function selfTest() {
  const dir = mkdtempSync(join(tmpdir(), "a11y-sweep-"));
  const failures = [];
  try {
    for (const [name, body] of Object.entries(FIXTURES))
      writeFileSync(
        join(dir, name),
        `${FIXTURE_HEAD}${body}</main></body></html>`,
      );
    const server = await serveDir(dir);
    try {
      const expected = new Map([["/partial", new Set(["partial", "gone"])]]);
      const opts = { concurrency: 2, maxOpen: 4, expected };
      const result = await sweep(
        server.url,
        ["/clean", "/rest", "/open", "/minor", "/inline", "/empty", "/partial"],
        opts,
      );
      const errored = (route) => result.errors.some((e) => e.route === route);
      if (!errored("/empty"))
        failures.push("a page with no preview frame did not fail");
      if (
        !result.errors.some(
          (e) => e.route === "/partial" && /gone/.test(e.error),
        )
      )
        failures.push(
          "a page missing a preview from its inventory did not fail",
        );
      result.errors = result.errors.filter(
        (e) => e.route !== "/empty" && e.route !== "/partial",
      );
      const at = (route) => result.findings.filter((f) => f.route === route);
      const serious = (route) => at(route).filter((f) => FAILING.has(f.impact));
      if (result.errors.length)
        failures.push(`page errors: ${JSON.stringify(result.errors)}`);
      if (at("/clean").length)
        failures.push(
          `clean page reported ${at("/clean")
            .map((f) => f.rule)
            .join(", ")}`,
        );
      if (
        !serious("/rest").some(
          (f) => f.rule === "button-name" && f.state === "rest",
        )
      )
        failures.push("a nameless button at rest did not fail");
      if (!serious("/rest").some((f) => f.theme === "dark"))
        failures.push("the dark pass did not run");
      if (
        !serious("/open").some(
          (f) => f.rule === "button-name" && f.state.startsWith("open"),
        )
      )
        failures.push("a violation inside an opened layer did not fail");
      if (serious("/open").some((f) => f.state === "rest"))
        failures.push("the opened layer's violation was misattributed to rest");
      if (
        !serious("/inline").some(
          (f) => f.rule === "button-name" && f.state === "expanded",
        ) ||
        serious("/inline").some((f) => f.state === "rest")
      )
        failures.push(
          "a violation inside an expanded inline disclosure was not rescanned",
        );
      if (serious("/minor").length || !at("/minor").length)
        failures.push("a minor finding should warn, not fail");
      const page = result.pages.find((p) => p.route === "/clean");
      if (!page?.opened)
        failures.push("the clean page's dialog trigger was never opened");
    } finally {
      server.close();
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  if (failures.length) {
    console.error(`✗ a11y-sweep self-test:\n  ${failures.join("\n  ")}`);
    process.exit(1);
  }
  console.log(
    "✓ a11y-sweep self-test: a clean page with an opened dialog passes; a serious violation at rest, inside an opened layer and inside an expanded inline disclosure fails, in both themes; a page with no frame or missing one of its previews fails; a minor finding only warns",
  );
}

// ── main ────────────────────────────────────────────────────────────────────────────────────────
async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.selfTest) return selfTest();

  const inventory = previewInventory();
  const all = filterRoutes(docsRoutes(), opts.only);
  const routes = all.filter((route) => inventory.get(route)?.size);
  opts.expected = inventory;
  if (all.length > routes.length)
    console.log(
      `a11y-sweep: ${all.length - routes.length} pages show no preview and are not swept`,
    );
  let base = opts.base;
  let server = null;
  if (!base) {
    if (!existsSync(join(OUT, "docs"))) {
      console.log("a11y-sweep: no docs export at apps/docs/out; building it");
      const code = await run(["pnpm", "-F", "@vegastack/docs", "build"], {
        SITE_VISIBILITY: process.env.SITE_VISIBILITY ?? "public",
      });
      if (code !== 0) {
        console.error("a11y-sweep: the docs build failed");
        process.exit(code);
      }
    }
    server = await serveDir(OUT);
    base = server.url;
  }
  console.log(`a11y-sweep: ${routes.length} pages on ${base}`);
  const started = Date.now();
  let result;
  try {
    result = await sweep(base, routes, opts);
  } finally {
    server?.close();
  }
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  if (opts.json) {
    writeFileSync(opts.json, `${JSON.stringify(result, null, 2)}\n`);
    console.log(`a11y-sweep: wrote ${relative(process.cwd(), opts.json)}`);
  }
  process.exit(report(result, seconds) ? 0 : 1);
}

await main();
