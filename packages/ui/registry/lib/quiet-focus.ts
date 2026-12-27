// @vegastack quiet-focus@0.210.0 sha256-ch1uur7Qw6ioar2HGfpIedLflHFMECOqN2e+NFXQWjk=

"use client";

import * as React from "react";

/**
 * quiet-focus — keeps the keyboard's tint (FOC-15) off a control that got its focus back after a
 * pointer did the work. A browser calls focus "visible" when it comes from a text field, as it does
 * from a list with a search in it, or from its own file window: the control then stayed blue after a
 * click. The next key shows the tint again, so the keyboard never loses its cue.
 *
 * @example
 * <PopoverPrimitive.Trigger onFocus={useQuietFocus(onFocus)} />
 */

let pointerWasLast = false;
let watching = false;

/** One pair of listeners for the page: which of the two a person used last. */
function watch() {
  if (watching) return;
  watching = true;
  window.addEventListener("pointerdown", () => (pointerWasLast = true), true);
  window.addEventListener("keydown", () => (pointerWasLast = false), true);
}

/** No tint on `element` until the next key, or until it loses the focus it has. */
export function quietFocus(element: HTMLElement) {
  element.style.setProperty("--state-focus", "transparent");
  const end = (event: Event) => {
    // The window lost the focus (a file window opened): the element gets it back with it.
    if (event.type === "blur" && document.activeElement === element) return;
    element.style.removeProperty("--state-focus");
    element.removeEventListener("blur", end);
    window.removeEventListener("keydown", end, true);
  };
  element.addEventListener("blur", end);
  window.addEventListener("keydown", end, true);
}

/** A trigger's `onFocus`: quiet when a pointer was used last, whoever moves the focus. */
export function useQuietFocus<E extends React.FocusEvent<HTMLElement>>(
  onFocus?: (event: E) => void,
) {
  React.useEffect(watch, []);
  return (event: E) => {
    onFocus?.(event);
    if (pointerWasLast) quietFocus(event.currentTarget);
  };
}
