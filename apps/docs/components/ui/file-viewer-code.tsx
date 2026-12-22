// @vegastack file-viewer@0.188.0 sha256-dPrZ++tWcaBwEaadHjgqOMkBhJpf5Hd8peIif0QhtV0=

"use client";

import * as React from "react";
import type { createLowlight } from "lowlight";
import { cn } from "@vegastack/design";
import { SearchIcon, WrapTextIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { normalizeCodeLanguage } from "@/components/ui/code-block";
import { CopyButton } from "@/components/ui/copy-button";
import {
  addMatches,
  FileFindBar,
  StageToolbar,
  useFileFind,
  useFindPaint,
  type FileMatch,
} from "@/components/ui/file-viewer-find";
import { useMediaQuery } from "@/components/ui/use-media-query";
import { fileKindOf } from "@/lib/file-kind";

/* ---
The text half of `FileViewer`, loaded when a text or code file is shown. Code gets line numbers
(drawn, so a copy never carries them), the design tokens' syntax colours and a Wrap switch; plain
words (.txt) read as wrapped text with neither. Both have Find and Copy. Nothing is ever run: an
HTML file is its source.

A file up to 200 KB is coloured; a longer one keeps its line numbers and loses the colours, so
opening it never holds the page. Lines sit in blocks the browser skips until they are near.
--- */

type Lowlight = ReturnType<typeof createLowlight>;
type HighlightNode = ReturnType<Lowlight["highlight"]>["children"][number];

const COLOUR_UP_TO = 200 * 1024;
/** Lines per block the browser may skip while it is out of view. */
const BLOCK = 200;
/** A file with a line longer than this opens wrapped. */
const LONG_LINE = 2_000;

/** File endings and names the code block's fence aliases don't cover, to the grammar they mean. */
const GRAMMARS: Record<string, string> = {
  env: "bash",
  conf: "ini",
  cfg: "ini",
  properties: "ini",
  patch: "diff",
  plist: "xml",
  xsd: "xml",
  xsl: "xml",
  vue: "xml",
  geojson: "json",
  webmanifest: "json",
  ipynb: "json",
  jsonl: "json",
  ndjson: "json",
  gql: "graphql",
};

function grammarOf(contentType: string | null, name: string): string {
  const ending = name.slice(name.lastIndexOf(".") + 1).toLowerCase();
  if (Object.hasOwn(GRAMMARS, ending)) return GRAMMARS[ending]!;
  return fileKindOf(contentType, name) === "json"
    ? "json"
    : normalizeCodeLanguage(ending);
}

/**
 * JSON written on one line, broken into lines and indented by two spaces. Every string, number and literal is copied
 * exactly as it stands (a parse would round long numbers and drop repeated keys); null when the
 * text isn't plain JSON, so it shows as it is.
 *
 * @example
 * formatJson('{"id":12345678901234567890,"tags":[]}');
 * // '{\n  "id": 12345678901234567890,\n  "tags": []\n}'
 */
export function formatJson(text: string): string | null {
  const TOKEN = /\s+|"(?:[^"\\]|\\.)*"?|[{}[\],:]|[^\s"{}[\],:]+/gs;
  const out: string[] = [];
  let depth = 0;
  let length = 0;
  let last = "";
  const put = (part: string) => {
    out.push(part);
    length += part.length;
  };
  const line = () => put(`\n${"  ".repeat(depth)}`);
  for (const [token] of text.matchAll(TOKEN)) {
    if (/^\s/.test(token)) continue;
    const closes = token === "}" || token === "]";
    const value = !closes && !/^[{[,:]$/.test(token);
    if (value && !token.startsWith('"') && !/^[-+\w.]+$/.test(token))
      return null;
    // Two values side by side are JSON lines at the top, and not JSON anywhere else.
    const afterValue = last !== "" && !/^[{[,:]$/.test(last);
    if (afterValue && (value || token === "{" || token === "[")) {
      if (depth > 0) return null;
      line();
    }
    if (closes) {
      depth--;
      if (depth < 0) return null;
      if (last !== "{" && last !== "[") line();
    } else if (last === "{" || last === "[" || (last === "," && depth > 0))
      line();
    put(token === ":" ? ": " : token);
    if (token === "{" || token === "[") depth++;
    last = token;
    // Indentation can outgrow the file many times over.
    if (depth > 200 || length > 8 * 1024 * 1024) return null;
  }
  return out.join("");
}

/** Highlighted nodes split at line breaks, each line keeping the marks it sits in. */
function linesOf(nodes: readonly HighlightNode[]): React.ReactNode[][] {
  const lines: React.ReactNode[][] = [[]];
  for (const node of nodes) {
    if (node.type === "text")
      node.value.split("\n").forEach((part, index) => {
        if (index) lines.push([]);
        if (part) lines.at(-1)!.push(part);
      });
    else if (node.type === "element") {
      const className = node.properties.className;
      linesOf(node.children as HighlightNode[]).forEach((parts, index) => {
        if (index) lines.push([]);
        const line = lines.at(-1)!;
        if (parts.length)
          line.push(
            <span
              key={line.length}
              className={
                Array.isArray(className) ? className.join(" ") : undefined
              }
            >
              {parts}
            </span>,
          );
      });
    }
  }
  return lines;
}

/** `text`'s lines in colour once the grammars load; null until then, or when it has no grammar. */
function useColouredLines(text: string, grammar: string) {
  const [coloured, setColoured] = React.useState<{
    text: string;
    lines: React.ReactNode[][];
  } | null>(null);
  React.useEffect(() => {
    if (!grammar || !text || text.length > COLOUR_UP_TO) return;
    let cancelled = false;
    void import("@/lib/code-highlight")
      .then(({ codeLowlight }) => {
        if (cancelled || !codeLowlight.registered(grammar)) return;
        const { children } = codeLowlight.highlight(grammar, text);
        setColoured({ text, lines: linesOf(children) });
      })
      // Without its colours the file still reads.
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [text, grammar]);
  return coloured?.text === text ? coloured.lines : null;
}

/** Props for the lazily loaded text stage. Internal to `FileViewer`. */
export interface FileViewerCodeProps {
  /** The file's words: all of them, or as much as was read. */
  text: string;
  name: string;
  contentType: string | null;
  /** Only the start of the file was read. */
  truncated?: boolean;
  /** The viewer's find command slot: ⌘/Ctrl+F calls it. */
  findRef: React.RefObject<(() => void) | null>;
  /** The viewer's sheet around the text, with the stage's own bars over it. */
  renderSheet: (sheet: {
    scrollerRef: React.RefObject<HTMLDivElement | null>;
    overlay: React.ReactNode;
    children: React.ReactNode;
  }) => React.ReactNode;
}

/**
 * `FileViewerCode` — a text or code file: coloured, numbered lines for code, wrapped words for
 * plain text, with Find, Wrap and Copy. Rendered by `FileViewer`; not meant to be used on its own.
 *
 * @example
 * <FileViewerCode text={text} name="theme.css" contentType="text/css" findRef={findRef} renderSheet={(sheet) => <Sheet {...sheet} />} />
 */
export function FileViewerCode({
  text,
  name,
  contentType,
  truncated = false,
  findRef,
  renderSheet,
}: FileViewerCodeProps) {
  const kind = fileKindOf(contentType, name);
  const isCode =
    kind === "code" ||
    kind === "json" ||
    kind === "config" ||
    kind === "script";
  const formatted = React.useMemo(() => {
    if (kind !== "json") return null;
    const packed = text
      .split("\n")
      .some((line) => line.length > 200 && /[{[]/.test(line));
    return packed ? formatJson(text) : null;
  }, [kind, text]);
  const [original, setOriginal] = React.useState(false);
  const shown = formatted !== null && !original ? formatted : text;
  const lines = React.useMemo(() => {
    const all = shown.split("\n");
    // The break that ends the last line doesn't start another.
    if (all.length > 1 && all.at(-1) === "") all.pop();
    return all;
  }, [shown]);
  const coloured = useColouredLines(
    shown,
    isCode ? grammarOf(contentType, name) : "",
  );

  const phone = useMediaQuery("(max-width: 767px)");
  const long = React.useMemo(
    () => lines.some((line) => line.length > LONG_LINE),
    [lines],
  );
  const [wrapPicked, setWrapPicked] = React.useState<boolean | null>(null);
  const wrap = !isCode || (wrapPicked ?? (phone || long));

  const scrollerRef = React.useRef<HTMLDivElement | null>(null);
  const blocksRef = React.useRef<HTMLDivElement | null>(null);
  const search = React.useCallback(
    (query: string, report: (matches: FileMatch[], done: boolean) => void) => {
      const matches: FileMatch[] = [];
      lines.every((line, at) => addMatches(line, query, at, matches));
      report(matches, true);
    },
    [lines],
  );
  const find = useFileFind(search, () => {
    // The first line in view.
    const top = scrollerRef.current?.getBoundingClientRect().top ?? 0;
    const blocks = [...(blocksRef.current?.children ?? [])];
    const block = blocks.findIndex(
      (each) => each.getBoundingClientRect().bottom > top,
    );
    if (block < 0) return 0;
    const line = [...blocks[block]!.children].findIndex(
      (each) => each.getBoundingClientRect().bottom > top,
    );
    return block * BLOCK + Math.max(0, line);
  });
  const { show, open, matches, current } = find;
  React.useEffect(() => {
    findRef.current = show;
    return () => {
      findRef.current = null;
    };
  }, [findRef, show]);

  const paint = useFindPaint();
  React.useEffect(() => {
    const blocks = blocksRef.current;
    if (!open || !blocks) {
      paint([], []);
      return;
    }
    const at = (match: FileMatch) => rangeIn(lineIn(blocks, match.at), match);
    const now = matches[current] ? at(matches[current]) : null;
    paint(
      matches.flatMap((match) => at(match) ?? []),
      now ? [now] : [],
    );
    // `coloured` swaps the text nodes the ranges sit in.
  }, [open, matches, current, coloured, paint]);
  React.useEffect(() => {
    const blocks = blocksRef.current;
    const scroller = scrollerRef.current;
    const match = open ? matches[current] : undefined;
    if (!match || !blocks || !scroller) return;
    const line = lineIn(blocks, match.at);
    line?.scrollIntoView({ block: "center", inline: "nearest" });
    // Then along a long line, and down one that wraps past the view, to the words themselves.
    const box = rangeIn(line, match)?.getBoundingClientRect();
    const view = scroller.getBoundingClientRect();
    if (!box) return;
    if (box.left < view.left || box.right > view.right)
      scroller.scrollLeft += box.left - view.left - view.width / 3;
    if (box.top < view.top || box.bottom > view.bottom)
      scroller.scrollTop += box.top - view.top - view.height / 3;
  }, [open, matches, current]);

  const digits = String(lines.length).length;
  const blocks = React.useMemo(
    () =>
      Array.from({ length: Math.ceil(lines.length / BLOCK) }, (_, block) => {
        const start = block * BLOCK;
        const part = lines.slice(start, start + BLOCK);
        return (
          <div
            key={block}
            className="[content-visibility:auto]"
            style={{
              containIntrinsicSize: `auto calc(${part.length} * 1lh)`,
            }}
          >
            {part.map((line, index) => (
              <div
                key={index}
                data-line={start + index + 1}
                className={cn(
                  "min-h-lh",
                  isCode &&
                    "ps-[calc(var(--digits)*1ch+var(--spacing)*8)] before:absolute before:start-0 before:w-[calc(var(--digits)*1ch+var(--spacing)*4)] before:text-end before:text-muted-foreground before:tabular-nums before:select-none before:content-[attr(data-line)]",
                  isCode && "relative",
                )}
              >
                {coloured?.[start + index] ?? line}
                {/* An empty line still copies as one. */}
                {line === "" ? "\n" : null}
              </div>
            ))}
          </div>
        );
      }),
    [lines, coloured, isCode],
  );

  return renderSheet({
    scrollerRef,
    overlay: (
      <>
        <FileFindBar find={find} stage={scrollerRef} />
        <StageToolbar data-slot="file-viewer-code-toolbar">
          {formatted !== null ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setOriginal((on) => !on)}
              className="pointer-coarse:h-11"
            >
              {original ? "Show formatted" : "Show original"}
            </Button>
          ) : null}
          {isCode ? (
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Wrap lines"
              aria-pressed={wrap}
              onClick={() => setWrapPicked(!wrap)}
              className="pointer-coarse:size-11"
            >
              <WrapTextIcon />
            </Button>
          ) : null}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Find"
            aria-pressed={open}
            onClick={open ? find.close : show}
            className="pointer-coarse:size-11"
          >
            <SearchIcon />
          </Button>
          <CopyButton
            value={shown}
            copyLabel={truncated ? "Copy the part shown" : "Copy"}
            className="pointer-coarse:size-11"
          />
        </StageToolbar>
      </>
    ),
    children: (
      <div
        ref={blocksRef}
        dir="ltr"
        data-code={isCode ? "" : undefined}
        style={{ "--digits": digits } as React.CSSProperties}
        className={cn(
          "font-mono text-sm",
          isCode ? "hljs min-w-full pt-4 pe-4 pb-16" : "p-4 pb-16",
          wrap ? "whitespace-pre-wrap wrap-anywhere" : "w-max whitespace-pre",
        )}
      >
        {blocks}
      </div>
    ),
  });
}

function lineIn(blocks: HTMLElement, at: number): Element | undefined {
  return blocks.children[Math.floor(at / BLOCK)]?.children[at % BLOCK];
}

/** A match as a DOM range inside its line, across the colour marks it crosses. */
function rangeIn(
  line: Element | undefined,
  { start, end }: FileMatch,
): Range | null {
  if (!line) return null;
  const walker = document.createTreeWalker(line, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let offset = 0;
  let started = false;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const { length } = node as Text;
    if (!started && start < offset + length) {
      range.setStart(node, start - offset);
      started = true;
    }
    if (started && end <= offset + length) {
      range.setEnd(node, end - offset);
      return range;
    }
    offset += length;
  }
  return null;
}
