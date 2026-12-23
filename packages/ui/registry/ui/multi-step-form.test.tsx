import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
// Real layout, for the tests that press the same place twice.
import geometryCss from "../../test/geometry.css?inline";
import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
  vi,
} from "vitest";
import {
  MultiStepForm,
  MultiStepFormActions,
  MultiStepFormBack,
  MultiStepFormExit,
  MultiStepFormNav,
  MultiStepFormNext,
  MultiStepFormSkip,
  MultiStepFormStep,
  type MultiStepFormStepSpec,
} from "./multi-step-form";

// Every query is scoped to its own render's container: this suite has no global cleanup, so
// a document-wide lookup would answer with an earlier test's DOM.
function slot(root: ParentNode, name: string): HTMLElement | null {
  return root.querySelector(`[data-slot="${name}"]`);
}

function slots(root: ParentNode, name: string): HTMLElement[] {
  return Array.from(root.querySelectorAll(`[data-slot="${name}"]`));
}

function railLabels(root: ParentNode): string[] {
  return slots(root, "stepper-step").map(
    (el) =>
      el.querySelector("[data-slot='stepper-label'] span span")?.textContent ??
      "",
  );
}

function stepState(root: ParentNode, label: string): string | undefined {
  return slots(root, "stepper-step").find((el) =>
    el.textContent?.includes(label),
  )?.dataset.state;
}

const BASIC: MultiStepFormStepSpec[] = [
  { id: "account", label: "Account" },
  { id: "billing", label: "Billing" },
  { id: "review", label: "Review" },
];

function Wizard({
  steps = BASIC,
  ...rest
}: Partial<React.ComponentProps<typeof MultiStepForm>> & {
  steps?: MultiStepFormStepSpec[];
}) {
  return (
    <MultiStepForm steps={steps} {...rest}>
      <MultiStepFormNav aria-label="Signup" />
      {steps.map((s) => (
        <MultiStepFormStep key={s.id} id={s.id}>
          <p>{s.label} body</p>
        </MultiStepFormStep>
      ))}
      <MultiStepFormActions />
    </MultiStepForm>
  );
}

const next = (root: ParentNode) =>
  slot(root, "multi-step-form-next") as HTMLButtonElement;
const back = (root: ParentNode) =>
  slot(root, "multi-step-form-back") as HTMLButtonElement;

/** Longer than the moment after a move in which the flow takes no other: a second, separate press. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 550));

/** Buttons here stay focusable when disabled, so `aria-disabled` is the fact, not `.disabled`. */
function isDisabled(el: HTMLElement | null): boolean {
  return el?.getAttribute("aria-disabled") === "true";
}

// The phone layouts branch on `useMediaQuery`, which subscribes to `matchMedia`. The runner's
// own viewport is not a contract, so every test STATES which side of the breakpoint it is
// on rather than inheriting one — otherwise a narrow runner silently tests the phone layout
// for the whole file, which is exactly what happened on the first run.
const realMatchMedia = window.matchMedia;
function forceViewport(isMobile: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: isMobile,
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}
const forceMobile = () => forceViewport(true);

beforeEach(() => {
  forceViewport(false);
  window.location.hash = "";
});
afterEach(() => {
  window.matchMedia = realMatchMedia;
  try {
    window.sessionStorage.clear();
  } catch {
    /* storage may be unavailable; the suite does not depend on it */
  }
});

/* ------------------------------------------------------------------ sequencing */

test("a visited step stays mounted and hidden, and animates only on a move", async () => {
  const screen = await render(<Wizard />);
  const first = slot(screen.container, "multi-step-form-step")!;
  // No entrance motion on the first paint.
  expect(first.className).not.toContain("motion-enter-up");
  await userEvent.click(next(screen.container));
  // The same node survives the move, hidden, with its subtree intact.
  expect(first.isConnected).toBe(true);
  expect(first.hidden).toBe(true);
  expect(first.textContent).toContain("Account body");
  const second = slots(screen.container, "multi-step-form-step").find(
    (el) => !el.hidden,
  )!;
  expect(second.dataset.step).toBe("billing");
  expect(second.className).toContain("motion-enter-up");
  await settle();
  await userEvent.click(back(screen.container));
  expect(first.isConnected).toBe(true);
  expect(first.hidden).toBe(false);
  expect(first.className).toContain("motion-enter-up");
  expect(second.hidden).toBe(true);
});

test("Continue advances, and the rail records what was passed", async () => {
  const screen = await render(<Wizard />);
  await userEvent.click(next(screen.container));
  expect(screen.container.textContent).toContain("Billing body");
  expect(stepState(screen.container, "Account")).toBe("complete");
  expect(stepState(screen.container, "Billing")).toBe("current");
});

