import "./geometry.css"; // compiled Tailwind + @vegastack token theme (Vite via @tailwindcss/vite)
import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import {
  afterEach,
  beforeAll,
  beforeEach,
  expect,
  onTestFinished,
  test,
  vi,
} from "vitest";
import * as Preview from "@/components/preview";
import { Avatar, AvatarFallback } from "../registry/ui/avatar";
import { Badge, badgeVariants } from "../registry/ui/badge";
import { Button, buttonVariants } from "../registry/ui/button";
import { Checkbox } from "../registry/ui/checkbox";
import { Chip } from "../registry/ui/chip";
import { EditableCell } from "../registry/ui/editable-cell";
import { Kbd } from "../registry/ui/kbd";
import { KpiCard, KpiGrid } from "../registry/ui/kpi-card";
import { navigationMenuTriggerStyle } from "../registry/ui/navigation-menu";
import { stepperNodeVariants } from "../registry/ui/stepper";
import { Switch } from "../registry/ui/switch";
import { Tag, TagGroup } from "../registry/ui/tag-group";
import { Tabs, TabsList, TabsTrigger } from "../registry/ui/tabs";
import { Toggle, toggleVariants } from "../registry/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "../registry/ui/toggle-group";
import { DirectionProvider } from "../registry/ui/direction";
import { ToolCallChip } from "../registry/ui/tool-call-chip";
import { BreadcrumbTrail } from "../registry/ui/breadcrumb-cascade";
import { PageHeader } from "../registry/ui/page-header";
import { DataGrid, type DataGridColumn } from "../registry/ui/data-grid";
import { DataList, type DataListColumn } from "../registry/ui/data-list";
import { DataListPager } from "../registry/ui/data-list-pager";
import { ButtonGroup } from "../registry/ui/button-group";
import { Input } from "../registry/ui/input";
import { DatePicker } from "../registry/ui/date-picker";
import { preloadTextEdit } from "../registry/ui/text-edit";
import { SearchableSelect } from "../registry/ui/searchable-select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../registry/ui/dropdown-menu";
import {
  Command,
  CommandDialog,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../registry/ui/command";
import {
  MultiStepForm,
  MultiStepFormActions,
  MultiStepFormStep,
} from "../registry/ui/multi-step-form";
import { InputGroup, InputGroupInput } from "../registry/ui/input-group";
import {
  GlobalBar,
  GlobalBarCenter,
  GlobalBarLeading,
  GlobalBarTrailing,
} from "../registry/ui/global-bar";
import {
  CommandSearch,
  CommandSearchInput,
  CommandSearchResults,
} from "../registry/ui/command-search";
import { Board } from "../registry/ui/board";
import { GlobalBarSearch } from "../registry/ui/global-bar-client";
import { SortableList } from "../registry/ui/sortable-list";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../registry/ui/select";
import {
  Sheet,
  SheetAction,
  SheetBody,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "../registry/ui/sheet";
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "../registry/ui/alert";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../registry/ui/dialog";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "../registry/ui/alert-dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "../registry/ui/drawer";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "../registry/ui/popover";
import { Field, FieldLabel } from "../registry/ui/field";
import contracts from "../component-contracts.json";
import {
  dynamicMountCount,
  pendingDynamicImports,
  resetDynamicTracking,
} from "./next-dynamic-stub";

/**
 * The behaviour contracts, over the preview fixtures, with compiled token CSS.
 *
 * WHAT THIS IS
 *   The three assertions that `apps/docs/vrt/contracts.spec.ts` ran against the static docs
 *   export under `@playwright/test`, moved verbatim in substance onto the fixtures themselves:
 *
 *     1. 320px reflow      the document does not scroll horizontally at the narrowest
 *                          supported viewport (WCAG 2.2 §1.4.10).
 *     2. RTL containment   the same, with `dir="rtl"` on the document element.
 *     3. 24px target floor the effective pointer target of every interactive control is at
 *                          least 24×24 (WCAG 2.2 §2.5.8) AND nothing else owns the interior of
 *                          that centred square.
 *
 *   Nothing here needs Next, a docs build, a served route, or a second test runner. The fixture
 *   IS the component's public composition, so mounting it directly asserts the same geometry the
 *   route asserted, minus the docs chrome — which was never the component's contract.
 *
 * WHAT WAS DELIBERATELY DROPPED, AND WHY
 *   - The dark and forced-colors lanes. Neither ever produced a finding. Dark surfaces stay
 *     covered by `contrast.browser.test.tsx`, which runs axe over real compiled colors in both
 *     themes.
 *   - The forced-colors focus check. Measured 2026-07-25 to be UNABLE TO FAIL: it ran under
 *     `forcedColors: "active"`, where Chromium paints its own ≥2px ring, so deleting the design
 *     system's `:focus-visible` rule left all 864 checks green — and its fallback branch was
 *     unconditionally true too, because forced-colors repaints borders on focus. See
 *     `docs/ledger/bugs.md`, 2026-07-25. It is REPLACED, not carried, by assertion (4) below,
 *     which measures the design system's OWN ring in normal colours and rejects the user agent's
 *     (`outline-style: auto`) explicitly — the exact substitution the old check could not see.
 *
 *     PROVED NON-VACUOUS, 2026-09-09. Deleting the one rule
 *     `:focus-visible { @apply outline-2 outline-offset-1 outline-ring }` from
 *     `packages/design-tokens/src/base.css` and rebuilding the token package turns 262 of this
 *     file's fixtures RED, each naming `outline-style: auto`; restoring it returns a clean sweep.
 *     The check it replaces stayed 864/864 green under the same deletion. Re-run that experiment
 *     before trusting any future edit to `focusIndicatorProblem`.
 *
 * ─────────────────────────────────────────────────────────────────────────────────────────────
 * SEMANTIC DIFFERENCES FROM THE OLD LANE — read before comparing coverage claims
 *
 *   1. ALL FIXTURES, NOT FIRST-PER-ROUTE. `contracts.spec.ts` measured
 *      `page.locator("[data-vrt-preview]").first()` — the FIRST demo on each of 111 component
 *      routes, plus a hand-maintained `EXTRA_TARGET_FIXTURES` list. This file mounts every
 *      export of the preview barrel: ~4.6× the compositions. The direct consequence is the
 *      `EXCLUDED` map below — fixtures that fail under assertions carried over verbatim, which
 *      the route lane structurally could not see.
 *
 *   2. FIXTURE-LOCAL CONTROLS, NOT BODY-WIDE. The route lane queried the whole docs page and
 *      relied on the docs chrome being excluded by hand; here the query root is the render's
 *      `baseElement`, so it covers the fixture plus anything it portals (Dialog, Popover,
 *      Toaster) and nothing else. Docs navigation, sidebar and TOC controls are simply not
 *      present — they were never the component's contract, and they are asserted by nothing
 *      here.
 *
 *   3. CSS MOTION SUPPRESSION, NOT `reducedMotion` EMULATION. The route lane called
 *      `emulateMedia({ reducedMotion: "reduce" })`, which makes `prefers-reduced-motion` MATCH,
 *      so the token stylesheet's own reduced-motion block applies. This lane instead forces the
 *      same end state from `geometry.css` (see the block at the end of that file), because the
 *      vitest Playwright provider's `contextOptions` are run-wide and setting the media
 *      emulation turns `contrast.browser.test.tsx` red. The end state is the same — animations
 *      and transitions collapse to 0.01ms — but `matchMedia("(prefers-reduced-motion: reduce)")`
 *      reports FALSE here, so any component that branches in JS on that query takes its
 *      full-motion path. No current component does; if one is added, this lane measures its
 *      animated branch at rest, not its reduced-motion branch.
 *
 *   4. FONTS. Fonts come from this test page, not `next/font`, so glyph metrics are not
 *      pixel-identical to the docs route. Both surviving assertions tolerate that by
 *      construction — they are a `<= +1px` bound and a `>= 24px` floor, never an equality.
 */

// ── exclusions ──────────────────────────────────────────────────────────────────────────────────

type Assertion = "reflow" | "rtl" | "target" | "focus";

/**
 * Fixtures excluded from ONE assertion each, with the reason and the measurement behind it.
 *
 * Exclusions are PER ASSERTION on purpose. A single flat exclusion list (the first version of
 * this file) dropped a fixture from all three contracts at once, so a component that only misses
 * the 24px floor silently stopped being checked for 320px reflow and RTL containment as well.
 *
 * Two guards keep the map honest, and both live in the sweep rather than in a separate meta test
 * so they cannot be satisfied by a fixture that never ran:
 *
 *   1. STALE NAME — an entry naming a fixture that is not in the preview barrel fails
 *      "the exclusion map has no stale entries" below.
 *   2. STALE EXEMPTION — an excluded assertion is still EXECUTED, in expect-failure mode. If it
 *      now passes, the fixture's test FAILS with "the exclusion is stale". So an exclusion
 *      cannot outlive the defect it records: fixing the component forces deleting the entry.
 *
 * Every measurement below was re-taken on 2026-09-09, by deleting the entry and reading what the
 * lane actually reports — the only honest way to read one, and the reason the numbers here are not
 * the ones recorded on 2026-09-08: those predate M2's fix to `test/geometry.css`, which had been
 * compiling every custom `@utility` to an empty rule. Guard 2 earned its keep on the first run: `comboboxMultiple` (recorded as a 16×16 chip remove — it measures
 * 24.00×24.00 now that the Chip primitive owns that control) and `chartDemoDonut` (recorded as a
 * donut `<g role="button">` the rectangular probe could not express — no such control matches
 * `INTERACTIVE_SELECTOR` at all; the only interactive node is the 270×256 `<svg>`, which passes)
 * were both exempting assertions that PASS. A flat list would have carried both indefinitely.
 */
const EXCLUDED: Record<string, Partial<Record<Assertion, string>>> = {
  // The focus-indicator group that used to head this map is GONE, not forgotten: #100 landed the
  // text-entry border tint and all ten entries were deleted with it (`docs/ledger/bugs.md`,
  // 2026-09-09). Its comment outlived the entries by one PR and is deleted here too — a comment
  // describing ten exclusions that do not exist reads as known-broken coverage that nobody owns.
  // ── 24px obstruction ──────────────────────────────────────────────────────────────────────
  // The control is big enough, but something else owns the interior of the centred 24px square:
  // `elementFromPoint` resolves the probe points to another element. Miss counts are out of the
  // five points probed (four edges of the centred square, plus its centre).
  //
  // ONE entry left, and it is ACCEPTED rather than outstanding — MK, 2026-09-09. The `timeline`
  // entry that stood beside it was closed the same day by `group-last/timeline-item:pb-1`.
  //
  // This is the one shape of "obstruction" the probe reports that is not a defect, so read the
  // reasoning before adding a second one like it: two targets genuinely cannot both own the same
  // pixel, and WCAG 2.2 §2.5.8 does not ask them to. Its key-terms note is explicit — "if two or
  // more targets are overlapping, the overlapping area should not be included in the measurement
  // of the target size" — so the SC measures each target's MINIMUM BOUNDING BOX with the shared
  // area removed; it never requires an unobstructed centred square. This probe does require one,
  // deliberately, because that stricter shape is what catches a control buried under an overlay
  // (`attachmentImageThumbnail`, 2026-09-09, was genuinely unclickable). The right answer to the
  // gap between the two is a named exclusion here, never a looser probe.
  // `resizableNested` used to live here: an ACCEPTED overlap where the nested horizontal handle's
  // own 24px hit area crossed the outer vertical one at a T-junction (MK 2026-09-09,
  // `docs/ledger/bugs.md`, which keeps the reasoning). Batch 5 of the shadcn reset rebuilt that
  // fixture from upstream's own nested example, where the inner group sits INSIDE a panel and the
  // two handles no longer cross — so the assertion passes and guard 2 above demanded the entry be
  // deleted rather than carried as a defect nobody owns. If two handles ever cross again, this map
  // is where that measurement goes back.
  //
  // Two entries came back on 2026-09-18, Batch 6 of the shadcn reset, and they are the SAME
  // ACCEPTED OVERLAP the paragraph above describes — two adjacent targets that both meet the SC
  // and therefore cannot both own the pixel between them.
  //
  // Measured, in this lane: upstream's `AttachmentActions` sets no gap in the horizontal
  // orientation, so two `AttachmentAction`s sit flush. In `attachmentStates` the error row's pair
  // lays out at L=332 R=356 and L=356 R=380, both exactly 24.00×24.00; probing "Retry upload" at
  // its own right edge (355.5, half a pixel inside) resolves to "Remove financial-model.xlsx".
  // `attachmentTrigger` is the identical shape with "Copy link" beside "Remove".
  //
  // That is not an SC 2.5.8 failure: both targets ARE 24×24, which satisfies the size requirement
  // outright, and the SC's key-terms note removes the shared area from the measurement rather than
  // demanding an unobstructed square. The spacing clause applies only to targets UNDER 24px. This
  // probe asks for the stricter shape on purpose (it is what catches a control buried under an
  // overlay), so the gap between the two is recorded here rather than dissolved by loosening it.
  // The SIZE half of the contract still runs — only the obstruction sweep is exempted — and
  // `attachment.test.tsx` measures both actions at 24×24 directly.
  //
  // Making these pass would mean putting a gap on `AttachmentActions`, which is a patch hunk with
  // no decision ID behind it, or removing the second action from upstream's own documented
  // examples. Both are worse than the entry.
  attachmentStates: {
    target:
      "two flush 24×24 AttachmentActions (Retry at L=332 R=356, Remove at L=356 R=380): the " +
      "right-edge probe at 355.5 resolves to the neighbour. Accepted overlap — both targets meet " +
      "SC 2.5.8 on size, and the SC excludes shared area from the measurement.",
  },
  attachmentTrigger: {
    target:
      "the same flush pair (Copy link beside Remove, 24×24 each, no gap in AttachmentActions' " +
      "horizontal orientation). Accepted overlap, identical reasoning to attachmentStates.",
  },
};

/**
 * The one fixture that is not swept AT ALL, because it cannot be measured deterministically.
 *
 * This is a different category from `EXCLUDED`: there is no assertion to run in expect-failure
 * mode, because the fixture's geometry is not stable enough to assert either way. Kept as a
 * separate map so it can never be confused with a recorded defect, and guarded against staleness
 * by the same name check.
 */
const UNSWEPT: Record<string, string> =
  contracts.affectedTestPolicy.geometryUnswept;

/**
 * Fixtures that mount a `next/dynamic` component, and the DOM that proves the REAL component —
 * not the loading fallback — is what got measured. See `waitForDynamicDom`.
 *
 * Not optional: a fixture that mounts a dynamic component with no entry here fails. The stub
 * counts its own mounts, so this map cannot silently fall behind the fixtures.
 */
const DYNAMIC_DOM: Record<string, string> = {
  // TextEdit is `next/dynamic`-wrapped to keep Tiptap out of the docs barrel's initial module
  // graph, and itself renders a light read view (`.tiptap` classes, `contenteditable`) until its
  // editor loads. `.ProseMirror` is the class ProseMirror puts on its own contenteditable host, so
  // it appears only once the editor view is actually created — which is the thing whose geometry
  // these contracts measure. The editor is preloaded (below), so it swaps in on mount.
  textEdit: ".ProseMirror[contenteditable]",
  // `readOnly` and `disabled` never load the editor: their read view is the final DOM.
  textEditStates:
    '.ProseMirror[contenteditable], [data-slot="text-edit-read"][contenteditable="false"]',
  textEditInvalid: ".ProseMirror[contenteditable]",
  textEditBoxed: ".ProseMirror[contenteditable]",
  textEditBoxedInvalid: ".ProseMirror[contenteditable]",
  textEditSubmit: ".ProseMirror[contenteditable]",
  textEditMarkdown: ".ProseMirror[contenteditable]",
  textEditHeights: ".ProseMirror[contenteditable]",
  textEditInsideField: ".ProseMirror[contenteditable]",
  markdownParity: ".ProseMirror[contenteditable]",
  markdownSlashMenu: ".ProseMirror[contenteditable]",
  markdownSlashCommandsLimited: ".ProseMirror[contenteditable]",
  markdownBubbleMenu: ".ProseMirror[contenteditable]",
  markdownAutosave: ".ProseMirror[contenteditable]",
  markdownInPlace: ".ProseMirror[contenteditable]",
  textEditPlaceholders: ".ProseMirror[contenteditable]",
  // The count pills are ProseMirror widget decorations: they exist only once the editor view has
  // resolved the annotations, which is the DOM these contracts measure.
  textEditAnnotationCounts:
    '.ProseMirror[contenteditable] [data-slot="text-edit-annotation-count"]',
  // The section mark is a widget decoration: it exists only once the editor view has resolved
  // `sectionMarks`, which is the gutter geometry these contracts measure.
  textEditTasks:
    '.ProseMirror[contenteditable] [data-slot="text-edit-section-mark"]',
  markdownTables: ".ProseMirror[contenteditable]",
  htmlTables: ".ProseMirror[contenteditable]",
  textEditMentions: ".ProseMirror[contenteditable]",
  textEditCollaboration: ".ProseMirror[contenteditable]",
  textEditVersionDiff: ".ProseMirror[contenteditable]",
  textEditUploads: ".ProseMirror[contenteditable]",
  textEditImages: ".ProseMirror[contenteditable]",
  textEditCallouts: ".ProseMirror[contenteditable]",
  textEditBlocks: ".ProseMirror[contenteditable]",
  textEditEmbeds: ".ProseMirror[contenteditable]",
  textEditComposer: "[data-slot=text-edit]",
  textEditOutline: ".ProseMirror[contenteditable]",
  textEditEditorTools: ".ProseMirror[contenteditable]",
  textEditRoomyMenus: ".ProseMirror[contenteditable]",
  textEditBookmarks: ".ProseMirror[contenteditable]",
  textEditMemoryMode: ".ProseMirror[contenteditable]",
  // The empty sections' hints are widget decorations: they exist once the editor has resolved
  // `sectionHints`.
  textEditSections:
    '.ProseMirror[contenteditable] [data-slot="text-edit-section-hint"]',
  textEditErgonomics: ".ProseMirror[contenteditable]",
  textEditAnnotations: ".ProseMirror[contenteditable]",
  markdownBlockHandles: ".ProseMirror[contenteditable]",
  // TemplateEditor is `next/dynamic`-wrapped for the same reason (Tiptap), and renders no read view.
  templateEditor: ".ProseMirror[contenteditable]",
  templateEditorFormula: ".ProseMirror[contenteditable]",
  templateEditorEmpty: ".ProseMirror[contenteditable]",
  templateEditorInvalidTokens: ".ProseMirror[contenteditable]",
  templateEditorStates: ".ProseMirror[contenteditable]",
};

// Every TextEdit fixture measures the editor, not its read view: load it before the first mount.
beforeAll(() => preloadTextEdit());

type Fixture = () => React.ReactNode;

const ALL_FIXTURES = Object.entries(Preview).filter(
  (entry): entry is [string, Fixture] => typeof entry[1] === "function",
);

const requestedFixtureNames = (() => {
  const raw = (
    import.meta as ImportMeta & {
      env: Record<string, string | undefined>;
    }
  ).env.VEGASTACK_GEOMETRY_FIXTURES?.trim();
  if (!raw) return null;
  return new Set(
    raw
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean),
  );
})();

const SWEPT_FIXTURES = ALL_FIXTURES.filter(([name]) => !(name in UNSWEPT));
const FIXTURES = SWEPT_FIXTURES.filter(
  ([name]) => requestedFixtureNames === null || requestedFixtureNames.has(name),
).sort(([a], [b]) => a.localeCompare(b));

test("the requested geometry fixture selection is valid", () => {
  if (requestedFixtureNames === null) return;
  const known = new Set(ALL_FIXTURES.map(([name]) => name));
  const swept = new Set(SWEPT_FIXTURES.map(([name]) => name));
  const unknown = [...requestedFixtureNames].filter((name) => !known.has(name));
  const unswept = [...requestedFixtureNames].filter(
    (name) => known.has(name) && !swept.has(name),
  );
  expect(
    unknown,
    "VEGASTACK_GEOMETRY_FIXTURES names fixture exports that do not exist in the preview barrel",
  ).toEqual([]);
  expect(
    unswept,
    "VEGASTACK_GEOMETRY_FIXTURES selected fixtures that are explicitly UNSWEPT",
  ).toEqual([]);
  expect(
    FIXTURES.length,
    "VEGASTACK_GEOMETRY_FIXTURES selected no swept fixtures; targeted geometry must never pass vacuously",
  ).toBeGreaterThan(0);
});

test("the exclusion map has no stale entries", () => {
  const known = new Set(ALL_FIXTURES.map(([name]) => name));
  const missing = [
    ...Object.keys(EXCLUDED),
    ...Object.keys(UNSWEPT),
    ...Object.keys(DYNAMIC_DOM),
  ].filter((name) => !known.has(name));
  expect(
    missing,
    "EXCLUDED / UNSWEPT / DYNAMIC_DOM names a fixture that no longer exists in the preview " +
      "barrel. Delete the entry — a stale exemption silently drops a component from the " +
      "geometry contracts.",
  ).toEqual([]);
});

test("the preview barrel actually resolved", () => {
  // A broken alias or a barrel that failed to load would make `FIXTURES` empty and every
  // assertion below vacuous. Fail loudly instead of reporting a green sweep over nothing.
  expect(
    ALL_FIXTURES.length,
    "the preview barrel resolved to fewer than 100 fixtures — the alias is broken or the barrel " +
      "failed to load, and every geometry assertion in this file is running over nothing",
  ).toBeGreaterThan(100);
});

// ── the 24px effective-target probe (ported verbatim in substance from contracts.spec.ts) ───────

const INTERACTIVE_SELECTOR = [
  "a[href]",
  "button",
  'input:not([type="hidden"])',
  "select",
  "textarea",
  "summary",
  '[role="button"]',
  '[role="checkbox"]',
  '[role="combobox"]',
  '[role="link"]',
  '[role="menuitem"]',
  '[role="option"]',
  '[role="radio"]',
  '[role="slider"]',
  '[role="switch"]',
  '[role="tab"]',
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

/**
 * Prove the effective pointer target, including an invisible `::before`/`::after` expansion.
 * A bounding-box-only assertion cannot see those pseudo-elements and previously produced false
 * failures (or encouraged visually oversized controls). Each point sits just inside the required
 * centred 24px target and must resolve back to the control through `elementFromPoint`.
 *
 * Unchanged from the Playwright original except that it runs directly in the test realm rather
 * than through `locator.evaluate` — the assertions and every constant are the same.
 */
function effectiveTargetProbe(element: Element) {
  // Base UI keeps the semantic range input visually hidden inside the
  // draggable thumb; pointer ownership belongs to that visible thumb. Input
  // groups likewise own the padded field surface around their nested input.
  const pointerOwner =
    (element.matches('input[type="range"]') &&
      element.closest('[data-slot="slider-thumb"]')) ||
    (element.matches('input[role="combobox"]') &&
      element.closest('[data-slot="combobox-input-group"]')) ||
    element;
  const rect = pointerOwner.getBoundingClientRect();
  const centerX = (rect.left + rect.right) / 2;
  const centerY = (rect.top + rect.bottom) / 2;
  // The 24px floor is checked as TWO independent facts, because one probe cannot express both:
  //
  //   1. SIZE — is the control itself at least 24×24? Asserted on the geometry below, where a
  //      sub-pixel shortfall is unambiguous.
  //   2. OBSTRUCTION — does anything else own the interior of the centred 24px square? Asserted
  //      by hit-testing, which is where an overlay or a clipped ::before hit-area shows up.
  //
  // Hit testing alone cannot carry (1). Blink hit-tests against PIXEL-SNAPPED bounds, so for a
  // fractionally positioned control (here top 394.265625, bottom 418.265625) the final fraction
  // of a pixel resolves to the PARENT: ownership was measured to flip between 0.25px and 0.5px
  // inside the bottom edge. Probing at a hair's inset therefore reported a miss for perfectly
  // sized 24px controls (attachment, code-block, filter-bar, text-edit) — always
  // on the right/bottom edge, never left/top, the signature of snapping
  // rather than a real defect. An earlier 0.001px inset failed for the same reason and was
  // additionally below LayoutUnit precision (1/64 px) entirely.
  //
  // So the obstruction probe insets a full half-pixel, landing on an unambiguous pixel centre,
  // and size is measured separately instead of being inferred from it.
  const OBSTRUCTION_INSET = 0.5;
  const halfTarget = 12 - OBSTRUCTION_INSET;
  const points = [
    [centerX - halfTarget, centerY],
    [centerX + halfTarget, centerY],
    [centerX, centerY - halfTarget],
    [centerX, centerY + halfTarget],
    [centerX, centerY],
  ];
  const ownsHit = (hit: Element | null) => {
    if (!hit) return false;
    if (hit === pointerOwner || pointerOwner.contains(hit)) return true;
    // An Inbox row's open control (`InboxRow`, `InboxUpdateGroup`) covers its row, and with a
    // pointer the row's text sits over it so a truncated title shows whole on hover. The row's
    // own click opens the same item, so its non-interactive text is the same target, not an
    // obstruction. Anything interactive inside the row (the row menu) still obstructs.
    if (
      pointerOwner.getAttribute("data-slot") === "inbox-item-link" &&
      pointerOwner.parentElement?.contains(hit) &&
      [null, pointerOwner.parentElement].includes(
        hit.closest(INTERACTIVE_SELECTOR),
      )
    )
      return true;
    const label = hit.closest("label") as HTMLLabelElement | null;
    if (!label) return false;
    // `HTMLLabelElement.control` resolves only for NATIVE form controls. Base UI renders a
    // checkbox, radio and switch as `<span role="…">`, so `control` is null for exactly the
    // controls whose 24px hit area most often reaches under their own label — and the branch below
    // was dead for all of them. `htmlFor` is the same association, read directly. Clicking the
    // label activates the control, so the label owning the pixel is not an obstruction.
    if (label.control === element) return true;
    return label.htmlFor !== "" && label.htmlFor === element.id;
  };
  return {
    rect: { width: rect.width, height: rect.height },
    // Fact (1): the control's own effective target. `-inset-*` hit areas legitimately extend a
    // small glyph, so measure the union of the border box and the ::before/::after hit area
    // rather than the border box alone.
    effective: (() => {
      let { left, top, right, bottom } = rect;
      for (const pseudo of ["::before", "::after"]) {
        const style = getComputedStyle(pointerOwner, pseudo);
        if (style.content === "none" || style.position !== "absolute") continue;
        const parse = (value: string) =>
          value.endsWith("px") ? Number.parseFloat(value) : Number.NaN;
        const [t, r, b, l] = [
          style.top,
          style.right,
          style.bottom,
          style.left,
        ].map(parse) as [number, number, number, number];
        if ([t, r, b, l].some(Number.isNaN)) continue;
        // Negative inset values grow the box outward.
        left = Math.min(left, rect.left + l);
        top = Math.min(top, rect.top + t);
        right = Math.max(right, rect.right - r);
        bottom = Math.max(bottom, rect.bottom - b);
      }
      return { width: right - left, height: bottom - top };
    })(),
    misses: points
      .map(([x, y]) => ({
        x: x!,
        y: y!,
        hit: document.elementFromPoint(x!, y!),
      }))
      .filter(({ hit }) => !ownsHit(hit))
      // `Element`, not `HTMLElement`: an SVG node is neither, and reporting it as `null` reads
      // as "nothing was there" when in fact an ancestor `<svg>` owned the point. That misread
      // cost a diagnosis once; keep the wider type.
      .map(({ x, y, hit }) => ({
        x,
        y,
        hit: hit instanceof Element ? hit.outerHTML.slice(0, 160) : null,
      })),
  };
}

// ── the focus-indicator probe (assertion 4) ─────────────────────────────────────────────────────

/**
 * A CSS outline style that somebody AUTHORED. `auto` is deliberately excluded: it is the user
 * agent's own focus ring, and accepting it is exactly how the predecessor check became unable to
 * fail. Measured 2026-09-09 in this lane: with `@vegastack/design-tokens/base.css`'s
 * `:focus-visible { @apply outline-2 outline-offset-1 outline-ring }` in place a focused Button
 * computes `outline-style: solid`; with that one rule deleted and the token package rebuilt, the
 * same Button computes `outline-style: auto` — same element, same width, same colour. `auto` vs an
 * authored style is the ONLY signal that separates the design system's ring from Chromium's, so it
 * is the signal this assertion is built on.
 */
const AUTHORED_OUTLINE =
  /^(?:solid|dashed|dotted|double|groove|ridge|inset|outset)$/;

/**
 * The TEXT-ENTRY set, for which branch (A) is not an acceptable answer (2026-09-09).
 *
 * AGENTS.md § Accessibility: text-entry fields carry `outline-hidden` so no outline paints on
 * them, and a subtle border change (FOC-3/FOC-14) is their whole affordance. The generic predicate below accepted
 * whichever branch happened to be true, so a text-entry control that had LOST its `outline-hidden`
 * passed on the ring it is not supposed to have: the retired `otp-input`'s slot measured
 * `outline-style: solid / 2px` here and this assertion went green, because a class-glue defect had
 * destroyed `outline-hidden` and handed it branch (A). Pinning the set to branch (B) — and
 * asserting `outline-style: none` outright — is what makes that visible.
 *
 * `select-trigger` is deliberately NOT in this set, though the finding that produced this change
 * listed it. Measured 2026-09-09: a focused `[data-slot=select-trigger]` computes
 * `outline-style: solid`, `outline-width: 2px`. That is by design and documented on the component
 * ("button-style trigger: the centralized base.css `:focus-visible` outline also applies for
 * keyboard nav", select.tsx) — it wears `"rounded-lg border border-input bg-transparent transition-colors outline-none placeholder:text-muted-foreground focus:border-ring not-focus:aria-invalid:border-destructive not-focus:data-invalid:border-destructive disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 data-disabled:cursor-not-allowed data-disabled:bg-input/50 data-disabled:opacity-50 dark:bg-input/30 dark:disabled:bg-input/80"` for its CHROME while remaining a button.
 * Adding it here would fail a correct control.
 */
const TEXT_ENTRY_SLOTS =
  "[data-slot=input],[data-slot=textarea],[data-slot=field-control]," +
  "[data-slot=combobox-input]," +
  // Batch 3 of the shadcn reset added upstream's `input-otp`, whose real control is ONE hidden
  // input behind the slots, and `input-group-control`, which is the `Input`/`Textarea` inside an
  // `InputGroup`. Both are text entry: they suppress the global outline and signal focus with a
  // border change on a carrier — the active slot for the OTP, the group for the input group.
  // `command-input` is cmdk's input inside an `InputGroup`; upstream gives it its own slot name,
  // so it needs naming here too.
  "[data-slot=input-otp],[data-slot=input-group-control],[data-slot=command-input]," +
  // Batch 6 added upstream's `questionnaire`, whose freeform answer field is text entry with the
  // same treatment `input` takes: `outline-hidden` suppresses the global outline and the border
  // change is the whole affordance, so it must be held to branch (B) rather than an outline it should not have.
  "[data-slot=questionnaire-input]";

/**
 * The wrapper that owns a text-entry control's focus affordance, if any.
 *
 * AGENTS.md § Accessibility: a text-entry control inside a field group shows focus on the GROUP's
 * border (FOC-3/FOC-14) — so the element whose border changes may be an ancestor of the focused
 * control. The same carriers are checked for a background change, which text entry forbids.
 */
function tintCarriers(control: Element): Element[] {
  const carriers: Element[] = [control];
  // Walk a bounded way up. The tint sits on whichever element owns the field SURFACE, and that is
  // not always one hop: an input group puts it on the padded wrapper around the control, a Field
  // puts it on `[data-field-group]`, TextEdit on `[data-slot="text-edit"]`, and a bare Input on
  // the control itself. Three ancestors covers every arrangement in the registry without reaching
  // out of the field and into page layout, where a border change would mean something else.
  let ancestor = control.parentElement;
  for (let depth = 0; depth < 3 && ancestor; depth++) {
    carriers.push(ancestor);
    ancestor = ancestor.parentElement;
  }
  // A bordered field group (`data-field-group`) IS the carrier of the text it frames, however deep
  // the text sits: ChatComposer's card frames a `framed` TextEdit several hops down. It joins the
  // set for every control inside it, so a button in the group is held to a group border that
  // never moves for it.
  const group = control.closest("[data-field-group]");
  if (group && !carriers.includes(group)) carriers.push(group);
  // An agent's avatar button paints its tint on a hexagon layer INSIDE it (`AgentShapeLayer`): the
  // button can't be masked to the shape without clipping the avatar's corner circle, so the layer
  // is the tint's surface. It must still change to the gradient, as any carrier must.
  const shapeLayer = control.querySelector(
    ':scope > [data-slot="agent-shape-layer"]',
  );
  if (shapeLayer) carriers.push(shapeLayer);
  // An OTP field's tint lands on the ACTIVE SLOT, which is a SIBLING of the hidden input rather
  // than an ancestor of it: one input drives every slot, and the slot the caret is in carries
  // `data-active` and with it `border-input-focus`. Walking ancestors can never see that, so the
  // slots of the control's own container join the carrier set.
  if (control.matches('[data-slot="input-otp"]')) {
    const container =
      control.closest(".cn-input-otp") ?? control.parentElement ?? control;
    carriers.push(
      ...container.querySelectorAll('[data-slot="input-otp-slot"]'),
    );
  }
  return carriers;
}

type FocusSignature = {
  outlineStyle: string;
  borders: string[];
  fills: string[];
  images: string[];
};

/**
 * The painted surfaces of the carriers: each carrier itself, then its `::before`. BRD-12 (every
 * hover has a shape) moved several fills off the element and onto an inset `rounded-item` layer:
 * a table row's `row-fill` paints its hover, selected and focus fills — and DataList's start bar
 * — on each cell's `::before`, and a StatGroup cell paints its own on an inset `::before`. That
 * layer is what the eye sees, so it is a carrier like the agent avatar's hexagon. A `::before`
 * that renders nothing (`content: none`) contributes nothing, and only its fill and image are
 * read: a pseudo-element's border is never a focus cue.
 */
const paintedLayers = (control: Element) =>
  tintCarriers(control).flatMap((element) => {
    const own = getComputedStyle(element);
    const before = getComputedStyle(element, "::before");
    const rendered = before.content !== "none";
    return [
      { fill: own.backgroundColor, image: own.backgroundImage },
      {
        fill: rendered ? before.backgroundColor : "rgba(0, 0, 0, 0)",
        image: rendered ? before.backgroundImage : "none",
      },
    ];
  });

const focusSignature = (control: Element): FocusSignature => ({
  outlineStyle: getComputedStyle(control).outlineStyle,
  borders: tintCarriers(control).map(
    (element) => getComputedStyle(element).borderColor,
  ),
  fills: paintedLayers(control).map((layer) => layer.fill),
  images: paintedLayers(control).map((layer) => layer.image),
});

/**
 * The caret-only text surfaces: no border change and no fill on focus, the blinking caret IS the
 * indicator. A `role="textbox"` contenteditable that declares `data-focus-cue="caret"` — TextEdit's
 * default `document` variant (MK 2026-09-26), a Notion-style editor that must rest looking exactly
 * like the `MarkdownView` it replaces — and Input's borderless `ghost` variant (a title typed
 * straight onto the page; MK 2026-09-28: no fill at rest, on hover or on focus), and the
 * PanelSearch field of a popup panel, whose hairline is a divider that keeps its colour (MK
 * 2026-10-30). The
 * exemption is narrow on purpose: the contenteditable needs all three attributes, so a stray
 * `data-focus-cue` on a button or a plain div cannot opt out, and forced colours still restore the
 * outline (base.css FOC-7 covers `input:focus` and `[contenteditable="true"]:focus`).
 */
const CARET_FOCUS_CUE =
  '[contenteditable="true"][role="textbox"][data-focus-cue="caret"],' +
  '[data-slot="input"][data-variant="ghost"],' +
  '[data-slot="panel-search-field"]';

/**
 * Any native text control, whatever `data-slot` a composing component gives it (`auto-save-input`,
 * `search-input`, …): the same element set `base.css` excludes from the tint.
 */
const TEXT_INPUT_ELEMENT =
  "textarea,input:not([type=range],[type=radio],[type=checkbox],[type=button]," +
  "[type=submit],[type=reset],[type=color],[type=file],[type=hidden])";

/**
 * TextEdit's `boxed` variant (the comment composer): a contenteditable whose box border is the
 * cue, held to the same text-entry contract as a textarea.
 */
const BORDER_FOCUS_CUE =
  '[contenteditable="true"][role="textbox"][data-focus-cue="border"]';

/**
 * Does this control present the focus indicator the design system owns? Returns `null` when it
 * does, or the reason it does not.
 *
 * FOC-14 (MK 2026-09-26, text-entry exception MK 2026-09-27) splits the contract in two:
 *
 * - TEXT ENTRY ({@link TEXT_ENTRY_SLOTS}, {@link BORDER_FOCUS_CUE}) signals focus with a subtle
 *   darker BORDER on the control or the carrier that draws it (the field group, the OTP's active
 *   slot, the boxed editor's root) and NO background change anywhere — no tint, no fill: a fill
 *   on a text field is the defect this contract was rewritten for (the grey field and the darker
 *   inner rectangle cutting across an input group). `outline-style` must paint nothing. An INVALID
 *   field keeps its destructive border focused or not, so for it the border must NOT move.
 * - EVERYTHING ELSE keeps its border colour in every state and shows one of: (A) an AUTHORED
 *   outline of at least 2px; (B) the `base.css` background tint (an `accent`/50 gradient laid over
 *   the fill as a background IMAGE) on the control or a carrier, or a fill change on a carrier.
 */
function focusIndicatorProblem(
  control: Element,
  rest: FocusSignature,
): string | null {
  const focused = focusSignature(control);
  const movedBorder = focused.borders.findIndex(
    (border, index) => border !== rest.borders[index],
  );
  const tinted = focused.images.some(
    (image, index) =>
      image !== rest.images[index] && image.includes("gradient"),
  );
  const filled = focused.fills.some(
    (fill, index) => fill !== rest.fills[index],
  );
  const style = getComputedStyle(control);
  const width = Number.parseFloat(style.outlineWidth);
  const caretOnly = control.matches(CARET_FOCUS_CUE);
  // A file input is a button, not text entry: it keeps the tint (base.css leaves it in).
  const textEntry =
    !control.matches("input[type=file]") &&
    (caretOnly ||
      control.matches(TEXT_ENTRY_SLOTS) ||
      control.matches(TEXT_INPUT_ELEMENT) ||
      control.matches(BORDER_FOCUS_CUE));

  if (!textEntry && movedBorder !== -1)
    return (
      `changes border-color on focus (${rest.borders[movedBorder]} → ` +
      `${focused.borders[movedBorder]}, carrier ${movedBorder}). FOC-14: outside text entry a ` +
      `border keeps its resting colour in every state; the focus cue is the base.css background tint`
    );

  if (textEntry) {
    if (tinted || filled)
      return (
        `is a text-entry control whose background changes on focus (${tinted ? "tint" : "fill"} ` +
        `on the control, its field group, or its wrapper). FOC-3/FOC-14: text entry takes no ` +
        `fill — its cue is a subtle darker border`
      );
    // What counts as a suppressed outline is what PAINTS NOTHING: `outline-hidden` computes as
    // `outline-style: none`, and a control whose engine writes its own inline suppression (the
    // `input-otp` package writes `outline: transparent solid 0px`) computes as a solid outline of
    // zero width in a transparent colour.
    const outlineIsInvisible =
      style.outlineStyle === "none" ||
      !(width > 0) ||
      /,\s*0\s*\)$/.test(style.outlineColor);
    if (!outlineIsInvisible)
      return (
        `is a text-entry control painting outline-style "${style.outlineStyle}" ` +
        `(${style.outlineWidth}, ${style.outlineColor}). Text entry suppresses the global ` +
        `outline and signals focus with a border change instead — a painted outline here means ` +
        `the suppression was lost`
      );
    if (caretOnly)
      return movedBorder === -1
        ? null
        : `is a caret-only text surface whose border changes on focus (carrier ${movedBorder})`;
    // Invalid on the control or on a carrier that draws its border (an OTP slot, a group).
    const invalid = tintCarriers(control).some((element) =>
      element.matches(
        '[aria-invalid="true"],[data-invalid]:not([data-invalid="false"])',
      ),
    );
    if (invalid)
      return movedBorder === -1
        ? null
        : `is an invalid text-entry control whose border changes on focus ` +
            `(${rest.borders[movedBorder]} → ${focused.borders[movedBorder]}). Invalid keeps its ` +
            `destructive border in every state; focus must not replace it`;
    return movedBorder !== -1
      ? null
      : `is a text-entry control with no border change on focus: neither the control, its ` +
          `field group, nor its wrapper darkens its border. The border IS the affordance ` +
          `(FOC-3), and the global outline and the tint are suppressed here`;
  }

  if (AUTHORED_OUTLINE.test(style.outlineStyle) && width >= 2) return null;
  // FOC-13: the system's focus cue is base.css's background tint (a gradient image over the fill).
  if (tinted || filled) return null;
  return style.outlineStyle === "auto"
    ? `presents only the USER AGENT's focus ring (outline-style: auto, ${style.outlineWidth}). ` +
        `The design system's own cue is missing, and the browser's is not the contract. Expected ` +
        `the base.css background tint`
    : `presents no focus indicator: outline-style "${style.outlineStyle}" (${style.outlineWidth}) ` +
        `and no background tint on the control or its wrapper`;
}

/**
 * Freeze transitions for the duration of the focus sweep, and return the undo.
 *
 * WHY: `getComputedStyle` immediately after `element.focus()` reports the value the transition
 * STARTS from, not the one it settles on — and a running colour transition serialises in its
 * interpolation space, so a field whose tint genuinely lands read back as
 * `oklab(0.145 … / 0.08)` where its resting `border-input` read `oklch(0.145 0.003 75 / 0.08)`.
 * Same colour, different string. Measured 2026-09-09: one frame later the same element reads
 * `oklab(0.353 … / 0.7)`, the tint.
 *
 * A string comparison over those two values is not FALSE — a transition only runs when the value
 * really changes — but it makes the assertion pass on a serialisation artefact rather than on the
 * colour, and it would go quiet the day a `transition-none` fixture appeared. Freezing beats
 * waiting a frame per control: this file sweeps 554 fixtures, and a rAF per focusable control is
 * thousands of frames of runtime for the same fact.
 */
function freezeTransitions() {
  const style = document.createElement("style");
  style.textContent = "*, *::before, *::after { transition: none !important; }";
  document.head.append(style);
  return () => style.remove();
}

/**
 * The signature of a control with NOTHING focused — the honest baseline.
 *
 * Blurring first is load-bearing, not hygiene. The sweep walks a fixture's controls in document
 * order without releasing focus, so a control measured after a SIBLING inside the same field
 * surface inherits that sibling's `focus-within` tint as its "rest" — and then focusing it changes
 * nothing, and a component with a perfectly good indicator is reported as having none. TextEdit is
 * the reference case: its formatting toolbar lives inside `[data-slot="text-edit"]`, the element
 * that carries the tint, so the editor itself measured as unindicated behind every toolbar button.
 */
function restSignature(control: HTMLElement): FocusSignature {
  (document.activeElement as HTMLElement | null)?.blur?.();
  return focusSignature(control);
}

// ── helpers ─────────────────────────────────────────────────────────────────────────────────────

/**
 * Let layout settle. Two frames rather than one: the first flushes React's commit into style and
 * layout, the second lets any effect scheduled by that commit (a measured popover position, a
 * `ResizeObserver` callback) land before anything is measured.
 */
const settle = () =>
  new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  );

