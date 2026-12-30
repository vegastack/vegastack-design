// @vegastack text-edit@0.231.8 sha256-yz7QslvvayINnA/X1adWB4KQGjQH7rr1IyhdeCSeQAk=

"use client";

import * as React from "react";
import {
  Extension,
  useEditorState,
  type Editor,
  type JSONContent,
} from "@tiptap/react";
import {
  DOMSerializer,
  Fragment,
  Slice,
  type Mark,
  type Node as PMNode,
  type NodeType,
} from "@tiptap/pm/model";
import {
  Plugin,
  PluginKey,
  type EditorState,
  type Transaction,
} from "@tiptap/pm/state";
import { isHistoryTransaction } from "@tiptap/pm/history";
import { Transform } from "@tiptap/pm/transform";
import { Decoration, DecorationSet, type EditorView } from "@tiptap/pm/view";
import { Toolbar } from "@base-ui/react/toolbar";
import { Sparkles } from "lucide-react";
import { cn } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { leafText } from "@/lib/text-anchor-doc";
import { readGap } from "@/lib/text-edit-grammar";
import { useOpenLink } from "@/components/ui/link-provider";
import type {
  TextEditAnchor,
  TextEditSuggestion,
  TextEditSuggestionWords,
} from "@/components/ui/text-edit";

/* ---
Suggested changes over a `TextEdit` document. They live in a plugin's state and are drawn as
decorations: the document, its Markdown, a copy, a print and every collaborator stay as they were
until one is kept, and keeping writes it as one undo step.

Each suggestion holds on to its words. They follow every edit (a shared document's by Yjs relative
positions), and as soon as they read differently the suggestion is out of date: hidden, never
written, and back when the words are. One that names its block is looked for in that block alone, after
every change, as whoever writes it on a server does.
--- */

/** What the editor lends to its suggestions. */
export interface TextEditSuggestionRuntime {
  /** A press on a suggestion's words, or Alt+Enter in them (`focus`). */
  open: (id: string, focus: boolean) => void;
  /** Finds words in the document, or in one block of it, with what follows them in a shared one. */
  locate: (
    state: EditorState,
    anchor: TextEditAnchor,
    blockId?: string,
  ) => { from: number; to: number; refs: unknown } | null;
  /** Reads `locate`'s `refs` again. */
  read: (
    state: EditorState,
    refs: unknown,
  ) => { from: number; to: number } | null;
  /** Whether a change rebuilt the document, so that positions can't be mapped through it. */
  rebuilt: (tr: Transaction) => boolean;
  /**
   * Words as this reader is shown them, each name as its chip reads (what an anchor taken from a
   * selection quotes). Without it a name reads as stored.
   */
  display?: (state: EditorState, words: { from: number; to: number }) => string;
}

type Words = { from: number; to: number };

/** Where a suggestion is drawn and written: over words, inside a line, or as blocks of its own. */
type Spot = Words & {
  block: boolean;
  /** New blocks under a list line are lines of this type. */
  line: NodeType | null;
};

interface Tracked {
  item: TextEditSuggestion;
  key: string;
  /** Null for a place that is no words (`start`, `end`, a block id), and once they are lost. */
  words: Words | null;
  refs: unknown;
  /** How the words read when they were found. */
  expected: string | null;
  /** How long they are in the document: words that come back stand beside the place they left. */
  size: number;
  /** Looked for in a document that had text: not found then is not there. */
  settled: boolean;
  answered: boolean;
  /** Asked for with `onSuggestionsKeep`, and the host hasn't answered yet. */
  keeping: boolean;
  /** It could not be written where it stands. */
  unfit: boolean;
  spot: Spot | null;
  content: Fragment | null;
}

interface SuggestionState {
  items: Tracked[];
  active: string | null;
  decorations: DecorationSet;
}

type SuggestionMeta =
  | { type: "set"; items: readonly TextEditSuggestion[] }
  | { type: "active"; id: string | null }
  | { type: "answered"; ids: readonly string[]; unfit?: readonly string[] }
  | { type: "keeping"; ids: readonly string[] };

const KEY = new PluginKey<SuggestionState>("textEditSuggestions");

const squash = (text: string) => text.replace(/\s+/g, " ").trim();

const reads = (doc: PMNode, { from, to }: Words) =>
  doc.textBetween(from, to, "\n", leafText);

/** The words a place names, and how the suggestion stands to them. */
function wordsOf(item: TextEditSuggestion): {
  words: TextEditSuggestionWords | null;
  side: "instead" | "after" | "before" | "below" | "start" | "end";
  blockId?: string;
} {
  const place = item.place ?? { quote: item.from ?? "" };
  if (place === "start" || place === "end") return { words: null, side: place };
  if ("after" in place) return { words: place.after, side: "after" };
  if ("before" in place) return { words: place.before, side: "before" };
  if ("below" in place)
    return "quote" in place.below
      ? { words: place.below, side: "below" }
      : { words: null, side: "below", blockId: place.below.blockId };
  return { words: place, side: "instead" };
}

/** Which place and words an item is about: with the same ones it keeps its range and its answer. */
const keyOf = (item: TextEditSuggestion) =>
  JSON.stringify(
    [item.place, item.from, item.to, item.state === "working"],
    (_key, value: unknown) =>
      value instanceof Uint8Array ? Array.from(value) : value,
  );
const placeKeyOf = (item: TextEditSuggestion) =>
  keyOf({ ...item, to: undefined, state: undefined });

const isMark = (item: TextEditSuggestion) =>
  item.show === "mark" || (item.to === undefined && item.state !== "working");

/** Whether there is something to write, all of it here. */
const isReady = (item: TextEditSuggestion) =>
  item.to !== undefined && (item.state ?? "ready") === "ready";

const spaceless = (text: string) => text.replace(/\s+/g, "");

/* --- where ------------------------------------------------------------------------------------ */

/** The place under a block: after its list line when it is one, after the whole table or toggle. */
function under(
  doc: PMNode,
  pos: number,
): { at: number; line: NodeType | null } {
  const $pos = doc.resolve(pos);
  let depth = Math.max(1, $pos.depth);
  let line: NodeType | null = null;
  for (let d = $pos.depth; d > 0; d--) {
    const { type } = $pos.node(d);
    if (type.name === "listItem" || type.name === "taskItem") {
      depth = d;
      line = type;
      break;
    }
    if (type.name === "table") {
      depth = d;
      break;
    }
    if (type.name === "toggleSummary") depth = d - 1;
  }
  return { at: $pos.depth === 0 ? pos : $pos.after(depth), line };
}

const BLOCKS = new WeakMap<PMNode, Map<string, number>>();

/** Where the block with this id stands. */
export function blockById(doc: PMNode, id: string): number | null {
  let blocks = BLOCKS.get(doc);
  if (!blocks) {
    blocks = new Map();
    const all = blocks;
    doc.descendants((node, pos) => {
      const own: unknown = node.attrs.blockId;
      if (typeof own === "string" && !all.has(own)) all.set(own, pos);
      return !node.isTextblock;
    });
    BLOCKS.set(doc, blocks);
  }
  return blocks.get(id) ?? null;
}

/** The words without the ends of a range that only touch the block before or after them. */
function trimmed(doc: PMNode, { from, to }: Words): Words | null {
  let start: number | null = null;
  let end = from;
  doc.nodesBetween(from, to, (node, pos) => {
    if (!node.isInline) return true;
    start ??= Math.max(from, pos);
    end = Math.min(to, pos + node.nodeSize);
    return false;
  });
  return start === null || end <= start ? null : { from: start, to: end };
}

/**
 * Whether words can be taken out in one piece: in one line, or over lines that stand under each other.
 * Over the edge of a cell, a list line, a callout or a toggle, others would go or move with them.
 */
