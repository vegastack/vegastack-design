#!/usr/bin/env node
// Design-lint: the VegaStack rules that byte parity with upstream cannot see, over component source
// (default root `packages/ui/registry`; pass other roots as arguments). Rules are rebuilt from the
// shadcn reset's decision register — a rule exists only where the decision row is **ours**:
//   - colour: no hex literal, no numbered Tailwind palette (`bg-neutral-900`, `text-red-500`)
//   - `!important`: never in authored CSS outside the two documented raw-CSS exceptions, and never
//     as Tailwind's `!` modifier (`p-0!`, `!p-0`) in a class string outside the rationale-counted
//     `IMPORTANT_MODIFIER_EXEMPTIONS` (upstream's own verbatim uses, plus two of ours)
//   - focus: no ring glow (FOC-6/FOC-13); surfaces: no `ring-1 ring-foreground/…` outline (BRD-1)
//   - type: no local `tracking-*` but `tracking-widest` (TYP-15), no `uppercase` (TYP-7), no
//     arbitrary font size (TYP-18), tabular figures on formatted numbers (TYP-10)
//   - icons: sanctioned sources only (ICO-1), no inline <svg> as an icon, one loader mark (ICO-8),
//     icon-only Buttons carry an accessible name
//   - structure: no Omit<…,'render'> (§7.6), no React.forwardRef, no hand-rolled ref merge, native
//     controls only under a counted exemption, no presentational `'use client'`
//   - hygiene: class-glue, class-whitespace, descendant-override density, flex+truncate
//   - polish guards (warn until Phase B sets DESIGN_LINT_POLISH=fail): raw motion (MOT-16),
//     AvatarGroup outside MembersStack, hand-made confirm and share dialogs (API-50)
//
// Arbitrary values (`h-[18.4px]`) and inline `style={…}` are NOT banned any more (base-nova, no register row):
// upstream ships both in its own source. What is still banned inside them is a hex colour, a raw
// palette step, or an arbitrary FONT SIZE. Each rule is observed failing by
// `tooling/verify-design-lint-structural.mjs`.
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import ts from "typescript";

import { ROOT as REPO_ROOT, walk as walkTree } from "./lib/fs.mjs";

// `--docs-shell` injects fixed repo-relative roots, but the docs package invokes this script with
// cwd=apps/docs. Those roots are anchored to REPO_ROOT (tooling/lib/fs.mjs) so the flag lints the
// same files regardless of the caller's cwd.

// Roots passed with the `--token-css` flag are EXPORTED token CSS (e.g. `packages/design-tokens/src`).
// These ship to consumers as `@vegastack/design-tokens/base.css` and so must honor the same no-`!important`
// design-audit contract — but they are PLAIN CSS, not Tailwind component source, so the
// Tailwind-utility rules (hex / raw-palette / arbitrary-value / icon-source / render / inline-style)
// do NOT apply (they would false-positive on legitimate oklch token declarations / CSS custom
// properties). For token CSS we run ONLY the scoped `!important` check below (Codex R14 MED).
const rawArgs = process.argv.slice(2);
const tokenCssRoots = [];
const ROOTS = [];
let docsShellMode = false;
let emittedCssMode = false;
for (let i = 0; i < rawArgs.length; i++) {
  if (rawArgs[i] === "--token-css") {
    const next = rawArgs[++i];
    if (next) tokenCssRoots.push(next);
  } else if (rawArgs[i] === "--docs-shell") {
    docsShellMode = true;
  } else if (rawArgs[i] === "--emitted-css") {
    emittedCssMode = true;
  } else {
    ROOTS.push(rawArgs[i]);
  }
}

// `--emitted-css` is the DC-02 lane over the BUILT stylesheet: the off-system values in the docs
// site come from Fumadocs and the typography plugin, so source linting can never see them. It
// lives in its own module (TG-08 edits this file in the same wave); this is the only hook.
if (emittedCssMode) {
  const { lintEmittedDocsCss } = await import("./design-lint-emitted-css.mjs");
  const { files, findings } = lintEmittedDocsCss();
  if (findings.length > 0) {
    console.error(
      `✗ design-lint --emitted-css: ${findings.length} offender(s)`,
    );
    for (const finding of findings.slice(0, 40))
      console.error(`  ✗ ${finding}`);
    process.exit(1);
  }
  console.log(
    `✓ design-lint --emitted-css: ${files.length} built stylesheet(s) on-system`,
  );
  process.exit(0);
}
if (docsShellMode && ROOTS.length === 0) {
  ROOTS.push(
    resolve(REPO_ROOT, "apps/docs/app"),
    resolve(REPO_ROOT, "apps/docs/lib"),
    resolve(REPO_ROOT, "apps/docs/components"),
  );
}
// A bare run lints the components. It used to default to `packages/ui/src`, which after the reset
// holds only the barrel and the provider, so `node tooling/design-lint.mjs` reported "clean"
// without reading a single component (found 2026-09-23 by the Regent consumer audit).
if (ROOTS.length === 0 && tokenCssRoots.length === 0)
  ROOTS.push(resolve(REPO_ROOT, "packages/ui/registry"));
const PALETTES =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const COLOR_PROPS =
  "bg|text|border|ring|fill|stroke|decoration|divide|from|via|to|caret|accent|shadow|outline";

// A class literal reaches more than this many levels into its own descendants and it has stopped
// styling itself. 20 is the audit's figure (04 §7); `audio-player` held 76 in one string.
const MAX_DESCENDANT_OVERRIDES = 20;