/**
 * Failure-only geometry detail. `scrollWidth` identifies the fact but not its owner, which made the
 * WebKit-only Dropzone overflow look like three different paint defects in succession. Keep this
 * eager with the first measurement, just like the headline numbers below, and cap it so a failure
 * remains readable in an Actions annotation.
 */
function horizontalOverflowDetail() {
  const root = document.documentElement;
  const edge = root.clientWidth;
  const candidates = [
    document.body,
    ...document.body.querySelectorAll<HTMLElement>("*"),
  ]
    .map((element) => {
      const rect = element.getBoundingClientRect();
      const ownOverflow = element.scrollWidth > element.clientWidth + 1;
      const outsideViewport = rect.left < -1 || rect.right > edge + 1;
      if (!ownOverflow && !outsideViewport) return null;
      const slot = element.getAttribute("data-slot");
      const label = `${element.tagName.toLowerCase()}${slot ? `[data-slot=${slot}]` : ""}`;
      return (
        `${label} rect=${rect.left.toFixed(1)}..${rect.right.toFixed(1)} ` +
        `client/scroll=${element.clientWidth}/${element.scrollWidth}`
      );
    })
    .filter((value): value is string => value !== null)
    .slice(0, 8);
  const dropzone = document.querySelector<HTMLElement>(
    '[data-slot="dropzone"]',
  );
  const stroke = dropzone ? getComputedStyle(dropzone, "::after") : null;
  return (
    `; candidates=${candidates.join(" | ") || "none"}` +
    (dropzone && stroke
      ? `; dropzone=${dropzone.clientWidth}/${dropzone.scrollWidth}, ` +
        `after inset=${stroke.top}/${stroke.right}/${stroke.bottom}/${stroke.left}, ` +
        `box=${stroke.boxSizing}, border=${stroke.borderTopWidth}`
      : "")
  );
}

/**
 * The 320px containment fact, polled.
 *
 * Polling is not defensive padding — it is what the Playwright original did (`expect.poll`), and
 * it is load-bearing for the same reason: a fixture that measures itself asynchronously
 * (recharts' `ResponsiveContainer`, anything on a `ResizeObserver`) renders once at an intrinsic
 * width before its first measurement lands. Observed 2026-09-08: `chartDemoTooltipVariants`
 * reported `scrollWidth 345` on a loaded machine and 320 on an idle one, from the same tree.
 * Polling reads the settled layout on both; a genuine overflow never settles, so it still fails
 * — it just costs the poll timeout to do so.
 */
async function expectContained(name: string, lane: string) {
  await expect
    .poll(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth + 1,
      {
        // Built eagerly, so the numbers are the FIRST measurement — the one taken before the
        // poll started. That is the useful one to read: if the poll went on to fail, the layout
        // never moved off it.
        message:
          `${name} overflows horizontally at 320px${lane} ` +
          `(first measured scrollWidth ${document.documentElement.scrollWidth} > clientWidth ${document.documentElement.clientWidth})` +
          horizontalOverflowDetail(),
      },
    )
    .toBe(true);
}

/**
 * Containment INSIDE the data surfaces, which `expectContained` cannot see.
 *
 * `expectContained` measures the document. Upstream `Table` wraps every table in an
 * `overflow-x-auto` `table-container`, so a table scrolling sideways inside its own container
 * leaves the document untouched and passes by construction — which is exactly how a mono first
 * column scrolling a DataList 390px wide inside a 320px container stayed green here (review round
 * 1, 2026-09-23). A pager whose page list overhangs its own box is invisible to it the same way
 * whenever the surface around it clips. So the two promises are measured on the boxes that make
 * them:
 *
 *   - DataList "never forces a horizontal scroll": its `table-container` and its root stack.
 *   - DataListPager "never scrolls sideways": its root, and every control inside its box.
 */
function dataSurfaceOverflow(root: ParentNode): string[] {
  const problems: string[] = [];
  const own = (element: Element, label: string, slack = 1) => {
    if (element.scrollWidth > element.clientWidth + slack)
      problems.push(
        `${label} scrolls: scrollWidth ${element.scrollWidth} > clientWidth ${element.clientWidth}`,
      );
  };
  for (const table of root.querySelectorAll('[data-slot="data-list"]')) {
    own(table.parentElement!, "DataList table-container");
    const stack = table.closest('[data-slot="data-list-root"]');
    if (stack) own(stack, "DataList root");
  }
  for (const pager of root.querySelectorAll('[data-slot="data-list-pager"]')) {
    // Zero slack, and from fractional rects: a three-digit slot made the compact list 241px in a
    // 240px pager, with Next 1px outside, and a 1px tolerance here could never see it (round 3).
    own(pager, "DataListPager root", 0);
    const box = pager.getBoundingClientRect();
    for (const part of pager.querySelectorAll(
      '[data-slot="data-list-pager-nav"], [data-slot="pagination-link"], ' +
        '[data-slot="data-list-pager-position"], [data-slot="select-trigger"]',
    )) {
      const rect = part.getBoundingClientRect();
      // A numbered slot must hold its own number: a fixed 32px slot spilled a five-digit page.
      if (
        part.matches('[data-slot="pagination-link"]') &&
        part.scrollWidth > part.clientWidth + 1
      )
        problems.push(
          `DataListPager ${describe(part)} ${part.getAttribute("aria-label") ?? ""} spills its ` +
            `own box: scrollWidth ${part.scrollWidth} > clientWidth ${part.clientWidth}`,
        );
      if (rect.left < box.left || rect.right > box.right)
        problems.push(
          `DataListPager ${describe(part)} ${part.getAttribute("aria-label") ?? ""} leaves the ` +
            `pager: ${rect.left.toFixed(1)}..${rect.right.toFixed(1)} outside ` +
            `${box.left.toFixed(1)}..${box.right.toFixed(1)}`,
        );
    }
  }
  return problems;
}

/** `dataSurfaceOverflow`, polled like `expectContained` (both follow a ResizeObserver). */
async function expectDataSurfacesContained(
  name: string,
  root: ParentNode,
  lane: string,
) {
  const first = dataSurfaceOverflow(root);
  await expect
    .poll(() => dataSurfaceOverflow(root), {
      message: `${name}: a data surface overflows its own box${lane} — ${first.join("; ")}`,
    })
    .toEqual([]);
}

/**
 * Run one assertion, honouring its per-fixture exclusion — and PROVING the exclusion.
 *
 * An excluded assertion is still executed, with the outcome inverted: it must throw. A component
 * fix that closes the defect therefore turns the exclusion itself red, which is the only way a
 * map like this stays true without anyone re-auditing it by hand.
 */
async function runAssertion(
  name: string,
  key: Assertion,
  assert: () => Promise<void> | void,
) {
  const reason = EXCLUDED[name]?.[key];
  if (!reason) {
    await assert();
    return;
  }
  let failure: unknown;
  try {
    await assert();
  } catch (error) {
    failure = error;
  }
  if (failure === undefined) {
    throw new Error(
      `EXCLUDED.${name}.${key} is STALE: the assertion now PASSES, but the map still exempts it ` +
        `with "${reason}". Delete the entry — an exclusion that no longer describes a real ` +
        `failure is dead coverage that reads as a known defect.`,
    );
  }
}

