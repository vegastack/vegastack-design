// @vegastack text-edit-schema@0.205.8 sha256-ukycXOMPu0I64AB6QjFYJBQdyHUUg0rLZPvzhAVMqKA=

import {
  Extension,
  Mark,
  Node,
  decodeHtmlEntities,
  getSchema,
  markInputRule,
  mergeAttributes,
  textblockTypeInputRule,
  type AnyExtension,
  type Editor,
  type JSONContent,
  type MarkdownParseHelpers,
  type MarkdownRendererHelpers,
  type MarkdownToken,
  type NodeViewRenderer,
} from "@tiptap/core";
import type { Node as PMNode, Schema } from "@tiptap/pm/model";
import {
  NodeSelection,
  Plugin,
  PluginKey,
  TextSelection,
  type EditorState,
  type Transaction,
} from "@tiptap/pm/state";
import { TableMap, columnResizingPluginKey } from "@tiptap/pm/tables";
import type { EditorView } from "@tiptap/pm/view";
import StarterKit from "@tiptap/starter-kit";
import { Code } from "@tiptap/extension-code";
import { CodeBlock } from "@tiptap/extension-code-block";
import { CodeBlockLowlight } from "@tiptap/extension-code-block-lowlight";
import { HardBreak } from "@tiptap/extension-hard-break";
import { Image } from "@tiptap/extension-image";
import { Link } from "@tiptap/extension-link";
import {
  ListItem,
  OrderedList,
  TaskItem,
  TaskList,
} from "@tiptap/extension-list";
import { Paragraph } from "@tiptap/extension-paragraph";
import { Table, TableKit } from "@tiptap/extension-table";
import { UniqueID } from "@tiptap/extension-unique-id";
import {
  BOOKMARK_TITLE,
  bookmarkMarkdown,
  CALLOUT_BLOCK,
  DEFAULT_HIGHLIGHT_COLOR,
  MEDIA_BLOCK,
  highlightMarkdown,
  isHighlightColor,
  type HighlightColor,
  DEFAULT_LIVE_BLOCK_KINDS,
  LIVE_BLOCK_NAME,
  liveBlockNames,
  readLiveBlock,
  type LiveBlockKind,
  liveBlockMarkdown,
  codeFenceInfo,
  imageMarkdown,
  isTailOf,
  markdownDestination,
  markdownTitle,
  mediaMarkdown,
  gapMarkdown,
  mentionFromLink,
  mentionMarkdown,
  parseCodeFenceInfo,
  parseImageAlt,
  mapMentionLinks,
  mentionToken,
  parseGapLink,
  parseMentionLink,
} from "@/lib/text-edit-grammar";
import { embedProviderOf, type EmbedNodeProvider } from "@/lib/embed-providers";

/**
 * text-edit-schema — `TextEdit`'s document schema as plain Tiptap extensions: every node, mark and
 * attribute the editor stores, each with its VegaStack Markdown parse and render rules. No React,
 * no DOM, no `"use client"`: the editor composes it with its node views and plugins, and a server
 * (a collaboration server, an import, an API that writes pages) builds the identical schema from
 * it. One list, so a document written anywhere opens everywhere with the same nodes and attributes.
 *
 * The Markdown rules here carry fixes the upstream Tiptap release does not have yet (each is pinned
 * by a fixture in the round-trip corpus; drop the override once upstream ships the fix):
 * - an indented fence (` ```` ` after 1–3 spaces) is a code block, not deleted text (tiptap#8460);
 * - ordered lists are CommonMark's (`Hi. there` is a sentence; a less-indented item stays) — marked's
 *   own list tokenizer, not Tiptap's (tiptap#8395, #8445, #8472);
 * - a hard break is `\` + newline (`<br>` in a heading or a table cell), never two trailing spaces;
 * - link destinations decode `&amp;` and are written as `<…>` when they hold a space (tiptap#8468);
 * - every block tokenizer's `start` looks at the current paragraph only, and the task-list tokenizer
 *   checks its first line before scanning — parsing is linear, not quadratic (tiptap#8458).
 */

/** Nodes whose client rendering the editor supplies; the schema itself never changes. */
export type TextEditNodeView =
  | "taskItem"
  | "codeBlock"
  | "image"
  | "mention"
  | "gap"
  | "callout"
  | "toggle"
  | "video"
  | "audio"
  | "embed"
  | "bookmark"
  | "taskQuery";

/** What `textEditExtensions` takes. Every option is client-only: none changes the schema. */
export interface TextEditSchemaOptions {
  /** Node views by node, injected so this module stays server-safe. */
  nodeViews?: Partial<Record<TextEditNodeView, () => NodeViewRenderer>>;
  /** Behaviour-only extensions appended after the schema (placeholder, menus, decorations). */
  plugins?: AnyExtension[];
  /** The href prefix that marks a link as a file chip (`data-slot="file-chip"` when rendered). */
  fileLinkPrefix?: () => string;
  /** A lowlight instance: code blocks highlight with it. Omit on a server. */
  lowlight?: object;
  /**
   * A collaborative editor. Tiptap's own undo history is off (the collaboration undo replaces it),
   * and new blocks get ids as they appear — in this viewer's own transactions only (`isRemote`
   * tells a collaborator's change apart), so two viewers never race on one block.
   */
  collaboration?: { isRemote: (transaction: Transaction) => boolean };
  /**
   * A version diff's schema: `TextEditDiff`'s `ychange` mark and attribute, and code blocks that
   * take the change mark (their text takes no other). Never for a live document.
   */
  diff?: boolean;
  /**
   * The live block kinds Markdown reads (`:::<name>{…}` … `:::`), each stored as a `taskQuery`
   * node with that `kind`. A block of any other name stays text and a list. Read once, when the
   * extensions are built; a node view finds a kind's `label` and `rowKind` in the node's options.
   * @default DEFAULT_LIVE_BLOCK_KINDS — the live task list (`tasks`) alone
   */
  liveBlockKinds?: readonly LiveBlockKind[];
  /**
   * The host app's hosts (`AppEmbed`'s `hosts`), read at each parse: a lone link to
   * `https://<host>/recordings/<uuid>` on one of them is an `embed` block with provider `app`
   * (Markdown, HTML and paste). Without it such a link stays a link; an `app` embed already in a
   * document is kept either way, and written to Markdown as its URL alone on its line.
   */
  appEmbedHosts?: () => readonly string[];
}

/**
 * The blocks that carry a stable `blockId` (`data-blockId` in HTML, read back as `data-blockid`):
 * heading links, per-viewer toggle state, anchors and section keys all point at it. Markdown never carries one — except a
 * live block's (`taskQuery`), whose `:::<kind>{id="…"}` is its `blockId`: its snapshots and
 * the host's records of it are keyed by that id.
 */
export const BLOCK_ID_TYPES = [
  "heading",
  "paragraph",
  "listItem",
  "taskItem",
  "toggle",
  "callout",
  "table",
  "codeBlock",
  "embed",
  "bookmark",
  "taskQuery",
] as const;

const BASE32 = "abcdefghijklmnopqrstuvwxyz234567";

/**
 * A new block id: 8 random base32 characters (40 bits — unique within any one document). Ids live
 * in the document only; a heading's `#slug` link still comes from its text.
 */
export function blockId(): string {
  const bytes = new Uint8Array(8);
  const crypto = globalThis.crypto;
  if (typeof crypto?.getRandomValues === "function")
    crypto.getRandomValues(bytes);
  else
    for (let i = 0; i < bytes.length; i++)
      bytes[i] = Math.floor(Math.random() * 256);
  let id = "";
  for (const byte of bytes) id += BASE32[byte & 31];
  return id;
}

/* --- Markdown helpers ----------------------------------------------------------------------------*/

/**
 * A block tokenizer's `start`: where in a paragraph's `src` a line opening with `marker` begins.
 * marked asks every block extension where it could interrupt a paragraph, passing the rest of the
 * document from the paragraph's second character — so only a match right after a newline is a line
 * start (a match at 0 is mid-line), and nothing past the paragraph's first blank line can matter:
 * scanning further, once per paragraph, is what made parsing quadratic.
 */
function lineStart(marker: RegExp) {
  const key = `${marker.source}/${marker.flags}`;
  const find = new RegExp(
    `\n(?=${marker.source})`,
    `${marker.flags.replace("g", "")}g`,
  );
  return (src: string) => {
    const { index, offset } = lineIndex(src);
    let starts = index.markers.get(key);
    if (!starts) {
      starts = positions(index.source, find).map((at) => at + 1);
      index.markers.set(key, starts);
    }
    const next = starts[firstAtOrAfter(starts, offset)];
    if (next === undefined) return -1;
    const blank = index.blanks[firstAtOrAfter(index.blanks, offset)];
    return blank === undefined || next <= blank ? next - offset : -1;
  };
}

/** A blank line — empty, or only spaces and tabs (CommonMark): the `\n` that opens one. */
const BLANK_LINE = /\n[ \t]*\n/;
const BLANK_LINE_STARTS = /\n(?=[ \t]*\n)/g;

/**
 * Where the blank lines and each marker's lines are in a document, found once: marked asks every
 * block extension, once per paragraph, where it could interrupt that paragraph — handing it the
 * whole rest of the document. Answering from one pass over the document (a binary search per
 * question) keeps parsing linear however the paragraphs are separated.
 */
interface LineIndex {
  source: string;
  blanks: number[];
  markers: Map<string, number[]>;
}

const LINE_INDEXES: LineIndex[] = [];

function lineIndex(src: string): { index: LineIndex; offset: number } {
  const index = cached(LINE_INDEXES, src, () => ({
    source: src,
    blanks: positions(src, BLANK_LINE_STARTS),
    markers: new Map(),
  }));
  return { index, offset: index.source.length - src.length };
}

/**
 * Forget the per-document indexes: called as each parse starts (`text-edit-markdown`), so a cache
 * only ever serves the parse that built it.
 */
export function resetParseCaches(): void {
  LINE_INDEXES.length = 0;
  TOGGLE_CACHE.length = 0;
}

/** Sources shorter than this are indexed per call (cheap), and never evict a document's index. */
const CACHE_FROM = 4096;

/**
 * The cached per-document entry `src` is a tail of, else a new one — kept most recently used
 * first, so the document being lexed stays while its nested parts (list items, callout bodies)
 * come and go. A short source is answered from a fresh entry and not cached.
 */
function cached<T extends { source: string }>(
  cache: T[],
  src: string,
  create: () => T,
): T {
  const at = cache.findIndex((each) => isTailOf(each.source, src));
  if (at !== -1) {
    const entry = cache[at]!;
    if (at > 0) {
      cache.splice(at, 1);
      cache.unshift(entry);
    }
    return entry;
  }
  const entry = create();
  if (src.length >= CACHE_FROM) {
    cache.unshift(entry);
    cache.length = Math.min(cache.length, 8);
  }
  return entry;
}

/** Every index `pattern` (global) matches at in `text`. */
function positions(text: string, pattern: RegExp): number[] {
  const found: number[] = [];
  const each = new RegExp(pattern.source, pattern.flags);
  for (let match = each.exec(text); match; match = each.exec(text)) {
    found.push(match.index);
    if (match[0] === "") each.lastIndex++;
  }
  return found;
}

/** The first index of sorted `values` holding a value at or after `value` (its length if none). */
function firstAtOrAfter(values: readonly number[], value: number): number {
  let low = 0;
  let high = values.length;
  while (low < high) {
    const mid = (low + high) >> 1;
    if (values[mid]! < value) low = mid + 1;
    else high = mid;
  }
  return low;
}

/** `src` up to its first blank line: all a paragraph (or a table) can span. */
function firstParagraph(src: string): string {
  const blank = BLANK_LINE.exec(src);
  return blank ? src.slice(0, blank.index + 1) : src;
}

/** `src`'s first two lines: all a table's `start` reads (its header and delimiter rows). */
function firstTwoLines(src: string): string {
  const first = src.indexOf("\n");
  if (first === -1) return src;
  const second = src.indexOf("\n", first + 1);
  return second === -1 ? src : src.slice(0, second + 1);
}

/** The longest run of `char` in `text` — counted, never spread into `Math.max` (huge code blocks). */
function longestRun(text: string, char: string): number {
  let longest = 0;
  let run = 0;
  for (let i = 0; i < text.length; i++) {
    run = text[i] === char ? run + 1 : 0;
    if (run > longest) longest = run;
  }
  return longest;
}

/**
 * How deep the serializer is inside a place a line cannot end — a table cell, a toggle's summary —
 * where a hard break is written `<br>`.
 */
let singleLineDepth = 0;

/** Whether the write running now is for a plain text box (`writePlain`). */
let plain = false;

/**
 * Run `write` for a plain text box (a mail, a chat, a terminal): the structure keeps its signs, and
 * nothing is escaped, since nobody there reads the escapes. A line break is a line break, a highlight
 * its words, a mention `@Name`, an embed its address. Such text is not VegaStack Markdown to store.
 */
export function writePlain<T>(write: () => T): T {
  const outer = plain;
  plain = true;
  try {
    return write();
  } finally {
    plain = outer;
  }
}

/** Whether a `writePlain` runs: its text is written as it is. */
export const writesPlain = () => plain;

/** Whether a link's words are its address (`example.com`): a plain text box needs them once. */
export function isOwnAddress(words: string, href: string): boolean {
  const bare = (address: string) =>
    address.replace(/^(?:https?:\/\/|mailto:|tel:)/i, "").replace(/\/$/, "");
  return bare(words) === bare(href);
}

