#!/usr/bin/env node
// One accessibility sweep over every docs preview (DOC-13): axe-core in real Chromium, on the
// compiled CSS, in light and dark, at rest and with each preview's layers opened.
//
//   node tooling/a11y-sweep.mjs                          serve apps/docs/out (built if missing) and sweep it
//   node tooling/a11y-sweep.mjs --base http://localhost:4320   sweep a running docs server (dev or export)
//   node tooling/a11y-sweep.mjs --only button,dialog     only these page slugs (last path segment or full path)
//   node tooling/a11y-sweep.mjs --json report.json       also write every finding as JSON
//   node tooling/a11y-sweep.mjs --self-test              prove a serious violation fails and a clean page passes
//   node tooling/a11y-sweep.mjs --shard 1/2              one fixed slice of the pages (CI matrix fallback)
//   Tuning: --concurrency <n> (pages at once, default two per core, 2–8), --max-open <n> (layers
//   opened per page; default no limit — a page cut short by a limit FAILS, so one is for a quick
//   local look only).
//
// WHAT IT CHECKS. Every page under /docs/{components,blocks,foundations,utilities,guides} that shows
// a preview, derived from apps/docs/content/docs/**: its frontmatter `preview` (the hero) and every
// `<ComponentPreview name>` are the page's inventory. The inventory must reconcile — no page outside
// those sections names a preview, and every name is an exported fixture — and a page whose frames
// miss any of its previews, or that yields no frame at all, fails.
//
// ONE PASS PER PAGE, both themes. axe runs over every `[data-vrt-preview]` frame at rest on the page
// loaded in light (`colorScheme: light`; next-themes is on `system`, so the media sets `html.dark`).
// Then each closed trigger inside a frame (`[aria-haspopup]`, `[aria-expanded=false]`,
// `[data-slot$=-trigger]`) is clicked once — or, when something covers it, focused and activated
// with Enter. A newly visible dialog, alertdialog, menu, listbox or tooltip is scanned on its own in
// the theme it opened in and then, flipping the media, in the other, then closed with Escape. An
// inline disclosure (a trigger that opens no layer) has its frame scanned the same way the moment it
// opens (state `expanded: …`), before a later trigger — a single-select accordion's next item — can
// close it. Last, the page is reloaded in dark and scanned at rest: a live flip leaves lazily
// rendered content in the old theme until it re-renders. A finding already reported on the page in
// that theme is not repeated.
//
// COVERAGE FAILS CLOSED. A visible, enabled trigger neither a click nor the keyboard reaches fails the
// page, and so does a page cut short by --max-open. Pages run concurrently (two per core, 2–8), so
// the sweep fits CI's Docs build job.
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
import { availableParallelism, tmpdir } from "node:os";
import { extname, join, relative, resolve, sep } from "node:path";
import { ROOT } from "./lib/fs.mjs";

const DOCS = join(ROOT, "apps/docs");
const OUT = join(DOCS, "out");
const CONTENT = join(DOCS, "content/docs");
const SECTIONS = ["components", "blocks", "foundations", "utilities", "guides"];
const PREVIEWS = join(DOCS, "components/preview");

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
  // must be a tab stop (A11Y-6). A menu's scroller (DropdownMenu's `max-h` list) is reached the
  // way a menu is: focus is on the menu and ↑/↓ move it item to item (roving `tabindex=-1`),
  // scrolling the item into view; a tab stop of its own would break the menu pattern, and axe reads
  // the roving items as unfocusable.
  "scrollable-region-focusable": {
    within: '[contenteditable="true"], [role="menu"]',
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
    // Pages are mostly waits (a layer's animation, axe's run), so two pages per core keep the
    // runner busy; at most 8, so one browser stays within a CI runner's memory.
    concurrency: Math.min(8, Math.max(2, availableParallelism() * 2)),
    maxOpen: Infinity,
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
    else if (arg === "--shard") {
      const [index, total] = value().split("/").map(Number);
      if (!(total >= 1 && index >= 1 && index <= total))
        usage("--shard is <i>/<n>, 1 ≤ i ≤ n");
      opts.shard = { index, total };
    } else if (arg === "--help" || arg === "-h") usage();
    else usage(`unknown argument ${arg}`);
  }
  if (!(opts.concurrency >= 1) || !(opts.maxOpen >= 0))
    usage("--concurrency must be ≥1 and --max-open ≥0");
  return opts;
}