/** A short, locatable identity for a control in a failure message. */
function describe(element: Element) {
  const slot = element.getAttribute("data-slot");
  const role = element.getAttribute("role");
  return [
    element.tagName.toLowerCase(),
    slot && `data-slot=${slot}`,
    role && `role=${role}`,
  ]
    .filter(Boolean)
    .join(" ");
}

/** Playwright's `isVisible`, in plain DOM: a non-empty box that is not `visibility: hidden`. */
function isVisible(element: Element) {
  const rect = element.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return false;
  const style = getComputedStyle(element);
  return style.visibility !== "hidden" && style.display !== "none";
}

/**
 * Playwright's `isDisabled`, in plain DOM, plus `inert`.
 *
 * `:disabled` covers native form controls (and, per the CSS selector's own semantics, a control
 * inside a disabled `<fieldset>`). ARIA disablement is INHERITED the same way Playwright treats
 * it: a control inside an `[aria-disabled="true"]` container — a disabled menu item wrapper, a
 * disabled toolbar group — is disabled too, even though the attribute is not on the control
 * itself. The first version of this file checked only the control's own attribute and so probed
 * controls the route lane had skipped.
 *
 * `inert` is the THIRD form of the same fact, and the strongest: an inert subtree is removed
 * from the tab order and the accessibility tree AND is not hit-testable at all, so a control
 * inside one accepts no pointer action whatsoever. WCAG 2.2 §2.5.8 sizes TARGETS — "a region of
 * the display that will accept a pointer action" — so a control that can accept none is out of
 * scope for the same reason a disabled one is. Recorded 2026-09-09 as `actionBarPending`:
 * `ActionBar` marks its action group `inert` while a bulk operation is in flight (a deliberate
 * choice over `disabled`, so the keyboard cannot re-trigger it either), and the probe then
 * reported the 58.6x28.0 button as obstructed by its own toolbar on all five points — the toolbar
 * root is simply the first NON-inert element under the pointer. Nothing about the control was
 * ever wrong. Without this the lane cannot tell "hidden from the pointer on purpose" from
 * "covered by a bug", which is the distinction the obstruction assertion exists to make.
 */
function isDisabled(element: Element) {
  return (
    element.matches(":disabled") ||
    element.closest('[aria-disabled="true"]') !== null ||
    element.closest("[inert]") !== null
  );
}

/** Poll a synchronous predicate to `true`, or throw `message`. */
async function waitFor(
  predicate: () => boolean,
  message: string,
  timeoutMs = 5_000,
) {
  const deadline = performance.now() + timeoutMs;
  for (;;) {
    if (predicate()) return;
    if (performance.now() > deadline) throw new Error(message);
    await settle();
  }
}

/**
 * Wait for a `next/dynamic` fixture's REAL component DOM before anything is measured.
 *
 * `test/next-dynamic-stub.tsx` stands in for `next/dynamic` with `React.lazy` + `Suspense`, so a
 * fixture that mounts one renders its FALLBACK first — an empty boundary for TextEdit, which has
 * no `loading` option. Measuring that fallback would produce a green result for a component that
 * never rendered: no contenteditable, no toolbar, nothing to overflow and no control to be under
 * 24px. Every assertion in this file would pass vacuously.
 *
 * So: if the stub recorded a dynamic mount, this fixture MUST declare the DOM that proves the
 * real component arrived, and that DOM must appear — at least once per dynamic mount — before
 * the sweep proceeds. If it never appears the test FAILS; it is never skipped and never measured
 * early.
 */
async function waitForDynamicDom(name: string, root: ParentNode) {
  const mounts = dynamicMountCount();
  if (mounts === 0) return;
  const selector = DYNAMIC_DOM[name];
  if (!selector) {
    throw new Error(
      `${name} mounts ${mounts} next/dynamic component(s) but declares no DYNAMIC_DOM selector. ` +
        `Without one the sweep would measure the Suspense fallback and pass vacuously. Add the ` +
        `selector that proves the real component rendered.`,
    );
  }
  await waitFor(
    () =>
      pendingDynamicImports() === 0 &&
      root.querySelectorAll(selector).length >= mounts,
    `${name} never rendered ${mounts}× "${selector}": the next/dynamic component did not finish ` +
      `mounting, so every geometry assertion would have measured the Suspense fallback instead ` +
      `of the real component. (pending imports: ${pendingDynamicImports()}, found: ` +
      `${root.querySelectorAll(selector).length})`,
  );
}

// ── the sweep ───────────────────────────────────────────────────────────────────────────────────

beforeAll(async () => {
  // 320px is the narrowest viewport WCAG 2.2 §1.4.10 requires content to reflow into. Set once
  // for the file: every test in it asserts at that width.
  await page.viewport(320, 812);

  // COMPILED-CSS SENTINEL. Every assertion in this file is a statement about compiled layout, and
  // all three of them fail OPEN if the stylesheet is missing: with no utilities, nothing is wide
  // enough to overflow 320px, and every control collapses to its intrinsic text box — which is
  // usually still >24px wide, so even the target floor mostly passes. A broken `@source` glob in
  // `geometry.css` produces exactly that silently, with no error anywhere.
  //
  // So prove the stylesheet before measuring anything: one element with known utilities, and one
  // theme variable. If either is wrong, this hook throws and the whole file goes red rather than
  // reporting a green sweep over unstyled DOM.
  const sentinel = document.createElement("div");
  sentinel.className = "w-6 h-6 min-w-0 truncate";
  sentinel.textContent = "sentinel";
  document.body.append(sentinel);
  try {
    const style = getComputedStyle(sentinel);
    expect(
      {
        width: style.width,
        height: style.height,
        minWidth: style.minWidth,
        textOverflow: style.textOverflow,
        overflow: style.overflowX,
        whiteSpace: style.whiteSpace,
      },
      "geometry.css did not compile the utilities these contracts measure. `w-6 h-6 min-w-0 " +
        "truncate` must resolve to real declarations — if it does not, the fixtures below are " +
        "being measured UNSTYLED and reflow/RTL/24px all pass vacuously. Check the `@source` " +
        "globs and the Tailwind import in test/geometry.css.",
    ).toEqual({
      width: "24px",
      height: "24px",
      minWidth: "0px",
      textOverflow: "ellipsis",
      overflow: "hidden",
      whiteSpace: "nowrap",
    });
    // …and the token theme itself, which the utilities above do not depend on. The sentinel used
    // to be `h-8`; the shadcn reset deleted the `--size-*` family (LAY-1 = shadcn: upstream
    // writes `h-8`), so it is `--background` now — the one token whose absence means the theme
    // did not load at all, while plain Tailwind utilities still compile and every measurement in
    // this file silently reads unthemed values.
    expect(
      getComputedStyle(document.documentElement)
        .getPropertyValue("--background")
        .trim(),
      "the @vegastack token theme is not on this page (--background is unset), so every colour " +
        "and surface measured in this file is an unthemed default.",
    ).not.toBe("");
  } finally {
    sentinel.remove();
  }
});

beforeEach(() => {
  resetDynamicTracking();
});

afterEach(() => {
  // `dir` is set on the document element, which outlives the component cleanup. Restore it even
  // when an assertion threw mid-test, or every later fixture in the file runs RTL by accident.
  document.documentElement.removeAttribute("dir");
});

for (const [name, fixture] of FIXTURES) {
  test(name, async () => {
    // A fixture that throws on render must FAIL this test, not skip it: `render` is awaited
    // un-caught, so the rejection is the test's result. Nothing in this file swallows it.
    const screen = await render(
      React.createElement(fixture as React.ComponentType),
    );
    await settle();

    // The real component, not a `next/dynamic` Suspense fallback (no-op for the ~510 fixtures
    // that mount nothing dynamic).
    await waitForDynamicDom(name, screen.baseElement);

    // The fixture root is visible before anything is measured — the route lane's
    // `await expect(fixture).toBeVisible()`. A fixture that rendered an empty tree, or that
    // collapsed to a zero box, would otherwise sail through all three assertions: there is
    // nothing to overflow and no control to probe.
    await waitFor(
      () =>
        [...screen.baseElement.children].some(
          (child) =>
            isVisible(child) ||
            [...child.querySelectorAll("*")].some(isVisible),
        ),
      `${name} rendered nothing visible — every assertion below would pass over an empty tree.`,
    );

    // (1) 320px reflow. `+1` absorbs sub-pixel rounding, exactly as the route lane did.
    await runAssertion(name, "reflow", async () => {
      await expectContained(name, "");
      await expectDataSurfacesContained(name, screen.baseElement, "");
    });

    // (2) RTL containment — the same fact with the writing direction flipped, which is where a
    // hard-coded `left`/`ml-*` or a non-logical inset shows up as an overflow.
    document.documentElement.setAttribute("dir", "rtl");
    await settle();
    await runAssertion(name, "rtl", async () => {
      await expectContained(name, " in RTL");
      await expectDataSurfacesContained(name, screen.baseElement, " in RTL");
    });
    document.documentElement.removeAttribute("dir");
    await settle();

    // (3) the 24px effective pointer-target floor, per interactive control in the fixture.
    // `baseElement` rather than `container` so portalled surfaces (a Dialog, a Popover, a
    // Toaster) that a fixture opens on mount are swept too.
    await runAssertion(name, "target", () => {
      const controls = [
        ...screen.baseElement.querySelectorAll(INTERACTIVE_SELECTOR),
      ];
      for (const [index, control] of controls.entries()) {
        if (!isVisible(control) || isDisabled(control)) continue;
        if (control.getAttribute("aria-hidden") === "true") continue;

        // State-driven controls such as MessageScroller's inactive jump button remain mounted
        // for stable transitions but are deliberately removed from pointer interaction.
        // Visually hidden controls (skip links) are keyboard-only until focus reveals them.
        const visuallyHidden = control.classList.contains("sr-only");
        const inactiveMountedControl =
          control.getAttribute("data-slot") === "message-scroller-button" &&
          control.getAttribute("data-active") === "false" &&
          (control as HTMLElement).tabIndex < 0 &&
          getComputedStyle(control).pointerEvents === "none";
        if (visuallyHidden || inactiveMountedControl) continue;

        // An inline link inside a sentence cannot be 24px tall without breaking the line box;
        // WCAG 2.2 §2.5.8 exempts targets in a block of text for exactly this reason.
        if (
          control instanceof HTMLAnchorElement &&
          getComputedStyle(control).display === "inline"
        )
          continue;
        // A read-only comment highlight is the same case: a run of words inside a sentence
        // that TextEdit makes a keyboard control (`role="button"`), sized by the line it is in.
        if (
          control.getAttribute("data-slot") === "text-edit-annotation" &&
          getComputedStyle(control).display === "inline"
        )
          continue;
        // A PersonHoverCard or NameCard (PersonName, AgentName) name trigger in a sentence ("Priya changed status…") is the same: a
        // name in a run of text, sized by its line. A <button> computes `inline` to
        // `inline-block`, so that is the in-sentence value; blockified (a comment header's flex
        // row) it computes `block` and is measured like any other control.
        if (
          ["person-hover-card-name", "name-card-trigger"].includes(
            control.getAttribute("data-slot") ?? "",
          ) &&
          getComputedStyle(control).display === "inline-block"
        )
          continue;
        // An InlineChip (a mention or file link that opens or previews) is a target in a block
        // of text by design (WCAG 2.5.8's inline exception): one unbroken inline-block on the
        // text's baseline, cut with an ellipsis at the line's width (POL-25). Blockified (a flex
        // cell) it computes `block` and is measured like any other control.
        if (
          control.getAttribute("data-slot") === "inline-chip" &&
          ["inline", "inline-block"].includes(getComputedStyle(control).display)
        )
          continue;

        // A tab PANEL is not a target. It matches `INTERACTIVE_SELECTOR` only through
        // `[tabindex="0"]`, which Base UI puts there for the APG reason — a panel whose content
        // holds nothing focusable must still be reachable by keyboard — and it accepts no
        // pointer action of its own: clicking it activates nothing. WCAG 2.2 §2.5.8 sizes
        // "a region of the display that will accept a pointer action", so there is no target
        // here to size. Recorded 2026-09-09 as `tabsChip`, where the one-line "Record overview
        // panel." panel measured 237.97x21.00 — the panel's TEXT is short, which is not a defect
        // in anything. Scoped to `role="tabpanel"` alone and NOT to focusable containers in
        // general: a `role="separator"` resize handle is focusable AND a drag target, and must
        // keep being measured.
        if (control.getAttribute("role") === "tabpanel") continue;

        // A Heatmap cell is the same case: it matches only through the grid's roving
        // `[tabindex="0"]` (the APG grid pattern), and clicking it activates nothing — hovering
        // shows the tooltip whose text is already the cell's accessible name and reachable by the
        // arrow keys. Its 12px minimum width is the heatmap's density by design (24 hours must fit
        // a phone); it is a data mark, not a control. Scoped to that one slot.
        if (control.getAttribute("data-slot") === "heatmap-cell") continue;

        // Centre the control so nothing scrolled out of the 320×812 viewport can steal its hit.
        control.scrollIntoView({ block: "center", inline: "center" });
        const probe = effectiveTargetProbe(control);

        // (3a) size — sub-pixel tolerance only, so a genuinely undersized control still fails.
        expect(
          {
            width: probe.effective.width >= 23.5,
            height: probe.effective.height >= 23.5,
          },
          `interactive control ${index} in ${name} must be at least 24×24 including any -inset-* hit area (measured ${probe.effective.width.toFixed(2)}×${probe.effective.height.toFixed(2)}px)`,
        ).toEqual({ width: true, height: true });

        // (3b) obstruction — nothing else may own the interior of the centred 24px square.
        expect(
          probe.misses,
          `interactive control ${index} in ${name} must own a centred >=24px effective pointer target (visual ${probe.rect.width.toFixed(1)}×${probe.rect.height.toFixed(1)}px)`,
        ).toEqual([]);
      }
    });

    // (4) the focus indicator, per focusable control in the fixture.
    //
    // This replaces the check deleted on 2026-09-08 as a documented no-op. That one ran under
    // `forcedColors: "active"`, where Chromium paints its own ring, so it stayed green with the
    // design system's `:focus-visible` rule deleted. This one runs in normal colours and REJECTS
    // the user agent's ring by name (`outline-style: auto`), which is the whole difference.
    //
    // Focus is applied programmatically. Measured 2026-09-09 in this lane: `element.focus()` DOES
    // match `:focus-visible` here (Chromium's script-focus heuristic), so the keyboard-tab path
    // `contrast.browser.test.tsx` needs for its four surface specimens is not needed for a sweep
    // of this size — and a per-control tab walk would be O(controls²) trusted keypresses.
    await runAssertion(name, "focus", async () => {
      const controls = [
        ...screen.baseElement.querySelectorAll(INTERACTIVE_SELECTOR),
      ];
      const problems: string[] = [];
      const thaw = freezeTransitions();
      for (const [index, control] of controls.entries()) {
        if (!isVisible(control) || isDisabled(control)) continue;
        if (control.getAttribute("aria-hidden") === "true") continue;
        if (control.classList.contains("sr-only")) continue;
        // Not focusable at all: a `[role="option"]` inside a listbox that owns focus itself, a
        // `[role="menuitem"]` under a roving tabindex whose active item is elsewhere. Focus
        // indication is the business of whatever CAN hold focus.
        if (!(control instanceof HTMLElement) || control.tabIndex < 0) continue;

        const rest = restSignature(control);
        control.focus();
        // ONE frame, and only for the OTP field. Every other control in this system signals focus
        // in CSS (`:focus`/`:focus-visible`), which is live the instant focus moves; the OTP's cue
        // is carried by a SIBLING slot that React marks `data-active` in a focus handler, so it
        // lands on the next commit and a synchronous read would see the resting border. This is the
        // one shape that needs it, so the sweep does not pay a frame per control.
        if (control.matches('[data-slot="input-otp"]')) {
          await new Promise(requestAnimationFrame);
        }
        // A component may redirect focus (a wrapper hands it to its inner input). Measure whatever
        // actually holds focus, and only when it is this control or inside it — otherwise the
        // control never took focus and nothing about ITS indicator was demonstrated.
        const active = document.activeElement;
        if (active !== control && !control.contains(active)) continue;
        const focused = active instanceof HTMLElement ? active : control;
        // The redirect target needs a baseline of its OWN, and it has to be taken with focus
        // released — reading it here, while the target already holds focus, compared the focused
        // state against itself and could never report a missing indicator.
        const baseline =
          focused === control
            ? rest
            : (() => {
                const target = restSignature(focused);
                control.focus();
                return target;
              })();
        const problem = focusIndicatorProblem(focused, baseline);
        if (problem)
          problems.push(`control ${index} (${describe(focused)}) ${problem}`);
      }
      (document.activeElement as HTMLElement | null)?.blur?.();
      thaw();
      expect(
        problems,
        `${name}: every focusable control must show a focus indicator the design system owns ` +
          `(WCAG 2.2 §2.4.11/§2.4.13, AGENTS.md § Accessibility)`,
      ).toEqual([]);
    });
  });
}

// ── DataList / DataListPager: the no-horizontal-scroll promise, with compiled CSS ──────────────
//
// The preview fixtures above are the documented compositions. These are the SHAPES that broke
// the promise or sit on its edge — a mono or end-aligned first column (one line by default),
// many columns, the selection column, the injected row-action button, a composed toolbar and
// footer, dropped columns — each mounted in a 320px container and measured on the table
// container itself (`dataSurfaceOverflow`), not just the document. They run whenever this file
// runs; they are cheap and they are the only place the promise meets real CSS.

interface Invoice {
  id: string;
  ref: string;
  customer: string;
  email: string;
  team: string;
  status: string;
  amount: string;
}

const INVOICES: Invoice[] = Array.from({ length: 4 }, (_, index) => ({
  id: String(index + 1),
  ref: `INV-2026-${String(481 + index).padStart(5, "0")}`,
  customer: [
    "Northwind Traders",
    "Contoso Pharmaceuticals",
    "Fabrikam",
    "Tailspin",
  ][index]!,
  email: [
    "accounts.payable@northwind-traders.example",
    "billing-department@contoso-pharmaceuticals.example",
    "finance@fabrikam.example",
    "a-very-long-unbroken-mailbox-name-without-spaces@tailspin-toys.example",
  ][index]!,
  team: "Revenue operations",
  status: ["Active", "Invited", "Suspended", "Active"][index]!,
  amount: ["$12,480.00", "$940.00", "$2,150.00", "$1,234,567.89"][index]!,
}));

const invoiceColumns = (
  first: Partial<DataListColumn<Invoice>>,
): DataListColumn<Invoice>[] => [
  { key: "ref", header: "Invoice", sortable: true, ...first },
  { key: "customer", header: "Customer", sortable: true },
  { key: "email", header: "Billing email" },
  { key: "team", header: "Team" },
  {
    key: "status",
    header: "Status",
    render: (row) => <Badge variant="secondary">{row.status}</Badge>,
  },
  { key: "amount", header: "Amount", align: "end", mono: true },
];

const DATA_LIST_CASES: [string, () => React.ReactElement][] = [
  [
    "mono first column",
    () => (
      <DataList
        aria-label="Invoices"
        columns={invoiceColumns({ mono: true })}
        data={INVOICES}
        getRowId={(row) => row.id}
      />
    ),
  ],
  [
    "end-aligned first column",
    () => (
      <DataList
        aria-label="Invoices"
        columns={invoiceColumns({
          key: "amount",
          header: "Amount",
          align: "end",
        })}
        data={INVOICES}
        getRowId={(row) => row.id}
      />
    ),
  ],
  [
    "many columns",
    () => (
      <DataList
        aria-label="Wide"
        columns={Array.from({ length: 14 }, (_, index) => ({
          key: `c${index}`,
          header: `Column ${index}`,
          mono: index % 3 === 0,
          align: index % 4 === 0 ? ("end" as const) : undefined,
          render: (row: Invoice) =>
            index % 2 === 0 ? row.email : `${row.customer} ${row.team}`,
        }))}
        data={INVOICES}
        getRowId={(row) => row.id}
      />
    ),
  ],
  [
    "selectable, mono first",
    () => (
      <DataList
        aria-label="Invoices"
        columns={invoiceColumns({ mono: true })}
        data={INVOICES}
        getRowId={(row) => row.id}
        selectable
        selectedIds={new Set(["1", "3"])}
      />
    ),
  ],
  [
    "clickable rows, mono first",
    () => (
      <DataList
        aria-label="Invoices"
        columns={invoiceColumns({ mono: true })}
        data={INVOICES}
        getRowId={(row) => row.id}
        onRowClick={() => {}}
      />
    ),
  ],
  [
    "hidden columns and a sort on one of them",
    () => (
      <DataList
        aria-label="Invoices"
        columns={invoiceColumns({ mono: true }).map((column) =>
          column.key === "email" || column.key === "amount"
            ? { ...column, mobile: "hidden" as const, sortable: true }
            : column,
        )}
        data={INVOICES}
        getRowId={(row) => row.id}
        sort={{ key: "amount", direction: "desc" }}
      />
    ),
  ],
  [
    "composed toolbar and DataListPager footer",
    () => (
      <DataList
        aria-label="Invoices"
        columns={invoiceColumns({ mono: true })}
        data={INVOICES}
        getRowId={(row) => row.id}
        selectable
        onRowClick={() => {}}
        toolbar={
          <InputGroup>
            <InputGroupInput
              aria-label="Search invoices"
              placeholder="Search…"
            />
          </InputGroup>
        }
        footer={
          <DataListPager
            page={6}
            pageSize={15}
            total={1_234}
            onPageChange={() => {}}
            onPageSizeChange={() => {}}
          />
        }
      />
    ),
  ],
];

for (const [label, element] of DATA_LIST_CASES) {
  test(`DataList at 320px never scrolls sideways — ${label}`, async () => {
    const screen = await render(
      <div style={{ width: "320px" }}>{element()}</div>,
    );
    await settle();
    // Revelation measured and ran: at 320px something always leaves the header row here.
    await expect
      .poll(
        () =>
          screen.container.querySelectorAll('[data-slot="data-list-merged"]')
            .length +
          screen.container.querySelectorAll(
            '[data-slot="data-list-hidden-hint"]',
          ).length,
      )
      .toBeGreaterThan(0);
    await expectDataSurfacesContained(label, screen.container, "");
    await expectContained(label, "");
  });
}

/**
 * `mergedLayout="line"` is ONE line whose pieces share its centre. Real cells are not plain
 * text: a space chip is an inline-flex row with a 16px glyph, a person is a flex row (avatar,
 * name), and a time with a tooltip is a 24px inline-flex pointer target. Inside a `block` value
 * the person's flex row broke onto a second line under its dot, and the taller target and the
 * chip sat on other baselines than the text and dots beside them (Regent Library rows, 375px).
 */
test('DataList mergedLayout="line" keeps every piece on one centred line', async () => {
  const screen = await render(
    <div style={{ width: "343px" }}>
      <DataList
        aria-label="Files"
        mergedLayout="line"
        columns={[
          { key: "name", header: "Name" },
          { key: "kind", header: "Kind" },
          {
            key: "space",
            header: "Space",
            render: () => (
              <span className="inline-flex max-w-full min-w-0 items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="inline-flex size-4 shrink-0"
                />
                <span data-piece className="min-w-0 truncate">
                  General
                </span>
              </span>
            ),
          },
          {
            key: "updated",
            header: "Updated",
            render: () => (
              <time
                data-piece
                className="relative inline-flex min-h-6 min-w-6 items-center justify-center"
              >
                5h ago
              </time>
            ),
          },
          {
            key: "by",
            header: "Updated by",
            render: () => (
              <span className="flex min-w-0 items-center gap-2">
                <Avatar size="sm">
                  <AvatarFallback>KM</AvatarFallback>
                </Avatar>
                <span data-piece className="min-w-0 truncate">
                  K Manoj Kumar
                </span>
              </span>
            ),
          },
          { key: "note", header: "Note", mergedRender: () => "Draft" },
        ]}
        data={[{ id: "a", name: "Deploy smoke 14-10", kind: "Page" }]}
        getRowId={(r) => r.id}
      />
    </div>,
  );
  await settle();
  await expect
    .poll(() =>
      screen.container.querySelector('[data-slot="data-list-merged"]'),
    )
    .not.toBeNull();
  const merged = screen.container.querySelector<HTMLElement>(
    '[data-slot="data-list-merged"]',
  )!;
  // A phone row (375px less its gutters): merged, not squeezed — the squeeze is the separate
  // last resort (it wraps stacked merged text; a `line` stays one line, the test below).
  expect(screen.container.querySelector("[data-squeezed]")).toBeNull();
  const centre = (el: Element) => {
    const r = el.getBoundingClientRect();
    return r.top + r.height / 2;
  };
  const pieces = [
    ...merged.querySelectorAll("[data-piece]"),
    // The dots, and the bare-text value's own box.
    ...merged.querySelectorAll(
      ':scope > * > [aria-hidden="true"], :scope > * > .truncate',
    ),
  ];
  expect(pieces.length).toBeGreaterThanOrEqual(6);
  const line = centre(merged);
  for (const piece of pieces)
    expect
      .soft(
        Math.abs(centre(piece) - line),
        `${piece.textContent} off the line's centre`,
      )
      .toBeLessThanOrEqual(1);
  // One line: no taller than its tallest piece (the 24px time target).
  expect(merged.getBoundingClientRect().height).toBeLessThanOrEqual(24.5);
});