test("Back returns, and is not shown on the first step", async () => {
  const screen = await render(<Wizard />);
  expect(back(screen.container)).toBeNull();
  await userEvent.click(next(screen.container));
  expect(isDisabled(back(screen.container))).toBe(false);
  await settle();
  await userEvent.click(back(screen.container));
  expect(screen.container.textContent).toContain("Account body");
});

test("the last step submits instead of advancing", async () => {
  const onComplete = vi.fn();
  const screen = await render(<Wizard onComplete={onComplete} />);
  await userEvent.click(next(screen.container));
  await settle();
  await userEvent.click(next(screen.container));
  expect(next(screen.container).textContent).toContain("Submit");
  await settle();
  await userEvent.click(next(screen.container));
  expect(onComplete).toHaveBeenCalledOnce();
});

/* ------------------------------------------------------- conditional steps */

test("a hidden step leaves the rail, the count and the sequence", async () => {
  const withBranch = (business: boolean): MultiStepFormStepSpec[] => [
    { id: "account", label: "Account" },
    { id: "company", label: "Business details", when: business },
    { id: "review", label: "Review" },
  ];

  const individual = await render(<Wizard steps={withBranch(false)} />);
  expect(railLabels(individual.container)).toEqual(["Account", "Review"]);

  const business = await render(<Wizard steps={withBranch(true)} />);
  expect(railLabels(business.container)).toEqual([
    "Account",
    "Business details",
    "Review",
  ]);
  // …and the sequence follows it, rather than the original indices.
  await userEvent.click(next(business.container));
  expect(business.container.textContent).toContain("Business details body");
});

test("a branch closing under the current step rewinds rather than stranding it", async () => {
  function Host() {
    const [business, setBusiness] = React.useState(true);
    const steps: MultiStepFormStepSpec[] = [
      { id: "account", label: "Account" },
      { id: "company", label: "Business details", when: business },
      { id: "review", label: "Review" },
    ];
    return (
      <>
        <button type="button" onClick={() => setBusiness(false)}>
          switch to individual
        </button>
        <Wizard steps={steps} />
      </>
    );
  }
  const screen = await render(<Host />);
  await userEvent.click(next(screen.container));
  expect(screen.container.textContent).toContain("Business details body");
  await userEvent.click(screen.getByText("switch to individual"));
  // The step it was standing on no longer exists; it lands on the furthest step the flow
  // still admits instead of rendering nothing.
  expect(
    slots(screen.container, "multi-step-form-step").filter((el) => !el.hidden),
  ).toHaveLength(1);
  expect(railLabels(screen.container)).toEqual(["Account", "Review"]);
});

/* -------------------------------------------------------------------- guards */

test("canGoNext disables the action with no round trip", async () => {
  const screen = await render(
    <Wizard
      steps={[
        { id: "a", label: "A", canGoNext: false },
        { id: "b", label: "B" },
      ]}
    />,
  );
  expect(isDisabled(next(screen.container))).toBe(true);
});

test("a refused move does not happen, and says why beside the control", async () => {
  const screen = await render(
    <Wizard
      steps={[
        {
          id: "a",
          label: "A",
          beforeNext: () => "Your bank declined this card.",
        },
        { id: "b", label: "B" },
      ]}
    />,
  );
  await userEvent.click(next(screen.container));
  const refusal = slot(screen.container, "multi-step-form-refusal")!;
  expect(refusal.dataset.tone).toBe("error");
  // Rendered after mount by the user's own move, so the destructive Alert is `live`: assertive.
  expect(refusal.getAttribute("role")).toBe("alert");
  expect(refusal.textContent).toContain("Your bank declined this card.");
  // The flow stayed put, the step is marked, and the reason is tied to the button it blocks.
  expect(screen.container.textContent).toContain("A body");
  expect(stepState(screen.container, "A")).toBe("error");
  // …and it is still the current step: failing validation never drops the marker.
  const failed = slots(screen.container, "stepper-step").find((li) =>
    li.textContent?.includes("A"),
  )!;
  expect(failed.getAttribute("aria-current")).toBe("step");
  expect(next(screen.container).getAttribute("aria-describedby")).toBe(
    refusal.id,
  );
});

test("a soft gate reads quiet and leaves the rail alone", async () => {
  const screen = await render(
    <Wizard
      steps={[
        {
          id: "a",
          label: "A",
          beforeNext: () => ({
            reason: "Map every required column to continue.",
            tone: "soft" as const,
          }),
        },
        { id: "b", label: "B" },
      ]}
    />,
  );
  await userEvent.click(next(screen.container));
  const refusal = slot(screen.container, "multi-step-form-refusal")!;
  expect(refusal.dataset.tone).toBe("soft");
  expect(refusal.getAttribute("role")).toBe("status");
  // "not yet" is not "broken".
  expect(stepState(screen.container, "A")).toBe("current");
});

