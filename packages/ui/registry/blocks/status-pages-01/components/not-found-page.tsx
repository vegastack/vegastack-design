// @vegastack status-pages-01@0.205.10 sha256-Yy/WjoqmCEKpQlzs/uc+Is6ChnOCLAIh/zj9u4RTwVI=

import { buttonVariants } from "@/components/ui/button";

import { StatusPage } from "./status-page";

/** Props for {@link NotFoundPage}. */
export interface NotFoundPageProps {
  /**
   * Fill the viewport (`min-h-svh`) for a page with no shell around it, e.g. a root
   * `not-found.tsx`. Inside the app shell leave it off: the page takes `min-h-[60svh]`.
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
 * The 404 page: a lost page, the title as the page's one `h1`, and one way out. The copy does not say
 * whether the page exists, because a page the reader can't access answers 404 too.
 *
 * @example
 * // app/not-found.tsx
 * export default function NotFound() {
 *   return <NotFoundPage standalone />;
 * }
 */
export function NotFoundPage({
  standalone = false,
  homeHref = "/",
}: NotFoundPageProps) {
  return (
    <StatusPage
      standalone={standalone}
      art="sketch-lost"
      title="Page not found"
      description="This page doesn’t exist, or you don’t have access to it."
      actions={
        <a href={homeHref} className={buttonVariants()}>
          Go to Home
        </a>
      }
    />
  );
}