/**
 * A squeezed phone row keeps its merged `line` on one line. A folder row (space, time, person,
 * size) next to a selection box and a row menu squeezes the table at 343px; the squeeze released
 * every descendant of the fill cell, the merged line's values included, so each wrapped inside
 * its own box — "Produc" / "t", "1w" / "ago", "25" / "MB" — in a three-line row (Regent Library,
 * 375px, after #660). The line truncates instead and never widens the table.
 */
test('DataList mergedLayout="line" stays one line in a squeezed phone row', async () => {
  const screen = await render(
    <div style={{ width: "343px" }}>
      <DataList
        aria-label="Library"
        mergedLayout="line"
        selectable
        rowActions={() => [{ label: "Rename", onSelect: () => {} }]}
        columns={[
          {
            key: "name",
            header: "Name",
            // A nowrap render pins the fill cell's min-content past the phone width, so the
            // table squeezes whatever the merged line does: the KEEP exclusion is what's tested.
            render: (row: { id: string; name: string }) => (
              <span className="whitespace-nowrap">{row.name}</span>
            ),
          },
          {
            key: "space",
            header: "Space",
            render: () => (
              <span className="inline-flex max-w-full min-w-0 items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="inline-flex size-4 shrink-0"
                />
                <span data-piece className="min-w-0 truncate">
                  Product Management
                </span>
              </span>
            ),
          },
          {
            key: "updated",
            header: "Updated",
            nowrap: true,
            render: () => (
              <time
                data-piece
                className="relative inline-flex min-h-6 min-w-6 items-center justify-center"
              >
                1w ago
              </time>
            ),
          },
          {
            key: "by",
            header: "Updated by",
            render: () => (
              <span className="flex min-w-0 items-center gap-2">
                <Avatar size="sm">
                  <AvatarFallback>KM</AvatarFallback>
                </Avatar>
                <span data-piece className="min-w-0 truncate">
                  K Manoj Kumar
                </span>
              </span>
            ),
          },
          {
            key: "size",
            header: "Size",
            nowrap: true,
            align: "end",
            render: () => (
              <span data-piece className="tabular-nums">
                25 MB
              </span>
            ),
          },
        ]}
        data={[
          { id: "a", name: "Sample Images (SALES) for the Q3 catalogue 2026" },
        ]}
        getRowId={(r) => r.id}
      />
    </div>,
  );
  await settle();
  await expect
    .poll(() =>
      screen.container.querySelector('[data-slot="data-list-merged"]'),
    )
    .not.toBeNull();
  const merged = screen.container.querySelector<HTMLElement>(
    '[data-slot="data-list-merged"]',
  )!;
  // Squeezed: the release is live, and the merged line is kept out of it.
  expect(screen.container.querySelector("[data-squeezed]")).not.toBeNull();
  const pieces = [...merged.querySelectorAll<HTMLElement>("[data-piece]")];
  expect(pieces.length).toBe(4);
  // Containment never collapses the line: it keeps a real width and shows its first value.
  expect(merged.getBoundingClientRect().width).toBeGreaterThan(150);
  expect(pieces[0]!.getBoundingClientRect().width).toBeGreaterThan(20);
  for (const piece of pieces) {
    // One text line each: never wrapped inside its own box.
    expect
      .soft(
        piece.getBoundingClientRect().height,
        `${piece.textContent} wrapped`,
      )
      .toBeLessThanOrEqual(24.5);
    expect
      .soft(getComputedStyle(piece).whiteSpace, `${piece.textContent}`)
      .toBe("nowrap");
  }
  // A figure (an end-aligned column) keeps its whole width; the text values truncate first.
  const size = pieces.find((p) => p.textContent === "25 MB")!;
  const sizeValue = [...merged.children].find((v) => v.contains(size))!;
  expect(sizeValue.scrollWidth).toBeLessThanOrEqual(
    sizeValue.clientWidth + 0.5,
  );
  expect(size.getBoundingClientRect().width).toBeGreaterThanOrEqual(
    size.scrollWidth - 0.5,
  );
  // Inside the visible line, not clipped by it; a text value absorbed the squeeze instead.
  expect(size.getBoundingClientRect().right).toBeLessThanOrEqual(
    merged.getBoundingClientRect().right + 0.5,
  );
  expect(
    pieces.some((p) => p !== size && p.scrollWidth > p.clientWidth + 0.5),
  ).toBe(true);
  expect(merged.getBoundingClientRect().height).toBeLessThanOrEqual(24.5);
  // The line fits its cell (it truncates), and the table never scrolls.
  const cell = merged.closest("td")!;
  expect(merged.getBoundingClientRect().right).toBeLessThanOrEqual(
    cell.getBoundingClientRect().right + 0.5,
  );
  const table = screen.container.querySelector("table")!;
  expect(table.parentElement!.scrollWidth).toBeLessThanOrEqual(
    table.parentElement!.clientWidth + 1,
  );
});

/**
 * The squeeze reaches INTO a custom render. A cell's own `whitespace` does not reach a render's
 * `truncate` span or a Badge's `whitespace-nowrap`, and an auto-layout table sizes each column
 * from its content's min-content — so, before the squeeze released descendants, a `block
 * truncate` primary value scrolled the table to 411px at 240px (truncation cannot happen in an
 * auto-layout cell) and two always-visible Badge columns to 336px at 320px (review round 2).
 */
const SQUEEZE_CASES: [string, () => React.ReactElement][] = [
  [
    "a truncate render in the first column",
    () => (
      <DataList
        aria-label="Invoices"
        columns={[
          {
            key: "email",
            header: "Billing email",
            render: (row) => (
              <span className="block truncate">{row.email}</span>
            ),
          },
          { key: "customer", header: "Customer" },
        ]}
        data={INVOICES}
        getRowId={(row) => row.id}
      />
    ),
  ],
  [
    "a nowrap flex render in the first column",
    () => (
      <DataList
        aria-label="Invoices"
        columns={[
          {
            key: "email",
            header: "Billing email",
            render: (row) => (
              <div className="flex items-center gap-2 whitespace-nowrap">
                <span className="size-2 shrink-0 rounded-full bg-primary" />
                <span className="truncate">{row.email}</span>
              </div>
            ),
          },
          { key: "customer", header: "Customer" },
        ]}
        data={INVOICES}
        getRowId={(row) => row.id}
      />
    ),
  ],
  [
    "two always-visible Badge columns",
    () => (
      <DataList
        aria-label="Invoices"
        columns={[
          { key: "customer", header: "Customer" },
          {
            key: "status",
            header: "Status",
            mobile: "visible",
            render: (row) => (
              <Badge variant="secondary">Awaiting approval {row.status}</Badge>
            ),
          },
          {
            key: "team",
            header: "Team",
            mobile: "visible",
            render: (row) => <Badge>{row.team}</Badge>,
          },
        ]}
        data={INVOICES}
        getRowId={(row) => row.id}
      />
    ),
  ],
  [
    "four always-visible columns",
    () => (
      <DataList
        aria-label="Invoices"
        columns={[
          { key: "customer", header: "Customer" },
          { key: "email", header: "Billing email", mobile: "visible" },
          { key: "team", header: "Team", mobile: "visible" },
          {
            key: "amount",
            header: "Amount",
            align: "end",
            mono: true,
            mobile: "visible",
          },
        ]}
        data={INVOICES}
        getRowId={(row) => row.id}
      />
    ),
  ],
];

/**
 * Widths each case is held at. A header never breaks inside a word (the squeeze once broke
 * "Products" into "Prod" / "ucts"), so four always-visible columns need their header words —
 * 245px — and are held from 320px, the narrowest phone, up.
 */
const SQUEEZE_CASE_WIDTHS: Record<string, number[]> = {
  "four always-visible columns": [320],
};

for (const [label, element] of SQUEEZE_CASES)
  for (const width of SQUEEZE_CASE_WIDTHS[label] ?? [240, 320])
    test(`DataList at ${width}px squeezes a custom render instead of scrolling — ${label}`, async () => {
      const screen = await render(
        <div style={{ width: `${width}px` }}>{element()}</div>,
      );
      await settle();
      await expectDataSurfacesContained(label, screen.container, "");
      await expectContained(label, "");
      // Every header is still there: the squeeze never hides a column.
      const headers = screen.container.querySelectorAll(
        '[data-slot="data-list"] thead th',
      );
      expect(headers.length).toBeGreaterThan(0);
      // A wrapped Badge grows to hold its label rather than clipping it (`overflow-hidden`).
      for (const badge of screen.container.querySelectorAll<HTMLElement>(
        '[data-slot="badge"]',
      ))
        expect(
          badge.scrollHeight - badge.clientHeight,
          `badge "${badge.textContent}" clips its wrapped label`,
        ).toBeLessThanOrEqual(1);
    });

/**
 * The squeeze releases TEXT, never a control. A Button is content-sized with a fixed height, so
 * when the descendant release reached it (`**:wrap-anywhere`), the table narrowed it and its label
 * wrapped inside `h-7`: 45px of text in a 26px box at 240 and 320px, 69px with a second visible
 * column, and 29px at 700px, where one long nowrap email was enough to squeeze (review round 3).
 * The release skips controls and fixed-size content and everything inside them, so a control
 * keeps its one-line min-content; the text around it still breaks, and the row grows instead.
 */
const invoiceAction = (): DataListColumn<Invoice> => ({
  key: "action",
  header: "Action",
  mobile: "visible",
  interactive: true,
  render: () => (
    <Button size="sm" variant="outline">
      View details
    </Button>
  ),
});
const nowrapEmail = (
  mobile?: DataListColumn<Invoice>["mobile"],
): DataListColumn<Invoice> => ({
  key: "email",
  header: "Billing email",
  mobile,
  render: (row) => <span className="whitespace-nowrap">{row.email}</span>,
});
const SQUEEZE_CONTROL_CASES: [string, DataListColumn<Invoice>[], boolean?][] = [
  [
    "a Button in a visible column",
    [{ key: "customer", header: "Customer" }, nowrapEmail(), invoiceAction()],
  ],
  [
    "a Button beside two other visible columns",
    [
      { key: "customer", header: "Customer" },
      nowrapEmail("visible"),
      {
        key: "status",
        header: "Status",
        mobile: "visible",
        render: (row) => <Badge variant="secondary">{row.status}</Badge>,
      },
      invoiceAction(),
    ],
  ],
  // DataList's own row-action wrapper is a <button> that HOLDS the first cell's text: it stays
  // released, so the nowrap email inside it still breaks while the Button beside it does not.
  [
    "a Button beside a clickable row's nowrap first value",
    [nowrapEmail(), { key: "customer", header: "Customer" }, invoiceAction()],
    true,
  ],
];

/** Every control (and Badge) in a table whose content spills its own box. */
function controlSpills(root: ParentNode): string[] {
  const problems: string[] = [];
  for (const control of root.querySelectorAll<HTMLElement>(
    '[data-slot="data-list"] :is(button, [data-slot="button"], [data-slot="badge"])',
  )) {
    if (
      control.scrollHeight > control.clientHeight ||
      control.scrollWidth > control.clientWidth
    )
      problems.push(
        `${describe(control)} "${control.textContent}" spills: ` +
          `${control.scrollWidth}×${control.scrollHeight} in ${control.clientWidth}×${control.clientHeight}`,
      );
  }
  return problems;
}

/**
 * A Button beside two other visible columns needs 288px of header words and kept controls once a
 * header never breaks inside a word, so it is held from 320px, the narrowest phone, up.
 */
const SQUEEZE_CONTROL_WIDTHS: Record<string, number[]> = {
  "a Button beside two other visible columns": [320, 700],
};

for (const [label, columns, clickable] of SQUEEZE_CONTROL_CASES)
  for (const width of SQUEEZE_CONTROL_WIDTHS[label] ?? [240, 320, 700])
    for (const dir of ["ltr", "rtl"] as const)
      test(`DataList at ${width}px squeezes text around a control, never the control — ${label}, ${dir}`, async () => {
        if (dir === "rtl") document.documentElement.setAttribute("dir", "rtl");
        try {
          const screen = await render(
            <div style={{ width: `${width}px` }}>
              <DataList
                aria-label="Invoices"
                columns={columns}
                data={INVOICES}
                getRowId={(row) => row.id}
                onRowClick={clickable ? () => {} : undefined}
              />
            </div>,
          );
          await settle();
          // Merged into the fill cell (or the fill cell itself), the long nowrap email forces the
          // squeeze at phone widths. At 700px a mergeable email is a FIT column that holds it on
          // one line, so nothing needs squeezing there.
          const squeezable = width < 700 || columns[1]?.mobile === "visible";
          if (squeezable)
            await expect
              .poll(() =>
                screen.container
                  .querySelector('[data-slot="data-list"]')
                  ?.hasAttribute("data-squeezed"),
              )
              .toBe(true);
          // Both hold at once: the controls keep their label inside their box, and the table
          // still does not scroll — the rows grow taller instead.
          await expect
            .poll(() => controlSpills(screen.container), {
              message: `${label} @${width} ${dir}: ${controlSpills(screen.container).join("; ")}`,
            })
            .toEqual([]);
          await expectDataSurfacesContained(
            `${label} @${width} ${dir}`,
            screen.container,
            "",
          );
          // The squeeze still reached the text beside the control.
          const email = screen.container.querySelector<HTMLElement>(
            '[data-slot="data-list"] tbody span.whitespace-nowrap',
          )!;
          if (squeezable)
            expect(getComputedStyle(email).overflowWrap).toBe("anywhere");
        } finally {
          document.documentElement.removeAttribute("dir");
        }
      });

/**
 * The squeeze across everything a cell can hold (review round 4). Round 3 keyed the "keep it whole"
 * exclusion on tags, roles and slots, so `<a className={buttonVariants()}>` — the documented
 * link-as-button — carried none of them and wrapped inside its `h-7` box; `badgeVariants()` on an
 * anchor never got the Badge's `h-auto`; a Kbd inherited the cell's `wrap-anywhere` and broke `⌘K`
 * in two; a Chip's fixed `h-7` spilled its wrapped label. And the kept cases that are really TEXT
 * — a link-variant Button, EditableCell's display — stopped spilling but scrolled the table
 * sideways (394 and 416px in 240). Each render sits in the LAST visible column beside a long
 * nowrap email that forces the squeeze, where a Checkbox's or Switch's 24px target also used to
 * poke past the table and scroll it (10px and 3px).
 *
 * Two assertions, together: no text leaves any box it sits in (measured from the text's own line
 * rects, so a hit-area pseudo-element cannot fake a spill), and the table container does not
 * scroll.
 */
const SQUEEZE_NAME = "Ada Lovelace-Byron of the Analytical Engine Society";
const SQUEEZE_CONTENT: [string, () => React.ReactNode][] = [
  [
    "a Button",
    () => (
      <Button size="sm" variant="outline">
        View details
      </Button>
    ),
  ],
  [
    "an anchor wearing buttonVariants",
    () => (
      <a
        href="#"
        className={buttonVariants({ variant: "outline", size: "sm" })}
      >
        View invoice details
      </a>
    ),
  ],
  [
    "an anchor wearing badgeVariants",
    () => (
      <a href="#" className={badgeVariants({ variant: "secondary" })}>
        {SQUEEZE_NAME}
      </a>
    ),
  ],
  ["a Badge", () => <Badge variant="secondary">{SQUEEZE_NAME}</Badge>],
  [
    "a link Button rendered as an anchor",
    () => (
      <Button variant="link" render={<a href="#" />} nativeButton={false}>
        {SQUEEZE_NAME}
      </Button>
    ),
  ],
  [
    "a native link Button",
    () => <Button variant="link">{SQUEEZE_NAME}</Button>,
  ],
  [
    "an anchor wearing the link buttonVariants",
    () => (
      <a href="#" className={buttonVariants({ variant: "link" })}>
        {SQUEEZE_NAME}
      </a>
    ),
  ],
  [
    "an EditableCell",
    () => (
      <EditableCell value={SQUEEZE_NAME} onCommit={() => {}} label="Name" />
    ),
  ],
  [
    "an anchor wearing toggleVariants",
    () => (
      <a
        href="#"
        className={toggleVariants({ variant: "outline", size: "sm" })}
      >
        Pin this row
      </a>
    ),
  ],
  ["a Toggle", () => <Toggle size="sm">Pin row</Toggle>],
  [
    "an anchor wearing navigationMenuTriggerStyle",
    () => (
      <a href="#" className={navigationMenuTriggerStyle()}>
        Open page
      </a>
    ),
  ],
  [
    "a span wearing stepperNodeVariants",
    () => <span className={stepperNodeVariants({ size: "sm" })}>100</span>,
  ],
  ["a Chip", () => <Chip>{SQUEEZE_NAME}</Chip>],
  [
    "a TagGroup",
    () => (
      <TagGroup aria-label="Tags">
        <Tag>{SQUEEZE_NAME}</Tag>
        <Tag>Finance</Tag>
      </TagGroup>
    ),
  ],
  [
    "a ToolCallChip",
    () => <ToolCallChip label={SQUEEZE_NAME} meta="3 rows in 495ms" />,
  ],
  [
    "an Avatar and a Kbd beside text",
    () => (
      <span className="flex items-center gap-1">
        <Avatar className="size-6">
          <AvatarFallback>AL</AvatarFallback>
        </Avatar>
        <Kbd>⌘K</Kbd>
        {SQUEEZE_NAME}
      </span>
    ),
  ],
  // Directly in the cell, so it inherits the squeezed cell's `whitespace-normal` and
  // `wrap-anywhere`. (Inside a consumer's own flex row, an unsqueezed Kbd with a space in it
  // shrinks to its `min-w-5` and wraps anywhere — upstream Kbd's own behaviour, not DataList's.)
  ["a Kbd", () => <Kbd>Ctrl K</Kbd>],
  ["a Checkbox", () => <Checkbox aria-label="Pick" />],
  ["a Switch", () => <Switch aria-label="Active" />],
  [
    "a role=button span",
    () => (
      <span role="button" tabIndex={0}>
        {SQUEEZE_NAME}
      </span>
    ),
  ],
  ["a plain link", () => <a href="#">{SQUEEZE_NAME}</a>],
];

/** Every line of text in a table body that leaves a box it sits in, up to its cell. */
function textSpills(root: ParentNode): string[] {
  const problems: string[] = [];
  for (const body of root.querySelectorAll('[data-slot="data-list"] tbody')) {
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent?.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const lines = Array.from(range.getClientRects());
      for (
        let box = node.parentElement;
        box && box.tagName !== "TD";
        box = box.parentElement
      ) {
        // A visually-hidden label is clipped to 1px on purpose.
        if (
          getComputedStyle(box).position === "absolute" &&
          box.getBoundingClientRect().width <= 1
        )
          break;
        const rect = box.getBoundingClientRect();
        for (const line of lines)
          if (
            line.top < rect.top - 1 ||
            line.bottom > rect.bottom + 1 ||
            line.left < rect.left - 1 ||
            line.right > rect.right + 1
          )
            problems.push(
              `${describe(box)} "${node.textContent.slice(0, 16)}": a line at ` +
                `${line.left.toFixed(0)}..${line.right.toFixed(0)} × ${line.top.toFixed(0)}..${line.bottom.toFixed(0)} ` +
                `leaves ${rect.left.toFixed(0)}..${rect.right.toFixed(0)} × ${rect.top.toFixed(0)}..${rect.bottom.toFixed(0)}`,
            );
      }
    }
  }
  return [...new Set(problems)];
}

for (const [label, content] of SQUEEZE_CONTENT)
  for (const width of [240, 320, 700])
    for (const dir of ["ltr", "rtl"] as const)
      test(`DataList at ${width}px squeezes ${label} without a spill or a scroll, ${dir}`, async () => {
        if (dir === "rtl") document.documentElement.setAttribute("dir", "rtl");
        try {
          const screen = await render(
            <div style={{ width: `${width}px` }}>
              <DataList
                aria-label="Invoices"
                columns={[
                  nowrapEmail(),
                  {
                    key: "x",
                    // One letter, so a lone control's cell is as narrow as the control itself.
                    header: "X",
                    mobile: "visible",
                    interactive: true,
                    render: content,
                  },
                ]}
                data={INVOICES}
                getRowId={(row) => row.id}
              />
            </div>,
          );
          await settle();
          // 240 and 320px are squeezed by the long email; 700px may not be, and must hold too.
          if (width < 700)
            await expect
              .poll(() =>
                screen.container
                  .querySelector('[data-slot="data-list"]')
                  ?.hasAttribute("data-squeezed"),
              )
              .toBe(true);
          await expect
            .poll(() => textSpills(screen.container), {
              message: `${label} @${width} ${dir}: ${textSpills(screen.container).join("; ")}`,
            })
            .toEqual([]);
          await expectDataSurfacesContained(
            `${label} @${width} ${dir}`,
            screen.container,
            "",
          );
        } finally {
          document.documentElement.removeAttribute("dir");
        }
      });

/**
 * The one case the squeeze cannot fit, asserted AS the exception so the docs' sentence stays true:
 * a control is kept on one line, so a control whose label alone is wider than the container
 * leaves the table nothing to squeeze. It scrolls — and the Button still holds its label.
 */
for (const dir of ["ltr", "rtl"] as const)
  test(`DataList keeps a Button wider than its container whole, and only then scrolls, ${dir}`, async () => {
    if (dir === "rtl") document.documentElement.setAttribute("dir", "rtl");
    try {
      const screen = await render(
        <div style={{ width: "240px" }}>
          <DataList
            aria-label="Invoices"
            columns={[
              { key: "customer", header: "Customer" },
              {
                key: "x",
                header: "Action",
                mobile: "visible",
                interactive: true,
                render: () => (
                  <Button size="sm" variant="outline">
                    Download the full remittance advice for this invoice
                  </Button>
                ),
              },
            ]}
            data={INVOICES}
            getRowId={(row) => row.id}
          />
        </div>,
      );
      await settle();
      const container = screen.container.querySelector<HTMLElement>(
        '[data-slot="table-container"]',
      )!;
      const button = screen.container.querySelector<HTMLElement>(
        '[data-slot="data-list"] tbody [data-slot="button"]',
      )!;
      await expect.poll(() => controlSpills(screen.container)).toEqual([]);
      expect(button.getBoundingClientRect().width).toBeGreaterThan(240);
      expect(container.scrollWidth).toBeGreaterThan(container.clientWidth);
    } finally {
      document.documentElement.removeAttribute("dir");
    }
  });

test("a mono first column's merged values wrap in their own face (compiled CSS)", async () => {
  const screen = await render(
    <div style={{ width: "320px" }}>{DATA_LIST_CASES[0]![1]()}</div>,
  );
  await expect
    .poll(() =>
      screen.container.querySelector('[data-slot="data-list-merged"]'),
    )
    .not.toBeNull();
  const [email] = Array.from(
    screen.container.querySelector('[data-slot="data-list-merged"]')!.children,
  ) as HTMLElement[];
  const style = getComputedStyle(email!);
  expect({
    whiteSpace: style.whiteSpace,
    overflowWrap: style.overflowWrap,
    mono: style.fontFamily.includes("Mono"),
  }).toEqual({ whiteSpace: "normal", overflowWrap: "anywhere", mono: false });
});

/**
 * The pager's promise holds for any page count, not just the two-digit one the previews use: a
 * three-, four- or five-digit page number widens every numbered slot and the "Page N of M" position, so
 * the layout the width alone picks can still overflow. Each count is swept at the widths that
 * matter — the 200px floor, the 204px a 320px viewport's docs preview leaves, and each layout's
 * threshold — in both writing directions.
 */
const PAGER_COUNTS: { label: string; page: number; total: number }[] = [
  { label: "83 pages", page: 6, total: 1_234 },
  // Three digits: a 100–999-page count widens the compact list's last slot past 32px.
  { label: "100 pages", page: 3, total: 1_500 },
  { label: "999 pages", page: 50, total: 14_985 },
  { label: "8229 pages", page: 8_000, total: 123_435 },
  { label: "10000 pages", page: 1_000, total: 150_000 },
  { label: "82305 pages", page: 80_000, total: 1_234_567 },
];

for (const { label, page, total } of PAGER_COUNTS)
  for (const width of [200, 204, 240, 270, 320, 479, 480, 800])
    for (const dir of ["ltr", "rtl"] as const) {
      test(`DataListPager fits a ${width}px container — ${label}, ${dir}`, async () => {
        if (dir === "rtl") document.documentElement.setAttribute("dir", "rtl");
        try {
          const screen = await render(
            <div style={{ width: `${width}px` }}>
              <DataListPager
                page={page}
                pageSize={15}
                total={total}
                onPageChange={() => {}}
                onPageSizeChange={() => {}}
              />
            </div>,
          );
          const pager = screen.container.querySelector<HTMLElement>(
            '[data-slot="data-list-pager"]',
          )!;
          if (total === 1_234) {
            const expected =
              width >= 480 ? "full" : width >= 240 ? "compact" : "minimal";
            await expect
              .poll(() => pager.getAttribute("data-layout"))
              .toBe(expected);
          }
          await expectDataSurfacesContained(
            `pager@${width} ${label} ${dir}`,
            screen.container,
            "",
          );
          // Both ends are always reachable — the clipped Next was the defect.
          for (const name of ["Go to previous page", "Go to next page"])
            expect(
              pager.querySelector(`[aria-label="${name}"]`),
              `${name} at ${width}px`,
            ).not.toBeNull();
          // Whatever the layout shows, the position is always there in full for assistive tech.
          const pages = Math.ceil(total / 15);
          const current = Math.min(page, pages);
          const position = pager.querySelector(
            '[data-slot="data-list-pager-position"]',
          );
          if (position)
            expect(
              position.querySelector(".sr-only")?.textContent ??
                position.textContent,
            ).toBe(`Page ${current} of ${pages}`);
          else
            expect(
              pager.querySelector(`[aria-label="Go to page ${current}"]`),
            ).not.toBeNull();
        } finally {
          document.documentElement.removeAttribute("dir");
        }
      });
    }

