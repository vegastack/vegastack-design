// @vegastack status-pages-01@0.205.10 sha256-Yy/WjoqmCEKpQlzs/uc+Is6ChnOCLAIh/zj9u4RTwVI=

import type { ReactNode } from "react";

import { Empty } from "@/components/ui/empty";
import {
  Illustration,
  type IllustrationName,
} from "@/components/ui/illustration";
import { cn } from "@vegastack/design";

/** Props for {@link StatusPage}. */
export interface StatusPageProps {
  /** The page's drawing, drawn on once: `sketch-lost`, `sketch-closed` or `sketch-broken`. */
  art: IllustrationName;
  /** What happened: the page's one `h1`. */
  title: string;
  /** One line: why, or what to do. */
  description: string;
  /** The way out, the page's main one first and filled. */
  actions: ReactNode;
  /**
   * Under the actions: an error's reference.
   * @default undefined
   */
  children?: ReactNode;
  /**
   * A page with no shell around it: its own `<main>`, filling the viewport (`min-h-svh`). Inside the
   * app shell leave it off: the page takes `min-h-[60svh]`.
   * @default false
   */
  standalone?: boolean;
}

/**
 * The one composition of the three status pages: a drawing, the title, one line and the way out.
 *
 * @example
 * <StatusPage standalone art="sketch-lost" title="Page not found"
 *   description="It may have been moved." actions={<a href="/">Go to Home</a>} />
 */
export function StatusPage({
  art,
  title,
  description,
  actions,
  children,
  standalone = false,
}: StatusPageProps) {
  const page = (
    <Empty
      tier="hero"
      className={cn(standalone ? "min-h-svh" : "min-h-[60svh]")}
      art={<Illustration name={art} size={180} animate="draw" />}
      title={<h1>{title}</h1>}
      description={description}
      action={actions}
    >
      {children}
    </Empty>
  );
  return standalone ? <main className="bg-background">{page}</main> : page;
}