function inOnePiece(doc: PMNode, { from, to }: Words): boolean {
  const $from = doc.resolve(from);
  const $to = doc.resolve(to);
  if ($from.sameParent($to)) return true;
  return (
    $from.depth === $to.depth &&
    $from.start(-1) === $to.start(-1) &&
    [$from.parent, $to.parent].every(
      ({ type }) => type.name !== "toggleSummary",
    )
  );
}

function spotOf(doc: PMNode, tracked: Tracked): Spot | null {
  const { side, blockId } = wordsOf(tracked.item);
  const at = (pos: number, block = true, line: NodeType | null = null) => ({
    from: pos,
    to: pos,
    block,
    line,
  });
  if (side === "start") return at(0);
  if (side === "end") {
    // An empty last line stays last: it is where the person writes on.
    const last = doc.lastChild;
    return at(
      last?.type.name === "paragraph" &&
        last.content.size === 0 &&
        doc.childCount > 1
        ? doc.content.size - last.nodeSize
        : doc.content.size,
    );
  }
  if (blockId !== undefined) {
    const pos = blockById(doc, blockId);
    if (pos === null) return null;
    const node = doc.nodeAt(pos)!;
    const { at: end, line } = under(doc, node.isLeaf ? pos : pos + 1);
    return node.isLeaf ? at(pos + node.nodeSize) : at(end, true, line);
  }
  const { words } = tracked;
  if (!words) return null;
  const long = tracked.item.to?.includes("\n") ?? false;
  if (side === "below" || (side !== "instead" && long)) {
    const { at: end, line } = under(doc, words.to);
    return at(end, true, line);
  }
  if (side === "after") return at(words.to, false);
  if (side === "before") return at(words.from, false);
  const range = trimmed(doc, words);
  if (!range || !inOnePiece(doc, range)) return null;
  const $from = doc.resolve(range.from);
  const inLine =
    $from.sameParent(doc.resolve(range.to)) &&
    (!long || $from.parent.type.spec.code === true);
  // A toggle's title is one line: what follows the first would go under it, and its own rest along.
  if (!inLine && $from.parent.type.name === "toggleSummary") return null;
  return { ...range, block: !inLine, line: null };
}

/** The whole blocks that `from`–`to` covers, when it leaves nothing of them out. */
function coveredBlocks(doc: PMNode, { from, to }: Words) {
  const range = doc.resolve(from).blockRange(doc.resolve(to));
  if (!range) return null;
  const rest =
    doc.textBetween(range.start, from, "", "x") +
    doc.textBetween(to, range.end, "", "x");
  return rest === "" ? range : null;
}

/* --- what ------------------------------------------------------------------------------------- */

/** The marks all of the words wear, or those a word typed beside them would. */
function marksAt(doc: PMNode, spot: Spot, side: string): readonly Mark[] {
  if (spot.from === spot.to) {
    const $pos = doc.resolve(spot.from);
    const node = side === "before" ? $pos.nodeAfter : $pos.nodeBefore;
    return (node?.marks ?? []).filter(
      (mark) => mark.type.spec.inclusive !== false,
    );
  }
  let common: readonly Mark[] | null = null;
  doc.nodesBetween(spot.from, spot.to, (node) => {
    if (!node.isText) return;
    common = common
      ? common.filter((mark) => mark.isInSet(node.marks))
      : node.marks;
  });
  return (common ?? []).filter((mark) => !isGap(mark));
}

/** Words that take a gap's place are none any more. */
const isGap = (mark: Mark) =>
  mark.type.name === "link" && readGap(mark.attrs.href) !== null;

function parse(editor: Editor, markdown: string): Fragment {
  const { schema } = editor.state;
  const json = editor.markdown?.parse(markdown) as JSONContent | undefined;
  return Fragment.fromArray(
    (json?.content ?? []).map((node) => schema.nodeFromJSON(node)),
  );
}

/** The suggestion's `to` as what it will be in the document. */
function contentOf(
  editor: Editor,
  doc: PMNode,
  item: TextEditSuggestion,
  spot: Spot,
): Fragment {
  const { to } = item;
  if (!to) return Fragment.empty;
  const { schema } = doc.type;
  if (spot.block) {
    let blocks: Fragment;
    try {
      blocks = parse(editor, to);
    } catch {
      blocks = Fragment.from(
        schema.nodes.paragraph!.create(null, schema.text(to)),
      );
    }
    return (spot.line && linesOf(spot.line, blocks)) ?? blocks;
  }
  const $from = doc.resolve(spot.from);
  if ($from.parent.type.spec.code) return Fragment.from(schema.text(to));
  // A line's Markdown. Text that would start a list or a heading ("1. January") is only text here,
  // and the spaces at its ends count.
  let inline = Fragment.from(schema.text(to));
  const words = to.trim();
  if (words) {
    try {
      const [only, ...more] = parse(editor, words).content;
      if (only?.type.name === "paragraph" && more.length === 0) {
        const lead = to.slice(0, to.length - to.trimStart().length);
        const tail = to.slice(to.trimEnd().length);
        inline = Fragment.from(lead ? schema.text(lead) : null)
          .append(only.content)
          .append(Fragment.from(tail ? schema.text(tail) : null));
      }
    } catch {
      // Not Markdown the document can hold: its characters.
    }
  }
  const styled = inline.content.some((node) => node.marks.length > 0);
  if (styled) return inline;
  const marks = marksAt(doc, spot, wordsOf(item).side);
  return Fragment.fromArray(inline.content.map((node) => node.mark(marks)));
}

/** Beyond this many pairs of words two texts are compared step by step, not as a whole. */
const MOST_PAIRS = 250_000;
/** How many words ahead such a step looks for the next one both have. */
const MOST_AHEAD = 60;

/** The stretches of `old` and `next` between the words both have, in order; `at` is the place in `next`. */
export function changesOf(old: string, next: string) {
  const a = [...old.matchAll(/\S+/g)];
  const b = [...next.matchAll(/\S+/g)];
  const changes: { from: number; to: number; at: number; words: string }[] = [];
  let from = 0;
  let at = 0;
  const change = (to: number, end: number) => {
    const words = next.slice(at, end);
    if (old.slice(from, to) !== words) changes.push({ from, to, at, words });
  };
  const same = (i: number, j: number) => a[i]![0] === b[j]![0];
  const both = (i: number, j: number) => {
    change(a[i]!.index, b[j]!.index);
    from = a[i]!.index + a[i]![0].length;
    at = b[j]!.index + b[j]![0].length;
  };
  // The words both begin with, and those both end with: only then what is between them.
  let first = 0;
  while (first < Math.min(a.length, b.length) && same(first, first)) first += 1;
  let [m, n] = [a.length, b.length];
  while (m > first && n > first && same(m - 1, n - 1)) [m, n] = [m - 1, n - 1];
  for (let i = 0; i < first; i++) both(i, i);
  if ((m - first) * (n - first) <= MOST_PAIRS) {
    // The longest run of words they share, from the end back.
    const width = n - first + 1;
    const most = new Uint16Array((m - first + 1) * width);
    const cell = (i: number, j: number) => (i - first) * width + j - first;
    for (let i = m - 1; i >= first; i--)
      for (let j = n - 1; j >= first; j--)
        most[cell(i, j)] = same(i, j)
          ? most[cell(i + 1, j + 1)]! + 1
          : Math.max(most[cell(i + 1, j)]!, most[cell(i, j + 1)]!);
    for (let i = first, j = first; i < m && j < n;) {
      if (same(i, j)) both(i++, j++);
      else if (most[cell(i + 1, j)]! >= most[cell(i, j + 1)]!) i += 1;
      else j += 1;
    }
  } else {
    for (let i = first, j = first; i < m && j < n;) {
      if (same(i, j)) both(i++, j++);
      else {
        let ahead = 1;
        let skip = -1;
        for (; ahead <= MOST_AHEAD && skip < 0; ahead++)
          for (let a = 0; a <= ahead && skip < 0; a++)
            if (i + a < m && j + ahead - a < n && same(i + a, j + ahead - a))
              skip = a;
        if (skip < 0) break;
        i += skip;
        j += ahead - 1 - skip;
      }
    }
  }
  for (let left = a.length - m; left > 0; left--)
    both(a.length - left, b.length - left);
  change(old.length, next.length);
  return changes;
}