/**
 * The fit is re-taken on EVERY change that moves the page list, not only on a width the table's
 * column hook would notice (review round 4). That hook ignores changes of 1px or less (a guard
 * against revelation re-firing itself), so a 100-page pager resized 242 → 241px kept the compact
 * list with Next 0.36px outside, and 0.86px at 240.5px. And content that widens with no width
 * change at all — a web font swapping in, letter-spacing — was never re-measured: 0.4px of
 * letter-spacing left an item 0.56px outside at 242px (1px here, so the fixture overflows
 * whatever the host's font metrics).
 */
function mountPager(width: string) {
  return render(
    <div style={{ width }}>
      <DataListPager
        page={3}
        pageSize={15}
        total={1_500}
        onPageChange={() => {}}
        onPageSizeChange={() => {}}
      />
    </div>,
  );
}

for (const dir of ["ltr", "rtl"] as const) {
  test(`DataListPager re-fits on a sub-pixel resize: 242 → 241 → 240.5px, 100 pages, ${dir}`, async () => {
    if (dir === "rtl") document.documentElement.setAttribute("dir", "rtl");
    try {
      const screen = await mountPager("242px");
      const host = screen.container.firstElementChild as HTMLElement;
      for (const width of ["242px", "241px", "240.5px"]) {
        host.style.width = width;
        await settle();
        await expectDataSurfacesContained(
          `pager@${width} ${dir}`,
          screen.container,
          "",
        );
      }
    } finally {
      document.documentElement.removeAttribute("dir");
    }
  });

  for (const [label, rule] of [
    ["1px of letter-spacing", "letter-spacing: 1px !important"],
    ["a wider font swapped in", "font-family: Verdana, monospace !important"],
  ] as const)
    test(`DataListPager re-fits when its content widens at a fixed width — ${label}, ${dir}`, async () => {
      if (dir === "rtl") document.documentElement.setAttribute("dir", "rtl");
      try {
        const screen = await mountPager("242px");
        const pager = screen.container.querySelector<HTMLElement>(
          '[data-slot="data-list-pager"]',
        )!;
        await expect
          .poll(() => pager.getAttribute("data-layout"))
          .toBe("compact");
        await expectDataSurfacesContained(
          `pager@242 ${dir}`,
          screen.container,
          "",
        );
        // The width does not move; only the page list's own content does — a stylesheet
        // arriving, as a web font's metrics do, with no React render and no resize of the pager.
        const sheet = document.createElement("style");
        // Scoped to the page list: the range and the rows-per-page line are the pager's
        // documented unbreakable floor, not what this case measures.
        sheet.textContent = `[data-slot="data-list-pager-nav"] * { ${rule} }`;
        document.head.append(sheet);
        onTestFinished(() => sheet.remove());
        await settle();
        await expectDataSurfacesContained(
          `pager@242 ${label} ${dir}`,
          screen.container,
          "",
        );
      } finally {
        document.documentElement.removeAttribute("dir");
      }
    });
}

/**
 * Re-fitting on every resize must still settle. The pager's width can depend on its own layout —
 * a pager in a shrink-to-fit host narrows when it steps down — so each case waits for the layout
 * to land and then watches the subtree for 20 frames: a pager that oscillated between two layouts
 * would keep rewriting it.
 */
for (const [label, hostStyle] of [
  ["a shrink-to-fit host", { display: "inline-block", maxWidth: "242px" }],
  ["a 240.5px host", { width: "240.5px" }],
  ["a 241px host", { width: "241px" }],
  ["a 479.5px host", { width: "479.5px" }],
] as const)
  test(`DataListPager settles in ${label} and never oscillates`, async () => {
    const screen = await render(
      <div style={hostStyle}>
        <DataListPager
          page={3}
          pageSize={15}
          total={1_500}
          onPageChange={() => {}}
          onPageSizeChange={() => {}}
        />
      </div>,
    );
    const pager = screen.container.querySelector<HTMLElement>(
      '[data-slot="data-list-pager"]',
    )!;
    for (let frame = 0; frame < 5; frame++) await settle();
    let mutations = 0;
    const observer = new MutationObserver((records) => {
      mutations += records.length;
    });
    observer.observe(pager, {
      attributes: true,
      childList: true,
      subtree: true,
    });
    for (let frame = 0; frame < 20; frame++) await settle();
    observer.disconnect();
    expect(mutations, `${label}: the pager kept re-laying itself out`).toBe(0);
    await expectDataSurfacesContained(
      `pager in ${label}`,
      screen.container,
      "",
    );
  });

test("DataListPager steps down a layout for a long page count, and back up when it has room", async () => {
  const screen = await render(
    <div style={{ width: "260px" }}>
      <DataListPager
        page={80_000}
        pageSize={15}
        total={1_234_567}
        onPageChange={() => {}}
        onPageSizeChange={() => {}}
      />
    </div>,
  );
  const pager = screen.container.querySelector<HTMLElement>(
    '[data-slot="data-list-pager"]',
  )!;
  await expect.poll(() => pager.getAttribute("data-layout")).not.toBe("full");
  await expectDataSurfacesContained("pager 480 five digits", pager, "");
  // At 200px only the short position fits; it keeps the whole sentence for assistive tech.
  (pager.parentElement as HTMLElement).style.width = "200px";
  await expect
    .poll(() =>
      pager
        .querySelector('[data-slot="data-list-pager-position"]')
        ?.hasAttribute("data-short"),
    )
    .toBe(true);
  const position = pager.querySelector(
    '[data-slot="data-list-pager-position"]',
  )!;
  expect(position.querySelector(".sr-only")?.textContent).toBe(
    "Page 80000 of 82305",
  );
  expect(position.querySelector('[aria-hidden="true"]')?.textContent).toBe(
    "80000 / 82305",
  );
  await expectDataSurfacesContained("pager 200 five digits", pager, "");
  // Room again: the verdict is re-taken for the new width, so the full list returns.
  (pager.parentElement as HTMLElement).style.width = "1200px";
  await expect.poll(() => pager.getAttribute("data-layout")).toBe("full");
  await expectDataSurfacesContained("pager 1200 five digits", pager, "");
});

test("DataGrid at 320px: merged values under a mono first column do not scroll the grid", async () => {
  const gridColumns: DataGridColumn<Invoice>[] = [
    { key: "ref", header: "Invoice", mono: true },
    { key: "customer", header: "Customer" },
    { key: "email", header: "Billing email" },
    { key: "team", header: "Team" },
    { key: "amount", header: "Amount", align: "end" },
  ];
  const screen = await render(
    <div style={{ width: "320px" }}>
      <DataGrid
        aria-label="Invoices"
        columns={gridColumns}
        data={INVOICES}
        getRowId={(row) => row.id}
        columnPicker={false}
      />
    </div>,
  );
  await expect
    .poll(() =>
      screen.container.querySelector('[data-slot="data-grid-merged"]'),
    )
    .not.toBeNull();
  const container = screen.container.querySelector<HTMLElement>(
    '[data-slot="grid-viewport"]',
  )!;
  await expect
    .poll(() => container.scrollWidth - container.clientWidth)
    .toBeLessThanOrEqual(1);
});

/**
 * One header treatment. A sortable header's label is a ghost `sm` Button, which brings `text-xs`
 * and used to add `text-muted-foreground`; a plain header is upstream `TableHead` — `text-sm
 * font-medium text-foreground`. Side by side in one row they read as two different tables.
 */
async function headerTreatments(root: HTMLElement) {
  const sortable = root.querySelector<HTMLElement>(
    '[data-slot="data-table-sort"]',
  )!;
  const plain = [...root.querySelectorAll<HTMLElement>("th")].find(
    (th) => !th.querySelector("button, [role=checkbox]"),
  )!;
  const read = (element: HTMLElement) => {
    const style = getComputedStyle(element);
    return {
      fontSize: style.fontSize,
      fontWeight: style.fontWeight,
      color: style.color,
      lineHeight: style.lineHeight,
    };
  };
  return { sortable: read(sortable), plain: read(plain) };
}

test("DataList: sortable and plain headers share one type and ink", async () => {
  const screen = await render(
    <DataList
      aria-label="Invoices"
      columns={[
        { key: "ref", header: "Invoice", sortable: true },
        { key: "customer", header: "Customer" },
      ]}
      data={INVOICES}
      getRowId={(row) => row.id}
    />,
  );
  const { sortable, plain } = await headerTreatments(screen.container);
  expect(sortable).toEqual(plain);
  expect(plain.fontSize).toBe("14px");
});

test("DataGrid: sortable and plain headers share one type and ink", async () => {
  const screen = await render(
    <DataGrid
      aria-label="Invoices"
      columns={[
        { key: "ref", header: "Invoice", sortable: true },
        { key: "customer", header: "Customer" },
      ]}
      data={INVOICES}
      getRowId={(row) => row.id}
    />,
  );
  const { sortable, plain } = await headerTreatments(screen.container);
  expect(sortable).toEqual(plain);
});

/**
 * A sortable header's LABEL lines up with its column's values, like a plain header's does. The
 * sort control is a ghost Button whose padding and border sat inside the cell's own padding, so
 * the label started ~5px after the values below it (review round 2: header x=38, value x=33). A
 * start column compares text starts, an end column text ends — its direction glyph leads, outside
 * the text run, so the label's end is the button's content end. The label also keeps the plain
 * header's vertical position (the glyph must never become the baseline).
 */
function firstTextRect(element: Element): DOMRect {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) =>
      node.textContent!.trim() &&
      !(node.parentElement?.closest(".sr-only, [aria-hidden=true]") ?? null)
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT,
  });
  const text = walker.nextNode();
  expect(text, `no text in ${describe(element)}`).not.toBeNull();
  const range = document.createRange();
  range.selectNodeContents(text!);
  return range.getBoundingClientRect();
}

/** Each header as `label: edge offset, vertical offset from a plain header` (px). */
function headerOffsets(root: HTMLElement): string[] {
  const table = root.querySelector("table")!;
  const heads = [...table.querySelectorAll("thead th")];
  const cells = [...table.querySelectorAll("tbody tr:first-child td")];
  const plainHead = heads.find((th) => !th.querySelector("button"))!;
  const plainTop = firstTextRect(plainHead).top;
  return heads.map((th, index) => {
    const head = firstTextRect(th);
    const cell = firstTextRect(cells[index]!);
    // Compare the edge the column aligns to: its inline START or END, which swap sides in RTL.
    const end = th.className.includes("text-end");
    const rtl = getComputedStyle(th).direction === "rtl";
    const edge = end !== rtl ? head.right - cell.right : head.left - cell.left;
    // Whole pixels, and `0` for `-0`: a sub-pixel is rounding, not misalignment.
    const px = (value: number) => Math.round(value) || 0;
    // The glyph (and a multi-sort ordinal) never sits on the label.
    const glyph = th
      .querySelector('[data-slot="data-table-sort-glyph"]')
      ?.getBoundingClientRect();
    const overlaps =
      glyph &&
      glyph.width > 0 &&
      glyph.left < head.right - 0.5 &&
      glyph.right > head.left + 0.5;
    return `${th.textContent}: edge ${px(edge)}, top ${px(head.top - plainTop)}${overlaps ? ", glyph overlaps label" : ""}`;
  });
}

const ALIGN_COLUMNS = [
  { key: "ref", header: "Invoice", sortable: true },
  { key: "customer", header: "Customer" },
  { key: "amount", header: "Amount", align: "end" as const, sortable: true },
];
const ALIGNED = [
  "Invoice: edge 0, top 0",
  "Customer: edge 0, top 0",
  "Amount: edge 0, top 0",
];

test("DataGrid: a multi-key sort's ordinal never sits on an end column's label", async () => {
  const screen = await render(
    <div style={{ width: "900px" }}>
      <DataGrid
        aria-label="Invoices"
        columns={ALIGN_COLUMNS}
        data={INVOICES}
        getRowId={(row) => row.id}
        columnPicker={false}
        sort={[
          { key: "ref", direction: "asc" },
          { key: "amount", direction: "desc" },
        ]}
        // Sortable headers (a controlled sort with no `onSortChange` is read-only, D24).
        onSortChange={() => {}}
      />
    </div>,
  );
  await settle();
  expect(headerOffsets(screen.container)).toEqual([
    "Invoice1: edge 0, top 0",
    "Customer: edge 0, top 0",
    "Amount2: edge 0, top 0",
  ]);
});

for (const sort of [null, { key: "amount", direction: "desc" as const }])
  for (const dir of ["ltr", "rtl"] as const) {
    const label = `${sort ? "sorted" : "unsorted"}, ${dir}`;
    test(`DataList: a sortable header's label lines up with its values (${label})`, async () => {
      if (dir === "rtl") document.documentElement.setAttribute("dir", "rtl");
      try {
        const screen = await render(
          <div style={{ width: "900px" }}>
            <DataList
              aria-label="Invoices"
              columns={ALIGN_COLUMNS}
              data={INVOICES}
              getRowId={(row) => row.id}
              sort={sort}
            />
          </div>,
        );
        await settle();
        expect(headerOffsets(screen.container)).toEqual(ALIGNED);
      } finally {
        document.documentElement.removeAttribute("dir");
      }
    });
    test(`DataGrid: a sortable header's label lines up with its values (${label})`, async () => {
      if (dir === "rtl") document.documentElement.setAttribute("dir", "rtl");
      try {
        const screen = await render(
          <div style={{ width: "900px" }}>
            <DataGrid
              aria-label="Invoices"
              columns={ALIGN_COLUMNS}
              data={INVOICES}
              getRowId={(row) => row.id}
              columnPicker={false}
              {...(sort ? { sort: [sort] } : {})}
            />
          </div>,
        );
        await settle();
        expect(headerOffsets(screen.container)).toEqual(ALIGNED);
      } finally {
        document.documentElement.removeAttribute("dir");
      }
    });
  }

/**
 * Fill and fit (VegaStack web app, 14-10-2026). One unbroken 170-character product name squeezed EVERY cell
 * and header, so the headers read "Prod" / "ucts", "Un" / "it", "famil" / "y". The primary column
 * is the fill column now — it takes the leftover width, wraps anywhere and clamps at two lines —
 * and every other column is content-sized on one line, its header too, at phone, tablet and
 * desktop widths, without a horizontal scroll.
 */
const FILL_NAME = "X".repeat(170);
interface FillRow {
  id: string;
  name: string;
  unit: string;
  family: string;
  updated: string;
}
const FILL_ROWS: FillRow[] = [
  {
    id: "a",
    name: FILL_NAME,
    unit: "Pieces",
    family: "Downlights",
    updated: "2 days ago",
  },
  {
    id: "b",
    name: "Short name",
    unit: "Metres",
    family: "Track",
    updated: "5 minutes ago",
  },
];
for (const width of [375, 768, 1280])
  test(`DataList at ${width}px: one unbroken value never breaks a header or a fit cell`, async () => {
    const screen = await render(
      <div style={{ width: `${width}px` }}>
        <DataList
          aria-label="Products"
          columns={[
            { key: "name", header: "Products", sortable: true },
            { key: "unit", header: "Unit", sortable: true, minWidth: 64 },
            { key: "family", header: "Product family", minWidth: 96 },
            { key: "updated", header: "Last updated", minWidth: 96 },
          ]}
          data={FILL_ROWS}
          getRowId={(row) => row.id}
        />
      </div>,
    );
    await settle();
    await expectDataSurfacesContained(`fill @${width}`, screen.container, "");
    const table = screen.container.querySelector<HTMLElement>(
      '[data-slot="data-list"]',
    )!;
    // No column ever strains: fit cells and headers keep their one line.
    expect(table.hasAttribute("data-strained")).toBe(false);
    // The most lines any one text node in the element spans.
    const lineCount = (element: Element) => {
      let most = 0;
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent?.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(node);
        most = Math.max(
          most,
          new Set(
            Array.from(range.getClientRects()).map((rect) =>
              Math.round(rect.top),
            ),
          ).size,
        );
      }
      return most;
    };
    for (const head of table.querySelectorAll("thead th"))
      expect(lineCount(head), `header "${head.textContent}"`).toBe(1);
    for (const row of table.querySelectorAll("tbody tr")) {
      const [fill, ...fit] = Array.from(row.querySelectorAll("td"));
      for (const cell of fit)
        expect(lineCount(cell), `cell "${cell.textContent}"`).toBe(1);
      // The fill value clamps at two lines; the rest is in its tooltip.
      const clamp = fill!.querySelector<HTMLElement>(
        '[data-slot="truncated-text"]',
      )!;
      expect(clamp.getBoundingClientRect().height).toBeLessThanOrEqual(
        2 * parseFloat(getComputedStyle(clamp).lineHeight) + 1,
      );
    }
    // The fill column takes the room the fit columns leave.
    const [fillHead, ...fitHeads] = Array.from(
      table.querySelectorAll<HTMLElement>("thead th"),
    );
    for (const head of fitHeads)
      expect(fillHead!.offsetWidth).toBeGreaterThan(head.offsetWidth);
  });

/**
 * Many under-budgeted fit columns: the merge rung takes as many columns as the measured deficit
 * needs in one step, so 60 of them never take 60 synchronous updates (React stops at 50).
 */
test("DataList merges many under-budgeted columns in one step, without an update loop", async () => {
  const errors = vi.spyOn(console, "error").mockImplementation(() => {});
  try {
    const columns: DataListColumn<Record<string, string>>[] = [
      { key: "name", header: "Name" },
      ...Array.from({ length: 60 }, (_, index) => ({
        key: `c${index}`,
        header: `C${index}`,
        minWidth: 4,
      })),
    ];
    const row: Record<string, string> = { id: "a", name: "Row" };
    for (let index = 0; index < 60; index++) row[`c${index}`] = "wide value";
    const screen = await render(
      <div style={{ width: "375px" }}>
        <DataList
          aria-label="Many"
          columns={columns}
          data={[row]}
          getRowId={(r) => r.id!}
        />
      </div>,
    );
    await settle();
    await expectDataSurfacesContained("many columns", screen.container, "");
    expect(
      errors.mock.calls.some((call) =>
        String(call[0]).includes("Maximum update depth"),
      ),
    ).toBe(false);
  } finally {
    errors.mockRestore();
  }
});

/**
 * The current breadcrumb step shortens with an ellipsis and keeps its full name in a tooltip,
 * however long and unbroken, and never pushes the header sideways.
 */
test("BreadcrumbTrail truncates a long unbroken current step inside a 375px header", async () => {
  const screen = await render(
    <div style={{ width: "375px", display: "flex" }}>
      <BreadcrumbTrail
        className="min-w-0 flex-1"
        steps={[
          { label: "Products", href: "#" },
          { label: "Downlights", href: "#" },
          { label: FILL_NAME },
        ]}
      />
    </div>,
  );
  await settle();
  const nav = screen.container.querySelector<HTMLElement>(
    '[data-slot="breadcrumb-trail"]',
  )!;
  expect(nav.scrollWidth).toBeLessThanOrEqual(nav.clientWidth + 1);
  expect(nav.getBoundingClientRect().right).toBeLessThanOrEqual(
    screen.container.firstElementChild!.getBoundingClientRect().right + 1,
  );
  const current = nav.querySelector<HTMLElement>(
    '[data-current] [data-slot="truncated-text"]',
  )!;
  expect(current.scrollWidth).toBeGreaterThan(current.clientWidth);
  expect(getComputedStyle(current).textOverflow).toBe("ellipsis");
});

/** A long unbroken page title wraps inside its header rather than widening the page. */
test("PageHeader wraps a long unbroken title inside a 375px page", async () => {
  const screen = await render(
    <div style={{ width: "375px" }}>
      <PageHeader title={FILL_NAME} titleLines="none" />
    </div>,
  );
  await settle();
  const header = screen.container.querySelector<HTMLElement>(
    '[data-slot="page-header"]',
  )!;
  const title = header.querySelector<HTMLElement>(
    '[data-slot="page-header-title"]',
  )!;
  expect(header.scrollWidth).toBeLessThanOrEqual(header.clientWidth + 1);
  expect(title.getBoundingClientRect().right).toBeLessThanOrEqual(
    header.getBoundingClientRect().right + 1,
  );
});

test("DataList squeezes only when revelation alone cannot fit the table", async () => {
  // A first column whose own one-line value is wider than the whole container: revelation has
  // nothing left to move, so the table squeezes (every cell may break) instead of scrolling.
  const wideFirst: DataListColumn<Invoice>[] = [
    { key: "email", header: "Billing email", mono: true },
    { key: "customer", header: "Customer" },
  ];
  const narrow = await render(
    <div style={{ width: "240px" }}>
      <DataList
        aria-label="Squeezed"
        columns={wideFirst}
        data={INVOICES}
        getRowId={(row) => row.id}
      />
    </div>,
  );
  const table = () =>
    narrow.container.querySelector<HTMLElement>('[data-slot="data-list"]')!;
  await expect.poll(() => table().hasAttribute("data-squeezed")).toBe(true);
  await expectDataSurfacesContained("squeezed", narrow.container, "");
  await narrow.unmount();

  // The same columns with room to spare keep their one-line posture: no squeeze.
  const wide = await render(
    <div style={{ width: "1200px" }}>
      <DataList
        aria-label="Roomy"
        columns={wideFirst}
        data={INVOICES}
        getRowId={(row) => row.id}
      />
    </div>,
  );
  const roomy = wide.container.querySelector<HTMLElement>(
    '[data-slot="data-list"]',
  )!;
  await settle();
  await settle();
  expect(roomy.hasAttribute("data-squeezed")).toBe(false);
  expect(getComputedStyle(roomy.querySelector("td")!).whiteSpace).toBe(
    "nowrap",
  );
});

/**
 * Transcript (DS-49), on compiled layout at the file's 320px. The sweep proves the `transcript`
 * fixture reflows and that its seek buttons meet the 24px floor; it cannot see WHERE the list
 * scrolled to. This fixture mounts mid-recording (`currentTime` 16s, the third line), so the
 * engine's start position and follow's `scrollToMessage(…, { align: "center" })` both run on
 * mount — and the current line must end up centred in the list, with every line wrapping inside
 * it rather than pushing it sideways. With the engine's `content-visibility: auto` left on the
 * rows, the centring missed by a row or more (estimated heights), which is why rows opt out.
 */
test("transcript at 320px: lines wrap inside the list and the current line is centred", async () => {
  const fixture = (Preview as Record<string, () => React.ReactNode>).transcript;
  expect(
    fixture,
    "transcript is not exported by the preview barrel",
  ).toBeTypeOf("function");
  const Fixture = () => <>{fixture!()}</>;
  const screen = await render(<Fixture />);
  await settle();
  const viewport = screen.container.querySelector<HTMLElement>(
    '[data-slot="transcript-list"] [data-slot="message-scroller-viewport"]',
  )!;
  expect(viewport, "the transcript list mounted no viewport").not.toBeNull();
  expect(
    viewport.scrollWidth,
    `the list scrolls sideways: scrollWidth ${viewport.scrollWidth} > clientWidth ${viewport.clientWidth}`,
  ).toBeLessThanOrEqual(viewport.clientWidth);
  for (const row of viewport.querySelectorAll<HTMLElement>(
    '[data-slot="transcript-segment"]',
  )) {
    expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth + 1);
  }
  const current = viewport.querySelector<HTMLElement>('[aria-current="true"]');
  expect(current, "no current line at 16s").not.toBeNull();
  await expect
    .poll(() => {
      const v = viewport.getBoundingClientRect();
      const r = current!.getBoundingClientRect();
      return Math.round(
        Math.abs(r.top + r.height / 2 - (v.top + v.height / 2)),
      );
    })
    .toBeLessThan(2);
});

/**
 * DS-77: a docked AudioPlayer is `position: sticky` at the bottom of its scroll column. With the
 * column scrolled to the TOP, its content runs on below the fold and the dock must still sit on the
 * column's bottom edge, painted over the notes behind it — and its bottom padding is the compiled
 * `calc(var(--spacing) * 3 + env(safe-area-inset-bottom))`, which is 12px where the inset is 0 (a
 * dropped arbitrary value would compute to the plain `p-3` only by accident of being overridden, so
 * the probe reads the rule the class generated rather than the resolved box alone).
 */
