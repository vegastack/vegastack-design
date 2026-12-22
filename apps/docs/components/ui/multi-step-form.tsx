// @vegastack multi-step-form@0.188.0 sha256-1UdC87FeP7r8lCiDV+ZeBycS1+BVh5p/rfHQqzfcYsc=

"use client";

import * as React from "react";
import { ChevronRight, ChevronLeft, CircleAlert } from "lucide-react";
import { cn, mergeRefs } from "@vegastack/design";

import {
  Stepper,
  StepperNode,
  type StepperStep,
} from "@/components/ui/stepper";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useMediaQuery } from "@/components/ui/use-media-query";

/* ---
`MultiStepForm` is the flow around a `Stepper`: it owns sequencing, guards, locking,
reachability and placement, and it owns nothing about forms. A step body is whatever the
host passes as children — a `Field` form, a static review table, a `Dropzone`, a chart — so
the component never needs a schema, a validator or a values store, and ships zero new
dependencies. `react-hook-form` and `zod` would each be a new sanctioned dependency
exception; because the guard contract is a function returning a promise, either plugs in
from the host side without one.

Approved 2026-09-22 (`docs/plans/2026-09-22-stepper-rebuild-and-multi-step-form.md`). It
replaces the recipe that used to live in the multi-step form guide, which now documents the
component instead.

FOUR DECISIONS WORTH KNOWING, because each replaced an obvious-looking alternative:

1. **Reachability is one predicate, not a `mode` flag.** "Can someone open step 4 directly?"
   has the same answer as "should the rail start complete?" and "which nav does a phone
   get?": a step is reachable when every step before it is SATISFIED. Creating a record
   satisfies nothing, so a pasted link rewinds to step 1; editing an existing one satisfies
   everything from loaded data, so the same link opens exactly where it points. A
   `mode="create" | "edit"` flag would have to be kept consistent with the data by hand.

2. **A refusal lives beside the control it blocks, and its weight follows its cause.** A gate
   that is merely unsatisfied ("map every column") is a quiet polite line; a check that RAN
   and FAILED ("your bank declined this card") is an assertive `Alert`. Both sit directly
   above the action row — the same place in every orientation, and the one place that
   survives the phone layout. A transient toast cannot carry either: it is gone before a
   slow reader reaches it and it is not tied to the button, which is WCAG 3.3.1. A toast is
   right for the third case only — the check could not run at all — and that is
   `onTransportError`, which the host renders.

3. **The flow never advances optimistically.** While a guard runs, the step is `loading` in
   the rail and the action is a loading `Button`. A wizard that walks backwards after the
   fact loses the user's place and their trust.

4. **Exactly one focus move per transition.** `Stepper` already moves focus to the new step's
   label, so this component must NOT also focus the first field, and mounts no live region of
   its own for step changes — the focused label and `aria-current` are the announcement.
   The refusal surfaces are the only regions here, and they exist because they appear AFTER
   mount in response to something the user did.

DELIBERATELY NOT DONE:
- No headless hook (MK, 2026-09-22). A host needing wizard behaviour without this chrome
  composes `Stepper` directly. Adding one later breaks nothing.
- No direction-aware slide between steps. It would need a new `motion-*` utility, which is a
  token change and belongs in a wave PR, not a component one. Steps use `motion-enter-up`,
  the sanctioned keyed-presence mechanism, which the global reduced-motion reset already
  collapses.
--- */

/** What a guard says when it will not let the flow move. */
export interface MultiStepFormRefusal {
  /** One sentence, shown beside the control it blocks and read out with it. */
  reason: string;
  /**
   * `soft` is a gate not yet satisfied — a quiet polite line. `error` is a check that ran
   * and failed — an assertive `Alert`, and the step is marked in the rail.
   * @default 'error'
   */
  tone?: "soft" | "error";
  /**
   * Optional heading for the `error` form. With none, the reason is the whole message.
   * @default undefined
   */
  title?: string;
}

/** What a guard may return: `true` to pass, a sentence to refuse, or a full refusal. */
export type MultiStepFormGuardResult = true | string | MultiStepFormRefusal;

/** What a guard is told about the move it is being asked to allow. */
export interface MultiStepFormGuardContext {
  /** The step the flow is leaving. */
  id: string;
  /** Its index among the visible steps. */
  index: number;
  /** How many steps are currently visible — conditional steps are already filtered out. */
  total: number;
  /** Which way the flow is trying to move. */
  direction: "next" | "back";
}

/** Runs before a move and decides whether it happens. May be async; the flow waits. */
export type MultiStepFormGuard = (
  context: MultiStepFormGuardContext,
) => MultiStepFormGuardResult | Promise<MultiStepFormGuardResult>;

/** One step's declaration — the flow, never the body. */
export interface MultiStepFormStepSpec {
  /** Stable identifier. Also the value written to the address bar under `urlSync`. */
  id: string;
  /** Shown in the rail and on the phone's section row. */
  label: string;
  /**
   * Secondary line under the label.
   * @default undefined
   */
  description?: string;
  /**
   * Renders an "Optional" affix and offers a Skip control, which advances without running
   * `beforeNext` and marks the step `skipped`.
   * @default false
   */
  optional?: boolean;
  /**
   * Whether the step exists in this flow at all. `false` removes it from the rail, the
   * count and the sequence, so "step 3 of 4" stays true when a branch drops one. The host
   * computes it from its own answers — this component holds no values of its own.
   * @default true
   */
  when?: boolean;
  /**
   * Whether the step is already complete independently of this session — because a record
   * being edited already carries its data. It decides which steps are REACHABLE, which in
   * turn decides deep links, whether jumping is offered, and which phone layout renders.
   * @default whether the step has been passed in this session
   */
  satisfied?: boolean;
  /**
   * A cheap synchronous gate: `false` disables the action with no round trip, for the case
   * where the answer is plainly incomplete. Use `beforeNext` when there is a reason worth
   * showing.
   * @default true
   */
  canGoNext?: boolean;
  /**
   * A synchronous, side-effect-free check of the step's answers, run before `beforeNext`.
   * Return `true` to pass or a refusal. Unlike a guard's refusal, one raised by `validate`
   * CLEARS ITSELF: while it shows, the check is re-read on every render, so the message and
   * the rail's error state go away the moment the answers become valid — the user never has
   * to press Next again just to find out they fixed it. Keep it cheap and pure; anything that
   * saves or calls a server belongs in `beforeNext`.
   * @default undefined
   */
  validate?: (context: MultiStepFormGuardContext) => MultiStepFormGuardResult;
  /**
   * Runs before the flow leaves this step forwards. Return `true` to pass, or a sentence to
   * refuse. On the last step this is the submit check.
   * @default undefined
   */
  beforeNext?: MultiStepFormGuard;
  /**
   * Runs before the flow leaves this step backwards — for a step that cannot simply be
   * abandoned.
   * @default undefined
   */
  beforeBack?: MultiStepFormGuard;
  /**
   * Once this step is passed, every step before it is sealed for good: Back is disabled and
   * neither a jump nor a stale link can reopen them. For a step that commits something —
   * a payment taken, a document signed.
   * @default false
   */
  lock?: boolean;
  /**
   * Marks the step as passable but carrying something the user should know. Renders the
   * rail's `warning` state.
   * @default false
   */
  warning?: boolean;
  /**
   * Never reachable, even when everything before it is satisfied — gated by a plan, say.
   * @default false
   */
  disabled?: boolean;
  /**
   * Overrides the forward action's label on this step alone.
   * @default undefined
   */
  nextLabel?: string;
  /**
   * Overrides the back action's label on this step alone.
   * @default undefined
   */
  backLabel?: string;
}

