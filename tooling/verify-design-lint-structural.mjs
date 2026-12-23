#!/usr/bin/env node
// Executable regression specimens for design-lint. The invalid specimens must fail with every rule
// ID the rebuilt lint still owns; the positive specimen exercises the rationale-counted native
// control exemption and every deliberate NON-violation, without depending on production source.
//
// REBUILT BY THE SHADCN RESET (Batch 1, 2026-09-18). Fourteen rules were deleted because their
// rule follows base-nova (no register row) — `restated-focus`, `viewport-magic`, `hover-without-pressed`,
// `fill-token-as-text`, `standard-control-cursor`, `transition-pairing`, `raw-motion`,
// `uppercase-mono`, `arbitrary-value`, `inline-style`, `raw-effect`, `raw-alpha`/`raw-opacity` and
// the radius/size/z/type bans — and their specimens went with them. One rule was ADDED,
// `no-focus-ring-glow`, and it gets the specimen those deletions freed up.

import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

import { ROOT } from "./lib/fs.mjs";

const scratch = mkdtempSync(join(tmpdir(), "vegastack-design-lint-"));
// Each specimen group gets its OWN tree, with the group name ABOVE `packages/` rather than below
// `registry/ui/`. Batch 8 of the shadcn reset (2026-09-18) is why: the native-control exemptions
// are now keyed by the file's repo path (`registry/ui/textarea.tsx`) instead of its basename, so
// that a block's `components/date-picker.tsx` can no longer inherit the component's rationale —
// and a specimen written to `registry/ui/valid/textarea.tsx` would no longer be the file the
// exemption names. Lifting the group name keeps every specimen at the path it is pretending to be.
const groupDir = (name) => join(scratch, name, "packages/ui/registry/ui");
const invalidDir = groupDir("invalid");
const vocabularyDir = groupDir("vocabulary");
const glowDir = groupDir("glow");
const classGlueDir = groupDir("class-glue");
const iconNameDir = groupDir("icon-name");
const loaderMarkDir = groupDir("loader-mark");
const importantDir = groupDir("important");
const surfaceRingDir = groupDir("surface-ring");
const radiusDir = groupDir("radius");
const scrollerDir = groupDir("scroller");
const colorBridgeDir = groupDir("color-bridge");
const validDir = groupDir("valid");
const textEntryBorderDir = groupDir("text-entry-border");
for (const dir of [
  textEntryBorderDir,
  invalidDir,
  vocabularyDir,
  glowDir,
  classGlueDir,
  iconNameDir,
  loaderMarkDir,
  importantDir,
  surfaceRingDir,
  radiusDir,
  colorBridgeDir,
  validDir,
  scrollerDir,
]) {
  mkdirSync(dir, { recursive: true });
}

const run = (dir) => {
  const result = spawnSync(process.execPath, ["tooling/design-lint.mjs", dir], {
    cwd: ROOT,
    encoding: "utf8",
  });
  return {
    status: result.status,
    output: `${result.stdout ?? ""}\n${result.stderr ?? ""}`,
  };
};

const fail = (message, output) => {
  console.error(`✗ ${message}`);
  console.error(output.trim());
  process.exit(1);
};