test("audioPlayerDocked: the dock sits on its column's bottom edge, clear of the safe area", async () => {
  await page.viewport(1280, 900);
  try {
    const screen = await render(<>{Preview.audioPlayerDocked()}</>);
    await settle();
    const dock = screen.container.querySelector<HTMLElement>(
      '[data-slot="audio-player"][data-docked]',
    );
    expect(dock, "the docked fixture mounted no dock").not.toBeNull();
    const column = dock!.parentElement!;
    expect(getComputedStyle(column).overflowY).toBe("auto");
    expect(
      column.scrollHeight,
      "the column must overflow for the probe to mean anything",
    ).toBeGreaterThan(column.clientHeight);
    column.scrollTop = 0;
    await settle();

    const style = getComputedStyle(dock!);
    expect(style.position).toBe("sticky");
    expect(style.bottom).toBe("0px");
    expect(style.paddingBottom).toBe("12px");
    const generated = Array.from(document.styleSheets)
      .flatMap((sheet) => {
        try {
          return Array.from(sheet.cssRules);
        } catch {
          return [];
        }
      })
      .map((rule) => rule.cssText)
      .find(
        (text) =>
          text.includes("safe-area-inset-bottom") && text.includes("pb-"),
      );
    expect(
      generated,
      "the safe-area padding utility was not compiled",
    ).toBeDefined();

    const box = column.getBoundingClientRect();
    const edge = dock!.getBoundingClientRect();
    const borderBottom = parseFloat(getComputedStyle(column).borderBottomWidth);
    expect(
      Math.abs(box.bottom - borderBottom - edge.bottom),
    ).toBeLessThanOrEqual(1);
    const hit = document.elementFromPoint(
      edge.left + edge.width / 2,
      edge.top + 4,
    );
    expect(dock!.contains(hit), "the dock is painted under the notes").toBe(
      true,
    );
  } finally {
    await page.viewport(320, 812);
  }
});

/**
 * SortableList's grid (DS-43) on real CSS: the auto-fill tracks (at least `--spacing(28)` = 112px)
 * give two tiles a row at 320px and ten at 1280px without overflowing, the overlaid handle sits in
 * the tile's top-start corner with nothing painted over it, and a horizontal drop edge draws the
 * `drag-item` hairline as a 2px line in the gap beside the tile.
 */
for (const width of [320, 1280] as const) {
  test(`SortableList grid at ${width}px: tiles fill tracks, the handle is on top, left/right hairlines`, async () => {
    const tiles = Array.from({ length: 12 }, (_, i) => ({
      id: `t${i}`,
      label: `Tile ${i + 1}`,
    }));
    const screen = await render(
      <div style={{ width: `${width}px` }}>
        <SortableList
          aria-label="Tiles"
          layout="grid"
          items={tiles}
          renderItem={(item) => (
            // Inline: this file's own class strings are not in the compiled sources.
            <span style={{ display: "block", aspectRatio: "1", width: "100%" }}>
              <span className="sr-only">{item.label}</span>
            </span>
          )}
          onReorder={() => {}}
        />
      </div>,
    );
    const group = screen.container.querySelector<HTMLElement>(
      '[data-slot="item-group"]',
    )!;
    const items = Array.from(
      group.querySelectorAll<HTMLElement>('[data-slot="sortable-list-item"]'),
    );
    const firstTop = items[0]!.getBoundingClientRect().top;
    const perRow = items.filter(
      (el) => Math.abs(el.getBoundingClientRect().top - firstTop) < 1,
    ).length;
    // As many tracks as fit, and the tiles actually wrap at that count.
    const tracks =
      getComputedStyle(group).gridTemplateColumns.split(" ").length;
    expect(perRow).toBe(tracks);
    expect(perRow).toBeGreaterThanOrEqual(width === 320 ? 2 : 8);
    const box = group.getBoundingClientRect();
    for (const el of items) {
      const r = el.getBoundingClientRect();
      expect(r.width).toBeGreaterThanOrEqual(112);
      expect(r.right).toBeLessThanOrEqual(box.right + 0.5);
    }
    const tile = items[0]!;
    const handle = tile.querySelector<HTMLElement>(
      '[data-slot="sortable-list-handle"]',
    )!;
    const t = tile.getBoundingClientRect();
    const h = handle.getBoundingClientRect();
    // The top-left overlay slot is inset from the corner (`start-3 top-3`, inside the 1px
    // border) so the handle sits on the tile's image, not on its edge.
    expect(Math.round(h.left - t.left)).toBe(13);
    expect(Math.round(h.top - t.top)).toBe(13);
    // Its line colour is the shared drop-indicator token (info blue).
    tile.setAttribute("data-drop-edge", "left");
    const probe = document.createElement("div");
    probe.className = "bg-info";
    document.body.append(probe);
    expect(getComputedStyle(tile, "::before").backgroundColor).toBe(
      getComputedStyle(probe).backgroundColor,
    );
    probe.remove();
    tile.removeAttribute("data-drop-edge");
    expect(
      handle.contains(
        document.elementFromPoint(h.left + h.width / 2, h.top + h.height / 2),
      ),
    ).toBe(true);
    for (const edge of ["left", "right"] as const) {
      tile.setAttribute("data-drop-edge", edge);
      const line = getComputedStyle(tile, "::before");
      expect(line.position).toBe("absolute");
      expect(line.width).toBe("2px");
      expect(line.getPropertyValue(edge)).toBe("-4px");
      // `inset-y-0` spans the tile's padding box: the full height inside its border.
      expect(parseFloat(line.height)).toBeCloseTo(tile.clientHeight, 0);
      expect(tile.clientHeight).toBeGreaterThan(100);
    }
    tile.removeAttribute("data-drop-edge");
  });
}

/**
 * select-trigger-width (API-24): the default (outline) trigger takes its width from its parent,
 * like every other form control, and `variant="ghost"` sizes to its content with no border at
 * rest — the border comes back on hover only; focus and an open popup never change it (FOC-14).
 */
test("select-trigger-width: the default trigger fills its parent; ghost sizes to content", async () => {
  const fruit = (variant?: "outline" | "ghost", testId?: string) => (
    <Select items={[{ label: "Apple", value: "apple" }]} defaultValue="apple">
      <SelectTrigger data-testid={testId} variant={variant}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="apple">Apple</SelectItem>
      </SelectContent>
    </Select>
  );
  const screen = await render(
    <div style={{ width: "320px" }}>
      {fruit(undefined, "outline")}
      {fruit("ghost", "ghost")}
    </div>,
  );
  const outline = screen.getByTestId("outline").element() as HTMLElement;
  const ghost = screen.getByTestId("ghost").element() as HTMLElement;
  expect(outline.getAttribute("data-variant")).toBe("outline");
  expect(outline.getBoundingClientRect().width).toBe(320);
  expect(ghost.getAttribute("data-variant")).toBe("ghost");
  expect(ghost.getBoundingClientRect().width).toBeLessThan(320);

  const borderAlpha = (element: HTMLElement) => {
    const color = getComputedStyle(element).borderTopColor;
    return color === "transparent" || /\/ 0\)$|, 0\)$/.test(color);
  };
  // Rest: the ghost has no visible border; the outline one does.
  expect(borderAlpha(ghost)).toBe(true);
  expect(borderAlpha(outline)).toBe(false);
  // Focus: the border does not change (FOC-14) — the cue is base.css's background tint.
  ghost.focus();
  await expect
    .poll(() => getComputedStyle(ghost).backgroundImage)
    .toContain("gradient");
  expect(borderAlpha(ghost)).toBe(true);
  ghost.blur();
  await expect.poll(() => borderAlpha(ghost)).toBe(true);
  // Hover: the border comes back under the pointer.
  await userEvent.hover(ghost);
  await expect.poll(() => borderAlpha(ghost)).toBe(false);
  await userEvent.unhover(ghost);
  await expect.poll(() => borderAlpha(ghost)).toBe(true);
  // Open: the border does not come back while the popup is up (FOC-14).
  ghost.click();
  await expect.poll(() => ghost.hasAttribute("data-popup-open")).toBe(true);
  expect(borderAlpha(ghost)).toBe(true);
});

test("select-trigger-width: a consumer width wins on either variant", async () => {
  const screen = await render(
    <div style={{ width: "320px" }}>
      {(["outline", "ghost"] as const).map((variant) => (
        <Select key={variant} items={[{ label: "Apple", value: "apple" }]}>
          <SelectTrigger
            data-testid={variant}
            variant={variant}
            className="w-40"
          >
            <SelectValue />
          </SelectTrigger>
        </Select>
      ))}
    </div>,
  );
  for (const variant of ["outline", "ghost"]) {
    const trigger = screen.getByTestId(variant).element() as HTMLElement;
    expect(trigger.getBoundingClientRect().width).toBe(160);
  }
});

test("select-trigger-width: inside upstream's ButtonGroup the trigger keeps content width", async () => {
  const screen = await render(
    <div style={{ width: "360px" }}>
      <ButtonGroup>
        <Select
          items={[{ label: "US Dollar", value: "usd" }]}
          defaultValue="usd"
        >
          <SelectTrigger aria-label="Currency" data-testid="currency">
            <SelectValue />
          </SelectTrigger>
        </Select>
        <Input aria-label="Amount" placeholder="10.00" />
      </ButtonGroup>
    </div>,
  );
  const trigger = screen.getByTestId("currency").element() as HTMLElement;
  const amount = screen.getByRole("textbox", { name: "Amount" }).element();
  // The amount input is the group's flexible member; the trigger must not squeeze it below a
  // usable target (the regression was a 21px sliver beside a full-width trigger).
  expect(amount.getBoundingClientRect().width).toBeGreaterThanOrEqual(24);
  // Content width: "US Dollar" plus its chevron is far narrower than the flexible amount field.
  expect(trigger.getBoundingClientRect().width).toBeLessThan(
    amount.getBoundingClientRect().width,
  );
});
// ── sheet and dialog (DS-13: OVL-16 widened, API-21) ────────────────────────────────────────────

/**
 * `sheet-sizes-1280`: a side sheet takes Dialog's exact OVL-16 width scale, so `size="lg"` on
 * either overlay is the same 42rem cap; top and bottom sheets ignore the axis.
 */
test("sheet-sizes-1280: a side sheet's size steps Dialog's width scale", async () => {
  await page.viewport(1280, 800);
  try {
    const caps: Record<string, string> = {};
    for (const size of ["sm", "default", "lg", "xl"] as const) {
      const screen = await render(
        <Sheet defaultOpen>
          <SheetContent side="right" size={size}>
            <SheetHeader>
              <SheetTitle>Sized</SheetTitle>
            </SheetHeader>
          </SheetContent>
        </Sheet>,
      );
      await settle();
      const content = document.querySelector<HTMLElement>(
        '[data-slot="sheet-content"]',
      )!;
      caps[size] = getComputedStyle(content).maxWidth;
      await screen.unmount();
    }
    expect(caps).toEqual({
      sm: "320px",
      default: "384px",
      lg: "672px",
      xl: "1024px",
    });

    // The same `lg` on Dialog is the same cap.
    const dialog = await render(
      <Dialog defaultOpen>
        <DialogContent size="lg">
          <DialogHeader>
            <DialogTitle>Sized</DialogTitle>
          </DialogHeader>
        </DialogContent>
      </Dialog>,
    );
    await settle();
    expect(
      getComputedStyle(
        document.querySelector<HTMLElement>('[data-slot="dialog-content"]')!,
      ).maxWidth,
    ).toBe("672px");
    await dialog.unmount();

    // Top and bottom sheets ignore the axis: they stay edge to edge.
    for (const side of ["top", "bottom"] as const) {
      const screen = await render(
        <Sheet defaultOpen>
          <SheetContent side={side} size="sm">
            <SheetHeader>
              <SheetTitle>Edge</SheetTitle>
            </SheetHeader>
          </SheetContent>
        </Sheet>,
      );
      await settle();
      const box = document
        .querySelector<HTMLElement>('[data-slot="sheet-content"]')!
        .getBoundingClientRect();
      expect(Math.round(box.width), `${side} sheet width`).toBe(1280);
      await screen.unmount();
    }
  } finally {
    await page.viewport(320, 812);
  }
});

/** Rows enough to overflow any overlay at the viewports below. */
const LONG_FORM = Array.from({ length: 24 }, (_, index) => (
  <p key={index} className="py-2">
    Field {index + 1}
  </p>
));

/** `rect` lies wholly inside `frame`, with half a pixel of rounding either way. */
function within(rect: DOMRect, frame: DOMRect) {
  return (
    rect.left >= frame.left - 0.5 &&
    rect.right <= frame.right + 0.5 &&
    rect.top >= frame.top - 0.5 &&
    rect.bottom <= frame.bottom + 0.5
  );
}

/**
 * `sheet-390`: below `sm` a side sheet is full width whatever its size, and an overflowing
 * `SheetBody` / `DialogBody` scrolls between a fixed header and footer — the footer stays inside
 * the viewport, and the body stays inside the panel horizontally.
 */
test("sheet-390: a side sheet is full width and its footer stays visible", async () => {
  await page.viewport(390, 700);
  try {
    for (const size of ["sm", "default", "xl"] as const) {
      const screen = await render(
        <Sheet defaultOpen>
          <SheetContent side="right" size={size}>
            <SheetHeader>
              <SheetTitle>Edit record</SheetTitle>
            </SheetHeader>
            <SheetBody>{LONG_FORM}</SheetBody>
            <SheetFooter>
              <Button>Save</Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>,
      );
      await settle();
      const panel = document
        .querySelector<HTMLElement>('[data-slot="sheet-content"]')!
        .getBoundingClientRect();
      expect(Math.round(panel.width), `size=${size} panel width`).toBe(390);
      const body = document.querySelector<HTMLElement>(
        '[data-slot="sheet-body"]',
      )!;
      expect(
        body.scrollHeight > body.clientHeight,
        `size=${size}: the body is what overflows`,
      ).toBe(true);
      expect(
        within(body.getBoundingClientRect(), panel),
        `size=${size}: the body stays inside the panel`,
      ).toBe(true);
      const save = screen.getByRole("button", { name: "Save" }).element();
      const viewport = new DOMRect(0, 0, 390, 700);
      expect(
        within(save.getBoundingClientRect(), viewport),
        `size=${size}: the footer action is on screen`,
      ).toBe(true);
      await screen.unmount();
    }

    const dialog = await render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit record</DialogTitle>
          </DialogHeader>
          <DialogBody>{LONG_FORM}</DialogBody>
          <DialogFooter>
            <Button>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>,
    );
    await settle();
    const popup = document
      .querySelector<HTMLElement>('[data-slot="dialog-content"]')!
      .getBoundingClientRect();
    const dialogBody = document.querySelector<HTMLElement>(
      '[data-slot="dialog-body"]',
    )!;
    expect(
      dialogBody.scrollHeight > dialogBody.clientHeight,
      "the dialog body is what overflows",
    ).toBe(true);
    expect(
      within(dialogBody.getBoundingClientRect(), popup),
      "the dialog body stays inside the popup",
    ).toBe(true);
    expect(
      within(popup, new DOMRect(0, 0, 390, 700)),
      "the dialog popup fits the viewport",
    ).toBe(true);
    const save = dialog.getByRole("button", { name: "Save" }).element();
    expect(
      within(save.getBoundingClientRect(), popup),
      "the dialog footer action is inside the popup",
    ).toBe(true);
    await dialog.unmount();
  } finally {
    await page.viewport(320, 812);
  }
});

/**
 * `sheet-action-vs-close`: `SheetAction` is an end seat in `SheetHeader` that clears the corner
 * close button, even beside a title long enough to wrap.
 */
for (const width of [320, 1280] as const) {
  test(`sheet-action-vs-close: the header action never meets the close button at ${width}px`, async () => {
    await page.viewport(width, 800);
    try {
      const screen = await render(
        <Sheet defaultOpen>
          <SheetContent side="right">
            <SheetHeader>
              <SheetTitle>
                Quarterly revenue attribution for the northern region
              </SheetTitle>
              <SheetAction>
                <Button size="sm" variant="outline">
                  Edit
                </Button>
              </SheetAction>
            </SheetHeader>
          </SheetContent>
        </Sheet>,
      );
      await settle();
      const action = screen
        .getByRole("button", { name: "Edit" })
        .element()
        .getBoundingClientRect();
      const close = screen
        .getByRole("button", { name: "Close" })
        .element()
        .getBoundingClientRect();
      const title = document
        .querySelector<HTMLElement>('[data-slot="sheet-title"]')!
        .getBoundingClientRect();
      const meets = (a: DOMRect, b: DOMRect) =>
        a.left < b.right &&
        b.left < a.right &&
        a.top < b.bottom &&
        b.top < a.bottom;
      expect(
        meets(action, close),
        `action ${action.left},${action.top}..${action.right},${action.bottom} vs close ` +
          `${close.left},${close.top}..${close.right},${close.bottom}`,
      ).toBe(false);
      expect(meets(action, title), "the action overlaps the title").toBe(false);
      const panel = document
        .querySelector<HTMLElement>('[data-slot="sheet-content"]')!
        .getBoundingClientRect();
      expect(within(action, panel), "the action stays inside the panel").toBe(
        true,
      );
    } finally {
      await page.viewport(320, 812);
    }
  });
}

// ── alert (DS-15, LAY-15) ────────────────────────────────────────────────────────────────────────

/**
 * `alert-action-320`: LAY-15 (MK, 24-09-2026). Measurement 11a found upstream's `absolute top-2
 * end-2` action overlapping the title in all four cases (an 8- and a 14-character `sm` label, at
 * 320px and 1280px), because the root reserved only `pe-18` for it. The action now takes its own
 * top-aligned grid column beside the title and description, and drops below the text when the
 * alert is narrower than `@md` (28rem). Either way it never meets the text, and at 1280px it sits
 * beside it: to the right, with its top on the title's first line.
 */
for (const width of [320, 1280] as const) {
  for (const label of ["Undo all", "Review details"] as const) {
    test(`alert-action-320: a ${label.length}-character sm action at ${width}px clears the title and description (LAY-15)`, async () => {
      await page.viewport(width, 800);
      try {
        const screen = await render(
          <div style={{ padding: "16px" }}>
            <Alert>
              <AlertTitle>
                Your workspace sync finished with warnings for several projects
              </AlertTitle>
              <AlertDescription>
                Three files could not be uploaded because they exceed the size
                limit for your current plan.
              </AlertDescription>
              <AlertAction>
                <Button size="sm" variant="outline">
                  {label}
                </Button>
              </AlertAction>
            </Alert>
          </div>,
        );
        await settle();
        const box = (slot: string) =>
          screen.container
            .querySelector<HTMLElement>(`[data-slot="${slot}"]`)!
            .getBoundingClientRect();
        const action = screen
          .getByRole("button", { name: label })
          .element()
          .getBoundingClientRect();
        const meets = (a: DOMRect, b: DOMRect) =>
          a.left < b.right - 0.5 &&
          b.left < a.right - 0.5 &&
          a.top < b.bottom - 0.5 &&
          b.top < a.bottom - 0.5;
        const title = box("alert-title");
        const description = box("alert-description");
        const detail =
          `action ${action.left.toFixed(1)}..${action.right.toFixed(1)} ` +
          `(w ${action.width.toFixed(1)}) · title ..${title.right.toFixed(1)} · ` +
          `description ..${description.right.toFixed(1)}`;
        expect(
          {
            title: meets(action, title),
            description: meets(action, description),
          },
          detail,
        ).toEqual({ title: false, description: false });
        if (width === 1280) {
          // beside the text, top-aligned with the title
          expect(action.left, detail).toBeGreaterThanOrEqual(title.right);
          expect(Math.abs(action.top - title.top), detail).toBeLessThan(8);
        } else {
          // below the text
          expect(action.top, detail).toBeGreaterThanOrEqual(description.bottom);
        }
      } finally {
        await page.viewport(320, 812);
      }
    });
  }
}

/**
 * `alert-two-actions`: LAY-15 amended (MK, 30-09-2026). Two buttons placed straight in
 * `AlertAction` sit side by side with the `gap-2` (8px) gap at 1280px, and at 320px, where the
 * action has dropped below the text, they still never touch: side by side with the gap, or wrapped
 * onto a second line.
 */
for (const width of [320, 1280] as const) {
  test(`alert-two-actions: two sm actions at ${width}px keep an 8px gap and never overlap (LAY-15)`, async () => {
    await page.viewport(width, 800);
    try {
      const screen = await render(
        <div style={{ padding: "16px" }}>
          <Alert>
            <AlertTitle>Invitation pending</AlertTitle>
            <AlertDescription>
              Sent to ada@example.com. The link expires in seven days.
            </AlertDescription>
            <AlertAction>
              <Button size="sm" variant="outline">
                Resend invite
              </Button>
              <Button size="sm" variant="outline">
                Revoke invite
              </Button>
            </AlertAction>
          </Alert>
        </div>,
      );
      await settle();
      const first = screen
        .getByRole("button", { name: "Resend invite" })
        .element()
        .getBoundingClientRect();
      const second = screen
        .getByRole("button", { name: "Revoke invite" })
        .element()
        .getBoundingClientRect();
      const detail =
        `first ${first.left.toFixed(1)}..${first.right.toFixed(1)} @${first.top.toFixed(1)} · ` +
        `second ${second.left.toFixed(1)}..${second.right.toFixed(1)} @${second.top.toFixed(1)}`;
      if (Math.abs(first.top - second.top) < 1) {
        expect(second.left - first.right, detail).toBeGreaterThanOrEqual(7.5);
      } else {
        expect(second.top - first.bottom, detail).toBeGreaterThanOrEqual(7.5);
      }
      if (width === 1280) {
        expect(Math.abs(first.top - second.top), detail).toBeLessThan(1);
      }
    } finally {
      await page.viewport(320, 812);
    }
  });
}

// ── tabs (LAY-14, A11Y-20) ───────────────────────────────────────────────────────────────────────

const EIGHT_TABS = [
  "Overview",
  "Activity",
  "Members",
  "Billing",
  "Integrations",
  "Security",
  "Notifications",
  "Advanced",
] as const;

/** Is the trigger's whole box inside the list's visible box? 1px absorbs sub-pixel text widths. */
function triggerInView(list: HTMLElement, trigger: Element) {
  const box = list.getBoundingClientRect();
  const rect = trigger.getBoundingClientRect();
  return rect.left >= box.left - 1 && rect.right <= box.right + 1;
}