/**
 * New words for old ones in a line, changing only the letters that differ: what someone made bold or
 * linked in the rest of them stays. False when one of the two is more than plain words.
 */
function writeLetters(
  tr: Transform,
  { from, to }: Spot,
  next: Fragment,
): boolean {
  const { doc } = tr;
  let simple = next.content.every((node) => node.isText);
  doc.nodesBetween(from, to, (node) => {
    if (node.isInline && (!node.isText || node.marks.some(isGap)))
      simple = false;
  });
  const [first, ...others] = next.content;
  if (!simple || !first) return false;
  if (others.some((node) => !first.sameMarkup(node))) return false;
  const text = doc.textBetween(from, to);
  // From the end back, so that the places before stay where they are.
  for (const change of changesOf(
    text,
    next.textBetween(0, next.size),
  ).reverse())
    writeChange(tr, doc, from, text.slice(change.from, change.to), change);
  return true;
}

/** One stretch of it: `old` stands at `from + change.from`. */
function writeChange(
  tr: Transform,
  doc: PMNode,
  from: number,
  old: string,
  change: { from: number; to: number; words: string },
) {
  const { words } = change;
  const most = Math.min(old.length, words.length);
  let start = 0;
  while (start < most && old[start] === words[start]) start += 1;
  let end = 0;
  while (
    end < most - start &&
    old[old.length - 1 - end] === words[words.length - 1 - end]
  )
    end += 1;
  // Never between the two halves of one sign.
  if (/[\uD800-\uDBFF]/.test(old[start - 1] ?? "")) start -= 1;
  if (/[\uDC00-\uDFFF]/.test(old[old.length - end] ?? "")) end -= 1;
  const spot = {
    from: from + change.from + start,
    to: from + change.to - end,
    block: false,
    line: null,
  };
  const fresh = words.slice(start, words.length - end);
  if (!fresh) tr.delete(spot.from, spot.to);
  else {
    const marks = marksAt(doc, spot, spot.from > from ? "after" : "before");
    tr.replaceWith(spot.from, spot.to, doc.type.schema.text(fresh, marks));
  }
}

/** Whether the new words bring a look of their own (`**bold**`, a link). */
function isStyled(editor: Editor, { to }: TextEditSuggestion): boolean {
  let styled = false;
  try {
    parse(editor, to?.trim() ?? "").descendants((node) => {
      if (node.marks.length > 0) styled = true;
      return !styled;
    });
  } catch {
    // Only its characters.
  }
  return styled;
}

/** Blocks as lines of a list: a list gives its own, a paragraph is one; null when one can't be. */
function linesOf(type: NodeType, blocks: Fragment): Fragment | null {
  const lines: PMNode[] = [];
  for (const block of blocks.content) {
    const inside = /^(bulletList|orderedList|taskList)$/.test(block.type.name)
      ? block.content.content.map((line) => ({
          content: line.content,
          attrs: line.type === type ? line.attrs : null,
        }))
      : [{ content: Fragment.from(block), attrs: null }];
    for (const { content, attrs } of inside) {
      if (!type.validContent(content)) return null;
      lines.push(type.create(attrs, content));
    }
  }
  return Fragment.fromArray(lines);
}

/* --- drawing ---------------------------------------------------------------------------------- */

// On paper the text is what it is without any suggestion. Prose strikes every `del`: hence `&&`.
const OLD_CLASS =
  "text-muted-foreground line-through print:text-inherit print:[&&]:no-underline in-data-copying:[&&]:no-underline";
const OLD_HIDDEN_CLASS = "not-print:not-in-data-copying:hidden";
/** While someone else writes it: no colour of its own, and nothing to press. */
const KEEPING_CLASS = "opacity-60";
// The ground covers the whole line's height, not only the letters.
const NEW_CLASS =
  "rounded-mark bg-tag-purple/14 box-decoration-clone py-[calc((1lh_-_1.29em)/2)] text-foreground";
const NEW_ACTIVE_CLASS = "bg-tag-purple/18 dark:bg-tag-purple/12";
const UNSURE_CLASS =
  "underline decoration-tag-purple decoration-dotted decoration-2 underline-offset-4";
/** The words while their new ones are made: the working shimmer, in the suggestions' own ink. */
const WORKING_CLASS =
  "text-working [--color-foreground:var(--tag-purple-text)]";
const MARK_CLASS =
  "underline decoration-2 underline-offset-4 print:no-underline";
const MARK_HUE = {
  red: {
    line: "decoration-tag-red-text",
    active: "rounded-mark bg-tag-red-subtle",
  },
  blue: {
    line: "decoration-tag-blue-text",
    active: "rounded-mark bg-tag-blue-subtle",
  },
  gray: {
    line: "decoration-muted-foreground",
    active: "rounded-mark bg-state-selected",
  },
  orange: {
    line: "decoration-tag-orange-text",
    active: "rounded-mark bg-tag-orange-subtle",
  },
  purple: {
    line: "decoration-tag-purple-text",
    active: "rounded-mark bg-tag-purple-subtle",
  },
} as const;

/** One word every 50 ms, and never more than this for all of them. */
const WORD_GAP_MS = 50;
const ARRIVAL_MS = 1500;
/** Longer than a word takes to come (`--duration-stream-word`). */
const WORD_MS = 200;

/**
 * Splits the words in `grounds` so they come one after the other, each with its piece of the ground.
 * `born` says when each one came, so a text that grows, or is drawn again, goes on where it was.
 */
function arrive(grounds: HTMLElement[], tint: string, born: number[]) {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const now = performance.now();
  const texts = grounds.map((ground) => {
    const walker = document.createTreeWalker(ground, NodeFilter.SHOW_TEXT);
    const found: Text[] = [];
    while (walker.nextNode()) {
      const text = walker.currentNode as Text;
      if (!text.parentElement?.closest(".sr-only")) found.push(text);
    }
    return found;
  });
  const words = texts
    .flat()
    .flatMap((node) => node.data.match(/\S+/g) ?? []).length;
  const gap = Math.min(WORD_GAP_MS, ARRIVAL_MS / Math.max(1, words));
  let index = 0;
  grounds.forEach((ground, at) => {
    const spans: HTMLElement[] = [];
    const parts = texts[at]!.map((node) =>
      (node.data.match(/\s*\S+\s*|\s+/g) ?? []).map((part) => {
        if (part.trim()) {
          born[index] ??= Math.max(now, (born[index - 1] ?? now - gap) + gap);
          index += 1;
        }
        const word = document.createElement("span");
        word.className = cn(
          "animate-in fade-in-0 fill-mode-both duration-(--duration-stream-word) ease-enter",
          tint,
        );
        const start = born[Math.max(0, index - 1)] ?? now;
        word.style.animationDelay = `${Math.round(start - now)}ms`;
        word.textContent = part;
        spans.push(word);
        return word;
      }),
    );
    const last = spans.at(-1);
    if (!last || (born[index - 1] ?? now) + WORD_MS < now) return;
    texts[at]!.forEach((node, each) => node.replaceWith(...parts[each]!));
    ground.style.backgroundColor = "transparent";
    // All here: plain text on one ground again.
    last.addEventListener("animationend", () => {
      for (const span of spans) span.replaceWith(...span.childNodes);
      ground.normalize();
      ground.style.removeProperty("background-color");
    });
  });
}

/** Words of the new text to check, each under a dotted blue line, as Proofread marks its finds. */
const CHECK_CLASS =
  "underline decoration-tag-blue-text decoration-dotted decoration-2 underline-offset-4";