try {
  writeFileSync(
    join(invalidDir, "invalid.tsx"),
    `'use client';
import React from 'react';
import type { ComponentProps } from 'react';

export const Legacy = React.forwardRef<HTMLButtonElement>((props, ref) => (
  <button ref={ref} {...props}>Bad</button>
));

export function RawSelect() {
  return <><input aria-label="Bad input" /><select aria-label="Bad select"><option>Bad</option></select></>;
}

type RenderlessProps = Omit<
  ComponentProps<'button'>,
  'render'
>;

// A ref fanned out by hand. Deliberately hook-free: adding a hook here would EARN the client
// boundary and silently retire the presentational-client-boundary specimen in the same file.
export function HandRolledRefMerge({ ref }: { ref?: React.Ref<HTMLDivElement> }) {
  const setRefs = (element: HTMLDivElement | null) => {
    if (typeof ref === 'function') ref(element);
    else if (ref) ref.current = element;
  };
  return <div ref={setRefs} />;
}

export function LiteralRules(_props: RenderlessProps) {
  return <>
    <div className="flex truncate">Truncation</div>
    <div className="bg-[#ff0000] text-red-500">Off-system colour</div>
    <div className="text-4xl tracking-tight">TYP-15: the ramp owns heading tracking; a local utility silently wins through var(--tw-tracking)</div>
    <div className="text-[13px]">TYP-18: an arbitrary size receives neither half of the ramp</div>
    <div className="uppercase">TYP-7: no uppercase transform; it also rewrites token names</div>
    <div className="hover:bg-muted">COL-24: an opaque hover fill; the state-layer utility owns hover</div>
    <div className="[&>a:hover]:bg-muted">COL-24: the same opaque hover behind an arbitrary selector</div>
    <svg viewBox="0 0 16 16"><path d="M0 0" /></svg>
  </>;
}
`,
  );

  // ── the literal-scoped vocabulary rules ─────────────────────────────────────────────────────
  // One specimen, one violation per rule, so a missing rule ID names itself.
  writeFileSync(
    join(vocabularyDir, "vocabulary.tsx"),
    `export function Vocabulary() {
  return <>
    <div className="rounded-md motion-reduce:transition-none">Restated reduced motion</div>
    <div className="flex  items-center ">Whitespace</div>
    <div className="${Array.from({ length: 11 }, (_, i) => `[&_p${i}]:hidden [&_[data-slot=part-${i}]]:hidden`).join(" ")}">Reaching in</div>
    <div>{new Intl.NumberFormat("en-US").format(1234)}</div>
  </>;
}
`,
  );

  const vocabulary = run(vocabularyDir);
  const vocabularyIds = [
    "restated-motion-reduce",
    "class-whitespace",
    "descendant-override-density",
    // TYP-10 (MK 2026-09-22). The decision has been **ours** since the reset and had no gate at
    // all for four days, which is how `number-field` shipped an `Intl.NumberFormat` value with
    // proportional digits that visibly jittered on every stepper press. Its trigger is a numeric
    // FORMATTER rather than a class, so it specimen-tests here rather than with the class rules.
    "tabular-figures",
  ];
  const missingVocabulary = vocabularyIds.filter(
    (id) => !vocabulary.output.includes(`[${id}]`),
  );
  if (vocabulary.status === 0 || missingVocabulary.length > 0) {
    if (missingVocabulary.length > 0) {
      console.error(`  missing rule IDs: ${missingVocabulary.join(", ")}`);
    }
    fail(
      "design-lint token-vocabulary specimen did not fail closed",
      vocabulary.output,
    );
  }

  // ── no-focus-ring-glow (FOC-6 / FOC-13) ──────────────────────────────────────────────────────
  // THE rule this reset adds, and the one most likely to be silently defeated: every future batch
  // starts by copying an upstream file that carries the glow verbatim, so a rule that stopped
  // firing would let the halo back in with no diff anywhere saying so. Each of the five forms
  // shadcn actually ships is a separate specimen line.
  writeFileSync(
    join(glowDir, "glow.tsx"),
    `export function Glow() {
  return <>
    <div className="focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50">upstream button</div>
    <div className="focus-visible:ring-[3px]">the bracketed spelling</div>
    <div className="ring-ring/40">the glow colour on its own</div>
    <div className="focus-visible:ring-destructive/20">an invalid-state glow</div>
    <div className="focus-visible:shadow-[0_0_0_3px_var(--ring)]">a box-shadow ring</div>
  </>;
}
`,
  );
  const glow = run(glowDir);
  const glowLines = glow.output
    .split("\n")
    .filter((line) => line.includes("[no-focus-ring-glow]")).length;
  if (glow.status === 0 || glowLines < 5) {
    console.error(`  observed ${glowLines} of 5 glow forms rejected`);
    fail(
      "design-lint accepted a focus-ring glow — FOC-6/FOC-13 give this system ONE focus " +
        "affordance, the global :focus-visible outline in base.css",
      glow.output,
    );
  }

  // …and the other half of that rule: a RESTING 1px hairline drawn as a box-shadow is a border
  // technique, not an affordance, and must pass. Upstream's `SidebarMenuButton` outline variant is
  // exactly this (`shadow-[0_0_0_1px_var(--sidebar-border)]`), and before Batch 5 narrowed the
  // rule to focus variants it was rejected. A rule that fires on both is a rule nobody can keep.
  writeFileSync(
    join(glowDir, "glow.tsx"),
    `export function Hairline() {
  return (
    <div className="bg-background shadow-[0_0_0_1px_var(--sidebar-border)] hover:shadow-[0_0_0_1px_var(--sidebar-accent)]">
      upstream's resting hairline
    </div>
  );
}
`,
  );
  const hairline = run(glowDir);
  if (hairline.output.includes("[no-focus-ring-glow]")) {
    fail(
      "design-lint rejected a RESTING box-shadow hairline — FOC-6/FOC-13 decide the focus " +
        "affordance, not every 0 0 0 shadow; upstream draws borders this way",
      hairline.output,
    );
  }

  // ── no-focus-border (FOC-14) ──────────────────────────────────────────────────────────────
  // A border never changes colour on focus or while active. Each shape the registry actually
  // carried before FOC-14 is a specimen line, so a rule that stopped firing is seen.
  writeFileSync(
    join(glowDir, "glow.tsx"),
    `export function FocusBorder() {
  return <>
    <input className="border border-input focus:border-ring/70" />
    <div className="focus-within:border-input-focus">a composer box</div>
    <div className="has-[[data-slot=input-group-control]:focus]:border-ring/70">a field group</div>
    <input className="not-focus:aria-invalid:border-destructive" />
    <button className="border-transparent data-popup-open:border-input">a ghost trigger</button>
    <div className="has-[input:focus]:not-has-aria-invalid:border-input-focus">not a text-entry file</div>
  </>;
}
`,
  );
  const focusBorder = run(glowDir);
  const focusBorderLines = focusBorder.output
    .split("\n")
    .filter((line) => line.includes("[no-focus-border]")).length;
  if (focusBorder.status === 0 || focusBorderLines < 6) {
    console.error(
      `  observed ${focusBorderLines} of 6 focus-border forms rejected`,
    );
    fail(
      "design-lint accepted a focus border change — FOC-14: a border never changes colour on " +
        "focus or while active",
      focusBorder.output,
    );
  }

  // FOC-14's text-entry exception (MK 2026-09-27) is ONE class shape in the named files: the
  // sanctioned `…:border-input-focus` passes in `ui/input.tsx`, and any other focus border colour in
  // that same file still fails — so the exemption cannot widen into a blanket file pass.
  writeFileSync(
    join(textEntryBorderDir, "input.tsx"),
    `export function Input() {
  return <>
    <input className="border border-input focus:not-aria-invalid:border-input-focus" />
    <input className="border border-input focus:border-ring/70" />
  </>;
}
`,
  );
  const textEntryBorder = run(textEntryBorderDir);
  const textEntryBorderLines = textEntryBorder.output
    .split("\n")
    .filter((line) => line.includes("[no-focus-border]"));
  if (
    textEntryBorderLines.length !== 1 ||
    !textEntryBorderLines[0].includes("input.tsx:4")
  ) {
    fail(
      "design-lint's text-entry focus-border exemption is wrong — it must pass exactly " +
        "`…:border-input-focus` in the named text-entry files and reject every other focus border colour",
      textEntryBorder.output,
    );
  }

  // ── important: Tailwind's `!` modifier (2026-09-23) ───────────────────────────────────────
  // The raw-CSS half of this rule only ever saw the literal text `!important`, so the spelling
  // component source actually uses — `p-0!`, or the legacy prefix `!p-0` — compiled to
  // `!important` with no gate noticing. All three shapes are specimen lines: the suffix, the prefix
  // behind a variant, and a suffix after an arbitrary-selector variant.
  writeFileSync(
    join(importantDir, "important.tsx"),
    `export function Important() {
  return <>
    <div className="flex p-0!">suffix</div>
    <div className="hover:!mt-2">prefix behind a variant</div>
    <div className="[&>svg]:size-3!">after an arbitrary variant</div>
    <div className="![color:red]">an important arbitrary property</div>
  </>;
}

// Markdown image syntax is prose, not a class: \`![Alt text](url)\` must never be read as
// Tailwind's \`![prop:value]\` (review round 2, 2026-09-23 — the markdown-view preview tripped it).
export const markdown = \`![A calm abstract mesh](https://example.com/mesh.png)\`;

// A class string that spans lines is still a class string: the old tokenizer returned nothing for
// any literal containing a newline, so this p-0! on the second line was never seen.
export const multiline = \`flex items-center
  p-0! gap-2\`;
`,
  );
  // …and the fail-closed count on a listed file: `/ui/menubar.tsx` is allowed exactly ONE
  // (upstream's destructive-icon `text-destructive!`), so a second one must fail even though the
  // file is on the list. (It was `/ui/badge.tsx` until ICO-10 removed badge's last `!` and its row.)
  writeFileSync(
    join(importantDir, "menubar.tsx"),
    `export const item = "*:[svg]:text-destructive! h-5!";
`,
  );
  const important = run(importantDir);
  const importantLines = important.output
    .split("\n")
    .filter((line) => /important\.tsx:\d+ \[important\]/.test(line)).length;
  if (
    important.status === 0 ||
    importantLines !== 5 ||
    !/menubar\.tsx \[important\] reviewed Tailwind `!` modifier count changed from 1 to 2/.test(
      important.output,
    )
  ) {
    console.error(
      `  observed ${importantLines} of 5 \`!\` modifier specimens rejected (4 forms + the multi-line literal; markdown must pass)`,
    );
    fail(
      "design-lint accepted a Tailwind `!` modifier outside IMPORTANT_MODIFIER_EXEMPTIONS, or " +
        "an exempt file whose reviewed count changed",
      important.output,
    );
  }

  // ── no-surface-ring (BRD-1, ours since MK 2026-09-23) ───────────────────────────────────────
  // Surfaces draw `border border-border`. Upstream's `ring-1 ring-foreground/10` outline arrives
  // verbatim with every pull of card, dialog, popover, select and the menus, so this rule is the
  // only thing that notices it coming back. Every ink an outline has been written in (the
  // foreground at an alpha and without one, the border token, a raw black/white hairline, the
  // sidebar's own border), a bare 1px width — including bare `ring`, which is 1px in Tailwind v4 —
  // the `inset-ring` twin of each, and a variant-scoped spelling of each half.
  //
  // Bare `ring` is also an English word, so it is read from the AST, not the line (review round 3,
  // 2026-09-23): at a CLASS POSITION — a `className`, a `cn`/`cva` argument — every token is a class,
  // so a lone `"ring"`, a ring in its own `cn` argument, a class list continued onto the next line
  // and an arbitrary-variant `[&>div]:ring` are all rejected. The line-level test they replace
  // missed all four and rejected prose in an `aria-label`/`title`, which the positive specimen
  // now carries.
  const surfaceRingForms = [
    `<div className="rounded-xl bg-card ring-1 ring-foreground/10">upstream card</div>`,
    `<div className="bg-popover ring-1 dark:ring-foreground/20">a variant-scoped outline</div>`,
    `<div className="rounded-lg ring-1 ring-border">the border token as a ring</div>`,
    `<div className="rounded-lg ring-1 ring-black/10">a raw hairline</div>`,
    `<div className="rounded-lg ring-2 ring-foreground">the foreground with no alpha</div>`,
    `<div className="group-data-[variant=floating]:ring-sidebar-border">the floating sidebar's edge</div>`,
    `<div className="rounded-lg ring-[1px]">a bare 1px width</div>`,
    `<div className="rounded-lg ring ring-muted">bare \`ring\`, which is 1px in Tailwind v4</div>`,
    `<div className="rounded-lg ring ring-primary/20">bare \`ring\` in a brand ink</div>`,
    `<div className="rounded-lg inset-ring inset-ring-border">an inset hairline</div>`,
    `<div className="rounded-lg data-[open]:inset-ring-1 dark:inset-ring-foreground/10">a variant-scoped inset outline</div>`,
    `<div className="ring">a lone bare ring</div>`,
    `<div className={cn("rounded-lg", "ring", "ring-muted")}>a ring in its own cn argument</div>`,
    `<div className={cn(\n      "rounded-lg",\n      open && "ring ring-primary/20",\n    )}>a conditional cn argument on a later line</div>`,
    `<div className={\`flex\n      ring ring-muted\n      p-2\`}>a template class list continued across lines</div>`,
    `<div\n      className="rounded-lg\n        ring ring-muted"\n    >a JSX class attribute continued across lines</div>`,
    `<div className="[&>div]:ring ring-muted">an arbitrary-variant ring</div>`,
    // Round 4 narrowed a builder's class positions to what can become its VALUE; each of these is.
    `<div className={open ? "ring" : "border"}>a lone ring as a ternary branch</div>`,
    `<div className={cva("flex", { variants: { tone: { outline: "ring" } } })()}>a lone ring as a cva variant value</div>`,
    `<div className={cva("flex", { compoundVariants: [{ tone: "x", class: "ring" }] })()}>a lone ring as a compound class</div>`,
  ];
  // Each form's line RANGE (a multi-line form is reported on the line its literal starts), so the
  // check below proves EVERY form was rejected, not just a count. The head's class constant — a
  // class list nothing names, found by its shape — is form one.
  const surfaceRingHead =
    "const surfaceClass = `rounded-lg\n  ring ring-muted`;\n\nexport function Surfaces() {\n  return <>\n";
  const surfaceRingLinesExpected = [[1, 2]];
  let surfaceRingLine = surfaceRingHead.split("\n").length;
  for (const form of surfaceRingForms) {
    const span = form.split("\n").length;
    surfaceRingLinesExpected.push([
      surfaceRingLine,
      surfaceRingLine + span - 1,
    ]);
    surfaceRingLine += span;
  }
  writeFileSync(
    join(surfaceRingDir, "surface-ring.tsx"),
    `${surfaceRingHead}${surfaceRingForms.map((form) => `    ${form}`).join("\n")}\n  </>;\n}\n`,
  );
  const surfaceRing = run(surfaceRingDir);
  const surfaceRingReported = new Set(
    [
      ...surfaceRing.output.matchAll(
        /surface-ring\.tsx:(\d+) \[no-surface-ring\]/g,
      ),
    ].map((m) => Number(m[1])),
  );
  const surfaceRingMissed = surfaceRingLinesExpected
    .filter(
      ([from, to]) =>
        ![...surfaceRingReported].some((l) => l >= from && l <= to),
    )
    .map(([from]) => from);
  if (surfaceRing.status === 0 || surfaceRingMissed.length > 0) {
    console.error(
      `  ${surfaceRingMissed.length} of ${surfaceRingLinesExpected.length} surface-ring forms ` +
        `accepted, at specimen line(s) ${surfaceRingMissed.join(", ")}`,
    );
    fail(
      "design-lint accepted a ring surface outline — BRD-1 gives surfaces a real " +
        "`border border-border`",
      surfaceRing.output,
    );
  }

  // ── loader-mark (ICO-8) ─────────────────────────────────────────────────────────────────────
  // The same failure mode as the glow: every future batch starts from an upstream file, and
  // upstream writes `Loader2Icon` for a spinner in three different components. `Loader2`,
  // `Loader2Icon`, `LoaderCircle` and `LoaderCircleIcon` are FOUR NAMES for one glyph — lucide
  // re-exports the first two straight off `LoaderCircle` — so all four are specimen lines, plus an
  // aliased import, which is the spelling a regex over the local binding would miss.
  writeFileSync(
    join(loaderMarkDir, "loader-mark.tsx"),
    `import { Loader2, Loader2Icon, LoaderCircle, LoaderCircleIcon, LoaderCircle as Spin } from 'lucide-react';

export function Marks() {
  return <>
    <Loader2 className="animate-spin" />
    <Loader2Icon className="animate-spin" />
    <LoaderCircle className="animate-spin" />
    <LoaderCircleIcon className="animate-spin" />
    <Spin className="animate-spin" />
  </>;
}
`,
  );
  const loaderMark = run(loaderMarkDir);
  const loaderMarkLines = loaderMark.output
    .split("\n")
    .filter((line) => line.includes("[loader-mark]")).length;
  if (loaderMark.status === 0 || loaderMarkLines < 5) {
    console.error(
      `  observed ${loaderMarkLines} of 5 loader-circle spellings rejected`,
    );
    fail(
      "design-lint accepted lucide's loader-circle in registry source — ICO-8 gives this system " +
        "ONE indeterminate loading mark, lucide `Loader`",
      loaderMark.output,
    );
  }

  // …and the other half: `LoaderIcon` IS the sanctioned mark, and a name that merely CONTAINS one
  // of the banned ones is not one of them. A rule that fired on either would be unusable, and the
  // animated-icon mirror `icons/loader-circle.tsx` exports a `LoaderCircleIcon` of its own — from
  // a catalogue, importing nothing from lucide — which is why this rule reads import provenance
  // rather than identifiers.
  writeFileSync(
    join(loaderMarkDir, "loader-mark.tsx"),
    `import { LoaderIcon, LoaderPinwheelIcon } from 'lucide-react';
import { LoaderCircleIcon } from '@/components/ui/icons/loader-circle';

export function Sanctioned() {
  return <>
    <LoaderIcon className="animate-spin" />
    <LoaderPinwheelIcon />
    <LoaderCircleIcon />
  </>;
}
`,
  );
  const loaderOk = run(loaderMarkDir);
  if (loaderOk.output.includes("[loader-mark]")) {
    fail(
      "design-lint rejected the SANCTIONED loader mark — ICO-8 bans loader-circle, not every " +
        "identifier with 'Loader' in it, and the animated-icon catalogue is not a loading affordance",
      loaderOk.output,
    );
  }

  // ── class-glue ──────────────────────────────────────────────────────────────────────────────
  // Two adjacent class literals joined by `+` with no separating space. The seam is invisible to
  // every literal-scoped rule, and it destroys the utility on BOTH sides — the exact shape of the
  // four live defects found on `main` (switch ×2, the retired OTP field, number-field), which is
  // why this rule reads the AST rather than the literal.
  writeFileSync(
    join(classGlueDir, "class-glue.tsx"),
    `const glued =
  "block rounded-full transition-transform duration-150" +
  "data-checked:translate-x-4";

export function Glue() {
  return <div className={glued}>Glued</div>;
}
`,
  );
  const classGlue = run(classGlueDir);
  if (
    classGlue.status === 0 ||
    !classGlue.output.includes("[class-glue]") ||
    !classGlue.output.includes("duration-150data-checked:translate-x-4")
  ) {
    fail(
      "design-lint accepted two class literals concatenated with no separating space — " +
        "the seam destroys the utility on BOTH sides and no literal-scoped rule can see it",
      classGlue.output,
    );
  }

  // ── icon-button-name, and the host escape hatch the reset added ─────────────────────────────
  // Both halves, because this rule was NARROWED in Batch 4 (2026-09-18) and a narrowing nobody
  // watches is a rule quietly switched off. Upstream names the HOST, not the Button: an icon
  // Button in a `render` prop is named when the element rendering it carries `aria-label` or an
  // `sr-only` label. An anonymous host must still fail.
  writeFileSync(
    join(iconNameDir, "icon-name.tsx"),
    `import { Button } from '@/components/ui/button';

export function Anonymous() {
  return <Anything render={<Button size="icon-sm" />} />;
}
`,
  );
  const iconName = run(iconNameDir);
  if (
    iconName.status === 0 ||
    !iconName.output.includes("[icon-button-name]")
  ) {
    fail(
      "design-lint accepted an icon-only Button whose host names it neither with aria-label " +
        "nor with an sr-only label",
      iconName.output,
    );
  }

  // The POSITIVE half of the same rule, added in Batch 8 (2026-09-18). Upstream's blocks put the
  // name on the Button's OWN children — `<Button size="icon"><Icon /><span className="sr-only">Go
  // to next page</span></Button>` — and the rule read only the Button's attributes and its render
  // host, so it reported four correctly-named controls in upstream's dashboard block as anonymous. A false
  // positive teaches an author to reach for the exemption list, so this fixture pins the accepted
  // spelling; the anonymous case above still fails, which is what keeps the pair honest.
  writeFileSync(
    join(iconNameDir, "icon-name.tsx"),
    `import { Button } from '@/components/ui/button';

export function NamedByItsOwnChildren() {
  return (
    <Button size="icon">
      <Glyph />
      <span className="sr-only">Go to next page</span>
    </Button>
  );
}
`,
  );
  const iconNameOwn = run(iconNameDir);
  if (iconNameOwn.output.includes("[icon-button-name]")) {
    fail(
      "design-lint reported an icon-only Button that carries its own sr-only label as unnamed",
      iconNameOwn.output,
    );
  }

  // ── the structural rules ────────────────────────────────────────────────────────────────────
  const invalid = run(invalidDir);
  const requiredIds = [
    "forward-ref",
    "raw-interactive-html",
    "presentational-client-boundary",
    "flex-truncate-conflict",
    "render-contract",
    "hand-rolled-ref-merge",
    "inline-svg-icon",
    "hex-color",
    "raw-palette",
    // TYP-15 / TYP-18 (MK 2026-09-22). Both rules exist to stop a component opting out of the
    // global type ramp one utility at a time, and both are exactly the shape that rots silently:
    // the ramp keeps working, so nothing LOOKS broken while a file quietly stops obeying it.
    // `tabular-figures` is not listed here — its trigger is a numeric FORMATTER rather than a
    // class, so it is specimen-tested in the token-vocabulary group instead.
    "raw-tracking",
    "arbitrary-text-size",
    "uppercase-transform",
    "opaque-state-fill",
  ];
  const missing = requiredIds.filter(
    (id) => !invalid.output.includes(`[${id}]`),
  );
  const missingControlTags = ["input=1", "select=1"].filter(
    (detail) => !invalid.output.includes(detail),
  );
  if (
    invalid.status === 0 ||
    missing.length > 0 ||
    missingControlTags.length > 0
  ) {
    if (missing.length > 0)
      console.error(`  missing rule IDs: ${missing.join(", ")}`);
    if (missingControlTags.length > 0) {
      console.error(
        `  missing native-control evidence: ${missingControlTags.join(", ")}`,
      );
    }
    fail(
      "design-lint structural negative specimen did not fail closed",
      invalid.output,
    );
  }

  // ── no-radius-ramp (BRD-12, ours, operator 2026-11-16) ──────────────────────────────────────
  // One corner per role. Every spelling of a ramp step, bare `rounded`, an arbitrary length or a
  // radius variable is rejected, under any variant and as a side form; prose that says "rounded"
  // is not a class and passes.
  const radiusForms = [
    `<div className="rounded-lg border">a ramp step</div>`,
    `<div className="rounded border">bare rounded</div>`,
    `<div className="hover:rounded-md">a variant-scoped step</div>`,
    `<div className="rounded-t-xl">a side form</div>`,
    `<div className="rounded-[4px]">an arbitrary length</div>`,
    `<div className="rounded-[calc(var(--radius)-3px)]">radius arithmetic</div>`,
    `<div className="rounded-(--cell-radius)">a radius variable</div>`,
    `<div className="data-[size=sm]:rounded-[min(var(--radius-md),10px)]">upstream's size clamp</div>`,
    `<div className="[&_img]:rounded-sm">a descendant override</div>`,
    `<div className="flex corner-tile">a corner token's name</div>`,
    `<div className="flex corner-composer-inner">a longer corner token's name</div>`,
    `<div className="rounded-chat-card">the retired chat-card corner</div>`,
    `<div className={cn("flex", open && "rounded-4xl")}>a conditional cn argument</div>`,
    `<div className="[border-radius:calc(var(--radius)-2px)]">an arbitrary radius property</div>`,
    `<div style={{ borderRadius: 8 }}>an inline number</div>`,
    `<div style={{ borderTopLeftRadius: "6px" }}>an inline string</div>`,
    `<div style={{ borderRadius : 8 }}>a spaced key</div>`,
    `<div style={{ "borderRadius": 8 }}>a quoted key</div>`,
    `<div style={{ borderRadius: 8 satisfies number }}>a satisfies wrapper</div>`,
    `<div style={{ borderRadius: 8! }}>a non-null wrapper</div>`,
    `<div style={{ ["borderRadius"]: 8 }}>a computed key</div>`,
  ];
  writeFileSync(
    join(radiusDir, "radius.tsx"),
    `export function Corners() {\n  return <>\n${radiusForms.map((form) => `    ${form}`).join("\n")}\n    <div aria-label="rounded corners" className="rounded-item" style={{ borderRadius: "var(--corner-card)", ["borderTopLeftRadius"]: "var(--corner-item)" }}>prose is not a class, a role token is a radius</div>\n  </>;\n}\n`,
  );
  const radius = run(radiusDir);
  const radiusReported = new Set(
    [...radius.output.matchAll(/radius\.tsx:(\d+) \[no-radius-ramp\]/g)].map(
      (m) => Number(m[1]),
    ),
  );
  const radiusMissed = radiusForms
    .map((_, index) => index + 3)
    .filter((line) => !radiusReported.has(line));
  const radiusExtra = [...radiusReported].filter(
    (line) => line > radiusForms.length + 2,
  );
  if (
    radius.status === 0 ||
    radiusMissed.length > 0 ||
    radiusExtra.length > 0
  ) {
    fail(
      `design-lint no-radius-ramp: accepted specimen line(s) ${radiusMissed.join(", ") || "none"}, ` +
        `rejected the prose line(s) ${radiusExtra.join(", ") || "none"} — BRD-12 names a role corner`,
      radius.output,
    );
  }

  // ── scroller-positioned (BRD-SCR, ours, operator 2026-11-19) ───────────────────────────────
  // A scroller names a position, so an absolute descendant can't escape it and scroll the page.
  const scrollerForms = [
    `<div className="min-h-0 overflow-y-auto">an unpositioned vertical scroller</div>`,
    `<div className="sm:overflow-auto p-4">a variant-scoped scroller</div>`,
    `<div className={cn("flex", open && "overflow-x-scroll")}>a conditional scroller</div>`,
    `<div className="overflow-auto [&_svg]:size-4">a descendant selector is another box</div>`,
    `<div className="overflow-auto md:relative">positioned only from md</div>`,
    `<div className="[&]:overflow-auto">a self-targeting arbitrary variant</div>`,
    `<div className="[&:hover]:overflow-auto">a self-targeting state</div>`,
    `<div className="[@media(min-width:40rem)]:overflow-auto">an arbitrary media variant</div>`,
    `<div className="[&:has(>img)]:overflow-auto">a combinator inside :has() is still this element</div>`,
    `<div className="relative md:static md:overflow-auto">positioned, then reset where it scrolls</div>`,
  ];
  writeFileSync(
    join(scrollerDir, "scroller.tsx"),
    `export function Scrollers() {\n  return <>\n${scrollerForms.map((form) => `    ${form}`).join("\n")}\n    <div className="relative overflow-y-auto">positioned</div>\n    <div className="sticky top-0 overflow-x-auto">its own position</div>\n    <div className="overflow-hidden">not a scroller</div>\n    <div className="md:relative md:overflow-auto">scrolls and is positioned from md</div>\n    <div className="relative [&_pre]:overflow-x-auto">the pre is another box</div>\n    <div className="before:hover:overflow-auto">a pseudo-element is another box</div>\n    <div className="[&>li]:overflow-auto *:overflow-auto">children are other boxes</div>\n    <div className="relative md:overflow-auto">positioned at every width</div>\n    <div title="overflow-auto">not a class</div>\n  </>;\n}\n`,
  );
  const scroller = run(scrollerDir);
  const scrollerReported = new Set(
    [
      ...scroller.output.matchAll(
        /scroller\.tsx:(\d+) \[scroller-positioned\]/g,
      ),
    ].map((m) => Number(m[1])),
  );
  const scrollerMissed = scrollerForms
    .map((_, index) => index + 3)
    .filter((line) => !scrollerReported.has(line));
  const scrollerExtra = [...scrollerReported].filter(
    (line) => line > scrollerForms.length + 2,
  );
  if (
    scroller.status === 0 ||
    scrollerMissed.length > 0 ||
    scrollerExtra.length > 0
  ) {
    fail(
      `design-lint scroller-positioned: accepted specimen line(s) ${scrollerMissed.join(", ") || "none"}, ` +
        `rejected the positioned line(s) ${scrollerExtra.join(", ") || "none"} — a scroller is positioned (BRD-SCR)`,
      scroller.output,
    );
  }

  // ── no-color-bridge (OVL-13 theme scopes) ───────────────────────────────────────────────────
  // The `@theme inline` bridge resolves once on `:root`, so a `--color-<semantic>` read paints the
  // root theme inside a `.dark` subtree or a scoped portal. Every spelling of a read is rejected —
  // `var()`, Tailwind's `(--x)` shorthand, a fallback, a style value, a template, a comment that
  // would be copied as advice; the runtime token, a chart series key and a `--color-*` the file
  // assigns itself are not the bridge and pass.
  const colorBridgeForms = [
    `<div className="before:bg-[image:linear-gradient(var(--color-foreground),transparent)]">an arbitrary image</div>`,
    `<div className="[--ink:var(--color-tag-blue-text)]">an arbitrary property</div>`,
    `<div className="bg-(--color-popover)">the shorthand</div>`,
    `<div className="bg-(--bleed,var(--color-popover))">a fallback</div>`,
    `<div className="shadow-[0_1px_0_color-mix(in_oklab,var(--color-border)_25%,transparent)]">a colour mix</div>`,
    `<div style={{ backgroundImage: "conic-gradient(var(--color-primary) 40%, transparent 0)" }}>a style value</div>`,
    `<div style={{ color: \`var(--color-warning-text)\` }}>a template</div>`,
    `{/* prefer var(--color-info) */}`,
    `<div className="bg-(color:--color-card)">the typed shorthand</div>`,
    `<div style={{ color: "var( --color-muted-foreground)" }}>a spaced read</div>`,
    `<div style={{ "--color-foreground": "red", color: "var(--color-foreground)" }}>a local assignment is no exemption</div>`,
  ];
  writeFileSync(
    join(colorBridgeDir, "bridge.tsx"),
    `export function Inks() {\n  return <>\n${colorBridgeForms.map((form) => `    ${form}`).join("\n")}\n    <div className="bg-(--color-bg) fill-(--color-desktop) [--ink:var(--foreground)] text-foreground" style={{ "--color-bg": "red", color: "var(--warning-text)", fill: "var(--color-mobile)" } as React.CSSProperties}>runtime tokens, series keys and a local --color-bg pass</div>\n  </>;\n}\n`,
  );
  const bridge = run(colorBridgeDir);
  const bridgeReported = new Set(
    [...bridge.output.matchAll(/bridge\.tsx:(\d+) \[no-color-bridge\]/g)].map(
      (m) => Number(m[1]),
    ),
  );
  const bridgeMissed = colorBridgeForms
    .map((_, index) => index + 3)
    .filter((line) => !bridgeReported.has(line));
  const bridgeExtra = [...bridgeReported].filter(
    (line) => line > colorBridgeForms.length + 2,
  );
  if (
    bridge.status === 0 ||
    bridgeMissed.length > 0 ||
    bridgeExtra.length > 0
  ) {
    fail(
      `design-lint no-color-bridge: accepted specimen line(s) ${bridgeMissed.join(", ") || "none"}, ` +
        `rejected the runtime-token line(s) ${bridgeExtra.join(", ") || "none"} — read the runtime token, not the :root bridge`,
      bridge.output,
    );
  }

  // ── accent-role (COL-27) ────────────────────────────────────────────────────────────────────
  {
    const dir = join(colorBridgeDir, "..", "accent-role");
    mkdirSync(dir, { recursive: true });
    const refused = [
      `<div className="text-primary">ink</div>`,
      `<div className="hover:text-primary/80">faded ink</div>`,
      `<div className="bg-primary hover:bg-primary/80">a faded hover</div>`,
      `<div className="active:not-data-disabled:bg-primary/70">a faded press</div>`,
    ];
    writeFileSync(
      join(dir, "accent.tsx"),
      `export function Accent() {\n  return <>\n${refused.map((form) => `    ${form}`).join("\n")}\n    <div className="bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-pressed text-primary-text text-check text-link bg-primary/10 hover:bg-primary/12 border-primary/40" />\n  </>;\n}\n`,
    );
    const result = run(dir);
    const reported = new Set(
      [
        ...result.output.matchAll(/accent\.tsx:(\d+)[^\n]*\[accent-role\]/g),
      ].map((m) => Number(m[1])),
    );
    const missed = refused
      .map((_, index) => index + 3)
      .filter((line) => !reported.has(line));
    if (missed.length > 0 || reported.has(refused.length + 3))
      fail(
        `design-lint accent-role: accepted specimen line(s) ${missed.join(", ") || "none"}, or rejected the role line — every accent use names its role (COL-27)`,
        result.output,
      );
  }

  // ── the positive specimen ───────────────────────────────────────────────────────────────────
  // Every line below is a DELIBERATE non-violation. They are specimens, not decoration: without
  // them a later tightening would start rejecting a real upstream pattern and nothing would say so.
  writeFileSync(
    join(validDir, "textarea.tsx"),
    `import type { ComponentProps } from 'react';

export function Textarea(props: ComponentProps<'textarea'>) {
  return <><textarea {...props} />
    <div className="transition-all duration-100 ease-in-out" />{/* upstream's own motion vocabulary (base-nova) */}
    <div className="rounded-card shadow-md bg-muted/50 opacity-50" />{/* a role corner (BRD-12); shadow, raw alpha and raw opacity are upstream's (base-nova; COL-20's ladder half) */}
    <div className="h-[18.4px] rounded-mark p-[3px]" />{/* upstream's own arbitrary values (base-nova) — but NOT an arbitrary FONT SIZE, which TYP-18 rejects: it bypasses the --text-* namespace and so receives neither half of the ramp */}
    <div className="rounded-[inherit] rounded-s-item rounded-e-control rounded-t-overlay rounded-tile rounded-none rounded-full" />{/* structural corners and directional role corners (BRD-12) */}
    <div data-icons="corner-down-left arrow-up" className="rounded-capsule corner-scope" />{/* icon names, and the one corner class that exists */}
    <div className="bg-black/10 supports-backdrop-filter:backdrop-blur-xs" />{/* upstream's modal scrim (base-nova) */}
    <div className="[&_.recharts-cartesian-grid_line[stroke='#ccc']]:stroke-border/50 [&_.recharts-dot[stroke='#fff']]:stroke-transparent" />{/* a hex in an ATTRIBUTE-SELECTOR VALUE targets recharts' own default so a token can replace it — COL-20 enforced, not broken (Batch 6) */}
    <div className="text-4xl font-semibold" />{/* an upstream size step and a heavy weight are still upstream's (base-nova). text-4xl now carries the ramp's own leading and -0.05em tracking, which is exactly why a LOCAL tracking utility beside it is rejected (TYP-15) */}
    <div className="tracking-widest" />{/* the ONE sanctioned tracking: the keyboard-shortcut hint idiom, a role the ramp does not cover */}
    <div className="z-50 cursor-default" />{/* upstream's z band and its menu-item cursor (base-nova) */}
    <div className="bg-card state-layer" />{/* the one hover/press mechanism (COL-24, INT-4) */}
    <div className="outline-2 outline-offset-1 outline-ring" />{/* the KEPT forced-colours affordance: an outline, never a ring */}
    <div className="sr-only focus:not-sr-only focus:border focus:border-border aria-invalid:border-destructive border-t-2" />{/* a width, the resting border colour and an unconditional invalid border are not a focus border change (FOC-14) */}
    <div className="translate-x-1 motion-reduce:transform-none" />{/* suppresses the END STATE, which base.css does not */}
    <div className={["flex items-center", "gap-2 rounded-item"].join(" ")} />{/* the canonical multi-fragment join — cannot express the class-glue bug */}
    <div title={"a sentence split across two source lines " + "is prose, not a class seam"} />{/* no class context on either side */}
    <p>{"a multi-line literal mentioning max-h-40\\n\\nkeeps its blank lines: it is prose, not a class string"}</p>
    <div className="size-8 rounded-full ring-2 ring-background" />{/* avatar's stacking gap in a group — a separator in the page colour, not a surface outline (BRD-1) */}
    <div className="rounded-card border border-border bg-card" />{/* the BRD-1 surface edge */}
    <Swatches tokens={["border", "input", "ring"]} title="Add a ring" />{/* \`ring\` as a token NAME and as a word, not a class string (BRD-1) */}
    <p aria-label="Draw a ring around the user-selected item" title='keep the ring on the drop-zone edge'>x</p>{/* prose beside a hyphenated word, in a non-class attribute, is not a bare ring (BRD-1) */}
    <p className={cn("text-sm", variant === "ring" && "font-medium")}>{"a ring-shaped hint"}</p>{/* a compared VALUE inside cn and JSX prose are not classes */}
    <div className="rounded-item ring-sidebar-ring ring-0" />{/* upstream's vestigial focus-ring COLOUR with no width, and a zeroed ring: neither draws an outline */}
    <p className={cn(k.includes("ring") && "font-medium")} />{/* a call's own argument inside cn is a value, not a class (BRD-1) */}
    <p className={cn(s["ring"], open ? "text-sm" : "text-xs")} />{/* an element-access key inside cn is a value, not a class */}
    <p className={cn(t("ring"))} />{/* a translation key inside cn is a value, not a class */}
    <p className={cva("inline-flex", { variants: { tone: { ring: "border", plain: "" } }, compoundVariants: [{ tone: "ring", class: "font-medium" }], defaultVariants: { tone: "ring" } })()} />{/* a cva variant NAME, a compound matcher value and a defaultVariants value name options, not classes */}
    <p>{"Heads up! Saved."}</p>{/* prose ending in an exclamation mark is not a Tailwind \`!\` modifier */}
    <Close aria-label="Close toast" render={<Button size="icon-sm" />} />{/* the host names it with aria-label */}
    <Close render={<Button size="icon-sm" />}><XIcon /><span className="sr-only">Close</span></Close>{/* the host names it with an sr-only label */}
  </>;
}

// The 'render' DEFAULT spelling: the Button never sees the name, the host forwards the binding on.
export function ToastClose({ render = <Button size="icon-sm" /> }: { render?: unknown }) {
  return <Close aria-label="Close toast" render={render} />;
}
`,
  );
  const valid = run(validDir);
  if (valid.status !== 0) {
    fail("design-lint structural positive specimen failed", valid.output);
  }

  // ── the email kit's generated colour module (MK, 2026-10-05) ────────────────────────────────
  // `email-tokens.ts` is the ONE registry file allowed hex and `!important`: email clients need
  // sRGB hex, and its dark-mode CSS string must beat inline light colours. The carve-out is by exact
  // path, so its sibling in the same block — written the same way — must still fail both rules.
  const emailDir = join(
    scratch,
    "email",
    "packages/ui/registry/blocks/email-kit",
  );
  mkdirSync(emailDir, { recursive: true });
  const emailSpecimen = `export const emailColors = { light: { text: "#0a0a0a" } };
export const emailCss = "@media (prefers-color-scheme:dark){.vs-text{color:#fafafa !important}}";
`;
  writeFileSync(join(emailDir, "email-tokens.ts"), emailSpecimen);
  writeFileSync(join(emailDir, "email-layout.tsx"), emailSpecimen);
  const email = run(emailDir);
  if (
    email.status === 0 ||
    email.output.includes("email-tokens.ts") ||
    !email.output.includes("email-layout.tsx:1 [hex-color]") ||
    !email.output.includes("email-layout.tsx:2 [important]")
  ) {
    fail(
      "design-lint's email-tokens carve-out is not exactly one file: the generated module must pass and its sibling must fail hex-color and important",
      email.output,
    );
  }

  // COL-25 / MOT-14 (operator, 2026-11-13) — status and motion in agent UI. Each of the three
  // rules must fail on its own specimens, in a file named like an agent component, and pass on
  // the sanctioned spellings beside them.
  const agentDir = join(scratch, "agent-status", "packages/ui/registry/ui");
  mkdirSync(agentDir, { recursive: true });
  writeFileSync(
    join(agentDir, "task-list.tsx"),
    `import { Check, CircleCheck as Done, BookmarkCheck, ListChecksIcon } from 'lucide-react';
import { cn } from '@vegastack/design';

const INK = { done: 'text-success-text', pending: 'text-muted-foreground' };
const NOTE = { remembered: { Icon: BookmarkCheck, className: 'text-emerald-600' } };

export function Bad({ tone }: { tone: 'done' | 'pending' }) {
  const cls = cn('size-4', INK[tone]);
  return <>
    <Check className="text-success" />
    <Done className={cn('size-4', 'text-green-600')} />
    <ListChecksIcon className={INK[tone]} />
    <Check className={cls} />
    <div className="bg-success/10" />
    <div className="rounded-md bg-warning p-2" />
    <div className="hover:bg-destructive" />
    <div className="transition-opacity duration-150" />
    <div className="transition-all ease-[cubic-bezier(0.2,0,0,1)]" />
    <div className="transition-colors ease-in-out" />
    <div className="data-[state=error]:bg-warning/10 [&>span]:bg-destructive/10" />
    <div className="data-[state=open]:duration-150" />
  </>;
}

// Shadowing: the nearer \`cls\` decides. Bad's is green; Good's, declared later, is primary.
export function ShadowBad() {
  const cls = 'text-success-text';
  return <Check className={cls} />;
}
export function ShadowGood() {
  const cls = 'text-primary';
  return <Check className={cls} />;
}

// A multi-class string and a variant still read as green.
export function Multi() {
  return <Check className="size-4 hover:text-success-text" />;
}

// A parameter shadows the module's green const: not knowable, not flagged.
const tint = 'text-success-text';
export function Param({ tint }: { tint: string }) {
  return <Check className={tint} />;
}

// Not violations: a comparison operand is not a class, and a map read by a known key is that entry.
const TONE = { done: 'text-primary', ok: 'text-success-text' };
export function Fine({ status }: { status: string }) {
  return <>
    <Check className={status === 'success' ? 'text-primary' : 'text-muted-foreground'} />
    <Check className={TONE.done} />
  </>;
}
`,
  );
  const agentBad = run(agentDir);
  const count = (id) =>
    agentBad.output.split("\n").filter((line) => line.includes(`[${id}]`))
      .length;
  const agentCounts = {
    "no-success-check": count("no-success-check"),
    "no-status-fill": count("no-status-fill"),
    "chat-motion-tokens": count("chat-motion-tokens"),
  };
  if (
    agentBad.status === 0 ||
    agentCounts["no-success-check"] !== 7 ||
    agentCounts["no-status-fill"] !== 5 ||
    agentCounts["chat-motion-tokens"] !== 4
  ) {
    console.error(
      `  observed ${JSON.stringify(agentCounts)} of {"no-success-check":7,"no-status-fill":5,"chat-motion-tokens":4}`,
    );
    fail(
      "design-lint accepted a green check, a status fill or hand-set motion in agent UI (COL-25 / MOT-14)",
      agentBad.output,
    );
  }
  writeFileSync(
    join(agentDir, "task-list.tsx"),
    `import { Check, CircleCheck } from 'lucide-react';
import { cn } from '@vegastack/design';

export function Good({ done }: { done: boolean }) {
  return <>
    <Check className="text-check" />
    <CircleCheck className={cn('size-4', done && 'text-check')} />
    <div className="bg-chat-card border border-chat-hairline rounded-card" />
    <span className="text-warning-text">needs you</span>
    <div className="transition-[height,opacity] duration-state ease-enter data-ending-style:duration-state-exit data-ending-style:ease-exit" />
  </>;
}
`,
  );
  // A green check is wrong anywhere in the registry, but a fill and hand-set motion only in agent
  // UI: the same file under a non-agent name passes those two.
  writeFileSync(
    join(agentDir, "badge-row.tsx"),
    `export function Row() {
  return <div className="bg-success/10 transition-colors duration-150 ease-in-out" />;
}
`,
  );
  const agentGood = run(agentDir);
  if (agentGood.status !== 0) {
    fail(
      "design-lint rejected the sanctioned agent UI spellings (a primary check, the chat card surface, a warning glyph ink, the chat motion set), or read a non-agent file as agent UI",
      agentGood.output,
    );
  }

  // COL-25 through a custom property (L25, Regent coordinator 2026-12-15): a part that colours the
  // icons it is given through `--…-icon` must not assign it a success or green colour, because a
  // consumer's check lands in that slot. The old Alert path must fail; the check ink must pass.
  const iconPropDir = groupDir("icon-prop");
  mkdirSync(iconPropDir, { recursive: true });
  writeFileSync(
    join(iconPropDir, "notice.tsx"),
    `export function Notice() {
  return <div className="*:[svg]:text-(--notice-icon) [--notice-icon:var(--success-text)] dark:[--status-icon:var(--success)]" />;
}
`,
  );
  const iconPropBad = run(iconPropDir);
  const iconPropCount = iconPropBad.output
    .split("\n")
    .filter((line) => line.includes("[no-success-check]")).length;
  if (iconPropBad.status === 0 || iconPropCount !== 2) {
    console.error(`  observed ${iconPropCount} of 2 [no-success-check]`);
    fail(
      "design-lint accepted a success colour assigned to an icon custom property (COL-25)",
      iconPropBad.output,
    );
  }
  writeFileSync(
    join(iconPropDir, "notice.tsx"),
    `export function Notice() {
  return <div className="*:[svg]:text-(--notice-icon) [--notice-icon:var(--check)] [--notice-tint:var(--success)] text-(--notice-ink) [--notice-ink:var(--success-text)]" />;
}
`,
  );
  const iconPropGood = run(iconPropDir);
  if (iconPropGood.status !== 0) {
    fail(
      "design-lint rejected the check ink on an icon custom property, or read a success tint or ink property that feeds no icon as one (COL-25)",
      iconPropGood.output,
    );
  }

  // Polish guards (Phase A step 3): warned, not failed, until Phase B sets DESIGN_LINT_POLISH=fail.
  // Each guard is observed reporting its specimen, the canonical homes and the motion tokens pass,
  // and the switch turns every warning into a violation.
  const polishDir = groupDir("polish");
  mkdirSync(polishDir, { recursive: true });
  writeFileSync(
    join(polishDir, "polish-forks.tsx"),
    `export function Forks() {
  return (
    <div className="transition-all duration-150 ease-out">
      <span className="ease-[cubic-bezier(0.2,0,0,1)]" style={{ transitionTimingFunction: "cubic-bezier(0.2, 0, 0, 1)" }} />
      <AvatarGroup />
      <AlertDialog />
      <Dialog>
        <PeoplePicker />
        <PermissionMenu />
      </Dialog>
    </div>
  );
}
`,
  );
  writeFileSync(
    join(polishDir, "avatar.tsx"),
    `export function Avatars() {
  return <AvatarGroup className="transition-[opacity] duration-quick ease-standard delay-0 duration-0" />;
}
`,
  );
  writeFileSync(
    join(polishDir, "alert-dialog.tsx"),
    `export function Confirm() {
  return <AlertDialog className="duration-state-exit ease-exit" />;
}
`,
  );
  const polishLines = [
    ["polish-raw-motion", '"transition-all"'],
    ["polish-raw-motion", '"duration-150"'],
    ["polish-raw-motion", '"ease-out"'],
    ["polish-raw-motion", '"ease-[cubic-bezier(0.2,0,0,1)]"'],
    ["polish-raw-motion", "a literal cubic-bezier("],
    ["polish-avatar-group", "polish-forks.tsx"],
    ["polish-confirm-fork", "polish-forks.tsx"],
    ["polish-share-fork", "polish-forks.tsx"],
  ];
  const polishWarn = run(polishDir);
  const polishFound = polishWarn.output
    .split("\n")
    .filter((l) => l.includes("[polish-"));
  const polishMissing = polishLines.filter(
    ([id, needle]) =>
      !polishFound.some((l) => l.includes(`[${id}]`) && l.includes(needle)),
  );
  if (
    polishWarn.status !== 0 ||
    polishMissing.length > 0 ||
    polishFound.length !== polishLines.length ||
    polishFound.some(
      (l) => !l.startsWith("⚠ ") || !l.includes("polish-forks.tsx"),
    )
  ) {
    fail(
      `design-lint polish guards: expected exactly ${polishLines.length} warnings on polish-forks.tsx, exit 0, and none on the canonical homes or the motion tokens (missing: ${polishMissing.map(([id, n]) => `${id} ${n}`).join("; ") || "none"})`,
      polishWarn.output,
    );
  }
  const polishFail = spawnSync(
    process.execPath,
    ["tooling/design-lint.mjs", polishDir],
    {
      cwd: ROOT,
      encoding: "utf8",
      env: { ...process.env, DESIGN_LINT_POLISH: "fail" },
    },
  );
  if (
    polishFail.status !== 1 ||
    !polishFail.stderr.includes(`${polishLines.length} violation(s)`)
  ) {
    fail(
      "design-lint polish guards: DESIGN_LINT_POLISH=fail must turn every polish warning into a violation",
      `${polishFail.stdout}\n${polishFail.stderr}`,
    );
  }

  // BRD-14 (amended 2026-12-15): a borderless resting surface declares `data-surface`, and nesting
  // shifts one step (`nested` on `bg-raised`) and stops two deep. A bordered card, a tile or mark
  // in the card tone, a sticky cover with no surface corner, a tone overlaid by a later fill and a
  // surface inside a structural panel all pass.
  const surfaceDir = groupDir("surface-levels");
  mkdirSync(surfaceDir, { recursive: true });
  writeFileSync(
    join(surfaceDir, "surface-levels.tsx"),
    `export function Surfaces() {
  return (
    <div>
      <div className="rounded-card bg-card p-3" />
      <div data-surface="" className="rounded-card bg-card p-3">
        <div data-surface="" className="rounded-block bg-card p-3" />
        <div data-surface="nested" className="rounded-block bg-card p-3" />
        <div data-surface="nested" className="rounded-block bg-raised p-3">
          <div data-surface="" className="rounded-block bg-card p-3" />
        </div>
      </div>
      <div className="rounded-card border border-border bg-card p-3" />
      <span className="rounded-tile bg-card" />
      <div className="sticky top-0 bg-card" />
      <div className={cn("rounded-card bg-card", "bg-state-tile")} />
      <aside data-surface="docked" className="bg-card">
        <div data-surface="" className="rounded-card bg-card p-3" />
      </aside>
    </div>
  );
}
`,
  );
  const surfaceRun = run(surfaceDir);
  const surfaceFound = surfaceRun.output
    .split("\n")
    .filter((l) => /\[surface-(?:edge|depth)\]/.test(l));
  const surfaceExpected = [
    ["surface-edge", "surface-levels.tsx:4 "],
    ["surface-depth", "surface-levels.tsx:6 "],
    ["surface-depth", "surface-levels.tsx:7 "],
    ["surface-depth", "surface-levels.tsx:9 "],
  ];
  const surfaceMissing = surfaceExpected.filter(
    ([id, at]) =>
      !surfaceFound.some((l) => l.includes(`[${id}]`) && l.includes(at)),
  );
  if (
    surfaceRun.status !== 1 ||
    surfaceMissing.length > 0 ||
    surfaceFound.length !== surfaceExpected.length
  ) {
    fail(
      `design-lint surface levels: expected exactly ${surfaceExpected.length} findings (missing: ${surfaceMissing.map(([id, at]) => `${id} ${at}`).join("; ") || "none"})`,
      surfaceRun.output,
    );
  }

  console.log(
    `✓ design-lint structural specimens: ${requiredIds.length} structural + ${vocabularyIds.length} ` +
      `token-vocabulary rules fail closed, all 5 focus-ring-glow forms and all 5 loader-circle ` +
      `spellings are rejected while \`LoaderIcon\` and the animated-icon catalogue pass, a class seam ` +
      `with no separating space is rejected, all 4 Tailwind \`!\` modifier forms and a changed ` +
      `exempt count are rejected, all ${surfaceRingLinesExpected.length} surface-ring spellings are rejected, an icon-only Button ` +
      `with an anonymous host is rejected while one carrying its own sr-only label is accepted; ` +
      `the reviewed Textarea adapter passes, and with it 27 deliberate non-violations ` +
      `covering upstream's motion, radius, shadow, alpha, arbitrary value, type, z-index and ` +
      `hover vocabulary, avatar's ring-2 gap, a border surface, prose that mentions a ring, a "ring" VALUE inside a ` +
      `class builder (a call argument, an element-access key, a cva matcher or default), prose ending in "!", plus all ` +
      `three spellings of naming an icon Button through its host; the email kit's generated ` +
      `colour module alone may carry hex and \`!important\`; and in agent UI a green check (7 spellings, ` +
      `shadowing resolved lexically), a status fill (5, variants included) and hand-set motion (4) are ` +
      `rejected while the primary check, a comparison operand, a keyed map entry, the chat card surface ` +
      `and the chat motion set pass (COL-25, MOT-14); the polish guards warn on raw motion (5 forms), ` +
      `AvatarGroup, a hand-made confirm and a share fork outside their canonical homes, and fail under ` +
      `DESIGN_LINT_POLISH=fail; a borderless resting surface without \`data-surface\` and three ` +
      `nesting faults (same level, a nested surface in its parent's tone, a third level) are rejected ` +
      `while five look-alikes pass (BRD-14)`,
  );
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
