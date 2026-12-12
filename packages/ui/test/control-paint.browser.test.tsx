import "./contrast.css"; // compiled Tailwind + @vegastack token theme (Vite via @tailwindcss/vite)
import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { afterEach, beforeAll, describe, expect, test } from "vitest";

import { Field, FieldError, FieldLabel } from "../registry/ui/field";
import { Input } from "../registry/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "../registry/ui/input-group";
import { NumberField } from "../registry/ui/number-field";
import { Switch } from "../registry/ui/switch";
import { Textarea } from "../registry/ui/textarea";
import { Toaster, toast } from "../registry/ui/toast";
import { Toggle } from "../registry/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "../registry/ui/toggle-group";
import { isTransparent, paintedColor } from "./color";

/**
 * CONTROL-PAINT CONTRACTS — what the browser paints, not what the source authored.
 *
 * WHY THIS LANE EXISTS (2026-09-09)
 *   Four "class-glue" defects shipped to consumers for a full release: two adjacent string
 *   literals concatenated with `+` and no separating space, so the utility on either side of the
 *   seam was destroyed. Every class literal read correctly in review, `design-lint` reported clean,
 *   and `transition-pairing` positively PASSED on a literal whose ease token no longer reached the
 *   element. The Switch measured `background-color: rgba(0, 0, 0, 0)` and `padding: 0px` in BOTH
 *   states — a track with no colour at all, on/off conveyed only by thumb position.
 *
 *   `design-lint`'s `class-glue` rule now rejects that seam structurally, and it is the primary
 *   gate. This lane is the independent one: it asserts the RESULT rather than the shape of the
 *   source, so a future defect that destroys the same utilities by some other mechanism — a
 *   cascade collision, a tailwind-merge conflict, a token rename — is caught too.
 *
 * THE REFERENCE-FIXTURE TECHNIQUE
 *   Rather than hardcode colour strings (which pins the lane to today's token VALUES and turns
 *   every legitimate retune red), each assertion compares against a control the system already
 *   paints correctly, mounted in the same page: a bare `<Input aria-invalid />` is the reference
 *   for "the invalid border tint", and `getComputedStyle(document.documentElement)` supplies the
 *   token for the flat colour assertions. The comparison is therefore about the RULE, not the hue.
 */

/** Resolve a design token to the value the document actually computes for it. */
const token = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/**
 * Compare two computed colours by their numeric components. Chromium serialises the same colour
 * as `oklch(L C H / a)` when it comes straight from a token and as `oklab(…)` once it has been
 * composited through an alpha modifier, so a string comparison across those two forms is noise.
 */
const numbers = (value: string) =>
  (value.match(/-?\d+(?:\.\d+)?/g) ?? []).map((n) => Number(n));

/**
 * Every query is scoped to the mounted container, never `document`. A page-wide
 * `document.querySelector("button")` picks up whatever an earlier test in the file left behind —
 * measured 2026-09-09: it returned the Switch's own `<button>` root instead of the NumberField
 * stepper, and three assertions went red for a reason that had nothing to do with the component.
 */
const within = (container: Element) => ({
  testId: (id: string) =>
    container.querySelector(`[data-testid="${id}"]`) as HTMLElement,
  slot: (name: string) =>
    container.querySelector(`[data-slot="${name}"]`) as HTMLElement,
  one: (selector: string) => container.querySelector(selector) as HTMLElement,
});