/** Wraps every place `phrases` stand in `root`'s text (within one text node) in a check mark. */
function markToCheck(root: HTMLElement, phrases: readonly string[]) {
  const wanted = phrases.map((phrase) => phrase.trim()).filter(Boolean);
  if (wanted.length === 0) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode())
    if (!(node.parentElement?.classList.contains("sr-only") ?? false))
      texts.push(node as Text);
  for (const text of texts) {
    let rest: Text | null = text;
    while (rest) {
      const data: string = rest.data;
      let at = -1;
      let phrase = "";
      for (const each of wanted) {
        const found = data.indexOf(each);
        if (found >= 0 && (at < 0 || found < at)) {
          at = found;
          phrase = each;
        }
      }
      if (at < 0) break;
      const hit: Text = rest.splitText(at);
      rest = hit.splitText(phrase.length);
      const mark = document.createElement("span");
      mark.dataset.slot = "text-edit-suggestion-check";
      mark.className = CHECK_CLASS;
      hit.replaceWith(mark);
      mark.append(hit);
    }
  }
}

const hidden = (text: string) => {
  const span = document.createElement("span");
  span.className = "sr-only";
  span.textContent = text;
  return span;
};

/** How a suggestion reads aloud: what it does, and how certain it is. */
function sentenceOf(item: TextEditSuggestion, old: string): string {
  const words = squash(old);
  const next = squash(item.to ?? "");
  const what =
    item.to === undefined
      ? `“${words}”`
      : !words
        ? `Add “${next}”`
        : !next
          ? `Delete “${words}”`
          : `Change “${words}” to “${next}”`;
  return item.sure === "guess" ? `${what}, a guess` : what;
}

function newWords(
  item: TextEditSuggestion,
  node: PMNode | Fragment,
  view: EditorView,
  options: {
    active: boolean;
    keeping: boolean;
    born: number[];
    open: () => void;
  },
): HTMLElement {
  const serializer = DOMSerializer.fromSchema(view.state.schema);
  const ground = cn(
    NEW_CLASS,
    options.active && NEW_ACTIVE_CLASS,
    options.keeping && KEEPING_CLASS,
    item.sure && item.sure !== "yes" && UNSURE_CLASS,
  );
  let root: HTMLElement;
  const grounds: HTMLElement[] = [];
  if (node instanceof Fragment) {
    root = document.createElement("ins");
    root.className = cn("no-underline", ground);
    grounds.push(root);
    root.append(hidden("Suggested: "), serializer.serializeFragment(node));
  } else {
    const drawn = serializer.serializeNode(node) as HTMLElement;
    // A list line stays a child of its list; any other block stands in an `ins` of its own.
    if (drawn.tagName === "LI") root = drawn;
    else {
      root = document.createElement("ins");
      root.className = "block no-underline";
      root.append(drawn);
    }
    // The ground is the words', as wide as they are.
    const lines = root.querySelectorAll<HTMLElement>("p,h1,h2,h3,h4,summary");
    for (const line of lines) {
      const words = document.createElement("span");
      words.className = ground;
      words.append(...line.childNodes);
      line.append(words);
      grounds.push(words);
    }
    (lines[0]?.firstChild ?? root).before(hidden("Suggested: "));
  }
  if (item.check?.length) markToCheck(root, item.check);
  arrive(
    grounds,
    options.active ? NEW_ACTIVE_CLASS : "bg-tag-purple-subtle",
    options.born,
  );
  root.contentEditable = "false";
  root.dataset.slot = "text-edit-suggestion-new";
  root.dataset.suggestion = item.id;
  if (options.active) root.dataset.active = "";
  root.classList.add(
    "cursor-pointer",
    "select-none",
    "print:hidden",
    "in-data-copying:hidden",
  );
  // The caret stays where it is.
  root.addEventListener("mousedown", (event) => event.preventDefault());
  root.addEventListener("click", (event) => {
    event.preventDefault();
    options.open();
  });
  return root;
}

function decorate(
  doc: PMNode,
  { items, active }: Pick<SuggestionState, "items" | "active">,
  runtime: TextEditSuggestionRuntime,
  born: Map<string, number[]>,
  editable: boolean,
): DecorationSet {
  const drawn: Decoration[] = [];
  for (const tracked of items) {
    const { item, spot, content, keeping } = tracked;
    if (!spot || tracked.answered) continue;
    const { id } = item;
    const on = id === active;
    const mark = isMark(item);
    const hue = MARK_HUE[item.hue ?? "purple"];
    if (spot.from < spot.to) {
      const working = item.state === "working";
      const alone = item.show === "new" && !working;
      const attrs = {
        nodeName: mark || working ? "span" : "del",
        "data-slot": "text-edit-suggestion-old",
        "data-suggestion": id,
        ...(on ? { "data-active": "" } : {}),
        class: cn(
          "cursor-pointer",
          keeping && KEEPING_CLASS,
          working
            ? WORKING_CLASS
            : mark
              ? cn(
                  MARK_CLASS,
                  hue.line,
                  item.sure && item.sure !== "yes" && "decoration-dotted",
                  on && hue.active,
                )
              : alone
                ? OLD_HIDDEN_CLASS
                : OLD_CLASS,
        ),
      };
      drawn.push(Decoration.inline(spot.from, spot.to, attrs, { id }));
      // A document that is only read: its first words are the tab stop, as a comment's are.
      const start = editable ? null : firstText(doc, spot);
      if (start)
        drawn.push(
          Decoration.inline(start.from, start.to, {
            role: "button",
            tabindex: "0",
            "aria-label": [sentenceOf(item, reads(doc, spot)), item.why]
              .filter(Boolean)
              .join(". "),
          }),
        );
      // Whole blocks go with their words, not as empty lines.
      const whole = alone && spot.block ? coveredBlocks(doc, spot) : null;
      if (whole)
        whole.parent.forEach((node, offset, index) => {
          if (index < whole.startIndex || index >= whole.endIndex) return;
          const pos =
            whole.start - offsetOf(whole.parent, whole.startIndex) + offset;
          drawn.push(
            Decoration.node(pos, pos + node.nodeSize, {
              class: OLD_HIDDEN_CLASS,
            }),
          );
        });
    }
    if (mark || !content || content.size === 0) continue;
    const at = spot.block
      ? spot.from < spot.to
        ? doc.resolve(spot.from).blockRange(doc.resolve(spot.to))!.end
        : spot.from
      : spot.to;
    let words = born.get(id);
    if (!words) born.set(id, (words = []));
    const pieces: (PMNode | Fragment)[] = spot.block
      ? [...content.content]
      : [content];
    // The old and the new words side by side: a space between them, which a line may break at.
    if (spot.from < spot.to && item.show !== "new" && !spot.block)
      drawn.push(
        Decoration.widget(
          at,
          () => {
            const space = document.createElement("span");
            space.className = "print:hidden in-data-copying:hidden";
            space.textContent = " ";
            return space;
          },
          {
            key: `suggestion:${id}:space`,
            side: -2,
            marks: [],
            ignoreSelection: true,
          },
        ),
      );
    pieces.forEach((piece, index) => {
      drawn.push(
        Decoration.widget(
          at,
          (view) =>
            newWords(item, piece, view, {
              active: on,
              keeping,
              born: words,
              open: () => runtime.open(id, false),
            }),
          {
            id,
            key: `suggestion:${id}:${index}:${on ? 1 : 0}:${keeping ? 1 : 0}:${item.sure ?? ""}:${item.check?.join("\u0001") ?? ""}:${item.to}`,
            // Before a caret at the words' end: what is typed there comes after them.
            side: -1 + index / 1000,
            marks: [],
            ignoreSelection: true,
            stopEvent: () => true,
          },
        ),
      );
    });
  }
  return DecorationSet.create(doc, drawn);
}