// A cheap "is this a class string" test, so the whitespace rule never fires on prose, an
// aria-label, or a JSX text node that happens to be a string literal.
const LOOKS_LIKE_CLASS_STRING =
  /(?:^|\s)(?:flex|grid|block|inline|hidden|relative|absolute|fixed|sticky|items-|justify-|gap-|p[xytblrse]?-|m[xytblrse]?-|text-|bg-|border|rounded|shadow-|size-|h-|w-|min-|max-|overflow-|z-|opacity-|transition|duration-|ease-|truncate|shrink|grow|font-|leading-|tracking-|cursor-|select-|outline-|ring-|data-\[|group|peer)/;

const RULES = [
  {
    id: "hex-color",
    re: /#[0-9a-fA-F]{3,8}\b/g,
    msg: "hex color literal (use a semantic token)",
  },
  {
    id: "raw-palette",
    re: new RegExp(`\\b(?:${COLOR_PROPS})-(?:${PALETTES})-\\d{2,3}\\b`, "g"),
    msg: "raw Tailwind palette utility (use a semantic token, e.g. bg-primary)",
  },
  { id: "important", re: /!important/g, msg: "!important is not allowed" },
  // ICO-1 — sanctioned icon SOURCES only. Importing any other icon library into component source
  // is banned (it bypasses the locked lucide/thesvg + Icon/BrandIcon contract). Denylist of the
  // common ones so there are no false positives on legitimate packages.
  {
    id: "icon-source",
    re: /from\s+['"](?:@heroicons\/|@tabler\/icons|react-icons|phosphor-react|@phosphor-icons\/|feather-icons|react-feather|@radix-ui\/react-icons|@fortawesome\/|ionicons|@ant-design\/icons|@mui\/icons-material|boxicons|@iconify\/)/g,
    msg: "non-sanctioned icon library (use lucide-react / lucide-animated / @vegastack/design/icons / thesvg via Icon/BrandIcon)",
  },
  // FOC-6 / FOC-13 — THE machine check that the glow never creeps back in through a later upstream
  // pull. shadcn writes `focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50`
  // on button, input, checkbox, switch, badge, accordion, slider, scroll-area and the field cards;
  // this system has exactly ONE focus affordance, the global `:focus-visible` background tint in
  // `base.css` (FOC-13). Every migrated component strips the glow, and this rule is what keeps it stripped —
  // without it, a re-pull in Batch 2 or a hand-written component silently reintroduces the halo
  // and nothing anywhere says so.
  //
  // The box-shadow half is scoped to a FOCUS variant, and Batch 5 is why. Upstream draws a
  // resting 1px hairline with `shadow-[0_0_0_1px_var(--sidebar-border)]` on `SidebarMenuButton`'s
  // `outline` variant — a border technique, always on, nothing to do with focus — and an
  // unscoped `shadow-[0_0_0_` rejected it. What FOC-6/FOC-13 decide is the AFFORDANCE, so the
  // rule now reads `focus:`/`focus-visible:`/`focus-within:shadow-[0_0_0_…]` and leaves a
  // resting hairline alone. Everything else stays unconditional: `ring-3`, `ring-[3px]`,
  // `ring-ring/NN` and any `focus-visible:ring-*` are the glow however they are spelled, and a
  // component that wants a hairline has `border` and this shadow spelling, not a ring.
  {
    id: "no-focus-ring-glow",
    re: /\bring-3\b|\bring-\[3px\]|\bring-ring\/\d+|focus(?:-visible|-within)?:ring-|aria-invalid:ring-|focus(?:-visible)?:outline-(?!none\b|hidden\b|offset)[\w[]|\bfocus(?:-visible|-within)?:shadow-\[0_0_0_/g,
    msg: "focus ring (FOC-6/FOC-13): no focus rings anywhere, Tabs included — base.css paints the one focus cue (a background tint, text entry included). No ring-3, ring-ring/NN, focus:/focus-visible:ring-*, focus-visible:outline-*, aria-invalid:ring-*, or focus 0 0 0 box-shadow ring",
  },
  // FOC-14 (ours, MK 2026-09-26; text-entry exception MK 2026-09-27) — a border never changes
  // colour on focus or while active. The one focus cue is base.css's background tint (FOC-13) —
  // EXCEPT text entry, whose cue is a subtle darker border and no fill. That exception is exactly
  // one class shape (`…:border-input-focus`) in exactly the files in TEXT_ENTRY_FOCUS_BORDER_FILES
  // below; anywhere else, and any other colour there, still fails. So any class token whose variant chain names focus
  // (`focus:`, `focus-visible:`, `focus-within:`, `not-focus:`, `has-[…:focus]:`, `data-focused:`)
  // or an open popup (`data-popup-open:`) and ends in a border COLOUR is rejected — including the
  // old `not-focus:aria-invalid:border-destructive` guard, because invalid now holds its
  // destructive border in every state. Width, side and style utilities (`focus:border`,
  // `border-0`, `border-t`, `border-solid`) are not colours and pass, and so does
  // `border-border`, the resting colour itself (a skip link that only becomes visible on focus).
  {
    id: "no-focus-border",
    re: /(?<![\w-])[^\s"'`{}]*(?:focus|data-focused|popup-open)[^\s"'`{}]*:border-(?!border\b|0\b|[248]\b|[xytbselr]\b|[xytbselr]-[0248]\b|solid\b|dashed\b|dotted\b|double\b|none\b|hidden\b)[a-z]/g,
    msg: "focus border (FOC-14): a border never changes colour on focus or while active — base.css's background tint is the focus cue, and an invalid border holds in every state (no `not-focus:` guard). No focus:/focus-visible:/focus-within:/has-[…:focus]:/data-focused:/data-popup-open: border colour. The one exception is text entry's `…:border-input-focus` in the TEXT_ENTRY_FOCUS_BORDER_FILES components",
  },
  // BRD-1 (ours since MK 2026-09-23) — a surface separates with a real 1px `border border-border`,
  // never shadcn's `ring-1 ring-foreground/10` box-shadow outline. The reset had taken upstream's
  // ring, `foundations/elevation.mdx` kept describing a border, and consumers read the ring as an
  // unwanted outline; the Regent audit is what surfaced the contradiction. Card, dialog,
  // alert-dialog, popover, hover-card, select, the three menus, combobox, navigation-menu and
  // settings-row each carry the swap in their patch, and this rule is what keeps the next upstream
  // pull from bringing the ring back — the same job `no-focus-ring-glow` does for the halo.
  //
  // Keyed on BOTH halves of an outline, under any variant, since either alone is enough to draw
  // one: the 1px WIDTH (`ring-1`, `ring-px`, `ring-[1px]`, and bare `ring`, which Tailwind v4
  // compiles to 1px — nothing in this system is a 1px ring except a surface edge; focus is a
  // tint, FOC-13) and the hairline INKS (`foreground`, `border`, `black`, `white`, `input`,
  // `sidebar-border`, with or without an alpha), each also as its `inset-ring` twin. The first
  // version keyed only on `ring-foreground/…` and let `ring-1 ring-border`, `ring-1 ring-black/10`
  // and the floating sidebar's `ring-sidebar-border` through (review round 1, 2026-09-23); the
  // second missed bare `ring` and `inset-ring` (round 2).
  //
  // Bare `ring` is also an English word ("never a ring") and a token NAME (`["border", "ring"]`),
  // so that one spelling is not matched on the line at all. `bareRingClass` reads it from the
  // AST's string literals: at a class POSITION (a `className`/`class` attribute or property, a
  // class-named binding, a `cn`/`cva`/`clsx` argument) every token is a class, so a lone `"ring"`,
  // `cn("rounded-lg", "ring", …)`, `[&>div]:ring` and a list continued across lines all count;
  // anywhere else only a literal every token of which is class-shaped, with another utility
  // beside the ring. Prose in an `aria-label` or `title` is never a class position (round 3).
  // Avatar's `ring-2 ring-background` is NOT this — it is the page-coloured gap between stacked
  // avatars in a group, a separator rather than an outline — and neither is a bare focus-ring
  // COLOUR such as `ring-sidebar-ring` (upstream's vestigial ring colour, painted by nothing since
  // FOC-13 removed the width). Both stay legal; the positive specimen in
  // `verify-design-lint-structural.mjs` observes it.
  {
    id: "no-surface-ring",
    re: /(?:^|[\s"'`:])(?:inset-)?ring-(?:1|px|\[1px\]|(?:foreground|border|black|white|input|sidebar-border)(?:\/[\w.[\]]+)?)(?=[\s"'`]|$)/,
    // Bare `ring` / `inset-ring` is also an English word, so it is not matched on the line at all:
    // `bareRingClass` reads it from the AST's string literals, in the per-literal pass below.
    msg: "surface ring outline (BRD-1): cards and floating surfaces draw `border border-border` (the sidebar `border-sidebar-border`), not a 1px `ring-*` box-shadow outline in any ink",
  },
  // TYP-15 — the ramp owns tracking; a component never restates it.
  //
  // NEGATIVE tracking is an optical correction that scales with size, and the `@theme inline`
  // bridge owns it: per-size `--text-*--letter-spacing` for the heading tier (`text-lg` and up,
  // −0.012em at 18px to −0.06em at 72px), with the COPY tier held at zero, which is Geist's own
  // copy/heading split. A local `tracking-tight` either restates that or contradicts it, and
  // because Tailwind compiles the ramp as `letter-spacing: var(--tw-tracking, <ramp value>)`, the
  // local class SILENTLY WINS — one component quietly stops obeying the global ramp while
  // everything still looks fine.
  //
  // POSITIVE tracking is banned too, and the reason is worth keeping. The first version of this
  // rule allowed `tracking-wide`/`wider` after it flagged twelve uppercase mono eyebrows across
  // the docs shell — a rationalisation of the pattern rather than a judgement about it. Those
  // labels should not have been uppercase at all: `design.md` § Voice & content says sentence case
  // for everything, and TYP-7 (ours since 2026-12-20) answers "uppercase is mono-only" with
  // simply "no uppercase". Positive tracking exists to make uppercase legible; delete the
  // uppercase and it has no remaining job. Both went (2026-09-22, MK).
  //
  // `tracking-widest` is the ONE allowance and it is not the same thing: the keyboard-shortcut
  // hint (`⌘K`) in Command, Menubar, DropdownMenu and ContextMenu, where the spacing separates
  // glyph keys rather than compensating for a case transform. It is upstream's own idiom in
  // upstream's own four files.
  {
    id: "raw-tracking",
    re: /\btracking-(?!widest\b)[a-z0-9[\]().-]+/g,
    msg: "raw letter-spacing (TYP-15): the ramp in the @theme bridge owns tracking and a local `tracking-*` silently overrides it through `var(--tw-tracking, …)`. Only `tracking-widest` (the keyboard-shortcut hint idiom) is allowed — positive tracking existed to serve uppercase, and uppercase is gone",
  },
  // No uppercase. `design.md` § Voice & content: sentence case for EVERYTHING — buttons, headings,
  // labels, body, toasts. TYP-7 (ours since 2026-12-20) reads "No uppercase transform", enforced here;
  // the old `uppercase-mono` rule was deleted because upstream has none, not because the transform
  // became free. Twelve `font-mono text-xs uppercase` eyebrows had survived across the docs shell
  // regardless.
  //
  // Two of them were not a matter of taste at all: the home page rendered real CSS custom-property
  // names through the transform, so `--text-lg` displayed as `--TEXT-LG` — a false identifier on a
  // design-system docs site. That is the strongest argument against the utility. Where a string
  // genuinely IS uppercase, write it uppercase; do not transform it in CSS, where it silently
  // rewrites whatever it is handed.
  {
    id: "uppercase-transform",
    re: /(?:^|[\s:"'])uppercase\b/g,
    msg: "`uppercase` text transform (TYP-7; design.md § Voice & content is sentence case for everything). It also REWRITES its content, which turned token names like `--text-lg` into `--TEXT-LG`. If a string is uppercase, write it that way in the string",
  },
  // COL-24 + INT-4 (ours, operator 2026-10-31) — one interaction state formula. A hover is the
  // `state-layer` utility (a translucent foreground layer over any rest fill, held through a press),
  // never an opaque neutral colour: `hover:bg-muted` and friends read 0 on a muted ground and four
  // times stronger on the dark page than in light, which is what the operator saw. And an inner tile
  // never swaps its fill on its row's hover (`group-hover/…:bg-background` turned it black in dark):
  // tiles are `bg-state-tile`, which composes with the row.
  {
    id: "opaque-state-fill",
    re: /(?<![\w-])(?:[^\s"'`{}]*:)?(?:hover|group-hover\/[\w-]+|\[[^\s"'`{}]*:hover[^\s"'`{}]*\]):bg-(?:(?:muted|accent|sidebar-accent|secondary)(?:\/\d+)?|background|\[color-mix\(in_oklch,var\(--(?:secondary|muted|accent)\)[^\]]*\])(?=[\s"'`]|$)/g,
    msg: "opaque state fill (COL-24): a hover is the `state-layer` utility (translucent `--state-hover` over any fill), not `hover:bg-muted`/`bg-accent`/`bg-sidebar-accent`/`bg-secondary`; an inner tile is `bg-state-tile` and never swaps its fill on the row's hover",
  },
  // COL-27 (ours, operator 2026-11-25) — an accent theme re-points `primary`, so each use names its
  // role. `text-primary` is refused in every spelling: a done check must not turn violet (`check`),
  // a link in text is `link`, and the accent as ink is `primary-text`, the shade gated to be readable
  // on page and tint. A solid control's hover, held through a press, is the real shade
  // `primary-hover`: `hover:bg-primary/80` would fade a coloured fill under its label. A tint's own
  // hover (`hover:bg-primary/12` on a chosen reaction) is not a solid fill and passes.
  {
    id: "accent-role",
    re: /(?<![\w-])text-primary(?![\w-])|(?:hover|active)[^\s"'`{}]*:bg-primary\/(?:[5-9]\d|100|\[)/g,
    msg: "accent role (COL-27): `text-primary` is `text-check` (a done check), `text-link` (a link in text) or `text-primary-text` (accent ink); a solid fill's hover (and press) is `bg-primary-hover`, never an opacity",
  },
  // TYP-18 — no arbitrary font size.
  //
  // An arbitrary value bypasses the `--text-*` namespace entirely, so it can never receive the
  // ramp's line-height or letter-spacing and it sits on no tier anyone can name. Upstream's three
  // `text-[0.8rem]` sites are now on the ramp (`button`/`toggle` sm at `text-sm`, `calendar`'s
  // dense grid labels at `text-xs`).
  //
  // Matches a LENGTH only, so `text-[var(--x)]`, `text-[#fff]` (the `hex-color` rule's job) and
  // arbitrary colour values are not this rule's business.
  {
    id: "arbitrary-text-size",
    re: /\btext-\[[0-9.]+(?:px|r?em|ch|ex|pt)\]/g,
    msg: "arbitrary font size (TYP-21): an arbitrary value bypasses the --text-* namespace, so it receives neither the ramp's line-height nor its letter-spacing — use a ramp step (13 px is `text-small`, 15 px `text-chat`)",
  },
];

/**
 * The `important` rule's class-string half: Tailwind's `!` modifier (`p-0!`, legacy `!p-0`) compiles
 * to `!important` exactly as a hand-written declaration does, so the raw-CSS rule alone left the
 * commonest spelling unchecked. Found 2026-09-23 by the Regent consumer audit.
 *
 * EXPLICIT, COUNTED, fail-closed in both directions — the shape `RAW_INTERACTIVE_EXEMPTIONS` uses.
 * A file not listed here may carry no `!` modifier; a listed file must carry EXACTLY its count, so
 * adding one and removing the last both force a re-read of the rationale. Keyed by the path TAIL
 * starting at `/ui/` or `/blocks/`, so the canonical file and its byte-identical docs copy-in
 * (`apps/docs/components/ui/…`) share one entry and nothing else can borrow it.
 *
 * Every entry but the last two is UPSTREAM VERBATIM — the `!` is in
 * `vendor/shadcn/4.21.0/{ui,blocks}/…` and byte parity holds it there; stripping it would be a patch
 * hunk with no decision ID behind it. It exists where upstream must beat a declaration of equal
 * specificity from a composed part (Command over Dialog and InputGroup, a Sidebar button collapsing
 * to icon size, the Tooltip arrow over its side offset). The two of ours say why on their own line.
 */
// FOC-14's text-entry exception (MK 2026-09-27): text inputs, textarea, the bordered field groups
// that frame one, and TextEdit's `boxed` variant show focus as a subtle darker border that eases
// in, and no fill. Keyed by the file's REPO PATH tail (the canonical registry file and its docs
// copy-in share `ui/<name>.tsx`), and the ONLY class token it lets through is one ending in
// `:border-input-focus` — any other focus border colour in these files still fails.
const TEXT_ENTRY_FOCUS_BORDER_FILES = [
  "ui/input.tsx",
  "ui/textarea.tsx",
  "ui/input-group.tsx",
  "ui/combobox.tsx",
  "ui/questionnaire.tsx",
  "ui/text-edit.tsx",
  "ui/template-editor.tsx",
  // ChatComposer's card is a `data-field-group` framing a `framed` TextEdit, which draws no border.
  "ui/composer.tsx",
  // The same card's surface (a lib of its own), shared by CommentComposer without ChatComposer.
  "lib/composer-surface.ts",
  // A draft's fields read as words and wear the outline only while typed in (operator, 2026-12-24).
  "ui/draft-block.tsx",
];
const TEXT_ENTRY_FOCUS_BORDER = /:border-input-focus$/;
const isTextEntryFocusBorderFile = (file) => {
  const path = file.replaceAll("\\", "/");
  return TEXT_ENTRY_FOCUS_BORDER_FILES.some((tail) =>
    path.endsWith(`/${tail}`),
  );
};

// OVL-13 theme scopes — the `@theme inline` bridge (`--color-foreground: var(--foreground)`) is
// declared once, on `:root`, and a custom property resolves where it is declared: a
// `var(--color-foreground)` read inside a `.dark` subtree, a scoped portal or a pinned-theme region
// is the ROOT theme's value. Registry source reads the runtime token (`var(--foreground)`) or a
// colour utility instead. The names are the semantic token contract's own keys, so a new token is
// covered the day it lands; chart series keys (`--color-desktop`) are not in it.
const COLOR_BRIDGE_NAMES = Object.keys(
  JSON.parse(
    readFileSync(
      join(REPO_ROOT, "packages/design-tokens/tokens/semantic.tokens.json"),
      "utf8",
    ),
  ),
).filter((key) => !key.startsWith("$"));
// A read is `var(` or Tailwind's `(` / `(color:` shorthand opener, then the name; whitespace
// (newlines included) may sit between them.
const COLOR_BRIDGE_READ = new RegExp(
  `\\((?:\\s*color:)?\\s*--color-(${COLOR_BRIDGE_NAMES.sort((a, b) => b.length - a.length).join("|")})(?![\\w-])`,
  "g",
);
// Upstream's own local variable: chart.tsx's tooltip indicator assigns `--color-border` on its own
// style and reads it as `border-(--color-border)`. Named and counted, never inferred from the file.
const COLOR_BRIDGE_LOCAL_READS = { "ui/chart.tsx": { border: 1 } };
const NO_COLOR_BRIDGE_MSG =
  "reads the `@theme inline` colour bridge, which resolves once on `:root` and so paints the light value inside a dark or scoped theme — use the runtime token (`var(--foreground)`) or a colour utility";
const colorBridgeReads = (file, src) => {
  const path = resolve(file).replaceAll("\\", "/");
  const local =
    Object.entries(COLOR_BRIDGE_LOCAL_READS).find(([tail]) =>
      path.endsWith(`/registry/${tail}`),
    )?.[1] ?? {};
  const seen = {};
  const found = [];
  for (const m of src.matchAll(COLOR_BRIDGE_READ)) {
    seen[m[1]] = (seen[m[1]] ?? 0) + 1;
    if (seen[m[1]] <= (local[m[1]] ?? 0)) continue;
    found.push({
      line: src.slice(0, m.index).split("\n").length,
      name: m[1],
    });
  }
  return found;
};

const NO_RADIUS_RAMP_MSG =
  "radius off the role scale (BRD-12): use the role corner — rounded-control (in-page controls), -segment (a control in a control), -icon (icon buttons), -capsule (what floats), -chip, -inline (tokens in text), -mark, -item (rows, tooltips), -block, -card, -bubble, -overlay, -tile (square media) — never a ramp step, bare `rounded`, an arbitrary length, a radius variable or the token's own name (`corner-tile` is no class)";
const RADIUS_ROLES = new Set([
  "none",
  "full",
  "[inherit]",
  "control",
  "segment",
  "icon",
  "capsule",
  "chip",
  "inline",
  "mark",
  "item",
  "block",
  "card",
  "bubble",
  "overlay",
  "tile",
  // A concentric corner inside a `corner-scope` (DS-2.13, BRD-12, decision 70): the outer role
  // less the inset, e.g. the design's 14px rows and tiles (20 − 6).
  "(--corner-inner)",
]);
/** A corner token's own name, `corner-tile`. By name, so an icon's (`corner-down-left`) passes. */
const CORNER_TOKEN =
  /^corner-(?:control|segment|icon|capsule|chip|inline|mark|item|block|card|bubble|overlay|tile|popover|composer-inner)$/;
const RADIUS_TOKEN =
  /^!?rounded(?:-(?:t|r|b|l|s|e|tl|tr|br|bl|ss|se|es|ee))?(?:-(.+?))?!?$/;

const NO_SURFACE_RING_MSG = RULES.find(
  (rule) => rule.id === "no-surface-ring",
).msg;

const UPSTREAM_IMPORTANT =
  "upstream verbatim (vendor/shadcn/4.21.0) — overrides an equal-specificity declaration of a composed part; byte parity holds it";
// TYP-18's one exception (operator, Regent Layout v2, 17-11-2026: "numbers size can be reduced a
// bit … reduce the size of it, the font size of it. Because it's completely covering the icon."):
// the count badge on a navigation icon — `RailBadge`, used by the rail and the phone bottom bar —
// is 10px with tabular numerals. Only that token, only in that file; every other text stays on
// the ramp at 12px or more.
const NAV_COUNT_TEXT = "text-[0.625rem]";
const NAV_COUNT_TEXT_FILE = /\/ui\/rail\.tsx$/;
// TYP-18's second exception (operator, UI ground rules M2, 18-11-2026: the members stack's "+N"
// pill is "the same 24px height … 11px semibold tabular"): only that token, only in that file.
const MEMBERS_COUNT_TEXT = "text-[0.6875rem]";
const MEMBERS_COUNT_TEXT_FILE = /\/ui\/members-stack\.tsx$/;

const IMPORTANT_MODIFIER_EXEMPTIONS = new Map([
  ["/ui/command.tsx", { count: 7, rationale: UPSTREAM_IMPORTANT }],
  ["/ui/menubar.tsx", { count: 1, rationale: UPSTREAM_IMPORTANT }],
  ["/ui/button-group.tsx", { count: 2, rationale: UPSTREAM_IMPORTANT }],
  ["/ui/pagination.tsx", { count: 2, rationale: UPSTREAM_IMPORTANT }],
  ["/ui/attachment.tsx", { count: 1, rationale: UPSTREAM_IMPORTANT }],
  [
    "/blocks/chart-bar-interactive/chart-bar-interactive.tsx",
    { count: 2, rationale: UPSTREAM_IMPORTANT },
  ],
  [
    "/blocks/chart-line-interactive/chart-line-interactive.tsx",
    { count: 1, rationale: UPSTREAM_IMPORTANT },
  ],
  [
    "/ui/data-table-parts.tsx",
    {
      count: 2,
      rationale:
        "ours — `pe-2!` reinstates the trailing padding upstream's TableHead zeroes on a checkbox cell, keeping the 24px select-all target inside its column (A11Y-2, measured by the geometry lane)",
    },
  ],
  [
    "/ui/media-player-controls.tsx",
    {
      count: 1,
      rationale:
        "ours — `*:min-h-0!` releases upstream Slider's vertical `min-h-40` floor inside the volume pill, which it would otherwise overhang; the floor has equal specificity and no decision row to patch it",
    },
  ],
]);

/**
 * The `!`-modifier tokens in one class literal. A token qualifies only if it is shaped like a
 * utility — it carries a `-`, `:` or `[` — so prose that ends in an exclamation mark ("Heads up!")
 * is never read as a class. That shape test is the whole prose filter: a literal that spans lines
 * (a multi-line template class string) is split on every whitespace run like any other, because
 * skipping it returned `[]` and let `p-0!` through on the second line (review round 1, 2026-09-23).
 */
function importantModifierTokens(lit) {
  return lit.split(/\s+/).filter((token) => {
    if (token === "!important" || !/[-:[]/.test(token)) return false;
    // `![…]` is Tailwind's important arbitrary PROPERTY only when the bracket closes inside the
    // token and holds `prop:value`; markdown image syntax (`![Alt text](url)`) is neither.
    if (
      /(?:^|:)!\[/.test(token) &&
      !/(?:^|:)!\[[^\]\s]+:[^\]\s]+\](?!\()/.test(token)
    )
      return false;
    const bare = token.replace(/\[[^\]]*\]/g, "[]");
    return /[\w\])%]!$/.test(bare) || /(?:^|:)!-?[a-z@*[]/.test(bare);
  });
}

// Inline <svg> used as an icon is banned in component source — use a sanctioned lucide icon or the
// `Icon`/`BrandIcon` wrapper. Allowlist files that legitimately draw a NON-icon graphic primitive
// with SVG geometry — those aren't icons. `empty` draws upstream's decorative backdrop.
// Two entries have left this list rather than being carried: the mirrored lucide-animated icons
// (now data modules over one factory with no JSX at all, which `tooling/verify-animated-icons.mjs`
// asserts directly) and `progress-indicator`, whose determinate ring went with the component when
// Batch 7a of the shadcn reset retired it for `progress` + `spinner`. An exemption that can no
// longer be reached is an exemption that should not exist.
// `status-icon` draws Linear's workflow glyphs (partial-fill pies, dashed ring) on a 16-unit grid,
// which no lucide glyph expresses — operator-approved 09-10-2026 when the VegaStack web app moved to that set.
// `qr-code` draws a QR matrix as one SVG path — a scannable graphic, not an icon (MK blanket
// approval 27-10-2026, D19, web app product-cohesion W2-MTG).
// `kpi-card` draws a KPI's trend as one aria-hidden sparkline polyline — a data graphic, not an icon
// (VegaStack agents overhaul P3, operator batch approval 10-11-2026).
// `text-spinner` draws the loader's bolt as a 13-dot matrix whose rows animate on their own — a
// dot-matrix graphic no icon can express (Regent bolt loader, operator 15-11-2026, ICO-8 amended).
// `chart-view` draws a ChartSpec payload's marks (axes, bars, lines, slices, cells) as SVG — the
// chart itself, not an icon (web app workspace-analytics plan §18.1, operator batch approval
// 02-12-2026).
// inline-svg-icon: `project-ring` draws a progress ring (DS-2.45, decision 92), a graphic primitive
// like `status-icon`'s, not an icon a lucide glyph could stand in for. `illustration` draws the
// hand-drawn set (DS-2.23, decision 27): drawings with an ink and an accent layer and the sketch
// filter, generated from registry/illustrations/*.svg, which no icon could stand in for.
// `media-dock-timeline` draws the recording's waveform as one path: a data graphic, not an icon.
// `status-glyph` draws two state marks lucide has no glyph for: the done disc with its check cut out,
// in the phone app's own geometry (operator, 2026-12-24), and the needs-you ring with its dot.
// `toast` draws a progress toast's ring as it fills (API-29, table header review TBH-13): a data
// graphic like `project-ring`'s, not an icon.
const SVG_GRAPHIC_ALLOWLIST =
  /(?:^|\/)(?:empty|workflow-icon|qr-code|kpi-card|status-glyph|text-spinner|agent-face|chart-view|stack-bar|project-ring|illustration|media-dock-timeline|toast)\.tsx$/;

/**
 * `icon-button-name`'s host escape hatch (Batch 4 of the shadcn reset, 2026-09-18).
 *
 * Upstream never puts the name on the Button. It puts the Button in a `render` prop and names the
 * HOST — `<Dialog.Close render={<Button size="icon-sm" />}><XIcon /><span className="sr-only">
 * Close</span></Dialog.Close>`, or `<Toast.Close aria-label="Close toast" render={render} />`.
 * The rendered control is the host element wearing the Button's classes, so the accessible name is
 * the host's, and a rule that only reads the Button's own attributes reports four false positives
 * against dialog, sheet, toast and their mirror.
 *
 * The invariant is unchanged — an icon-only control must have an accessible name. What changes is
 * WHERE the rule is allowed to find it: on the Button, or on the host that renders it. A Button in
 * a `render` position with an anonymous host still fails, and
 * `tooling/verify-design-lint-structural.mjs` observes both halves.
 */
function namedByHost(button, sf) {
  const nameOn = (opening) => {
    const attrs = opening.attributes.properties.filter(ts.isJsxAttribute);
    if (
      attrs.some((a) => /^aria-(label|labelledby)$/.test(a.name.getText(sf)))
    ) {
      return true;
    }
    // An `sr-only` label anywhere in the host's own children is the other upstream spelling.
    const element = ts.isJsxOpeningElement(opening) ? opening.parent : null;
    return element ? /\bsr-only\b/.test(element.getText(sf)) : false;
  };

  // 0. `<Button size="icon"><Icon /><span className="sr-only">Go to next page</span></Button>` —
  //    the name is on the Button's OWN children. Batch 8 of the shadcn reset (2026-09-18) is why
  //    this clause exists: upstream's blocks spell an icon control exactly this way, and the rule
  //    reported four correctly-named controls in upstream's dashboard block as anonymous. It is the same
  //    evidence `nameOn` already accepts from a host, read one element closer — not a widening:
  //    a Button with no name anywhere still fails, which the structural gate observes.
  if (ts.isJsxOpeningElement(button) && nameOn(button)) return true;

  // 1. `<Host render={<Button size="icon" />}>` — walk up to the `render` attribute's own element.
  for (let node = button.parent; node; node = node.parent) {
    if (ts.isJsxAttribute(node) && node.name.getText(sf) === "render") {
      const host = node.parent.parent;
      return nameOn(host);
    }
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) break;
    if (ts.isFunctionLike(node)) break;
  }

  // 2. `function Close({ render = <Button size="icon" />, … })` — the host is whichever element in
  //    the same function forwards that binding on. Only a binding literally named `render`
  //    qualifies, so this cannot be stretched into "some Button somewhere is named".
  const binding = (() => {
    for (let node = button.parent; node; node = node.parent) {
      if (ts.isBindingElement(node) || ts.isVariableDeclaration(node)) {
        return node.name.getText(sf) === "render" ? node : null;
      }
      if (ts.isFunctionLike(node)) return null;
    }
    return null;
  })();
  if (!binding) return false;

  let owner = binding.parent;
  while (owner && !ts.isFunctionLike(owner)) owner = owner.parent;
  if (!owner) return false;

  let named = false;
  const visit = (node) => {
    if (named) return;
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const forwards = node.attributes.properties.some(
        (a) =>
          ts.isJsxAttribute(a) &&
          a.name.getText(sf) === "render" &&
          /^\{\s*render\s*\}$/.test(a.initializer?.getText(sf) ?? ""),
      );
      if (forwards && nameOn(node)) named = true;
    }
    ts.forEachChild(node, visit);
  };
  visit(owner);
  return named;
}

// Native controls are allowed only where the component owns a semantic adapter/integration that a
// higher-level VegaStack control cannot replace. Exact per-tag counts fail closed in BOTH directions:
// adding a control and removing the last reviewed control require re-auditing this rationale list.
// `/attachment.tsx` USED to be the first entry here, counting one native-button fallback. Batch 6
// of the shadcn reset (2026-09-18) reset the file onto upstream, whose `AttachmentTrigger` reaches
// its button through `useRender({ defaultTagName: "button" })` and writes no `<button>` JSX at all,
// so the count went to zero. The rule fails closed in both directions precisely so that shows up:
// the entry is DELETED rather than carried at `{}`, because an exemption that can no longer be
// reached is an exemption that should not exist (the same call Batch 5 made on the geometry lane's
// `resizableNested` exclusion).
const RAW_INTERACTIVE_EXEMPTIONS = new Map([
  [
    "registry/ui/searchable-select.tsx",
    {
      counts: { input: 2 },
      rationale:
        "raw-interactive-html, the form's values for a phone sheet and an inline list (TBH-7): hidden inputs posting each chosen key under `name`, and one unseen, untabbable nameless input that `required` refuses while nothing is chosen, kept in the form while the sheet comes and goes; no person types in them, and a refused submit hands focus to the trigger or the list",
    },
  ],
  [
    "registry/ui/decision-line.tsx",
    {
      counts: { button: 2 },
      rationale:
        "raw-interactive-html, smart input's decision line (DS-2.46): each decided value is a button inside running text that keeps the sentence's baseline and dotted underline, and +n more is a word in the line; Button's box, height and padding would break the sentence",
    },
  ],
  [
    "registry/ui/fill-from-text.tsx",
    {
      counts: { textarea: 1 },
      rationale:
        "raw-interactive-html, Fill from text (DS-2.46): a chrome-less sentence field inside its tinted card that grows with its text; Textarea exists to add the border and padding the card already draws",
    },
  ],
  [
    "registry/ui/leave-empty.tsx",
    {
      counts: { button: 1 },
      rationale:
        "raw-interactive-html, a picker's None fits row (DS-2.46): a full-width option row with a lead and a label, the shape of the picker's other options; Button's pill box would make it a control among rows",
    },
  ],
  [
    "registry/ui/placeholder.tsx",
    {
      counts: { button: 1 },
      rationale:
        "raw-interactive-html, a draft's placeholder (DS-2.40, decision 75): a gap inside running text that keeps the sentence's baseline, wraps with it and wears a solid underline; Button's box, height and padding would break the sentence",
    },
  ],
  [
    "registry/ui/pick.tsx",
    {
      counts: { button: 5, input: 2 },
      rationale:
        "raw-interactive-html, smart input's picker bodies (DS-2.46): option rows (role=option), choice chips, style thumbnails and colour swatches are full-bleed option shapes in a listbox, not Buttons; Something else and the amount are chrome-less fields inside the picker's own hairline row",
    },
  ],
  [
    "registry/ui/place-chip.tsx",
    {
      counts: { button: 1 },
      rationale:
        "raw-interactive-html, the Place chip (DS-2.45): a value chip (8px corner, tinted by who filled it) is the Pick trigger and holds a FillValue; Button's pill shape and fills do not draw a field value",
    },
  ],
  [
    "registry/ui/place-tree.tsx",
    {
      counts: { button: 2, input: 1 },
      rationale:
        "raw-interactive-html, the place tree (DS-2.45): place rows are full-width options in a listbox and the fold chevron sits in the row's gutter; the search is a chrome-less field at the top of the picker",
    },
  ],
  [
    "registry/ui/home.tsx",
    {
      counts: { button: 1 },
      rationale:
        "ConversationOpening's starter card: the whole card is the control and its tone lives on ::before so hover widens it on the inline axis only (operator UI-character idea 1); Button's box, height and fill would fight that",
    },
  ],
  [
    "registry/ui/thread-block-rows.tsx",
    {
      counts: { button: 3 },
      rationale:
        "raw-interactive-html, ThreadLine's title when the host opens the thread by callback (a title in the body ink that underlines on hover, matching the AppLink title it stands in for), ThreadStateLine's quiet Show details text toggle on the text column (operator review: no control box, no 8px button inset), and the compact ThreadLine opened by callback (DS-2.43): the whole bordered card is the one control, as its link form is; Button's box, height and padding would fight the card",
    },
  ],
  [
    "registry/ui/agent-card.tsx",
    {
      counts: { button: 2 },
      rationale:
        "raw-interactive-html, AgentCard picked by callback (DS-2.43, a template to start from): the whole card or tile is the one control, as its link form is; Button's box, height, padding and fill would fight the card's band and the tile's two-line layout",
    },
  ],
  [
    "registry/ui/comments.tsx",
    {
      counts: { input: 1 },
      rationale:
        "the hidden file-picker bridge the Attach button clicks synchronously in its gesture (the lazy editor may not be mounted yet) — opening a file dialog needs a native <input type=file>; no VegaStack control substitutes for it",
    },
  ],
  [
    "registry/ui/editable-cell.tsx",
    {
      counts: { input: 1, textarea: 1 },
      rationale:
        "the chrome-less inline field laid over its own text: edit must look like view (no border, ring, padding or background), which Input and Textarea exist to add",
    },
  ],
  [
    "registry/ui/dropzone.tsx",
    {
      counts: { input: 1 },
      rationale:
        "the display:none form/picker bridge behind the role=button drop surface — react-dropzone's prop-getter must attach to a native <input type=file>; no VegaStack control substitutes for it",
    },
  ],
  [
    "registry/ui/avatar-picker.tsx",
    {
      counts: { input: 1 },
      rationale:
        "the hidden file-picker bridge the Upload photo button opens through use-file-drop's open() — react-dropzone's prop-getter must attach to a native <input type=file>; no VegaStack control substitutes for it",
    },
  ],
  [
    "registry/ui/text-edit-editor.tsx",
    {
      counts: { input: 1 },
      rationale:
        "the hidden file-picker bridge the image panel's Upload and the slash menu's File open through use-file-drop's open() — react-dropzone's prop-getter must attach to a native <input type=file>; no VegaStack control substitutes for it",
    },
  ],
  [
    "registry/ui/data-list.tsx",
    {
      counts: { button: 1 },
      rationale:
        "row activation control preserves table semantics \u2014 the sort header composes Button through the shared table parts",
    },
  ],
  [
    "registry/ui/tag-group.tsx",
    {
      counts: { button: 1 },
      rationale:
        "the overflow disclosure control — a Chip rendered as a button, because a chip's root is a span and no VegaStack control is a pill-shaped text button (tag removal became Chip's icon Button in T2)",
    },
  ],
  [
    "registry/ui/person-hover-card.tsx",
    {
      counts: { button: 2 },
      rationale:
        "`NameCard`'s trigger and `PersonHoverCard`'s `trigger=\"name\"` — a name as an inline text trigger inside a sentence (a comment's author, an activity's actor) that must flow and wrap with the surrounding text, where a Button at any size paints its own inline-flex box, height and padding",
    },
  ],
  [
    "registry/ui/person-card.tsx",
    {
      counts: { button: 1 },
      rationale:
        "`PersonCard`'s email, a line of muted text that copies itself on a click (moved from person-hover-card with the card bodies)",
    },
  ],
  [
    "registry/ui/native-select.tsx",
    {
      counts: { select: 1 },
      rationale:
        "NativeSelect IS the tokenized native <select> adapter — the platform picker is the whole point of the component, and no VegaStack control substitutes for it (Select is the rendered alternative, on its own page)",
    },
  ],
  [
    "registry/ui/textarea.tsx",
    {
      counts: { textarea: 1 },
      rationale: "Textarea is the tokenized native textarea adapter",
    },
  ],
  [
    "registry/ui/chip-input.tsx",
    {
      counts: { input: 1 },
      rationale:
        "a type=hidden form-value bridge, one per chip, so a native <form> posts every chip under `name` (DS-21) — not interactive, and no VegaStack control carries a form value without a visible box",
    },
  ],
  // Batch 8 of the shadcn reset (2026-09-18) — upstream's two interactive chart blocks. The
  // control is a full-bleed CARD-HEADER CELL: a border-divided column that fills the header, two
  // stacked text lines inside it (a muted series label over a 30px figure), selected by
  // `data-[active=true]:bg-muted/50`. No VegaStack control substitutes for it — a Button at any
  // size paints its own box, height and horizontal padding where the design wants a seamless
  // header segment, and `ToggleGroup` would impose the pill track the header explicitly is not.
  // Both carry visible text, so they are named text controls, not icon buttons.
  [
    "registry/blocks/chart-bar-interactive/chart-bar-interactive.tsx",
    {
      counts: { button: 1 },
      rationale:
        "upstream's segmented card-header stat cell — a bordered header column with a label and a figure, not a control surface a Button can wear",
    },
  ],
  [
    "registry/blocks/chart-line-interactive/chart-line-interactive.tsx",
    {
      counts: { button: 1 },
      rationale:
        "upstream's segmented card-header stat cell — a bordered header column with a label and a figure, not a control surface a Button can wear",
    },
  ],
]);

const RAW_INTERACTIVE_TAGS = new Set(["button", "input", "select", "textarea"]);

// COL-25 / MOT-14 (operator, 2026-11-13). The agent component set: the chat and its threads, their
// cards and blocks, and the agent panels. `no-status-fill` and `chat-motion-tokens` read only these files; `no-success-check`
// reads all registry source.
const AGENT_UI_FILE =
  /^(?:message-[\w-]+|run-timeline|task-list|plan-card|memory-[\w-]+|agent-[\w-]+|chat-[\w-]+|activity-feed|workflow-icon|status-glyph|text-spinner|upload-panel|context-usage|work-[\w-]+|helpers|composer|run-usage|tool-call-chip|cited-list|file-card|home|thread-[\w-]+|draft-block|review-block|svg-image)\.tsx$/;
const CHECK_ICON =
  /^(?:Check|CheckCheck|CircleCheck|CircleCheckBig|CheckCircle2?|BookmarkCheck|SquareCheck|SquareCheckBig|ListChecks|CopyCheck|BadgeCheck)(?:Icon)?$/;
// Tested against a token's utility with its variants removed (`utilityOf`), so
// `data-[state=error]:bg-warning/10` and `[&>span]:duration-150` are read as what they apply.
const GREEN_INK =
  /^-?(?:text|bg|fill|stroke|border|ring|outline|decoration)-(?:success|green|emerald|tag-green)(?:-|\/|$)/;
const STATUS_FILL = /^bg-(?:success|warning|destructive)(?:\/\d+)?$/;
const RAW_CHAT_MOTION =
  /^(?:duration-(?:\d+|_)|ease-(?:_|linear|in-out|in|out))$/;
const VENDOR_UI = "vendor/shadcn/4.21.0/ui";

// Polish guards (Phase A step 3): reported in "warn" mode; Phase B sets "fail" (or
// `DESIGN_LINT_POLISH=fail` for one run) and they count as violations.
const POLISH_MODE = process.env.DESIGN_LINT_POLISH ?? "warn";
let polishWarnings = 0;
const polish = (line) => {
  if (POLISH_MODE === "fail") {
    console.log(line);
    violations++;
  } else {
    console.log(`⚠ ${line}`);
    polishWarnings++;
  }
};
const POLISH_RAW_MOTION =
  /^(?:duration-(?:[1-9]\d*|_)|ease-(?:_|linear|in-out|in|out)|transition-all|delay-_)$/;
/** Where each canonical part lives (path tail after `registry/`): its own internals may compose. */
const POLISH_AVATAR_GROUP_HOME = new Set([
  "ui/avatar.tsx",
  "ui/members-stack.tsx",
]);
const POLISH_CONFIRM_HOME = new Set([
  "ui/alert-dialog.tsx",
  "ui/confirm-dialog.tsx",
]);
const POLISH_SHARE_HOME = new Set([
  "ui/share-dialog.tsx",
  "ui/member-list.tsx",
  "ui/people-picker.tsx",
  "ui/permission-menu.tsx",
]);

// §7.6 Base UI render contract — a wrapper over a SINGLE Base UI root MUST keep Base UI's
// polymorphic `render` prop in its public API.
// `Omit<..., 'render'>` (or `'value' | 'render'`, etc.) silently removes it, regressing the
// contract. Flag any `Omit<...>` that strips `'render'` in registry component source.
//
// There is NO exemption list any more. `split-button.tsx` was the single entry — a multi-element
// composite with no polymorphic root — and Batch 7a of the shadcn reset retired it in favour of
// upstream's `button-group` example. An exemption that can no longer be reached is an exemption
// that should not exist (the call Batch 5 made on the geometry lane's `resizableNested`, and
// Batch 6 on `/attachment.tsx`'s raw-interactive count). A composite that genuinely owns no single
// root has no `render` prop to begin with, which is not the same thing as stripping one.

function sourceFileFor(file, src) {
  return ts.createSourceFile(
    file,
    src,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
}

// Parse actual string/template literal nodes instead of pairing quote characters with a regex.
// Comments and apostrophes outside literals are therefore structurally incapable of disabling the
// transition/truncation/motion/uppercase rules for the rest of a source line.
const INLINE_RADIUS_KEY =
  /^border(?:(?:Top|Bottom)(?:Left|Right)|(?:Start|End)(?:Start|End))?Radius$|^border(?:-[a-z]+)*-radius$/;
const ROLE_RADIUS_VALUE =
  /^var\(--(?:corner|radius)-(?:control|segment|icon|capsule|chip|inline|mark|item|block|card|bubble|overlay|tile)\)$/;

/** BRD-12: every style-object radius whose value is a number or a non-role string, with its line. */
function inlineRadiusLiterals(file, src) {
  if (!/radius/i.test(src)) return [];
  const sf = ts.createSourceFile(
    file,
    src,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const found = [];
  const visit = (node) => {
    if (ts.isPropertyAssignment(node)) {
      const name = node.name;
      const keyNode = ts.isComputedPropertyName(name) ? name.expression : name;
      const key =
        ts.isIdentifier(keyNode) ||
        ts.isStringLiteral(keyNode) ||
        ts.isNoSubstitutionTemplateLiteral(keyNode)
          ? keyNode.text
          : null;
      if (key && INLINE_RADIUS_KEY.test(key)) {
        let value = node.initializer;
        while (
          ts.isParenthesizedExpression(value) ||
          ts.isAsExpression(value) ||
          ts.isSatisfiesExpression(value) ||
          ts.isNonNullExpression(value) ||
          ts.isTypeAssertionExpression(value)
        )
          value = value.expression;
        const literal =
          ts.isNumericLiteral(value) ||
          (ts.isPrefixUnaryExpression(value) &&
            ts.isNumericLiteral(value.operand)) ||
          ((ts.isStringLiteral(value) ||
            ts.isNoSubstitutionTemplateLiteral(value)) &&
            !ROLE_RADIUS_VALUE.test(value.text.trim()));
        if (literal)
          found.push({
            line: sf.getLineAndCharacterOfPosition(value.getStart(sf)).line + 1,
          });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return found;
}

function staticStringLiterals(file, src) {
  if (!/\.tsx?$/.test(file)) return [];
  const sourceFile = sourceFileFor(file, src);
  const literals = [];
  // `template` marks a literal whose text was ASSEMBLED from a template's static spans joined by
  // a space. That join is synthetic: it inserts separators that were never in the source, so any
  // rule about the literal's own whitespace would be reading the joiner rather than the author.
  // `classPosition` marks a literal the AST places where only classes go (see `CLASS_POSITION`).
  const push = (node, text, template, classPosition) => {
    const line =
      sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile)).line +
      1;
    literals.push({ text, line, template, classPosition });
  };
  const nameOf = (node) =>
    node && (ts.isIdentifier(node) || ts.isStringLiteral(node))
      ? node.text
      : node && ts.isPropertyAccessExpression(node)
        ? node.name.text
        : "";
  const unwrap = (node) => {
    while (
      node &&
      (ts.isParenthesizedExpression(node) ||
        ts.isAsExpression(node) ||
        ts.isSatisfiesExpression(node) ||
        ts.isNonNullExpression(node))
    )
      node = node.expression;
    return node;
  };
  // An EXPRESSION whose value is a class list. Only what can become part of that value is a class
  // position: the literal itself, a template's static text, both sides of a `+` join, the value
  // branches of `&&` / `||` / `??` / `?:`, the elements of an array (`clsx([...])`, `[...].join(" ")`)
  // and a nested class builder. The CONDITIONS those branches hang on, a call's arguments
  // (`k.includes("ring")`, `t("ring")`) and an element-access key (`s["ring"]`) are values, not
  // classes, and are walked as ordinary code (review round 4). `objects` says what an object
  // literal here holds: `"values"` for a named class map (`SIZE_CLASSES = { sm: "…" }`), `"keys"`
  // for clsx's `{ "class": condition }` argument.
  const visitClass = (raw, objects) => {
    const node = unwrap(raw);
    if (!node) return;
    if (ts.isStringLiteralLike(node) || ts.isTemplateExpression(node)) {
      visit(node, true);
      return;
    }
    if (ts.isBinaryExpression(node)) {
      const op = node.operatorToken.kind;
      if (op === ts.SyntaxKind.AmpersandAmpersandToken) {
        visit(node.left, false);
        visitClass(node.right, objects);
        return;
      }
      if (
        op === ts.SyntaxKind.BarBarToken ||
        op === ts.SyntaxKind.QuestionQuestionToken ||
        op === ts.SyntaxKind.PlusToken
      ) {
        visitClass(node.left, objects);
        visitClass(node.right, objects);
        return;
      }
      visit(node, false);
      return;
    }
    if (ts.isConditionalExpression(node)) {
      visit(node.condition, false);
      visitClass(node.whenTrue, objects);
      visitClass(node.whenFalse, objects);
      return;
    }
    if (ts.isArrayLiteralExpression(node)) {
      for (const element of node.elements) visitClass(element, objects);
      return;
    }
    if (ts.isObjectLiteralExpression(node)) {
      for (const property of node.properties) {
        if (!ts.isPropertyAssignment(property)) {
          visit(property, false);
          continue;
        }
        if (objects === "keys") {
          if (ts.isStringLiteralLike(property.name)) visit(property.name, true);
          visit(property.initializer, false);
        } else visitClass(property.initializer, objects);
      }
      return;
    }
    if (ts.isArrowFunction(node) && !ts.isBlock(node.body)) {
      for (const parameter of node.parameters) visit(parameter, false);
      visitClass(node.body, objects);
      return;
    }
    // `[...].join(" ")`: the array is the class list; the separator is not.
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      node.expression.name.text === "join" &&
      ts.isArrayLiteralExpression(unwrap(node.expression.expression))
    ) {
      visitClass(node.expression.expression, objects);
      for (const argument of node.arguments) visit(argument, false);
      return;
    }
    // Everything else — a builder call, a function call, an element access, an identifier — is
    // walked as code; a class builder inside it is found by `visit`'s own builder rule.
    visit(node, false);
  };
  // `cva(base, { variants, compoundVariants, defaultVariants })`: the base, every variant map's
  // VALUES and a compound entry's `class`/`className` are classes. A variant or compound MATCHER
  // value (`{ tone: "ring" }`) and `defaultVariants` name options, not classes.
  const visitCvaConfig = (raw) => {
    const node = unwrap(raw);
    if (!node || !ts.isObjectLiteralExpression(node)) {
      visit(raw, false);
      return;
    }
    for (const property of node.properties) {
      const key = ts.isPropertyAssignment(property)
        ? nameOf(property.name)
        : "";
      const value = ts.isPropertyAssignment(property)
        ? unwrap(property.initializer)
        : null;
      if (key === "variants" && value && ts.isObjectLiteralExpression(value)) {
        for (const group of value.properties) {
          const options =
            ts.isPropertyAssignment(group) && unwrap(group.initializer);
          if (options && ts.isObjectLiteralExpression(options))
            visitClass(options, "values");
          else visit(group, false);
        }
      } else if (
        key === "compoundVariants" &&
        value &&
        ts.isArrayLiteralExpression(value)
      ) {
        for (const entry of value.elements) {
          const compound = unwrap(entry);
          if (!compound || !ts.isObjectLiteralExpression(compound)) {
            visit(entry, false);
            continue;
          }
          for (const field of compound.properties)
            if (
              ts.isPropertyAssignment(field) &&
              /^(?:class|className)$/.test(nameOf(field.name))
            )
              visitClass(field.initializer, "values");
            else visit(field, false);
        }
      } else visit(property, false);
    }
  };
  const visit = (node, inClass) => {
    if (ts.isStringLiteralLike(node)) {
      push(node, node.text, false, inClass);
      return;
    }
    if (ts.isTemplateExpression(node)) {
      push(
        node,
        [
          node.head.text,
          ...node.templateSpans.map((span) => span.literal.text),
        ].join(" "),
        true,
        inClass,
      );
      for (const span of node.templateSpans)
        if (inClass) visitClass(span.expression, "keys");
        else visit(span.expression, false);
      return;
    }
    // A class attribute or property, and a class-named binding: its VALUE is a class expression.
    if (
      (ts.isJsxAttribute(node) ||
        ts.isPropertyAssignment(node) ||
        ts.isVariableDeclaration(node)) &&
      CLASS_POSITION.name.test(nameOf(node.name))
    ) {
      const value = node.initializer;
      ts.forEachChild(node, (child) => {
        if (child !== value) visit(child, false);
      });
      if (value && ts.isJsxExpression(value)) {
        if (value.expression) visitClass(value.expression, "values");
      } else if (value) visitClass(value, "values");
      return;
    }
    if (
      ts.isCallExpression(node) &&
      CLASS_POSITION.builder.test(nameOf(node.expression))
    ) {
      visit(node.expression, false);
      if (nameOf(node.expression) === "cva") {
        const [base, config, ...rest] = node.arguments;
        if (base) visitClass(base, "keys");
        if (config) visitCvaConfig(config);
        for (const argument of rest) visit(argument, false);
      } else
        for (const argument of node.arguments) visitClass(argument, "keys");
      return;
    }
    ts.forEachChild(node, (child) => visit(child, false));
  };
  visit(sourceFile, false);
  return literals;
}

/**
 * Where the AST says a string is a class list: a `className`/`class` (or `*ClassName`) attribute
 * or object property, a binding named like one (`SQUEEZE_CLASS`, `baseClassName`, `classes`), and
 * the arguments of a class builder — `cn`, `cva`, `clsx`, `cx`, `twMerge`, `twJoin`. Within any of
 * those, only what can become part of the class VALUE counts (`visitClass`): the literals, the value
 * branches of `&&` / `||` / `??` / `?:`, array elements, a `cva` base, its variant maps' values and
 * a compound entry's `class`/`className` — never a condition, a call's own arguments, an
 * element-access key, a `cva` matcher or `defaultVariants`. A rule may read a literal found here
 * as classes without guessing.
 */
const CLASS_POSITION = {
  name: /^(?:class|className|classes|\w*(?:ClassName|Class|Classes|_CLASS|_CLASSES))$/,
  builder: /^(?:cn|cva|clsx|cx|twMerge|twJoin)$/,
};
/** Tailwind utilities with no `-` in their name, which a class list may hold beside `ring`. */
const BARE_UTILITIES = new Set([
  "absolute",
  "block",
  "border",
  "contents",
  "container",
  "fixed",
  "flex",
  "grid",
  "group",
  "grow",
  "hidden",
  "inline",
  "invisible",
  "isolate",
  "italic",
  "outline",
  "peer",
  "relative",
  "ring",
  "rounded",
  "shadow",
  "shrink",
  "static",
  "sticky",
  "table",
  "transition",
  "truncate",
  "underline",
  "visible",
]);

// §Build-rules class-glue — two ADJACENT string literals joined by `+` with no separating space.
// JavaScript concatenates them into one word, so the last utility of the left literal and the first
// of the right literal are BOTH destroyed: `"…p-0.5" + "bg-surface-3 …"` ships `p-0.5bg-surface-3`,
// which Tailwind never emits and the browser silently drops. The defect is invisible to every rule
// that reads a literal on its own — `transition-pairing` finds `ease-standard` in the left literal
// and passes while the rendered element has no ease token at all (four live instances on `main`,
// 2026-09-09: switch.tsx ×2, the retired OTP field, number-field.tsx). So it has to be seen
// STRUCTURALLY, at the seam, which is a `BinaryExpression` and not a literal.
//
// Only literal+literal seams are inspected: `"text-" + size` is a deliberate build, not a glue.
// The class-context guard is `LOOKS_LIKE_CLASS_STRING` on either side, so a concatenated prose
// message (an error string split across lines) is not a violation.
// The canonical fix is the `[...].join(" ")` form `input.tsx` uses, which cannot express this bug.
// Padding the seam with a space instead is NOT a fix: `class-whitespace` rejects a leading or
// trailing space inside a class literal, so `+`-concatenated class literals have no correct form.
function classConcatGlueSites(file, src) {
  if (!/\.tsx?$/.test(file)) return [];
  const sourceFile = sourceFileFor(file, src);
  const sites = [];
  // The literal ADJACENT to the seam on the left. `a + b + c` parses left-associatively as
  // `(a + b) + c`, so for the outer node the neighbour is the inner node's own right operand.
  const adjacentLeft = (node) => {
    if (ts.isStringLiteral(node)) return node;
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.PlusToken
    ) {
      return ts.isStringLiteral(node.right) ? node.right : null;
    }
    if (ts.isParenthesizedExpression(node))
      return adjacentLeft(node.expression);
    return null;
  };
  const visit = (node) => {
    if (
      ts.isBinaryExpression(node) &&
      node.operatorToken.kind === ts.SyntaxKind.PlusToken &&
      ts.isStringLiteral(node.right)
    ) {
      const left = adjacentLeft(node.left);
      const right = node.right;
      if (left) {
        const l = left.text;
        const r = right.text;
        const classContext =
          LOOKS_LIKE_CLASS_STRING.test(l) || LOOKS_LIKE_CLASS_STRING.test(r);
        if (
          classContext &&
          l !== "" &&
          r !== "" &&
          !/\s$/.test(l) &&
          !/^\s/.test(r)
        ) {
          sites.push({
            line:
              sourceFile.getLineAndCharacterOfPosition(
                right.getStart(sourceFile),
              ).line + 1,
            glued: `${l.split(/\s+/).at(-1)}${r.split(/\s+/)[0]}`,
          });
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return sites;
}

function renderOmitLines(file, src) {
  if (!/\.tsx?$/.test(file)) return [];
  const sourceFile = sourceFileFor(file, src);
  const lines = [];
  const visit = (node) => {
    if (
      ts.isTypeReferenceNode(node) &&
      node.typeName.getText(sourceFile) === "Omit" &&
      node.typeArguments
        ?.slice(1)
        .some((argument) => /['"]render['"]/.test(argument.getText(sourceFile)))
    ) {
      lines.push(
        sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile))
          .line + 1,
      );
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return lines;
}

// Browser/PWA metadata intentionally uses the broadly supported hex serialization of generated
// semantic theme colors; Satori likewise needs concrete paint values at image-render time.
//
// The email kit's colour module is the one REGISTRY file on the list (MK, 2026-10-05): email clients
// read neither CSS variables nor OKLCH, so `email-tokens.ts` carries the tokens as sRGB hex. It is
// GENERATED from the DTCG sources by `tooling/generate-email-tokens.mjs` and `design:verify` fails
// when it drifts, so the hex in it is never authored. The same file is the one registry file allowed
// a raw `!important`: its dark-mode `<style>` must beat the light colours email clients need inline.
// Every other file in the kit — and everywhere else — stays under both rules.
const EMAIL_TOKENS_FILE =
  /(?:^|\/)registry\/blocks\/email-kit\/email-tokens\.ts$/;
/**
 * The cover drawings (`cover-art.ts` and its groups) are pictures written as code: their paint is part
 * of the drawing, as a photograph's is, and must be the same in light, in dark, in a PDF and on the
 * phone. No interface colour comes from them. The parts that show them stay under the rule.
 */
const COVER_ART_FILE =
  /(?:^|\/)(?:registry|components)\/ui\/cover-art(?:\/[a-z]+)?\.ts$/;
const HEX_COLOR_FILE_ALLOWLIST = new RegExp(
  `apps\\/docs\\/(?:lib\\/og\\.tsx|app\\/(?:layout\\.tsx|manifest\\.ts))$|${EMAIL_TOKENS_FILE.source}|${COVER_ART_FILE.source}`,
);
/**
 * A hex inside an ATTRIBUTE-SELECTOR VALUE is a colour being TARGETED, not one being authored.
 *
 * Batch 6 of the shadcn reset (2026-09-18) is why this exists. Upstream's `chart.tsx` retargets
 * recharts' own hard-coded defaults with `[&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border/50`
 * and `[&_.recharts-dot[stroke='#fff']]:stroke-transparent` — the `#ccc` and `#fff` are recharts'
 * values being MATCHED so a semantic token can replace them, which is COL-20 being enforced rather
 * than broken. A file allowlist would have switched the rule off for the whole of `chart.tsx`,
 * including its real declarations; masking by POSITION leaves every authored hex in every file
 * rejected and reaches only the selector position. Both halves are observed in
 * `tooling/verify-design-lint-structural.mjs` — a bare `#ccc` in the negative specimen, a
 * `[stroke='#ccc']` selector in the positive one.
 */
const SELECTOR_HEX = /\[[^\][]*?=(['"])#[0-9a-fA-F]{3,8}\1\]/g;
function walk(dir) {
  const absoluteRoot = resolve(dir).replaceAll("\\", "/");
  return walkTree(dir, {
    // In --docs-shell mode the component copy-in, previews, and stories are linted by their own
    // invocations; the shell walk skips those subtrees.
    prune: (relative) =>
      docsShellMode &&
      /apps\/docs\/components\/(?:preview|stories|ui)$/.test(
        `${absoluteRoot}/${relative}`,
      ),
    // Lint shipped component source only — skip test files (test scaffolding may use inline sizing).
    include: (relative) =>
      /\.(tsx?|css)$/.test(relative) &&
      !/\.test\.(tsx?)$/.test(relative) &&
      !(docsShellMode && relative.endsWith(".css")),
  });
}

let violations = 0;
for (const root of ROOTS) {
  let files;
  try {
    files = walk(root);
  } catch (err) {
    // Fail loudly: an unreadable/nonexistent root silently reported '✓ clean' and made the
    // whole gate a no-op (--docs-shell shipped that way). Never swallow.
    console.error(`design-lint: cannot read root '${root}': ${err.message}`);
    process.exit(2);
  }
  for (const file of files) {
    const src = readFileSync(file, "utf8");
    const lines = src.split("\n");
    const literals = staticStringLiterals(file, src);

    // The T4 transition-pairing contract is GONE (base-nova, no register row). It required every
    // `transition*` literal to name a `duration-fast/base/slow` token AND an
    // `ease-standard/emphasized/exit/spring` token in the same string. Upstream writes
    // `transition-all`, `transition-colors`, `duration-100` and `ease-in-out` throughout, so the
    // rule now fails on almost every file this system is being rebuilt from.

    // The FIELD-GROUP PAIRING rule is GONE. It keyed on a file importing `fieldControlGroup`
    // from `@vegastack/design` — a recipe this batch deletes (base-nova, no register row) — so the rule has no
    // trigger left. The contract it protected is intact: `base.css` still hangs the forced-colours
    // focus outline off the bare `data-field-group` attribute (FOC-7), and the geometry lane
    // measures that outline on a real focused addon field.

    // ── G1-b rules (issue #49 §7) — all literal-scoped, all with a negative fixture in
    // `verify-design-lint-structural.mjs`. Each is a token-vocabulary rule that source review kept
    // finding by hand; a rule nobody can forget is worth more than a review note.
    // BRD-12 — an inline radius is a radius too. Read from the AST, so `borderRadius: 8`,
    // `"borderRadius": "6px"` and a value on the next line all count; a role token's value
    // (`var(--corner-card)`, the email kit's `emailRadius.card`) passes.
    if (
      /(^|\/)packages\/ui\/registry\//.test(resolve(file).replace(/\\/g, "/"))
    ) {
      for (const { line } of inlineRadiusLiterals(file, src)) {
        console.log(
          `${file}:${line} [no-radius-ramp] inline radius off the role scale (BRD-12): a style object's border radius takes a role token (\`var(--corner-card)\`, or the email kit's \`emailRadius.<role>\`), never a literal`,
        );
        violations++;
      }
    }
    if (
      /(^|\/)packages\/ui\/registry\//.test(resolve(file).replace(/\\/g, "/"))
    ) {
      for (const { line, name } of colorBridgeReads(file, src)) {
        console.log(
          `${file}:${line} [no-color-bridge] \`--color-${name}\` ${NO_COLOR_BRIDGE_MSG}`,
        );
        violations++;
      }
    }
    const importantModifiers = [];
    for (const { text: lit, line, template, classPosition } of literals) {
      const report = (id, message) => {
        console.log(`${file}:${line} [${id}] ${message}`);
        violations++;
      };

      // The `restated-focus` rule is GONE, replaced by the `no-focus-ring-glow` RULE above.
      // It banned any `focus-visible:outline-*`/`focus-visible:ring-*`, which was right while every
      // component was ours; upstream restates focus per component, so a blanket ban would reject
      // every file this system is rebuilt from. The narrower rule bans the GLOW specifically, which
      // is the thing FOC-6 and FOC-13 actually decide.

      // (b) restated reduced-motion. base.css already collapses every animation and transition
      // under `@media (prefers-reduced-motion: reduce)`, globally and with the one sanctioned
      // `!important`. A `motion-reduce:` variant that says the SAME thing per element is dead
      // weight and a second place for the policy to drift.
      //
      // Scoped to the variants that are genuinely redundant. `motion-reduce:transform-none` and
      // friends are NOT restatements: they suppress the end STATE, not the animation to it, which
      // the global reset does not do and which is a real per-component decision.
      const restatedMotion = lit.match(
        /(?:^|[\s:])motion-reduce:(transition-none|animate-none|duration-0|transition-duration-\S+)/,
      );
      if (restatedMotion) {
        report(
          "restated-motion-reduce",
          `"motion-reduce:${restatedMotion[1]}" restates the global reduced-motion reset in ` +
            "base.css (animation and transition duration already collapse to 0.01ms there). " +
            "Remove it; `motion-reduce:transform-none` and other END-STATE suppressions are not " +
            "restatements and stay.",
        );
      }

      // (c) TD-3 — `text-xs` mono-only — IS NOT ENFORCED HERE, deliberately, and is the one rule
      // of issue #49 §7 that G1-b measured as landable and still did not land.
      //
      // The registry has ZERO `text-xs` offenders, so on the surface the rule is free. The docs
      // shell has EIGHT, every one a muted caption (`animated-icon-card.tsx:78`,
      // `foundations.tsx:137/437/527/544/692`, `icon-gallery.tsx:62/80`). Enforcing the rule means
      // choosing, eight times, between 14px sans and switching those captions to the mono voice —
      // a visible typographic change to the public docs site, in a repository where NO lane takes
      // a screenshot (AGENTS.md, locked decision R3) and the visual reviewer is a person opening
      // the site. Writing a rule and then quietly restricting it to the roots that already pass
      // would be the fail-open this batch exists to remove. Flagged for MK instead.
      // The `viewport-magic` rule is GONE (base-nova, no register row). Upstream sizes its sidebar with
      // `min-h-svh` and its drawer with `min-h-dvh`.

      // (e) class-string hygiene. A leading, trailing or doubled space inside a class literal is
      // invisible in review and survives every merge, so the same file accumulates them. It also
      // defeats grep — `"a  b"` does not match `/a b/` — which is how several audit sweeps
      // undercounted. Only literals that actually look like class strings are checked.
      // Never a template's synthetic join, and never a multi-line literal: class strings in this
      // codebase are single-line (a long one is split into several literals `cn()` joins), whereas
      // a multi-line literal is prose — markdown fixtures, placeholder copy — whose blank lines and
      // indentation are content, not sloppiness.
      if (
        !template &&
        !lit.includes("\n") &&
        LOOKS_LIKE_CLASS_STRING.test(lit) &&
        /^\s|\s$|\s\s/.test(lit)
      ) {
        report(
          "class-whitespace",
          "class string has a leading, trailing or doubled space — single-space separated, trimmed",
        );
      }

      // (f) descendant-override density. A class literal that reaches more than
      // MAX_DESCENDANT_OVERRIDES levels down (`[&_svg]:`, `[&>div]:`, …) has stopped styling
      // itself and started styling its children's internals from the outside, which is the shape
      // that made `audio-player` unreadable (76 overrides in one string, audit 04 §7). The fix is
      // a `data-slot` on the child and a rule the child owns.
      // One level of nesting is allowed inside the selector, because real overrides carry it —
      // `[&_svg:not([class*='size-'])]:size-…` and `[&_[data-slot=x]]:hidden` would otherwise be
      // missed by a `[^\]]*` body and the density would read lower than it is.
      const overrides = (
        lit.match(/\[&[^\][]*(?:\[[^\]]*\][^\][]*)*\]:/g) ?? []
      ).length;
      if (overrides > MAX_DESCENDANT_OVERRIDES) {
        report(
          "descendant-override-density",
          `${overrides} descendant overrides in one class string (cap ${MAX_DESCENDANT_OVERRIDES}) — ` +
            "style the child through its own data-slot instead of reaching into it",
        );
      }

      // (h) BRD-1's bare `ring` / `inset-ring` (1px in Tailwind v4) — the spelling the
      // `no-surface-ring` line regex cannot own, because it is also a word and a token name.
      const bareRing = bareRingClass(lit, classPosition);
      if (bareRing) {
        report("no-surface-ring", `${NO_SURFACE_RING_MSG} ("${bareRing}")`);
      }

      // (i) BRD-12 (ours, operator 2026-11-16) — one corner per ROLE. Registry source never takes
      // a step of the derived ramp (`rounded-sm|md|lg|xl|2xl|3xl|4xl|xs`), bare `rounded`, an
      // arbitrary length (`rounded-[4px]`, `rounded-[calc(var(--radius)-3px)]`) or a radius
      // variable (`rounded-(--cell-radius)`): it names the role the element plays —
      // control, icon, chip, inline, mark, item, block, card, bubble, overlay or tile — with any
      // side prefix. `none`, `full` (a dot, a true circle) and `[inherit]` stay structural.
      if (
        /(^|\/)packages\/ui\/registry\//.test(resolve(file).replace(/\\/g, "/"))
      ) {
        const ramp = radiusRampClass(lit, classPosition);
        if (ramp) report("no-radius-ramp", `${NO_RADIUS_RAMP_MSG} ("${ramp}")`);
      }

      // (j) BRD-12, amended 2026-11-18 (corner shapes): a bar that floats over the page — `fixed`
      // or `sticky`, or `absolute` with a shadow (a hover toolbar) — is a capsule, never the in-page
      // control's 8px rectangle. The reverse choice (which in-page control is a rectangle) is the
      // default, so only this direction needs a gate.
      if (
        /(^|\/)packages\/ui\/registry\//.test(
          resolve(file).replace(/\\/g, "/"),
        ) &&
        floatingControlCorner(lit)
      ) {
        report(
          "floating-capsule",
          "a floating part (fixed, sticky, or absolute with a shadow) is a capsule: `rounded-capsule`, plus `capsule-scope` on a bar with controls — not `rounded-control`/`rounded-icon` (BRD-12, design.md § Corners). A floating panel that wraps or holds a form is `rounded-card`.",
        );
      }

      // (k) BRD-SCR (ours, operator 2026-11-19): a scroller is the containing block of what it
      // scrolls. An `overflow-*-auto|scroll` element that is not positioned lets an absolute
      // descendant (a screen-reader-only label) escape to the next scroller up and give it a
      // second scrollbar — the task page's double scroll. Name `relative` (or the element's own
      // `absolute`/`fixed`/`sticky`) beside the overflow.
      if (
        /(^|\/)packages\/ui\/registry\//.test(
          resolve(file).replace(/\\/g, "/"),
        ) &&
        classPosition &&
        unpositionedScroller(lit)
      ) {
        report(
          "scroller-positioned",
          "a scroller (`overflow-*-auto`/`scroll`) is positioned: add `relative` beside it, so absolute descendants stay inside it and never give the page a second scrollbar (BRD-SCR, Foundations › Scrolling).",
        );
      }

      // (g) Tailwind's `!` modifier — the class-string half of the `important` rule. Counted per
      // file against IMPORTANT_MODIFIER_EXEMPTIONS after the loop.
      for (const token of importantModifierTokens(lit)) {
        importantModifiers.push({ line, token });
      }

      // The `hover-without-pressed` rule is GONE (INT-4 then followed base-nova; it is the state-layer row now). It failed any class string
      // that changed the fill on hover without a pressed rung beside it. Upstream's own controls
      // almost never carry one — the default button is `hover:bg-primary/80` and nothing else — so
      // the rule now rejects upstream's files by construction.
    }

    {
      const exemption = [...IMPORTANT_MODIFIER_EXEMPTIONS].find(([tail]) =>
        file.replaceAll("\\", "/").endsWith(tail),
      );
      // The email kit's generated colour module holds a CSS STRING, not class strings: its
      // `!important`s are the dark-mode overrides EMAIL_TOKENS_FILE documents above.
      if (EMAIL_TOKENS_FILE.test(file)) {
        // no class-string `!` modifiers to count
      } else if (!exemption) {
        for (const { line, token } of importantModifiers) {
          console.log(
            `${file}:${line} [important] Tailwind \`!\` modifier "${token}" compiles to !important — ` +
              "fix the specificity instead (a data-slot the child owns, or the composed part's own prop); " +
              "only the counted upstream-verbatim cases in IMPORTANT_MODIFIER_EXEMPTIONS are allowed",
          );
          violations++;
        }
      } else if (importantModifiers.length !== exemption[1].count) {
        console.log(
          `${file} [important] reviewed Tailwind \`!\` modifier count changed from ${exemption[1].count} to ` +
            `${importantModifiers.length} (${exemption[1].rationale}); re-audit, then update IMPORTANT_MODIFIER_EXEMPTIONS` +
            (importantModifiers.length
              ? `\n    ${importantModifiers.map((m) => `${m.line}:${m.token}`).join("  ")}`
              : ""),
        );
        violations++;
      }
    }

    // R flex+truncate co-location ban (audit 12 §b2): `truncate`/`line-clamp-*` on the same
    // element as `flex`/`inline-flex` is a display conflict — line-clamp needs -webkit-box and
    // truncate's ellipsis never renders for flex CHILDREN; whichever display wins, the intent
    // loses (verified in the compiled cascade: .flex wins, leaving clip-no-ellipsis). Correct
    // pattern: `flex min-w-0` on the container, `truncate` on the inner text span.
    for (const { text: lit, line } of literals) {
      if (
        /(?:^|\s)(?:inline-)?flex(?:\s|$)/.test(lit) &&
        /(?:^|\s)(?:truncate|line-clamp-\d+)(?:\s|$)/.test(lit)
      ) {
        console.log(
          `${file}:${line} [flex-truncate-conflict] flex + truncate/line-clamp on one element — put truncate on an inner span (container gets min-w-0)`,
        );
        violations++;
      }
    }

    // The `raw-motion` rule is GONE (base-nova, no register row). Upstream's drawer carries
    // `ease-[cubic-bezier(0.32,0.72,0,1)]` and `duration-[calc(var(--drawer-swipe-strength)*400ms)]`
    // in its own source.

    for (const { line, glued } of classConcatGlueSites(file, src)) {
      console.log(
        `${file}:${line} [class-glue] two adjacent class literals are concatenated with no separating space — ` +
          `the shipped element gets "${glued}", destroying the utility on BOTH sides of the seam. ` +
          `Join the fragments with [\u2026].join(" ") \u2014 the form input.tsx uses, and the only sanctioned ` +
          `one, since padding the seam with a trailing/leading space is itself a class-whitespace violation.`,
      );
      violations++;
    }

    for (const line of renderOmitLines(file, src)) {
      console.log(
        `${file}:${line} [render-contract] Omit<…, 'render'> removes Base UI's polymorphic render prop (§7.6). Expose render on single-root wrappers; a multi-element composite that owns no single root simply has no render prop to strip — see docs/ledger/component-matrix.md.`,
      );
      violations++;
    }

    // The `outline-none` file rule is GONE (base-nova, no register row). Upstream writes `outline-none` on
    // button, input, textarea, tabs panel and every popup, and relies on its own focus ring; here
    // the global `:focus-visible` outline in base.css is the affordance, and the geometry lane
    // measures it per control on a real focused element rather than inferring it from a file.

    // The §7.1 inline-style contract and the arbitrary-value contract are GONE (base-nova, no register row).
    // Upstream ships `h-[18.4px]`, `rounded-[4px]`, `p-[3px]`, `bottom-[-5px]`, `text-[0.8rem]` and
    // `rounded-[min(var(--radius-md),10px)]` in its own component source, so a contract that
    // permits only `var()`, a token calc, a layout primitive or a CSS keyword rejects the baseline
    // this system is rebuilt from.

    lines.forEach((line, i) => {
      // skip comment-only lines
      const trimmed = line.trim();
      if (
        trimmed.startsWith("//") ||
        trimmed.startsWith("*") ||
        trimmed.startsWith("/*")
      )
        return;
      for (const { id, re, msg } of RULES) {
        if (id === "hex-color" && HEX_COLOR_FILE_ALLOWLIST.test(file)) continue;
        if (
          id === "arbitrary-text-size" &&
          NAV_COUNT_TEXT_FILE.test(file) &&
          [...line.matchAll(re)].every((m) => m[0] === NAV_COUNT_TEXT)
        )
          continue;
        if (
          id === "arbitrary-text-size" &&
          MEMBERS_COUNT_TEXT_FILE.test(file) &&
          [...line.matchAll(re)].every((m) => m[0] === MEMBERS_COUNT_TEXT)
        )
          continue;
        if (id === "important" && EMAIL_TOKENS_FILE.test(file)) continue;
        // `hex-color` reads the line with attribute-selector VALUES masked out — see SELECTOR_HEX.
        const subject =
          id === "hex-color" ? line.replace(SELECTOR_HEX, "[]") : line;
        re.lastIndex = 0;
        if (id === "no-focus-border" && isTextEntryFocusBorderFile(file)) {
          // The rule's match stops at the colour's first letter, so read the whole class token.
          const offending = [...subject.matchAll(re)].filter((match) => {
            const rest = subject.slice(match.index + match[0].length);
            const token = match[0] + rest.match(/^[^\s"'`{}]*/)[0];
            return !TEXT_ENTRY_FOCUS_BORDER.test(token);
          });
          if (offending.length > 0) {
            console.log(`${file}:${i + 1} [${id}] ${msg}\n    ${trimmed}`);
            violations++;
          }
          continue;
        }
        if (re.test(subject)) {
          console.log(`${file}:${i + 1} [${id}] ${msg}\n    ${trimmed}`);
          violations++;
        }
      }
      // `faint-text-role` is GONE, and so is the token it policed. `muted-foreground-faint` was a
      // deliberately sub-AA placeholder ink; base-nova decides it, so a placeholder reads
      // `text-muted-foreground` and there is no sub-AA role left to restrict.
    });
  }
}

// ── Raw-CSS `!important` scan (Codex R14 MED; extended R16 MED) ───────────────────────────────────
// Exported token CSS (`--token-css packages/design-tokens/src`) AND the docs app's shipped CSS
// (`--token-css apps/docs/app`) ship under the SAME no-`!important` design-audit contract as component
// source, but they are plain CSS, so we apply ONLY the `!important` rule here (the Tailwind-utility
// rules would false-positive on legitimate oklch token declarations / CSS custom properties / @source
// directives). `!important` is permitted via exactly TWO scoped, documented exceptions, nothing else:
//   (A) Inside a `@media (prefers-reduced-motion: reduce)` block — the WCAG reduced-motion
//       accessibility reset (the canonical sanctioned `!important`; packages/design-tokens/src/base.css +
//       requirements §7.5). Any `!important` OUTSIDE such a block fails unless (B) applies.
//   (B) Codex R16 MED — the scroll-lock scrollbar-compensation zero-out: under the documented
//       `html > body[data-scroll-locked]` selector, `react-remove-scroll-bar` injects a runtime
//       `<style>` with `margin-right: <gap>px !important`, which a plain declaration can NEVER beat,
//       so the override that zeroes it (and the `--removed-body-scroll-bar-size` size var) MUST use
//       `!important`. Allowed ONLY for those two declarations, ONLY zeroed (`0`/`0px`), ONLY inside
//       that exact selector block — see apps/docs/app/global.css + requirements §7.5.
// The two `SCROLL_LOCK_*` matchers below scope (B) tightly; anything broader still fails.
const SCROLL_LOCK_SELECTOR = /html\s*>\s*body\[\s*data-scroll-locked\s*\]/;
const SCROLL_LOCK_DECL =
  /^\s*(?:margin-right|--removed-body-scroll-bar-size)\s*:\s*0(?:px)?\s*!important\s*;?\s*$/;
const walkCss = (dir) =>
  walkTree(dir, { include: (relative) => /\.css$/.test(relative) });

for (const root of tokenCssRoots) {
  let files;
  try {
    files = walkCss(root);
  } catch (err) {
    // Fail loudly: an unreadable/nonexistent root silently reported '✓ clean' and made the
    // whole gate a no-op (--docs-shell shipped that way). Never swallow.
    console.error(`design-lint: cannot read root '${root}': ${err.message}`);
    process.exit(2);
  }
  for (const file of files) {
    const src = readFileSync(file, "utf8");
    const lines = src.split("\n");
    // Track whether the current line sits inside a `@media (prefers-reduced-motion: reduce)` block, or
    // inside the documented `html > body[data-scroll-locked]` scroll-lock block, by counting brace
    // depth from each opener to its matching close. `!important` is exempt ONLY when (A) inside a
    // reduced-motion block, or (B) it is one of the two zeroed scroll-lock decls inside the scroll-lock
    // block; everything else is a violation.
    let reducedMotionDepth = -1; // -1 = not in a reduced-motion block
    let scrollLockDepth = -1; // -1 = not in the scroll-lock override block
    let depth = 0;
    // Strip CSS comments (`/* … */`, including multi-line) so prose that mentions `!important` in a
    // comment is never flagged — only real declarations count.
    const codeOnly = src
      .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
      .split("\n");
    for (let i = 0; i < lines.length; i++) {
      const line = codeOnly[i] ?? "";
      const opensReducedMotion =
        /@media[^{]*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/.test(line);
      if (opensReducedMotion && reducedMotionDepth === -1)
        reducedMotionDepth = depth;
      // Detect the scroll-lock selector on a line that also opens its block (`… { … }` on the rule's
      // opening line). The exempt window is the brace depth INSIDE the block (depth + 1).
      const opensScrollLock =
        SCROLL_LOCK_SELECTOR.test(line) && /\{/.test(line);
      if (opensScrollLock && scrollLockDepth === -1)
        scrollLockDepth = depth + 1;
      const inReducedMotion = reducedMotionDepth !== -1;
      const inScrollLock = scrollLockDepth !== -1;
      if (/!important/.test(line) && !inReducedMotion) {
        // (B) the narrow scroll-lock zero-out exception: only the two sanctioned decls, only inside the
        // documented `html > body[data-scroll-locked]` block.
        const isScrollLockExempt =
          inScrollLock && SCROLL_LOCK_DECL.test(lines[i] ?? "");
        if (!isScrollLockExempt) {
          console.log(
            `${file}:${i + 1} [important] !important is not allowed in raw CSS ` +
              `(sanctioned ONLY in a @media (prefers-reduced-motion: reduce) reset, or the documented ` +
              `scroll-lock margin/size zero-out under html > body[data-scroll-locked] — requirements §7.5)` +
              `\n    ${(lines[i] ?? "").trim()}`,
          );
          violations++;
        }
      }
      // Update brace depth AFTER classifying this line; when we exit back to the depth at which a
      // tracked block opened, we've left it.
      for (const ch of line) {
        if (ch === "{") depth++;
        else if (ch === "}") {
          depth--;
          if (inReducedMotion && depth === reducedMotionDepth)
            reducedMotionDepth = -1;
          if (inScrollLock && depth < scrollLockDepth) scrollLockDepth = -1;
        }
      }
    }
  }
}

/* ─────────────────────────────────────────────────────────────────────────────────────────────
 * A — AST structural rules. Regex cannot reliably see multiline JSX or import provenance, so one
 * TypeScript pass enforces accessible icon controls, direct lucide sizing, inline SVG review,
 * React 19 ref-as-prop, reviewed native-control exceptions, native cursor discipline, and
 * lowest-possible client boundaries.
 * ─────────────────────────────────────────────────────────────────────────────────────────── */
{
  const ts = (await import("typescript")).default;
  for (const root of ROOTS) {
    let files;
    try {
      files = walk(root);
    } catch (err) {
      console.error(`design-lint: cannot read root '${root}': ${err.message}`);
      process.exit(2);
    }
    for (const file of files.filter((f) => f.endsWith(".tsx"))) {
      const src = readFileSync(file, "utf8");
      const canonicalRegistryFile =
        /(?:^|\/)(?:packages\/ui\/)?registry\/(?:ui|blocks)\//.test(file) &&
        !/(?:^|\/)registry\/ui\/icons\//.test(file);
      if (
        canonicalRegistryFile &&
        /(?:^|\n)['"]use client['"];/.test(src) &&
        !/@base-ui|motion(?:\/react)?|react-day-picker|tiptap|recharts|react-resizable-panels|@shadcn\/react|React\.(?:use[A-Z]|createContext)|\buse[A-Z]\w*\s*\(|\bon[A-Z]\w*\s*=|\b(?:window|document|IntersectionObserver|ResizeObserver|MutationObserver|requestAnimationFrame)\b/.test(
          src,
        )
      ) {
        console.log(
          `${file}:1 [presentational-client-boundary] presentational component has no browser/hook/engine requirement; remove the client boundary`,
        );
        violations++;
      }

      const sf = ts.createSourceFile(
        file,
        src,
        ts.ScriptTarget.Latest,
        true,
        ts.ScriptKind.TSX,
      );
      const lucideNames = new Set();
      const forwardRefNames = new Set();
      const reactNamespaceNames = new Set();
      for (const statement of sf.statements) {
        if (!ts.isImportDeclaration(statement)) continue;
        const bindings = statement.importClause?.namedBindings;
        if (statement.moduleSpecifier.text === "react") {
          if (statement.importClause?.name)
            reactNamespaceNames.add(statement.importClause.name.text);
          if (bindings && ts.isNamespaceImport(bindings))
            reactNamespaceNames.add(bindings.name.text);
        }
        if (!bindings || !ts.isNamedImports(bindings)) continue;
        if (statement.moduleSpecifier.text === "lucide-react") {
          for (const element of bindings.elements)
            lucideNames.add(element.name.text);
        }
        if (statement.moduleSpecifier.text === "react") {
          for (const element of bindings.elements) {
            if (
              (element.propertyName?.text ?? element.name.text) === "forwardRef"
            ) {
              forwardRefNames.add(element.name.text);
            }
          }
        }
      }
      // ── loader-mark (ICO-8) ───────────────────────────────────────────────────────────────────
      //
      // ONE indeterminate loading shape across the system: lucide `Loader`, the radiating-dash
      // glyph. `Loader2`, `LoaderCircle` and their `*Icon` aliases are the SAME upstream mark under
      // four names — `Loader2Icon` is literally re-exported from `LoaderCircle` — which is why this
      // reads the imported name rather than the local binding, and why an aliased
      // `import { LoaderCircle as Spin }` is caught too.
      //
      // Byte parity already holds `spinner` and `toast` to the ICO-8 hunks in their
      // patches (`sonner` carried one too, until it was retired on 2026-09-22, OVL-10): a re-pull that restored `Loader2Icon` there would fail `upstream:check` because
      // the patch would stop applying. What parity CANNOT see is a NEW component — one of ours,
      // with no upstream counterpart and so no patch — reaching for `LoaderCircleIcon` because
      // that is what upstream writes everywhere. This is that gate, and it is the same shape as
      // `no-focus-ring-glow`: the rule that keeps an upstream habit from creeping back in one file
      // at a time.
      //
      // Scoped to canonical registry source, which excludes `registry/ui/icons/` — the 467
      // animated mirrors are a lucide CATALOGUE, and `icons/loader-circle.tsx` is the mirror of
      // that catalogue entry, not a loading affordance. It imports nothing from `lucide-react`, so
      // the provenance check would skip it regardless; the scope makes the intent explicit. The
      // docs' own `spinnerCustomization` preview mounts `LoaderCircleIcon` deliberately, to show
      // what swapping the mark looks like, and previews are not registry source.
      // TYP-10 — tabular figures on data.
      //
      // TYP-10 has been **ours** since the reset ("Geist Sans and Geist Mono; tabular figures on
      // code and data") and had NO gate at all: `number-field` formatted through
      // `Intl.NumberFormat` and shipped with proportional digits, so holding its stepper made the
      // value visibly jitter as digit widths changed. A locked decision nothing observes is
      // indistinguishable from one that cannot fail.
      //
      // THE SIGNAL IS DELIBERATELY NARROW. `Intl.NumberFormat` and `.toFixed(` format a NUMBER and
      // nothing else. `.toLocaleString(` is excluded on purpose: `calendar` calls it with
      // `{ month: "short" }` to produce a month NAME, so including it would have made the rule
      // fire on a string — the kind of false positive that gets a gate switched off. Components
      // that render digits through a fixed-width box (`pagination`'s `size="icon"` links) or that
      // render no figure text at all (`slider`, which renders thumbs; `kbd`, which renders key
      // glyphs) are not in scope, because there is no jitter to prevent.
      //
      // Per-column opt-in satisfies this: `data-grid` inherits `tabular-nums` from
      // `columnCellClass` when a column declares `mono`, which is correct — not every column
      // holds figures.
      if (canonicalRegistryFile && /Intl\.NumberFormat|\.toFixed\(/.test(src)) {
        if (!/\btabular-nums\b/.test(src)) {
          const line =
            src
              .split("\n")
              .findIndex((l) => /Intl\.NumberFormat|\.toFixed\(/.test(l)) + 1;
          console.log(
            `${file}:${line} [tabular-figures] formats a number (Intl.NumberFormat / toFixed) but nothing in this file carries \`tabular-nums\` (TYP-10): proportional digits change width as the value changes, so the figure jitters on every step, keystroke and reformat`,
          );
          violations++;
        }
      }

      if (canonicalRegistryFile) {
        const BANNED_LOADER = /^(?:Loader2|LoaderCircle)(?:Icon)?$/;
        for (const statement of sf.statements) {
          if (!ts.isImportDeclaration(statement)) continue;
          if (statement.moduleSpecifier.text !== "lucide-react") continue;
          const bindings = statement.importClause?.namedBindings;
          if (!bindings || !ts.isNamedImports(bindings)) continue;
          for (const element of bindings.elements) {
            const imported = element.propertyName?.text ?? element.name.text;
            if (!BANNED_LOADER.test(imported)) continue;
            const line =
              sf.getLineAndCharacterOfPosition(element.getStart(sf)).line + 1;
            console.log(
              `${file}:${line} [loader-mark] '${imported}' is lucide's loader-circle under one of its four names (ICO-8): the one indeterminate loading mark is \`LoaderIcon\` — compose the Spinner registry item where a loading affordance is what you mean`,
            );
            violations++;
          }
        }
      }

      // ── COL-25 / MOT-14 — status and motion in agent UI (operator, 2026-11-13) ─────────────────
      //
      // "stop using green checks everywhere its ai slop. use primary checkmarks only" — every check
      // is primary (`StatusGlyph`, `text-primary`), status hues are a glyph and never a
      // fill in agent UI, and agent components take their motion from the chat set. Three rules:
      //
      //   no-success-check  — anywhere in registry source: a lucide check icon (Check, CircleCheck,
      //                       BookmarkCheck, ListChecks …) whose className — a literal, `cn()`
      //                       arguments, or a module-level map or cva it reads — names success,
      //                       green or emerald; also an object literal pairing a check icon with
      //                       such a class (`{ Icon: BookmarkCheck, className: "text-success-text" }`).
      //   no-status-fill    — in the agent component set: `bg-success|warning|destructive`
      //                       (and `/NN`) — a status colour as a fill.
      //   chat-motion-tokens — in the agent components that are ours: an arbitrary or numeric
      //                       duration and an arbitrary or stock ease; use `duration-quick|state|…`
      //                       and `ease-enter|exit|standard`.
      if (canonicalRegistryFile) {
        const base = file.split("/").pop() ?? "";
        const agentFile = AGENT_UI_FILE.test(base);
        const upstreamBacked = existsSync(join(REPO_ROOT, VENDOR_UI, base));
        const checkLocals = new Set();
        for (const statement of sf.statements) {
          if (!ts.isImportDeclaration(statement)) continue;
          if (statement.moduleSpecifier.text !== "lucide-react") continue;
          const bindings = statement.importClause?.namedBindings;
          if (!bindings || !ts.isNamedImports(bindings)) continue;
          for (const element of bindings.elements) {
            const imported = element.propertyName?.text ?? element.name.text;
            if (CHECK_ICON.test(imported)) checkLocals.add(element.name.text);
          }
        }
        // A className is followed to the class strings it can produce: literals, `cn()` and
        // conditional arguments, and any `const` it reads — resolved lexically (the nearest
        // enclosing scope that declares the name), with a map read by a known key narrowed to that
        // entry. Comparison operands (`status === "success"`) and object keys are not classes.
        const declarationOf = (identifier) => {
          for (let scope = identifier.parent; scope; scope = scope.parent) {
            // A parameter, loop or catch binding of the same name shadows anything further out,
            // and its value is not knowable here: stop.
            const binds = (name) =>
              ts.isIdentifier(name)
                ? name.text === identifier.text
                : ts.isObjectBindingPattern(name) ||
                    ts.isArrayBindingPattern(name)
                  ? name.elements.some(
                      (element) =>
                        !ts.isOmittedExpression(element) && binds(element.name),
                    )
                  : false;
            if (
              ts.isFunctionLike(scope) &&
              scope.parameters?.some((parameter) => binds(parameter.name))
            )
              return null;
            if (
              (ts.isForOfStatement(scope) ||
                ts.isForInStatement(scope) ||
                ts.isForStatement(scope)) &&
              scope.initializer &&
              ts.isVariableDeclarationList(scope.initializer) &&
              scope.initializer.declarations.some((declaration) =>
                binds(declaration.name),
              )
            )
              return null;
            if (
              ts.isCatchClause(scope) &&
              scope.variableDeclaration &&
              binds(scope.variableDeclaration.name)
            )
              return null;
            const statements =
              ts.isSourceFile(scope) ||
              ts.isBlock(scope) ||
              ts.isModuleBlock(scope)
                ? scope.statements
                : ts.isCaseClause(scope) || ts.isDefaultClause(scope)
                  ? scope.statements
                  : null;
            if (!statements) continue;
            for (const statement of statements) {
              if (!ts.isVariableStatement(statement)) continue;
              for (const declaration of statement.declarationList.declarations)
                if (
                  ts.isIdentifier(declaration.name) &&
                  declaration.name.text === identifier.text &&
                  declaration.initializer
                )
                  return declaration.initializer;
            }
          }
          return null;
        };
        const COMPARISON = new Set([
          ts.SyntaxKind.EqualsEqualsEqualsToken,
          ts.SyntaxKind.ExclamationEqualsEqualsToken,
          ts.SyntaxKind.EqualsEqualsToken,
          ts.SyntaxKind.ExclamationEqualsToken,
        ]);
        const stringsIn = (node, seen = new Set()) => {
          const out = [];
          const visit = (n) => {
            if (!n) return;
            if (ts.isStringLiteralLike(n)) return void out.push(n.text);
            if (ts.isTemplateExpression(n)) {
              out.push(n.head.text);
              for (const span of n.templateSpans) {
                out.push(span.literal.text);
                visit(span.expression);
              }
              return;
            }
            if (
              ts.isBinaryExpression(n) &&
              COMPARISON.has(n.operatorToken.kind)
            )
              return;
            if (ts.isConditionalExpression(n)) {
              visit(n.whenTrue);
              visit(n.whenFalse);
              return;
            }
            if (ts.isPropertyAssignment(n)) return void visit(n.initializer);
            if (ts.isIdentifier(n)) {
              const target = !seen.has(n) && declarationOf(n);
              if (target) {
                seen.add(n);
                visit(target);
              }
              return;
            }
            // `MAP.done` / `MAP["done"]`: only that entry, when the map is an object literal here.
            const key = ts.isPropertyAccessExpression(n)
              ? n.name.text
              : ts.isElementAccessExpression(n) &&
                  ts.isStringLiteralLike(n.argumentExpression)
                ? n.argumentExpression.text
                : null;
            const base =
              ts.isPropertyAccessExpression(n) ||
              ts.isElementAccessExpression(n)
                ? n.expression
                : null;
            if (key && base && ts.isIdentifier(base)) {
              const map = declarationOf(base);
              if (map && ts.isObjectLiteralExpression(map)) {
                const entry = map.properties.find(
                  (property) =>
                    ts.isPropertyAssignment(property) &&
                    (ts.isIdentifier(property.name) ||
                      ts.isStringLiteralLike(property.name)) &&
                    property.name.text === key,
                );
                if (entry) return void visit(entry.initializer);
              }
            }
            ts.forEachChild(n, visit);
          };
          visit(node);
          return out;
        };
        const greenClass = (text) =>
          text
            .split(/\s+/)
            .some((token) => token && GREEN_INK.test(utilityOf(token)));
        const lineOf = (node) =>
          sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
        const visitChecks = (node) => {
          if (
            (ts.isJsxOpeningElement(node) ||
              ts.isJsxSelfClosingElement(node)) &&
            ts.isIdentifier(node.tagName) &&
            checkLocals.has(node.tagName.text)
          ) {
            for (const attribute of node.attributes.properties) {
              if (
                !ts.isJsxAttribute(attribute) ||
                attribute.name.getText(sf) !== "className" ||
                !attribute.initializer
              )
                continue;
              if (stringsIn(attribute.initializer).some(greenClass)) {
                console.log(
                  `${file}:${lineOf(node)} [no-success-check] a check in success/green ink (COL-25): a done check is StatusGlyph's, and no other check is green — \`text-check\``,
                );
                violations++;
              }
            }
          }
          if (ts.isObjectLiteralExpression(node)) {
            const pairsCheck = node.properties.some(
              (property) =>
                ts.isPropertyAssignment(property) &&
                ts.isIdentifier(property.initializer) &&
                checkLocals.has(property.initializer.text),
            );
            if (
              pairsCheck &&
              node.properties.some(
                (property) =>
                  ts.isPropertyAssignment(property) &&
                  stringsIn(property.initializer).some(greenClass),
              )
            ) {
              console.log(
                `${file}:${lineOf(node)} [no-success-check] a check icon paired with a success/green class (COL-25): a done check is StatusGlyph's, and no other check is green — \`text-check\``,
              );
              violations++;
            }
          }
          ts.forEachChild(node, visitChecks);
        };
        visitChecks(sf);
        // The custom-property path (L25, Regent coordinator 2026-12-15, after Alert's success variant
        // fed a green check through `--alert-icon`): a part that colours the icons it is given
        // through a custom property (`*:[svg]:text-(--alert-icon)`, or any `--…-icon`) must not
        // assign a success or green colour to it (`[--alert-icon:var(--success-text)]`), because a
        // consumer's check glyph lands in that slot. Read over every class literal in the file.
        // One exception (operator, 2026-12-24): an alert's icon is in its family's colour in every
        // variant, so the success alert's is green.
        {
          const literalsIn = [];
          const collect = (node) => {
            if (ts.isStringLiteralLike(node))
              literalsIn.push({ text: node.text, node });
            else if (ts.isTemplateExpression(node)) {
              literalsIn.push({ text: node.head.text, node });
              for (const span of node.templateSpans)
                literalsIn.push({ text: span.literal.text, node });
            }
            ts.forEachChild(node, collect);
          };
          collect(sf);
          const iconProps = new Set();
          for (const { text } of literalsIn)
            for (const token of text.split(/\s+/)) {
              const consumed =
                /svg[^\s]*:(?:text|fill|stroke)-\(--([\w-]+)\)$/.exec(token);
              if (consumed) iconProps.add(consumed[1]);
            }
          const GREEN_VALUE =
            /var\(--(?:success|green|emerald|tag-green)[\w-]*\)/;
          for (const { text, node } of literalsIn)
            for (const token of text.split(/\s+/)) {
              const assigned = /\[--([\w-]+):([^\]]+)\]$/.exec(token);
              if (!assigned) continue;
              const [, name, value] = assigned;
              if (!(iconProps.has(name) || /(?:^|-)icon$/.test(name))) continue;
              if (!GREEN_VALUE.test(value)) continue;
              if (name === "alert-icon" && file.endsWith("/alert.tsx"))
                continue;
              console.log(
                `${file}:${lineOf(node)} [no-success-check] a success/green colour assigned to the icon property --${name} (COL-25): a check glyph in that slot reads green; give the icon \`var(--check)\` and keep the tone on the fill and the actions`,
              );
              violations++;
            }
        }
        if (agentFile) {
          const visitLiterals = (node) => {
            const texts = ts.isStringLiteralLike(node)
              ? [node.text]
              : ts.isTemplateExpression(node)
                ? [
                    node.head.text,
                    ...node.templateSpans.map((span) => span.literal.text),
                  ]
                : [];
            for (const token of texts.flatMap((text) => text.split(/\s+/))) {
              if (!token) continue;
              const utility = utilityOf(token);
              if (STATUS_FILL.test(utility)) {
                console.log(
                  `${file}:${lineOf(node)} [no-status-fill] "${token}" paints a status colour as a fill in agent UI (COL-25): a status hue is a glyph or words, never a fill — use \`bg-chat-card\`, \`bg-muted\` or no fill`,
                );
                violations++;
              }
              if (!upstreamBacked && RAW_CHAT_MOTION.test(utility)) {
                console.log(
                  `${file}:${lineOf(node)} [chat-motion-tokens] "${token}" sets its own motion in agent UI (MOT-14): use the chat set — \`duration-instant|quick|quick-exit|state|state-exit|layout\` with \`ease-enter|exit|standard\``,
                );
                violations++;
              }
            }
            ts.forEachChild(node, visitLiterals);
          };
          visitLiterals(sf);
        }

        // ── Surface levels (BRD-14, amended 2026-12-15) ────────────────────────────────────────
        //
        //   surface-edge  — an element painted a resting tone (`bg-card`, `bg-surface`) on a
        //                   surface corner (`rounded-card`, `rounded-block`) with no border of its
        //                   own must declare `data-surface`: that is what draws its
        //                   edge (`--surface-edge`, base.css) where the tone alone is too small to
        //                   read, and its CanvasText edge under forced colours. Without it the
        //                   surface melts into its parent in light (ΔL 0.018).
        //   surface-depth — nesting shifts one step and stops two deep: a tonal surface inside a
        //                   tonal surface is `data-surface="nested"` on `bg-raised`, and nothing
        //                   tonal goes inside a nested one. Panels with their own structural border
        //                   (`docked`, `overlay`, `sheet`, `side`) are not levels.
        {
          const PANEL_SURFACES = new Set([
            "docked",
            "overlay",
            "sheet",
            "side",
          ]);
          const RESTING_TONE = /^bg-(?:card|surface)$/;
          const SURFACE_CORNER = /^rounded-(?:card|block)$/;
          const OWN_BORDER =
            /^border(?:-[xytblrse])?(?:$|-(?:[1-9]\d*|px|\[(?!0))|-(?!0$|none$|transparent$|(?:[1-9]\d*|px)$)[a-z])/;
          const attrOf = (opening, name) =>
            opening.attributes.properties.find(
              (a) => ts.isJsxAttribute(a) && a.name.getText(sf) === name,
            );
          const levelOf = (opening) => {
            const attr = attrOf(opening, "data-surface");
            if (!attr) return null;
            const values = attr.initializer
              ? stringsIn(attr.initializer)
              : [""];
            const value = values.find((v) => v === "nested") ?? values[0] ?? "";
            return PANEL_SURFACES.has(value)
              ? null
              : value === "nested"
                ? 2
                : 1;
          };
          const classTokens = (opening) => {
            const attr = attrOf(opening, "className");
            if (!attr?.initializer) return [];
            return stringsIn(attr.initializer)
              .flatMap((t) => t.split(/\s+/))
              .filter(Boolean);
          };
          const visitSurfaces = (node, depth) => {
            const opening = ts.isJsxElement(node)
              ? node.openingElement
              : ts.isJsxSelfClosingElement(node)
                ? node
                : null;
            let next = depth;
            if (opening) {
              const tokens = classTokens(opening);
              const level = levelOf(opening);
              // A resting surface: the tone, on a surface corner (a mark, chip or tile painted the
              // card tone is not a surface), and no other fill laid over it by a later class.
              const toned =
                tokens.some((t) => RESTING_TONE.test(t)) &&
                tokens.some((t) => SURFACE_CORNER.test(t)) &&
                !tokens.some((t) => /^bg-/.test(t) && !RESTING_TONE.test(t));
              const bordered = tokens.some((t) => OWN_BORDER.test(t));
              if (toned && !bordered && !attrOf(opening, "data-surface")) {
                console.log(
                  `${file}:${lineOf(opening)} [surface-edge] a borderless resting surface (bg-card / bg-surface) without \`data-surface\` (BRD-14): the attribute draws its edge (\`--surface-edge\`) where the tone alone cannot separate it, and its forced-colours edge`,
                );
                violations++;
              }
              if (level !== null) {
                if (depth >= 2 || (level === 1 && depth === 1)) {
                  console.log(
                    `${file}:${lineOf(opening)} [surface-depth] ${depth >= 2 ? "a third tonal level inside a nested surface" : "a surface inside a surface at the same level"} (BRD-14): nesting shifts one step — \`data-surface="nested"\` on \`bg-raised\` — and stops two deep; group anything deeper with space`,
                  );
                  violations++;
                }
                if (level === 2 && (toned || !tokens.includes("bg-raised"))) {
                  console.log(
                    `${file}:${lineOf(opening)} [surface-depth] a nested surface paints \`bg-raised\` (BRD-14): one step on from its parent surface, never the parent's own tone`,
                  );
                  violations++;
                }
                next = Math.max(depth, level);
              }
            }
            ts.forEachChild(node, (child) => visitSurfaces(child, next));
          };
          visitSurfaces(sf, 0);
        }

        // ── Polish guards (polish plan 07-component-map.md, Phase A step 3) ──────────────────────
        //
        // Warn mode in Phase A (reported, no failure); Phase B flips `POLISH_MODE` to "fail" once
        // the motion agent and the canonical parts have cleared them. Over every registry file:
        //
        //   polish-raw-motion  — MOT-16: a numeric or arbitrary duration, an arbitrary, stock or
        //                        linear ease, `transition-all`, an arbitrary delay, or a literal
        //                        `cubic-bezier(`; use `duration-instant|quick|…` and
        //                        `ease-standard|enter|exit|emphasized|spring`. (`duration-0` is
        //                        "no motion" and passes.) Agent files that are ours already fail
        //                        `chat-motion-tokens` for the same token, so they aren't counted twice.
        //   polish-avatar-group — M1/API-50: `AvatarGroup` only inside the avatar itself and
        //                        `MembersStack`; a stack of faces anywhere else is a MembersStack.
        //   polish-confirm-fork — API-50: an `AlertDialog` composed outside alert-dialog.tsx and
        //                        ConfirmDialog is a hand-made confirm.
        //   polish-share-fork  — API-50: a dialog with a people picker and an access level or
        //                        member list, outside the ShareDialog family, is a share fork.
        {
          const polishTag = (node) =>
            (ts.isJsxElement(node)
              ? node.openingElement.tagName
              : ts.isJsxSelfClosingElement(node)
                ? node.tagName
                : null
            )?.getText(sf) ?? null;
          const tags = new Map();
          const visitPolish = (node) => {
            const tag = polishTag(node);
            if (tag && !tags.has(tag)) tags.set(tag, node);
            const texts = ts.isStringLiteralLike(node)
              ? [node.text]
              : ts.isTemplateExpression(node)
                ? [
                    node.head.text,
                    ...node.templateSpans.map((span) => span.literal.text),
                  ]
                : [];
            for (const text of texts) {
              for (const token of text.split(/\s+/)) {
                if (!token) continue;
                const utility = utilityOf(token);
                if (!POLISH_RAW_MOTION.test(utility)) continue;
                if (
                  agentFile &&
                  !upstreamBacked &&
                  RAW_CHAT_MOTION.test(utility)
                )
                  continue;
                polish(
                  `${file}:${lineOf(node)} [polish-raw-motion] "${token}" (MOT-16): motion comes from the tokens — \`duration-instant|quick|quick-exit|state|state-exit|layout\`, \`ease-standard|enter|exit|emphasized|spring\`, and a named \`transition-*\` property list`,
                );
              }
              // A literal `cubic-bezier(` outside an `ease-[…]` class (already reported above).
              if (
                /cubic-bezier\(/.test(text) &&
                !text
                  .split(/\s+/)
                  .some(
                    (token) =>
                      token.includes("cubic-bezier(") &&
                      POLISH_RAW_MOTION.test(utilityOf(token)),
                  )
              )
                polish(
                  `${file}:${lineOf(node)} [polish-raw-motion] a literal cubic-bezier( (MOT-16): use an \`ease-standard|enter|exit|emphasized|spring\` token or var(--ease-…)`,
                );
            }
            ts.forEachChild(node, visitPolish);
          };
          visitPolish(sf);
          const tail = file
            .replaceAll("\\", "/")
            .replace(/^.*\/registry\//, "");
          if (tags.has("AvatarGroup") && !POLISH_AVATAR_GROUP_HOME.has(tail))
            polish(
              `${file}:${lineOf(tags.get("AvatarGroup"))} [polish-avatar-group] AvatarGroup outside the avatar and MembersStack (M1, API-50): a stack of faces is the one MembersStack`,
            );
          if (tags.has("AlertDialog") && !POLISH_CONFIRM_HOME.has(tail))
            polish(
              `${file}:${lineOf(tags.get("AlertDialog"))} [polish-confirm-fork] an AlertDialog composed by hand (API-50): a confirmation is ConfirmDialog`,
            );
          const dialog = [
            "Dialog",
            "ResponsiveDialog",
            "Drawer",
            "Popover",
          ].find((t) => tags.has(t));
          if (
            dialog &&
            !POLISH_SHARE_HOME.has(tail) &&
            ["PeoplePicker", "MemberListAdd"].some((t) => tags.has(t)) &&
            ["PermissionMenu", "MemberList"].some((t) => tags.has(t))
          )
            polish(
              `${file}:${lineOf(tags.get(dialog))} [polish-share-fork] a dialog with a people picker and access levels (API-50): sharing is the one ShareDialog + MemberList`,
            );
        }
      }

      // (i) hand-rolled ref merge. `mergeRefs` (`@vegastack/design`) is the ONE implementation of
      // "feed this node to my own ref AND to the consumer's". Under React 19 ref-as-prop, a
      // component that needs the node and must also forward it is the NORMAL case, so the pattern
      // reappears constantly — it was hand-inlined in nine registry files before `mergeRefs`
      // existed. Mk1 swept those; `table-scroll-region.tsx` then landed in T1 with a fresh copy and
      // nothing noticed, because a one-time grep is not a gate. This is the gate.
      //
      // The signature is unambiguous and cannot be written by accident: the same identifier is
      // tested with `typeof x === "function"` AND assigned through `x.current = …`. That pair is a
      // ref fan-out and nothing else. A component that only reads `ref.current`, or only branches
      // on some unrelated callable prop, matches neither half.
      {
        const callableTested = new Set();
        const currentAssigned = new Set();
        const nameOf = (expr) => (ts.isIdentifier(expr) ? expr.text : null);
        const collect = (node) => {
          if (
            ts.isBinaryExpression(node) &&
            node.operatorToken.kind === ts.SyntaxKind.EqualsEqualsEqualsToken &&
            ts.isTypeOfExpression(node.left) &&
            ts.isStringLiteral(node.right) &&
            node.right.text === "function"
          ) {
            const name = nameOf(node.left.expression);
            if (name) callableTested.add(name);
          }
          if (
            ts.isBinaryExpression(node) &&
            node.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
            ts.isPropertyAccessExpression(node.left) &&
            node.left.name.text === "current"
          ) {
            const name = nameOf(node.left.expression);
            if (name) currentAssigned.add(name);
          }
          ts.forEachChild(node, collect);
        };
        collect(sf);
        for (const name of callableTested) {
          if (!currentAssigned.has(name)) continue;
          console.log(
            `${file}:1 [hand-rolled-ref-merge] '${name}' is fanned out by hand; use mergeRefs from @vegastack/design (wrap the call in useMemo — it is not memoized)`,
          );
          violations++;
        }
      }

      const rawInteractiveCounts = {
        button: 0,
        input: 0,
        select: 0,
        textarea: 0,
      };
      const visit = (node) => {
        if (ts.isCallExpression(node)) {
          const callee = node.expression;
          const directForwardRef =
            ts.isIdentifier(callee) && forwardRefNames.has(callee.text);
          const namespaceForwardRef =
            ts.isPropertyAccessExpression(callee) &&
            ts.isIdentifier(callee.expression) &&
            reactNamespaceNames.has(callee.expression.text) &&
            callee.name.text === "forwardRef";
          if (directForwardRef || namespaceForwardRef) {
            const { line } = sf.getLineAndCharacterOfPosition(
              node.getStart(sf),
            );
            console.log(
              `${file}:${line + 1} [forward-ref] React.forwardRef is banned in React 19 components; accept ref as a normal prop`,
            );
            violations++;
          }
        }

        if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) {
          const tag = node.tagName.getText(sf);
          if (tag === "Button") {
            const attrs = node.attributes.properties.filter(ts.isJsxAttribute);
            const get = (n) => attrs.find((a) => a.name.getText(sf) === n);
            const size = get("size");
            const sizeText = size?.initializer?.getText(sf) ?? "";
            if (/^["'{]?\s*["']icon/.test(sizeText)) {
              const named = get("aria-label") || get("aria-labelledby");
              // A spread (e.g. {...props} on a wrapper's internal Button) may carry the name —
              // only flag when there is NO spread that could provide it.
              const hasSpread = node.attributes.properties.some(
                ts.isJsxSpreadAttribute,
              );
              if (!named && !hasSpread && !namedByHost(node, sf)) {
                const { line } = sf.getLineAndCharacterOfPosition(
                  node.getStart(sf),
                );
                console.log(
                  `${file}:${line + 1} [icon-button-name] <Button size=${sizeText}> without aria-label/aria-labelledby — icon-only controls need an accessible name (or a host that names it: \`render={<Button size="icon" />}\` on an element carrying aria-label or an sr-only label)`,
                );
                violations++;
              }
            }
          }

          if (tag === "svg" && !SVG_GRAPHIC_ALLOWLIST.test(file)) {
            const { line } = sf.getLineAndCharacterOfPosition(
              node.getStart(sf),
            );
            console.log(
              `${file}:${line + 1} [inline-svg-icon] inline <svg> in component source (use a sanctioned lucide icon / Icon wrapper; allowlist only genuine graphic primitives)`,
            );
            violations++;
          }

          // The `direct-lucide-size` rule is GONE (base-nova, no register row). Upstream sizes its icons
          // with `[&_svg:not([class*='size-'])]:size-4` on the parent and a literal `size-3`/
          // `size-3.5` at small tiers; the `--icon-*` roles it policed no longer exist.

          if (canonicalRegistryFile && RAW_INTERACTIVE_TAGS.has(tag)) {
            rawInteractiveCounts[tag]++;
          }

          // The `standard-control-cursor` rule is GONE (base-nova, no register row). Upstream sets
          // `cursor-default` on menu, select and command items by design; INT-1 keeps our own
          // global hand cursor, and a migrated component simply drops upstream's local override.
        }
        ts.forEachChild(node, visit);
      };
      visit(sf);

      if (canonicalRegistryFile) {
        // Keyed by the file's REPO PATH tail, not its basename. Batch 8 of the shadcn reset
        // (2026-09-18) is why: `/date-picker.tsx` also matched
        // a `date-picker.tsx` inside an upstream sidebar block (since removed, DS-78), so an upstream block inherited a
        // component's exemption — a rationale silently lent to a file nobody had reviewed, and the
        // "reviewed count changed" arm then fired on a file that had no raw control at all.
        const exemption = [...RAW_INTERACTIVE_EXEMPTIONS].find(([path]) =>
          file.endsWith(path),
        );
        const total = Object.values(rawInteractiveCounts).reduce(
          (sum, count) => sum + count,
          0,
        );
        if (!exemption && total > 0) {
          const detail = Object.entries(rawInteractiveCounts)
            .filter(([, count]) => count > 0)
            .map(([tag, count]) => `${tag}=${count}`)
            .join(", ");
          console.log(
            `${file} [raw-interactive-html] raw native control(s) (${detail}) require VegaStack composition or a rationale-counted exemption`,
          );
          violations++;
        } else if (exemption) {
          const expected = exemption[1].counts;
          const mismatch = Object.keys(rawInteractiveCounts).some(
            (tag) => rawInteractiveCounts[tag] !== (expected[tag] ?? 0),
          );
          if (mismatch) {
            const format = (counts) =>
              Object.entries(counts)
                .filter(([, count]) => count > 0)
                .map(([tag, count]) => `${tag}=${count}`)
                .join(", ") || "none";
            console.log(
              `${file} [raw-interactive-html] reviewed native-control count changed from ${format(expected)} to ${format(rawInteractiveCounts)} (${exemption[1].rationale}); re-audit the interaction model`,
            );
            violations++;
          }
        }
      }
    }
  }
}

/* The `uppercase-mono` rule is GONE (TYP-7 bans the transform outright). It required every uppercase type literal to
 * carry the mono voice and to stay at or below 14px. Upstream uses no uppercase at all, so the rule
 * has nothing to police in a system rebuilt on it, and the one place it still could fire — our own
 * extras — is a Batch 7 judgement, not a lint. */

if (polishWarnings)
  console.log(
    `\n⚠ design-lint: ${polishWarnings} polish warning(s) (warn mode; Phase B sets DESIGN_LINT_POLISH=fail)`,
  );
if (violations) {
  console.error(`\n✗ design-lint: ${violations} violation(s)`);
  process.exit(1);
}
console.log("✓ design-lint: clean");

/**
 * The bare `ring` / `inset-ring` class in one string literal, under any variant (`hover:`,
 * `[&>div]:`, `data-[open]:`) and either `!` spelling — or null.
 *
 * At a CLASS POSITION (`staticStringLiterals` marks it from the AST) every token is a class, so a
 * lone `className="ring"`, `cn("rounded-lg", "ring", "ring-muted")` and a class list continued
 * across lines are all caught. Anywhere else the literal must first read as a class list: every
 * token utility-shaped (carrying `-`, `:`, `/` or `[`) or a known bare utility, and some OTHER
 * utility beside the ring. That keeps prose (`title="keep the ring on the drop-zone edge"`) and a
 * token NAME (`["border", "ring"]`) out, and still catches a class constant nothing names.
 */
function bareRingClass(text, classPosition) {
  const tokens = text.split(/\s+/).filter(Boolean);
  const bare = tokens.find(
    (token) =>
      /^!?(?:inset-)?ring!?$/.test(utilityOf(token)) &&
      // the utility itself, not an arbitrary variant's selector ending in `ring`
      /(?:^|:)!?(?:inset-)?ring!?$/.test(token),
  );
  if (!bare || classPosition) return bare ?? null;
  const classShaped = tokens.every(
    (token) => /[-:/[]/.test(token) || BARE_UTILITIES.has(utilityOf(token)),
  );
  const beside = tokens.some((token) => token !== bare && /[-:/[]/.test(token));
  return classShaped && beside ? bare : null;
}

/**
 * BRD-SCR: a class string with a scroller that names no position for it. Each
 * `overflow-*-auto|scroll` on the element ITSELF needs `relative`/`absolute`/`fixed`/`sticky` under
 * the same variant chain or none (`md:relative` positions only from `md`, so it does not cover a
 * bare `overflow-auto`; a bare `relative` undone by `md:static` does not cover `md:overflow-auto`).
 * A variant chain that reaches another box — a top-level descendant or sibling combinator
 * (`[&_pre]:`, `[&>li]:`, `*:`), a pseudo-element (`before:`, `[&::after]:`) — is not the
 * element; a self-targeting one (`[&]:`, `[&:hover]:`, `[&:has(>img)]:`, `[@media(...)]:`,
 * `hover:`) is. Name the position in the same class string as the overflow.
 */
function unpositionedScroller(text) {
  const PSEUDO_ELEMENT =
    /^(?:before|after|placeholder|file|marker|selection|backdrop|first-letter|first-line)$/;
  const POSITIONS = ["relative", "absolute", "fixed", "sticky"];
  const splitVariants = (token) => {
    const parts = [];
    let depth = 0;
    let start = 0;
    for (let i = 0; i < token.length; i++) {
      const c = token[i];
      if (c === "[" || c === "(") depth++;
      else if (c === "]" || c === ")") depth--;
      else if (c === ":" && depth === 0) {
        parts.push(token.slice(start, i));
        start = i + 1;
      }
    }
    parts.push(token.slice(start));
    return parts;
  };
  const otherBox = (variant) => {
    if (PSEUDO_ELEMENT.test(variant) || variant === "*" || variant === "**")
      return true;
    if (!variant.startsWith("[") || variant.startsWith("[@")) return false;
    // An arbitrary selector variant, read at its top level only: what sits inside a functional
    // pseudo-class (`:has(>img)`) or a quoted value doesn't change which element is styled.
    let top = "";
    let depth = 0;
    for (const c of variant.slice(1, -1)) {
      if (c === "(" || c === "[") depth++;
      else if (c === ")" || c === "]") depth--;
      else if (depth === 0) top += c;
    }
    return /[_>+~]|::/.test(top.replace(/^&/, "").replace(/&/g, ""));
  };
  const parsed = text
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => {
      const parts = splitVariants(token);
      const utility = parts.pop().replace(/^!|!$/g, "");
      return { chain: parts, variant: parts.join(":"), utility };
    })
    .filter(({ chain }) => !chain.some(otherBox));
  const positioned = (variant) =>
    parsed.some(
      (p) => POSITIONS.includes(p.utility) && p.variant === variant,
    ) ||
    (variant !== "" &&
      parsed.some((p) => POSITIONS.includes(p.utility) && p.variant === "") &&
      !parsed.some((p) => p.utility === "static" && p.variant === variant));
  return parsed.some(
    (p) =>
      /^overflow-(?:[xy]-)?(?:auto|scroll)$/.test(p.utility) &&
      !positioned(p.variant),
  );
}

/** BRD-12 (j): a class string that floats (fixed/sticky, or absolute + shadow) yet wears `rounded-control`. */
function floatingControlCorner(text) {
  // Any variant counts (`max-sm:fixed`); `shadow-none` and `shadow-transparent` are not a shadow.
  const utilities = text
    .split(/\s+/)
    .map((token) => token.slice(token.lastIndexOf(":") + 1));
  if (
    !utilities.includes("rounded-control") &&
    !utilities.includes("rounded-icon")
  )
    return false;
  return (
    utilities.includes("fixed") ||
    utilities.includes("sticky") ||
    (utilities.includes("absolute") &&
      utilities.some(
        (u) => /^shadow-/.test(u) && !/^shadow-(?:none|transparent)$/.test(u),
      ))
  );
}

/**
 * BRD-12's class test: the first `rounded*` utility in a literal whose value is not a role,
 * or null. A token's utility is what follows its last variant colon outside brackets. Outside a
 * class position the literal must be class-shaped (every token utility-like, another utility
 * beside it), so prose such as "rounded corners" never counts.
 */
function radiusRampClass(text, classPosition) {
  const tokens = text.split(/\s+/).filter(Boolean);
  const offending = tokens.find((token) => {
    let depth = 0;
    let cut = -1;
    for (let i = 0; i < token.length; i++) {
      const ch = token[i];
      if (ch === "[" || ch === "(") depth++;
      else if (ch === "]" || ch === ")") depth--;
      else if (ch === ":" && depth === 0) cut = i;
    }
    const utility = token.slice(cut + 1);
    // An arbitrary radius property is a radius too: `[border-radius:…]`, `[border-top-left-radius:…]`.
    if (
      /^\[border(?:-(?:top|bottom)-(?:left|right)|-(?:start|end)-(?:start|end))?-radius:/.test(
        utility,
      )
    )
      return true;
    // A corner TOKEN's name is no class: `corner-tile` compiles to nothing and the box stays sharp.
    if (CORNER_TOKEN.test(utility)) return true;
    const match = RADIUS_TOKEN.exec(utility);
    if (!match) return false;
    return !RADIUS_ROLES.has(match[1] ?? "");
  });
  if (!offending || classPosition) return offending ?? null;
  const classShaped = tokens.every(
    (token) => /[-:/[]/.test(token) || BARE_UTILITIES.has(utilityOf(token)),
  );
  const beside = tokens.some(
    (token) => token !== offending && /[-:/[]/.test(token),
  );
  return classShaped && beside ? offending : null;
}

/** A class token with its variants removed: `[&>div]:hover:ring` → `ring`. */
function utilityOf(token) {
  let flat = token;
  // Collapse bracket groups innermost-first, so a nested `[&_[data-x]]:` leaves no stray `:`.
  while (/\[[^\][]*\]/.test(flat)) flat = flat.replace(/\[[^\][]*\]/g, "_");
  return flat.slice(flat.lastIndexOf(":") + 1);
}