function usage(error) {
  const text = `usage: node tooling/a11y-sweep.mjs [--base <url>] [--only <slug,…>] [--json <file>]
                                [--concurrency <n>] [--max-open <n>] [--shard <i>/<n>] [--self-test]`;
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
/** The previews one MDX file shows: its frontmatter `preview` (the hero) and every `<ComponentPreview name>`. */
function previewsIn(file) {
  const source = readFileSync(file, "utf8").replace(/^```[\s\S]*?^```/gm, "");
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
  return names;
}

export function previewInventory() {
  const inventory = new Map();
  for (const section of SECTIONS) {
    const dir = join(CONTENT, section);
    if (!existsSync(dir)) continue;
    for (const file of walk(dir)) {
      const rel = relative(CONTENT, file).split(sep).join("/");
      const route = `/docs/${rel.replace(/\.mdx$/, "").replace(/(^|\/)index$/, "")}`;
      inventory.set(route, previewsIn(file));
    }
  }
  return inventory;
}

/**
 * The inventory against the content and the fixtures: a page outside SECTIONS that shows a
 * preview would escape the sweep, and a name no fixture exports is a preview that cannot render.
 * Returns the problems (empty when reconciled) and the exported fixtures no page shows.
 */
export function reconcileInventory(inventory) {
  const problems = [];
  const swept = new Set([...inventory.values()].flatMap((names) => [...names]));
  for (const file of walk(CONTENT)) {
    const rel = relative(CONTENT, file).split(sep).join("/");
    if (SECTIONS.includes(rel.split("/")[0])) continue;
    const names = previewsIn(file);
    if (names.size)
      problems.push(
        `${rel} shows ${[...names].join(", ")} outside the swept sections`,
      );
  }
  const exported = new Set();
  for (const name of readdirSync(PREVIEWS))
    if (/\.tsx?$/.test(name))
      for (const m of readFileSync(join(PREVIEWS, name), "utf8").matchAll(
        /^export (?:async )?(?:function|const)\s+(\w+)/gm,
      ))
        exported.add(m[1]);
  for (const name of swept)
    if (!exported.has(name))
      problems.push(
        `preview "${name}" is named on a page but no fixture exports it`,
      );
  const unshown = [...exported].filter((name) => !swept.has(name));
  return { problems, unshown };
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
    // Byte ranges, as any real host serves them: a media element without them downloads the
    // whole file over connections it then holds paused, and with the browser's six per host taken
    // a reload of the page never gets one (the audio and video player pages timed out).
    const type = MIME[extname(file)] ?? "application/octet-stream";
    const size = statSync(file).size;
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
    if (range && (range[1] || range[2])) {
      const start = range[1]
        ? Number(range[1])
        : Math.max(0, size - Number(range[2]));
      const end =
        range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
      if (start >= size || start > end) {
        res.writeHead(416, { "content-range": `bytes */${size}` }).end();
        return;
      }
      res.writeHead(206, {
        "content-type": type,
        "accept-ranges": "bytes",
        "content-range": `bytes ${start}-${end}/${size}`,
        "content-length": end - start + 1,
      });
      createReadStream(file, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, {
      "content-type": type,
      "accept-ranges": "bytes",
      "content-length": size,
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

/**
 * Before a trigger is tried, every layer already visible is tagged `data-a11y-sweep-before`, so a
 * layer it opens is told apart by the element itself — never by its index in the document, which
 * shifts when a layer mounts, re-mounts or closes between finding it and scanning it (the composer's
 * menus did: the old index named no element).
 */
async function tagLayersBefore(page) {
  await page.evaluate((sel) => {
    for (const el of document.querySelectorAll("[data-a11y-sweep-before]"))
      el.removeAttribute("data-a11y-sweep-before");
    for (const el of document.querySelectorAll(sel)) {
      const r = el.getBoundingClientRect();
      if (
        r.width > 0 &&
        r.height > 0 &&
        getComputedStyle(el).visibility !== "hidden"
      )
        el.setAttribute("data-a11y-sweep-before", "");
    }
  }, LAYER);
}

/**
 * How many layers are visible now that were not before the trigger; with `mark`, they are also
 * tagged `data-a11y-sweep-layer` for the scan, in the same pass that finds them.
 */
async function freshLayers(page, mark = false) {
  return page.evaluate(
    ({ sel, mark }) => {
      let n = 0;
      for (const el of document.querySelectorAll(sel)) {
        if (el.hasAttribute("data-a11y-sweep-before")) continue;
        const r = el.getBoundingClientRect();
        if (
          r.width > 0 &&
          r.height > 0 &&
          getComputedStyle(el).visibility !== "hidden"
        ) {
          n++;
          if (mark) el.setAttribute("data-a11y-sweep-layer", "");
        }
      }
      return n;
    },
    { sel: LAYER, mark },
  );
}

/**
 * Ends every running entrance, exit and transition at its end state. Reduced motion keeps opacity
 * fades at their duration (MOT-5, DS-2.11), so a layer found the frame it appears is still
 * part-transparent, and axe blends its colours with the page behind — a false contrast failure on
 * nearly every opened popup. Finishing the fades is what a user sees a moment later, without a
 * wait per layer. A looping animation (a spinner) cannot finish and is left as it is.
 */
async function finishMotion(page) {
  await page.evaluate(() => {
    for (const a of document.getAnimations()) {
      if (a.playState === "finished") continue;
      const iterations = a.effect?.getComputedTiming().iterations;
      if (iterations === Infinity) continue;
      try {
        a.finish();
      } catch {
        // A zero-rate or otherwise unfinishable animation keeps playing.
      }
    }
  });
}

/** A trigger's name and frame, for the report; never waits on a trigger that has gone. */
function describe(trigger) {
  return trigger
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
          el.closest("[data-vrt-preview]")?.getAttribute("data-vrt-preview") ??
          null,
      }),
      undefined,
      { timeout: 1_000 },
    )
    .catch(() => ({ name: "", frame: null }));
}

/** Whether a trigger still applies: attached, laid out, not inert or disabled. */
function applicable(trigger) {
  return trigger
    .evaluate(
      (el) => {
        if (!el.isConnected || el.closest("[inert]")) return false;
        if (el.matches(":disabled,[aria-disabled=true],[data-disabled]"))
          return false;
        // A measuring copy (a tab strip that folds into a menu keeps its full row, invisible)
        // is no control: `visibility: hidden` or opacity 0 takes it out.
        if (
          !el.checkVisibility({
            visibilityProperty: true,
            opacityProperty: true,
          })
        )
          return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      },
      undefined,
      { timeout: 1_000 },
    )
    .catch(() => false);
}

/**
 * After a navigation: the network settles, then the page itself — hydration and the measurements
 * that follow it (an overflow that makes a scroller a tab stop, a field that mounts its label) can
 * run for seconds on a slow CI runner after the network is idle. Waits for 300ms with no DOM
 * change and an idle main thread, at most 10s.
 */
async function loaded(page, { network = true } = {}) {
  if (network)
    await page
      .waitForLoadState("networkidle", { timeout: 15_000 })
      .catch(() => {});
  await page.evaluate(
    () =>
      new Promise((done) => {
        let timer;
        const finish = () => {
          observer.disconnect();
          clearTimeout(cap);
          (window.requestIdleCallback ?? ((f) => setTimeout(f, 0)))(
            () => done(),
            {
              timeout: 2_000,
            },
          );
        };
        const quiet = () => {
          clearTimeout(timer);
          timer = setTimeout(finish, 300);
        };
        const observer = new MutationObserver(quiet);
        const cap = setTimeout(finish, 10_000);
        observer.observe(document.documentElement, {
          subtree: true,
          childList: true,
          attributes: true,
          characterData: true,
        });
        quiet();
      }),
  );
}

/** A reload that never waits on `load`: a media page streaming its file may not fire it in time. */
async function reloaded(page) {
  await page.reload({ waitUntil: "domcontentloaded" });
  await loaded(page);
}

async function setTheme(page, theme) {
  await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
  await page.waitForFunction(
    (dark) => document.documentElement.classList.contains("dark") === dark,
    theme === "dark",
    { timeout: 10_000 },
  );
  // A theme flip starts colour transitions on the next style pass; axe must read the settled
  // colours, not a midpoint, so let them start, then wait them out.
  await settle(page);
  await page.evaluate(() =>
    Promise.race([
      Promise.all(
        document
          .getAnimations()
          .filter((a) => a instanceof CSSTransition)
          .map((a) => a.finished.catch(() => {})),
      ),
      new Promise((r) => setTimeout(r, 2_000)),
    ]),
  );
  await settle(page);
}

/**
 * How long one trigger's scroll, hit test, click or focus may take. Measured at a load matching
 * CI's (shards 1, 4, 6, 7 and 8 at once on vdev, 519-542 s each; CI's took 410-901 s), timing each
 * step of 1,514 landed clicks: p99 4.3 s, the slowest single step 8.9 s (activity-feed's "Priya",
 * a hit test). That time is the page's main thread, not the sweep's waiting: the step overlapped
 * one 8.3 s long task, and home's slowest click (8.2 s) two of 3.4 and 4.3 s. Alone on a quiet
 * machine the same pages' longest task is 0.16-0.36 s, so the long tasks are ordinary work on open
 * stretched by CPU contention. CI is about 1.24x slower than vdev (8.9 s -> 11 s); 17 s is 1.5x that.
 * A covered trigger never waits on this (it goes to the keyboard at once), so only a trigger slow to
 * answer, or one replaced under the pointer (a lazily armed row menu), pays it.
 */
const ACT_MS = 17_000;

const THEMES = ["light", "dark"];

/**
 * One pass over a page, both themes at once: every state — rest, an opened layer, an expanded
 * disclosure — is scanned in the theme it is in and then in the other, so each trigger is clicked
 * once, not once per theme with a reload between (half the clicks and waits of a pass per theme).
 */
async function sweepPage(page, route, opts, record, release = null) {
  let theme = "light";
  await setTheme(page, theme);
  await ensureAxe(page);
  // Every finding reported on this page, per theme, so a later scan never repeats one.
  const seen = new Set();
  const scan = async (include, state, frame = null, themes = THEMES) => {
    for (const next of themes[0] === theme ? themes : [...themes].reverse()) {
      if (next !== theme) {
        theme = next;
        await setTheme(page, theme);
      }
      // A layer the theme flip re-rendered away (a diagram redrawn in the new palette) is gone.
      if ((await page.locator(include.join(",")).count()) === 0) continue;
      await finishMotion(page);
      for (const v of await axeRun(page, include))
        for (const node of v.nodes) {
          const key = `${theme}\u0000${v.id}\u0000${node.target}`;
          if (seen.has(key)) continue;
          seen.add(key);
          record({
            route,
            theme,
            state,
            v,
            node: { ...node, frame: node.frame ?? frame },
          });
        }
    }
  };

  const names = await page
    .locator(FRAME)
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-vrt-preview")));
  const frames = names.length;
  // Zero frames is a page that never rendered its previews, not a clean one.
  if (frames === 0) throw new Error("no preview frame rendered");
  const missing = [...(opts.expected?.get(route) ?? [])].filter(
    (name) => !names.includes(name),
  );
  if (missing.length)
    throw new Error(`preview frames missing: ${missing.join(", ")}`);
  // At rest each theme is scanned on a page LOADED in it (the dark one after the triggers): a
  // live flip leaves lazily rendered content (a timeline's rows, a scroller's messages) painted in
  // the old theme until it re-renders, which axe reads as failing contrast (measured: 93 false
  // findings). Opened states are scanned by flipping, which they survive.
  if (release) {
    await scan([FRAME], "rest", null, ["light"]);
    // Then with every part loaded, in the frames that changed (the rest were scanned as they are).
    const before = await page
      .locator(FRAME)
      .evaluateAll((els) => els.map((el) => el.innerHTML));
    await release();
    await loaded(page);
    // By name: hydration can replace a frame's element, so a mark on it would not last.
    const changed = await page
      .locator(FRAME)
      .evaluateAll(
        (els, before) =>
          els
            .filter((el, i) => el.innerHTML !== before[i])
            .map((el) => el.getAttribute("data-vrt-preview")),
        before,
      );
    if (changed.length)
      await scan(
        changed.map((name) => `[data-vrt-preview="${name}"]`),
        "rest",
        null,
        ["light"],
      );
  } else await scan([FRAME], "rest", null, ["light"]);

  if (opts.maxOpen === 0) {
    await setTheme(page, (theme = "dark"));
    await scan([FRAME], "rest", null, ["dark"]);
    return { frames, opened: 0, capped: false, unreached: [] };
  }

  // Mark the candidate triggers once, in document order, so each one is addressed stably even as
  // the DOM changes while layers open and close.
  const mark = () =>
    page.evaluate(
      ({ frame, trigger }) => {
        let n = 0;
        for (const f of document.querySelectorAll(frame))
          for (const el of f.querySelectorAll(trigger)) {
            if (
              el.closest("[inert]") ||
              el.matches(":disabled,[aria-disabled=true],[data-disabled]")
            )
              continue;
            if (
              !el.checkVisibility({
                visibilityProperty: true,
                opacityProperty: true,
              })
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
  const triggers = await mark();

  // An inline disclosure is recognised as soon as it reports itself expanded, so trying one costs
  // a frame or two, not the layer wait.
  let opened = 0;
  let expanded = 0;
  const unreached = [];
  let i = 0;
  for (; i < triggers && opened < opts.maxOpen; i++) {
    const trigger = page.locator(`[data-a11y-sweep-trigger="${i}"]`);
    if ((await trigger.count()) === 0) continue;
    // A control that went fullscreen or picture-in-picture (a player's) covers everything else.
    await page.evaluate(async () => {
      if (document.fullscreenElement)
        await document.exitFullscreen().catch(() => {});
      if (document.pictureInPictureElement)
        await document.exitPictureInPicture().catch(() => {});
    });
    // A trigger an earlier one hid (an accordion item's content, a replaced row) no longer applies.
    if (!(await applicable(trigger))) continue;
    await tagLayersBefore(page);
    // A pointer first; where something covers the trigger (a row's stretched link, a video's
    // poster), the keyboard path a keyboard user takes — focus it and press Enter. Only a trigger
    // neither reaches is reported as uncovered.
    let reached = false;
    let why = "";
    try {
      await trigger.scrollIntoViewIfNeeded({ timeout: ACT_MS });
      // Something over the trigger (another name's card left open under the resting pointer, a
      // row's stretched link, a modal's backdrop) keeps a click retrying for its whole timeout and
      // never lands: go straight to the keyboard instead.
      const covered = await trigger.evaluate(
        (el) => {
          const r = el.getBoundingClientRect();
          const hit = document.elementFromPoint(
            r.left + r.width / 2,
            r.top + r.height / 2,
          );
          return !hit || !(el === hit || el.contains(hit));
        },
        undefined,
        { timeout: ACT_MS },
      );
      if (covered) throw new Error("covered");
      await trigger.click({ timeout: ACT_MS });
      reached = true;
    } catch (error) {
      why =
        String(error?.message) === "covered" ||
        /intercepts pointer events/.test(String(error))
          ? "covered"
          : String(error?.message ?? error)
              .split("\n")[0]
              .slice(0, 60);
      try {
        // Replaced under the pointer (a lazily armed menu): no longer this trigger, and not reached.
        if ((await trigger.count()) === 0) throw new Error("detached");
        await trigger.focus({ timeout: ACT_MS });
        reached = await trigger.evaluate(
          (el) =>
            el === document.activeElement ||
            el.contains(document.activeElement),
        );
        if (reached) await page.keyboard.press("Enter");
      } catch {
        reached = false;
      }
    }
    if (!reached) {
      // A roving member (`tabindex=-1`: a tab, a toolbar item) is reached by its group's arrow keys,
      // not on its own; it is not a separate way in.
      const roving = await trigger
        .evaluate((el) => el.getAttribute("tabindex") === "-1", undefined, {
          timeout: 1_000,
        })
        .catch(() => false);
      if (!roving && (await applicable(trigger))) {
        const { name, frame } = await describe(trigger);
        unreached.push(`${frame ?? "-"}: ${name || `trigger ${i}`} (${why})`);
      }
      continue;
    }
    let fresh = 0;
    let inline = false;
    const started = Date.now();
    while (Date.now() < started + 1_500) {
      fresh = await freshLayers(page);
      if (fresh) break;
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
    if (!fresh) {
      if (!inline) continue;
      // Scan its frame now: a later trigger (the next item of a single-select accordion) may close it.
      expanded++;
      await settle(page);
      const { name } = await describe(trigger);
      const marked = await trigger
        .evaluate(
          (el) => {
            const f = el.closest("[data-vrt-preview]");
            f?.setAttribute("data-a11y-sweep-scan", "");
            return !!f;
          },
          undefined,
          { timeout: 1_000 },
        )
        .catch(() => false);
      if (!marked) continue;
      await scan(
        ["[data-a11y-sweep-scan]"],
        `expanded: ${name || `trigger ${i}`}`,
      );
      await page.evaluate(() =>
        document
          .querySelectorAll("[data-a11y-sweep-scan]")
          .forEach((el) => el.removeAttribute("data-a11y-sweep-scan")),
      );
      continue;
    }
    opened++;
    await settle(page);
    // The trigger can unmount once its layer opens (a menu that replaces it): name it if it is
    // still there, and never wait on it.
    const { name, frame } = await describe(trigger);
    // Found and marked in one pass: a layer that closed on its own since (a tooltip) is not scanned.
    if (await freshLayers(page, true))
      await scan(
        ["[data-a11y-sweep-layer]"],
        `open: ${name || `trigger ${i}`}`,
        frame,
      );
    await page.evaluate(() =>
      document
        .querySelectorAll("[data-a11y-sweep-layer]")
        .forEach((el) => el.removeAttribute("data-a11y-sweep-layer")),
    );
    await page.keyboard.press("Escape");
    // A nested layer can need a second Escape; one still open after that would cover every later
    // trigger, so the page is reloaded and re-marked (same document, same order) to start from rest.
    let stuck = true;
    for (let attempt = 0; attempt < 3; attempt++) {
      await page.waitForTimeout(100);
      if (!(await freshLayers(page))) {
        stuck = false;
        break;
      }
      if (attempt < 2) await page.keyboard.press("Escape");
    }
    if (stuck) {
      await reloaded(page);
      await setTheme(page, theme);
      await ensureAxe(page);
      await mark();
    }
  }
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await reloaded(page);
  theme = "dark";
  await setTheme(page, theme);
  await ensureAxe(page);
  await scan([FRAME], "rest", null, ["dark"]);
  return { frames, opened, expanded, capped: i < triggers, unreached };
}

/**
 * The first load holds back every script chunk the page's HTML does not name: the ones a part
 * loads on demand (`React.lazy`, a block view's renderer). The page hydrates; the first scan in
 * light then reads each on-demand part in its loading state, which a slow connection shows for
 * real. Whether that state was still on screen at the scan used to depend on the machine: a slow
 * CI runner scanned a block view's fallback that a fast one never saw. `release` lets them through;
 * every later load (the reloads) is unheld.
 */
async function holdLazyChunks(page, url) {
  const html = await (await page.request.get(url)).text();
  let release;
  const released = new Promise((r) => (release = r));
  let holding = true;
  const chunks = "**/_next/static/**/*.js";
  const hold = async (r) => {
    if (holding && !html.includes(new URL(r.request().url()).pathname))
      await released;
    await r.fallback();
  };
  await page.route(chunks, hold);
  // The scripts the HTML loads, for the caller to wait on: a held chunk requested before the
  // load event would hold that event too, and held chunks keep the network from going idle.
  const named = new Set(
    [...html.matchAll(/<script\b[^>]*>/g)]
      .map((m) => m[0])
      // A `nomodule` script (the legacy polyfills) is never fetched by a modern browser.
      .filter((tag) => !/\bnomodule\b/i.test(tag))
      .map((tag) => /\bsrc="([^"]+\.js)"/.exec(tag)?.[1])
      .filter(Boolean)
      .map((src) => new URL(src, url).pathname),
  );
  const done = new Set();
  const settled = (req) => done.add(new URL(req.url()).pathname);
  page.on("requestfinished", settled);
  page.on("requestfailed", settled);
  const ready = async () => {
    const until = Date.now() + 60_000;
    while ([...named].some((p) => !done.has(p))) {
      if (Date.now() > until)
        throw new Error("the page's scripts never loaded");
      await page.waitForTimeout(50);
    }
    await page.waitForFunction(
      () =>
        [...document.querySelectorAll('link[rel="stylesheet"]')].every(
          (l) => l.sheet,
        ),
      undefined,
      { timeout: 60_000 },
    );
  };
  return {
    ready,
    // Unrouted too, so every later load is the plain one the rest of the sweep was measured on.
    release: async () => {
      holding = false;
      release();
      await page.unroute(chunks, hold);
    },
  };
}

async function sweepRoute(context, base, route, opts, record) {
  const page = await context.newPage();
  try {
    const { ready, release } = await holdLazyChunks(page, `${base}${route}`);
    const response = await page.goto(`${base}${route}`, {
      waitUntil: "domcontentloaded",
      timeout: 60_000,
    });
    if (!response || response.status() >= 400)
      throw new Error(`HTTP ${response?.status() ?? "no response"}`);
    // The network never goes idle while chunks are held: wait for the page's own files, then itself.
    await ready();
    await loaded(page, { network: false });
    return { route, ...(await sweepPage(page, route, opts, record, release)) };
  } finally {
    await page.close();
  }
}

/**
 * Seconds each docs page took in CI's sweep, measured from the shards' `page-seconds` lines
 * (`tooling/a11y-page-cost.json`). Round-robin shards were uneven: shard 1 took 14-16.5 min on CI
 * against a 12-min target while others finished in 7 (21-12-2026), because a few pages (home,
 * activity-feed, the thread parts) cost ten times the median. A page missing from the table costs
 * the median, so a new page lands somewhere sensible until the table is re-measured.
 */
const PAGE_COST = join(ROOT, "tooling/a11y-page-cost.json");
function readPageCost() {
  const seconds = existsSync(PAGE_COST)
    ? JSON.parse(readFileSync(PAGE_COST, "utf8")).seconds
    : null;
  if (!seconds || !Object.keys(seconds).length) {
    // Without it every page costs the same and the split falls back to page counts.
    console.error(
      `a11y-sweep: ${relative(process.cwd(), PAGE_COST)} is missing or empty; shards need measured costs`,
    );
    process.exit(1);
  }
  return seconds;
}

/**
 * Splits `routes` into `total` shards by measured cost: the costliest page first, each to the
 * shard with the least work so far (ties to the lower shard, then by route), so the slowest shard
 * is as short as the costs allow. Deterministic, disjoint, and together every route; each shard's
 * routes come back sorted so a shard reports in the same order run after run.
 */
export function shardRoutes(routes, total, cost) {
  const known = routes.map((r) => cost[r]).filter((c) => c > 0);
  known.sort((a, b) => a - b);
  const median = known.length ? known[Math.floor(known.length / 2)] : 1;
  const of = (r) => (cost[r] > 0 ? cost[r] : median);
  const shards = Array.from({ length: total }, () => ({ load: 0, routes: [] }));
  for (const route of [...routes].sort(
    (a, b) => of(b) - of(a) || a.localeCompare(b),
  )) {
    let best = shards[0];
    for (const s of shards) if (s.load < best.load) best = s;
    best.load += of(route);
    best.routes.push(route);
  }
  return shards.map((s) => s.routes.sort((a, b) => a.localeCompare(b)));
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
            const began = Date.now();
            try {
              pages.push({
                ...(await sweepRoute(context, base, route, opts, record)),
                seconds: (Date.now() - began) / 1000,
              });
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
  // Coverage: every applicable trigger tried. A page cut short by --max-open, or with a visible,
  // enabled trigger the sweep could not click, fails.
  const capped = pages.filter((p) => p.capped).map((p) => p.route);
  if (capped.length)
    console.error(
      `\nPages cut short by --max-open (triggers left untried): ${capped.length}\n  ${capped.join("\n  ")}`,
    );
  const unreached = pages.flatMap((p) =>
    (p.unreached ?? []).map((u) => `${p.route} ${u}`),
  );
  if (unreached.length)
    console.error(
      `\nApplicable triggers the sweep could not click: ${unreached.length}\n  ${unreached.join("\n  ")}`,
    );
  console.log(
    `\na11y-sweep: ${pages.length} pages, ${frames} preview frames × 2 themes, ${opened} layers opened, ` +
      `${expanded} inline disclosures expanded and scanned; ` +
      `${failing.length} serious/critical, ${warnings.length} moderate/minor, ${errors.length} page errors in ${seconds}s`,
  );
  return (
    failing.length === 0 &&
    errors.length === 0 &&
    capped.length === 0 &&
    unreached.length === 0
  );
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
  // A single-select accordion: opening the second item closes the first, whose panel holds a
  // nameless button (critical) — caught only if each item's frame is scanned as it opens.
  "accordion.html": `<div data-vrt-preview="accordion">
    <button type="button" id="a" aria-expanded="false" style="padding:8px" onclick="pick('a')">First</button>
    <div id="pa" hidden><button type="button" style="width:32px;height:32px"></button></div>
    <button type="button" id="b" aria-expanded="false" style="padding:8px" onclick="pick('b')">Second</button>
    <div id="pb" hidden><p>Fine</p></div>
    <script>function pick(k){for(const x of ['a','b']){const on=x===k;
      document.getElementById(x).setAttribute('aria-expanded',String(on));
      document.getElementById('p'+x).hidden=!on;}}</script></div>`,
  // A visible, enabled trigger under a covering layer that takes no focus either: neither a click
  // nor the keyboard reaches it, and that must fail.
  "covered.html": `<div data-vrt-preview="covered" style="position:relative">
    <span role="button" aria-haspopup="dialog" style="display:inline-block;padding:8px">Open</span>
    <div style="position:absolute;inset:0;background:transparent"></div></div>`,
  // Two dialog triggers, swept under --max-open 1: the second is never tried, and that must fail.
  "twolayers.html": `<div data-vrt-preview="twolayers">
    <button type="button" aria-haspopup="dialog" onclick="document.getElementById('d1').hidden=false" style="padding:8px">One</button>
    <div id="d1" role="dialog" aria-label="One" hidden><p>One</p></div>
    <button type="button" aria-haspopup="dialog" onclick="document.getElementById('d2').hidden=false" style="padding:8px">Two</button>
    <div id="d2" role="dialog" aria-label="Two" hidden><p>Two</p></div></div>`,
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
        [
          "/clean",
          "/rest",
          "/open",
          "/minor",
          "/inline",
          "/accordion",
          "/covered",
          "/empty",
          "/partial",
        ],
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
      if (
        !["light", "dark"].every((theme) =>
          serious("/open").some(
            (f) => f.theme === theme && f.state.startsWith("open"),
          ),
        )
      )
        failures.push("an opened layer was not scanned in both themes");
      if (serious("/open").some((f) => f.state === "rest"))
        failures.push("the opened layer's violation was misattributed to rest");
      if (
        !serious("/inline").some(
          (f) => f.rule === "button-name" && f.state.startsWith("expanded"),
        ) ||
        serious("/inline").some((f) => f.state === "rest")
      )
        failures.push(
          "a violation inside an expanded inline disclosure was not rescanned",
        );
      if (
        !serious("/accordion").some(
          (f) => f.rule === "button-name" && f.state === "expanded: First",
        )
      )
        failures.push(
          "a violation in an accordion item a later item closed was not scanned",
        );
      const covered = result.pages.find((p) => p.route === "/covered");
      if (!covered?.unreached?.length)
        failures.push(
          "a visible trigger the sweep could not click was not reported",
        );
      const capped = await sweep(server.url, ["/twolayers"], {
        concurrency: 1,
        maxOpen: 1,
      });
      if (!capped.pages[0]?.capped)
        failures.push(
          "a page cut short by --max-open was not marked incomplete",
        );
      if (serious("/minor").length || !at("/minor").length)
        failures.push("a minor finding should warn, not fail");
      const split = shardRoutes(["/a", "/b", "/c", "/d", "/e"], 2, {
        "/a": 10,
        "/b": 1,
        "/c": 1,
        "/d": 1,
      });
      const flat = split.flat().sort();
      if (
        flat.join() !== "/a,/b,/c,/d,/e" ||
        split[0].join() !== "/a" ||
        split[1].length !== 4
      )
        failures.push(
          `cost sharding is not disjoint, complete and balanced: ${JSON.stringify(split)}`,
        );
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
    "✓ a11y-sweep self-test: a clean page with an opened dialog passes; a serious violation at rest, inside an opened layer and inside an inline disclosure (one a later accordion item closes included) fails, in both themes; an unclickable applicable trigger and a page cut short by --max-open are reported as incomplete coverage; a page with no frame or missing one of its previews fails; a minor finding only warns",
  );
}

// ── main ────────────────────────────────────────────────────────────────────────────────────────
async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.selfTest) return selfTest();

  const inventory = previewInventory();
  const { problems, unshown } = reconcileInventory(inventory);
  if (problems.length) {
    console.error(
      `a11y-sweep: the preview inventory does not reconcile:\n  ${problems.join("\n  ")}`,
    );
    process.exit(1);
  }
  console.log(
    `a11y-sweep: ${unshown.length} exported fixture(s) appear on no docs page (nothing renders them to sweep)`,
  );
  const all = filterRoutes(docsRoutes(), opts.only);
  // A shard is a fixed slice of the sorted routes (every n-th from the i-th), so shards never
  // overlap, together cover every page, and each reports in the same order run after run.
  const swept = all.filter((route) => inventory.get(route)?.size);
  const cost = opts.shard ? readPageCost() : {};
  // A shard runs its costliest pages first, so a long page never starts last and sets the
  // shard's length on its own; the report is sorted by route either way.
  const routes = opts.shard
    ? shardRoutes(swept, opts.shard.total, cost)[opts.shard.index - 1].sort(
        (a, b) => (cost[b] ?? 0) - (cost[a] ?? 0) || a.localeCompare(b),
      )
    : swept;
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
  // One line per run, for re-measuring tooling/a11y-page-cost.json from CI's logs.
  console.log(
    `a11y-sweep: page-seconds ${JSON.stringify(Object.fromEntries(result.pages.map((p) => [p.route, Math.round(p.seconds * 10) / 10])))}`,
  );
  if (opts.json) {
    writeFileSync(opts.json, `${JSON.stringify(result, null, 2)}\n`);
    console.log(`a11y-sweep: wrote ${relative(process.cwd(), opts.json)}`);
  }
  process.exit(report(result, seconds) ? 0 : 1);
}

await main();
