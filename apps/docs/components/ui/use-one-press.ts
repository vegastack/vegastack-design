// @vegastack use-one-press@0.189.0 sha256-L5Nit5f/7OQpLcLXy+UJ1qjZfaVh8KljsC0hrqk6D2A=

"use client";

import * as React from "react";

/* ---
`use-one-press.ts` — one press, one move. In a stepped flow the second half of a double press meets
the next step's control, or the finish button, in the same place. So for a moment after a move or a
finish the flow takes no other, and a held key counts once. Going back straight after going on is no
double press: it is a person correcting themself, on another button.
--- */

/** How long after a move or a finish another one is taken for the same press, in ms. */
const SAME_PRESS_MS = 500;

/** The keys that press a button. */
const PRESS_KEYS = ["Enter", " "];
/** Held beside Enter, so not an answer. */
const MODIFIER_KEYS = ["Control", "Meta", "Shift", "Alt"];

/**
 * When the press being handled was made. A page busy with the next step handles it late, so the clock
 * alone would take it for a new one. An event a script sent, or one whose time makes no sense, was
 * made now.
 */
function pressedAt(): number {
  const now = performance.now();
  const event = window.event;
  return event?.isTrusted &&
    event.timeStamp <= now &&
    now - event.timeStamp < 10_000
    ? event.timeStamp
    : now;
}

/** What {@link useOnePress} returns; the same object on every render. */
export interface OnePress {
  /**
   * Whether the press being handled still belongs to the last move: ignore it. Pass `"back"` from
   * the control that goes back: it is only a repeat of another step back.
   */
  repeated: (way?: "on" | "back") => boolean;
  /** A move or a finish went through: the moment starts. */
  commit: () => void;
  /** The person answered in between, so the next press is one of its own: the moment ends. */
  clear: () => void;
}

/**
 * Tells a second press from the tail of the first. Ask `repeated()` where the flow moves or finishes,
 * not in each button, and call `commit()` when it does. Don't grey the buttons for it. With `step`,
 * the moment also starts when React has put a new step on the page, so a slow render can't let the
 * second press through. A key typed in between ends the moment; call `clear()` for an answer given
 * another way.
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
  /** The way of the last press let through, and of the last move. */
  const asked = React.useRef<"on" | "back">("on");
  const moved = React.useRef<"on" | "back">("on");
  const keyHeld = React.useRef(false);
  const [press] = React.useState<OnePress>(() => ({
    repeated: (way = "on") => {
      if (keyHeld.current) return true;
      const corrects = way === "back" && moved.current === "on";
      if (!corrects && pressedAt() - at.current < SAME_PRESS_MS) return true;
      asked.current = way;
      return false;
    },
    commit: () => {
      at.current = performance.now();
      moved.current = asked.current;
    },
    clear: () => {
      at.current = -Infinity;
    },
  }));
  const shown = React.useRef(step);
  React.useLayoutEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    press.commit();
  }, [step, press]);
  React.useEffect(() => {
    // A held key presses its button again and again, for longer than that moment.
    const onKeyDown = (event: KeyboardEvent) => {
      if (PRESS_KEYS.includes(event.key)) keyHeld.current = event.repeat;
      else if (!event.repeat && !MODIFIER_KEYS.includes(event.key))
        press.clear();
    };
    const release = () => {
      keyHeld.current = false;
    };
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("keyup", release, true);
    window.addEventListener("pointerdown", release, true);
    window.addEventListener("blur", release);
    return () => {
      release();
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("keyup", release, true);
      window.removeEventListener("pointerdown", release, true);
      window.removeEventListener("blur", release);
    };
  }, [press]);
  return press;
}