/** Plain inline text of a JSON node: what a cell keeps of a block a cell line cannot hold. */
function inlineOf(node: JSONContent, h: MarkdownRendererHelpers): string {
  return node.content ? h.renderChildren(node.content) : "";
}

/** The `<br>`-separated lines a block becomes inside a table cell (a GFM cell holds one line). */
function cellLines(
  node: JSONContent,
  h: MarkdownRendererHelpers,
  prefix = "",
): string[] {
  const children = (node.content ?? []) as JSONContent[];
  switch (node.type) {
    case "paragraph":
    case "heading":
    case "toggleSummary": {
      const text = inlineOf(node, h).trim();
      return text ? [`${prefix}${text}`] : [];
    }
    case "bulletList":
    case "orderedList":
    case "taskList": {
      const start = Number(node.attrs?.start ?? 1) || 1;
      return children.flatMap((item, index) => {
        const marker =
          node.type === "orderedList"
            ? `${start + index}. `
            : node.type === "taskList"
              ? item.attrs?.checked
                ? "☑ "
                : "☐ "
              : "• ";
        return ((item.content ?? []) as JSONContent[]).flatMap(
          (block, blockIndex) =>
            cellLines(
              block,
              h,
              blockIndex === 0 ? `${prefix}${marker}` : `${prefix}  `,
            ),
        );
      });
    }
    case "codeBlock": {
      const text = children.map((child) => child.text ?? "").join("");
      return text
        .split("\n")
        .filter((line) => line.trim() !== "")
        .map((line) => {
          const fence = "`".repeat(longestRun(line, "`") + 1);
          const pad = line.startsWith("`") || line.endsWith("`") ? " " : "";
          return `${prefix}${fence}${pad}${line}${pad}${fence}`;
        });
    }
    case "image":
      return [
        `${prefix}${imageMarkdown({
          src: String(node.attrs?.src ?? ""),
          alt: node.attrs?.alt,
          title: node.attrs?.title,
          width: node.attrs?.width,
          height: node.attrs?.height,
        })}`,
      ];
    case "video":
    case "audio":
      return [`${prefix}${String(node.attrs?.src ?? "")}`];
    case "embed":
      return [`${prefix}${String(node.attrs?.url ?? "")}`];
    case "bookmark":
      return [`${prefix}${bookmarkMarkdown(String(node.attrs?.url ?? ""))}`];
    default:
      return children.flatMap((child) => cellLines(child, h, prefix));
  }
}

/** The widest cell a table column pads to; a longer cell is written unpadded. */
const TABLE_PAD_LIMIT = 200;

/** How many columns or rows a cell covers (`colspan`, `rowspan`): 1 or more, whatever is stored. */
const span = (value: unknown) => Math.max(1, Math.floor(Number(value)) || 1);

/**
 * Each row's cells in the columns they stand in on the page. GFM has no merged cells: one is written
 * in its first place and leaves the others empty, so what stands beside or under it keeps its column.
 */
function inColumns<Cell extends { colspan: number; rowspan: number }>(
  rows: Cell[][],
): (Cell | undefined)[][] {
  // How many more rows each column is covered from above.
  const covered: number[] = [];
  return rows.map((row) => {
    const placed: (Cell | undefined)[] = [];
    const taken = covered.map((left) => left > 0);
    covered.forEach((left, index) => {
      covered[index] = Math.max(0, left - 1);
    });
    let column = 0;
    for (const cell of row) {
      while (taken[column]) column++;
      placed[column] = cell;
      for (let at = 0; at < cell.colspan; at++, column++) {
        placed[column] ??= undefined;
        covered[column] = Math.max(covered[column] ?? 0, cell.rowspan - 1);
      }
    }
    // A row covered from above to its end is as long as the cells that cover it.
    placed.length = Math.max(placed.length, taken.lastIndexOf(true) + 1);
    return placed;
  });
}

/** A table as GFM: columns padded (up to `TABLE_PAD_LIMIT`), the alignment row, every cell on one line. */
function renderTable(node: JSONContent, h: MarkdownRendererHelpers): string {
  const cells = ((node.content ?? []) as JSONContent[]).map((row) =>
    ((row.content ?? []) as JSONContent[]).map((cell) => {
      singleLineDepth++;
      try {
        const lines = ((cell.content ?? []) as JSONContent[]).flatMap((block) =>
          cellLines(block, h),
        );
        // A cell is one line: a line break left in its text becomes `<br>` (as the parser reads
        // it); every other space is content — a code span's, a mention label's — and stays.
        const text = lines
          .join("<br>")
          .replace(/[ \t]*\r?\n[ \t]*/g, "<br>")
          .replace(/^(?:\s*<br>)+|(?:<br>\s*)+$/g, "")
          .trim()
          // A `|` is the cell edge: escape every one not already escaped.
          .replace(/\\.|\|/g, (match) => (match === "|" ? "\\|" : match));
        return {
          text,
          header: cell.type === "tableHeader",
          align: (cell.attrs?.align as string | null | undefined) ?? null,
          colspan: span(cell.attrs?.colspan),
          rowspan: span(cell.attrs?.rowspan),
        };
      } finally {
        singleLineDepth--;
      }
    }),
  );
  const rows = inColumns(cells);
  const columns = rows.reduce((max, row) => Math.max(max, row.length), 0);
  if (columns === 0) return "";
  const aligns = Array.from(
    { length: columns },
    (_, index) => rows.find((row) => row[index]?.align)?.[index]?.align ?? null,
  );
  // Columns pad to their widest cell — but only cells up to `TABLE_PAD_LIMIT` count, and a longer
  // cell is written as is: one long cell never pads every row of its column, so a table's Markdown
  // grows with its content (not rows × longest cell), and an ordinary table reads as it always has.
  const widths = Array.from({ length: columns }, (_, index) =>
    rows.reduce((width, row) => {
      const length = row[index]?.text.length ?? 0;
      return length <= TABLE_PAD_LIMIT ? Math.max(width, length) : width;
    }, 3),
  );
  const pad = (text: string, width: number) =>
    text + " ".repeat(Math.max(0, width - text.length));
  const line = (cells: string[]) =>
    `| ${cells.map((text, index) => pad(text, widths[index]!)).join(" | ")} |`;
  const hasHeader = rows[0]!.some((cell) => cell?.header);
  const header = Array.from({ length: columns }, (_, index) =>
    hasHeader ? (rows[0]![index]?.text ?? "") : "",
  );
  const rule = widths.map((width, index) => {
    const dashes = "-".repeat(width);
    const align = aligns[index];
    if (align === "left") return `:${dashes}`;
    if (align === "right") return `${dashes}:`;
    if (align === "center") return `:${dashes}:`;
    return dashes;
  });
  const body = (hasHeader ? rows.slice(1) : rows).map((row) =>
    line(Array.from({ length: columns }, (_, index) => row[index]?.text ?? "")),
  );
  return [line(header), `| ${rule.join(" | ")} |`, ...body].join("\n");
}

/**
 * A cell's paragraphs without the `<br>`s at their edges (each breaks to nothing — left by an empty
 * line, never typed), and never an empty cell. Images a cell's inline Markdown holds are lifted
 * out by the parse's normalization (`text-edit-markdown`), like everywhere else.
 */
function trimCell(cell: JSONContent): JSONContent {
  const out = ((cell.content ?? []) as JSONContent[]).map((block) => {
    if (block.type !== "paragraph" || !block.content) return block;
    const trimmed = trimInline(block.content);
    return trimmed.length
      ? { ...block, content: trimmed }
      : { type: "paragraph" };
  });
  return { ...cell, content: out.length ? out : [{ type: "paragraph" }] };
}

/**
 * A run of inline nodes without the whitespace and line breaks at its edges — what is left of a
 * paragraph around a block lifted out of it, or of a table cell's line.
 */
export function trimInline(run: JSONContent[]): JSONContent[] {
  let start = 0;
  let end = run.length;
  while (start < end && run[start]!.type === "hardBreak") start++;
  while (end > start && run[end - 1]!.type === "hardBreak") end--;
  const nodes = run.slice(start, end).map((node) => ({ ...node }));
  // A code span's spaces are content: only plain text is trimmed.
  const plain = (node: JSONContent | undefined) =>
    node?.type === "text" && !node.marks?.some((mark) => mark.type === "code");
  const first = nodes[0];
  if (plain(first)) first!.text = first!.text?.trimStart();
  const last = nodes[nodes.length - 1];
  if (plain(last)) last!.text = last!.text?.trimEnd();
  return nodes.filter((node) => node.type !== "text" || node.text);
}

/** A line a live block could open (`:::<name>{`), whichever names the reader takes. */
const LIVE_BLOCK_START = new RegExp(`^:::${LIVE_BLOCK_NAME}\\{`);

/**
 * Text at the start of a line that Markdown would read as block syntax — a heading, a quote, a list
 * item, a rule, a setext underline, an HTML block, or leading spaces (indented code). Each line of
 * a paragraph's Markdown gets the one escape that keeps it text.
 */
function escapeLineStart(line: string): string {
  if (/^[ \t]/.test(line))
    return `${line[0] === "\t" ? "&#9;" : "&#32;"}${line.slice(1)}`;
  if (/^#{1,6}(?:[ \t]|$)/.test(line)) return `\\${line}`;
  // A live block's opening line (`:::tasks{…}`, or any name a host may read: `liveBlockKinds`).
  if (LIVE_BLOCK_START.test(line)) return `\\${line}`;
  if (
    /^(?:>|<[a-zA-Z/!?]|=+[ \t]*$|[-+](?:[ \t]|$)|(?:-[ \t]*){3,}$)/.test(line)
  )
    return `\\${line}`;
  return line.replace(/^(\d{1,9})([.)])(?=[ \t]|$)/, "$1\\$2");
}

/* --- Nodes and marks -----------------------------------------------------------------------------*/

const LINK_ATTRIBUTES = {
  rel: "noopener noreferrer",
  target: "_blank",
} as const;

/** A hard break: `\` + newline, or `<br>` where a line cannot end (a heading, a table cell). */
const HardBreakMd = HardBreak.extend({
  renderMarkdown: (_node, _h, ctx) =>
    singleLineDepth > 0 || ctx.parentType === "heading"
      ? "<br>"
      : plain
        ? "\n"
        : "\\\n",
});

/** The mention a link not written as one points at (`mentionFromLink`). */
const linkMention = (token: MarkdownToken) =>
  mentionFromLink(
    decodeHtmlEntities(String(token.href ?? "")),
    String(token.text ?? ""),
  );

/**
 * A link's label with each link inside it as its own words. marked nests them, and a target named
 * `[x](https://…)` would otherwise lead wherever its name says. One to a target the reader may not
 * open stays a link: read as such it is a mention, and as words it would be the target's name.
 */
const withoutLinks = (tokens: MarkdownToken[]): MarkdownToken[] =>
  tokens.flatMap((token) => {
    if (
      !token.tokens ||
      (token.type === "link" && linkMention(token)?.restricted)
    )
      return [token];
    const inner = withoutLinks(token.tokens);
    return token.type === "link" ? inner : [{ ...token, tokens: inner }];
  });

/**
 * A typed file name whose ending is also a country's or a new top-level domain: "lamps.md",
 * "main.py:42", "plans.zip". Endings that are far more often a site (.ai, .app, .pl, .io) aren't here.
 */
const FILE_NAME = /^[^\s/@:?#]+\.(?:md|mov|py|rs|sh|zip)(?::\d+)?$/i;

/** Links: `&amp;` in a destination is `&`, and a destination with a space is written `<…>`. */
const LinkMd = Link.extend({
  addOptions() {
    const options = this.parent!();
    return {
      ...options,
      // A bare file name stays words; with a scheme, "www." or a path it is a link as before.
      shouldAutoLink: (url) =>
        (!FILE_NAME.test(url) || /^www\./i.test(url)) &&
        options.shouldAutoLink(url),
    };
  },
  parseMarkdown: (token, helpers) => {
    const attrs = {
      href: decodeHtmlEntities(String(token.href ?? "")),
      title: token.title || null,
    };
    // A target the reader may not open, its label not written as a mention's is: the words of its
    // kind, as a mention would read (`mentionToken`).
    const mention = linkMention(token);
    if (mention?.restricted)
      return helpers.createNode("mention", {
        kind: mention.kind,
        id: mention.id,
        label: mention.label,
      });
    const content = helpers.parseInline(withoutLinks(token.tokens || []));
    // A link around a mention or a gap is a link inside a link — CommonMark makes the outer one text. Keep
    // it as its text, the destination included, rather than drop the URL. No longer inside a link,
    // the links in it are links again.
    if (content.some(({ type }) => type === "mention" || type === "gap")) {
      const title = attrs.title
        ? ` "${markdownTitle(String(attrs.title))}"`
        : "";
      return [
        helpers.createTextNode("["),
        ...helpers.parseInline(token.tokens || []),
        helpers.createTextNode(`](${markdownDestination(attrs.href)}${title})`),
      ];
    }
    if (!content.some((node) => node.type === "image"))
      return helpers.applyMark("link", content, attrs);
    // A linked image: the link is put on the image too (Tiptap's mark helper skips non-text
    // nodes), so lifting the image out as a block keeps the URL (`text-edit-markdown`).
    return content.map((node) => ({
      ...node,
      marks: [...(node.marks ?? []), { type: "link", attrs }],
    }));
  },
  renderMarkdown: (node, h) => {
    const href = markdownDestination(String(node.attrs?.href ?? ""));
    const title = node.attrs?.title
      ? ` "${markdownTitle(String(node.attrs.title))}"`
      : "";
    return `[${h.renderChildren(node)}](${href}${title})`;
  },
});

/**
 * Inline code that other marks may wrap: a linked, bold or struck-through code span
 * (`` [`code`](/x) ``, `` **`code`** ``) is everyday Markdown, and Tiptap's code mark excludes every
 * other mark — the parse threw, and an edit would have dropped the link. The marks keep their
 * Markdown order: code innermost.
 */
const CodeMd = Code.extend({ excludes: "" });

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    highlight: {
      /** Highlight the selection in `color` (default: `DEFAULT_HIGHLIGHT_COLOR`). */
      setHighlight: (attributes?: { color?: HighlightColor }) => ReturnType;
      /** Highlight the selection, or remove its highlight when it already has one. */
      toggleHighlight: (attributes?: { color?: HighlightColor }) => ReturnType;
      /** Remove the selection's highlight. */
      unsetHighlight: () => ReturnType;
    };
  }
}