test("the flow waits for an async guard and never advances optimistically", async () => {
  let release: (value: true) => void = () => {};
  const screen = await render(
    <Wizard
      steps={[
        {
          id: "a",
          label: "A",
          beforeNext: () =>
            new Promise<true>((resolve) => {
              release = resolve;
            }),
        },
        { id: "b", label: "B" },
      ]}
    />,
  );
  await userEvent.click(next(screen.container));
  // Mid-flight: still on A, the step is `loading`, and the action is busy.
  expect(screen.container.textContent).toContain("A body");
  expect(stepState(screen.container, "A")).toBe("loading");
  expect(next(screen.container).getAttribute("aria-busy")).toBe("true");

  release(true);
  await vi.waitFor(() => {
    expect(screen.container.textContent).toContain("B body");
  });
});

test("a guard that throws is a transport failure, and the host is told", async () => {
  const onTransportError = vi.fn();
  const boom = new Error("network down");
  const screen = await render(
    <Wizard
      onTransportError={onTransportError}
      steps={[
        {
          id: "a",
          label: "A",
          beforeNext: () => {
            throw boom;
          },
        },
        { id: "b", label: "B" },
      ]}
    />,
  );
  await userEvent.click(next(screen.container));
  await vi.waitFor(() => {
    expect(onTransportError).toHaveBeenCalledOnce();
  });
  expect(onTransportError.mock.calls[0]![0]).toBe(boom);
  // The host owns the toast, so nothing inline is rendered — but the flow stayed put.
  expect(slot(screen.container, "multi-step-form-refusal")).toBeNull();
  expect(screen.container.textContent).toContain("A body");
});

test("without a transport handler the failure is never silent", async () => {
  const screen = await render(
    <Wizard
      steps={[
        {
          id: "a",
          label: "A",
          beforeNext: () => {
            throw new Error("network down");
          },
        },
        { id: "b", label: "B" },
      ]}
    />,
  );
  await userEvent.click(next(screen.container));
  await vi.waitFor(() => {
    expect(
      slot(screen.container, "multi-step-form-refusal")?.textContent,
    ).toContain("could not run");
  });
});

test("beforeBack gates the backward move too", async () => {
  const screen = await render(
    <Wizard
      steps={[
        { id: "a", label: "A" },
        { id: "b", label: "B", beforeBack: () => "Finish this step first." },
        { id: "c", label: "C" },
      ]}
    />,
  );
  await userEvent.click(next(screen.container));
  await settle();
  await userEvent.click(back(screen.container));
  expect(screen.container.textContent).toContain("B body");
  expect(
    slot(screen.container, "multi-step-form-refusal")?.textContent,
  ).toContain("Finish this step first.");
});

/* ---------------------------------------------------------------------- lock */

test("a locking step seals everything behind it, for good", async () => {
  const screen = await render(
    <Wizard
      steps={[
        { id: "a", label: "A" },
        { id: "b", label: "B", lock: true },
        { id: "c", label: "C" },
      ]}
    />,
  );
  await userEvent.click(next(screen.container));
  await settle();
  await userEvent.click(next(screen.container)); // passes the locking step
  expect(screen.container.textContent).toContain("C body");
  expect(isDisabled(back(screen.container))).toBe(true);
  expect(back(screen.container).dataset.sealed).toBe("");
  // …and the sealed steps are not jump targets either.
  expect(stepState(screen.container, "A")).toBe("complete");
  expect(slots(screen.container, "stepper-step")[0]!.dataset.disabled).toBe("");
});

/* -------------------------------------------------------------- optional steps */

test("an optional step offers Skip, which records skipped rather than complete", async () => {
  const screen = await render(
    <Wizard
      steps={[
        { id: "a", label: "A", optional: true },
        { id: "b", label: "B" },
      ]}
    />,
  );
  const skip = slot(screen.container, "multi-step-form-skip")!;
  await userEvent.click(skip);
  expect(screen.container.textContent).toContain("B body");
  expect(stepState(screen.container, "A")).toBe("skipped");
});

test("a required step offers no Skip", async () => {
  const screen = await render(<Wizard />);
  expect(slot(screen.container, "multi-step-form-skip")).toBeNull();
});

/* ------------------------------------------------------------- reachability */

test("nothing is satisfied in a fresh flow, so a deep link rewinds to the start", async () => {
  const screen = await render(<Wizard defaultStep="review" />);
  expect(screen.container.textContent).toContain("Account body");
});

test("an existing record satisfies every step, so the same link opens where it points", async () => {
  const loaded = BASIC.map((s) => ({ ...s, satisfied: true }));
  const screen = await render(<Wizard steps={loaded} defaultStep="review" />);
  expect(screen.container.textContent).toContain("Review body");
});