describe("toast content geometry", () => {
  afterEach(() => toast.close());

  test("copy and controls stay centered with and without a description", async () => {
    await render(<Toaster />);

    const measure = (title: string) => {
      const root = [
        ...document.querySelectorAll<HTMLElement>('[data-slot="toast"]'),
      ].find((element) => element.textContent?.includes(title));
      const row = root?.querySelector<HTMLElement>(
        '[data-slot="toast-content"]',
      );
      const copy = root?.querySelector<HTMLElement>(
        '[data-slot="toast-title"]',
      )?.parentElement;
      const close = root?.querySelector<HTMLElement>(
        '[data-slot="toast-close"]',
      );
      expect(root && row && copy && close).toBeTruthy();
      // Upstream pads the CONTENT row, not the root — the root owns the stack transform and the
      // measured height. 12px, not upstream's 16px (BRD-12, operator 2026-11-20: the toast keeps
      // staging's height); the close sits centred on the row, well clear of the card's corner.
      expect(getComputedStyle(row!).paddingTop).toBe("12px");
      const center = (element: Element) => {
        const rect = element.getBoundingClientRect();
        return rect.top + rect.height / 2;
      };
      expect(Math.abs(center(copy!) - center(row!))).toBeLessThan(1);
      expect(Math.abs(center(close!) - center(row!))).toBeLessThan(1);
      return { root: root!, row: row! };
    };

    toast.add({ title: "Event created", timeout: 0 });
    await expect
      .poll(
        () => document.querySelector('[data-slot="toast-title"]')?.textContent,
      )
      .toBe("Event created");
    measure("Event created");

    toast.close();
    await expect
      .poll(() => document.querySelectorAll('[data-slot="toast"]').length)
      .toBe(0);
    toast.add({
      title: "Invitation sent",
      description: "sent to jane@vegastack.com",
      actionProps: { children: "Undo", onClick: () => {} },
      timeout: 0,
    });
    await expect
      .poll(() =>
        [...document.querySelectorAll('[data-slot="toast"]')].some((element) =>
          element.textContent?.includes("Invitation sent"),
        ),
      )
      .toBe(true);
    const { root, row } = measure("Invitation sent");
    const action = root.querySelector<HTMLElement>(
      '[data-slot="toast-action"]',
    )!;
    const close = root.querySelector<HTMLElement>('[data-slot="toast-close"]')!;
    const center = (element: Element) => {
      const rect = element.getBoundingClientRect();
      return rect.top + rect.height / 2;
    };
    expect(Math.abs(center(action) - center(row))).toBeLessThan(1);
    // Upstream deliberately gives the two controls different weight: the action is
    // `<Button variant="outline">` and paints a real surface, the close is `variant="ghost"` and
    // paints none. The pre-reset toast used one variant for both, so this assertion used to read
    // "same fill"; the claim now is the hierarchy upstream ships, measured rather than assumed.
    expect(isTransparent(getComputedStyle(action).backgroundColor)).toBe(false);
    expect(isTransparent(getComputedStyle(close).backgroundColor)).toBe(true);
    expect(action.getBoundingClientRect().height).toBe(28);
  });
});

/**
 * Wait two frames before measuring. A colour read in the same frame as the mount (or the focus)
 * serialises mid-transition — the same trap `geometry.browser.test.tsx` documents — so the
 * resting and settled values differ only by their serialisation form and a comparison reads as a
 * mismatch that is not one.
 */
const settle = () =>
  new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve(null))),
  );

/**
 * THE STAGE — every fixture mounts inside it, and it is `pointer-events: none`.
 *
 * The Playwright pointer keeps whatever position the previous test file left it in, and a fixture
 * mounted at the top-left of a fresh page lands under it. Measured 2026-09-09: in roughly half of
 * the runs where this file shared the suite with the other form tests, the fixtures matched
 * `:hover` — the reference `<Input aria-invalid />` painted the neutral HOVER tint
 * (`20%`, 0.2) instead of the destructive one, and the NumberField stepper
 * painted `hover:text-foreground`. Both components were behaving correctly; the lane was measuring
 * the wrong state and blaming the component for it.
 *
 * `pointer-events: none` makes `:hover` structurally unable to match, wherever the cursor happens
 * to be, and it changes none of the properties this file reads — colour, padding, easing, outline —
 * nor does it stop `element.focus()`. Moving the pointer instead would mean importing
 * `@vitest/browser/context` here, which pulled a mid-run dependency re-optimisation that reloaded
 * live pages across the whole suite. A lane about RESTING paint has to state where the pointer is;
 * this states that it cannot reach the stage at all.
 */