/**
 * A text highlight: `==text==` in the default colour, `==text=={green}` in another
 * (`HIGHLIGHT_COLORS`), drawn as `<mark data-color>`. A colour the palette does not hold reads as
 * the default. Typing `==text==` highlights it; ⇧⌘H toggles it on the selection.
 */
const HighlightMd = Mark.create({
  name: "highlight",
  // The outermost mark (above link's 1000): `==**a** [b](/x)==`, never a highlight inside a code
  // span or around half of a bold run.
  priority: 1001,
  addAttributes() {
    return {
      color: {
        default: DEFAULT_HIGHLIGHT_COLOR,
        parseHTML: (element) => {
          const color = element.getAttribute("data-color");
          return isHighlightColor(color) ? color : DEFAULT_HIGHLIGHT_COLOR;
        },
        renderHTML: (attrs) => ({
          "data-color": isHighlightColor(attrs.color)
            ? attrs.color
            : DEFAULT_HIGHLIGHT_COLOR,
        }),
      },
    };
  },
  parseHTML() {
    return [{ tag: "mark" }];
  },
  renderHTML({ HTMLAttributes }) {
    return ["mark", HTMLAttributes, 0];
  },
  markdownTokenName: "highlight",
  // Read by `highlightTokenizer`, which `@/lib/text-edit-markdown` puts on its own marked.
  parseMarkdown: (token, helpers) =>
    helpers.applyMark("highlight", helpers.parseInline(token.tokens || []), {
      color: isHighlightColor(token.color)
        ? token.color
        : DEFAULT_HIGHLIGHT_COLOR,
    }),
  renderMarkdown: (node, h) =>
    plain
      ? h.renderChildren(node)
      : highlightMarkdown(
          h.renderChildren(node),
          isHighlightColor(node.attrs?.color)
            ? node.attrs.color
            : DEFAULT_HIGHLIGHT_COLOR,
        ),
  addCommands() {
    return {
      setHighlight:
        (attributes) =>
        ({ commands }) =>
          commands.setMark(this.name, attributes),
      toggleHighlight:
        (attributes) =>
        ({ commands }) =>
          commands.toggleMark(this.name, attributes),
      unsetHighlight:
        () =>
        ({ commands }) =>
          commands.unsetMark(this.name),
    };
  },
  addKeyboardShortcuts() {
    return { "Mod-Shift-h": () => this.editor.commands.toggleHighlight() };
  },
  addInputRules() {
    return [
      markInputRule({
        // `==text==` typed: the opening `==` after a space or the line's start.
        find: /(?:^|\s)(==(?!\s|=)((?:[^=\n]|=(?!=))*[^\s=\\])==)$/,
        type: this.type,
      }),
    ];
  },
});

/**
 * The node a GFM task checkbox parses to: never in a document — the parse's normalization makes
 * its list item a task item, or (in an ordered list, or anywhere else) writes it back as its text.
 */
export const TASK_MARKER = "textEditTaskMarker";

/**
 * A GFM task checkbox where the document has no task list (`1. [ ] one` — an ordered list): kept as
 * its text, `[ ] ` or `[x] `, instead of dropped with its state.
 */
const CheckboxText = Extension.create({
  name: "textEditCheckboxText",
  markdownTokenName: "checkbox",
  parseMarkdown: (token, helpers) =>
    helpers.createNode(TASK_MARKER, {
      checked: Boolean(token.checked ?? /x/i.test(String(token.raw ?? ""))),
    }),
});

/**
 * A block-level `text` token — marked's form of a paragraph inside a list item, a callout or a
 * toggle nested in one — read as a paragraph of inline Markdown (Tiptap's fallback kept its raw
 * source: `**hello**` stayed asterisks, and each save escaped them again).
 */
const BlockText = Extension.create({
  name: "textEditBlockText",
  // Ahead of Tiptap's text node, which reads the same token name as plain text.
  priority: 1001,
  markdownTokenName: "text",
  parseMarkdown: (token, helpers) =>
    token.tokens
      ? helpers.createNode(
          "paragraph",
          undefined,
          helpers.parseInline(token.tokens as MarkdownToken[]),
        )
      : [],
});

/**
 * A list item whose first line is empty but that goes on with a block (`- # Heading`, `- ```js`,
 * `- ![x](/x)` — the parse gives such an item the empty paragraph its schema needs) is written with
 * that block on the marker line, so it reads back as the same item.
 */
const ListItemMd = ListItem.extend({
  renderMarkdown: (node, h, ctx) => {
    const upstream = ListItem.config.renderMarkdown as (
      node: JSONContent,
      h: MarkdownRendererHelpers,
      ctx: unknown,
    ) => string;
    const [first, second] = (node.content ?? []) as JSONContent[];
    const output = upstream(node, h, ctx);
    const emptyLead =
      first?.type === "paragraph" &&
      !first.content?.length &&
      second !== undefined &&
      second.type !== "paragraph";
    if (!emptyLead) return output;
    // `- ` + newline + the block indented → `- ` + the block (its later lines stay indented).
    const lead = /^([^\n]*)\n([ \t]+)/.exec(output);
    return lead ? `${lead[1]}${output.slice(lead[0].length)}` : output;
  },
});

/** Ordered lists are CommonMark's: marked's own list tokenizer reads them, never Tiptap's. */
const OrderedListMd = OrderedList.extend({
  // A tight item's text is inline Markdown: read it as a paragraph, never as raw text (Tiptap's
  // ordered-list reader keeps a marked `text` token's raw source — `**bold**` stayed asterisks).
  parseMarkdown: (token, helpers) => {
    const upstream = OrderedList.config.parseMarkdown as (
      token: MarkdownToken,
      helpers: MarkdownParseHelpers,
    ) => JSONContent | JSONContent[];
    const items = (token.items ?? []) as MarkdownToken[];
    return upstream(
      {
        ...token,
        items: items.map((item) => ({
          ...item,
          tokens: ((item.tokens ?? []) as MarkdownToken[]).map((each) =>
            each.type === "text" && each.tokens
              ? { ...each, type: "paragraph" }
              : each,
          ),
        })),
      },
      helpers,
    );
  },
  markdownTokenizer: {
    name: "orderedList",
    level: "block",
    start: () => -1,
    tokenize: () => undefined,
  },
});

/**
 * Images are blocks — one image per block, on its own line in markdown (`![alt|w](src)`). GFM
 * puts an image inside a paragraph (mid-sentence or alone), so loading lifts each one out: the
 * paragraph splits around it, its text stays paragraphs, the image becomes a block between them.
 * Written out, a paragraph's lines are escaped where Markdown would read them as block syntax.
 */
const ParagraphMd = Paragraph.extend({
  parseMarkdown: (token, helpers) => {
    const tokens = (token.tokens ?? []) as MarkdownToken[];
    // No image: a plain paragraph (a lone `&nbsp;` is an empty paragraph).
    if (!tokens.some((each) => each.type === "image")) {
      const content = helpers.parseInline(tokens);
      const only = content.length === 1 ? content[0] : null;
      if (
        only?.type === "text" &&
        !only.marks?.length &&
        (only.text === "\u00A0" || only.text === "&nbsp;")
      )
        return helpers.createNode("paragraph", undefined, []);
      return helpers.createNode("paragraph", undefined, content);
    }
    const out: JSONContent[] = [];
    let run: MarkdownToken[] = [];
    // The space next to a lifted image belonged to the sentence it sat in, not to the paragraph.
    const trim = (each: MarkdownToken, end: boolean): MarkdownToken =>
      each.type === "text"
        ? {
            ...each,
            raw: end ? each.raw?.trimEnd() : each.raw?.trimStart(),
            text: end ? each.text?.trimEnd() : each.text?.trimStart(),
          }
        : each;
    const flush = () => {
      if (run.length) {
        run[0] = trim(run[0]!, false);
        run[run.length - 1] = trim(run[run.length - 1]!, true);
        // The space between a link (or any other span) and the image beside it trims to nothing:
        // no empty text node (`[docs](/d) ![shot](/s.png)` threw).
        run = run.filter((each) => each.type !== "text" || each.text);
      }
      // A run of only whitespace or line breaks between images leaves no paragraph behind.
      const text = run.map((each) => each.raw ?? "").join("");
      if (text.trim())
        out.push(
          helpers.createNode("paragraph", undefined, helpers.parseInline(run)),
        );
      run = [];
    };
    for (const each of tokens) {
      if (each.type !== "image") {
        run.push(each);
        continue;
      }
      flush();
      out.push(...helpers.parseInline([each]));
    }
    flush();
    return out;
  },
  renderMarkdown: (node, h, ctx) => {
    const content = (node.content ?? []) as JSONContent[];
    // An empty paragraph has no Markdown (the serializer drops those it can).
    if (content.length === 0) return "";
    // A hard break that ends the paragraph has no line to break to.
    const text = h.renderChildren(content).replace(/(?:\\\n)+$/, "");
    if (singleLineDepth > 0 || plain) return text;
    return text.split("\n").map(escapeLineStart).join("\n");
  },
});

/**
 * Code blocks: ```` ```lang ```` (or `~~~lang`) fences, the language and the wrap flag in the info
 * string (` ```ts wrap `), the fence one longer than any backtick run inside the code. A fence
 * indented by up to three spaces is a code block too.
 */
const codeBlockMarkdown = {
  addAttributes(this: { parent?: () => Record<string, unknown> }) {
    return {
      ...this.parent?.(),
      // Long lines wrap instead of scrolling: saved as ```` ```ts wrap ```` (default: no wrap).
      wrap: {
        default: false,
        parseHTML: (element: HTMLElement) => element.hasAttribute("data-wrap"),
        renderHTML: (attrs: Record<string, unknown>) =>
          attrs.wrap ? { "data-wrap": "" } : {},
      },
    };
  },
  parseMarkdown: (token: MarkdownToken, helpers: MarkdownParseHelpers) => {
    const raw = (token.raw ?? "").trimStart();
    if (
      !raw.startsWith("```") &&
      !raw.startsWith("~~~") &&
      token.codeBlockStyle !== "indented"
    )
      return [];
    const { language, wrap } = parseCodeFenceInfo(token.lang as string);
    return helpers.createNode(
      "codeBlock",
      { language: language ?? null, wrap },
      token.text ? [helpers.createTextNode(token.text as string)] : [],
    );
  },
  renderMarkdown: (node: JSONContent, helpers: MarkdownRendererHelpers) => {
    const info = codeFenceInfo(
      node.attrs?.language as string | null,
      Boolean(node.attrs?.wrap),
    );
    const body = node.content ? helpers.renderChildren(node.content) : "";
    // A fence longer than any backtick run inside the code, so the block cannot close early.
    const fence = "`".repeat(Math.max(2, longestRun(body, "`")) + 1);
    return `${fence}${info}\n${body}\n${fence}`;
  },
};

