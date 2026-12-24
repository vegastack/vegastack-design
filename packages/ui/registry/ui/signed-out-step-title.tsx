// @vegastack signed-out-frame@0.200.0 sha256-nFlsiPmm51bMjr6jdx/H92sNhAIGx50+aWdt4vkJ6Bg=

"use client";

import * as React from "react";

/** Stable, so React calls it once, as the title mounts. A field that focuses itself keeps the focus. */
const focusOnArrival = (title: HTMLHeadingElement | null) => {
  if (title && !title.closest("section")?.contains(document.activeElement))
    title.focus();
};

/**
 * A step's title, which takes the focus as it arrives: the button that was pressed is gone. The one
 * piece of `SignedOutPanel` that needs the browser, so the rest can stay on the server.
 *
 * @example
 * <SignedOutStepTitle id={titleId}>Enter your code</SignedOutStepTitle>
 */
export function SignedOutStepTitle(
  props: Omit<React.ComponentProps<"h1">, "ref" | "tabIndex">,
) {
  return <h1 ref={focusOnArrival} tabIndex={-1} {...props} />;
}
