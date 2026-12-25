// @vegastack status-pages-01@0.205.10 sha256-Yy/WjoqmCEKpQlzs/uc+Is6ChnOCLAIh/zj9u4RTwVI=

import { buttonVariants } from "@/components/ui/button";

import { StatusPage } from "./status-page";

/** Props for {@link ForbiddenPage}. */
export interface ForbiddenPageProps {
  /**
   * Fill the viewport (`min-h-svh`) for a page with no shell around it. Inside the app shell leave
   * it off: the page takes `min-h-[60svh]`.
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
 * The 403 page: a closed door, the title as the page's one `h1`, the one thing the reader can do
 * about it, and a way out.
 *
 * @example
 * // app/(app)/forbidden.tsx
 * export default function Forbidden() {
 *   return <ForbiddenPage />;
 * }
 */
export function ForbiddenPage({
  standalone = false,
  homeHref = "/",
}: ForbiddenPageProps) {
  return (
    <StatusPage
      standalone={standalone}
      art="sketch-closed"
      title="You don’t have access to this page"
      description="Ask your admin if you need it."
      actions={
        <a href={homeHref} className={buttonVariants()}>
          Go to Home
        </a>
      }
    />
  );
}