interface ResolvedRefusal extends Required<
  Pick<MultiStepFormRefusal, "reason">
> {
  id: string;
  tone: "soft" | "error";
  title?: string;
  /** Raised by the step's `validate`, so it clears itself once that check passes. */
  fromValidate?: boolean;
}

function resolveRefusal(
  id: string,
  result: Exclude<MultiStepFormGuardResult, true>,
): ResolvedRefusal {
  return typeof result === "string"
    ? { id, reason: result, tone: "error" }
    : { id, tone: "error", ...result };
}

interface MultiStepFormContextValue {
  steps: MultiStepFormStepSpec[];
  current: MultiStepFormStepSpec | undefined;
  currentIndex: number;
  isFirst: boolean;
  isLast: boolean;
  pending: boolean;
  refusal: ResolvedRefusal | null;
  refusalId: string;
  stepperSteps: StepperStep[];
  navigable: boolean;
  /** True once the flow has left the step it opened on: only then do step bodies animate in. */
  hasMoved: boolean;
  sealedIndex: number;
  reachable: (index: number) => boolean;
  canGoBack: boolean;
  canGoNext: boolean;
  goNext: () => void;
  goBack: () => void;
  goTo: (id: string) => void;
  skip: () => void;
  labels: {
    back: string;
    next: string;
    submit: string;
    finish: string;
    skip: string;
  };
  complete: () => void;
  layout: "flow" | "panel";
  dirty: boolean;
  requestExit: () => void;
  isMobile: boolean;
  overview: boolean;
  setOverview: (open: boolean) => void;
  usesSectionList: boolean;
}

const MultiStepFormContext =
  React.createContext<MultiStepFormContextValue | null>(null);

function useMultiStepFormContext(part: string): MultiStepFormContextValue {
  const context = React.useContext(MultiStepFormContext);
  if (!context) {
    throw new Error(`${part} must be rendered inside <MultiStepForm>`);
  }
  return context;
}

const HASH_PREFIX = "#step=";
const STORAGE_PREFIX = "vegastack:multi-step-form:";

/**
 * The hash is namespaced (`#step=billing`, not `#billing`) so it cannot collide with an
 * in-page heading anchor, and it is a hash rather than a query parameter because a registry
 * component may not import a framework's router — a hash is plain browser API, works with no
 * adapter passed in, and never reaches the server, so a step id stays out of server logs.
 */
function readHash(): string | null {
  if (typeof window === "undefined") return null;
  const { hash } = window.location;
  return hash.startsWith(HASH_PREFIX)
    ? decodeURIComponent(hash.slice(HASH_PREFIX.length))
    : null;
}

/** How long after a move or a finish another one is taken for the same press, in ms. */
const SAME_PRESS_MS = 500;

/** Browser storage can throw outright (private mode, blocked site data), so never assume. */
function readStored(key: string): string | null {
  try {
    return window.sessionStorage.getItem(STORAGE_PREFIX + key);
  } catch {
    return null;
  }
}

function writeStored(key: string, value: string): void {
  try {
    window.sessionStorage.setItem(STORAGE_PREFIX + key, value);
  } catch {
    /* storage is a convenience here; the flow works without it */
  }
}

/** The second argument of `onStepChange`. */
export interface MultiStepFormStepChangeDetails {
  /** Replace the current history entry instead of pushing one (a correction, not a move). */
  replace: boolean;
}

/** Props accepted by `MultiStepForm`. */
export interface MultiStepFormProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "onSubmit"
> {
  /** Every step the flow can contain, including ones `when` currently hides. */
  steps: MultiStepFormStepSpec[];
  /**
   * The current step, when the host wants to own it. Pair with `onStepChange`.
   * @default undefined
   */
  step?: string;
  /**
   * The step to open on first render, when uncontrolled. A deep link, saved progress, or an
   * unreachable value all resolve against reachability, so this is a request, not a command.
   * @default the first visible step
   */
  defaultStep?: string;
  /**
   * Fired whenever the current step changes, however it changed. `details.replace` tells a
   * route-driven host whether to push a history entry or replace the current one: it is `false`
   * for Next, Back and a jump from the rail, and `true` when the form corrected the step itself
   * (a requested step it will not admit, clamped to the furthest reachable one) or followed the
   * address bar's hash. A one-argument handler keeps working.
   * @default undefined
   */
  onStepChange?: (id: string, details: MultiStepFormStepChangeDetails) => void;
  /**
   * Fired when the last step's guard passes — the flow is finished.
   * @default undefined
   */
  onComplete?: () => void;
  /**
   * Fired when a guard THREW rather than refused: the check could not run at all. This is
   * the one failure a toast belongs to, and the host raises it. With no handler the flow
   * falls back to an inline error, so a transport failure is never silent.
   * @default undefined
   */
  onTransportError?: (
    error: unknown,
    context: MultiStepFormGuardContext,
  ) => void;
  /**
   * Whether reachable steps can be jumped to. `auto` offers it exactly when more than the
   * first step is reachable — which is what editing an existing record looks like, and what
   * a fresh create flow does not.
   * @default 'auto'
   */
  navigable?: boolean | "auto";
  /**
   * Remembers the current step and the steps passed, under this key, for the life of the
   * TAB. Opt-in and off by default: wizard answers are frequently personal, and writing
   * them to storage is not a default a design system gets to choose. Never use it for
   * payment data.
   * @default undefined
   */
  persistKey?: string;
  /**
   * Mirrors the current step to the address bar as `#step=<id>`, so the browser's Back
   * button moves a step instead of leaving the page.
   * @default false
   */
  urlSync?: boolean;
  /**
   * Label for the backward action.
   * @default 'Back'
   */
  backLabel?: string;
  /**
   * Label for the forward action on every step but the last — the › button's accessible name
   * and tooltip.
   * @default 'Next'
   */
  nextLabel?: string;
  /**
   * Label for the forward action on the last step.
   * @default 'Submit'
   */
  submitLabel?: string;
  /**
   * Label for the skip action offered on an optional step.
   * @default 'Skip'
   */
  skipLabel?: string;
  /**
   * What a phone shows for a flow whose steps can be jumped between. `sections` replaces the
   * rail with a tappable section list (and opens a fully satisfied record on it); `stepper`
   * keeps the `Stepper`, which collapses to the current step's label, "Step n of N" and a
   * progress bar, so the phone reads the same as a wide screen. A flow with nothing to jump
   * to always shows the stepper.
   * @default 'sections'
   */
  mobileNav?: "sections" | "stepper";
  /**
   * `panel` is the shape a wizard takes inside a `Dialog`, `Sheet` or `Drawer`: the nav and
   * the action row hold their place while the step body becomes the one scrolling region.
   * `flow` lets the whole thing grow down the page.
   * @default 'flow'
   */
  layout?: "flow" | "panel";
  /**
   * Whether the current step holds work that would be lost. The component does not decide
   * what dirty means — you do. While it is true, `MultiStepFormExit` asks before leaving and
   * the browser warns on a refresh or a closed tab.
   * @default false
   */
  dirty?: boolean;
  /**
   * What leaving actually does — close the dialog, navigate away. Called once the user has
   * confirmed, or straight away when nothing is dirty.
   * @default undefined
   */
  onExit?: () => void;
  /**
   * Heading of the confirmation raised when someone tries to leave dirty work.
   * @default 'Leave without finishing?'
   */
  exitTitle?: string;
  /**
   * Body of that confirmation.
   * @default "Your answers on this step haven't been saved yet."
   */
  exitDescription?: string;
  /**
   * Label of its confirming action.
   * @default 'Leave'
   */
  exitConfirmLabel?: string;
  /**
   * Label of its dismissing action.
   * @default 'Keep editing'
   */
  exitCancelLabel?: string;
}