/** The first run of text in a range. */
function firstText(doc: PMNode, { from, to }: Words): Words | null {
  let found: Words | null = null;
  doc.nodesBetween(from, to, (node, pos) => {
    if (!found && node.isText)
      found = {
        from: Math.max(pos, from),
        to: Math.min(pos + node.nodeSize, to),
      };
    return !found;
  });
  return found;
}

function offsetOf(parent: PMNode, index: number): number {
  let offset = 0;
  for (let i = 0; i < index; i++) offset += parent.child(i).nodeSize;
  return offset;
}

/**
 * Where words are in a document put in another one's place as a whole (a new `value`): all before or
 * all after the stretch that differs. In it, or where either could be meant, they are gone (null);
 * undefined for any other change.
 */
function throughNewDocument(
  { before, doc, steps }: Transaction,
  { from, to }: Words,
): Words | null | undefined {
  let whole = false;
  steps[0]?.getMap().forEach((start, end) => {
    if (start === 0 && end === before.content.size) whole = true;
  });
  if (!whole || steps.length > 1) return undefined;
  const start = before.content.findDiffStart(doc.content);
  const end = before.content.findDiffEnd(doc.content);
  if (start === null || !end) return { from, to };
  const moved = end.b - end.a;
  // The same words on both sides of what came or went: either of them could be the one that stayed.
  const either = Math.max(0, start - Math.min(end.a, end.b));
  if (to <= start - either) return { from, to };
  return from >= end.a + either ? { from: from + moved, to: to + moved } : null;
}

/* --- the plugin ------------------------------------------------------------------------------- */

/**
 * The editor's suggested changes: what `TextEdit`'s `suggestions` draws, and how a suggestion's
 * words are followed.
 *
 * @example
 * const extension = textEditSuggestions({ open, locate, read, rebuilt });
 */
export function textEditSuggestions(runtime: TextEditSuggestionRuntime) {
  return Extension.create({
    name: "textEditSuggestions",
    addKeyboardShortcuts() {
      return {
        "Alt-Enter": () => {
          const { state } = this.editor;
          const { from } = state.selection;
          const at = KEY.getState(state)?.items.find(
            ({ spot, answered }) =>
              spot && !answered && from >= spot.from && from <= spot.to,
          );
          if (!at) return false;
          runtime.open(at.item.id, true);
          return true;
        },
      };
    },
    addProseMirrorPlugins() {
      const { editor } = this;
      const born = new Map<string, number[]>();

      /** Finds the words of a suggestion that has none yet. */
      const find = (tracked: Tracked, state: EditorState): Tracked => {
        const { words } = wordsOf(tracked.item);
        if (!words || (tracked.settled && !words.blockId)) return tracked;
        const { doc } = state;
        const settled = doc.textContent !== "" || doc.childCount > 1;
        const lost = { ...tracked, words: null, refs: null, settled };
        if (!words.quote) return lost;
        const found = runtime.locate(
          state,
          { start: -1, end: -1, prefix: "", suffix: "", ...words },
          words.blockId,
        );
        if (!found) return lost;
        // Its own words, unless a name in them reads differently to this person.
        let named = false;
        doc.nodesBetween(found.from, found.to, (node) => {
          if (node.type.name === "mention") named = true;
        });
        const old = tracked.item.from;
        // A name is stored one way and shown another (a shared page stores none): the words
        // still read as picked one of those two ways, or a colleague changed them meanwhile and
        // Keep would write over that change.
        const now = squash(reads(doc, found));
        const quote = squash(words.quote);
        const changed = named
          ? now !== quote &&
            (!runtime.display ||
              squash(runtime.display(state, found)) !== quote)
          : now !== quote;
        const expected = changed
          ? words.quote
          : old !== undefined &&
              !named &&
              wordsOf(tracked.item).side === "instead"
            ? old
            : reads(doc, found);
        return {
          ...tracked,
          words: { from: found.from, to: found.to },
          refs: found.refs,
          expected,
          size: found.to - found.from,
          settled: true,
        };
      };

      /** Where its words are after a change. */
      const follow = (
        tracked: Tracked,
        tr: Transaction,
        state: EditorState,
      ) => {
        const { words, refs } = tracked;
        if (refs && runtime.rebuilt(tr))
          return {
            ...tracked,
            words: back(state.doc, tracked, runtime.read(state, refs)),
          };
        if (!words) return tracked;
        // Words that read differently take in what comes to their edges: an undo puts it there.
        const lost = tracked.spot === null;
        const put =
          lost && isHistoryTransaction(tr)
            ? undefined
            : throughNewDocument(tr, words);
        if (put) return { ...tracked, words: put };
        const a = tr.mapping.map(words.from, lost ? -1 : 1);
        const b = tr.mapping.map(words.to, lost ? 1 : -1);
        const from = Math.min(a, b);
        // Gone with the old document: not all of the new one, should that read the same.
        const to = put === null ? from : Math.max(a, b);
        return { ...tracked, words: { from, to } };
      };

      /** Words that were deleted and came back are new ones, right beside the place the old ones left. */
      const back = (doc: PMNode, tracked: Tracked, words: Words | null) => {
        const { expected, size } = tracked;
        if (!words || words.from < words.to || !expected) return words;
        const at = words.from;
        return (
          [
            { from: at - size, to: at },
            { from: at, to: at + size },
          ].find(
            (each) =>
              each.from >= 0 &&
              each.to <= doc.content.size &&
              reads(doc, each) === expected,
          ) ?? words
        );
      };

      /** Its place and content in this document; no place when its words are not there. */
      const place = (tracked: Tracked, doc: PMNode): Tracked => {
        const { words, expected, item } = tracked;
        const here =
          wordsOf(item).words === null ||
          (words !== null &&
            words.from < words.to &&
            squash(reads(doc, words)) === squash(expected ?? ""));
        const spot = here && !tracked.unfit ? spotOf(doc, tracked) : null;
        let content: Fragment | null = null;
        if (spot && item.to !== undefined) {
          const before = tracked.spot;
          content =
            tracked.content &&
            before?.block === spot.block &&
            before.line === spot.line
              ? tracked.content
              : contentOf(editor, doc, item, spot);
        }
        return { ...tracked, spot, content };
      };

      return [
        new Plugin<SuggestionState>({
          key: KEY,
          state: {
            init: () => ({
              items: [],
              active: null,
              decorations: DecorationSet.empty,
            }),
            apply(tr, previous, _old, state) {
              const meta = tr.getMeta(KEY) as SuggestionMeta | undefined;
              if (!meta && (!tr.docChanged || previous.items.length === 0))
                return previous;
              let { items, active } = previous;
              if (tr.docChanged)
                items = items.map((tracked) =>
                  place(find(follow(tracked, tr, state), state), state.doc),
                );
              if (meta?.type === "set") {
                const before = new Map(
                  items.map((each) => [each.item.id, each]),
                );
                items = meta.items.map((item) => {
                  const known = before.get(item.id);
                  const key = keyOf(item);
                  // Asked for, until the host takes it away or gives it back as refused.
                  if (known?.key === key)
                    return {
                      ...known,
                      item,
                      keeping:
                        known.keeping &&
                        (item === known.item || item.refused === undefined),
                    };
                  const same =
                    known && placeKeyOf(known.item) === placeKeyOf(item);
                  // Other new words for the same old ones ("Try again") start from their first.
                  if (known && !item.to?.startsWith(known.item.to ?? ""))
                    born.delete(item.id);
                  return place(
                    find(
                      {
                        item,
                        key,
                        words: same ? known.words : null,
                        refs: same ? known.refs : null,
                        expected: same ? known.expected : null,
                        size: same ? known.size : 0,
                        settled: same ? known.settled : false,
                        answered: false,
                        keeping: false,
                        unfit: false,
                        spot: null,
                        content: null,
                      },
                      state,
                    ),
                    state.doc,
                  );
                });
                for (const id of born.keys())
                  if (!items.some((each) => each.item.id === id))
                    born.delete(id);
              } else if (meta?.type === "active") active = meta.id;
              else if (meta?.type === "answered") {
                const ids = new Set(meta.ids);
                const unfit = new Set(meta.unfit);
                items = items.map((each) =>
                  ids.has(each.item.id)
                    ? { ...each, answered: true }
                    : unfit.has(each.item.id)
                      ? { ...each, unfit: true, spot: null, content: null }
                      : each,
                );
              } else if (meta?.type === "keeping") {
                const ids = new Set(meta.ids);
                items = items.map((each) =>
                  ids.has(each.item.id) ? { ...each, keeping: true } : each,
                );
              }
              return {
                items,
                active,
                decorations: decorate(
                  state.doc,
                  { items, active },
                  runtime,
                  born,
                  editor.isEditable,
                ),
              };
            },
          },
          view: (view) => {
            // A copy that began outside the text is the browser's own, of what it shows: for that moment
            // it shows the text without its suggestions.
            const page = view.dom.ownerDocument;
            const copy = () => {
              if (!page.getSelection()?.containsNode(view.dom, true)) return;
              view.dom.dataset.copying = "";
              setTimeout(() => delete view.dom.dataset.copying);
            };
            page.addEventListener("copy", copy, true);
            return {
              destroy: () => page.removeEventListener("copy", copy, true),
            };
          },
          props: {
            decorations: (state) => KEY.getState(state)?.decorations,
            handleDOMEvents: {
              click: (_view, event) => {
                const id = suggestionOf(event.target);
                if (id) runtime.open(id, false);
                return false;
              },
              keydown: (view, event) => {
                if (
                  view.editable ||
                  (event.key !== "Enter" && event.key !== " ")
                )
                  return false;
                const id = suggestionOf(event.target);
                if (!id) return false;
                event.preventDefault();
                runtime.open(id, true);
                return true;
              },
            },
          },
        }),
      ];
    },
  });
}

