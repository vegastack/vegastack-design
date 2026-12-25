// @vegastack marquee@0.205.10 sha256-12I3J3fiPzF2X7igz+BhD2FAyiQSiuTfJqKXQ7YaUYo=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";

/* ------------------------------------------------------------------------------------------------
 * Marquee — a row that drifts slowly and never ends (DS-3.8, call 18): the apps you can connect.
 * The content is drawn twice and one transform moves both by half, so the loop has no seam; the
 * second copy is hidden from assistive technology and takes no focus. It stops while the pointer or
 * the focus is in it, while a finger holds it and while it is off screen (WCAG 2.2.2). Under
 * reduced motion there is one copy, wrapped onto as many lines as it needs, standing still.
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `Marquee`. */
export interface MarqueeProps extends React.ComponentProps<"div"> {
  /** How long one copy takes to pass, in seconds. @default 60 */
  seconds?: number;
}

/**
 * `Marquee` — a slow, endless row of small things. Decorative in motion only: every item stays
 * reachable, because it stops under the pointer and the focus.
 *
 * @example
 * <Marquee aria-label="Apps you can connect" role="group">
 *   {apps.map((app) => <Logo key={app.key} provider={app.brand} name={app.name} size={36} />)}
 * </Marquee>
 */
export function Marquee({
  seconds = 60,
  className,
  children,
  ref,
  ...props
}: MarqueeProps) {
  const root = React.useRef<HTMLDivElement | null>(null);
  React.useImperativeHandle(ref, () => root.current as HTMLDivElement);

  // Set on the element itself, so scrolling never re-renders the content.
  React.useEffect(() => {
    const element = root.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry)
        element.toggleAttribute("data-offscreen", !entry.isIntersecting);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={root}
      data-slot="marquee"
      className={cn("marquee", className)}
      {...props}
    >
      <div
        data-slot="marquee-track"
        style={{ "--marquee-seconds": `${seconds}s` } as React.CSSProperties}
      >
        <div data-slot="marquee-run">{children}</div>
        <div data-slot="marquee-run" data-copy="" aria-hidden="true" inert>
          {children}
        </div>
      </div>
    </div>
  );
}