/**
 * `MultiStepForm` — a guarded, branching flow around a `Stepper`. It owns sequencing,
 * conditional steps, forward and backward guards (sync or async), locking, reachability,
 * optional hash deep links and optional resume; it owns no fields, no schema and no
 * validation library, because a step body is whatever you pass as children.
 *
 * Compose it from `MultiStepFormNav`, one `MultiStepFormStep` per step, and
 * `MultiStepFormActions`.
 *
 * @example
 * <MultiStepForm
 *   steps={[
 *     { id: "account", label: "Account" },
 *     { id: "company", label: "Business details", when: type === "business" },
 *     {
 *       id: "billing",
 *       label: "Billing",
 *       lock: true,
 *       beforeNext: async () => (await charge()) || "Your bank declined this card.",
 *     },
 *     { id: "review", label: "Review" },
 *   ]}
 * >
 *   <MultiStepFormNav />
 *   <MultiStepFormStep id="account">…</MultiStepFormStep>
 *   <MultiStepFormStep id="company">…</MultiStepFormStep>
 *   <MultiStepFormStep id="billing">…</MultiStepFormStep>
 *   <MultiStepFormStep id="review">…</MultiStepFormStep>
 *   <MultiStepFormActions />
 * </MultiStepForm>
 */
export function MultiStepForm({
  steps,
  step: controlledStep,
  defaultStep,
  onStepChange,
  onComplete,
  onTransportError,
  navigable = "auto",
  persistKey,
  urlSync = false,
  backLabel = "Back",
  nextLabel = "Next",
  submitLabel = "Submit",
  skipLabel = "Skip",
  mobileNav = "sections",
  layout = "flow",
  dirty = false,
  onExit,
  exitTitle = "Leave without finishing?",
  exitDescription = "Your answers on this step haven't been saved yet.",
  exitConfirmLabel = "Leave",
  exitCancelLabel = "Keep editing",
  className,
  children,
  ref,
  ...props
}: MultiStepFormProps) {
  const refusalId = React.useId();
  const isMobile = useMediaQuery("(max-width: 767px)");

  const visible = React.useMemo(
    () => steps.filter((s) => s.when !== false),
    [steps],
  );

  const [passed, setPassed] = React.useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [skipped, setSkipped] = React.useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [failedId, setFailedId] = React.useState<string | null>(null);
  const [pending, setPending] = React.useState(false);
  const [refusal, setRefusal] = React.useState<ResolvedRefusal | null>(null);
  const [sealedIds, setSealedIds] = React.useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const sealedIndex = visible.reduce(
    (last, step, index) => (sealedIds.has(step.id) ? index : last),
    -1,
  );
  const [uncontrolledStep, setUncontrolledStep] = React.useState<
    string | undefined
  >(defaultStep);
  const [exitPrompt, setExitPrompt] = React.useState(false);

  // The other half of an unsaved-changes guard, and the half a component cannot fake: a
  // refresh or a closed tab never reaches React. Attached only while the host says the step
  // is dirty, so a clean flow adds no interstitial.
  React.useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const satisfied = React.useCallback(
    (spec: MultiStepFormStepSpec) => spec.satisfied ?? passed.has(spec.id),
    [passed],
  );

  // A step is reachable when everything before it is satisfied. This single predicate
  // answers the deep-link question, the "offer jumping?" question and the phone-layout
  // question, which is why there is no create/edit mode flag anywhere in this file.
  const reachable = React.useCallback(
    (index: number) => {
      if (index <= 0) return true;
      const spec = visible[index];
      if (spec?.disabled) return false;
      return visible.slice(0, index).every(satisfied);
    },
    [visible, satisfied],
  );

  const requested = controlledStep ?? uncontrolledStep;
  const requestedIndex = visible.findIndex((s) => s.id === requested);
  // Clamp to the furthest step the flow will admit. A pasted link, a restored session and a
  // conditional step vanishing under the current position all land here.
  const currentIndex = (() => {
    if (requestedIndex === -1) {
      for (let index = sealedIndex + 1; index < visible.length; index++) {
        if (reachable(index)) return index;
      }
      // Never -1: fall back to the last unsealed step, else the first.
      return Math.max(0, Math.min(sealedIndex + 1, visible.length - 1));
    }
    if (reachable(requestedIndex) && requestedIndex > sealedIndex) {
      return requestedIndex;
    }
    for (let i = Math.min(requestedIndex, visible.length - 1); i >= 0; i--) {
      if (i > sealedIndex && reachable(i)) return i;
    }
    return Math.max(0, Math.min(sealedIndex + 1, visible.length - 1));
  })();
  const current = visible[currentIndex];

  // Entrance motion belongs to a move, never to the first paint. Derived during render (the
  // sanctioned "adjust state on a prop change" pattern) so the class lands in the same commit
  // that reveals the step, instead of one frame after it.
  const [openedOn, setOpenedOn] = React.useState(current?.id);
  const [hasMoved, setHasMoved] = React.useState(false);
  if (openedOn === undefined && current) setOpenedOn(current.id);
  else if (!hasMoved && current && current.id !== openedOn) setHasMoved(true);

  const isFirst = currentIndex === 0;
  const isLast = currentIndex === visible.length - 1;

  const historyIntent = React.useRef<{ id: string; replace: boolean } | null>(
    null,
  );
  const setCurrent = React.useCallback(
    (id: string, replace = false) => {
      if (controlledStep === undefined) setUncontrolledStep(id);
      historyIntent.current = { id, replace };
      onStepChange?.(id, { replace });
    },
    [controlledStep, onStepChange],
  );

  // A requested step the flow will not admit is CORRECTED, not merely ignored. Without this
  // the host — controlled or not — keeps believing the flow is somewhere it is not, and the
  // disagreement only surfaces later as an inexplicable jump. Reported once per resolution,
  // so a host that ignores it cannot be spun.
  const reported = React.useRef<string | undefined>(undefined);
  React.useEffect(() => {
    const resolved = current?.id;
    if (!resolved || requested === resolved) {
      reported.current = undefined;
      return;
    }
    if (reported.current === resolved) return;
    reported.current = resolved;
    setCurrent(resolved, true);
  }, [current?.id, requested, setCurrent]);

  /* ---------------------------------------------------------------- resume */

  const restored = React.useRef(false);
  React.useEffect(() => {
    if (restored.current || !persistKey) return;
    restored.current = true;
    const raw = readStored(persistKey);
    if (!raw) return;
    try {
      const saved = JSON.parse(raw) as {
        step?: string;
        passed?: string[];
        sealed?: string[];
      };
      if (Array.isArray(saved.passed)) {
        setPassed(new Set(saved.passed.filter((id) => typeof id === "string")));
        // Old snapshots did not store locks: derive them from passed locking steps.
        const lastLock = visible.reduce(
          (last, step, index) =>
            step.lock && saved.passed!.includes(step.id) ? index : last,
          -1,
        );
        setSealedIds(
          new Set(
            Array.isArray(saved.sealed)
              ? saved.sealed.filter((id) => typeof id === "string")
              : visible.slice(0, lastLock + 1).map((step) => step.id),
          ),
        );
      }
      // The step is applied as a REQUEST — the clamp above still has the final say, so a
      // saved position whose prerequisites no longer hold cannot reopen a gated step.
      if (saved.step && controlledStep === undefined) {
        setUncontrolledStep(saved.step);
      }
    } catch {
      /* a corrupt entry is not worth failing the flow over */
    }
  }, [persistKey, controlledStep]);

  React.useEffect(() => {
    if (!persistKey || !current) return;
    writeStored(
      persistKey,
      JSON.stringify({
        step: current.id,
        passed: [...passed],
        sealed: [...sealedIds],
      }),
    );
  }, [persistKey, current, passed, sealedIds]);

  /* ------------------------------------------------------------- url sync */

  const hashApplied = React.useRef(false);
  React.useEffect(() => {
    if (!urlSync || hashApplied.current) return;
    hashApplied.current = true;
    const fromHash = readHash();
    if (fromHash && controlledStep === undefined) setUncontrolledStep(fromHash);
  }, [urlSync, controlledStep]);

  React.useEffect(() => {
    if (!urlSync) return;
    const onHashChange = () => {
      const fromHash = readHash();
      // The address bar already moved; the host records nothing new.
      if (fromHash) setCurrent(fromHash, true);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [urlSync, setCurrent]);

  React.useEffect(() => {
    if (!urlSync || !current) return;
    const next = HASH_PREFIX + encodeURIComponent(current.id);
    // Only write when the clamp settled somewhere else, so a forged or stale hash is
    // corrected in the bar rather than silently disagreeing with what is on screen.
    if (window.location.hash !== next) {
      const intent = historyIntent.current;
      if (intent?.id === current.id && !intent.replace)
        window.history.pushState(null, "", next);
      else window.history.replaceState(null, "", next);
      historyIntent.current = null;
    }
  }, [urlSync, current]);

  /* ---------------------------------------------------------------- moves */

  // One press, one move. A double press meets the next step's control, or the finish button, in the
  // same place, so for a moment after a move or a finish the flow takes no other: timed from the
  // commit, since a slow render can hold the second press back, and kept here, so every control that
  // moves the flow gets it. The buttons don't grey for it.
  const movedAt = React.useRef(-Infinity);
  const checking = React.useRef(false);
  const keyHeld = React.useRef(false);
  const samePress = React.useCallback(
    () =>
      checking.current ||
      keyHeld.current ||
      performance.now() - movedAt.current < SAME_PRESS_MS,
    [],
  );
  const stampMove = React.useCallback(() => {
    movedAt.current = performance.now();
  }, []);
  const committed = React.useRef(current?.id);
  React.useLayoutEffect(() => {
    if (committed.current === current?.id) return;
    committed.current = current?.id;
    stampMove();
  }, [current?.id, stampMove]);
  // A key held down presses its button again and again, for longer than that moment.
  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      keyHeld.current = event.type === "keydown" && event.repeat;
    };
    const release = () => {
      keyHeld.current = false;
    };
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("keyup", onKey, true);
    window.addEventListener("pointerdown", release, true);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("keyup", onKey, true);
      window.removeEventListener("pointerdown", release, true);
      window.removeEventListener("blur", release);
    };
  }, []);

  const complete = React.useCallback(() => {
    if (samePress()) return;
    stampMove();
    onComplete?.();
  }, [onComplete, samePress, stampMove]);

  const move = React.useCallback(
    async (direction: "next" | "back") => {
      if (!current || pending || samePress()) return;
      // A disabled Button here keeps pointer events and focus (aria-disabled, not the native
      // attribute), which is deliberate — so the refusal has to live in the move, not only in
      // the control's appearance.
      if (
        direction === "back" &&
        (isFirst || currentIndex - 1 <= sealedIndex)
      ) {
        return;
      }
      if (direction === "next" && current.canGoNext === false) return;
      const context: MultiStepFormGuardContext = {
        id: current.id,
        index: currentIndex,
        total: visible.length,
        direction,
      };
      const guard =
        direction === "next" ? current.beforeNext : current.beforeBack;

      if (direction === "next" && current.validate) {
        const checked = current.validate(context);
        if (checked !== true) {
          const resolved = resolveRefusal(current.id, checked);
          setRefusal({ ...resolved, fromValidate: true });
          if (resolved.tone === "error") setFailedId(current.id);
          return;
        }
      }

      const commit = () => {
        stampMove();
        setRefusal(null);
        if (direction === "back") {
          setCurrent(visible[currentIndex - 1]!.id);
          return;
        }
        setFailedId((id) => (id === current.id ? null : id));
        setPassed((done) => new Set(done).add(current.id));
        setSkipped((done) => {
          if (!done.has(current.id)) return done;
          const next = new Set(done);
          next.delete(current.id);
          return next;
        });
        if (current.lock)
          setSealedIds(
            (previous) =>
              new Set([
                ...previous,
                ...visible.slice(0, currentIndex + 1).map((step) => step.id),
              ]),
          );
        if (isLast) onComplete?.();
        else setCurrent(visible[currentIndex + 1]!.id);
      };

      if (!guard) {
        commit();
        return;
      }

      setRefusal(null);
      setPending(true);
      checking.current = true;
      try {
        const result = await guard(context);
        checking.current = false;
        setPending(false);
        if (result === true) {
          commit();
          return;
        }
        const resolved = resolveRefusal(current.id, result);
        setRefusal(resolved);
        // A soft gate is "not yet", not "broken", so it leaves the rail alone.
        if (resolved.tone === "error") setFailedId(current.id);
      } catch (error) {
        checking.current = false;
        setPending(false);
        if (onTransportError) {
          onTransportError(error, context);
        } else {
          setRefusal({
            id: current.id,
            reason: "That check could not run. Try again.",
            tone: "error",
          });
        }
      }
    },
    [
      current,
      currentIndex,
      isFirst,
      isLast,
      onComplete,
      onTransportError,
      pending,
      samePress,
      sealedIndex,
      setCurrent,
      stampMove,
      visible,
    ],
  );

  const goNext = React.useCallback(() => void move("next"), [move]);
  const goBack = React.useCallback(() => void move("back"), [move]);

  const skip = React.useCallback(() => {
    if (!current || pending || isLast || samePress()) return;
    stampMove();
    setRefusal(null);
    setSkipped((done) => new Set(done).add(current.id));
    setPassed((done) => new Set(done).add(current.id));
    setCurrent(visible[currentIndex + 1]!.id);
  }, [
    current,
    currentIndex,
    isLast,
    pending,
    samePress,
    setCurrent,
    stampMove,
    visible,
  ]);

  const requestExit = React.useCallback(() => {
    // Nothing to lose means no interstitial — a confirmation nobody needs is the fastest way
    // to teach people to dismiss confirmations without reading them.
    if (dirty) setExitPrompt(true);
    else onExit?.();
  }, [dirty, onExit]);

  const goTo = React.useCallback(
    (id: string) => {
      const index = visible.findIndex((s) => s.id === id);
      // A jump crosses only territory the flow has already admitted, so it runs no guard —
      // but it can never reopen a sealed step or reach an unsatisfied one.
      if (index === -1 || index <= sealedIndex || !reachable(index)) return;
      setRefusal(null);
      setCurrent(id);
    },
    [reachable, sealedIndex, setCurrent, visible],
  );

  // A refusal `validate` raised re-reads that check on every render: it clears itself (and
  // the rail's error mark) as soon as the answers pass, and follows the new reason while
  // they still don't — no second press of Next just to learn the fix worked.
  React.useEffect(() => {
    if (!refusal?.fromValidate || !current || refusal.id !== current.id) return;
    const checked = current.validate?.({
      id: current.id,
      index: currentIndex,
      total: visible.length,
      direction: "next",
    });
    if (checked === undefined || checked === true) {
      setRefusal(null);
      setFailedId((id) => (id === current.id ? null : id));
      return;
    }
    const next = resolveRefusal(current.id, checked);
    if (
      next.reason !== refusal.reason ||
      next.tone !== refusal.tone ||
      next.title !== refusal.title
    ) {
      setRefusal({ ...next, fromValidate: true });
    }
    // `current` is rebuilt with the host's answers on every host render, so this re-reads the
    // check exactly when they may have changed.
  }, [refusal, current, currentIndex, visible.length]);

  /* ----------------------------------------------------------------- rail */

  const stepperSteps = React.useMemo<StepperStep[]>(
    () =>
      visible.map((spec, index) => ({
        id: spec.id,
        label: spec.label,
        description: spec.description,
        optional: spec.optional,
        disabled: spec.disabled || index <= sealedIndex,
        // A failed CURRENT step is still where the user is: keep it marked current.
        current: index === currentIndex,
        state:
          failedId === spec.id
            ? "error"
            : pending && index === currentIndex
              ? "loading"
              : index === currentIndex
                ? "current"
                : skipped.has(spec.id)
                  ? "skipped"
                  : spec.warning && satisfied(spec)
                    ? "warning"
                    : satisfied(spec)
                      ? "complete"
                      : "upcoming",
      })),
    [currentIndex, failedId, pending, satisfied, sealedIndex, skipped, visible],
  );

  const anyJumpTarget = visible.some(
    (_, index) =>
      index !== currentIndex && index > sealedIndex && reachable(index),
  );
  const resolvedNavigable =
    navigable === "auto" ? anyJumpTarget : navigable === true;

  const usesSectionList =
    isMobile && resolvedNavigable && mobileNav === "sections";
  // Editing a record that is already complete opens on the section list; a fresh flow opens
  // on its first step. Same predicate, one more time.
  const [overview, setOverview] = React.useState<boolean | undefined>(
    undefined,
  );
  const everySatisfied = visible.length > 0 && visible.every(satisfied);
  const resolvedOverview = usesSectionList && (overview ?? everySatisfied);

  const canGoBack = !isFirst && !pending && currentIndex - 1 > sealedIndex;
  const canGoNext = !!current && !pending && current.canGoNext !== false;

  const context: MultiStepFormContextValue = {
    steps: visible,
    current,
    currentIndex,
    isFirst,
    isLast,
    pending,
    refusal,
    refusalId,
    stepperSteps,
    navigable: resolvedNavigable,
    hasMoved,
    sealedIndex,
    reachable,
    canGoBack,
    canGoNext,
    goNext,
    goBack,
    goTo,
    skip,
    labels: {
      back: current?.backLabel ?? backLabel,
      next: current?.nextLabel ?? nextLabel,
      submit: current?.nextLabel ?? submitLabel,
      // The overview belongs to no step, so it takes the ROOT label — a per-step override
      // would leak whichever step happened to be selected behind it.
      finish: submitLabel,
      skip: skipLabel,
    },
    complete,
    layout,
    dirty,
    requestExit,
    isMobile,
    overview: resolvedOverview,
    setOverview: (open: boolean) => setOverview(open),
    usesSectionList,
  };

  return (
    <MultiStepFormContext.Provider value={context}>
      <div
        ref={ref}
        data-slot="multi-step-form"
        data-step={current?.id}
        data-pending={pending ? "" : undefined}
        data-layout={layout}
        className={cn(
          "@container/multi-step-form flex min-w-0 flex-col gap-6",
          // `panel` gives the flow a fixed frame to live in, so its own middle can scroll
          // rather than the dialog growing past the viewport.
          layout === "panel" && "h-full min-h-0",
          className,
        )}
        {...props}
      >
        {children}
        <AlertDialog open={exitPrompt} onOpenChange={setExitPrompt}>
          <AlertDialogContent data-slot="multi-step-form-exit-prompt">
            <AlertDialogHeader>
              <AlertDialogTitle>{exitTitle}</AlertDialogTitle>
              <AlertDialogDescription>{exitDescription}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{exitCancelLabel}</AlertDialogCancel>
              <AlertDialogAction
                data-slot="multi-step-form-exit-confirm"
                onClick={() => {
                  setExitPrompt(false);
                  onExit?.();
                }}
              >
                {exitConfirmLabel}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MultiStepFormContext.Provider>
  );
}