const suggestionOf = (target: EventTarget | null) =>
  target instanceof Element
    ? (target.closest("[data-suggestion]")?.getAttribute("data-suggestion") ??
      null)
    : null;

/* --- what the editor calls -------------------------------------------------------------------- */

const quiet = (editor: Editor, meta: SuggestionMeta) =>
  editor.view.dispatch(
    editor.state.tr.setMeta(KEY, meta).setMeta("addToHistory", false),
  );

/** Hands the host's list to the plugin. */
export const setSuggestionsIn = (
  editor: Editor,
  items: readonly TextEditSuggestion[],
) => quiet(editor, { type: "set", items });

/** Makes one suggestion stand out. */
export const setActiveSuggestionIn = (editor: Editor, id: string | null) => {
  if ((KEY.getState(editor.state)?.active ?? null) !== id)
    quiet(editor, { type: "active", id });
};

/** The suggestions on show, from the top of the document to its end, and those whose words are gone. */
export function suggestionsIn(state: EditorState): {
  live: TextEditSuggestion[];
  gone: string[];
} {
  const items = (KEY.getState(state)?.items ?? []).filter(
    (each) => !each.answered,
  );
  return {
    live: items
      .filter((each) => each.spot)
      .sort((a, b) => a.spot!.from - b.spot!.from)
      .map((each) => each.item),
    gone: items
      // One that is being kept went because it was written.
      .filter((each) => !each.spot && each.settled && !each.keeping)
      .map((each) => each.item.id),
  };
}

/** The suggestions someone was asked to write and hasn't answered yet. */
export const suggestionsKeepingIn = (state: EditorState): string[] =>
  (KEY.getState(state)?.items ?? [])
    .filter((each) => each.keeping)
    .map((each) => each.item.id);

/** Whether someone was asked to write a suggestion and hasn't answered yet. */
export const suggestionKeepingIn = (state: EditorState, id: string) =>
  KEY.getState(state)?.items.some(
    (each) => each.item.id === id && each.keeping,
  ) ?? false;

/** Where a suggestion's words are; null when it is not on show. */
export const suggestionRangeIn = (state: EditorState, id: string) =>
  KEY.getState(state)?.items.find(
    (each) => each.item.id === id && !each.answered,
  )?.spot ?? null;

/** `free`: how far to the left the text is no other suggestion's. */
function write(
  tr: Transform,
  spot: Spot,
  next: Fragment,
  letters: boolean,
  free: number,
) {
  const { doc } = tr;
  const { from, to } = spot;
  if (from === to) {
    if (next.size > 0) tr.insert(from, next);
    return;
  }
  if (next.size === 0) {
    const $from = doc.resolve(from);
    if (coveredBlocks(doc, spot) || !$from.sameParent(doc.resolve(to))) {
      tr.deleteRange(from, to);
      return;
    }
    // One of the two spaces around a deleted word goes with it; at a line's start, the one after it.
    const { parent } = $from;
    const start = $from.start();
    const end = start + parent.content.size;
    const space = (pos: number) =>
      pos >= start &&
      pos < end &&
      parent.textBetween(pos - start, pos - start + 1, undefined, "x") === " ";
    const before = space(from - 1) && (to === end || space(to));
    if (before && from > free) tr.delete(from - 1, to);
    else tr.delete(from, (before || from === start) && space(to) ? to + 1 : to);
    return;
  }
  if (!spot.block) {
    if (!letters || !writeLetters(tr, spot, next))
      tr.replaceWith(from, to, next);
    return;
  }
  // Whole blocks for whole blocks, as far out as their container takes the new ones.
  const covered = coveredBlocks(doc, spot);
  if (covered) {
    const $at = doc.resolve(covered.start);
    let { startIndex, endIndex, start, end } = covered;
    for (let depth = covered.depth; depth >= 0; depth--) {
      const parent = $at.node(depth);
      if (parent.canReplace(startIndex, endIndex, next)) {
        tr.replaceWith(start, end, next);
        return;
      }
      if (startIndex > 0 || endIndex < parent.childCount || depth === 0) break;
      start = $at.before(depth);
      end = $at.after(depth);
      startIndex = $at.index(depth - 1);
      endIndex = startIndex + 1;
    }
  }
  const open = (node: PMNode | null) => (node?.isTextblock ? 1 : 0);
  tr.replaceRange(
    from,
    to,
    new Slice(next, open(next.firstChild), open(next.lastChild)),
  );
}

/** Whether the document holds, with every word outside the place still there and in its order. */
function leftAlone(before: PMNode, after: PMNode, { from, to }: Words) {
  // Blocks a change didn't touch are the very same ones.
  const most = Math.min(before.childCount, after.childCount);
  let first = 0;
  let start = 0;
  while (first < most && before.child(first) === after.child(first))
    start += before.child(first++).nodeSize;
  let last = 0;
  let rest = 0;
  while (
    last < most - first &&
    before.child(before.childCount - 1 - last) ===
      after.child(after.childCount - 1 - last)
  )
    rest += before.child(before.childCount - 1 - last++).nodeSize;
  for (let at = first; at < after.childCount - last; at++)
    after.child(at).check();
  start = Math.min(start, from);
  rest = Math.min(rest, before.content.size - to);
  const words = (doc: PMNode, a: number, b: number) =>
    spaceless(doc.textBetween(a, b, "\n", leafText));
  const text = words(after, start, after.content.size - rest);
  const head = words(before, start, from);
  const tail = words(before, to, before.content.size - rest);
  return (
    text.length >= head.length + tail.length &&
    text.startsWith(head) &&
    text.endsWith(tail)
  );
}