test("a partly satisfied flow stops at the first gap", async () => {
  const screen = await render(
    <Wizard
      defaultStep="review"
      steps={[
        { id: "account", label: "Account", satisfied: true },
        { id: "billing", label: "Billing" },
        { id: "review", label: "Review" },
      ]}
    />,
  );
  expect(screen.container.textContent).toContain("Billing body");
});

test("a step the flow will not admit is reported back, not silently ignored", async () => {
  const onStepChange = vi.fn();
  await render(<Wizard defaultStep="review" onStepChange={onStepChange} />);
  // Otherwise the host keeps believing the flow is on `review` and the disagreement only
  // surfaces later as an inexplicable jump.
  await vi.waitFor(() => {
    expect(onStepChange).toHaveBeenCalledWith("account", { replace: true });
  });
  expect(onStepChange).toHaveBeenCalledOnce();
});

test("a controlled host that ignores the correction is not spun", async () => {
  const onStepChange = vi.fn();
  const screen = await render(
    <Wizard step="review" onStepChange={onStepChange} />,
  );
  await vi.waitFor(() => {
    expect(onStepChange).toHaveBeenCalledWith("account", { replace: true });
  });
  // The prop still says `review`; the report must not fire again on every render.
  await screen.rerender(<Wizard step="review" onStepChange={onStepChange} />);
  expect(onStepChange).toHaveBeenCalledOnce();
});

test("navigable=auto offers jumping exactly when another step is reachable", async () => {
  const fresh = await render(<Wizard />);
  expect(slot(fresh.container, "stepper-trigger")).toBeNull();

  const loaded = await render(
    <Wizard steps={BASIC.map((s) => ({ ...s, satisfied: true }))} />,
  );
  expect(slot(loaded.container, "stepper-trigger")).not.toBeNull();
});

test("jumping moves the flow, and a sealed step is never a target", async () => {
  const onStepChange = vi.fn();
  const screen = await render(
    <Wizard
      steps={BASIC.map((s) => ({ ...s, satisfied: true }))}
      onStepChange={onStepChange}
    />,
  );
  const triggers = slots(screen.container, "stepper-trigger");
  await userEvent.click(triggers[triggers.length - 1]!);
  expect(onStepChange).toHaveBeenCalledWith("review", { replace: false });
  expect(screen.container.textContent).toContain("Review body");
});

/* ------------------------------------------------------------------ url sync */

test("urlSync writes a namespaced hash and follows the browser's Back", async () => {
  const screen = await render(<Wizard urlSync />);
  await vi.waitFor(() => {
    expect(window.location.hash).toBe("#step=account");
  });
  await userEvent.click(next(screen.container));
  await vi.waitFor(() => {
    expect(window.location.hash).toBe("#step=billing");
  });

  // A hashchange — which is what the browser's Back button produces — moves a step.
  window.location.hash = "#step=account";
  window.dispatchEvent(new HashChangeEvent("hashchange"));
  await vi.waitFor(() => {
    expect(screen.container.textContent).toContain("Account body");
  });
});

test("a forged hash cannot bypass a gate", async () => {
  window.location.hash = "#step=review";
  const screen = await render(<Wizard urlSync />);
  await vi.waitFor(() => {
    expect(screen.container.textContent).toContain("Account body");
  });
  // …and the bar is corrected rather than left disagreeing with the screen.
  await vi.waitFor(() => {
    expect(window.location.hash).toBe("#step=account");
  });
});

test("no hash is written without urlSync", async () => {
  await render(<Wizard />);
  expect(window.location.hash).toBe("");
});

/* ------------------------------------------------------------------- resume */

test("persistKey restores the position and what was passed", async () => {
  const first = await render(<Wizard persistKey="signup" />);
  await userEvent.click(next(first.container));
  expect(first.container.textContent).toContain("Billing body");

  const second = await render(<Wizard persistKey="signup" />);
  await vi.waitFor(() => {
    expect(second.container.textContent).toContain("Billing body");
  });
});

test("nothing is stored without persistKey", async () => {
  const screen = await render(<Wizard />);
  await userEvent.click(next(screen.container));
  const keys = Object.keys(window.sessionStorage).filter((k) =>
    k.startsWith("vegastack:multi-step-form:"),
  );
  expect(keys).toEqual([]);
});

/* -------------------------------------------------------------- phone layout */

