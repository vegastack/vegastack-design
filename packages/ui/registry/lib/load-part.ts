// @vegastack load-part@0.213.0 sha256-oZbx8q2HChBunsX4YXo+AIqYKS0gl28mVnvcjA7o/TU=

"use client";

import * as React from "react";

/** What a part that couldn't load offers in its place. */
export interface LoadPartMiss {
  /** Fetches the code again. */
  again: () => void;
  /** It is being fetched again. */
  busy: boolean;
}

/** What stands in for a part that couldn't load, handed past `React.lazy` to where it would be. */
const Missed = React.createContext<React.ReactNode>(null);

/**
 * load-part — a part whose code loads when it first renders, and whose failure stays in its place.
 * `React.lazy` alone throws a failed load at the page, which goes blank with everything typed on
 * it, and remembers the failure for good. Here `failed` stands where the part would be; its `again`
 * fetches the code anew, and so does the next time the part mounts. That takes a bundler, whose
 * loader asks for a failed chunk again; a browser's own `import()` may remember the failure until
 * the page is loaded anew.
 *
 * `loading` stands in until the code is there, `failed` when it couldn't be fetched; both get the
 * part's props. An error of the loaded part itself still reaches the page's own error boundary.
 *
 * @example
 * const Chart = loadPart(() => import("./chart").then((m) => m.Chart), {
 *   failed: ({ again, busy }) => (
 *     <ListError size="inline" things="the chart" onRetry={again} retrying={busy} />
 *   ),
 * });
 */
export function loadPart<P extends object>(
  load: () => Promise<React.ComponentType<P>>,
  {
    loading,
    failed,
  }: {
    loading?: (props: P) => React.ReactNode;
    failed: (miss: LoadPartMiss, props: P) => React.ReactNode;
  },
): React.FunctionComponent<P> {
  const attempt = () =>
    React.lazy<React.ComponentType<P>>(() =>
      load().then(
        (Part) => ({ default: Part }),
        (error: unknown) => {
          console.error(error);
          next = attempt();
          return { default: Miss };
        },
      ),
    );
  let next = attempt();
  return function LoadPart(props) {
    const [Part, setPart] = React.useState(() => next);
    const [busy, startAgain] = React.useTransition();
    const again = () => {
      // Taken now: React runs an update again when a load ends, and `next` is another one by then.
      const attempted = next;
      startAgain(() => setPart(() => attempted));
    };
    return React.createElement(
      Missed.Provider,
      { value: failed({ again, busy }, props) },
      React.createElement(
        React.Suspense,
        { fallback: loading?.(props) ?? null },
        React.createElement(Part, props),
      ),
    );
  };
}

function Miss() {
  return React.useContext(Missed);
}