/** Those that can be kept now, from the end of the document to its start; without `ids`, no question. */
function chosenIn(
  state: EditorState,
  ids: readonly string[] | undefined,
  keeping = false,
) {
  const chosen = (KEY.getState(state)?.items ?? [])
    .map((each, index) => ({ each, index }))
    .filter(
      ({ each }) =>
        each.spot &&
        !each.answered &&
        each.keeping === keeping &&
        isReady(each.item) &&
        (ids ? ids.includes(each.item.id) : each.item.sure !== "unknown"),
    )
    // No place moves under the next one: at one place the words go before what comes in front of them.
    .sort(
      (a, b) =>
        b.each.spot!.from - a.each.spot!.from ||
        b.each.spot!.to - a.each.spot!.to ||
        b.index - a.index,
    );
  let floor = Infinity;
  return chosen.flatMap(({ each }) => {
    if (each.spot!.to > floor) return [];
    floor = each.spot!.from;
    return [each];
  });
}

/**
 * Writes suggestions into the document as one undo step and returns the ids it wrote. Without `ids`
 * it takes every one but the questions (`sure: "unknown"`). One that can't be written without touching
 * other words is left out, and is out of date from then on. `keeping` takes those someone else was
 * asked to write.
 */
export function keepSuggestionsIn(
  editor: Editor,
  ids: readonly string[] | undefined,
  ownStep: (view: EditorView, tr: Transaction) => void,
  keeping = false,
): string[] {
  if (!editor.isEditable) return [];
  const chosen = chosenIn(editor.state, ids, keeping);
  const { tr } = editor.state;
  const kept: string[] = [];
  const unfit: string[] = [];
  chosen.forEach(({ item, spot }, index) => {
    const attempt = new Transform(tr.doc);
    try {
      // As the words look now: someone may have made them bold since they were first drawn.
      const next = contentOf(editor, tr.doc, item, spot!);
      write(
        attempt,
        spot!,
        next,
        !isStyled(editor, item),
        chosen[index + 1]?.spot!.to ?? 0,
      );
      if (!leftAlone(tr.doc, attempt.doc, spot!)) throw new RangeError();
    } catch {
      unfit.push(item.id);
      return;
    }
    for (const step of attempt.steps) tr.step(step);
    kept.push(item.id);
  });
  if (kept.length === 0 && unfit.length === 0) return [];
  tr.setMeta(KEY, {
    type: "answered",
    ids: kept,
    unfit,
  } satisfies SuggestionMeta);
  if (kept.length > 0) ownStep(editor.view, tr);
  else editor.view.dispatch(tr.setMeta("addToHistory", false));
  return kept.reverse();
}

/**
 * Marks suggestions as being kept by someone else and returns their ids; the document is not touched.
 * They can't be pressed again until the host takes them away or refuses them.
 */
export function askSuggestionsIn(
  editor: Editor,
  ids: readonly string[] | undefined,
): string[] {
  if (!editor.isEditable) return [];
  const asked = chosenIn(editor.state, ids)
    .map(({ item }) => item.id)
    .reverse();
  if (asked.length > 0) quiet(editor, { type: "keeping", ids: asked });
  return asked;
}

/** Lets suggestions go and returns their ids; the document is not touched. */
export function undoSuggestionsIn(
  editor: Editor,
  ids: readonly string[] | undefined,
): string[] {
  const known = (KEY.getState(editor.state)?.items ?? [])
    .filter(
      (each) =>
        !each.answered && !each.keeping && (!ids || ids.includes(each.item.id)),
    )
    .map((each) => each.item.id);
  if (known.length > 0) quiet(editor, { type: "answered", ids: known });
  return known;
}

/* --- Keep and Undo ---------------------------------------------------------------------------- */

/** The capsule that Keep and Undo, and a gap's actions, stand in. */
export const SUGGESTION_SURFACE =
  "flex items-center gap-1 rounded-capsule border border-popover-border surface-popup bg-popover p-1 text-sm text-popover-foreground shadow-md corner-scope";

/** The part of the window the editor shows in: a scrolled panel cuts it. */
function windowOf(element: HTMLElement) {
  let top = 0;
  let bottom = window.innerHeight;
  for (let at = element.parentElement; at; at = at.parentElement) {
    if (!/auto|scroll|hidden|clip/.test(getComputedStyle(at).overflowY))
      continue;
    const rect = at.getBoundingClientRect();
    top = Math.max(top, rect.top);
    bottom = Math.min(bottom, rect.bottom);
  }
  return { top, bottom };
}

/**
 * Keeps a fixed part under what `selector` finds in the text, above it where there is no room, and
 * hidden while that is out of view. It follows typing, scrolling and the window.
 *
 * @example
 * usePlacedUnder(ref, editor, "[data-active]", { top: 0, bottom: 0 });
 */
export function usePlacedUnder(
  ref: React.RefObject<HTMLElement | null>,
  editor: Editor,
  selector: string,
  safeArea: { top: number; bottom: number },
  {
    gap = 6,
    phoneBar = false,
  }: {
    /** Px between the words and the part. */
    gap?: number;
    /** Below 640px wide it is a bar along the window's bottom, its full width, while in view. */
    phoneBar?: boolean;
  } = {},
) {
  const { top: safeTop, bottom: safeBottom } = safeArea;
  React.useLayoutEffect(() => {
    let frame = 0;
    const place = () => {
      frame = 0;
      const node = ref.current;
      if (!node || editor.isDestroyed) return;
      const rects = [...editor.view.dom.querySelectorAll(selector)].flatMap(
        (each) => [...each.getClientRects()].filter((rect) => rect.width > 0),
      );
      const seen = windowOf(editor.view.dom);
      const over = Math.max(seen.top, safeTop);
      const floor = window.innerHeight - safeBottom;
      const under = Math.min(seen.bottom, floor);
      const top = Math.min(...rects.map((rect) => rect.top));
      const bottom = Math.max(...rects.map((rect) => rect.bottom));
      const shown = rects.length > 0 && bottom > over && top < under;
      node.style.visibility = shown ? "" : "hidden";
      if (!shown) return;
      if (phoneBar && window.innerWidth < 640) {
        node.style.left = "14px";
        node.style.width = `${window.innerWidth - 28}px`;
        // Above the on-screen keyboard, which shrinks only the visual viewport.
        const viewport = window.visualViewport;
        const seenBottom = viewport
          ? viewport.offsetTop + viewport.height
          : window.innerHeight;
        node.style.top = `${Math.min(floor, seenBottom) - 8 - node.offsetHeight}px`;
        return;
      }
      node.style.removeProperty("width");
      const { offsetHeight: height, offsetWidth: width } = node;
      const left = Math.min(...rects.map((rect) => rect.left));
      // It floats over the page: the window is its room, not the box the text scrolls in.
      const below = bottom + gap + height <= floor - 8;
      node.style.left = `${Math.max(8, Math.min(left, window.innerWidth - width - 8))}px`;
      node.style.top = `${Math.max(safeTop + 8, below ? bottom + gap : top - gap - height)}px`;
    };
    // Once a frame: a transaction and the scroll it causes come together.
    const soon = () => {
      frame ||= requestAnimationFrame(place);
    };
    place();
    editor.on("transaction", soon);
    window.addEventListener("scroll", soon, true);
    window.addEventListener("resize", soon);
    const viewport = phoneBar ? window.visualViewport : null;
    viewport?.addEventListener("resize", soon);
    viewport?.addEventListener("scroll", soon);
    return () => {
      cancelAnimationFrame(frame);
      editor.off("transaction", soon);
      window.removeEventListener("scroll", soon, true);
      window.removeEventListener("resize", soon);
      viewport?.removeEventListener("resize", soon);
      viewport?.removeEventListener("scroll", soon);
    };
  }, [ref, editor, selector, safeTop, safeBottom, gap, phoneBar]);
}

/** Props of `TextEditSuggestionCapsule`. */
export interface TextEditSuggestionCapsuleProps {
  /** The editor the suggestion is drawn in. */
  editor: Editor;
  /** The open suggestion. */
  suggestion: TextEditSuggestion;
  /** Set when it was opened from the keyboard: Keep takes the focus. */
  focus: number;
  /** Px to keep free at the window's top and bottom. */
  safeArea: { top: number; bottom: number };
  /**
   * The host's own buttons. With them the bar ends in Undo and Keep; alone it is Keep, then Undo.
   * @default undefined
   */
  actions?: React.ReactNode;
  /** Keep or Undo was pressed; `focus` when that was with the keyboard. */
  onAnswer: (answer: "keep" | "undo", focus: boolean) => void;
  /** Escape: back to the text. */
  onClose: () => void;
  /** The focus went somewhere else. */
  onLeave: (next: EventTarget | null) => void;
}