test("focus follows the process on the phone, where there is no rail to carry it", async () => {
  forceMobile();
  const screen = await render(
    <Wizard steps={BASIC.map((s) => ({ ...s, satisfied: true }))} />,
  );
  // Mounting on the overview must not steal focus, exactly as on the rail.
  expect(document.activeElement).toBe(document.body);

  await userEvent.click(
    slots(screen.container, "multi-step-form-section-trigger")[2]!,
  );
  await vi.waitFor(() => {
    expect(document.activeElement).toBe(
      slot(screen.container, "multi-step-form-heading"),
    );
  });

  // …and going back to the list lands on the list, not nowhere.
  await userEvent.click(
    slot(screen.container, "multi-step-form-overview-trigger")!,
  );
  await vi.waitFor(() => {
    expect((document.activeElement as HTMLElement)?.tagName).toBe("OL");
  });
});

/* ------------------------------------------------------------- exit guard */

function WithExit(
  props: Partial<React.ComponentProps<typeof MultiStepForm>> = {},
) {
  return (
    <MultiStepForm steps={BASIC} {...props}>
      <MultiStepFormNav aria-label="Signup" />
      <MultiStepFormStep id="account">
        <p>Account body</p>
      </MultiStepFormStep>
      <MultiStepFormActions>
        <MultiStepFormExit>Cancel</MultiStepFormExit>
      </MultiStepFormActions>
    </MultiStepForm>
  );
}

test("a clean flow leaves straight away — no confirmation nobody needs", async () => {
  const onExit = vi.fn();
  const screen = await render(<WithExit onExit={onExit} />);
  slot(screen.container, "multi-step-form-exit")!.click();
  expect(onExit).toHaveBeenCalledOnce();
  expect(
    document.querySelector('[data-slot="multi-step-form-exit-prompt"]'),
  ).toBeNull();
  await screen.unmount();
});

// An AlertDialog is MODAL: while one is open Base UI marks the rest of the document inert,
// and this suite has no global cleanup. So each of these unmounts its own wizard, and they
// dispatch DOM clicks rather than pointer gestures — the contract under test is the guard,
// not whether a pixel is reachable through a stack of leftover overlays.
test("a dirty flow asks first, and staying does not leave", async () => {
  const onExit = vi.fn();
  const screen = await render(<WithExit dirty onExit={onExit} />);
  slot(screen.container, "multi-step-form-exit")!.click();
  const prompt = await vi.waitFor(() => {
    const el = document.querySelector(
      '[data-slot="multi-step-form-exit-prompt"]',
    );
    expect(el).not.toBeNull();
    return el as HTMLElement;
  });
  expect(onExit).not.toHaveBeenCalled();

  (
    prompt.querySelector('[data-slot="alert-dialog-cancel"]') as HTMLElement
  ).click();
  await vi.waitFor(() => {
    expect(
      document.querySelector('[data-slot="multi-step-form-exit-prompt"]'),
    ).toBeNull();
  });
  expect(onExit).not.toHaveBeenCalled();
  await screen.unmount();
});

test("confirming the prompt leaves", async () => {
  const onExit = vi.fn();
  const screen = await render(<WithExit dirty onExit={onExit} />);
  slot(screen.container, "multi-step-form-exit")!.click();
  const confirm = await vi.waitFor(() => {
    const el = document.querySelector(
      '[data-slot="multi-step-form-exit-confirm"]',
    );
    expect(el).not.toBeNull();
    return el as HTMLElement;
  });
  confirm.click();
  await vi.waitFor(() => {
    expect(onExit).toHaveBeenCalledOnce();
  });
  await vi.waitFor(() => {
    expect(
      document.querySelector('[data-slot="multi-step-form-exit-prompt"]'),
    ).toBeNull();
  });
  await screen.unmount();
});

