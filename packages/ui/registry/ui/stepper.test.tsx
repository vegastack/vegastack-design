import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { Stepper, type StepperStep } from "./stepper";

const STEPS: StepperStep[] = [
  { id: "upload", label: "Upload file", state: "complete" },
  { id: "map", label: "Map columns", state: "current" },
  { id: "review", label: "Review", state: "upcoming" },
];

// Every query is scoped to its own render's container. This suite has no global cleanup —
// nothing under `packages/ui` has — so a document-wide lookup would quietly answer with an
// earlier test's DOM. One render per test, for the same reason.
function slot(root: ParentNode, name: string): HTMLElement | null {
  return root.querySelector(`[data-slot="${name}"]`);
}

function slots(root: ParentNode, name: string): HTMLElement[] {
  return Array.from(root.querySelectorAll(`[data-slot="${name}"]`));
}

function step(root: ParentNode, label: string): HTMLElement {
  const found = slots(root, "stepper-step").find((el) =>
    el.textContent?.includes(label),
  );
  if (!found) throw new Error(`no step containing "${label}"`);
  return found;
}

/* ------------------------------------------------------------------ semantics */

/* --------------------------------------------------------------------- states */

/* -------------------------------------------------------------------- the rail */

/* ----------------------------------------------------------------- orientation */

/* -------------------------------------------------------------------- collapse */

/* ------------------------------------------------------------------- navigable */

test("navigable turns revisitable steps into buttons, and only those", async () => {
  const onStepSelect = vi.fn();
  const screen = await render(
    <Stepper
      aria-label="Import"
      collapse={false}
      navigable
      onStepSelect={onStepSelect}
      steps={[
        { id: "done", label: "Done", state: "complete" },
        { id: "skip", label: "Passed over", state: "skipped" },
        { id: "bad", label: "Failed", state: "error" },
        { id: "here", label: "Here", state: "current" },
        { id: "next", label: "Later", state: "upcoming" },
        { id: "locked", label: "Locked", state: "complete", disabled: true },
      ]}
    />,
  );
  const trigger = (label: string) =>
    slot(step(screen.container, label), "stepper-trigger");

  // A failed step is exactly the one the user needs to get back to.
  expect(trigger("Done")).not.toBeNull();
  expect(trigger("Passed over")).not.toBeNull();
  expect(trigger("Failed")).not.toBeNull();
  // The current step, steps not yet reached, and explicitly disabled steps are not targets.
  expect(trigger("Here")).toBeNull();
  expect(trigger("Later")).toBeNull();
  expect(trigger("Locked")).toBeNull();

  trigger("Failed")!.click();
  expect(onStepSelect).toHaveBeenCalledExactlyOnceWith("bad");
});

/* ----------------------------------------------------------------------- focus */

test("mounting mid-flow does not steal focus", async () => {
  await render(<Stepper aria-label="Import" steps={STEPS} collapse={false} />);
  expect(document.activeElement).toBe(document.body);
});

test("focus moves to the new step when the current step changes", async () => {
  const screen = await render(
    <Stepper aria-label="Import" steps={STEPS} collapse={false} />,
  );
  await screen.rerender(
    <Stepper
      aria-label="Import"
      collapse={false}
      steps={[
        { id: "upload", label: "Upload file", state: "complete" },
        { id: "map", label: "Map columns", state: "complete" },
        { id: "review", label: "Review", state: "current" },
      ]}
    />,
  );
  await vi.waitFor(() => {
    expect(
      step(screen.container, "Review").contains(document.activeElement),
    ).toBe(true);
  });
});

test("re-rendering without changing the current step leaves focus alone", async () => {
  const screen = await render(
    <Stepper aria-label="Import" steps={STEPS} collapse={false} />,
  );
  await screen.rerender(
    <Stepper
      aria-label="Import"
      collapse={false}
      steps={STEPS.map((s) =>
        s.id === "review" ? { ...s, description: "Added later" } : s,
      )}
    />,
  );
  expect(document.activeElement).toBe(document.body);
});

/* ------------------------------------------------------------------------ a11y */

/* ------------------------------------------------------------------ the node */

/* ------------------------------------------------------- one target per step */

const NAV_STEPS: StepperStep[] = [
  { id: "basics", label: "Basics", state: "complete" },
  { id: "specs", label: "Specs", state: "current" },
  { id: "review", label: "Review", state: "upcoming" },
];

test("a navigable step is reachable and operable from the keyboard", async () => {
  const onStepSelect = vi.fn();
  const screen = await render(
    <Stepper
      aria-label="Family"
      collapse={false}
      navigable
      onStepSelect={onStepSelect}
      steps={NAV_STEPS}
    />,
  );
  await userEvent.tab();
  expect(document.activeElement).toBe(
    slot(step(screen.container, "Basics"), "stepper-trigger"),
  );
  await userEvent.keyboard("{Enter}");
  expect(onStepSelect).toHaveBeenCalledExactlyOnceWith("basics");
  // The current step is marked, and is not a second tab stop.
  const specs = step(screen.container, "Specs");
  expect(specs.getAttribute("aria-current")).toBe("step");
  expect(slot(specs, "stepper-item")!.tabIndex).toBe(-1);
});