/** Props accepted by `MultiStepFormNav`. */
export interface MultiStepFormNavProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /**
   * Accessible name for the process.
   * @default 'Progress'
   */
  "aria-label"?: string;
  /**
   * `horizontal` is the `Stepper` rail above the step. `vertical` is a numbered list down the side
   * of a long form: 36px rows, a check on a finished step, the current one filled. It shows from
   * 1024px; below that the same nav is the rail, which folds to the step's name and "Step 2 of 6".
   * `auto` leaves the choice to `Stepper`, which reads the step count.
   * @default 'auto'
   */
  orientation?: "horizontal" | "vertical" | "auto";
  /**
   * Off, a `vertical` list drops its numbers and checks: the in-page nav of a record being edited,
   * where every section is open and none comes first.
   * @default true
   */
  numbered?: boolean;
}

/** What a row's number or check says, for a reader who can't see it. */
const NAV_STATE_TEXT: Partial<Record<StepperStep["state"], string>> = {
  complete: "Completed",
  loading: "Checking",
  warning: "Needs review",
  error: "Needs attention",
  skipped: "Skipped",
};

/** `orientation="vertical"`: the numbered list down the side of a form. */
function NavList({
  label,
  numbered,
  className,
}: {
  label: string;
  numbered: boolean;
  className?: string;
}) {
  const {
    stepperSteps,
    currentIndex,
    goTo,
    navigable,
    reachable,
    sealedIndex,
  } = useMultiStepFormContext("MultiStepFormNav");
  // Focus follows the process, as in `Stepper`: a live move only, never the first render. Hidden
  // below 1024px, the row takes no focus and the rail's own move does the job.
  const currentRef = React.useRef<HTMLSpanElement | null>(null);
  const currentId = stepperSteps[currentIndex]?.id;
  const previous = React.useRef(currentId);
  React.useEffect(() => {
    if (previous.current !== undefined && previous.current !== currentId)
      currentRef.current?.focus();
    previous.current = currentId;
  }, [currentId]);
  return (
    <ol
      aria-label={label}
      data-slot="multi-step-form-list"
      className={cn("list-none flex-col gap-0.5", className)}
    >
      {stepperSteps.map((step, index) => {
        const current = index === currentIndex;
        const openable =
          navigable &&
          index > sealedIndex &&
          reachable(index) &&
          !step.disabled;
        const row =
          "flex h-auto min-h-9 w-full min-w-0 items-center justify-start gap-3 rounded-item border-0 px-2.5 py-1.5 text-start text-sm whitespace-normal";
        const content = (
          <>
            {numbered ? (
              <StepperNode state={step.state} index={index + 1} size="sm" />
            ) : null}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate">{step.label}</span>
              {step.description ? (
                <span className="truncate text-xs font-normal text-muted-foreground">
                  {step.description}
                </span>
              ) : null}
            </span>
            {step.optional ? (
              <span className="shrink-0 text-xs font-normal text-muted-foreground">
                Optional
              </span>
            ) : null}
            {NAV_STATE_TEXT[step.state] ? (
              <span className="sr-only">{NAV_STATE_TEXT[step.state]}</span>
            ) : null}
          </>
        );
        return (
          <li
            key={step.id}
            data-slot="multi-step-form-list-step"
            data-state={step.state}
            aria-current={current ? "step" : undefined}
            className="relative min-w-0"
          >
            {current ? (
              <span
                ref={currentRef}
                tabIndex={-1}
                className={cn(row, "bg-state-selected font-medium")}
              >
                {content}
              </span>
            ) : (
              <Button
                variant="ghost"
                disabled={!openable}
                data-slot="multi-step-form-list-trigger"
                onClick={() => goTo(step.id)}
                className={cn(
                  row,
                  "font-normal text-muted-foreground active:not-aria-[haspopup]:translate-y-0",
                )}
              >
                {content}
              </Button>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/**
 * `MultiStepFormNav` — the flow's progress display. On a wide screen it is the `Stepper`,
 * navigable exactly when some other step is reachable. On a phone whose steps ARE reachable
 * it becomes a section list instead: full-width rows that open a step, because rows promise
 * tapping and there it is a promise the flow can keep. On a phone whose steps are not
 * reachable it stays the `Stepper`, which collapses itself to a line and a bar.
 * `orientation="vertical"` is the numbered list beside a long form, from 1024px.
 *
 * @example
 * <MultiStepFormNav aria-label="Signup" />
 *
 * @example
 * <div className="grid gap-6 lg:grid-cols-[12.5rem_minmax(0,1fr)]">
 *   <MultiStepFormNav aria-label="New product" orientation="vertical" />
 *   <div>{steps}</div>
 * </div>
 */
export function MultiStepFormNav({
  className,
  "aria-label": ariaLabel = "Progress",
  orientation = "auto",
  numbered = true,
  ref,
  ...props
}: MultiStepFormNavProps) {
  const {
    steps,
    stepperSteps,
    current,
    currentIndex,
    goTo,
    navigable,
    overview,
    setOverview,
    usesSectionList,
    reachable,
    sealedIndex,
    layout,
  } = useMultiStepFormContext("MultiStepFormNav");
  const hold = layout === "panel" ? "shrink-0" : undefined;

  // On the phone the rail is not rendered, so `Stepper`'s focus move has no target and the
  // flow's one guarantee — focus follows the process — would silently become zero moves.
  // This is the same contract, on the same terms: a live transition only, never first mount,
  // and exactly one mover, because the two branches are mutually exclusive.
  const focusTargetRef = React.useRef<HTMLElement | null>(null);
  const previousView = React.useRef<string | null>(null);
  const view = `${overview ? "overview" : "step"}:${current?.id ?? ""}`;
  React.useEffect(() => {
    if (!usesSectionList) {
      previousView.current = null;
      return;
    }
    if (previousView.current !== null && previousView.current !== view) {
      focusTargetRef.current?.focus();
    }
    previousView.current = view;
  }, [usesSectionList, view]);

  if (usesSectionList) {
    if (!overview) {
      return (
        <div
          ref={ref}
          data-slot="multi-step-form-nav"
          data-variant="drill-in"
          className={cn("flex min-w-0 flex-col gap-1", hold, className)}
          {...props}
        >
          <Button
            variant="ghost"
            size="sm"
            data-slot="multi-step-form-overview-trigger"
            className="-ms-2 h-7 w-fit gap-1 px-2 text-muted-foreground"
            onClick={() => setOverview(true)}
          >
            <ChevronLeft aria-hidden />
            All steps
          </Button>
          <p
            ref={focusTargetRef as React.Ref<HTMLParagraphElement>}
            tabIndex={-1}
            data-slot="multi-step-form-heading"
            className="text-base font-medium outline-none"
          >
            {current?.label}
          </p>
          {current?.description ? (
            <p className="text-sm text-muted-foreground">
              {current.description}
            </p>
          ) : null}
        </div>
      );
    }

    return (
      <div
        ref={ref}
        data-slot="multi-step-form-nav"
        data-variant="section-list"
        className={cn("flex min-w-0 flex-col gap-2", hold, className)}
        {...props}
      >
        <ol
          ref={focusTargetRef as React.Ref<HTMLOListElement>}
          tabIndex={-1}
          aria-label={ariaLabel}
          className="flex list-none flex-col gap-1 outline-none"
        >
          {steps.map((spec, index) => {
            const railStep = stepperSteps[index]!;
            const openable =
              index > sealedIndex && reachable(index) && !spec.disabled;
            return (
              <li key={spec.id} data-slot="multi-step-form-section">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={!openable}
                  data-slot="multi-step-form-section-trigger"
                  data-state={railStep.state}
                  aria-current={index === currentIndex ? "step" : undefined}
                  className="h-auto min-h-12 w-full justify-start gap-3 px-3 py-2 text-start font-normal whitespace-normal"
                  onClick={() => {
                    goTo(spec.id);
                    setOverview(false);
                  }}
                >
                  <StepperNode
                    state={railStep.state}
                    index={index + 1}
                    size="sm"
                  />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-medium">
                      {spec.label}
                    </span>
                    {spec.description ? (
                      <span className="truncate text-xs text-muted-foreground">
                        {spec.description}
                      </span>
                    ) : null}
                  </span>
                  <ChevronRight
                    aria-hidden
                    className="ms-auto shrink-0 text-muted-foreground"
                  />
                </Button>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  if (orientation === "vertical")
    return (
      <div
        ref={ref}
        data-slot="multi-step-form-nav"
        data-variant="list"
        className={cn("min-w-0", hold, className)}
        {...props}
      >
        <NavList
          label={ariaLabel}
          numbered={numbered}
          className="hidden lg:flex"
        />
        {/* Both are in the server's HTML and CSS shows one, so the first paint is already right. */}
        <Stepper
          aria-label={ariaLabel}
          orientation="horizontal"
          steps={stepperSteps}
          navigable={navigable}
          onStepSelect={goTo}
          className="lg:hidden"
        />
      </div>
    );

  return (
    <div
      ref={ref}
      data-slot="multi-step-form-nav"
      data-variant="stepper"
      className={cn("min-w-0", hold, className)}
      {...props}
    >
      <Stepper
        aria-label={ariaLabel}
        orientation={orientation}
        steps={stepperSteps}
        navigable={navigable}
        onStepSelect={goTo}
      />
    </div>
  );
}

/** Props accepted by `MultiStepFormStep`. */
export interface MultiStepFormStepProps extends React.ComponentPropsWithRef<"div"> {
  /** Which step this body belongs to — matches an `id` in `steps`. */
  id: string;
}

/**
 * `MultiStepFormStep` — one step's body. It mounts the first time its step becomes current and
 * then STAYS mounted, hidden while another step is current, so going back keeps what the user
 * typed, the scroll position and any data the step loaded, and a move never re-runs the body's
 * effects. Steps never visited are not mounted at all. The entrance animation plays only when
 * the flow moves — never on the first paint — and replays each time the step is revealed.
 * The content is entirely yours: a `Field` form, a review table, an upload surface, nothing
 * at all.
 *
 * @example
 * <MultiStepFormStep id="billing">
 *   <Field>
 *     <FieldLabel htmlFor="card">Card number</FieldLabel>
 *     <Input id="card" />
 *   </Field>
 * </MultiStepFormStep>
 */
export function MultiStepFormStep({
  id,
  className,
  ref,
  ...props
}: MultiStepFormStepProps) {
  const { current, overview, layout, hasMoved } =
    useMultiStepFormContext("MultiStepFormStep");
  const active = !overview && current?.id === id;
  // Derived during render, so the first reveal mounts the body in the same commit.
  const [visited, setVisited] = React.useState(false);
  if (active && !visited) setVisited(true);
  if (!active && !visited) return null;
  return (
    <div
      ref={ref}
      hidden={!active}
      data-slot="multi-step-form-step"
      data-step={id}
      data-active={active ? "" : undefined}
      className={cn(
        hasMoved && "motion-enter-up",
        "flex min-w-0 flex-col gap-4",
        // In a panel the body is the ONE scrolling region — `min-h-0` is what lets a flex
        // child shrink below its content instead of pushing the action row off the frame.
        layout === "panel" && "relative min-h-0 flex-1 overflow-y-auto",
        // `hidden` last so it wins over the flex display above.
        !active && "hidden",
        className,
      )}
      {...props}
    />
  );
}

/**
 * An icon-only step control — ‹ or › — with its label as the accessible name and a tooltip.
 * The one place the footer's two arrows are drawn, so Back and Next match. `finish` draws the label
 * itself instead: the same button, so the focus on › stays as it becomes the finish action.
 */
function StepArrow({
  label,
  finish = false,
  children,
  ...props
}: React.ComponentProps<typeof Button> & { label: string; finish?: boolean }) {
  return (
    <Tooltip disabled={finish}>
      <TooltipTrigger
        render={
          <Button
            size={finish ? "default" : "icon"}
            aria-label={finish ? undefined : label}
            {...props}
          />
        }
      >
        {finish ? label : children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/**
 * `MultiStepFormBack` — the backward action: a ‹ icon button named "Back" (tooltip too). It is
 * not rendered on the first step, and is disabled while a guard runs and for good once a
 * locking step has been passed. Pass children for a text button instead.
 *
 * @example
 * <MultiStepFormBack />
 */
export function MultiStepFormBack({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { canGoBack, goBack, labels, isFirst, sealedIndex, currentIndex } =
    useMultiStepFormContext("MultiStepFormBack");
  if (isFirst) return null;
  const sealed = currentIndex - 1 <= sealedIndex;
  const shared = {
    variant: "secondary" as const,
    "data-slot": "multi-step-form-back",
    "data-sealed": sealed ? "" : undefined,
    disabled: !canGoBack,
    onClick: goBack,
    className: cn(className),
  };
  if (children != null) {
    return (
      <Button {...shared} {...props}>
        {children}
      </Button>
    );
  }
  return (
    <StepArrow label={labels.back} {...shared} {...props}>
      <ChevronLeft aria-hidden />
    </StepArrow>
  );
}

/**
 * `MultiStepFormNext` — the forward action: a › icon button named "Next" (tooltip too) on every
 * step but the last, where it becomes the finish action with its text label ("Create", "Save
 * product", "Done"). It shows a spinner while a guard runs, and is described by the refusal
 * whenever one is showing, so the reason reads out with the control it blocks. Pass children for
 * a text button on every step.
 *
 * @example
 * <MultiStepFormNext />
 */
export function MultiStepFormNext({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { canGoNext, goNext, labels, isLast, pending, refusal, refusalId } =
    useMultiStepFormContext("MultiStepFormNext");
  const shared = {
    "data-slot": "multi-step-form-next",
    "data-finish": isLast ? "" : undefined,
    loading: pending,
    disabled: !canGoNext,
    "aria-describedby": refusal ? refusalId : undefined,
    onClick: goNext,
    className: cn(className),
  };
  if (children != null) {
    return (
      <Button {...shared} {...props}>
        {children}
      </Button>
    );
  }
  return (
    <StepArrow
      label={isLast ? labels.submit : labels.next}
      finish={isLast}
      {...shared}
      {...props}
    >
      <ChevronRight aria-hidden />
    </StepArrow>
  );
}

/** Props accepted by `MultiStepFormSave`. */
export interface MultiStepFormSaveProps extends React.ComponentProps<
  typeof Button
> {
  /**
   * Hide this button on the last step. By default it hides there exactly when its text equals
   * the finish label (`submitLabel` or the step's `nextLabel`) — the finish action already says
   * "Save", and a footer never shows two saves.
   * @default children === the finish label
   */
  hideOnLast?: boolean;
}

/**
 * `MultiStepFormSave` — the optional outline save between the status and Next: "Save draft" in a
 * create flow, "Save" in an edit flow that saves explicitly, "Done" in a flow that saves as you
 * go. On the last step, when its text equals the finish label, it steps aside for the finish
 * action, so there is never a second save.
 *
 * @example
 * <MultiStepFormActions secondary={<MultiStepFormSave onClick={saveDraft}>Save draft</MultiStepFormSave>} />
 */
export function MultiStepFormSave({
  className,
  children,
  hideOnLast,
  ...props
}: MultiStepFormSaveProps) {
  const { isLast, labels } = useMultiStepFormContext("MultiStepFormSave");
  const duplicate =
    hideOnLast ?? (typeof children === "string" && children === labels.submit);
  if (isLast && duplicate) return null;
  return (
    <Button
      variant="outline"
      data-slot="multi-step-form-save"
      className={cn(className)}
      {...props}
    >
      {children ?? "Save"}
    </Button>
  );
}

/**
 * `MultiStepFormSkip` — offered only on an optional step. Advances without running
 * `beforeNext` and records the step as skipped rather than complete.
 *
 * @example
 * <MultiStepFormSkip />
 */
export function MultiStepFormSkip({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { current, isLast, labels, pending, skip } =
    useMultiStepFormContext("MultiStepFormSkip");
  if (!current?.optional || isLast) return null;
  return (
    <Button
      variant="secondary"
      data-slot="multi-step-form-skip"
      disabled={pending}
      onClick={skip}
      className={cn(className)}
      {...props}
    >
      {children ?? labels.skip}
    </Button>
  );
}

/**
 * `MultiStepFormExit` — a control that leaves the flow, asking first when the current step
 * holds unsaved work. Put it wherever leaving belongs: a dialog's Cancel, a page's "Back to
 * settings". With nothing dirty it simply calls `onExit`; a confirmation nobody needs is the
 * fastest way to teach people to dismiss confirmations unread. It is a ghost button by
 * default: in the action row it sits right after Back, as the quietest control.
 *
 * @example
 * <MultiStepFormExit>Cancel</MultiStepFormExit>
 */
export function MultiStepFormExit({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Button>) {
  const { requestExit, dirty } = useMultiStepFormContext("MultiStepFormExit");
  return (
    <Button
      variant="ghost"
      data-slot="multi-step-form-exit"
      data-dirty={dirty ? "" : undefined}
      onClick={requestExit}
      className={cn(className)}
      {...props}
    >
      {children ?? "Cancel"}
    </Button>
  );
}

/** Props accepted by `MultiStepFormActions`. */
export interface MultiStepFormActionsProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * Keep the refusal and the action row in view at the bottom of the scroll area while a long
   * step scrolls under them. `"narrow"` does so only while the form is narrower than its `@md`
   * container rung — a phone — and leaves the row in the flow on a wide screen. The row reports
   * `data-stuck` while it is actually pinned over content.
   * @default false
   */
  sticky?: boolean | "narrow";
  /**
   * Rendered at the start, right after Back — the place for leaving the flow
   * (`<MultiStepFormExit />`). Ignored when you pass children.
   * @default undefined
   */
  start?: React.ReactNode;
  /**
   * A quiet status at the end of the row, just before the secondary action — the place for
   * an auto-save's "Saving…" / "Saved" (`AutoSaveIndicator`). Ignored when you pass children.
   * @default undefined
   */
  status?: React.ReactNode;
  /**
   * The optional outline save between the status and Next — `<MultiStepFormSave>`: "Save draft",
   * "Save" in an edit flow, or "Done" in a flow that saves as you go. It steps aside on the last
   * step when it repeats the finish label. Ignored when you pass children.
   * @default undefined
   */
  secondary?: React.ReactNode;
}

/**
 * `MultiStepFormActions` — the refusal, then the action row. The row has one order
 * everywhere: ‹ Back (not on the first step) then `start` (Cancel) at the start; then, at the
 * end, `status` ("Saving…" / "Saved"), `secondary` (the outline save), Skip on an optional step,
 * and › Next — which on the last step is the finish action with its text label. Pass children
 * to compose the row yourself; the refusal is rendered either way. `sticky` pins both to the
 * bottom of the scroll area on a long step.
 *
 * @example
 * <MultiStepFormActions />
 *
 * @example
 * // A long step on a phone: the actions stay in reach
 * <MultiStepFormActions sticky="narrow" />
 *
 * @example
 * // A create flow with a draft: [‹] [Cancel] … [Save draft] [›], last step [Save draft] [Create]
 * <MultiStepFormActions
 *   start={<MultiStepFormExit />}
 *   secondary={<MultiStepFormSave onClick={saveDraft}>Save draft</MultiStepFormSave>}
 * />
 *
 * @example
 * // A flow that saves as you go (submitLabel="Done"): [‹] … ✓ Saved [Done] [›]
 * <MultiStepFormActions
 *   status={<AutoSaveIndicator status={status} />}
 *   secondary={<MultiStepFormSave onClick={close}>Done</MultiStepFormSave>}
 * />
 */
export function MultiStepFormActions({
  className,
  children,
  sticky = false,
  start,
  status,
  secondary,
  ref,
  ...props
}: MultiStepFormActionsProps) {
  const { refusal, refusalId, overview, labels, complete, layout } =
    useMultiStepFormContext("MultiStepFormActions");
  const hold = layout === "panel" ? "shrink-0" : undefined;
  // DS-23: `data-stuck` — the row is pinned over content: it is `position: sticky` right now
  // (`"narrow"` is not on a wide form), it sits on its scroll area's bottom edge, and there is
  // still content below to scroll to. Resting at the end of the step, it is not stuck. The scroll
  // area is the nearest scrolling ancestor (a dialog body, a panel), else the page.
  const [node, setNode] = React.useState<HTMLDivElement | null>(null);
  const setMergedRef = React.useMemo(() => mergeRefs(setNode, ref), [ref]);
  const [stuck, setStuck] = React.useState(false);
  React.useEffect(() => {
    if (!sticky || !node) return;
    let root: HTMLElement | null = node.parentElement;
    while (root && !/(auto|scroll)/.test(getComputedStyle(root).overflowY)) {
      root = root.parentElement;
    }
    const scroller: HTMLElement = root ?? document.documentElement;
    const target: HTMLElement | Window = root ?? window;
    const update = () => {
      if (getComputedStyle(node).position !== "sticky") {
        setStuck(false);
        return;
      }
      const edge = root
        ? root.getBoundingClientRect().top +
          root.clientTop +
          root.clientHeight -
          parseFloat(getComputedStyle(root).paddingBottom)
        : window.innerHeight;
      const remaining =
        scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
      setStuck(
        node.getBoundingClientRect().bottom >= edge - 1 && remaining > 1,
      );
    };
    update();
    target.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      target.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      setStuck(false);
    };
  }, [sticky, node]);
  // The pinned row paints the surface it sits on, so content scrolling under it is covered by
  // the same colour: the page, or the card or overlay the form lives in — a card in an overlay
  // is the nearer surface, so the overlay rules skip a row inside a card. It keeps the same gap
  // above its buttons as below them (`pt-3`, given back by `-mt-3` so the resting row sits where
  // an unpinned one would), and while `data-stuck` a hairline marks its top edge — a shadow, so
  // it takes no space and toggling it moves nothing. Literal class strings, so Tailwind
  // generates every one.
  const stickyClasses =
    sticky === true
      ? "sticky bottom-0 z-10 -mt-3 bg-background pt-3 pb-[calc(var(--spacing)*3+env(safe-area-inset-bottom))] [container-type:scroll-state] in-data-[slot=card]:bg-card not-in-data-[slot=card]:in-data-[slot=dialog-content]:bg-popover not-in-data-[slot=card]:in-data-[slot=drawer-content]:bg-popover"
      : sticky === "narrow"
        ? "@max-md/multi-step-form:sticky @max-md/multi-step-form:bottom-0 @max-md/multi-step-form:z-10 @max-md/multi-step-form:-mt-3 @max-md/multi-step-form:pt-3 @max-md/multi-step-form:bg-background @max-md/multi-step-form:[container-type:scroll-state] @max-md/multi-step-form:pb-[calc(var(--spacing)*3+env(safe-area-inset-bottom))] @max-md/multi-step-form:in-data-[slot=card]:bg-card @max-md/multi-step-form:not-in-data-[slot=card]:in-data-[slot=dialog-content]:bg-popover @max-md/multi-step-form:not-in-data-[slot=card]:in-data-[slot=drawer-content]:bg-popover"
        : undefined;
  if (overview) {
    // The section list IS the screen for a record being edited, so it carries the one action
    // that belongs to the whole record rather than to any step in it.
    return (
      <div
        ref={ref}
        data-slot="multi-step-form-actions"
        data-variant="overview"
        className={cn("flex min-w-0 justify-end", hold, className)}
        {...props}
      >
        <Button data-slot="multi-step-form-finish" onClick={complete}>
          {labels.finish}
        </Button>
      </div>
    );
  }
  return (
    <div
      ref={setMergedRef}
      data-slot="multi-step-form-actions"
      data-sticky={sticky === false ? undefined : String(sticky)}
      data-stuck={sticky && stuck ? "" : undefined}
      className={cn(
        "flex min-w-0 flex-col gap-3",
        hold,
        stickyClasses,
        className,
      )}
      {...props}
    >
      {sticky ? (
        // DS-2.15: the hairline over a pinned row — CSS `scroll-state(stuck)` where the browser
        // has it, the JS `data-stuck` otherwise.
        <span
          aria-hidden
          data-slot="multi-step-form-actions-edge"
          className="pointer-events-none absolute inset-x-0 top-0 h-px in-data-stuck:bg-border [@container_scroll-state(stuck:bottom)]:bg-border"
        />
      ) : null}
      {refusal?.tone === "error" ? (
        // `live` makes this destructive `Alert` `role="alert"`, which is assertive — correct here
        // and only here (A11Y-3): the message appeared after mount because the user asked to move
        // and a check said no. Without `live` an Alert is a polite `status`.
        <Alert
          id={refusalId}
          variant="destructive"
          live
          data-slot="multi-step-form-refusal"
          data-tone="error"
        >
          <CircleAlert aria-hidden />
          {refusal.title ? (
            <>
              <AlertTitle>{refusal.title}</AlertTitle>
              <AlertDescription>{refusal.reason}</AlertDescription>
            </>
          ) : (
            <AlertTitle>{refusal.reason}</AlertTitle>
          )}
        </Alert>
      ) : null}
      {refusal?.tone === "soft" ? (
        <p
          id={refusalId}
          role="status"
          aria-live="polite"
          data-slot="multi-step-form-refusal"
          data-tone="soft"
          className="flex items-start gap-2 text-sm text-warning-text"
        >
          <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span className="min-w-0">{refusal.reason}</span>
        </p>
      ) : null}
      <div
        data-slot="multi-step-form-action-row"
        className="flex min-w-0 flex-wrap items-center justify-between gap-2"
      >
        {children ?? (
          <>
            <div
              data-slot="multi-step-form-action-start"
              className="flex items-center gap-2"
            >
              <MultiStepFormBack />
              {start}
            </div>
            <div
              data-slot="multi-step-form-action-end"
              className="ms-auto flex min-w-0 flex-wrap items-center justify-end gap-2"
            >
              {status}
              {secondary}
              <MultiStepFormSkip />
              <MultiStepFormNext />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