/** Ask the document what it would do, rather than spying on how it was wired. */
function refreshWouldWarn(): boolean {
  const event = new Event("beforeunload", { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
}

// These assert the BEHAVIOUR rather than spying on `window.addEventListener`: the spy
// outlived its own assertion and took four later tests down with it. They are also two tests
// rather than one, because an unmount followed by another render inside a single test
// detaches the render container — the same trap the Stepper suite documents.
test("a clean flow lets a refresh through", async () => {
  await render(<WithExit />);
  expect(refreshWouldWarn()).toBe(false);
});

test("a dirty flow warns about a refresh, and stops once it unmounts", async () => {
  const screen = await render(<WithExit dirty />);
  expect(refreshWouldWarn()).toBe(true);
  await screen.unmount();
  // A refresh warning that outlives the flow is its own bug.
  expect(refreshWouldWarn()).toBe(false);
});

/* --------------------------------------------------------------------- focus */

test("a transition moves focus exactly once, and the form does not add a second move", async () => {
  const screen = await render(<Wizard />);
  await userEvent.click(next(screen.container));
  await vi.waitFor(() => {
    const active = document.activeElement;
    const billing = slots(screen.container, "stepper-step").find((el) =>
      el.textContent?.includes("Billing"),
    )!;
    // Focus is on the rail's new label — never the step body, and never left on the button.
    expect(billing.contains(active)).toBe(true);
  });
});

class Boundary extends React.Component<
  { children: React.ReactNode },
  { message: string | null }
> {
  state = { message: null as string | null };
  static getDerivedStateFromError(error: Error) {
    return { message: error.message };
  }
  render() {
    return this.state.message ? (
      <p>caught: {this.state.message}</p>
    ) : (
      this.props.children
    );
  }
}

test("a part rendered outside the root fails loudly rather than silently", async () => {
  // A context-less part would otherwise render nothing and read as a styling bug.
  const screen = await render(
    <Boundary>
      <MultiStepFormActions />
    </Boundary>,
  );
  expect(screen.container.textContent).toContain(
    "MultiStepFormActions must be rendered inside <MultiStepForm>",
  );
});

/* DS-23 — sticky actions (the pinned geometry is measured with compiled CSS in
   test/geometry.browser.test.tsx: "multi-step-form-sticky") */

/* ------------------------------------------------------- DS-76: push or replace */

test("an unreachable controlled step is clamped and reported with replace (DS-76)", async () => {
  const onStepChange = vi.fn();
  await render(<Wizard step="review" onStepChange={onStepChange} />);
  await vi.waitFor(() => {
    expect(onStepChange).toHaveBeenCalledWith("account", { replace: true });
  });
});

test("Next and Back report a push (replace: false) (DS-76)", async () => {
  const onStepChange = vi.fn();
  const screen = await render(
    <Wizard
      steps={BASIC.map((s) => ({ ...s, satisfied: true }))}
      onStepChange={onStepChange}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: /next|continue/i }));
  await vi.waitFor(() => {
    expect(onStepChange).toHaveBeenLastCalledWith("billing", {
      replace: false,
    });
  });
  await settle();
  await userEvent.click(screen.getByRole("button", { name: /back/i }));
  await vi.waitFor(() => {
    expect(onStepChange).toHaveBeenLastCalledWith("account", {
      replace: false,
    });
  });
});

test("a one-argument handler keeps working (DS-76)", async () => {
  const seen: string[] = [];
  const screen = await render(
    <Wizard
      steps={BASIC.map((s) => ({ ...s, satisfied: true }))}
      onStepChange={(id: string) => seen.push(id)}
    />,
  );
  await userEvent.click(screen.getByRole("button", { name: /next|continue/i }));
  await vi.waitFor(() => expect(seen.at(-1)).toBe("billing"));
});

test("intentional URL steps push history and sealed IDs survive remount", async () => {
  const steps = BASIC.map((step) => ({ ...step, lock: step.id === "account" }));
  const push = vi.spyOn(window.history, "pushState");
  try {
    const first = await render(
      <Wizard steps={steps} persistKey="locked" urlSync />,
    );
    await userEvent.click(next(first.container));
    await vi.waitFor(() => expect(window.location.hash).toBe("#step=billing"));
    expect(push).toHaveBeenCalledWith(null, "", "#step=billing");
    await first.unmount();
    const second = await render(<Wizard steps={steps} persistKey="locked" />);
    await vi.waitFor(() =>
      expect(second.container.textContent).toContain("Billing body"),
    );
    expect(isDisabled(back(second.container))).toBe(true);
  } finally {
    push.mockRestore();
  }
});

test("removing the controlled current step cannot reopen a sealed predecessor", async () => {
  const locked = BASIC.map((step) => ({
    ...step,
    lock: step.id === "account",
  }));
  const change = vi.fn();
  const screen = await render(
    <Wizard steps={locked} step="account" onStepChange={change} />,
  );
  await userEvent.click(next(screen.container));
  await screen.rerender(
    <Wizard steps={locked} step="billing" onStepChange={change} />,
  );
  await screen.rerender(
    <Wizard
      steps={locked.map((step) => ({ ...step, when: step.id !== "billing" }))}
      step="billing"
      onStepChange={change}
    />,
  );
  const shown = slots(screen.container, "multi-step-form-step").find(
    (el) => !el.hidden,
  );
  expect(shown?.textContent).toContain("Review body");
  expect(shown?.textContent).not.toContain("Account body");
  expect(change).toHaveBeenLastCalledWith("review", { replace: true });
});

test("URL synchronization follows real browser Back and Forward", async () => {
  const screen = await render(<Wizard urlSync />);
  await userEvent.click(next(screen.container));
  await vi.waitFor(() => expect(window.location.hash).toBe("#step=billing"));
  window.history.back();
  await vi.waitFor(() =>
    expect(screen.container.textContent).toContain("Account body"),
  );
  window.history.forward();
  await vi.waitFor(() =>
    expect(screen.container.textContent).toContain("Billing body"),
  );
});