function Stage({ children }: { children: React.ReactNode }) {
  return <div style={{ pointerEvents: "none" }}>{children}</div>;
}

/**
 * COMPILED-CSS SENTINEL — and a WAIT, not just a check.
 *
 * `@tailwindcss/vite` generates this lane's stylesheet on demand, and when the file runs alongside
 * the rest of the suite the sheet can reach the page a few frames after the first test mounts.
 * Measured 2026-09-09: roughly one run in three, the reference `<Input aria-invalid />` read the
 * NEUTRAL `--input` hairline and the NumberField stepper read `--foreground` — not because either
 * component was wrong, but because no utility had been applied yet. A lane that measures an
 * unstyled page is the fail-open every compiled-CSS entry in this directory warns about, so this
 * hook blocks until the sheet is demonstrably live and fails loudly if it never becomes so.
 *
 * The sentinel exercises BOTH halves the assertions depend on: a theme token (`--muted-foreground`
 * must resolve, so `theme.css` is in) and a utility that consumes it (`text-muted-foreground` must
 * paint it, so Tailwind's generated layer is in). Checking only the token would go quiet on exactly
 * the failure above.
 */
beforeAll(async () => {
  const sentinel = document.createElement("div");
  sentinel.className = "size-6 text-muted-foreground";
  document.body.append(sentinel);
  const deadline = Date.now() + 10_000;
  let last = "";
  try {
    for (;;) {
      const style = getComputedStyle(sentinel);
      const expected = token("--muted-foreground");
      last = `width=${style.width} color=${style.color} --muted-foreground=${expected || "<unset>"}`;
      if (
        expected !== "" &&
        style.width === "24px" &&
        numbers(style.color).length > 0 &&
        numbers(style.color).join() === numbers(expected).join()
      )
        return;
      if (Date.now() > deadline)
        throw new Error(
          `the compiled stylesheet never reached the page: ${last}. Every assertion in this file ` +
            `measures compiled CSS and would be vacuous without it.`,
        );
      await new Promise((resolve) => requestAnimationFrame(resolve));
    }
  } finally {
    sentinel.remove();
  }
});

