// @vegastack status-pages-01@0.205.10 sha256-Yy/WjoqmCEKpQlzs/uc+Is6ChnOCLAIh/zj9u4RTwVI=

"use client";

import type { ReactNode } from "react";

import { Button, buttonVariants } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";

import { StatusPage } from "./status-page";

/** Props for {@link ErrorPage}. */
export interface ErrorPageProps {
  /**
   * The error's reference, e.g. Next.js's `error.digest`. It is shown with a copy button so the
   * reader can send it on; without one that line is left out.
   * @default undefined
   */
  digest?: string;
  /** Called by "Try again", e.g. Next.js's `reset`. */
  onRetry: () => void;
  /**
   * A way to report it, after "Go to Home": a "Report this problem" button in the shell, a "Contact
   * support" link where nothing else runs.
   * @default undefined
   */
  report?: ReactNode;
  /**
   * Fill the viewport (`min-h-svh`) for a page with no shell around it, e.g. `global-error.tsx`.
   * Inside the app shell leave it off: the page takes `min-h-[60svh]`.
   * @default false
   */
  standalone?: boolean;
  /**
   * Where "Go to Home" goes.
   * @default "/"
   */
  homeHref?: string;
}

/**
 * The error page: a page torn in two, the title as the page's one `h1` saying what failed (never a
 * bare "Something went wrong"), "Try again", a way out and a way to report it, and the error's
 * reference with a copy button when there is one.
 *
 * @example
 * // app/(app)/error.tsx
 * "use client";
 * export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
 *   return <ErrorPage digest={error.digest} onRetry={reset} />;
 * }
 */
export function ErrorPage({
  digest,
  onRetry,
  report,
  standalone = false,
  homeHref = "/",
}: ErrorPageProps) {
  return (
    <StatusPage
      standalone={standalone}
      art="sketch-broken"
      title="Couldn’t load this page"
      description={
        digest
          ? "Try again. If it keeps happening, report it with the reference below."
          : "Try again. If it keeps happening, report it and say what you were doing."
      }
      actions={
        <div className="flex flex-wrap justify-center gap-2">
          <Button onClick={onRetry}>Try again</Button>
          <a href={homeHref} className={buttonVariants({ variant: "outline" })}>
            Go to Home
          </a>
          {report}
        </div>
      }
    >
      {digest ? (
        <p className="mt-4 flex items-center gap-1 text-xs text-muted-foreground">
          Reference: <span className="font-mono">{digest}</span>
          <CopyButton
            value={digest}
            variant="ghost"
            copyLabel="Copy reference"
            copiedLabel="Reference copied"
          />
        </p>
      ) : null}
    </StatusPage>
  );
}