function codeBlockNode(
  lowlight: object | undefined,
  view: (() => NodeViewRenderer) | undefined,
  diff = false,
) {
  const config = {
    ...codeBlockMarkdown,
    // In a version diff a code block's changed lines carry the change mark.
    ...(diff ? { marks: "ychange" } : {}),
    addInputRules(this: {
      type: Parameters<typeof textblockTypeInputRule>[0]["type"];
    }) {
      return [/^```([\w+#.-]+)?[\s\n]$/, /^~~~([\w+#.-]+)?[\s\n]$/].map(
        (find) =>
          textblockTypeInputRule({
            find,
            type: this.type,
            getAttributes: (match) => ({ language: match[1] ?? null }),
          }),
      );
    },
    ...(view ? { addNodeView: view } : {}),
  };
  const options = { enableTabIndentation: true, tabSize: 2 };
  // Highlighting is a plugin, not schema: a server builds the same node without it.
  return lowlight
    ? CodeBlockLowlight.extend(config as never).configure({
        ...options,
        lowlight,
      } as never)
    : CodeBlock.extend(config as never).configure(options);
}

/**
 * Task lists are read by marked's own CommonMark list tokenizer (lazy continuation lines, nesting,
 * hard breaks — all as any list), never Tiptap's: its checkbox tokens become task markers that
 * the parse's normalization turns into task items (`text-edit-markdown`). The token name is moved
 * off `taskList` so Tiptap's mixed-list splitter never re-lexes items with its own rules.
 */
const TaskListMd = TaskList.extend({
  markdownTokenName: "textEditTaskList",
  markdownTokenizer: {
    name: "textEditTaskList",
    level: "block",
    start: () => -1,
    tokenize: () => undefined,
  },
});

/**
 * GFM tables: a header row, then body rows; a cell's blocks on one line joined by `<br>`. A cell
 * holding a list or code keeps their text (`• item`, `` `code` ``) — Markdown has no blocks in a
 * cell; the document keeps the blocks themselves.
 */
const TableMd = Table.extend({
  parseMarkdown: (token, helpers) => {
    const upstream = Table.config.parseMarkdown as (
      token: MarkdownToken,
      helpers: unknown,
    ) => JSONContent;
    const table = upstream(token, helpers);
    return {
      ...table,
      content: (table.content ?? []).map((row) => ({
        ...row,
        content: (row.content ?? []).map(trimCell),
      })),
    };
  },
  renderMarkdown: (node, h) => renderTable(node, h),
  markdownTokenizer: (() => {
    const upstream = Table.config.markdownTokenizer!;
    const start = upstream.start as (src: string) => number;
    const delimiter = /^[ \t|:]*-[ \t|:-]*$/;
    return {
      ...upstream,
      start: (src: string) => start(firstTwoLines(src)),
      // Only a header line and a delimiter row start a table — checked on two lines, then the
      // table is read from its own paragraph (a table ends at a blank line), never the whole rest.
      tokenize: (src, tokens, lexer) => {
        const first = src.indexOf("\n");
        if (first === -1) return undefined;
        const second = src.indexOf("\n", first + 1);
        const row = src.slice(first + 1, second === -1 ? src.length : second);
        if (!row.includes("|") || !delimiter.test(row)) return undefined;
        return upstream.tokenize(firstParagraph(src), tokens, lexer);
      },
    };
  })(),
});

function imageNode(view: (() => NodeViewRenderer) | undefined) {
  return Image.extend({
    addAttributes() {
      return {
        ...this.parent?.(),
        width: {
          default: null,
          parseHTML: (element) => {
            const width = Number.parseInt(
              element.getAttribute("width") ?? element.style.width ?? "",
              10,
            );
            return width > 0 ? width : null;
          },
          renderHTML: (attributes) =>
            attributes.width ? { width: attributes.width } : {},
        },
        // The width sizes an image; the height, when known, only gives its aspect ratio, so its
        // box is reserved before it loads (`![alt|320x180](src)`).
        height: {
          default: null,
          parseHTML: (element) => {
            const height = Number.parseInt(
              element.getAttribute("height") ?? "",
              10,
            );
            return height > 0 && element.getAttribute("width") ? height : null;
          },
          renderHTML: (attributes) =>
            attributes.width && attributes.height
              ? { height: attributes.height }
              : {},
        },
      };
    },
    parseMarkdown: (token, helpers) => {
      const read = parseImageAlt(String(token.text ?? ""));
      const alt = decodeHtmlEntities(read.alt);
      return helpers.createNode("image", {
        src: decodeHtmlEntities(String(token.href ?? "")),
        title: token.title ?? null,
        alt,
        width: read.width ?? null,
        height: read.height ?? null,
      });
    },
    renderMarkdown: (node) =>
      imageMarkdown({
        src: node.attrs?.src ?? "",
        alt: node.attrs?.alt,
        title: node.attrs?.title,
        width: node.attrs?.width,
        height: node.attrs?.height,
      }),
    ...(view ? { addNodeView: view } : {}),
  }).configure({ inline: false });
}

/**
 * A gap: an inline atom `{ words, key }`, still to fill in. Markdown: `[<words>](gap://<key>)`,
 * read before marked's own link rule. As text, and in a comment's anchor, it is its words.
 */
function gapNode(view: (() => NodeViewRenderer) | undefined) {
  return Node.create({
    name: "gap",
    group: "inline",
    inline: true,
    atom: true,
    selectable: false,
    draggable: false,
    addAttributes() {
      return {
        words: {
          default: "",
          parseHTML: (element) => element.textContent,
          rendered: false,
        },
        key: {
          default: null,
          parseHTML: (element) => element.getAttribute("data-key") || null,
          renderHTML: (attrs) => (attrs.key ? { "data-key": attrs.key } : {}),
        },
      };
    },
    parseHTML() {
      return [{ tag: "span[data-type=gap]" }];
    },
    renderHTML({ node, HTMLAttributes }) {
      return [
        "span",
        mergeAttributes({ "data-type": "gap" }, HTMLAttributes),
        String(node.attrs.words),
      ];
    },
    renderText: ({ node }) => String(node.attrs.words),
    extendNodeSchema(extension) {
      return extension.name === "gap"
        ? {
            leafText: (node: { attrs: Record<string, unknown> }) =>
              String(node.attrs.words),
          }
        : {};
    },
    markdownTokenName: "gap",
    markdownTokenizer: {
      name: "gap",
      level: "inline",
      // A bounded look, as a mention's: marked already stops text at every `[`.
      start: (src: string) => {
        const near = src.slice(0, 256);
        const end = near.indexOf("](gap://");
        return end === -1 ? -1 : near.lastIndexOf("[", end);
      },
      tokenize: (src: string) => {
        const gap = parseGapLink(src);
        return gap ? { type: "gap", ...gap } : undefined;
      },
    },
    parseMarkdown: (token, helpers) =>
      helpers.createNode("gap", { words: token.words, key: token.key }),
    renderMarkdown: (node) =>
      plain
        ? String(node.attrs?.words ?? "")
        : gapMarkdown(String(node.attrs?.words ?? ""), node.attrs?.key),
    ...(view ? { addNodeView: view } : {}),
  });
}

/**
 * `@` mention — an inline atom `{ kind, id, label }`. Markdown: `[@<label>](mention://<kind>/<id>)`,
 * read by a tokenizer that runs before marked's own link rule, so it never becomes a link.
 */
function mentionNode(view: (() => NodeViewRenderer) | undefined) {
  return Node.create({
    name: "mention",
    group: "inline",
    inline: true,
    atom: true,
    selectable: false,
    draggable: false,
    addAttributes() {
      return {
        kind: {
          default: "user",
          parseHTML: (element) => element.getAttribute("data-kind"),
          renderHTML: (attrs) => ({ "data-kind": attrs.kind }),
        },
        id: {
          default: "",
          parseHTML: (element) => element.getAttribute("data-id"),
          renderHTML: (attrs) => ({ "data-id": attrs.id }),
        },
        label: {
          default: "",
          // Read through the parse boundary: a restricted mention's node holds "Restricted
          // <noun>", never its stored label.
          parseHTML: (element) =>
            mentionToken(
              element.getAttribute("data-kind") ?? "user",
              element.getAttribute("data-id") ?? "",
              element.getAttribute("data-label") ?? "",
            ).label,
          renderHTML: (attrs) => ({ "data-label": attrs.label }),
        },
      };
    },
    parseHTML() {
      return [{ tag: "span[data-type=mention]" }];
    },
    // Serialization writes the node as it is: a restricted mention's label was already redacted
    // when the document was read (`mentionToken`), and its opaque `restricted:` id round-trips, so
    // a save by a reader without access keeps the mention for readers with it. The clipboard adds
    // the provider's restriction on top (`TextEdit`'s `clipboardSerializer`).
    renderHTML({ node, HTMLAttributes }) {
      return [
        "span",
        mergeAttributes({ "data-type": "mention" }, HTMLAttributes),
        `@${node.attrs.label}`,
      ];
    },
    renderText: ({ node }) =>
      `@${mentionToken(String(node.attrs.kind ?? ""), String(node.attrs.id ?? ""), String(node.attrs.label ?? "")).label}`,
    // The anchor text (`anchorText`) and a heading's outline text read a mention as `@label`.
    extendNodeSchema(extension) {
      return extension.name === "mention"
        ? {
            leafText: (node: { attrs: Record<string, unknown> }) =>
              `@${
                mentionToken(
                  String(node.attrs.kind ?? ""),
                  String(node.attrs.id ?? ""),
                  String(node.attrs.label ?? ""),
                ).label
              }`,
          }
        : {};
    },
    markdownTokenName: "mention",
    markdownTokenizer: {
      name: "mention",
      level: "inline",
      // marked already stops text at every `[`, so this only needs to find a nearby one: a
      // bounded look, never a scan of the rest of the paragraph per text run.
      start: (src: string) => {
        const at = src.slice(0, 256).indexOf("[@");
        return at;
      },
      tokenize: (src: string) => {
        const mention = parseMentionLink(src);
        if (!mention) return undefined;
        return {
          type: "mention",
          raw: mention.raw,
          kind: mention.kind,
          id: mention.id,
          label: mention.label,
        };
      },
    },
    parseMarkdown: (token, helpers) =>
      helpers.createNode("mention", {
        kind: token.kind,
        id: token.id,
        label: token.label,
      }),
    renderMarkdown: (node) => {
      const { kind = "user", id = "", label = "" } = node.attrs ?? {};
      return plain
        ? `@${mentionToken(String(kind), String(id), String(label)).label}`
        : mentionMarkdown(kind, id, label);
    },
    ...(view ? { addNodeView: view } : {}),
  });
}

/** Callout — GitHub's alert syntax (`> [!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, `[!CAUTION]`) around its blocks. */
function calloutNode(view: (() => NodeViewRenderer) | undefined) {
  return Node.create({
    name: "callout",
    group: "block",
    content: "block+",
    defining: true,
    addAttributes() {
      return {
        tone: {
          default: "note",
          parseHTML: (element) => element.getAttribute("data-tone") ?? "note",
          renderHTML: (attrs) => ({ "data-tone": attrs.tone }),
        },
      };
    },
    parseHTML() {
      return [
        {
          tag: "div[data-slot=callout]",
          contentElement: "[data-slot=callout-content]",
        },
      ];
    },
    renderHTML({ HTMLAttributes }) {
      return [
        "div",
        mergeAttributes(
          { "data-slot": "callout", role: "note" },
          HTMLAttributes,
        ),
        ["div", { "data-slot": "callout-content" }, 0],
      ];
    },
    markdownTokenName: "callout",
    markdownTokenizer: {
      name: "callout",
      level: "block",
      start: lineStart(/> \[!(?:NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]/i),
      tokenize: (src, _tokens, lexer) => {
        const match = CALLOUT_BLOCK.exec(src);
        if (!match) return undefined;
        const body = (match[2] ?? "")
          .replace(/\n$/, "")
          .split("\n")
          .map((line) => line.replace(/^> ?/, ""))
          .join("\n");
        return {
          type: "callout",
          raw: match[0],
          tone: match[1]!.toLowerCase(),
          tokens: body.trim() ? lexer.blockTokens(body) : [],
        };
      },
    },
    parseMarkdown: (token, helpers) => {
      const children = helpers.parseChildren(token.tokens ?? []);
      return helpers.createNode(
        "callout",
        { tone: token.tone },
        children.length ? children : [helpers.createNode("paragraph")],
      );
    },
    renderMarkdown: (node, helpers) => {
      const lines = [
        `> [!${String(node.attrs?.tone ?? "note").toUpperCase()}]`,
      ];
      (node.content ?? []).forEach((child: JSONContent, index: number) => {
        if (index > 0) lines.push(">");
        const text =
          helpers.renderChild?.(child, index) ??
          helpers.renderChildren([child]);
        for (const line of text.split("\n"))
          lines.push(line.trim() === "" ? ">" : `> ${line}`);
      });
      return lines.join("\n");
    },
    ...(view ? { addNodeView: view } : {}),
  });
}

/** Each toggle opening's close in one source: `bodyEnd` (the close line's start) and `end`. */
type ToggleCloses = Map<number, { bodyEnd: number; end: number }>;

/**
 * Pair every toggle opening in `source` with its closing line in ONE pass — nesting counted, and
 * `<details>` or `</details>` inside fenced code ignored (it is code). A tokenizer asks for the
 * close of the toggle its `src` starts with, and `src` is a suffix of the source being lexed: the
 * pairs of the last few sources are kept, so a document with many toggles (or many unclosed ones)
 * is scanned once, not once per toggle.
 */
function toggleCloses(source: string): ToggleCloses {
  const closes: ToggleCloses = new Map();
  const open: number[] = [];
  // An open code fence: its character and length, and — for one opened on a list item's line —
  // the item's content column (a line indented less ends the item, and the fence with it).
  let fence: { char: string; length: number; column: number } | null = null;
  for (let start = 0; start <= source.length;) {
    const newline = source.indexOf("\n", start);
    const end = newline === -1 ? source.length : newline;
    const line = source.slice(start, end);
    const next = newline === -1 ? source.length + 1 : newline + 1;
    const indent = /^ */.exec(line)![0].length;
    if (
      fence &&
      fence.column > 0 &&
      line.trim() !== "" &&
      indent < fence.column
    )
      fence = null;
    if (fence) {
      // A closing fence: the same character, at least as long, nothing else on the line.
      const close = /^ *(`{3,}|~{3,})[ \t]*$/.exec(line);
      if (
        close &&
        close[1]![0] === fence.char &&
        close[1]!.length >= fence.length &&
        indent - fence.column <= 3
      )
        fence = null;
      start = next;
      continue;
    }
    const opener = FENCE_OPEN.exec(line);
    // A backtick fence's info string holds no backtick (CommonMark): "```a`b" is text.
    if (opener && (opener[3]![0] !== "`" || !opener[4]!.includes("`"))) {
      fence = {
        char: opener[3]![0]!,
        length: opener[3]!.length,
        column: opener[2] ? opener[1]!.length + opener[2].length : 0,
      };
    } else if (/^<details(?: open)?>/.test(line)) open.push(start);
    else if (/^<\/details>[ \t]*$/.test(line)) {
      const from = open.pop();
      if (from !== undefined)
        closes.set(from, {
          bodyEnd: start,
          end: Math.min(next, source.length),
        });
    }
    start = next;
  }
  return closes;
}

/**
 * A code fence's opening line: up to three spaces, any list markers (`- `, `1. `) the fence sits
 * after, the fence, and its info string.
 */
const FENCE_OPEN =
  /^( {0,3})((?:(?:[-+*]|\d{1,9}[.)])[ \t]+)*)(`{3,}|~{3,})(.*)$/;

const TOGGLE_CACHE: { source: string; closes: ToggleCloses }[] = [];

/** The close of the toggle opening at the start of `src`, or null when it never closes. */
function toggleClose(src: string): { bodyEnd: number; end: number } | null {
  const entry = cached(TOGGLE_CACHE, src, () => ({
    source: src,
    closes: toggleCloses(src),
  }));
  const offset = entry.source.length - src.length;
  const close = entry.closes.get(offset);
  if (!close) return null;
  const found = { bodyEnd: close.bodyEnd - offset, end: close.end - offset };
  // What the toggle drops is its closing line: it must BE `</details>` here, in `src` itself —
  // never trust a cached offset with text.
  return /^<\/details>[ \t]*\n?$/.test(src.slice(found.bodyEnd, found.end))
    ? found
    : (toggleCloses(src).get(0) ?? null);
}

/**
 * Toggle — `<details><summary>Title</summary>` + blank line + its blocks + blank line +
 * `</details>`. `open` is the author's default (`<details open>`); `MarkdownView` renders a native
 * disclosure.
 */
function toggleNode(view: (() => NodeViewRenderer) | undefined) {
  return Node.create({
    name: "toggle",
    group: "block",
    content: "toggleSummary block+",
    defining: true,
    addAttributes() {
      return {
        open: {
          default: true,
          parseHTML: (element) =>
            element.hasAttribute("open") || element.hasAttribute("data-open"),
          renderHTML: (attrs) => (attrs.open ? { open: "" } : {}),
        },
      };
    },
    parseHTML() {
      return [{ tag: "details" }, { tag: "div[data-slot=toggle]" }];
    },
    renderHTML({ HTMLAttributes }) {
      return ["details", HTMLAttributes, 0];
    },
    markdownTokenName: "toggle",
    markdownTokenizer: {
      name: "toggle",
      level: "block",
      start: lineStart(/<details(?: open)?>/),
      tokenize: (src, _tokens, lexer) => {
        const open =
          /^<details( open)?>[ \t]*<summary>([^\n]*?)<\/summary>[ \t]*(?:\n|$)/.exec(
            src,
          );
        if (!open) return undefined;
        const close = toggleClose(src);
        if (!close) return undefined;
        const { bodyEnd, end } = close;
        // Only the blank lines around the body go: its first line may be indented code.
        const body = src
          .slice(open[0].length, bodyEnd)
          .replace(/^\s*\n/, "")
          .replace(/\n\s*$/, "");
        return {
          type: "toggle",
          raw: src.slice(0, end),
          open: Boolean(open[1]),
          summary: lexer.inlineTokens(open[2]!),
          tokens: body ? lexer.blockTokens(body) : [],
        };
      },
    },
    parseMarkdown: (token, helpers) => {
      const body = helpers.parseChildren(token.tokens ?? []);
      return helpers.createNode("toggle", { open: Boolean(token.open) }, [
        helpers.createNode(
          "toggleSummary",
          undefined,
          helpers.parseInline(token.summary ?? []),
        ),
        ...(body.length ? body : [helpers.createNode("paragraph")]),
      ]);
    },
    renderMarkdown: (node, helpers) => {
      const [summary, ...body] = (node.content ?? []) as JSONContent[];
      // The summary is one line: a hard break in it is `<br>`.
      singleLineDepth++;
      let title: string;
      try {
        title = summary?.content?.length
          ? helpers.renderChildren(summary.content)
          : "";
      } finally {
        singleLineDepth--;
      }
      const blocks = body
        .map(
          (child, index) =>
            helpers.renderChild?.(child, index + 1) ??
            helpers.renderChildren([child]),
        )
        .join("\n\n");
      const tag = node.attrs?.open ? "<details open>" : "<details>";
      return `${tag}<summary>${title}</summary>\n\n${blocks}\n\n</details>`;
    },
    ...(view ? { addNodeView: view } : {}),
  });
}

/** A toggle's title line. */
const ToggleSummary = Node.create({
  name: "toggleSummary",
  content: "inline*",
  defining: true,
  parseHTML() {
    return [{ tag: "summary" }, { tag: "div[data-slot=toggle-summary]" }];
  },
  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes({ "data-slot": "toggle-summary" }, HTMLAttributes),
      0,
    ];
  },
});

/**
 * Video and audio blocks — `<video src="…"></video>` / `<audio src="…"></audio>` on a line of their
 * own, the HTML GitHub renders too. `MarkdownView` renders the same native player.
 */
function mediaNode(
  name: "video" | "audio",
  view: (() => NodeViewRenderer) | undefined,
) {
  return Node.create({
    name,
    group: "block",
    atom: true,
    draggable: true,
    selectable: true,
    addAttributes() {
      return {
        src: {
          default: null,
          parseHTML: (element) => element.getAttribute("src"),
        },
      };
    },
    parseHTML() {
      return [{ tag: `${name}[src]` }];
    },
    renderHTML({ HTMLAttributes }) {
      return [
        name,
        mergeAttributes({ controls: "", preload: "metadata" }, HTMLAttributes),
      ];
    },
    markdownTokenName: name,
    markdownTokenizer: {
      name,
      level: "block",
      start: lineStart(new RegExp(`<${name}\\b`)),
      tokenize: (src: string) => {
        const line = /^[^\n]*(?:\n|$)/.exec(src)![0];
        const match = MEDIA_BLOCK.exec(line.replace(/\n$/, ""));
        if (!match || match[1] !== name) return undefined;
        return { type: name, raw: line, src: match[2] };
      },
    },
    parseMarkdown: (token, helpers) =>
      helpers.createNode(name, { src: token.src ?? null }),
    renderMarkdown: (node) =>
      mediaMarkdown(name, String(node.attrs?.src ?? "")),
    ...(view ? { addNodeView: view } : {}),
  });
}

/**
 * A URL written alone on its line reads back as a link to itself (a GFM autolink): plain, or — when
 * its last character would be read as trailing punctuation, or it holds one GFM would not keep —
 * between `<` and `>`. Either way the parse gets the same `href`, and the same text.
 */
function autolinkMarkdown(url: string): string {
  return /^https:\/\/[^\s<>()[\]{}|\\^`"'*~;]*[A-Za-z0-9/=-]$/.test(url)
    ? url
    : `<${url}>`;
}

/**
 * Where a lone video URL is a block of its own — an embed: the document, a quote, a callout, a
 * toggle. In a list item or a table cell it stays a link (a line of an item, a cell's text).
 */
export const EMBED_CONTAINERS: ReadonlySet<string> = new Set([
  "doc",
  "blockquote",
  "callout",
  "toggle",
]);

/**
 * The embed a lone link is, when it is one: a paragraph holding only a link whose text is its own
 * URL (a bare URL, `<url>` or `[url](url)`, with no title) to an allowlisted video host, or to a
 * recording in the host app on one of `appHosts` (`embed-providers`). Any other lone URL stays a
 * link.
 */
export function embedOfParagraph(
  paragraph: JSONContent,
  appHosts?: readonly string[] | null,
): {
  type: "embed";
  attrs: { provider: EmbedNodeProvider; url: string };
} | null {
  const [only, ...rest] = paragraph.content ?? [];
  if (paragraph.type !== "paragraph" || !only || rest.length) return null;
  if (only.type !== "text" || only.marks?.length !== 1) return null;
  const link = only.marks[0]!;
  const href = link.attrs?.href;
  if (link.type !== "link" || link.attrs?.title || href !== only.text)
    return null;
  const provider = embedProviderOf(String(href), appHosts);
  return provider
    ? { type: "embed", attrs: { provider, url: String(href) } }
    : null;
}

/**
 * A YouTube or Loom video, or a recording in the host app (provider `app`) — an atom block
 * `{ provider, url }`, `url` as written (a player's address is always rebuilt from the id
 * `embed-providers` reads out of it, never taken from `url`; the host app draws its own). Its
 * Markdown is the URL alone on its line, which any other reader shows as a link; the parse makes
 * such a line an embed again (`text-edit-markdown`; an `app` one only where `appHosts` name its
 * host). In HTML it is a link inside a `div[data-type=embed]`, so a reader without the facade still
 * has the address.
 */
function embedNode(
  view: (() => NodeViewRenderer) | undefined,
  appHosts: (() => readonly string[]) | undefined,
) {
  return Node.create<{ appHosts: (() => readonly string[]) | undefined }>({
    name: "embed",
    addOptions() {
      // Read by the Markdown manager at each parse (`createMarkdownManager`).
      return { appHosts };
    },
    group: "block",
    atom: true,
    draggable: true,
    selectable: true,
    addAttributes() {
      return {
        provider: {
          default: null,
          // Never read from the markup: the rule's `getAttrs` sets it from the URL it validated,
          // and an attribute's value would override that (`data-provider="youtube"` on any URL).
          parseHTML: () => null,
          renderHTML: (attrs) =>
            attrs.provider ? { "data-provider": attrs.provider } : {},
        },
        url: {
          default: null,
          parseHTML: (element) =>
            element.getAttribute("data-url") ??
            element.querySelector("a")?.getAttribute("href") ??
            null,
          renderHTML: (attrs) => (attrs.url ? { "data-url": attrs.url } : {}),
        },
      };
    },
    parseHTML() {
      return [
        {
          tag: "div[data-type=embed]",
          // Only an allowlisted URL is an embed; anything else is read as its contents (a link).
          getAttrs: (element) => {
            const url =
              element.getAttribute("data-url") ??
              element.querySelector("a")?.getAttribute("href") ??
              "";
            const provider = embedProviderOf(url, appHosts?.());
            return provider ? { provider, url } : false;
          },
        },
      ];
    },
    renderHTML({ node, HTMLAttributes }) {
      const url = String(node.attrs.url ?? "");
      return [
        "div",
        mergeAttributes({ "data-type": "embed" }, HTMLAttributes),
        ["a", { href: url, ...LINK_ATTRIBUTES }, url],
      ];
    },
    renderText: ({ node }) => String(node.attrs.url ?? ""),
    renderMarkdown: (node) => {
      const url = String(node.attrs?.url ?? "");
      return plain ? url : autolinkMarkdown(url);
    },
    ...(view ? { addNodeView: view } : {}),
  });
}

/**
 * The bookmark a lone link is, when it is one: a paragraph holding only a link titled `bookmark`
 * (`BOOKMARK_TITLE`) to an http(s) address, whose text is that address. Any other lone link —
 * one with words of its own included — stays a link.
 */
export function bookmarkOfParagraph(
  paragraph: JSONContent,
): { type: "bookmark"; attrs: { url: string } } | null {
  const [only, ...rest] = paragraph.content ?? [];
  if (paragraph.type !== "paragraph" || !only || rest.length) return null;
  if (only.type !== "text" || only.marks?.length !== 1) return null;
  const link = only.marks[0]!;
  const href = String(link.attrs?.href ?? "");
  if (link.type !== "link" || link.attrs?.title !== BOOKMARK_TITLE) return null;
  // Its text is its own address: a titled link with words of its own stays a link.
  if (only.text !== href) return null;
  return /^https?:\/\//i.test(href)
    ? { type: "bookmark", attrs: { url: href } }
    : null;
}

/**
 * A link shown as a card (a bookmark) — an atom block `{ url }`: the page's title, icon, site and
 * address, from the host's link preview (`InlineChipProvider`'s `linkPreview`), never fetched by the
 * reader's browser from the site itself. Its Markdown is `[<url>](<url> "bookmark")` alone on its
 * line — a link to any other reader — and the parse makes such a line a bookmark again
 * (`text-edit-markdown`). In HTML it is a link inside a `div[data-type=bookmark]`. An empty one
 * (`url: ""`, just inserted) asks for its address, and writes nothing to Markdown until it has one.
 */
function bookmarkNode(view: (() => NodeViewRenderer) | undefined) {
  return Node.create({
    name: "bookmark",
    group: "block",
    atom: true,
    draggable: true,
    selectable: true,
    addAttributes() {
      return {
        url: {
          default: "",
          parseHTML: (element) =>
            element.getAttribute("data-url") ??
            element.querySelector("a")?.getAttribute("href") ??
            "",
          renderHTML: (attrs) => (attrs.url ? { "data-url": attrs.url } : {}),
        },
      };
    },
    parseHTML() {
      return [{ tag: "div[data-type=bookmark]" }];
    },
    renderHTML({ node, HTMLAttributes }) {
      const url = String(node.attrs.url ?? "");
      return [
        "div",
        mergeAttributes({ "data-type": "bookmark" }, HTMLAttributes),
        ["a", { href: url, ...LINK_ATTRIBUTES }, url],
      ];
    },
    renderText: ({ node }) => String(node.attrs.url ?? ""),
    renderMarkdown: (node) => {
      const url = String(node.attrs?.url ?? "");
      return plain || !url ? url : bookmarkMarkdown(url);
    },
    ...(view ? { addNodeView: view } : {}),
  });
}

/** A live block's `kind` attribute: `null` for a task list (`tasks`), else its name. */
function liveKindAttr(kind: unknown): string | null {
  return typeof kind === "string" && kind && kind !== "tasks" ? kind : null;
}

/** A `taskQuery` node's `query` attribute: an object of strings (anything else reads as none). */
function queryAttr(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out: Record<string, string> = {};
  for (const [key, each] of Object.entries(value))
    if (each !== null && each !== undefined) out[key] = String(each);
  return out;
}

/**
 * A live block — an atom block `{ blockId, kind, query, snapshot }`: `kind` is its name (`null`
 * for `tasks`, a live task list; another name when the host reads others: `liveBlockKinds`), `query` its filter (the
 * directive's attributes other than `id`, unknown keys kept), `snapshot` the rows last stored
 * (`- [ ] [@Title](mention://task/<id>) — <status>` lines). Markdown: `:::<kind>{id="…" …}`, the
 * rows, `:::` (`readLiveBlock`) — the one block whose `blockId` is written. The node keeps its
 * stored name, `taskQuery`, whatever its kind (every shared document's state holds that name).
 * The host draws it live (`TextEdit`'s `renderLiveBlock`, or `renderTaskQuery` for `tasks`);
 * without one, and in `MarkdownView`, the snapshot shows as a quiet read-only list.
 */
function taskQueryNode(
  view: (() => NodeViewRenderer) | undefined,
  liveBlockKinds: readonly LiveBlockKind[],
) {
  const names = liveBlockNames(liveBlockKinds);
  return Node.create<{ kinds: readonly LiveBlockKind[] }>({
    name: "taskQuery",
    // The host's kinds, for a node view's quiet snapshot (`MarkdownLiveBlock`).
    addOptions: () => ({ kinds: liveBlockKinds }),
    group: "block",
    atom: true,
    draggable: true,
    selectable: true,
    addAttributes() {
      return {
        // `null` is a live task list (`tasks`): a task list's node stores no `kind`, so its
        // Markdown, HTML and shared-document state are exactly what they were before kinds.
        kind: {
          default: null,
          parseHTML: (element) =>
            liveKindAttr(element.getAttribute("data-kind")),
          renderHTML: (attrs) =>
            attrs.kind ? { "data-kind": String(attrs.kind) } : {},
        },
        query: {
          default: {},
          parseHTML: (element) => {
            try {
              return queryAttr(
                JSON.parse(element.getAttribute("data-query") ?? "{}"),
              );
            } catch {
              return {};
            }
          },
          renderHTML: (attrs) => ({
            "data-query": JSON.stringify(queryAttr(attrs.query)),
          }),
        },
        snapshot: {
          default: "",
          // Through the tokenizer (`mapMentionLinks`): a restricted row keeps its token only.
          parseHTML: (element) =>
            mapMentionLinks(element.getAttribute("data-snapshot") ?? ""),
          renderHTML: (attrs) => ({
            "data-snapshot": String(attrs.snapshot ?? ""),
          }),
        },
      };
    },
    parseHTML() {
      return [{ tag: "div[data-type=task-query]" }];
    },
    renderHTML({ HTMLAttributes }) {
      return [
        "div",
        mergeAttributes({ "data-type": "task-query" }, HTMLAttributes),
      ];
    },
    renderText: ({ node }) => String(node.attrs.snapshot ?? ""),
    markdownTokenName: "taskQuery",
    markdownTokenizer: {
      name: "taskQuery",
      level: "block",
      start: lineStart(new RegExp(`:::(?:${names.join("|") || "(?!)"})\\{`)),
      tokenize: (src: string) => {
        const block = readLiveBlock(src, { names });
        if (!block) return undefined;
        return {
          type: "taskQuery",
          raw: block.raw,
          kind: block.kind,
          blockId: block.id,
          query: block.query,
          snapshot: block.snapshot,
        };
      },
    },
    parseMarkdown: (token, helpers) =>
      helpers.createNode("taskQuery", {
        ...(token.blockId ? { blockId: token.blockId } : {}),
        kind: liveKindAttr(token.kind),
        query: token.query ?? {},
        snapshot: token.snapshot ?? "",
      }),
    renderMarkdown: (node) =>
      liveBlockMarkdown({
        kind: node.attrs?.kind,
        id: node.attrs?.blockId,
        query: queryAttr(node.attrs?.query),
        snapshot: node.attrs?.snapshot,
      }),
    ...(view ? { addNodeView: view } : {}),
  });
}

/**
 * A link whose href starts with the file prefix is a file (`[report.pdf](/api/files/…)`): it
 * renders with `data-slot="file-chip"`. The Markdown is an ordinary link.
 */
function fileChipAttribute(prefix: () => string) {
  return Extension.create({
    name: "textEditFileChip",
    addGlobalAttributes() {
      return [
        {
          types: ["link"],
          attributes: {
            fileChip: {
              default: null,
              parseHTML: () => null,
              renderHTML: (attrs) => {
                const start = prefix();
                return start !== "" &&
                  typeof attrs.href === "string" &&
                  attrs.href.startsWith(start)
                  ? { "data-slot": "file-chip" }
                  : {};
              },
            },
          },
        },
      ];
    },
  });
}

/**
 * Every extension of `TextEdit`'s document, configured exactly as the editor uses it, then the
 * caller's `plugins`. The schema is the same whatever the options: node views, highlighting and
 * plugins change how a document renders and behaves, never what it holds (`liveBlockKinds`
 * changes which Markdown blocks read as live blocks, not the nodes that hold them).
 *
 * @example
 * // A server: the schema and Markdown rules only.
 * const schema = getSchema(textEditExtensions());
 */
export function textEditExtensions(
  options: TextEditSchemaOptions = {},
): AnyExtension[] {
  const view = options.nodeViews ?? {};
  const taskItem = view.taskItem
    ? TaskItem.extend({ addNodeView: view.taskItem })
    : TaskItem;
  return [
    StarterKit.configure({
      code: false,
      codeBlock: false,
      paragraph: false,
      underline: false,
      hardBreak: false,
      link: false,
      listItem: false,
      orderedList: false,
      // A trailing empty paragraph would add a line edit mode has and view mode does not.
      trailingNode: false,
      ...(options.collaboration ? { undoRedo: false } : {}),
      // Dragging an image (or any block) shows the block handle's drop line: 2px, info blue.
      dropcursor: { color: false, width: 2, class: "rounded-full bg-info" },
    }),
    HardBreakMd,
    CodeMd,
    HighlightMd,
    LinkMd.configure({
      openOnClick: false,
      autolink: true,
      // Pasting a URL over a selection links the selection.
      linkOnPaste: true,
      defaultProtocol: "https",
      HTMLAttributes: LINK_ATTRIBUTES,
    }),
    ListItemMd,
    OrderedListMd,
    CheckboxText,
    BlockText,
    ParagraphMd,
    codeBlockNode(options.lowlight, view.codeBlock, options.diff),
    TaskListMd,
    taskItem.configure({ nested: true }),
    // Columns resize by dragging their border: `colwidth` is kept in the document, not in Markdown.
    TableMd.configure({
      resizable: true,
      renderWrapper: true,
      cellMinWidth: 100,
    }),
    TableKit.configure({ table: false }),
    TableColumnWidths.configure({
      isRemote: options.collaboration?.isRemote ?? (() => false),
    }),
    OpenEnd,
    imageNode(view.image),
    mentionNode(view.mention),
    gapNode(view.gap),
    calloutNode(view.callout),
    toggleNode(view.toggle),
    ToggleSummary,
    mediaNode("video", view.video),
    mediaNode("audio", view.audio),
    embedNode(view.embed, options.appEmbedHosts),
    bookmarkNode(view.bookmark),
    taskQueryNode(
      view.taskQuery,
      options.liveBlockKinds ?? DEFAULT_LIVE_BLOCK_KINDS,
    ),
    fileChipAttribute(options.fileLinkPrefix ?? (() => "")),
    // Stable block ids: the attribute is always in the schema; only a collaborative editor assigns
    // ids as blocks appear (a server assigns them when it converts Markdown: `markdownToDoc`).
    BlockIds.configure({
      attributeName: "blockId",
      types: [...BLOCK_ID_TYPES],
      generateID: blockId,
      updateDocument: Boolean(options.collaboration),
      ...(options.collaboration
        ? {
            filterTransaction: (transaction: Transaction) =>
              !options.collaboration!.isRemote(transaction),
          }
        : {}),
    }),
    options.diff ? TextEditDiff : NoChanges,
    ...(options.plugins ?? []),
  ];
}

/**
 * Stable block ids (`blockId`): a block created here gets one as it is made. A document's initial
 * ids are never assigned by a client — `markdownToDoc` and the collaboration server own them —
 * so a reader (read-only) never edits a shared document, and two viewers never race to give one
 * block different ids. Upstream assigns the whole document's missing ids on create or on the
 * first sync; both are switched off, and only this person's own edits are given ids.
 */
const BlockIds = UniqueID.extend({
  onCreate() {},
  addProseMirrorPlugins() {
    const upstream = UniqueID.config.addProseMirrorPlugins as
      | ((
          this: unknown,
        ) => ReturnType<
          NonNullable<typeof UniqueID.config.addProseMirrorPlugins>
        >)
      | undefined;
    const plugins = upstream?.call(this) ?? [];
    (
      this.storage as { needsInitialIdGeneration?: boolean }
    ).needsInitialIdGeneration = false;
    return plugins;
  },
});

/* ------------------------------------------------------------------------------------------------
 * Table columns that hold their width, and a way out of a block that ends the document
 * ----------------------------------------------------------------------------------------------*/

/** A column added to a table that already holds its widths starts this wide (px). */
const NEW_COLUMN_WIDTH = 160;
/** The narrowest a column is laid out (`cellMinWidth` of the table). */
const COLUMN_MIN_WIDTH = 100;

/** The table the selection is in: its node and the position before it. */
function tableAtSelection(
  state: EditorState,
): { node: PMNode; pos: number; depth: number } | null {
  const { $from } = state.selection;
  for (let depth = $from.depth; depth > 0; depth -= 1) {
    const node = $from.node(depth);
    if (node.type.name === "table")
      return { node, pos: $from.before(depth), depth };
  }
  return null;
}

/** Every column of `table` has a stored width. */
function columnsAreFixed(table: PMNode): boolean {
  const map = TableMap.get(table);
  for (let col = 0; col < map.width; col += 1) {
    let fixed = false;
    for (let row = 0; row < map.height && !fixed; row += 1) {
      const pos = map.map[row * map.width + col]!;
      const rect = map.findCell(pos);
      const widths = table.nodeAt(pos)?.attrs.colwidth as number[] | null;
      fixed = Boolean(widths?.[col - rect.left]);
    }
    if (!fixed) return false;
  }
  return true;
}

/** The widths (px) a table's first row is laid out at now, one per column; null where unknown. */
function laidOutColumns(table: PMNode, dom: unknown): (number | null)[] {
  const widths: (number | null)[] = Array(TableMap.get(table).width).fill(null);
  const row = dom instanceof HTMLElement ? dom.querySelector("tr") : null;
  if (!row) return widths;
  let col = 0;
  table.firstChild?.forEach((cell, _offset, index) => {
    const span = (cell.attrs.colspan as number) || 1;
    const box = row.children[index]?.getBoundingClientRect().width;
    for (let i = 0; i < span; i += 1)
      widths[col + i] = box
        ? Math.max(COLUMN_MIN_WIDTH, Math.round(box / span))
        : null;
    col += span;
  });
  return widths;
}

/** Writes `widths` into every cell's `colwidth`, so the table is exactly their sum wide. */
function fixColumns(tr: Transaction, tablePos: number, widths: number[]) {
  const table = tr.doc.nodeAt(tablePos);
  if (!table) return tr;
  const map = TableMap.get(table);
  for (const pos of new Set(map.map)) {
    const cell = table.nodeAt(pos)!;
    const { left, right } = map.findCell(pos);
    const colwidth = widths.slice(left, right);
    const current = cell.attrs.colwidth as number[] | null;
    if (current && colwidth.every((width, i) => current[i] === width)) continue;
    tr.setNodeMarkup(tablePos + 1 + pos, undefined, {
      ...cell.attrs,
      colwidth,
    });
  }
  return tr;
}

const TABLE_WIDTHS_KEY = new PluginKey("textEditTableColumnWidths");

/**
 * Notion's table columns: a column's width belongs to that column alone. Left to the browser, a
 * table whose columns are not all sized spreads its width over the others, so widening one column
 * (or adding one) squeezed its neighbours. Here the first resize, and every column added, writes
 * each column's current width (`colwidth`, never in Markdown), the table becomes the sum of its
 * columns, and a table wider than its box scrolls inside it (`.tableWrapper`).
 */
const TableColumnWidths = Extension.create<{
  isRemote: (transaction: Transaction) => boolean;
}>({
  name: "textEditTableColumnWidths",
  addOptions() {
    return { isRemote: () => false };
  },
  addProseMirrorPlugins() {
    const { isRemote } = this.options;
    let editorView: EditorView | null = null;
    return [
      new Plugin({
        key: TABLE_WIDTHS_KEY,
        view(view) {
          editorView = view;
          return {
            destroy() {
              editorView = null;
            },
          };
        },
        props: {
          handleDOMEvents: {
            // Grabbing a column border: freeze the other columns where they are before the drag.
            mousedown(view, event) {
              if (!view.editable || event.button !== 0) return false;
              const handle = columnResizingPluginKey.getState(
                view.state,
              )?.activeHandle;
              if (handle == null || handle < 0) return false;
              const $cell = view.state.doc.resolve(handle);
              const tablePos = $cell.before($cell.depth - 1);
              const table = view.state.doc.nodeAt(tablePos);
              if (!table || columnsAreFixed(table)) return false;
              const declared = laidOutColumns(table, view.nodeDOM(tablePos));
              if (declared.some((width) => width == null)) return false;
              view.dispatch(
                fixColumns(
                  view.state.tr.setMeta("addToHistory", false),
                  tablePos,
                  declared as number[],
                ),
              );
              return false;
            },
          },
        },
        // A column added: the old columns keep the width they had, the new one gets a default.
        appendTransaction(transactions, oldState, newState) {
          if (!transactions.some((tr) => tr.docChanged)) return null;
          if (transactions.some((tr) => isRemote(tr))) return null;
          const found = tableAtSelection(newState);
          if (!found || !editorView) return null;
          let oldPos = found.pos;
          for (let i = transactions.length - 1; i >= 0; i -= 1)
            oldPos = transactions[i]!.mapping.invert().map(oldPos, -1);
          const before = oldState.doc.nodeAt(oldPos);
          if (before?.type.name !== "table") return null;
          const width = TableMap.get(found.node).width;
          if (width <= TableMap.get(before).width) return null;
          // Each new cell of the first row either is an old one (same node) or is new.
          const old = laidOutColumns(before, editorView.nodeDOM(oldPos));
          const oldCells: { node: PMNode; left: number }[] = [];
          let left = 0;
          before.firstChild?.forEach((cell) => {
            oldCells.push({ node: cell, left });
            left += (cell.attrs.colspan as number) || 1;
          });
          const widths: number[] = [];
          found.node.firstChild?.forEach((cell) => {
            const span = (cell.attrs.colspan as number) || 1;
            const same = oldCells.find((old) => old.node === cell);
            for (let i = 0; i < span; i += 1)
              widths.push(
                (same ? old[same.left + i] : null) ??
                  (cell.attrs.colwidth as number[] | null)?.[i] ??
                  NEW_COLUMN_WIDTH,
              );
          });
          if (widths.length !== width) return null;
          return fixColumns(newState.tr, found.pos, widths);
        },
      }),
    ];
  },
});

/** The document ends in a block no caret can sit after: a table, or an atom (audio, video, image…). */
function endsInBlockWithoutCaret(doc: PMNode): boolean {
  const last = doc.lastChild;
  return Boolean(last && (last.isAtom || last.type.name === "table"));
}

/**
 * Notion's way out of a last block: click below it, or press ↓ (→ on a selected audio, video or
 * image) from its end, and an empty paragraph is there to type in. While the document ends that
 * way the editor keeps a strip of room under it to click (`te-open-end`).
 */
const openEnd = (editor: Editor) =>
  editor.chain().appendParagraphAfterLastBlock().focus().run();

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    textEditOpenEnd: { appendParagraphAfterLastBlock: () => ReturnType };
  }
}

const OpenEnd = Extension.create({
  name: "textEditOpenEnd",
  /**
   * `editor.commands.appendParagraphAfterLastBlock()`: adds an empty paragraph after the last block
   * when it has none to put a caret in, and puts the caret in it. False when there is nothing to do.
   */
  addCommands() {
    return {
      appendParagraphAfterLastBlock:
        () =>
        ({ state, tr, dispatch }) => {
          const paragraph = state.schema.nodes.paragraph;
          if (!paragraph || !endsInBlockWithoutCaret(state.doc)) return false;
          if (dispatch) {
            const at = state.doc.content.size;
            tr.insert(at, paragraph.create());
            tr.setSelection(
              TextSelection.create(tr.doc, at + 1),
            ).scrollIntoView();
          }
          return true;
        },
    };
  },
  addProseMirrorPlugins() {
    const editor = this.editor;
    return [
      new Plugin({
        key: new PluginKey("textEditOpenEnd"),
        props: {
          attributes: (state): Record<string, string> =>
            editor.isEditable && endsInBlockWithoutCaret(state.doc)
              ? { class: "te-open-end" }
              : {},
          handleDOMEvents: {
            mousedown(view, event) {
              if (
                !view.editable ||
                event.button !== 0 ||
                event.target !== view.dom
              )
                return false;
              const { doc } = view.state;
              const last = doc.lastChild;
              if (!last || !endsInBlockWithoutCaret(doc)) return false;
              const dom = view.nodeDOM(doc.content.size - last.nodeSize);
              if (
                !(dom instanceof HTMLElement) ||
                event.clientY <= dom.getBoundingClientRect().bottom
              )
                return false;
              event.preventDefault();
              return openEnd(editor);
            },
          },
          handleKeyDown(view, event) {
            if (
              event.shiftKey ||
              event.altKey ||
              event.ctrlKey ||
              event.metaKey ||
              !view.editable
            )
              return false;
            const { doc, selection } = view.state;
            const last = doc.lastChild;
            if (!last || !endsInBlockWithoutCaret(doc)) return false;
            const lastPos = doc.content.size - last.nodeSize;
            if (selection instanceof NodeSelection)
              return (
                selection.from === lastPos &&
                (event.key === "ArrowDown" || event.key === "ArrowRight") &&
                openEnd(editor)
              );
            // In the last row of a last table, the caret on its last line.
            const found = tableAtSelection(view.state);
            return (
              event.key === "ArrowDown" &&
              selection.empty &&
              found?.pos === lastPos &&
              selection.$from.index(found.depth) ===
                found.node.childCount - 1 &&
              view.endOfTextblock("down") &&
              openEnd(editor)
            );
          },
        },
      }),
    ];
  },
});

let cachedSchema: Schema | undefined;

/**
 * The ProseMirror schema of a `TextEdit` document, built once from `textEditExtensions()`.
 *
 * @example
 * const doc = textEditSchema().nodeFromJSON(json);
 */
export function textEditSchema(): Schema {
  cachedSchema ??= getSchema(textEditExtensions());
  return cachedSchema;
}

/**
 * What a version diff marks: text and blocks the newer version `added` or `removed`, and those it
 * `changed` without a letter more or less — an item ticked, words made bold, a heading of another
 * level. A Yjs snapshot diff knows only the first two; a server that compares versions marks the third.
 */
export type TextEditChange = "added" | "removed" | "changed";

/**
 * The change a `ychange` value records — y-prosemirror's `{ type, user }` object (what a Yjs
 * snapshot diff writes) or the bare word; null for unchanged.
 */
export function ychangeType(value: unknown): TextEditChange | null {
  const type =
    typeof value === "string"
      ? value
      : value && typeof value === "object"
        ? (value as { type?: unknown }).type
        : null;
  return type === "added" || type === "removed" || type === "changed"
    ? type
    : null;
}

/**
 * A version diff's markings, never part of a live document: a `ychange` mark on changed text
 * (`<ins>`/`<del>`, a `<span>` for `changed`; `data-ychange`) and a `ychange` attribute on every other node (a whole block
 * or atom added or removed: `data-ychange` on its element). The shape is y-prosemirror's — the
 * one a Yjs snapshot diff (two version states in a `gc: false` history doc) produces — so a
 * server walker's ProseMirror JSON renders as is. Not in `textEditSchema()`: a diff's schema is
 * `textEditDiffSchema()` — `textEditExtensions({ diff: true })`.
 *
 * @example
 * const doc = textEditDiffSchema().nodeFromJSON(diffJson);
 */
export const TextEditDiff = Extension.create({
  name: "textEditDiff",
  addExtensions() {
    return [
      Mark.create({
        name: "ychange",
        // Changed text keeps its other marks (bold, a link): the change is one more layer.
        excludes: "",
        inclusive: false,
        addAttributes() {
          return {
            user: { default: null, rendered: false },
            type: { default: null, rendered: false },
            color: { default: null, rendered: false },
          };
        },
        parseHTML() {
          return [
            { tag: "ins[data-ychange]", attrs: { type: "added" } },
            { tag: "del[data-ychange]", attrs: { type: "removed" } },
            { tag: "span[data-ychange=changed]", attrs: { type: "changed" } },
          ];
        },
        renderHTML({ mark }) {
          const type = ychangeType(mark.attrs.type);
          return [
            type === "removed" ? "del" : type === "changed" ? "span" : "ins",
            { "data-ychange": type ?? "added" },
            0,
          ];
        },
        // A diff is read, never saved: its Markdown is the newer text's, changes unmarked.
        renderMarkdown: (node, h) => h.renderChildren(node),
      }),
    ];
  },
  addGlobalAttributes() {
    const types = this.extensions
      .filter(
        (extension) =>
          extension.type === "node" &&
          extension.name !== "text" &&
          extension.name !== "doc",
      )
      .map((extension) => extension.name);
    return [
      {
        types,
        attributes: {
          ychange: {
            default: null,
            keepOnSplit: false,
            parseHTML: (element: HTMLElement) =>
              ychangeType(element.getAttribute("data-ychange")),
            renderHTML: (attributes: Record<string, unknown>) => {
              const type = ychangeType(attributes.ychange);
              return type ? { "data-ychange": type } : {};
            },
          },
        },
      },
    ];
  },
});

/**
 * A live document's guard against a version diff: every node knows `ychange` only to refuse it
 * (`nodeFromJSON`, `check()` throw), so a diff's JSON — removed passages included — can never be
 * read as a document. Unknown attributes are otherwise dropped silently, keeping the removed text.
 */
const NoChanges = Extension.create({
  name: "textEditNoChanges",
  addGlobalAttributes() {
    const types = this.extensions
      .filter(
        (extension) =>
          extension.type === "node" &&
          extension.name !== "text" &&
          extension.name !== "doc",
      )
      .map((extension) => extension.name);
    return [
      {
        types,
        attributes: {
          ychange: {
            default: null,
            rendered: false,
            keepOnSplit: false,
            parseHTML: () => null,
            validate: (value: unknown) => {
              if (value !== null && value !== undefined)
                throw new RangeError(
                  "A version diff's change marking (ychange) is never part of a document: read a diff with textEditDiffSchema()",
                );
            },
          },
        },
      },
    ];
  },
});

let cachedDiffSchema: Schema | undefined;

/**
 * The schema of a version diff: `textEditSchema()` plus `TextEditDiff`'s `ychange` mark and
 * attribute. A server walker checks its ProseMirror JSON against it before sending it.
 *
 * @example
 * textEditDiffSchema().nodeFromJSON(json).check();
 */
export function textEditDiffSchema(): Schema {
  cachedDiffSchema ??= getSchema(textEditExtensions({ diff: true }));
  return cachedDiffSchema;
}

/* ------------------------------------------------------------------------------------------------
 * Allowed blocks (`TextEdit`'s `blocks`): what an editor offers, and the mapping that turns
 * anything else into text and links
 * ----------------------------------------------------------------------------------------------*/

/**
 * Every block and inline kind a `TextEdit` document can hold, as `blocks` names them. `paragraph`
 * is always allowed (it is what everything else falls back to). `heading5`/`heading6` are never
 * named: those levels map to the nearest allowed heading. `diagram` is a ```mermaid code block;
 * `file` is the upload path (a file chip is a link); `liveBlock` is a `taskQuery`.
 */
export const TEXT_EDIT_BLOCKS = [
  "paragraph",
  "heading1",
  "heading2",
  "heading3",
  "heading4",
  "bulletList",
  "orderedList",
  "taskList",
  "blockquote",
  "callout",
  "toggle",
  "codeBlock",
  "diagram",
  "table",
  "image",
  "video",
  "audio",
  "file",
  "embed",
  "bookmark",
  "divider",
  "liveBlock",
  "bold",
  "italic",
  "strike",
  "highlight",
  "code",
  "link",
  "mention",
  "gap",
] as const;

/** One kind `TextEdit`'s `blocks` allows (`TEXT_EDIT_BLOCKS`). */
export type TextEditBlock = (typeof TEXT_EDIT_BLOCKS)[number];

/** The inline nodes a text block holds. */
const INLINE_TYPES: ReadonlySet<string> = new Set([
  "text",
  "mention",
  "gap",
  "hardBreak",
]);

const MARK_KINDS: ReadonlySet<string> = new Set([
  "bold",
  "italic",
  "strike",
  "highlight",
  "code",
  "link",
]);

/**
 * The `blocks` kind of a node or mark by its type name (and a heading's level, a code block's
 * language); null for the structure every document needs (doc, text, list and table items, a
 * hard break) and for anything this list does not know, which is always kept.
 */
export function textEditBlockKind(
  type: string,
  attrs?: Record<string, unknown> | null,
): TextEditBlock | null {
  switch (type) {
    case "heading": {
      const level = Number(attrs?.level) || 1;
      return level <= 4 ? (`heading${level}` as TextEditBlock) : "heading4";
    }
    case "codeBlock":
      return attrs?.language === "mermaid" ? "diagram" : "codeBlock";
    case "horizontalRule":
      return "divider";
    case "taskQuery":
      return "liveBlock";
    case "paragraph":
    case "bulletList":
    case "orderedList":
    case "taskList":
    case "blockquote":
    case "callout":
    case "toggle":
    case "table":
    case "image":
    case "video":
    case "audio":
    case "embed":
    case "bookmark":
    case "mention":
    case "gap":
      return type;
    default:
      return MARK_KINDS.has(type) ? (type as TextEditBlock) : null;
  }
}

/** Whether `blocks` allows a node or mark (a kind it does not name; `paragraph` always). */
function allowsKind(
  allowed: ReadonlySet<TextEditBlock>,
  kind: TextEditBlock | null,
): boolean {
  return kind === null || kind === "paragraph" || allowed.has(kind);
}

/**
 * The heading level a heading of `level` becomes: itself when allowed, else the nearest allowed
 * level (the shallower one on a tie: H1 → H2, H4+ → H3 when only 2 and 3 are), or null for a
 * paragraph when no heading is allowed.
 */
function allowedLevel(
  allowed: ReadonlySet<TextEditBlock>,
  level: number,
): number | null {
  const levels = [1, 2, 3, 4].filter((each) =>
    allowed.has(`heading${each}` as TextEditBlock),
  );
  if (levels.length === 0) return null;
  // H5 and H6 count as H4 (`textEditBlockKind`): kept wherever H4 is.
  const as = Math.min(level, 4);
  if (levels.includes(as)) return level;
  return levels.reduce((best, each) =>
    Math.abs(each - as) < Math.abs(best - as) ? each : best,
  );
}

/** A URL's last path segment, for a link that has no text of its own. */
function urlName(url: string): string {
  try {
    const name = decodeURIComponent(
      new URL(url, "https://x.invalid").pathname.split("/").pop() ?? "",
    );
    return name || url;
  } catch {
    return url;
  }
}

function isPMNode(node: JSONContent | PMNode): node is PMNode {
  return typeof (node as PMNode).descendants === "function";
}

/**
 * Whether a node (ProseMirror or its JSON) holds a kind `blocks` does not allow — anywhere inside
 * it, marks included. The editor's quick check before it converts anything.
 */
export function hasDisallowedBlocks(
  node: JSONContent | PMNode,
  blocks: readonly TextEditBlock[],
): boolean {
  const allowed = new Set(blocks);
  const refused = (
    type: string,
    attrs: Record<string, unknown> | null | undefined,
  ) => !allowsKind(allowed, textEditBlockKind(type, attrs));
  if (isPMNode(node)) {
    const own = (each: PMNode) =>
      refused(each.type.name, each.attrs) ||
      each.marks.some((mark) => refused(mark.type.name, mark.attrs));
    let found = own(node);
    node.descendants((child) => {
      found ||= own(child);
      return !found;
    });
    return found;
  }
  const walk = (each: JSONContent): boolean =>
    (each.type !== undefined && refused(each.type, each.attrs)) ||
    (each.marks ?? []).some((mark) => refused(mark.type, mark.attrs)) ||
    (each.content ?? []).some(walk);
  return walk(node);
}

/**
 * Rewrite a `TextEdit` document (its ProseMirror JSON, as `editor.getJSON()` or a Yjs fragment
 * converted with `yXmlFragmentToProseMirrorRootNode(…).toJSON()` gives it) so it holds only what
 * `blocks` allows, keeping every word. What the editor does to a paste or a drop, and what a
 * server does to a document it stores, so a crafted update can't plant what the editor refuses.
 *
 * - A **table** becomes one paragraph per row, its non-empty cells joined by " · " (their text
 *   and allowed marks kept).
 * - An **image** becomes a paragraph linking its `src`, its alt text (else its file name) as the
 *   link's text; **video**, **audio**, an **embed** and a **bookmark** become a link to their URL.
 *   Without `link`, the text alone (or the URL as text).
 * - A **code block** (and a diagram) becomes one plain paragraph per line.
 * - A **heading** of a level not allowed becomes the nearest allowed level (H1 → H2, H4 → H3), or
 *   a paragraph when no heading is.
 * - A **checklist** becomes a bullet list (when allowed) of the same lines; a **bullet** or
 *   **numbered list**, a **quote**, a **callout** and a **toggle** (its title first) give up their
 *   wrapper and keep their lines.
 * - A **divider** and a **live block** (no text of their own) are dropped.
 * - A mark not allowed is dropped from its text; a **mention** not allowed becomes `@label` text.
 *
 * Anything this list does not know is kept as it is. `converted` names each kind that was
 * rewritten, once, in document order — empty when the document was already allowed (and then
 * `doc` is the very object passed in).
 *
 * @example
 * const { doc, converted } = toAllowedBlocks(json, ["heading2", "bulletList", "link"]);
 * if (converted.length > 0) store(doc);
 */
export function toAllowedBlocks(
  doc: JSONContent,
  blocks: readonly TextEditBlock[],
): { doc: JSONContent; converted: TextEditBlock[] } {
  if (!hasDisallowedBlocks(doc, blocks)) return { doc, converted: [] };
  const allowed = new Set(blocks);
  const converted = new Set<TextEditBlock>();
  const allows = (kind: TextEditBlock) => allowsKind(allowed, kind);
  const note = (kind: TextEditBlock | null) => {
    if (kind) converted.add(kind);
  };
  const paragraph = (content: JSONContent[]): JSONContent =>
    content.length > 0 ? { type: "paragraph", content } : { type: "paragraph" };
  const text = (value: string, marks?: JSONContent["marks"]): JSONContent =>
    marks && marks.length > 0
      ? { type: "text", text: value, marks }
      : { type: "text", text: value };
  /** A paragraph linking `url` with `label` (or the URL itself) — just the text without `link`. */
  const linkLine = (url: string, label: string): JSONContent[] => {
    if (!url && !label) return [];
    if (!url) return [paragraph([text(label)])];
    if (!allows("link")) return [paragraph([text(label || url)])];
    return [
      paragraph([text(label || url, [{ type: "link", attrs: { href: url } }])]),
    ];
  };

  const inline = (content: JSONContent[] | undefined): JSONContent[] => {
    const out: JSONContent[] = [];
    for (const node of content ?? []) {
      if (node.type === "mention" && !allows("mention")) {
        note("mention");
        // As the reader may see it: a restricted target's stored name never becomes text.
        const { label } = mentionToken(
          String(node.attrs?.kind ?? ""),
          String(node.attrs?.id ?? ""),
          String(node.attrs?.label ?? ""),
        );
        if (label) out.push(text(`@${label}`, keptMarks(node.marks)));
        continue;
      }
      if (node.type === "gap" && !allows("gap")) {
        note("gap");
        const words = String(node.attrs?.words ?? "");
        if (words) out.push(text(words, keptMarks(node.marks)));
        continue;
      }
      out.push(node.marks ? { ...node, marks: keptMarks(node.marks) } : node);
      if (out.at(-1)!.marks?.length === 0) delete out.at(-1)!.marks;
    }
    return out;
  };
  const keptMarks = (marks: JSONContent["marks"]) =>
    (marks ?? []).filter((mark) => {
      const kind = textEditBlockKind(mark.type, mark.attrs);
      if (allowsKind(allowed, kind)) return true;
      note(kind);
      return false;
    });

  /** A list item's (or a cell's) blocks, flattened when its list goes. */
  const itemBlocks = (item: JSONContent) => blockList(item.content);
  const blockList = (content: JSONContent[] | undefined): JSONContent[] =>
    (content ?? []).flatMap(block);

  /** A container that must start with a paragraph (a list item) keeps one there. */
  const leadingParagraph = (content: JSONContent[]): JSONContent[] =>
    content[0]?.type === "paragraph" ? content : [paragraph([]), ...content];

  const block = (node: JSONContent): JSONContent[] => {
    const type = node.type ?? "";
    const kind = textEditBlockKind(type, node.attrs);
    switch (type) {
      case "paragraph":
        return [{ ...node, content: inline(node.content) }];
      case "heading": {
        const level = Number(node.attrs?.level) || 1;
        const to = allowedLevel(allowed, level);
        if (to !== level) note(kind);
        const content = inline(node.content);
        if (to === null)
          return [
            {
              type: "paragraph",
              ...(node.attrs?.blockId
                ? { attrs: { blockId: node.attrs.blockId } }
                : {}),
              ...(content.length > 0 ? { content } : {}),
            },
          ];
        return [{ ...node, attrs: { ...node.attrs, level: to }, content }];
      }
      case "bulletList":
      case "orderedList":
        if (allows(kind!))
          return [
            {
              ...node,
              content: (node.content ?? []).map((item) => ({
                ...item,
                content: leadingParagraph(itemBlocks(item)),
              })),
            },
          ];
        note(kind);
        return (node.content ?? []).flatMap(itemBlocks);
      case "taskList":
        if (allows("taskList"))
          return [
            {
              ...node,
              content: (node.content ?? []).map((item) => ({
                ...item,
                content: leadingParagraph(itemBlocks(item)),
              })),
            },
          ];
        note("taskList");
        if (allows("bulletList"))
          return [
            {
              type: "bulletList",
              content: (node.content ?? []).map((item) => ({
                type: "listItem",
                content: leadingParagraph(itemBlocks(item)),
              })),
            },
          ];
        return (node.content ?? []).flatMap(itemBlocks);
      case "listItem":
      case "taskItem":
        // Only at a slice's top: an item pasted on its own.
        return [{ ...node, content: leadingParagraph(itemBlocks(node)) }];
      case "blockquote":
      case "callout": {
        const inner = blockList(node.content);
        if (allows(kind!))
          return [
            {
              ...node,
              content: inner.length > 0 ? inner : [paragraph([])],
            },
          ];
        note(kind);
        return inner;
      }
      case "toggle": {
        const [summary, ...body] = node.content ?? [];
        const inner = blockList(body);
        if (allows("toggle"))
          return [
            {
              ...node,
              content: [
                summary
                  ? { ...summary, content: inline(summary.content) }
                  : { type: "toggleSummary" },
                ...(inner.length > 0 ? inner : [paragraph([])]),
              ],
            },
          ];
        note("toggle");
        const title = inline(summary?.content);
        return [...(title.length > 0 ? [paragraph(title)] : []), ...inner];
      }
      case "toggleSummary":
        return [paragraph(inline(node.content))];
      case "codeBlock": {
        if (allows(kind!)) return [node];
        note(kind);
        const source = (node.content ?? [])
          .map((each) => each.text ?? "")
          .join("")
          .replace(/\n+$/, "");
        return source
          .split("\n")
          .map((line) => paragraph(line ? [text(line)] : []));
      }
      case "table": {
        if (allows("table"))
          return [
            {
              ...node,
              content: (node.content ?? []).map((row) => ({
                ...row,
                content: (row.content ?? []).map((cell) => {
                  const inner = blockList(cell.content);
                  return {
                    ...cell,
                    content: inner.length > 0 ? inner : [paragraph([])],
                  };
                }),
              })),
            },
          ];
        note("table");
        return (node.content ?? []).flatMap(row);
      }
      case "tableRow":
        // Only at a slice's top: rows pasted without their table.
        if (allows("table")) return [node];
        note("table");
        return row(node);
      case "tableCell":
      case "tableHeader":
        if (allows("table")) return [node];
        note("table");
        return blockList(node.content);
      case "image": {
        if (allows("image")) return [node];
        note("image");
        const src = String(node.attrs?.src ?? "");
        const alt = String(node.attrs?.alt ?? "").trim();
        return linkLine(src, alt || (src ? urlName(src) : ""));
      }
      case "video":
      case "audio": {
        if (allows(kind!)) return [node];
        note(kind);
        const src = String(node.attrs?.src ?? "");
        return linkLine(src, src ? urlName(src) : "");
      }
      case "embed":
      case "bookmark": {
        if (allows(kind!)) return [node];
        note(kind);
        const url = String(node.attrs?.url ?? "");
        return linkLine(url, url);
      }
      case "horizontalRule":
      case "taskQuery":
        if (allows(kind!)) return [node];
        note(kind);
        return [];
      default:
        // An inline node at a slice's top (text pasted into a line) stays inline.
        if (["text", "mention", "gap"].includes(node.type ?? ""))
          return inline([node]);
        return [node];
    }
  };
  /** A block's inline content: a text block's own, else its blocks' joined by spaces. */
  const inlineOf = (node: JSONContent): JSONContent[] => {
    const children = node.content ?? [];
    // A text block (a paragraph, a heading, a code block, a toggle's title): its own text, a
    // line break or a code line's end read as a space.
    if (children.some((child) => INLINE_TYPES.has(child.type ?? "")))
      return children.flatMap((child) =>
        child.type === "hardBreak"
          ? [text(" ")]
          : child.type === "text"
            ? [{ ...child, text: (child.text ?? "").replace(/\n+/g, " ") }]
            : [child],
      );
    return children.flatMap((child, index) => {
      const inner = inlineOf(child);
      return index > 0 && inner.length > 0 ? [text(" "), ...inner] : inner;
    });
  };
  /** A table row as one line: its non-empty cells' text, " · " between them. */
  const row = (tableRow: JSONContent): JSONContent[] => {
    const cells = (tableRow.content ?? [])
      .map((cell) =>
        inlineOf({ type: "tableCell", content: blockList(cell.content) }),
      )
      .filter((cell) => cell.length > 0);
    if (cells.length === 0) return [];
    return [
      paragraph(
        cells.flatMap((cell, index) => [
          ...(index > 0 ? [text(" · ")] : []),
          ...cell,
        ]),
      ),
    ];
  };

  const content = blockList(doc.content);
  return {
    doc: {
      ...doc,
      content:
        doc.type === "doc" && content.length === 0 ? [paragraph([])] : content,
    },
    converted: [...converted],
  };
}
