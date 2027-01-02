// @vegastack signed-out-frame@0.235.0 sha256-+Q18AXrrESkBdPXr6cagZb30AA61jOiAb7xshnvdLHs=

"use client";

import * as React from "react";
import { cn, mergeRefs } from "@vegastack/design";

/** Props accepted by `SignedOutLine`. */
export interface SignedOutLineProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /**
   * What the page is for, in one short sentence with its full stop: "Where people and their agents
   * work.", "One more code, and you're in.". Up to about 40 characters. Another line fades in.
   */
  line: React.ReactNode;
  /**
   * The page is opening after sign-in: the stroke runs across, and this stands under it with a thin
   * progress line ("Opening your workspace."). `line` is the greeting then ("Good morning, Priya.").
   * @default undefined
   */
  status?: React.ReactNode;
}

/** The line's type: the display serif, a size up as the frame widens. */
const TEXT =
  "max-w-180 text-display-lg text-balance @5xl/frame:text-display-xl @7xl/frame:text-display-statement";

/** The three hero colours, start to end. */
const STROKE = "bg-linear-to-r from-hero-a via-hero-b to-hero-c";

/**
 * The words' own width, their longest row, for the light: balanced rows leave room beside them, and
 * a band sized to the box would spend part of its pass on nothing. Until it is known (the server's
 * page, before hydration) the words stand plain, so the band always starts from its beginning.
 */
function useWordsWidth(key: string | undefined) {
  const words = React.useRef<HTMLParagraphElement | null>(null);
  const [width, setWidth] = React.useState<number>();
  const measure = React.useCallback(() => {
    const element = words.current;
    if (element == null) return;
    const range = document.createRange();
    range.selectNodeContents(element);
    const next = Math.ceil(range.getBoundingClientRect().width);
    if (next > 0) setWidth(next);
  }, []);
  // After every render: other words can keep the box's size (a node line, one row to one row). The
  // same width changes nothing.
  React.useLayoutEffect(measure);
  React.useLayoutEffect(() => {
    const element = words.current;
    if (element == null) return;
    let live = true;
    const observer = new ResizeObserver(() => {
      if (live) measure();
    });
    observer.observe(element);
    // The serif may arrive after the first measure, at another width.
    void document.fonts?.ready.then(() => {
      if (live) measure();
    });
    return () => {
      live = false;
      observer.disconnect();
    };
  }, [key, measure]);
  return [words, width] as const;
}

/**
 * `SignedOutLine` — a signed-out page's one line in the display serif, a soft band of light
 * gliding through its words every few seconds, and one thin hairline of the hero colours under it.
 * Its `status` is the moment after sign-in. Decoration: the panel's title says the same to a
 * screen reader. The light rests while the tab is hidden, and under reduced motion the words stand
 * plain.
 *
 * @example
 * <SignedOutFrame line={<SignedOutLine line="Where people and their agents work." />}>…</SignedOutFrame>
 * <SignedOutLine line="Good morning, Priya." status="Opening your workspace." />
 */
export function SignedOutLine({
  line,
  status,
  className,
  ref,
  ...props
}: SignedOutLineProps) {
  const root = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = React.useMemo(() => mergeRefs(ref, root), [ref]);
  // A hidden tab holds the light where it is; it goes on from there when the tab is back.
  React.useEffect(() => {
    const element = root.current;
    if (element == null) return;
    const apply = () => element.toggleAttribute("data-paused", document.hidden);
    apply();
    document.addEventListener("visibilitychange", apply);
    return () => {
      document.removeEventListener("visibilitychange", apply);
      element.removeAttribute("data-paused");
    };
  }, []);
  const arrived = status != null;
  // The line it replaces fades where it stood while the new one comes in.
  const key = typeof line === "string" ? line : undefined;
  const [shown, setShown] = React.useState({ key, line });
  const [words, wordsWidth] = useWordsWidth(key);
  const [leaving, setLeaving] = React.useState<{
    key: string | undefined;
    line: React.ReactNode;
  }>();
  if (shown.key !== key) {
    setLeaving(shown);
    setShown({ key, line });
  }
  return (
    <div
      ref={mergedRef}
      data-slot="signed-out-line"
      data-arrived={arrived ? "" : undefined}
      className={cn("flex flex-col", className)}
      {...props}
    >
      <div className="grid items-end">
        {leaving ? (
          <div
            key={`leaving:${leaving.key}`}
            aria-hidden="true"
            className="col-start-1 row-start-1 motion-fade-out"
            onAnimationEnd={(event) => {
              if (event.target === event.currentTarget) setLeaving(undefined);
            }}
          >
            <p className={TEXT}>{leaving.line}</p>
          </div>
        ) : null}
        {/* A new line arrives as the page changes, and the light starts again with it. Two
            elements: each animation needs its own, or one `animation` would replace the other.
            The greeting stands plain. */}
        <div key={key} className="col-start-1 row-start-1 motion-enter-up">
          <p
            ref={words}
            className={cn(
              TEXT,
              !arrived && wordsWidth != null && "motion-light-pass",
            )}
            style={
              wordsWidth == null
                ? undefined
                : ({
                    "--light-span": `${wordsWidth}px`,
                  } as React.CSSProperties)
            }
          >
            {line}
          </p>
        </div>
      </div>
      {/* A hairline, nothing under it. */}
      <div
        className={cn(
          "mt-5.5 h-0.5 w-30 rounded-full transition-[width] duration-draw ease-emphasized @5xl/frame:mt-9 @5xl/frame:w-50",
          STROKE,
          arrived && "w-full @5xl/frame:w-140",
        )}
      />
      {arrived ? (
        <div className="mt-6 flex motion-enter-up flex-col gap-4">
          <p className="text-base text-muted-foreground">{status}</p>
          <div className="h-0.5 w-40 overflow-hidden rounded-full bg-border">
            <div className={cn("h-full motion-fill rounded-full", STROKE)} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
