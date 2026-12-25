// @vegastack svg-image@0.205.10 sha256-AlMJQGacuJxNS2W/nRicejUEAmJIx1dpVhTei9pIvs0=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Download, ImageOff } from "lucide-react";

import type { Agent } from "@/components/ui/person-hover-card";
import type { BlockView } from "@/components/ui/block-view";
import { ThreadBlock } from "@/components/ui/thread-block";

/* ------------------------------------------------------------------------------------------------
 * SvgImage and svgBlockView — an ```svg fence shown as a picture. The fence's text becomes a Blob
 * (`image/svg+xml`) drawn through `<img src={blob URL}>`: an SVG used as an image runs no script
 * and loads nothing from outside (the HTML spec's secure static mode), so nothing in it can run.
 * ----------------------------------------------------------------------------------------------*/

/** The SVG's own `<title>`, for the picture's alt text. */
function titleOf(source: string): string | null {
  const match = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(source);
  const text = match?.[1]?.replace(/<[^>]*>/g, "").trim();
  return text ? text : null;
}

/** Props accepted by `SvgImage`. */
export interface SvgImageProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The SVG's text (the fence's body). */
  source: string;
  /** The picture's alt text. @default the SVG's `<title>`, else "Image" */
  alt?: string;
}

/**
 * An SVG's text drawn as an image through a blob URL, revoked on unmount. "Couldn't show this
 * image" when it does not decode.
 *
 * @example
 * <SvgImage source={fence.body} />
 */
function SvgImage({ source, alt, className, ...props }: SvgImageProps) {
  const [url, setUrl] = React.useState<string | null>(null);
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => {
    setFailed(false);
    const next = URL.createObjectURL(
      new Blob([source], { type: "image/svg+xml" }),
    );
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [source]);
  return (
    <div
      data-slot="svg-image"
      data-state={failed ? "error" : "ready"}
      className={cn(
        "flex min-h-24 w-full min-w-0 items-center justify-center p-4",
        className,
      )}
      {...props}
    >
      {failed ? (
        <p
          role="status"
          className="flex items-center gap-2 text-sm text-muted-foreground"
        >
          <ImageOff aria-hidden="true" strokeWidth={1.5} className="size-4" />
          Couldn&apos;t show this image
        </p>
      ) : url ? (
        <img
          src={url}
          alt={alt ?? titleOf(source) ?? "Image"}
          onError={() => setFailed(true)}
          className="h-auto max-h-120 max-w-full object-contain"
        />
      ) : null}
    </div>
  );
}

/**
 * Saves the SVG's text as a file named from its `<title>` — the thread block's Download.
 *
 * @example
 * <Button onClick={() => downloadSvg(source)}>Download</Button>
 */
function downloadSvg(source: string) {
  const url = URL.createObjectURL(
    new Blob([source], { type: "image/svg+xml" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = `${
    (titleOf(source) ?? "image")
      .replace(/[^\w\- ]+/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .toLowerCase() || "image"
  }.svg`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * `svgBlockView` — the ready `blockViews` entry for ```svg fences: labelled "Image", drawn by
 * `SvgImage`, with Download in the block's ⋯ menu after Copy source. A thread adds its own Add to
 * page: `{ ...svgBlockView, actions: [...svgBlockView.actions, addToPage] }`.
 *
 * @example
 * <MarkdownView blockViews={{ mermaid: mermaidBlockView, svg: svgBlockView }}>{markdown}</MarkdownView>
 */
const svgBlockView = {
  label: "Image",
  render: (source: string) => <SvgImage source={source} />,
  actions: [
    {
      label: "Download",
      icon: Download,
      onSelect: ({ source }: { source: string }) => {
        downloadSvg(source);
        return undefined;
      },
    },
  ],
} satisfies BlockView;

/** Props accepted by `ThreadFenceBlock`. */
export interface ThreadFenceBlockProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  "title"
> {
  /** The fence's view: `mermaidBlockView`, `svgBlockView`. */
  view: BlockView;
  /** The fence's body. */
  source: string;
  /** The block's title. @default the view's label */
  title?: React.ReactNode;
  /** The outlined kind badge ("Diagram", "Image"). @default the view's label */
  kindLabel?: string;
  /** The agent that made it, named in the header. @default undefined */
  madeBy?: Agent | null;
  /** The host's actions, in the block's footer: Add to page and Copy for a diagram, Download and Add to page for an image. @default undefined */
  actions?: React.ReactNode;
}

/**
 * A diagram or image fence as a block in a thread: the view's preview inside `ThreadBlock`, with the
 * host's actions in its footer — the same frame as the thread's drafts, reviews and files. Outside a
 * thread (a page, a document) the fence keeps the block view's own frame through `blockViews`.
 *
 * @example
 * <ThreadFenceBlock view={mermaidBlockView} source={fence} kindLabel="Diagram" madeBy={agent}
 *   actions={<><Button onClick={addToPage}>Add to page</Button><Button variant="outline" onClick={copy}>Copy</Button></>} />
 */
function ThreadFenceBlock({
  view,
  source,
  title,
  kindLabel,
  madeBy,
  actions,
  className,
  ...props
}: ThreadFenceBlockProps) {
  const bodyRef = React.useRef<HTMLDivElement>(null);
  const [theme, setTheme] = React.useState<"light" | "dark">("light");
  React.useEffect(() => {
    const read = () =>
      setTheme(bodyRef.current?.closest(".dark") ? "dark" : "light");
    read();
    const observer = new MutationObserver(read);
    for (const node of [document.documentElement, document.body])
      observer.observe(node, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  return (
    <ThreadBlock
      data-slot="thread-fence-block"
      title={title ?? view.label}
      kindLabel={kindLabel ?? view.label}
      madeBy={madeBy}
      actions={actions}
      className={className}
      {...props}
    >
      <div
        ref={bodyRef}
        className="relative flex min-w-0 justify-center-safe overflow-x-auto"
      >
        {view.render(source, { mode: "preview", theme })}
      </div>
    </ThreadBlock>
  );
}

export { SvgImage, svgBlockView, ThreadFenceBlock, downloadSvg };
