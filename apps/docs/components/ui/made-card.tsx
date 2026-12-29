// @vegastack made-card@0.226.0 sha256-ss7nRDGTIts0pcTr+GNzVJCmqzBhb5Vb2FirvmuVHg0=

import * as React from "react";
import type { FileShownKind } from "@/lib/file-kind";
import { cn } from "@vegastack/design";

import { Button, buttonVariants } from "@/components/ui/button";
import { FileTile } from "@/components/ui/file-tile";
import { AppLink } from "@/components/ui/link-provider";
import { TruncatedText } from "@/components/ui/truncated-text";

/* ------------------------------------------------------------------------------------------------
 * MadeCard — a page, a table, a deck or a file the agent made, shown in the thread as itself: a
 * compact, transparent card with its kind's tile (`FileTile`), the title, a quiet line (kind
 * and place in Library), Open, and the first lines (a page), the first rows (a table) or the first
 * slide or page (a deck, a file) fading at the foot. Never a full preview in the thread: Open goes to
 * the page or table (`href`), or opens the file or deck in the viewer (`onOpen`). A file somebody sent
 * is a `FileCard size="lg"`, not this. An `automation` is one the agent offers to set up from its
 * answer: its tile, its name, a quiet line, a button that opens the form (`onOpen`, `labels.open`)
 * and the instruction it would follow; nothing exists until the person saves it there.
 * ----------------------------------------------------------------------------------------------*/

/** The words `MadeCard` says. */
export interface MadeCardLabels {
  /** @default "Open" */
  open: string;
  /** The Open link's accessible name. @default "Open {title}" */
  openNamed: (title: string) => string;
}

const DEFAULT_LABELS: MadeCardLabels = {
  open: "Open",
  openNamed: (title) => `Open ${title}`,
};

/** What each kind's tile shows; a file's comes from its name and type. */
const TILE_KIND: Record<MadeCardProps["kind"], FileShownKind | undefined> = {
  page: "page",
  table: "table",
  deck: "presentation",
  file: undefined,
  automation: "automation",
};

/** Props accepted by `MadeCard`. */
export interface MadeCardProps extends Omit<
  React.ComponentPropsWithRef<"article">,
  "title" | "children"
> {
  /** Its title: a page's or table's name, a file's or deck's file name. */
  title: string;
  /**
   * What the agent made. `deck` and `file` take their tile from `title`'s extension or
   * `contentType`; `automation` is one it offers to set up, with the instruction as its preview.
   */
  kind: "page" | "table" | "deck" | "file" | "automation";
  /** A `file`'s MIME type, for its tile when the name doesn't say. @default undefined */
  contentType?: string | null;
  /**
   * The first lines of a page (a heading and a paragraph), the first rows of a table, or a deck's or
   * file's first slide or page as a picture; it fades at its foot. @default undefined
   */
  preview?: React.ReactNode;
  /** Where Open goes: the page, the table, the file's own page. @default undefined */
  href?: string;
  /**
   * Opens it in place, in the viewer beside the thread: a file's or deck's Open. With `href` too,
   * Open is still the link, so it can go to a new tab. With neither there is no Open.
   * @default undefined
   */
  onOpen?: () => void;
  /** The quiet line under the title ("Table · 14 rows · Library › Halo Hotels"). @default undefined */
  meta?: React.ReactNode;
  /** The words shown. @default English */
  labels?: Partial<MadeCardLabels>;
}

/**
 * `MadeCard` — a page, table, deck or file the agent made: a neutral kind tile, the title, a quiet
 * line and Open, then the first lines, rows or slide fading at the foot.
 *
 * @example
 * <MadeCard kind="page" title="Halo lobby lighting brief" meta="Page · Library › Halo Hotels"
 *   href="/library/pages/42" preview={<p>Warm, even light on the east wall…</p>} />
 *
 * @example
 * <MadeCard kind="deck" title="Lobby relight pitch.pptx" meta="Deck · 12 slides" onOpen={open}
 *   preview={<img src={slides[0].src} alt="" className="w-full" />} />
 */
export function MadeCard({
  title,
  kind,
  contentType,
  preview,
  href,
  onOpen,
  meta,
  labels: labelsProp,
  className,
  ...props
}: MadeCardProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const open = {
    "data-slot": "made-card-open",
    "aria-label": labels.openNamed(title),
  };
  return (
    <article
      data-slot="made-card"
      data-kind={kind}
      aria-label={title}
      className={cn(
        "flex max-w-130 min-w-0 flex-col gap-3 corner-scope rounded-(--corner-inner) [--corner-outer:var(--corner-bubble)] [--inset:calc(var(--spacing)*1.5)] border border-thread-hairline px-3.5 pt-3 pb-3",
        className,
      )}
      {...props}
    >
      <div className="flex min-w-0 items-center gap-3">
        <FileTile
          kind={TILE_KIND[kind]}
          contentType={contentType}
          name={title}
          size={32}
          aria-hidden="true"
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <TruncatedText
            data-slot="made-card-title"
            className="min-w-0 text-sm font-medium text-foreground"
          >
            {title}
          </TruncatedText>
          {meta != null ? (
            <TruncatedText
              data-slot="made-card-meta"
              className="min-w-0 text-small text-muted-foreground"
            >
              {meta}
            </TruncatedText>
          ) : null}
        </div>
        {href ? (
          <AppLink
            href={href}
            {...open}
            className={cn(
              buttonVariants({
                variant: "secondary",
                size: "sm",
                shape: "pill",
              }),
              "shrink-0 px-3 no-underline",
            )}
          >
            {labels.open}
          </AppLink>
        ) : onOpen ? (
          <Button
            variant="secondary"
            size="sm"
            shape="pill"
            {...open}
            onClick={onOpen}
            className="shrink-0 px-3"
          >
            {labels.open}
          </Button>
        ) : null}
      </div>
      {preview != null ? (
        <div
          data-slot="made-card-preview"
          className={cn(
            "min-w-0 overflow-hidden text-small",
            kind === "page" || kind === "automation"
              ? "max-h-21 text-muted-foreground mask-b-from-55%"
              : kind === "table"
                ? "mask-b-from-60%"
                : // A slide or a file's first page: its top, on the item corner.
                  "max-h-40 rounded-item mask-b-from-60%",
          )}
        >
          {preview}
        </div>
      ) : null}
    </article>
  );
}
