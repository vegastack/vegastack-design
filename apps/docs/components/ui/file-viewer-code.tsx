// @vegastack file-viewer@0.231.5 sha256-CnamXNyTXGOgv3nZq32+zbmZrEL5fESyXhQI9dFtTgY=

"use client";

import * as React from "react";
import type { createLowlight } from "lowlight";
import { cn } from "@vegastack/design";
import { WrapTextIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { normalizeCodeLanguage } from "@/components/ui/code-block";
import { CopyButton } from "@/components/ui/copy-button";
import {
  addMatches,
  FileViewerFindBar,
  useFileFind,
  useFindPaint,
  type FileMatch,
} from "@/components/ui/file-viewer-find";
import {
  FindAction,
  StageAction,
  StageActions,
} from "@/components/ui/file-viewer-stage";
import { useMediaQuery } from "@/components/ui/use-media-query";
import { fileKindOf } from "@/lib/file-kind";

/* ---
The text half of `FileViewer`, loaded when a text or code file is shown. Code gets line numbers
(drawn, so a copy never carries them), the design tokens' syntax colours and a Wrap switch; plain
words (.txt) read as wrapped text with neither. Both have Find and Copy. Nothing is ever run: an
HTML file is its source.

A file up to 200 KB is coloured; a longer one keeps its line numbers and loses the colours, so
opening it never holds the page. Lines sit in blocks the browser skips until they are near; past
5,000 lines only the blocks near the view are built at all (1 MB of short lines is half a million),
so there Copy takes the whole text and a selection what is on screen.
--- */

type Lowlight = ReturnType<typeof createLowlight>;
type HighlightNode = ReturnType<Lowlight["highlight"]>["children"][number];

const COLOUR_UP_TO = 200 * 1024;
/** Lines per block the browser may skip while it is out of view. */
const BLOCK = 200;
/** A file with more lines than this builds only the blocks near the view. */
const BUILD_ALL_UP_TO = 5_000;
/** How long a find keeps its match in view while the lines around it are laid out. */
const SETTLE_MS = 600;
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
 * JSON written on one line, broken into lines and indented by two spaces. Every string, number and
 * literal is copied exactly as it stands (a parse would round long numbers and drop repeated keys);
 * null when the text isn't JSON, or JSON lines, so it shows as it is. `cut` says the text is only the
 * start of the file, which can't be checked to its end.
 *
 * @example
 * formatJson('{"id":12345678901234567890,"tags":[]}');
 * // '{\n  "id": 12345678901234567890,\n  "tags": []\n}'
 */
export function formatJson(
  text: string,
  { cut = false }: { cut?: boolean } = {},
): string | null {
  if (!cut && !isJson(text)) {
    const rows = text.split("\n").filter((row) => row.trim());
    if (rows.length < 2 || !rows.every(isJson)) return null;
  }
  const TOKEN = /\s+|"[^"\\]*(?:\\.[^"\\]*)*"?|[{}[\],:]|[^\s"{}[\],:]+/gs;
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

function isJson(text: string): boolean {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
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
  /** The file's name: its extension picks the grammar. */
  name: string;
  /** The file's type, for a name with no known extension. */
  contentType: string | null;
  /**
   * Only the start of the file was read.
   * @default false
   */
  truncated?: boolean;
  /** The viewer's find command slot: ⌘/Ctrl+F calls it. */
  findRef: React.RefObject<(() => void) | null>;
  /**
   * Words Find opens with, on their first match from the top. Read when it mounts.
   * @default undefined
   */
  find?: string | null;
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
  find: seedWords,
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
    return packed ? formatJson(text, { cut: truncated }) : null;
  }, [kind, text, truncated]);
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
  const longest = React.useMemo(
    () => lines.reduce((most, line) => Math.max(most, line.length), 0),
    [lines],
  );
  const long = longest > LONG_LINE;
  const [wrapPicked, setWrapPicked] = React.useState<boolean | null>(null);
  const wrap = !isCode || (wrapPicked ?? (phone || long));

  const scrollerRef = React.useRef<HTMLDivElement | null>(null);
  const blocksRef = React.useRef<HTMLDivElement | null>(null);
  // The whole text at once, so a phrase or a word split over a line end is found; each match is
  // then placed on the line it starts on, with the line it ends on when that's another.
  const search = React.useCallback(
    (query: string, report: (matches: FileMatch[], done: boolean) => void) => {
      const found: FileMatch[] = [];
      addMatches(lines.join("\n"), query, 0, found);
      const starts: number[] = [];
      let offset = 0;
      for (const line of lines) {
        starts.push(offset);
        offset += line.length + 1;
      }
      const lineOf = (index: number) => {
        let low = 0;
        let high = starts.length - 1;
        while (low < high) {
          const middle = (low + high + 1) >> 1;
          if (starts[middle]! <= index) low = middle;
          else high = middle - 1;
        }
        return low;
      };
      report(
        found.map(({ start, end, loose }) => {
          const at = lineOf(start);
          const last = lineOf(Math.max(start, end - 1));
          return {
            at,
            start: start - starts[at]!,
            end: end - starts[last]!,
            ...(last !== at && { to: last }),
            ...(loose && { loose }),
          };
        }),
        true,
      );
    },
    [lines],
  );
  const find = useFileFind(
    search,
    () => {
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
    },
    { words: seedWords },
  );
  const { show, open, matches, current } = find;

  // The blocks to build, of a long file: those near the view, and the one the find is on.
  const buildAll = lines.length <= BUILD_ALL_UP_TO;
  // `stood` is how tall a block was when it left, so the text above the reader keeps its place.
  const [{ near, stood }, setBlocks] = React.useState<{
    near: ReadonlySet<number>;
    stood: ReadonlyMap<number, number>;
  }>(() => ({ near: new Set([0]), stood: new Map() }));
  React.useEffect(() => {
    const blocks = blocksRef.current;
    if (buildAll || !blocks) return;
    setBlocks((known) => ({ ...known, stood: new Map() }));
    const observer = new IntersectionObserver(
      (entries) =>
        setBlocks((known) => {
          const next = new Set(known.near);
          const left = new Map(known.stood);
          for (const {
            target,
            isIntersecting,
            boundingClientRect,
          } of entries) {
            const block = Number((target as HTMLElement).dataset.block);
            if (isIntersecting) next.add(block);
            else if (next.delete(block))
              left.set(block, boundingClientRect.height);
          }
          return { near: next, stood: left };
        }),
      { root: scrollerRef.current, rootMargin: "100% 0px" },
    );
    for (const block of blocks.children) observer.observe(block);
    return () => observer.disconnect();
  }, [buildAll, lines, wrap]);
  const matchBlock =
    open && matches[current] ? Math.floor(matches[current].at / BLOCK) : -1;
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
    const now = matches[current];
    paint(
      matches.flatMap((match) => rangesOf(blocks, match)),
      now ? rangesOf(blocks, now) : [],
    );
    // `coloured` and `near` swap the text nodes the ranges sit in.
  }, [open, matches, current, coloured, near, paint]);
  React.useEffect(() => {
    const blocks = blocksRef.current;
    const scroller = scrollerRef.current;
    const match = open ? matches[current] : undefined;
    if (!match || !blocks || !scroller) return;
    const boxOf = () => rangesOf(blocks, match)[0]?.getBoundingClientRect();
    const place = () => {
      // The scroller alone: `scrollIntoView` would also move a page this viewer sits in.
      const row = lineIn(blocks, match.at)?.getBoundingClientRect();
      if (row) {
        const { top, height } = scroller.getBoundingClientRect();
        scroller.scrollTop += row.top - top - (height - row.height) / 2;
      }
      // Then along a long line, and down one that wraps past the view, to the words themselves.
      const box = boxOf();
      const view = scroller.getBoundingClientRect();
      if (!box) return;
      if (box.left < view.left || box.right > view.right)
        scroller.scrollLeft += box.left - view.left - view.width / 3;
      if (box.top < view.top || box.bottom > view.bottom)
        scroller.scrollTop += box.top - view.top - view.height / 3;
    };
    place();
    // Lines near the new place are laid out only now, and wrapped ones are taller than was guessed:
    // for a moment, bring the match back if they push it out of view. The reader's own scroll wins.
    const until = performance.now() + SETTLE_MS;
    let frame = 0;
    const settle = () => {
      const box = boxOf();
      const view = scroller.getBoundingClientRect();
      if (box && (box.bottom < view.top || box.top > view.bottom)) place();
      frame = performance.now() < until ? requestAnimationFrame(settle) : 0;
    };
    frame = requestAnimationFrame(settle);
    const stop = () => cancelAnimationFrame(frame);
    const own = ["wheel", "touchmove", "pointerdown"] as const;
    for (const type of own)
      scroller.addEventListener(type, stop, { passive: true });
    return () => {
      stop();
      for (const type of own) scroller.removeEventListener(type, stop);
    };
  }, [open, matches, current]);

  const digits = String(lines.length).length;
  const blocks = React.useMemo(
    () =>
      Array.from({ length: Math.ceil(lines.length / BLOCK) }, (_, block) => {
        const start = block * BLOCK;
        const built = buildAll || near.has(block) || block === matchBlock;
        const part = built ? lines.slice(start, start + BLOCK) : [];
        const tall = `calc(${Math.min(BLOCK, lines.length - start)} * 1lh)`;
        return (
          <div
            key={block}
            data-block={block}
            className={buildAll ? "[content-visibility:auto]" : undefined}
            style={
              buildAll
                ? { containIntrinsicSize: `auto ${tall}` }
                : built
                  ? undefined
                  : { height: stood.get(block) ?? tall }
            }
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
    [lines, coloured, isCode, buildAll, near, stood, matchBlock],
  );

  return renderSheet({
    scrollerRef,
    overlay: (
      <>
        <FileViewerFindBar find={find} stage={scrollerRef} />
        <StageActions>
          {formatted !== null ? (
            <Button
              variant="ghost"
              onClick={() => setOriginal((on) => !on)}
              className="text-foreground pointer-coarse:h-11"
            >
              {original ? "Show formatted" : "Show original"}
            </Button>
          ) : null}
          {isCode ? (
            <StageAction
              label="Wrap lines"
              pressed={wrap}
              onClick={() => setWrapPicked(!wrap)}
            >
              <WrapTextIcon />
            </StageAction>
          ) : null}
          <CopyButton
            size="icon"
            value={shown}
            copyLabel={truncated ? "Copy the part shown" : "Copy"}
            className="text-foreground pointer-coarse:size-11 [&_svg:not([class*='size-'])]:size-5"
          />
          <FindAction find={find} />
        </StageActions>
      </>
    ),
    children: (
      <div
        ref={blocksRef}
        dir="ltr"
        data-code={isCode ? "" : undefined}
        style={
          {
            "--digits": digits,
            // The longest line may not be built: the sheet keeps its width as others come and go.
            minWidth:
              buildAll || wrap
                ? undefined
                : `calc(${longest + digits}ch + 3rem)`,
          } as React.CSSProperties
        }
        className={cn(
          "font-mono text-sm",
          isCode ? "hljs min-w-full py-4 pe-4" : "p-4",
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

/** A match as DOM ranges, one a line it is on, each across the colour marks it crosses. */
function rangesOf(blocks: HTMLElement, match: FileMatch): Range[] {
  const last = match.to ?? match.at;
  const ranges: Range[] = [];
  for (let at = match.at; at <= last; at++) {
    const line = lineIn(blocks, at);
    const start = at === match.at ? match.start : 0;
    const end = at === last ? match.end : (line?.textContent?.length ?? 0);
    const range = end > start ? rangeIn(line, { start, end }) : null;
    if (range) ranges.push(range);
  }
  return ranges;
}

/** Characters of a line as a DOM range, across the colour marks they cross. */
function rangeIn(
  line: Element | undefined,
  { start, end }: { start: number; end: number },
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