describe("Switch — the track is painted, in both states", () => {
  /**
   * The defect: `"…p-0.5" + "bg-accent data-checked:bg-primary" + "not-disabled:hover:…"` glued
   * into `p-0.5bg-accent` and `data-checked:bg-primarynot-disabled:hover:border-…`. FOUR
   * utilities destroyed at one stroke, and the surviving `not-disabled:data-checked:hover:` rung
   * meant the control appeared only while the pointer was over a checked switch.
   */
  test("the off-track is painted and the on-track is primary", async () => {
    const screen = await render(
      <Stage>
        <Switch data-testid="switch-off" aria-label="off" />
        <Switch data-testid="switch-on" aria-label="on" defaultChecked />
      </Stage>,
    );
    await settle();
    const q = within(screen.container);
    const off = getComputedStyle(q.testId("switch-off"));
    const on = getComputedStyle(q.testId("switch-on"));

    // COL-16 is decided as **shadcn**, so the off-track is no longer a named ladder rung — the
    // claim that survives is the one the class-glue defect broke: BOTH tracks are painted, and
    // they are painted DIFFERENTLY. The checked track is `primary`, which every checked control
    // in the system shares.
    expect(isTransparent(off.backgroundColor)).toBe(false);
    expect(numbers(off.backgroundColor)).not.toEqual(
      numbers(on.backgroundColor),
    );
    expect(numbers(on.backgroundColor)).toEqual(numbers(token("--primary")));

    // The inset that gives the thumb its uniform gap. Batch 3 of the shadcn reset put Switch back
    // on upstream's file, which centres a `size-4` thumb in an 18.4px track with `items-center`
    // and a translate rather than with `p-0.5`, so the surviving measurable fact is the GAP: the
    // thumb is smaller than the track it travels in, on both axes. `p-0.5` was the left-hand
    // casualty of the class-glue seam, and a passing colour assertion alone would still not catch
    // a thumb that filled its track.
    const offThumb = (
      within(screen.container).testId("switch-off")
        .firstElementChild as HTMLElement
    ).getBoundingClientRect();
    const offTrack = within(screen.container)
      .testId("switch-off")
      .getBoundingClientRect();
    expect(offThumb.height).toBeLessThan(offTrack.height);
    expect(offThumb.width).toBeLessThan(offTrack.width);
    expect(offThumb.height).toBeGreaterThan(0);
  });

  test("the thumb really transitions its transform, and only its transform", async () => {
    const screen = await render(
      <Stage>
        <Switch data-testid="switch-ease" aria-label="ease" />
      </Stage>,
    );
    await settle();
    const thumb = within(screen.container).testId("switch-ease")
      .firstElementChild as HTMLElement;
    const style = getComputedStyle(thumb);
    // RETARGETED IN BATCH 3, not weakened. The original claim was that the thumb travelled on
    // `--motion-ease-standard`; MOT-1..MOT-4 are decided as **shadcn**, so upstream's own
    // `transition-transform` (Tailwind's default curve) is the contract now and asserting our
    // token here would assert a rule this system no longer has. What the class-glue defect
    // destroyed and this still catches: the transition property surviving the seam at all.
    // `ease-standarddata-unchecked:translate-x-0` left BOTH halves broken.
    // Tailwind v4's `transition-transform` covers the whole transform family.
    expect(style.transitionProperty).toBe(
      "transform, translate, scale, rotate",
    );
    expect(Number.parseFloat(style.transitionDuration)).toBeGreaterThan(0);
  });
});

/*
 * "Text entry suppresses the global focus ring" USED to live here, mounting our `OTPInput` and
 * focusing one slot. Batch 7a of the shadcn reset retired that component for upstream's
 * `input-otp`, whose real control is ONE hidden input behind presentational slot divs — there is no
 * slot to focus. The claim is not dropped: `geometry.browser.test.tsx`'s `TEXT_ENTRY_SLOTS` pins
 * `[data-slot=input-otp]` to branch (B), asserting `outline-style: none` outright on a really
 * focused element, which is the stronger form of the same measurement.
 */

describe("NumberField — the stepper is muted ink with a hover step", () => {
  test("the stepper rests on muted-foreground, not foreground", async () => {
    const screen = await render(
      <Stage>
        <NumberField
          data-testid="nf-ink"
          aria-label="quantity"
          defaultValue={1}
        />
      </Stage>,
    );
    await settle();
    const stepper = within(screen.container).one("button");
    // `text-muted-foregroundhover:text-foreground` shipped the stepper at full `--foreground`
    // with no hover step at all — the seam destroyed both halves of the ink pair.
    expect(numbers(getComputedStyle(stepper).color)).toEqual(
      numbers(token("--muted-foreground")),
    );
    expect(numbers(token("--muted-foreground"))).not.toEqual(
      numbers(token("--foreground")),
    );
  });

  /**
   * FRM-13 is a LAYOUT exception, and layout is only true when it is painted: the steppers flank
   * the field at its full height, which is what makes each one a ≥24px pointer target inside a
   * 32px control without an invisible hit area. Stacked half-height spinners — the shape this
   * decision rejects — measure 16px and cannot be fixed by a class. Batch 7b rebuilt the chrome on
   * upstream's `InputGroup`, whose addons are `h-auto`, so nothing but this measurement would
   * notice the steppers quietly collapsing to their content box.
   */
  test("the steppers are full-height flanking targets (FRM-13, WCAG 2.5.8)", async () => {
    const screen = await render(
      <Stage>
        <NumberField aria-label="quantity" defaultValue={1} />
      </Stage>,
    );
    await settle();
    const q = within(screen.container);
    const group = q.one("[data-slot=number-field]");
    const groupBox = group.getBoundingClientRect();
    expect(Math.round(groupBox.height)).toBe(32);
    // Full height means the group's CONTENT box: a 32px control with a 1px hairline each side
    // leaves 30px, and a stepper that fills it is flush with both rules.
    for (const slot of [
      "number-field-decrement",
      "number-field-increment",
    ] as const) {
      const box = q.one(`[data-slot=${slot}]`).getBoundingClientRect();
      expect(Math.round(box.height)).toBe(group.clientHeight);
      expect(box.height).toBeGreaterThanOrEqual(24);
      expect(box.width).toBeGreaterThanOrEqual(24);
    }
    // Flanking, not stacked: the two sit on opposite inline edges, inside the hairline.
    const dec = q
      .one("[data-slot=number-field-decrement]")
      .getBoundingClientRect();
    const inc = q
      .one("[data-slot=number-field-increment]")
      .getBoundingClientRect();
    expect(Math.abs(dec.left - groupBox.left)).toBeLessThanOrEqual(1);
    expect(Math.abs(inc.right - groupBox.right)).toBeLessThanOrEqual(1);
  });
});

