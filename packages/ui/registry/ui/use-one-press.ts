// @vegastack use-one-press@0.189.0 sha256-dT/IlmvYn6DRTt0n3lTiM3H4N3zDAkfFC+fxL1/ZOCQ=

"use client";

import * as React from "react";

/* ---
`use-one-press.ts` — one press, one move. In a stepped flow the second half of a double press meets
the next step's control, or the finish button, in the same place. So for a moment after a move or a
finish the flow takes no other, and a held key counts once.
--- */

/** How long after a move or a finish another one is taken for the same press, in ms. */
const SAME_PRESS_MS = 500;

/** What {@link useOnePress} returns; the same object on every render. */
export interface OnePress {
  /** Whether a press right now still belongs to the last move: ignore it. */
  repeated: () => boolean;
  /** A move or a finish went through: the moment starts. */
  commit: () => void;
}

/**
 * Tells a second press from the tail of the first. Ask `repeated()` where the flow moves or finishes,
 * not in each button, and call `commit()` when it does. Don't grey the buttons for it. With `step`,
 * the moment also starts when React has put a new step on the page, so a slow render can't let the
 * second press through.
 *
 * @example
 * const press = useOnePress(step);
 * const next = () => {
 *   if (press.repeated()) return;
 *   press.commit();
 *   setStep(step + 1);
 * };
 */
export function useOnePress(step?: string | number | null): OnePress {
  const at = React.useRef(-Infinity);
  const keyHeld = React.useRef(false);
  const shown = React.useRef(step);
  React.useLayoutEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    at.current = performance.now();
  }, [step]);
  // A held key presses its button again and again, for longer than that moment.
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
  const [press] = React.useState<OnePress>(() => ({
    repeated: () =>
      keyHeld.current || performance.now() - at.current < SAME_PRESS_MS,
    commit: () => {
      at.current = performance.now();
    },
  }));
  return press;
}