/**
 * The open suggestion's Keep and Undo, under its words. Tab and the arrows move through it, Escape
 * goes back to the text; answered from the keyboard, it moves on to the next one.
 *
 * @example
 * <TextEditSuggestionCapsule editor={editor} suggestion={open} focus={0} safeArea={safe} onAnswer={answer} onClose={close} onLeave={leave} />
 */
export function TextEditSuggestionCapsule({
  editor,
  suggestion,
  focus,
  safeArea,
  actions,
  onAnswer,
  onClose,
  onLeave,
}: TextEditSuggestionCapsuleProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const first = React.useRef<HTMLButtonElement>(null);
  const openLink = useOpenLink();
  const { id, why, source, sure, refused, asked = false } = suggestion;
  const writes = isReady(suggestion);
  // Its words are still being made or still coming: the bar offers Stop, nothing else.
  const coming =
    asked &&
    (suggestion.state === "working" || suggestion.state === "arriving");
  const keeping = useEditorState({
    editor,
    selector: ({ editor: ed }) => suggestionKeepingIn(ed.state, id),
  });
  usePlacedUnder(
    ref,
    editor,
    `[data-suggestion="${CSS.escape(id)}"]`,
    safeArea,
    asked ? { gap: 13, phoneBar: true } : undefined,
  );

  React.useEffect(() => {
    if (focus > 0) first.current?.focus();
  }, [focus, id]);

  const range = suggestionRangeIn(editor.state, id);
  const old = range ? reads(editor.state.doc, range) : "";
  // Enter and Space press a button as a click without a pointer: `detail` is 0.
  const answer = (what: "keep" | "undo") => (event: React.MouseEvent) =>
    onAnswer(what, event.detail === 0);

  const keep = writes ? (
    <Toolbar.Button
      ref={first}
      disabled={keeping}
      render={
        <Button
          size={asked ? "lg" : "default"}
          className={cn(asked && "max-sm:h-11")}
          onClick={answer("keep")}
        />
      }
    >
      Keep
    </Toolbar.Button>
  ) : null;
  const undo = (
    <Toolbar.Button
      ref={writes ? undefined : first}
      disabled={keeping}
      render={
        <Button
          variant="secondary"
          size={asked ? "lg" : "default"}
          className={cn(asked && "max-sm:h-11")}
          onClick={answer("undo")}
        />
      }
    >
      {coming ? "Stop" : writes ? "Undo" : "Leave it"}
    </Toolbar.Button>
  );

  return (
    <Toolbar.Root
      ref={ref}
      data-slot="text-edit-suggestion"
      aria-busy={keeping || undefined}
      aria-label={[
        sentenceOf(suggestion, old),
        !keeping && refused,
        why,
        source?.label,
      ]
        .filter(Boolean)
        .join(". ")}
      style={{ position: "fixed" }}
      // A press keeps the caret where it is.
      onMouseDown={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node)) return;
        if (document.hasFocus()) onLeave(event.relatedTarget);
      }}
      className={cn(
        SUGGESTION_SURFACE,
        "z-50 max-w-[calc(100vw-1rem)] animate-in duration-quick ease-enter fade-in-0 print:hidden",
        asked && "p-1.25 shadow-lg",
      )}
    >
      <span
        className={cn(
          "flex min-w-0 items-center gap-1.5 ps-2.5 pe-2 font-medium",
          asked && "max-sm:me-auto",
        )}
      >
        {keeping || coming ? (
          <Spinner aria-hidden role={undefined} aria-label={undefined} />
        ) : (
          <Sparkles
            aria-hidden
            className="size-4 shrink-0 text-tag-purple-text"
          />
        )}
        {/* Said aloud too: the press that asked for it is long over when an answer comes. */}
        <span role="status" className="truncate">
          {keeping
            ? "Keeping"
            : coming
              ? (why ?? "Suggesting")
              : (refused ??
                why ??
                (sure === "unknown" ? "Is this right?" : "Suggested"))}
        </span>
      </span>
      {source ? (
        source.href ? (
          <Toolbar.Button
            render={
              <Button
                variant="ghost"
                className="min-w-0 text-muted-foreground"
                onClick={(event) =>
                  openLink(source.href!, {
                    newTab: event.metaKey || event.ctrlKey,
                  })
                }
              />
            }
          >
            <span className="truncate">{source.label}</span>
          </Toolbar.Button>
        ) : (
          <span className="min-w-0 truncate px-1.5 text-muted-foreground">
            {source.label}
          </span>
        )
      ) : null}
      {coming ? (
        undo
      ) : actions ? (
        <>
          {/* The host's own buttons stay quiet beside Undo and Keep. */}
          <span
            className={cn(
              "contents [&>[data-variant=ghost]]:text-muted-foreground",
              // On a phone an icon of the host's (Try again) is a grey disc the size of Keep.
              asked &&
                "max-sm:[&>[data-variant=ghost]]:size-11 max-sm:[&>[data-variant=ghost]]:rounded-full max-sm:[&>[data-variant=ghost]]:bg-secondary",
            )}
          >
            {actions}
          </span>
          {undo}
          {keep}
        </>
      ) : (
        <>
          {keep}
          {undo}
        </>
      )}
    </Toolbar.Root>
  );
}

/** Props of `TextEditSuggestionBar`. */
export interface TextEditSuggestionBarProps {
  /** The editor the suggestions are drawn in. */
  editor: Editor;
  /** Px the bar keeps from the window's bottom. */
  bottom: number;
  /** Keep or Undo, for all of them, was pressed. */
  onAnswer: (answer: "keep" | "undo") => void;
}

/**
 * Keep and Undo for all, while more than one suggestion is open: it stays at the bottom of the
 * window as long as the text is in view, and stands under the text's end.
 *
 * @example
 * <TextEditSuggestionBar editor={editor} bottom={16} onAnswer={answerAll} />
 */
export function TextEditSuggestionBar({
  editor,
  bottom,
  onAnswer,
}: TextEditSuggestionBarProps) {
  const { count, ready, open } = useEditorState({
    editor,
    selector: ({ editor: ed }) => {
      const live = suggestionsIn(ed.state).live.filter((item) => !isMark(item));
      return {
        count: live.length,
        ready: live.some(
          (item) =>
            isReady(item) &&
            item.sure !== "unknown" &&
            !suggestionKeepingIn(ed.state, item.id),
        ),
        open: live.some((item) => !suggestionKeepingIn(ed.state, item.id)),
      };
    },
  });
  if (count < 2) return null;
  const words = `${count} changes`;
  return (
    <div
      className="pointer-events-none sticky z-40 mt-4 flex justify-center print:hidden"
      style={{ bottom }}
    >
      <div
        role="group"
        aria-label={words}
        data-slot="text-edit-suggestions"
        onMouseDown={(event) => event.preventDefault()}
        className={cn(
          SUGGESTION_SURFACE,
          "pointer-events-auto animate-in duration-quick ease-enter fade-in-0 max-sm:w-full max-sm:max-w-sm",
        )}
      >
        <span className="me-2 ps-3 font-medium tabular-nums max-sm:me-auto">
          {words}
        </span>
        <Button
          variant="secondary"
          aria-label="Undo all"
          disabled={!open}
          onClick={() => onAnswer("undo")}
        >
          Undo
        </Button>
        <Button
          aria-label="Keep all"
          disabled={!ready}
          onClick={() => onAnswer("keep")}
        >
          Keep
        </Button>
      </div>
    </div>
  );
}