describe("NumberField — a value at its bound is not a disabled field", () => {
  /**
   * Base UI disables the stepper at `min`/`max` (a real `disabled` button), and upstream's
   * InputGroup dims the whole box for any disabled descendant. A field holding its minimum read as
   * disabled at half opacity and failed text contrast; only a disabled input may dim it.
   */
  test("at min the field keeps full opacity and only the decrement is disabled", async () => {
    const screen = await render(
      <Stage>
        <NumberField aria-label="quantity" value={1} min={1} max={9} />
      </Stage>,
    );
    await settle();
    const q = within(screen.container);
    const group = q.one("[data-slot=number-field]");
    expect(
      (q.one("[data-slot=number-field-decrement]") as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(Number(getComputedStyle(group).opacity)).toBe(1);
  });

  test("at max the increment alone is disabled", async () => {
    const screen = await render(
      <Stage>
        <NumberField aria-label="quantity" value={9} min={1} max={9} />
      </Stage>,
    );
    await settle();
    const q = within(screen.container);
    expect(
      (q.one("[data-slot=number-field-increment]") as HTMLButtonElement)
        .disabled,
    ).toBe(true);
    expect(
      Number(getComputedStyle(q.one("[data-slot=number-field]")).opacity),
    ).toBe(1);
  });

  test("a disabled field still dims", async () => {
    const screen = await render(
      <Stage>
        <NumberField aria-label="quantity" value={1} disabled />
      </Stage>,
    );
    await settle();
    const group = within(screen.container).one("[data-slot=number-field]");
    expect(Number(getComputedStyle(group).opacity)).toBe(0.5);
  });
});

describe("aria-invalid reaches the element that paints the tint", () => {
  /**
   * `aria-invalid` was accepted and inert on two controls: on the retired `OTPInput` it landed on
   * `OTPField.Root` and the slots never saw it; on `NumberField` it landed on the
   * `[data-field-group]` element itself, and `"rounded-lg border border-input bg-transparent transition-colors focus-within:border-ring data-focused:border-ring not-focus-within:aria-invalid:border-destructive not-focus-within:has-aria-invalid:border-destructive not-focus-within:data-invalid:border-destructive has-disabled:cursor-not-allowed has-disabled:bg-input/50 has-disabled:opacity-50 data-disabled:cursor-not-allowed data-disabled:bg-input/50 data-disabled:opacity-50 dark:bg-input/30"`'s `has-aria-invalid:` is a
   * `:has()` over DESCENDANTS. Both measured the neutral `--input` hairline.
   *
   * `<Input aria-invalid />` is the reference: it is the path that always worked.
   */
  test("a standalone invalid NumberField tints like an invalid Input", async () => {
    const screen = await render(
      <Stage>
        <Input data-testid="ref-invalid" aria-label="reference" aria-invalid />
        <NumberField aria-label="quantity" defaultValue={1} aria-invalid />
      </Stage>,
    );
    await settle();
    const q = within(screen.container);
    const reference = numbers(
      getComputedStyle(q.testId("ref-invalid")).borderTopColor,
    );
    const group = q.one("[data-field-group]");

    expect(numbers(getComputedStyle(group).borderTopColor)).toEqual(reference);
    // Non-vacuous: the reference really is a different colour from the resting hairline.
    expect(reference).not.toEqual(numbers(token("--input")));
  });

  /*
   * RETARGETED IN BATCH 3 OF THE SHADCN RESET, not weakened.
   *
   * This used to mount `<Field label error borderless>`, a fork-only API: Field pushed
   * `aria-invalid` into its child through context, and `borderless` flattened the control. Both are
   * gone — upstream's Field is layout and copy only, and the author writes `aria-invalid` on the
   * control. The DEFECT CLASS is not gone: a bordered field GROUP can still swallow the tint,
   * because its own border is the one that paints and the control inside it is borderless. That is
   * exactly `InputGroup`, so the claim moves there and keeps its reference fixture.
   */
  test("an invalid control inside an InputGroup tints the GROUP, like an invalid Input", async () => {
    const screen = await render(
      <Stage>
        <Input data-testid="ref-group" aria-label="reference" aria-invalid />
        <InputGroup data-testid="invalid-group">
          <InputGroupInput aria-label="amount" aria-invalid />
          <InputGroupAddon>
            <InputGroupText>$</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Stage>,
    );
    await settle();
    const q = within(screen.container);
    const reference = numbers(
      getComputedStyle(q.testId("ref-group")).borderTopColor,
    );
    expect(
      numbers(getComputedStyle(q.testId("invalid-group")).borderTopColor),
    ).toEqual(reference);
    // Non-vacuous: the reference really is a different colour from the resting hairline.
    expect(reference).not.toEqual(numbers(token("--input")));
  });

  test("a Field-wrapped Textarea takes the same tint as an invalid Input", async () => {
    const screen = await render(
      <Stage>
        <Input data-testid="ref-textarea" aria-label="reference" aria-invalid />
        <Field data-invalid>
          <FieldLabel htmlFor="notes">Notes</FieldLabel>
          <Textarea id="notes" data-testid="field-textarea" aria-invalid />
          <FieldError>Required</FieldError>
        </Field>
      </Stage>,
    );
    await settle();
    const q = within(screen.container);
    // Batch 3 moved `aria-invalid` onto the control itself (upstream's Field carries no context),
    // so this is now a claim about Textarea's OWN tint matching Input's — the two share one chrome
    // string, and a divergence would mean one of them lost its `not-focus:aria-invalid:` rung.
    expect(
      numbers(getComputedStyle(q.testId("field-textarea")).borderTopColor),
    ).toEqual(
      numbers(getComputedStyle(q.testId("ref-textarea")).borderTopColor),
    );
  });
});

describe("Toggle — the loading label is hidden by a box that still holds the width", () => {
  /**
   * WHY THIS LANE EXISTS (2026-09-22)
   *   `toggle.test.tsx` asserted `toHaveClass("opacity-0")` on the loading label and passed, while
   *   the shipped control wrapped that label in `className="contents opacity-0"`. `display: contents`
   *   generates NO box, so the element accepts neither the opacity nor a width: the label painted at
   *   full strength UNDER the spinner, and the control's reserved width collapsed to zero. The class
   *   was present the whole time — asserting the class is the fail-open, and only the compiled-CSS
   *   measurement can tell the two apart. Button's own lane has carried the
   *   `display).not.toBe("contents")` assertion since it was written; Toggle implements the same two
   *   rows (API-5, A11Y-12) and simply never had one.
   */
  test("A11Y-12: the label wrapper is a real box at opacity 0, not `display: contents`", async () => {
    const screen = await render(
      <Stage>
        <Toggle loading>
          <span data-testid="toggle-label">Bookmark</span>
        </Toggle>
      </Stage>,
    );
    await settle();
    const wrapper = within(screen.container).testId(
      "toggle-label",
    ).parentElement!;
    const style = getComputedStyle(wrapper);
    expect(style.display).not.toBe("contents");
    expect(wrapper.getClientRects().length).toBeGreaterThan(0);
    expect(wrapper.getBoundingClientRect().width).toBeGreaterThan(0);
    expect(style.opacity).toBe("0");
    // `visibility: hidden` would drop the label out of the accessibility tree and leave a loading
    // toggle with no discernible name, which is the other half of A11Y-12.
    expect(style.visibility).not.toBe("hidden");
  });

  // Both child shapes, at every size. Text alone exercises the anonymous flex item; icon + text is
  // what the docs fixture actually renders and is the shape that would expose a lost `gap` or a
  // descendant `[&_svg]` selector that stops reaching the icon once a wrapper sits between them.
  test.each(["default", "sm", "lg"] as const)(
    "API-5: loading does not move the toggle's width at size=%s, and the spinner is centered",
    async (size) => {
      const screen = await render(
        <Stage>
          <div className="flex gap-2">
            <Toggle data-testid="idle" size={size}>
              Bookmark
            </Toggle>
            <Toggle data-testid="busy" size={size} loading>
              Bookmark
            </Toggle>
            <Toggle data-testid="idle-icon" size={size}>
              <span className="size-4 shrink-0" />
              Bookmark
            </Toggle>
            <Toggle data-testid="busy-icon" size={size} loading>
              <span className="size-4 shrink-0" />
              Bookmark
            </Toggle>
          </div>
        </Stage>,
      );
      await settle();
      const q = within(screen.container);
      const width = (id: string) => q.testId(id).getBoundingClientRect().width;
      expect(Math.abs(width("busy") - width("idle"))).toBeLessThan(1);
      expect(Math.abs(width("busy-icon") - width("idle-icon"))).toBeLessThan(1);
      // …and the icon pair must actually be WIDER than the text-only pair, or both comparisons
      // would be satisfied by a wrapper that dropped its children entirely.
      expect(width("busy-icon")).toBeGreaterThan(width("busy") + 8);

      const busyEl = q.testId("busy");
      const busy = busyEl.getBoundingClientRect();

      const spinner = busyEl.querySelector('[data-slot="spinner"]')!;
      const box = spinner.getBoundingClientRect();
      expect(box.width).toBeGreaterThan(0);
      expect(getComputedStyle(spinner.parentElement!).opacity).toBe("1");
      expect(
        Math.abs(box.x + box.width / 2 - busy.x - busy.width / 2),
      ).toBeLessThan(1);
      expect(
        Math.abs(box.y + box.height / 2 - busy.y - busy.height / 2),
      ).toBeLessThan(1);
    },
  );

  test("the loading label keeps the root's gap between its icon and its text", async () => {
    const screen = await render(
      <Stage>
        <Toggle data-testid="idle">
          <span data-testid="idle-icon" className="size-4" />
          Bookmark
        </Toggle>
        <Toggle data-testid="busy" loading>
          <span data-testid="busy-icon" className="size-4" />
          Bookmark
        </Toggle>
      </Stage>,
    );
    await settle();
    const q = within(screen.container);
    // `gap-[inherit]` on the wrapper is what keeps the icon-to-label rhythm identical once the
    // children stop being direct flex items of the root.
    expect(
      getComputedStyle(q.testId("busy-icon").parentElement!).columnGap,
    ).toBe(getComputedStyle(q.testId("idle-icon").parentElement!).columnGap);
  });
});

describe("Toggle — API-39: pressed is a fill of its own, never the hover fill", () => {
  /**
   * Upstream paints a pressed toggle `bg-muted`, which is also its hover fill, so a pressed toggle
   * and a hovered unpressed one looked the same (Regent UXT-25, the Show subtasks toggle). API-39
   * fills pressed with the primary at 10% and moves the outline variant's pressed border to the
   * primary at 30%. Compared against the `--muted` token and the unpressed twin, never a hue.
   */
  test("a pressed toggle (and a pressed ToggleGroup item) is not muted and not transparent", async () => {
    const screen = await render(
      <Stage>
        <div data-testid="muted" className="size-4 bg-muted" />
        <Toggle data-testid="off">Subtasks</Toggle>
        <Toggle data-testid="on" defaultPressed>
          Subtasks
        </Toggle>
        <Toggle data-testid="outline-off" variant="outline">
          Subtasks
        </Toggle>
        <Toggle data-testid="outline-on" variant="outline" defaultPressed>
          Subtasks
        </Toggle>
        <ToggleGroup aria-label="View" defaultValue={["list"]}>
          <ToggleGroupItem data-testid="item-on" value="list">
            List
          </ToggleGroupItem>
          <ToggleGroupItem value="board">Board</ToggleGroupItem>
        </ToggleGroup>
      </Stage>,
    );
    await settle();
    const q = within(screen.container);
    const bg = (id: string) => getComputedStyle(q.testId(id)).backgroundColor;
    const muted = numbers(bg("muted"));
    expect(isTransparent(bg("off"))).toBe(true);
    for (const id of ["on", "outline-on", "item-on"]) {
      expect(isTransparent(bg(id))).toBe(false);
      expect(numbers(bg(id))).not.toEqual(muted);
    }
    expect(bg("item-on")).toBe(bg("on"));
    const border = (id: string) =>
      getComputedStyle(q.testId(id)).borderTopColor;
    expect(border("outline-on")).not.toBe(border("outline-off"));
  });
});

test("FOC-13: a pressed solid toggle's focus cue is its own fill step, never a ring, 3:1 or more against its unfocused fill", async () => {
  // A solid pressed fill hides the focus tint (about 1.2:1), so a pressed solid chip steps to
  // `primary-focus` while it has keyboard focus, with its label still at AA.
  const lum = (color: string) => {
    const [r, g, b] = paintedColor(color)
      .split(",")
      .slice(0, 3)
      .map(Number)
      .map((c) => {
        const v = c! / 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const ratio = (a: string, b: string) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi! + 0.05) / (lo! + 0.05);
  };
  for (const theme of ["light", "dark"] as const) {
    document.documentElement.classList.toggle("dark", theme === "dark");
    const screen = await render(
      <div className="bg-background p-4">
        <Toggle variant="solid" aria-label="Monday" defaultPressed>
          M
        </Toggle>
      </div>,
    );
    const toggle = screen
      .getByRole("button", { name: "Monday" })
      .element() as HTMLElement;
    const fill = getComputedStyle(toggle).backgroundColor;
    await userEvent.tab();
    expect(toggle).toHaveFocus();
    // `transition-all` eases the fill in; settle it before reading the end value.
    for (const animation of toggle.getAnimations()) animation.finish();
    const focused = getComputedStyle(toggle);
    expect(focused.outlineStyle).toBe("none");
    expect(focused.boxShadow).toBe("none");
    // The fill step is the whole cue: no tint layered over it.
    expect(focused.backgroundImage).toBe("none");
    expect(ratio(focused.backgroundColor, fill)).toBeGreaterThanOrEqual(3);
    expect(
      ratio(focused.color, focused.backgroundColor),
    ).toBeGreaterThanOrEqual(4.5);
    screen.unmount();
  }
  document.documentElement.classList.remove("dark");
});