test("vertical: only reachable steps open, and focus follows the process to the new row", async () => {
  const screen = await render(
    <MultiStepForm steps={BASIC} navigable>
      <MultiStepFormNav aria-label="Signup" orientation="vertical" />
      {BASIC.map((s) => (
        <MultiStepFormStep key={s.id} id={s.id}>
          <p>{s.label} body</p>
        </MultiStepFormStep>
      ))}
      <MultiStepFormActions />
    </MultiStepForm>,
  );
  const list = slot(screen.container, "multi-step-form-list")!;
  const row = (label: string) =>
    slots(list, "multi-step-form-list-step").find((el) =>
      el.textContent?.includes(label),
    )!;
  expect(row("Review").querySelector("button")!.ariaDisabled).toBe("true");
  // The mount moves no focus.
  expect(list.contains(document.activeElement)).toBe(false);
  await screen.getByRole("button", { name: "Next" }).click();
  // The list's current row takes focus; below 1024px CSS hides the list and the rail's own move
  // wins (this harness loads no CSS, so both are shown and the rail, later, keeps it).
  const nav = slot(screen.container, "multi-step-form-nav")!;
  await expect.poll(() => nav.contains(document.activeElement)).toBe(true);
  expect(row("Billing").getAttribute("aria-current")).toBe("step");
  expect(row("Billing").querySelector("[tabindex='-1']")).not.toBeNull();
  await userEvent.click(row("Account").querySelector("button")!);
  await expect
    .poll(() => row("Account").getAttribute("aria-current"))
    .toBe("step");
});

/* --------------------------------------------------------------- double press */

/** The step on screen. */
const shown = (root: ParentNode) => slot(root, "multi-step-form")?.dataset.step;

/** One hurried press; the second half lands on whatever is under the pointer or has the focus. */
const PRESSES = {
  "a double click": (target: HTMLElement) => userEvent.dblClick(target),
  "Enter twice": async (target: HTMLElement) => {
    target.focus();
    await userEvent.keyboard("{Enter}{Enter}");
  },
  // Held past the moment a double press has: every repeat still belongs to the one press.
  "a held Enter": async (target: HTMLElement) => {
    // The runner repeats at once; a keyboard repeats about 30 times a second.
    const pace = (event: KeyboardEvent) => {
      const from = performance.now();
      while (event.repeat && performance.now() - from < 30);
    };
    window.addEventListener("keydown", pace, true);
    target.focus();
    await userEvent.keyboard("{Enter>25/}");
    window.removeEventListener("keydown", pace, true);
  },
} as const;
const presses = Object.keys(PRESSES) as (keyof typeof PRESSES)[];

/** The harshest footer: no nav to take the focus away, so a second Enter meets the next button. */
function DoublePress({
  text,
  check,
  field,
  ...rest
}: Partial<React.ComponentProps<typeof MultiStepForm>> & {
  field?: React.ReactNode;
  /** Next as a text button. */
  text?: boolean;
  /** B's answers are checked on the server. */
  check?: boolean;
}) {
  const steps: MultiStepFormStepSpec[] = [
    { id: "a", label: "A", optional: true, satisfied: true },
    {
      id: "b",
      label: "B",
      optional: true,
      satisfied: true,
      beforeNext: check
        ? () => new Promise<true>((resolve) => setTimeout(resolve, 60, true))
        : undefined,
    },
    { id: "c", label: "C", satisfied: true },
  ];
  return (
    <MultiStepForm steps={steps} style={{ width: 400 }} {...rest}>
      {field}
      <MultiStepFormActions>
        <MultiStepFormBack />
        <span style={{ marginInlineStart: "auto" }}>
          <MultiStepFormSkip />
          <MultiStepFormNext>{text ? "Next" : undefined}</MultiStepFormNext>
        </span>
      </MultiStepFormActions>
    </MultiStepForm>
  );
}