for (const dir of ["ltr", "rtl"] as const) {
  test(`tabs-line-320-eight: eight line tabs scroll inside their row, never the page (${dir})`, async () => {
    if (dir === "rtl") document.documentElement.setAttribute("dir", "rtl");
    try {
      const screen = await render(
        <Tabs defaultValue="overview">
          <TabsList variant="line">
            {EIGHT_TABS.map((label) => (
              <TabsTrigger key={label} value={label.toLowerCase()}>
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>,
      );
      await settle();
      const list = screen.container.querySelector<HTMLElement>(
        '[data-slot="tabs-list"]',
      )!;
      const triggers = [...list.querySelectorAll('[role="tab"]')];
      // The row really is longer than the viewport, so the case is not vacuous …
      expect(list.scrollWidth).toBeGreaterThan(list.clientWidth);
      expect(getComputedStyle(list).overflowX).toBe("auto");
      // … and the page does not scroll: the list does.
      await expectContained(
        "tabs-line-320-eight",
        dir === "rtl" ? " in RTL" : "",
      );
      expect(list.getBoundingClientRect().width).toBeLessThanOrEqual(
        document.documentElement.clientWidth,
      );
      // No scrollbar is painted (the fades carry the affordance), and no vertical scroll either.
      expect(list.offsetHeight - list.clientHeight).toBe(0);
      expect(list.scrollHeight).toBeLessThanOrEqual(list.clientHeight);
      // The start of the row is reachable: a centred overflowing row would clip its first tab.
      expect(triggerInView(list, triggers[0]!)).toBe(true);
      // Keyboard: End reaches the last tab and it scrolls into view; Home comes back.
      (triggers[0] as HTMLElement).focus();
      await userEvent.keyboard("{End}");
      expect(document.activeElement).toBe(triggers.at(-1));
      await expect.poll(() => triggerInView(list, triggers.at(-1)!)).toBe(true);
      await userEvent.keyboard("{Enter}");
      // The line indicator under the active tab is drawn inside the scroll box, not clipped.
      const active = triggers.at(-1) as HTMLElement;
      const after = getComputedStyle(active, "::after");
      await expect
        .poll(() => getComputedStyle(active, "::after").opacity)
        .toBe("1");
      const indicatorBottom =
        active.getBoundingClientRect().bottom - parseFloat(after.bottom);
      expect(parseFloat(after.height)).toBe(2);
      expect(
        indicatorBottom,
        "the active line indicator is clipped by the scroll box",
      ).toBeLessThanOrEqual(list.getBoundingClientRect().bottom + 0.5);
      await userEvent.keyboard("{Home}");
      await expect.poll(() => triggerInView(list, triggers[0]!)).toBe(true);
      expect(document.documentElement.scrollLeft).toBe(0);
    } finally {
      document.documentElement.removeAttribute("dir");
    }
  });
}

for (const dir of ["ltr", "rtl"] as const) {
  test(`tabs-vertical: a vertical list stacks, fills its column and moves with up and down (${dir})`, async () => {
    if (dir === "rtl") document.documentElement.setAttribute("dir", "rtl");
    try {
      const screen = await render(
        <Tabs defaultValue="account" orientation="vertical">
          <TabsList variant="line">
            <TabsTrigger value="account">Account</TabsTrigger>
            <TabsTrigger value="password">Password</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
          </TabsList>
        </Tabs>,
      );
      await settle();
      const list = screen.container.querySelector<HTMLElement>(
        '[data-slot="tabs-list"]',
      )!;
      const triggers = [...list.querySelectorAll<HTMLElement>('[role="tab"]')];
      expect(list.getAttribute("aria-orientation")).toBe("vertical");
      // A line list defaults to `scroll`, but the scroll box is horizontal-only: a vertical list
      // keeps upstream's layout, so its inline-end indicator is not clipped.
      expect(getComputedStyle(list).overflowX).toBe("visible");
      await expectContained("tabs-vertical", dir === "rtl" ? " in RTL" : "");
      // Stacked, one per row, each as wide as the list's content box.
      const rects = triggers.map((trigger) => trigger.getBoundingClientRect());
      for (let index = 1; index < rects.length; index++)
        expect(rects[index]!.top).toBeGreaterThanOrEqual(
          rects[index - 1]!.bottom - 0.5,
        );
      const widths = new Set(rects.map((rect) => Math.round(rect.width)));
      expect(widths.size).toBe(1);
      for (const rect of rects)
        expect(rect.height, "vertical trigger height").toBeGreaterThanOrEqual(
          24,
        );
      // The active indicator sits on the inline-end edge, outside the trigger.
      const active = triggers[0]!;
      const after = getComputedStyle(active, "::after");
      expect(parseFloat(after.width)).toBe(2);
      // Up and down move the roving stop; left and right do not.
      active.focus();
      await userEvent.keyboard("{ArrowRight}");
      expect(document.activeElement).toBe(triggers[0]);
      await userEvent.keyboard("{ArrowDown}");
      expect(document.activeElement).toBe(triggers[1]);
      await userEvent.keyboard("{ArrowUp}");
      expect(document.activeElement).toBe(triggers[0]);
    } finally {
      document.documentElement.removeAttribute("dir");
    }
  });
}

// ── tabs: narrow-container fallbacks (DS-62) ────────────────────────────────────────────────────

test("tabs-narrow-fallback: vertical tabs turn horizontal and route tabs become a select below @md", async () => {
  try {
    for (const [width, wide] of [
      [320, false],
      [1280, true],
    ] as const) {
      await page.viewport(width, 800);
      const Fixtures = () => (
        <>
          {Preview.tabsVerticalResponsive()}
          {Preview.tabsRouteResponsive()}
        </>
      );
      const screen = await render(<Fixtures />);
      await settle();
      // Shown once measured (hidden, not removed, until then), and only then is it read.
      await expect
        .poll(() =>
          screen.container
            .querySelector('[data-slot="tabs-list"]')
            ?.checkVisibility({ visibilityProperty: true }),
        )
        .toBe(true);
      // A horizontal tablist states no orientation: horizontal is the ARIA default.
      await expect
        .poll(() =>
          screen.container
            .querySelector('[data-slot="tabs-list"]')
            ?.getAttribute("aria-orientation"),
        )
        .toBe(wide ? "vertical" : null);
      const select = screen.container.querySelector("select")!;
      const nav = screen.container.querySelector("nav")!;
      expect(select.checkVisibility()).toBe(!wide);
      expect(nav.checkVisibility()).toBe(wide);
      await expectContained("tabs-narrow-fallback", ` at ${width}px`);
      await screen.unmount();
    }
  } finally {
    // The lane's default width, for every test after this one.
    await page.viewport(320, 812);
  }
});

// ── toggle-group (API-23) ────────────────────────────────────────────────────────────────────────

const TEN_OPTIONS = [
  "Design",
  "Engineering",
  "Marketing",
  "Sales",
  "Support",
  "Finance",
  "Legal",
  "Operations",
  "Research",
  "People",
] as const;

for (const dir of ["ltr", "rtl"] as const) {
  test(`toggle-group-wrap-320: ten options wrap onto rows, each row with its own ends (${dir})`, async () => {
    if (dir === "rtl") document.documentElement.setAttribute("dir", "rtl");
    try {
      const screen = await render(
        <DirectionProvider direction={dir}>
          <ToggleGroup
            aria-label="Team"
            variant="outline"
            spacing={0}
            wrap
            defaultValue={["design"]}
            deselectable={false}
          >
            {TEN_OPTIONS.map((option) => (
              <ToggleGroupItem key={option} value={option.toLowerCase()}>
                {option}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </DirectionProvider>,
      );
      await settle();
      const group = screen.container.querySelector<HTMLElement>(
        '[data-slot="toggle-group"]',
      )!;
      const items = [
        ...group.querySelectorAll<HTMLElement>(
          '[data-slot="toggle-group-item"]',
        ),
      ];
      await expectContained(
        "toggle-group-wrap-320",
        dir === "rtl" ? " in RTL" : "",
      );
      expect(group.getBoundingClientRect().width).toBeLessThanOrEqual(
        document.documentElement.clientWidth,
      );
      // It really wraps — the case is not vacuous.
      const tops = new Set(
        items.map((item) => Math.round(item.getBoundingClientRect().top)),
      );
      expect(tops.size, "the ten options fit one row").toBeGreaterThan(1);
      const starts = items.filter((item) =>
        item.hasAttribute("data-row-start"),
      );
      const ends = items.filter((item) => item.hasAttribute("data-row-end"));
      expect(starts.length).toBe(tops.size);
      expect(ends.length).toBe(tops.size);
      for (const item of items) {
        const style = getComputedStyle(item);
        const start = item.hasAttribute("data-row-start");
        const end = item.hasAttribute("data-row-end");
        // Each row is its own joined segment: rounded at its two ends, square in between. Every
        // item draws its four borders (API-39, T12) and overlaps its neighbour by a pixel, except a
        // row's first item, which starts flush even though it is not `:first-child`.
        expect(
          parseFloat(style.borderStartStartRadius) > 0,
          `${item.textContent}: rounded start`,
        ).toBe(start);
        expect(
          parseFloat(style.borderStartEndRadius) > 0,
          `${item.textContent}: rounded end`,
        ).toBe(end);
        expect(
          parseFloat(style.borderInlineStartWidth),
          `${item.textContent}: leading border`,
        ).toBe(1);
        expect(
          parseFloat(style.marginInlineStart),
          `${item.textContent}: overlap`,
        ).toBe(start ? 0 : -1);
      }
      // Rows do not touch: the joined borders of one row never double up on the next.
      const rows = [...tops].sort((a, b) => a - b);
      const firstRowBottom = Math.max(
        ...items
          .filter(
            (item) => Math.round(item.getBoundingClientRect().top) === rows[0],
          )
          .map((item) => item.getBoundingClientRect().bottom),
      );
      expect(rows[1]!).toBeGreaterThan(firstRowBottom);
      // The arrows cross rows: the last item of row one hands focus to the first of row two. Base
      // UI reads the reading direction from `DirectionProvider`, so under RTL "next" is left.
      const rowOneEnd = ends[0]!;
      const rowTwoStart = starts[1]!;
      rowOneEnd.focus();
      await userEvent.keyboard(dir === "rtl" ? "{ArrowLeft}" : "{ArrowRight}");
      expect(document.activeElement).toBe(rowTwoStart);
      // A view switch always has a view: Space on the pressed item keeps it pressed.
      items[0]!.focus();
      await userEvent.keyboard(" ");
      expect(items[0]!.getAttribute("aria-pressed")).toBe("true");
    } finally {
      document.documentElement.removeAttribute("dir");
    }
  });
}

/**
 * dropzone-upload-queue (DS-45). The docs recipe's branches, on the real preview: an upload in
 * flight shows progress and Cancel returns the surface to idle; a refused file says why; a done
 * upload carries per-file Name and Category fields; the first save fails into the
 * uploaded-but-not-saved branch and "Retry save" saves without re-uploading; One file empties the
 * queue.
 */
test("dropzoneUploadQueue: cancel returns to idle, and a failed save retries (dropzone-upload-queue)", async () => {
  const fixture = (Preview as Record<string, () => React.ReactNode>)
    .dropzoneUploadQueue;
  expect(
    fixture,
    "dropzoneUploadQueue is not exported by the preview barrel",
  ).toBeTypeOf("function");
  const Fixture = () => <>{fixture!()}</>;
  const screen = await render(<Fixture />);
  await settle();
  const tiles = () =>
    document.querySelectorAll(
      '[aria-label="Upload queue"] [data-slot="attachment"]',
    );
  const drop = async (file: File) => {
    const dt = new DataTransfer();
    dt.items.add(file);
    const target = document.querySelector<HTMLElement>(
      '[data-slot="dropzone"]',
    )!;
    for (const type of ["dragenter", "dragover", "drop"] as const) {
      target.dispatchEvent(
        new DragEvent(type, {
          bubbles: true,
          cancelable: true,
          dataTransfer: dt,
        }),
      );
      await new Promise((r) => setTimeout(r, 20));
    }
  };

  // The seeded, uploaded file has its own fields, and is not yet saved.
  expect(tiles()).toHaveLength(2);
  await expect
    .element(screen.getByText(/Uploaded, not saved/))
    .toBeInTheDocument();
  await expect
    .element(
      screen
        .getByRole("group", { name: "beam-angle-spec.pdf" })
        .getByRole("textbox", { name: "Name" }),
    )
    .toHaveValue("beam-angle-spec");

  // In flight → progress and Cancel; cancelling drops it again.
  await drop(
    new File([new Uint8Array(4)], "wiring.pdf", { type: "application/pdf" }),
  );
  await expect
    .element(screen.getByRole("progressbar", { name: "Uploading wiring.pdf" }))
    .toBeInTheDocument();
  await screen
    .getByRole("button", { name: "Cancel upload of wiring.pdf" })
    .click();
  await expect.poll(() => tiles().length).toBe(2);

  // A refused file says why.
  await drop(
    new File([new Uint8Array(4)], "notes.txt", { type: "text/plain" }),
  );
  await expect
    .element(screen.getByText("notes.txt isn't a supported file type."))
    .toBeInTheDocument();

  // The first save fails; the uploads stay, and the retry saves them.
  await screen.getByRole("button", { name: "Save file" }).click();
  await expect
    .element(screen.getByText("1 file is uploaded but not saved"))
    .toBeInTheDocument();
  await screen.getByRole("button", { name: "Retry save" }).click();
  await expect.element(screen.getByText(/^Saved ·/)).toBeInTheDocument();

  // One file: the queue empties and the surface is idle.
  await screen.getByRole("button", { name: "One file" }).click();
  await expect.poll(() => tiles().length).toBe(0);
  await expect
    .element(screen.getByText("Drop a file here or browse"))
    .toBeInTheDocument();
  await screen.unmount();
});

/**
 * tabs-count-name (A11Y-17's rule, applied to tabs). `tabsCounts` shows each count as an
 * `aria-hidden` number and speaks it through an `sr-only` suffix, so on compiled CSS the tab's
 * computed name is the label and the counted noun as separate words — never "Open12".
 */
test("tabsCounts: a count is part of the tab's name, read once (tabs-count-name)", async () => {
  const fixture = (Preview as Record<string, () => React.ReactNode>).tabsCounts;
  expect(
    fixture,
    "tabsCounts is not exported by the preview barrel",
  ).toBeTypeOf("function");
  const Fixture = () => <>{fixture!()}</>;
  const screen = await render(<Fixture />);
  await settle();
  for (const name of ["Open 12 tasks", "In review 3 tasks", "Closed"]) {
    await expect
      .element(screen.getByRole("tab", { name, exact: true }))
      .toBeInTheDocument();
  }
  await screen.unmount();
});

/**
 * checkbox-mixed — the A11Y-19 glyph and the FRM-15 dimming, on compiled CSS.
 *
 * The component suite proves WHICH glyph is in the DOM; only compiled CSS can prove that the minus
 * is actually painted: 14px wide (`[&>svg]:size-3.5`), centred in the 16px box, in a visible ink,
 * and that a disabled mixed box dims to 0.5 with no Field around it (the `<span>` root never
 * matched upstream's `disabled:` variant).
 */
test("checkbox-mixed: the minus is painted centred in the box, and a disabled mixed box dims", async () => {
  const screen = await render(
    <div className="flex gap-6 p-4">
      <Checkbox aria-label="Select all" indeterminate />
      <Checkbox aria-label="Select none" indeterminate disabled />
    </div>,
  );
  for (const name of ["Select all", "Select none"]) {
    const box = screen.getByRole("checkbox", { name }).element() as HTMLElement;
    expect(box.getAttribute("aria-checked")).toBe("mixed");
    const glyph = box.querySelector("svg") as SVGSVGElement;
    expect(glyph.classList.contains("lucide-minus")).toBe(true);
    const b = box.getBoundingClientRect();
    const g = glyph.getBoundingClientRect();
    expect(b.width).toBe(16);
    expect(g.width).toBe(14);
    expect(
      Math.abs(g.left + g.width / 2 - (b.left + b.width / 2)),
    ).toBeLessThan(0.5);
    expect(
      Math.abs(g.top + g.height / 2 - (b.top + b.height / 2)),
    ).toBeLessThan(0.5);
    expect(getComputedStyle(glyph).visibility).toBe("visible");
    expect(getComputedStyle(glyph).display).not.toBe("none");
  }
  const enabled = screen
    .getByRole("checkbox", { name: "Select all" })
    .element();
  const disabled = screen
    .getByRole("checkbox", { name: "Select none" })
    .element();
  expect(getComputedStyle(enabled).opacity).toBe("1");
  expect(getComputedStyle(disabled).opacity).toBe("0.5");
});

/**
 * multi-step-form-sticky (DS-23): on a long step the sticky actions stay in view at the bottom of
 * the scroll area and report `data-stuck`; scrolled to the end they rest in the flow again.
 * `"narrow"` pins only below the form's `@md` container rung.
 */
function LongStep({ sticky }: { sticky: boolean | "narrow" }) {
  return (
    <div data-testid="scroller" style={{ height: "700px", overflowY: "auto" }}>
      <MultiStepForm steps={[{ id: "one", label: "One" }]}>
        <MultiStepFormStep id="one">
          <div style={{ height: "1600px" }}>A very long step</div>
        </MultiStepFormStep>
        <MultiStepFormActions sticky={sticky} />
      </MultiStepForm>
    </div>
  );
}

test("multi-step-form-sticky: sticky actions stay in view on a long step", async () => {
  const screen = await render(<LongStep sticky />);
  const scroller = screen.getByTestId("scroller").element() as HTMLElement;
  const actions = screen.container.querySelector<HTMLElement>(
    '[data-slot="multi-step-form-actions"]',
  )!;
  expect(getComputedStyle(actions).position).toBe("sticky");
  expect(actions.getBoundingClientRect().bottom).toBeLessThanOrEqual(
    scroller.getBoundingClientRect().bottom + 0.5,
  );
  await expect.poll(() => actions.hasAttribute("data-stuck")).toBe(true);
  // This lane gives every element a 0.01ms transition over `all` (`geometry.css`), so the edge
  // toggled by `data-stuck` is still animating the moment the attribute flips: read the paint
  // once it has settled.
  await settled();
  // Pinned: the same gap above the buttons as below them, and a hairline that takes no space.
  const style = getComputedStyle(actions);
  expect(style.paddingTop).toBe("12px");
  expect(style.paddingTop).toBe(style.paddingBottom);
  expect(style.borderTopWidth).toBe("0px");
  expect(style.boxShadow).not.toBe("none");
  const stuckHeight = actions.getBoundingClientRect().height;
  scroller.scrollTop = scroller.scrollHeight;
  await expect.poll(() => actions.hasAttribute("data-stuck")).toBe(false);
  await settled();
  // Resting: no edge, no layout shift, and the buttons sit where an unpinned row's would — the
  // form's gap-6 below the step.
  expect(getComputedStyle(actions).boxShadow).toBe("none");
  expect(actions.getBoundingClientRect().height).toBe(stuckHeight);
  const step = screen.container.querySelector<HTMLElement>(
    '[data-slot="multi-step-form-step"]',
  )!;
  const row = actions.querySelector<HTMLElement>(
    '[data-slot="multi-step-form-action-row"]',
  )!;
  expect(
    row.getBoundingClientRect().top - step.getBoundingClientRect().bottom,
  ).toBeCloseTo(24, 0);
});

test("multi-step-form-sticky: the pinned row paints its nearest surface, in both themes", async () => {
  // Distinct values, so the card and the overlay cannot pass for each other.
  const tokens = {
    "--card": "rgb(10, 20, 30)",
    "--popover": "rgb(200, 100, 50)",
  } as React.CSSProperties;
  for (const theme of ["light", "dark"]) {
    for (const [label, tree] of [
      [
        "card",
        <div data-slot="card" className="bg-card">
          <LongStep sticky />
        </div>,
      ],
      [
        "dialog",
        <div data-slot="dialog-content" className="bg-popover">
          <LongStep sticky />
        </div>,
      ],
      [
        "card in a dialog",
        <div data-slot="dialog-content" className="bg-popover">
          <div data-slot="card" className="bg-card">
            <LongStep sticky />
          </div>
        </div>,
      ],
    ] as const) {
      const screen = await render(
        <div className={theme} style={tokens}>
          {tree}
        </div>,
      );
      const actions = screen.container.querySelector<HTMLElement>(
        '[data-slot="multi-step-form-actions"]',
      )!;
      expect(
        getComputedStyle(actions).backgroundColor,
        `${label} (${theme})`,
      ).toBe(label === "dialog" ? "rgb(200, 100, 50)" : "rgb(10, 20, 30)");
      await screen.unmount();
    }
  }
});

test('multi-step-form-sticky: "narrow" pins at 320px and rests in the flow on a wide form', async () => {
  const narrow = await render(<LongStep sticky="narrow" />);
  const narrowActions = narrow.container.querySelector<HTMLElement>(
    '[data-slot="multi-step-form-actions"]',
  )!;
  expect(getComputedStyle(narrowActions).position).toBe("sticky");
  await narrow.unmount();

  await page.viewport(1280, 900);
  try {
    const wide = await render(<LongStep sticky="narrow" />);
    const wideActions = wide.container.querySelector<HTMLElement>(
      '[data-slot="multi-step-form-actions"]',
    )!;
    expect(getComputedStyle(wideActions).position).toBe("static");
    expect(wideActions.hasAttribute("data-stuck")).toBe(false);
    await wide.unmount();
  } finally {
    await page.viewport(320, 812);
  }
});

/**
 * inline-trigger-row (DS-17): the three inline pickers share one `sm` height, so a table row or a
 * toolbar reads as one tier, and each clear control is its own pointer target of at least 24px.
 */
test("inline-trigger-row: Select, SearchableSelect and DatePicker sm share one height", async () => {
  const screen = await render(
    <div className="flex items-center gap-2">
      <Select items={[{ label: "High", value: "high" }]} defaultValue="high">
        <SelectTrigger size="sm" variant="ghost" aria-label="Priority">
          <SelectValue />
        </SelectTrigger>
      </Select>
      <SearchableSelect<string>
        items={["Asha", "Kiran"]}
        value="Asha"
        onValueChange={() => {}}
        itemToKey={(name) => name}
        itemToStringLabel={(name) => name}
        renderItem={(name) => name}
        searchLabel="Search people"
        aria-label="Assignee"
        size="sm"
        variant="ghost"
        clearable
      />
      <DatePicker
        aria-label="Due"
        size="sm"
        variant="ghost"
        clearable
        value={new Date(2026, 8, 27)}
        locale="en-US"
      />
    </div>,
  );
  const heights = [
    '[data-slot="select-trigger"]',
    '[data-slot="searchable-select-trigger"]',
    '[data-slot="date-picker-trigger"]',
  ].map(
    (selector) =>
      screen.container
        .querySelector<HTMLElement>(selector)!
        .getBoundingClientRect().height,
  );
  expect(new Set(heights).size).toBe(1);
  expect(heights[0]).toBe(28);

  for (const selector of [
    '[data-slot="searchable-select-clear"]',
    '[data-slot="date-picker-clear"]',
  ]) {
    const clear = screen.container.querySelector<HTMLElement>(selector)!;
    const box = clear.getBoundingClientRect();
    expect(box.width).toBeGreaterThanOrEqual(24);
    expect(box.height).toBeGreaterThanOrEqual(24);
    // The clear control is really hit at its own centre — not covered by the trigger.
    const hit = document.elementFromPoint(
      box.left + box.width / 2,
      box.top + box.height / 2,
    );
    expect(clear.contains(hit)).toBe(true);
  }
});

/** A product name as people enter it: long, and differing only at the end. */
const LONG_NAME =
  "Alpha Trimless 73 Standard 8 W Ra>80 3000K 36° White Pearl black Non-dimmable";
/** A file name with no break opportunity at all. */
const LONG_WORD =
  "ALPHA-TRIMLESS-73-STD-8W-RA80-3000K-36D-WPB-ND-REV2-DATASHEET.pdf";

/** A dialog holding a long-named `SearchableSelect` and a footer, as the web app's Create variant does. */
function LongNameDialog({ wrap }: { wrap?: boolean }) {
  return (
    <Dialog defaultOpen>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create a variant of {LONG_NAME}</DialogTitle>
          <DialogDescription>Copies {LONG_WORD}</DialogDescription>
        </DialogHeader>
        {/* In a Field, as forms compose it: the Field is the grid item, and its min-content
            width is the trigger's whole no-wrap value. */}
        <Field>
          <FieldLabel>Made from</FieldLabel>
          <SearchableSelect<string>
            items={[LONG_NAME]}
            value={LONG_NAME}
            onValueChange={() => {}}
            itemToKey={(name) => name}
            itemToStringLabel={(name) => name}
            searchLabel="Search products"
            wrap={wrap}
          />
        </Field>
        <DialogFooter>
          <Button>Continue</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/**
 * `long-names` (LAY-17, TYP-19, API-35): a no-wrap control showing a long name stays inside the
 * dialog — the popup's one `minmax(0, 1fr)` column cannot be widened past the cap — a long
 * unbroken word breaks inside the popup, a wrapped title sits on snug lines, and `wrap` shows the
 * whole value on a trigger that still measures its fixed height on one line.
 */
test("long-names: overlays keep a long name inside, and wrap shows it whole", async () => {
  for (const wrap of [false, true]) {
    const screen = await render(<LongNameDialog wrap={wrap} />);
    await settle();
    const popup = document.querySelector<HTMLElement>(
      '[data-slot="dialog-content"]',
    )!;
    const frame = popup.getBoundingClientRect();
    // 320px viewport less upstream's 1rem gutter each side.
    expect(Math.round(frame.width), `wrap=${wrap}: popup width`).toBe(288);
    const trigger = document.querySelector<HTMLElement>(
      '[data-slot="searchable-select-trigger"]',
    )!;
    expect(
      within(trigger.getBoundingClientRect(), frame),
      `wrap=${wrap}: the field stays inside the popup`,
    ).toBe(true);
    const action = screen.getByRole("button", { name: "Continue" }).element();
    expect(
      within(action.getBoundingClientRect(), frame),
      `wrap=${wrap}: the footer stays inside the popup`,
    ).toBe(true);
    const description = document.querySelector<HTMLElement>(
      '[data-slot="dialog-description"]',
    )!;
    expect(
      description.scrollWidth <= description.clientWidth + 1,
      `wrap=${wrap}: a long unbroken word breaks inside the popup`,
    ).toBe(true);
    const title = document.querySelector<HTMLElement>(
      '[data-slot="dialog-title"]',
    )!;
    expect(getComputedStyle(title).lineHeight).toBe("22px");
    expect(title.getBoundingClientRect().height).toBeGreaterThan(22);
    // The header keeps clear of the corner ×: the wrapped title ends before it.
    const close = document
      .querySelector<HTMLElement>('[data-slot="dialog-close"]')!
      .getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(title);
    const textRight = Math.max(
      ...[...range.getClientRects()].map((line) => line.right),
    );
    expect(
      textRight <= close.left,
      `wrap=${wrap}: the title ends before the close × (${textRight} > ${close.left})`,
    ).toBe(true);
    const value = trigger.querySelector<HTMLElement>("span")!;
    if (wrap) {
      expect(trigger.getBoundingClientRect().height).toBeGreaterThan(32);
      expect(
        value.scrollWidth <= value.clientWidth + 1,
        "wrap: the whole value shows, nothing cut",
      ).toBe(true);
    } else {
      expect(trigger.getBoundingClientRect().height).toBe(32);
    }
    await screen.unmount();
  }

  const alert = await render(
    <AlertDialog defaultOpen>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {LONG_WORD}?</AlertDialogTitle>
          <AlertDialogDescription>
            {LONG_WORD} moves to Trash.
          </AlertDialogDescription>
        </AlertDialogHeader>
      </AlertDialogContent>
    </AlertDialog>,
  );
  await settle();
  const alertPopup = document.querySelector<HTMLElement>(
    '[data-slot="alert-dialog-content"]',
  )!;
  for (const slot of ["alert-dialog-title", "alert-dialog-description"]) {
    const part = document.querySelector<HTMLElement>(`[data-slot="${slot}"]`)!;
    expect(
      within(part.getBoundingClientRect(), alertPopup.getBoundingClientRect()),
      `${slot} stays inside the alert dialog`,
    ).toBe(true);
    expect(part.scrollWidth <= part.clientWidth + 1, slot).toBe(true);
  }
  await alert.unmount();

  // A sheet header with no SheetAction keeps clear of its corner × the same way.
  const sheet = await render(
    <Sheet defaultOpen>
      <SheetContent>
        <SheetHeader>
          {/* One unbroken word fills each line to the header's edge. */}
          <SheetTitle>{LONG_WORD}</SheetTitle>
        </SheetHeader>
      </SheetContent>
    </Sheet>,
  );
  await settle();
  const sheetTitle = document.querySelector<HTMLElement>(
    '[data-slot="sheet-title"]',
  )!;
  const sheetClose = document
    .querySelector<HTMLElement>('[data-slot="sheet-close"]')!
    .getBoundingClientRect();
  const sheetRange = document.createRange();
  sheetRange.selectNodeContents(sheetTitle);
  const sheetRight = Math.max(
    ...[...sheetRange.getClientRects()].map((line) => line.right),
  );
  expect(
    sheetRight <= sheetClose.left,
    `the sheet title ends before the close × (${sheetRight} > ${sheetClose.left})`,
  ).toBe(true);
  await sheet.unmount();
});

test("long-names: a wrap trigger measures its fixed height on one line and grows past it", async () => {
  const products = [
    { label: LONG_NAME, value: "long" },
    { label: "Beta", value: "short" },
  ];
  const screen = await render(
    <div className="flex w-72 flex-col gap-2">
      {(["default", "sm"] as const).map((size) =>
        (["short", "long"] as const).map((pick) => (
          <React.Fragment key={`${size}-${pick}`}>
            <Select items={products} defaultValue={pick}>
              <SelectTrigger
                wrap
                size={size}
                data-testid={`select-${size}-${pick}`}
                aria-label={`Select ${size} ${pick}`}
              >
                <SelectValue />
              </SelectTrigger>
            </Select>
            <SearchableSelect<string>
              items={[LONG_NAME, "Beta"]}
              value={pick === "long" ? LONG_NAME : "Beta"}
              onValueChange={() => {}}
              itemToKey={(name) => name}
              itemToStringLabel={(name) => name}
              searchLabel="Search products"
              aria-label={`Searchable ${size} ${pick}`}
              size={size}
              wrap
              data-slot={`searchable-${size}-${pick}`}
            />
          </React.Fragment>
        )),
      )}
    </div>,
  );
  await settle();
  const fixed = { default: 32, sm: 28 };
  for (const size of ["default", "sm"] as const) {
    for (const pick of ["short", "long"] as const) {
      const select = screen.container
        .querySelector<HTMLElement>(`[data-testid="select-${size}-${pick}"]`)!
        .getBoundingClientRect().height;
      const searchable = screen.container
        .querySelector<HTMLElement>(
          `[data-slot="searchable-${size}-${pick}-trigger"]`,
        )!
        .getBoundingClientRect().height;
      if (pick === "short") {
        expect(select, `Select ${size}, one line`).toBe(fixed[size]);
        expect(searchable, `SearchableSelect ${size}, one line`).toBe(
          fixed[size],
        );
      } else {
        expect(select, `Select ${size}, wrapped`).toBeGreaterThan(fixed[size]);
        expect(searchable, `SearchableSelect ${size}, wrapped`).toBeGreaterThan(
          fixed[size],
        );
      }
    }
  }

  // The options wrap in the trigger-wide popup instead of being clipped by its overflow-x.
  const list = await render(
    <div className="w-72">
      <Select items={products} defaultValue="short" defaultOpen>
        <SelectTrigger wrap aria-label="Open select">
          <SelectValue />
        </SelectTrigger>
        <SelectContent wrap>
          {products.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>,
  );
  await settle();
  const popup = document.querySelector<HTMLElement>(
    '[data-slot="select-content"]',
  )!;
  expect(popup.scrollWidth <= popup.clientWidth + 1).toBe(true);
  const option = list.getByRole("option", { name: LONG_NAME }).element();
  expect(option.getBoundingClientRect().height).toBeGreaterThan(32);
  await list.unmount();
});

/**
 * A word with no break opportunity at all — no hyphen, no space, no punctuation — so nothing but
 * `overflow-wrap` (and a track that can shrink below its min-content) keeps it inside.
 */
const UNBROKEN = "Alphatrimless".repeat(16);

/** `part` lies inside `frame` and its own box does not overflow sideways. */
function expectInside(part: Element | null, frame: Element, label: string) {
  expect(part, `${label}: rendered`).not.toBeNull();
  const box = part!.getBoundingClientRect();
  expect(
    within(box, frame.getBoundingClientRect()),
    `${label}: inside (${Math.round(box.left)}–${Math.round(box.right)} in ` +
      `${Math.round(frame.getBoundingClientRect().left)}–${Math.round(frame.getBoundingClientRect().right)})`,
  ).toBe(true);
  expect(
    part!.scrollWidth <= part!.clientWidth + 1,
    `${label}: no sideways overflow (${part!.scrollWidth} > ${part!.clientWidth})`,
  ).toBe(true);
}

const $ = (slot: string) =>
  document.querySelector<HTMLElement>(`[data-slot="${slot}"]`);

/**
 * `long-names` with a genuinely unbroken word, in every overlay and picker LAY-17 and API-35
 * cover: the dialog's header, title and description; the alert dialog with and without media,
 * below and above `sm` (the media layout changes there); a sheet header with an action, LTR and
 * RTL, whose action stays on the panel and off the corner ×; the drawer; the popover; and the
 * `wrap` select and searchable-select triggers and options.
 */
test("long-names: a genuinely unbroken word stays inside every overlay", async () => {
  const dialog = await render(
    <Dialog defaultOpen>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{UNBROKEN}</DialogTitle>
          <DialogDescription>{UNBROKEN}</DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>,
  );
  await settle();
  const dialogPopup = $("dialog-content")!;
  for (const slot of ["dialog-header", "dialog-title", "dialog-description"])
    expectInside($(slot), dialogPopup, slot);
  expect(
    $("dialog-title")!.getBoundingClientRect().right <=
      $("dialog-close")!.getBoundingClientRect().left,
    "the dialog title clears the corner ×",
  ).toBe(true);
  await dialog.unmount();

  try {
    for (const [width, height] of [
      [320, 812],
      [1280, 800],
    ] as const) {
      await page.viewport(width, height);
      for (const media of [false, true]) {
        const alert = await render(
          <AlertDialog defaultOpen>
            <AlertDialogContent>
              <AlertDialogHeader>
                {media ? <AlertDialogMedia>!</AlertDialogMedia> : null}
                <AlertDialogTitle>{UNBROKEN}</AlertDialogTitle>
                <AlertDialogDescription>{UNBROKEN}</AlertDialogDescription>
              </AlertDialogHeader>
            </AlertDialogContent>
          </AlertDialog>,
        );
        await settle();
        const popup = $("alert-dialog-content")!;
        for (const slot of [
          "alert-dialog-header",
          "alert-dialog-title",
          "alert-dialog-description",
        ])
          expectInside($(slot), popup, `${slot} @${width} media=${media}`);
        await alert.unmount();
      }

      for (const dir of ["ltr", "rtl"] as const) {
        const sheet = await render(
          <DirectionProvider direction={dir}>
            <Sheet defaultOpen>
              <SheetContent dir={dir}>
                <SheetHeader>
                  <SheetTitle>{UNBROKEN}</SheetTitle>
                  <SheetAction>
                    <Button size="sm">Duplicate</Button>
                  </SheetAction>
                </SheetHeader>
              </SheetContent>
            </Sheet>
          </DirectionProvider>,
        );
        await settle();
        const panel = $("sheet-content")!;
        const label = `sheet @${width} ${dir}`;
        expectInside($("sheet-title"), panel, `${label} title`);
        expectInside($("sheet-action"), panel, `${label} action`);
        const action = $("sheet-action")!.getBoundingClientRect();
        const close = $("sheet-close")!.getBoundingClientRect();
        expect(
          dir === "ltr"
            ? action.right <= close.left
            : action.left >= close.right,
          `${label}: the action stays off the corner ×`,
        ).toBe(true);
        const title = $("sheet-title")!.getBoundingClientRect();
        expect(
          dir === "ltr"
            ? title.right <= action.left
            : title.left >= action.right,
          `${label}: the title stays off the action`,
        ).toBe(true);
        await sheet.unmount();
      }
    }
  } finally {
    await page.viewport(320, 812);
  }

  const drawer = await render(
    <Drawer defaultOpen>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{UNBROKEN}</DrawerTitle>
          <DrawerDescription>{UNBROKEN}</DrawerDescription>
        </DrawerHeader>
      </DrawerContent>
    </Drawer>,
  );
  await settle();
  const drawerPopup = $("drawer-popup")!;
  for (const slot of ["drawer-header", "drawer-title", "drawer-description"])
    expectInside($(slot), drawerPopup, slot);
  await drawer.unmount();

  const popover = await render(
    <Popover defaultOpen>
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>{UNBROKEN}</PopoverTitle>
          <PopoverDescription>{UNBROKEN}</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>,
  );
  await settle();
  const popoverPopup = $("popover-content")!;
  for (const slot of ["popover-header", "popover-title", "popover-description"])
    expectInside($(slot), popoverPopup, slot);
  await popover.unmount();

  const items = [
    { label: UNBROKEN, value: "unbroken" },
    { label: "Beta", value: "beta" },
  ];
  const pickers = await render(
    <div data-testid="column" className="flex w-72 flex-col gap-2">
      <Select items={items} defaultValue="unbroken">
        <SelectTrigger aria-label="Plain select">
          <SelectValue />
        </SelectTrigger>
      </Select>
      <Select items={items} defaultValue="unbroken">
        <SelectTrigger wrap aria-label="Wrap select" data-testid="wrap-select">
          <SelectValue />
        </SelectTrigger>
      </Select>
      <SearchableSelect<string>
        items={[UNBROKEN, "Beta"]}
        value={UNBROKEN}
        onValueChange={() => {}}
        itemToKey={(name) => name}
        itemToStringLabel={(name) => name}
        searchLabel="Search products"
        aria-label="Plain searchable"
        data-slot="plain-searchable"
      />
      <SearchableSelect<string>
        items={[UNBROKEN, "Beta"]}
        value={UNBROKEN}
        onValueChange={() => {}}
        itemToKey={(name) => name}
        itemToStringLabel={(name) => name}
        searchLabel="Search products"
        aria-label="Wrap searchable"
        data-slot="wrap-searchable"
        wrap
      />
    </div>,
  );
  await settle();
  const column = pickers.getByTestId("column").element();
  // A plain trigger cuts the value inside its own box; a `wrap` trigger shows all of it.
  for (const label of ["Plain select", "Plain searchable"])
    expect(
      within(
        pickers
          .getByRole("combobox", { name: label })
          .element()
          .getBoundingClientRect(),
        column.getBoundingClientRect(),
      ),
      `${label}: inside its column`,
    ).toBe(true);
  for (const label of ["Wrap select", "Wrap searchable"]) {
    const trigger = pickers.getByRole("combobox", { name: label }).element();
    expectInside(trigger, column, label);
    expect(trigger.getBoundingClientRect().height, label).toBeGreaterThan(32);
  }
  await pickers.unmount();

  const selectList = await render(
    <div className="w-72">
      <Select items={items} defaultValue="beta" defaultOpen>
        <SelectTrigger wrap aria-label="Open select">
          <SelectValue />
        </SelectTrigger>
        <SelectContent wrap>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>,
  );
  await settle();
  const selectPopup = $("select-content")!;
  expectInside(
    selectList.getByRole("option", { name: UNBROKEN }).element(),
    selectPopup,
    "select option",
  );
  await selectList.unmount();

  const searchableList = await render(
    <div className="w-72">
      <SearchableSelect<string>
        items={[UNBROKEN, "Beta"]}
        value={null}
        onValueChange={() => {}}
        itemToKey={(name) => name}
        itemToStringLabel={(name) => name}
        searchLabel="Search products"
        aria-label="Open searchable"
        open
        wrap
      />
    </div>,
  );
  await settle();
  const searchablePopup = $("combobox-content")!;
  expectInside(
    searchableList.getByRole("option", { name: UNBROKEN }).element(),
    searchablePopup,
    "searchable-select option",
  );
  await searchableList.unmount();
});

/**
 * KpiGrid sizes its tracks by its own width, not the viewport, and balances them: four tiles take
 * two a row in a 358px phone column and four in a 960px column. A long label wraps to two lines at
 * most (its title holds it); a long value wraps inside the tile — nothing overflows.
 */
for (const [width, tracks] of [
  [358, 2],
  [960, 4],
] as const) {
  test(`KpiGrid at ${width}px: ${tracks} tiles a row, labels and values wrap, never cut`, async () => {
    const screen = await render(
      <div style={{ width: `${width}px` }}>
        <KpiGrid>
          <KpiCard
            label="Waiting on you for a decision"
            value="12"
            hint="Why."
          />
          <KpiCard label="Median run" value="12 h 41 min 9 s" />
          <KpiCard label="Runs" value="1,284" />
          <KpiCard label="Helpful" value={null} empty="Needs 5 ratings" />
        </KpiGrid>
      </div>,
    );
    const grid = screen.container.querySelector<HTMLElement>(
      '[data-slot="kpi-grid"]',
    )!;
    expect(getComputedStyle(grid).gridTemplateColumns.split(" ").length).toBe(
      tracks,
    );
    const box = grid.getBoundingClientRect();
    // A label wraps at its words (two lines here), never cut.
    for (const el of grid.querySelectorAll<HTMLElement>(
      '[data-slot="stat-label"]',
    )) {
      expect(el.getBoundingClientRect().height).toBeLessThanOrEqual(
        parseFloat(getComputedStyle(el).lineHeight) * 2 + 0.5,
      );
      expect(getComputedStyle(el).textOverflow).not.toBe("ellipsis");
      expect(el.getBoundingClientRect().right).toBeLessThanOrEqual(
        box.right + 0.5,
      );
    }
    // A value never is: it wraps inside its tile.
    for (const el of grid.querySelectorAll<HTMLElement>(
      '[data-slot="stat-value"]',
    )) {
      expect(getComputedStyle(el).textOverflow).not.toBe("ellipsis");
      expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth);
      expect(el.getBoundingClientRect().right).toBeLessThanOrEqual(
        box.right + 0.5,
      );
    }
    if (width === 358) {
      // At the phone width the long label and the long value both take more than one line.
      const label = grid.querySelector<HTMLElement>(
        '[data-slot="stat-label"]',
      )!;
      const value = grid.querySelectorAll<HTMLElement>(
        '[data-slot="stat-value"]',
      )[1]!;
      for (const el of [label, value])
        expect(el.getBoundingClientRect().height).toBeGreaterThan(
          parseFloat(getComputedStyle(el).fontSize) * 1.9,
        );
    }
  });
}

/**
 * BRD-12 (amended 2026-11-18): a part that sits in a rounded corner is concentric with it. Its
 * corner is the container's minus the inset measured from the container's OUTER edge (border plus
 * padding) — on each axis on its own — and a part that reaches half its own size is simply round.
 * Measured on the painted boxes once every open animation has settled, so a padding or border
 * change that breaks the arithmetic fails here.
 */
// An open popup's enter animation (`data-open:animate-in zoom-in-95`: scale 0.95 → 1) can start
// a frame after mount, so awaiting `getAnimations()` straight away could find none and measure
// the popup mid-zoom: a 6px inset read at 95% is 5.7px, and a 16px corner then "wants" 10.3 where
// the CSS gives 10 (the intermittent BRD-12 failure). Wait two frames for transitions to start,
// then for every finite one to finish, until a frame passes with none running.
const nextFrame = () =>
  new Promise<void>((done) =>
    requestAnimationFrame(() => requestAnimationFrame(() => done())),
  );
async function settled() {
  for (;;) {
    await nextFrame();
    const running = document
      .getAnimations()
      .filter(
        (a) =>
          a.playState === "running" &&
          a.effect?.getComputedTiming().endTime !== Infinity,
      );
    if (running.length === 0) return;
    await Promise.all(running.map((a) => a.finished.catch(() => undefined)));
  }
}
function cornerOf(el: Element) {
  const r = el.getBoundingClientRect();
  return Math.min(
    parseFloat(getComputedStyle(el).borderTopLeftRadius),
    r.width / 2,
    r.height / 2,
  );
}
function expectConcentric(
  outer: Element,
  inner: Element,
  axes: "both" | "x" = "both",
) {
  const o = outer.getBoundingClientRect();
  const i = inner.getBoundingClientRect();
  const outerRadius = parseFloat(getComputedStyle(outer).borderTopLeftRadius);
  const round = Math.min(i.width / 2, i.height / 2);
  const insetX = Math.min(i.left - o.left, o.right - i.right);
  const insetY = Math.min(i.top - o.top, o.bottom - i.bottom);
  const want = (inset: number) => Math.min(outerRadius - inset, round);
  const got = cornerOf(inner);
  expect({ axis: "x", insetX, got }).toEqual({
    axis: "x",
    insetX,
    got: want(insetX),
  });
  if (axes === "both")
    expect({ axis: "y", insetY, got }).toEqual({
      axis: "y",
      insetY,
      got: want(insetY),
    });
}

test("concentric corners: menu, select and command rows, and the dialog's close (BRD-12)", async () => {
  await page.viewport(1024, 768);
  const menu = await render(
    <DropdownMenu open>
      <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
      <DropdownMenuContent data-testid="menu">
        <DropdownMenuItem data-testid="menu-row">First</DropdownMenuItem>
        <DropdownMenuItem>Second</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>,
  );
  await expect.element(menu.getByTestId("menu-row")).toBeVisible();
  await settled();
  expectConcentric(
    menu.getByTestId("menu").element(),
    menu.getByTestId("menu-row").element(),
  );
  await menu.unmount();

  // Items straight in SelectContent, the way apps write it: the list carries the inset.
  const select = await render(
    <Select open defaultValue="a">
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent data-testid="select" alignItemWithTrigger={false}>
        <SelectItem value="a" data-testid="select-row">
          A
        </SelectItem>
        <SelectItem value="b">B</SelectItem>
      </SelectContent>
    </Select>,
  );
  await expect.element(select.getByTestId("select-row")).toBeVisible();
  await settled();
  expectConcentric(
    select.getByTestId("select").element(),
    select.getByTestId("select-row").element(),
  );
  await select.unmount();

  const dialog = await render(
    <Dialog open>
      <DialogContent data-testid="dialog">
        <DialogTitle>Title</DialogTitle>
      </DialogContent>
    </Dialog>,
  );
  await expect.element(dialog.getByTestId("dialog")).toBeVisible();
  await settled();
  expectConcentric(
    dialog.getByTestId("dialog").element(),
    document.querySelector('[data-slot="dialog-close"]')!,
  );
  await dialog.unmount();

  const command = await render(
    <CommandDialog open>
      <Command>
        <CommandInput placeholder="Search" />
        <CommandList>
          <CommandGroup heading="Go">
            <CommandItem>Home</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
    </CommandDialog>,
  );
  await expect.element(command.getByText("Home")).toBeVisible();
  await settled();
  const palette = document.querySelector('[data-slot="dialog-content"]')!;
  expectConcentric(
    palette,
    document.querySelector('[data-slot="input-group"]')!,
  );
  // A row sits below the search box, so only its sides meet the palette's corner arc.
  expectConcentric(
    palette,
    document.querySelector('[data-slot="command-item"]')!,
    "x",
  );
  await command.unmount();
});

test("the top bar's search: a capsule whose search and Ask sit 3px in on every side (BRD-12, 2026-11-19)", async () => {
  await page.viewport(1280, 768);
  const bar = await render(
    <GlobalBar>
      <GlobalBarCenter>
        <GlobalBarSearch
          label="Search or ask anything…"
          ask={{ label: "Ask William", onClick: () => undefined }}
        />
      </GlobalBarCenter>
    </GlobalBar>,
  );
  const box = document.querySelector('[data-slot="global-bar-search"]')!;
  const search = box.querySelector("button")!;
  const ask = box.querySelector('[data-slot="global-bar-search-ask"]')!;
  await expect.element(search).toBeVisible();
  const o = box.getBoundingClientRect();
  const insets = (el: Element) => {
    const r = el.getBoundingClientRect();
    return { top: r.top - o.top, bottom: o.bottom - r.bottom };
  };
  // Even top and bottom on both fills, the search's start and Ask's end too: no fill touches
  // the ring while its sides keep a gap (the operator's report).
  expect(insets(search)).toEqual({ top: 3, bottom: 3 });
  expect(insets(ask)).toEqual({ top: 3, bottom: 3 });
  expect(search.getBoundingClientRect().left - o.left).toBe(3);
  expect(o.right - ask.getBoundingClientRect().right).toBe(3);
  expectConcentric(box, search);
  expectConcentric(box, ask);
  await bar.unmount();
});

test("the bar's search palette opens on its box: same left edge and width at every size (LAY-26, 2026-11-19)", async () => {
  // History sits before the box, so the box is right of the window's centre (the operator's
  // report: the palette, centred on the window, opened 40-80px left of it).
  // 600px: the box shrinks to its icon, so the palette is wider and centred on it. `rtl`: the bar
  // alone is right-to-left while the palette is portalled into a left-to-right body.
  for (const [width, ask, rtl] of [
    [1512, true, false],
    [1512, false, false],
    [1280, true, false],
    [1024, true, false],
    [800, true, false],
    [600, true, false],
    [1280, true, true],
  ] as const) {
    await page.viewport(width, 800);
    const screen = await render(
      <>
        <div dir={rtl ? "rtl" : undefined}>
          <GlobalBar>
            <GlobalBarLeading>
              <Button size="icon-sm" aria-label="Columns">
                C
              </Button>
            </GlobalBarLeading>
            <GlobalBarCenter>
              <Button size="sm">History</Button>
              <GlobalBarSearch
                label="Search or ask anything…"
                ask={
                  ask
                    ? { label: "Ask William", onClick: () => undefined }
                    : undefined
                }
              />
            </GlobalBarCenter>
            <GlobalBarTrailing>
              <Button size="sm">Help</Button>
            </GlobalBarTrailing>
          </GlobalBar>
        </div>
        <CommandSearch open onOpenChange={() => undefined} placement="bar">
          <CommandSearchInput />
          <CommandSearchResults>
            <CommandGroup heading="Places">
              <CommandItem>Home</CommandItem>
            </CommandGroup>
          </CommandSearchResults>
        </CommandSearch>
      </>,
    );
    await expect.element(screen.getByText("Home")).toBeVisible();
    await settled();
    const label = `${width}px${ask ? ", ask" : ""}${rtl ? ", rtl" : ""}`;
    const box = document
      .querySelector('[data-slot="global-bar-search"]')!
      .getBoundingClientRect();
    const palette = document.querySelector('[data-slot="dialog-content"]')!;
    const field = palette.querySelector('[data-slot="input-group"]')!;
    const p = palette.getBoundingClientRect();
    const f = field.getBoundingClientRect();
    if (box.width + 8 >= 320) {
      // The field lands on the box (with or without Ask, one 32px box): the text doesn't move.
      expect({
        label,
        left: f.left,
        middle: f.top + f.height / 2,
        width: f.width,
      }).toEqual({
        label,
        left: box.left,
        middle: box.top + box.height / 2,
        width: box.width,
      });
      expectConcentric(palette, field, "x");
    } else {
      // A box too narrow for results: a 320px palette centred on it, held inside the window's
      // 16px gutters.
      const expected = Math.min(
        Math.max(box.left + box.width / 2 - 160, 16),
        width - 16 - 320,
      );
      expect({ label, left: p.left, width: p.width }).toEqual({
        label,
        left: expected,
        width: 320,
      });
    }
    expect(p.left, label).toBeGreaterThanOrEqual(16);
    expect(p.right, label).toBeLessThanOrEqual(width - 16);
    await screen.unmount();
  }
});

test('a "fill" board ends where its page scrolls: one vertical scroller, never two (BRD-SCR, 2026-11-19)', async () => {
  await page.viewport(1280, 800);
  const cards = Array.from({ length: 30 }, (_, i) => ({
    id: `c${i}`,
    name: `Card ${i}`,
  }));
  const board = (
    <Board<{ id: string; name: string }>
      aria-label="Deals"
      height="fill"
      columns={[
        { id: "a", title: "A", items: cards },
        { id: "b", title: "B", items: cards.slice(0, 3) },
      ]}
      getItemId={(card) => card.id}
      getItemLabel={(card) => card.name}
      renderCard={(card) => <span>{card.name}</span>}
      onMove={() => undefined}
    />
  );
  // Flex and grid pages; the board alone or inside a `display: contents` wrapper; a footer after
  // it, itself flattened through a contents wrapper.
  for (const layout of ["flex", "grid"] as const)
    for (const wrapped of [false, true]) {
      const screen = await render(
        <div
          data-testid="page"
          className={
            layout === "flex"
              ? "relative flex h-[600px] flex-col gap-6 overflow-y-auto pb-8"
              : "relative grid h-[600px] auto-rows-min gap-6 overflow-y-auto pb-8"
          }
        >
          <h1 className="h-20 shrink-0">Tasks</h1>
          {wrapped ? <div className="contents">{board}</div> : board}
          <div className="contents">
            <footer data-testid="footer" className="h-10 shrink-0">
              Footer
            </footer>
          </div>
        </div>,
      );
      const scroller = screen.getByTestId("page").element() as HTMLElement;
      const overflow = () => scroller.scrollHeight - scroller.clientHeight;
      const label = `${layout}${wrapped ? ", wrapped" : ""}`;
      await expect
        .poll(overflow, {
          message: `${label}: the page scrolls besides the lanes`,
        })
        .toBeLessThanOrEqual(0);
      // Stable: the measured height doesn't flip between values on later frames.
      const el = document.querySelector<HTMLElement>('[data-slot="board"]')!;
      const first = el.getBoundingClientRect().height;
      await new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r)),
      );
      expect(el.getBoundingClientRect().height).toBe(first);
      // A footer that grows is measured again.
      (screen.getByTestId("footer").element() as HTMLElement).style.height =
        "120px";
      await expect
        .poll(overflow, {
          message: `${label}: a taller footer gave the page a scroll`,
        })
        .toBeLessThanOrEqual(0);
      await screen.unmount();
    }
});