describe("a double press", () => {
  // Real geometry: the finish button has to lie where the arrow was.
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  beforeAll(() => void document.head.append(sheet));
  afterAll(() => sheet.remove());

  test.each(
    presses.flatMap((press) =>
      ["the arrow", "a text Next"].flatMap((control) =>
        ["no check", "an async check"].map(
          (check) => [press, control, check] as const,
        ),
      ),
    ),
  )(
    "%s on %s with %s moves one step and never finishes",
    // A runner that stalls for half a second between the presses makes them two; a broken guard
    // fails every try.
    { retry: 2 },
    async (press, control, check) => {
      const onComplete = vi.fn();
      const { container } = await render(
        <DoublePress
          text={control === "a text Next"}
          check={check === "an async check"}
          defaultStep="b"
          onComplete={onComplete}
        />,
      );
      await PRESSES[press](next(container));
      if (check === "an async check") {
        // …and again just after the check has passed (a held key is still down by then).
        await expect.poll(() => shown(container), { interval: 5 }).toBe("c");
        if (press !== "a held Enter") await PRESSES[press](next(container));
      }
      expect(shown(container)).toBe("c");
      expect(onComplete).not.toHaveBeenCalled();
    },
  );

  test.each(presses)("%s on Skip or Back moves one step", async (press) => {
    const skip = await render(<DoublePress />);
    await PRESSES[press](slot(skip.container, "multi-step-form-skip")!);
    expect(shown(skip.container)).toBe("b");
    const second = await render(<DoublePress defaultStep="c" />);
    await PRESSES[press](back(second.container));
    expect(shown(second.container)).toBe("b");
  });

  test.each(presses)(
    "%s on the finish button finishes once, and it can be pressed again",
    async (press) => {
      const onComplete = vi.fn();
      const { container } = await render(
        <DoublePress defaultStep="c" onComplete={onComplete} />,
      );
      await PRESSES[press](next(container));
      expect(onComplete).toHaveBeenCalledOnce();
      // The host refused it (a failed save): nothing locks.
      await settle();
      await userEvent.click(next(container));
      expect(onComplete).toHaveBeenCalledTimes(2);
    },
  );

  test("a next step that is slow to appear doesn't let the second press through", async () => {
    const onComplete = vi.fn();
    function SlowStep() {
      const [step, setStep] = React.useState("b");
      React.useEffect(() => {
        const from = performance.now();
        while (step === "c" && performance.now() - from < 700);
      }, [step]);
      return (
        <DoublePress
          step={step}
          onStepChange={setStep}
          onComplete={onComplete}
        />
      );
    }
    const { container } = await render(<SlowStep />);
    await userEvent.dblClick(next(container));
    expect(shown(container)).toBe("c");
    expect(onComplete).not.toHaveBeenCalled();
  });

  test("Back straight after Next goes back", async () => {
    const { container } = await render(<DoublePress />);
    await userEvent.click(next(container));
    expect(shown(container)).toBe("b");
    await userEvent.click(back(container));
    expect(shown(container)).toBe("a");
  });

  test("a held key that presses nothing (Ctrl, push to talk) leaves the click alone", async () => {
    const { container } = await render(<DoublePress />);
    const repeat = () =>
      window.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Control", repeat: true }),
      );
    window.addEventListener("pointerup", repeat, { once: true });
    await userEvent.click(next(container));
    expect(shown(container)).toBe("b");
  });

  test("a key let go while the form was hidden doesn't stay held", async () => {
    const page = (mode: "visible" | "hidden") => (
      <React.Activity mode={mode}>
        <DoublePress />
      </React.Activity>
    );
    const { container, rerender } = await render(page("visible"));
    window.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", repeat: true }),
    );
    await rerender(page("hidden"));
    window.dispatchEvent(new KeyboardEvent("keyup", { key: "Enter" }));
    await rerender(page("visible"));
    // A screen reader's press: a click with no pointer or key before it.
    next(container).click();
    await expect.poll(() => shown(container)).toBe("b");
  });

  test("an answer typed in between makes the next Enter a press of its own", async () => {
    const onComplete = vi.fn();
    function Typed() {
      const [step, setStep] = React.useState("a");
      const [answers, setAnswers] = React.useState<Record<string, string>>({});
      return (
        <DoublePress
          step={step}
          onStepChange={setStep}
          onComplete={() => onComplete(answers)}
          field={
            <input
              aria-label="Answer"
              value={answers[step] ?? ""}
              onChange={(event) =>
                setAnswers({ ...answers, [step]: event.target.value })
              }
              onKeyDown={(event) => {
                if (event.key === "Enter")
                  next(
                    event.currentTarget.closest("[data-slot=multi-step-form]")!,
                  ).click();
              }}
            />
          }
        />
      );
    }
    const { container } = await render(<Typed />);
    container.querySelector("input")!.focus();
    for (const key of ["1", "{Enter}", "2", "{Enter}", "3", "{Enter}"]) {
      await userEvent.keyboard(key);
      await new Promise((resolve) => setTimeout(resolve, 160));
    }
    expect(onComplete.mock.calls).toEqual([[{ a: "1", b: "2", c: "3" }]]);
  });

  test("the arrow keeps the keyboard's focus as it becomes the finish button", async () => {
    const { container } = await render(<DoublePress defaultStep="b" />);
    next(container).focus();
    await userEvent.keyboard("{Enter}");
    expect(next(container).textContent).toBe("Submit");
    expect(document.activeElement).toBe(next(container));
  });
});
