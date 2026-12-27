// @vegastack text-edit@0.208.1 sha256-GO2tc6N4vXxoEHnqFb2ztOZ828dOb2EKkdAJ86+7VGA=

// @vegastack text-edit

"use client";

import { Extension, type Editor, type JSONContent } from "@tiptap/react";
import { closeHistory } from "@tiptap/pm/history";
import {
  Fragment,
  type Node as PMNode,
  type NodeType,
  type ResolvedPos,
} from "@tiptap/pm/model";
import {
  Plugin,
  PluginKey,
  Selection,
  type Transaction,
} from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import type {
  TextEditWriting,
  TextEditWritingOptions,
} from "@/components/ui/text-edit";

/* ---
Text that arrives word by word. Each word is written into the document as it comes, so it is saved
and everyone in a shared document sees it, and all of them together are one undo step. What is
written is always whole Markdown: a mark or a link that has only begun waits for its end.
--- */

/** About twenty words a second; a long wait is made up for, so that no text runs behind for long. */
const TICK_MS = 50;
const CATCH_UP_TICKS = 100;
/** Longer than a word takes to come (`--duration-stream-word`). */
const FADE_MS = 240;

interface Held {
  get: () => number | null;
  release: () => void;
}

/** What the editor lends to its writer. */
export interface TextEditWritingRuntime {
  /** Holds a place, between blocks or in a line, through anyone's changes. */
  hold: (editor: Editor, pos: number) => Held;
  /** Whether a change came in through the shared document. */
  shared: (tr: Transaction) => boolean;
  /** Whether a change is this person's undo or redo. */
  undoing: (tr: Transaction) => boolean;
  /** The shared document's undo manager. */
  undoManager: (editor: Editor) =>
    | {
        stopCapturing: () => void;
        captureTimeout: number;
        lastChange: number;
      }
    | undefined;
  /** The blocks as this editor may hold them (`blocks`). */
  fit?: (doc: JSONContent) => JSONContent;
}

type Fresh = { from: number; to: number; until: number };
type Meta = { fresh?: Fresh; drop?: true };

const KEY = new PluginKey<{ fresh: Fresh[]; set: DecorationSet }>(
  "textEditWriting",
);
const active = new WeakMap<Editor, () => void>();

/** Draws the words that just came. */
export function textEditWriting(runtime: TextEditWritingRuntime) {
  return Extension.create({
    name: "textEditWriting",
    addProseMirrorPlugins() {
      return [
        new Plugin<{ fresh: Fresh[]; set: DecorationSet }>({
          key: KEY,
          state: {
            init: () => ({ fresh: [], set: DecorationSet.empty }),
            apply(tr, value) {
              const meta = tr.getMeta(KEY) as Meta | undefined;
              if (!meta && !tr.docChanged) return value;
              if (!meta && value.fresh.length === 0) return value;
              // A shared document's change is a new document: nothing maps through it.
              const now = Date.now();
              const kept =
                meta?.drop || runtime.shared(tr)
                  ? []
                  : value.fresh
                      .filter((each) => each.until > now)
                      .map((each) => ({
                        ...each,
                        from: tr.mapping.map(each.from, 1),
                        to: tr.mapping.map(each.to, -1),
                      }))
                      .filter((each) => each.from < each.to);
              const fresh = meta?.fresh ? [...kept, meta.fresh] : kept;
              return {
                fresh,
                set: DecorationSet.create(
                  tr.doc,
                  fresh.map(({ from, to, until }) =>
                    Decoration.inline(
                      from,
                      to,
                      {
                        class:
                          "animate-in fade-in-0 duration-(--duration-stream-word) ease-enter",
                        // Each one its own span: it isn't joined to the one before and played again.
                        "data-word": String(until),
                      },
                      { inclusiveStart: false, inclusiveEnd: false },
                    ),
                  ),
                ),
              };
            },
          },
          props: { decorations: (state) => KEY.getState(state)?.set },
        }),
      ];
    },
  });
}

/** Stops the text that is arriving; false when none is. */
export function stopWriting(editor: Editor | null): boolean {
  const stop = editor && active.get(editor);
  stop?.();
  return Boolean(stop);
}

/** Markdown that is still coming, up to where nothing can change what it is any more. */
export function settledMarkdown(source: string): string {
  // By hand, as every look at a whole text here: a pattern would try each of its places.
  let whole = source.length;
  while (whole > 0 && /\S/.test(source[whole - 1]!)) whole -= 1;
  const text = source.slice(0, whole);
  const block = text.lastIndexOf("\n\n") + 1;
  const last = text.slice(block);
  if (/^\n*(`{3,}|~{3,})/.test(last)) return text;
  // A table is one once its second line is there, and grows by whole lines.
  if (last.trimStart().startsWith("|")) {
    const lines = last.trimStart().split("\n");
    return lines.length < 3
      ? text.slice(0, block)
      : text.slice(0, text.lastIndexOf("\n") + 1);
  }
  const line = text.lastIndexOf("\n") + 1;
  let rest = text.slice(line);
  // A line that is only its sign (`-`, `##`, `- [ ]`) waits for its words.
  if (/^(?:#{1,6}|[-*+]|\d+[.)]|>)?\s*(?:\[[ xX]?\]?)?$/.test(rest.trim()))
    return text.slice(0, line);
  // Up to the last mark, or link, that has begun and not ended.
  for (const mark of ["`", "**", "~~", "=="]) {
    const parts = rest.split(mark);
    if (parts.length % 2 === 0) rest = parts.slice(0, -1).join(mark);
  }
  const words = rest.search(/\S/);
  const stars = [...rest.matchAll(/(?<!\*)\*(?!\*)/g)].filter(
    ({ index }) => index > words,
  );
  if (stars.length % 2) rest = rest.slice(0, stars.at(-1)!.index);
  const under = [...rest.matchAll(/(?<![\p{L}\p{N}_])_(?=\S)/gu)].at(-1);
  if (under && !/\S_(?![\p{L}\p{N}_])/u.test(rest.slice(under.index + 1)))
    rest = rest.slice(0, under.index);
  const open = rest.lastIndexOf("[");
  if (
    open !== -1 &&
    !/^\[(?:[^\]\\]|\\.)*\](?:\([^)\s]*\)|[^(])/.test(rest.slice(open))
  )
    rest = rest.slice(0, rest[open - 1] === "!" ? open - 1 : open);
  return text.slice(0, line) + rest;
}

/** Text for inside a line: a break in it is a space. */
export function oneLine(text: string): string {
  const lines = text.split("\n");
  return lines
    .map((line, at) => {
      const start = at === 0 ? line : line.trimStart();
      return at === lines.length - 1 ? start : start.trimEnd();
    })
    .filter((line, at) => line || at === lines.length - 1)
    .join(" ");
}

const WORD = /\S+/g;

function countWords(node: PMNode | Fragment): number {
  if (node instanceof Fragment)
    return node.content.reduce((sum, child) => sum + countWords(child), 0);
  if (node.isText) return (node.text!.match(WORD) ?? []).length;
  if (node.isLeaf || node.type.name === "tableRow") return 1;
  return Math.max(1, countWords(node.content));
}

/** The first `count` words of a fragment, in whole blocks: a table row comes at once. */
function firstWords(content: Fragment, count: number): Fragment {
  const out: PMNode[] = [];
  let left = count;
  for (const node of content.content) {
    if (left <= 0) break;
    const words = countWords(node);
    if (words <= left) {
      out.push(node);
      left -= words;
      continue;
    }
    if (node.isText) {
      let end = 0;
      for (const word of node.text!.matchAll(WORD)) {
        end = word.index + word[0].length;
        if ((left -= 1) === 0) break;
      }
      out.push(node.cut(0, end));
    } else {
      const inside = firstWords(node.content, left);
      out.push(node.type.validContent(inside) ? node.copy(inside) : node);
    }
    break;
  }
  return Fragment.fromArray(out);
}

/** The same blocks and words, whatever ids and marks the editor gave them since. */
function sameWords(a: Fragment, b: Fragment): boolean {
  const run = (content: Fragment) =>
    content.content.every((node) => node.isInline);
  if (run(a) && run(b))
    return (
      a.size === b.size &&
      a.textBetween(0, a.size, "\n", "\uFFFC") ===
        b.textBetween(0, b.size, "\n", "\uFFFC")
    );
  return (
    a.childCount === b.childCount &&
    a.content.every(
      (node, index) =>
        node.type === b.child(index).type &&
        sameWords(node.content, b.child(index).content),
    )
  );
}

/** What stands from one place to another in the same parent; null when they aren't. */
function between(doc: PMNode, from: number, to: number): Fragment | null {
  if (from < 0 || to > doc.content.size || from > to) return null;
  const $from = doc.resolve(from);
  const $to = doc.resolve(to);
  return $from.sameParent($to)
    ? $from.parent.content.cut($from.parentOffset, $to.parentOffset)
    : null;
}

/** A break in a line stands for a space. */
const isBreak = (node: PMNode) => node.type.name === "hardBreak";

/** What is in there: its letters, and a sign for what stands for itself (a picture, a mention). */
function lettersIn(content: Fragment): string {
  let letters = "";
  content.descendants((node) => {
    if (node.isText) letters += node.text!.replace(/\s+/g, "");
    else if (node.isLeaf && !isBreak(node)) letters += "\uFFFC";
  });
  return letters;
}

/** Whole blocks again, after the first of them were cut open `open` deep. */
function mended(content: Fragment, open: ResolvedPos, depth = 1): PMNode[] {
  const [first, ...others] = content.content;
  if (!first || depth > open.depth) return [...content.content];
  let inside = mended(first.content, open, depth + 1);
  let { attrs } = first;
  const index = open.index(depth);
  if (first.type.name === "tableRow")
    // Each cell stays in its column.
    inside = [
      ...open
        .node(depth)
        .content.content.slice(0, index)
        .flatMap((cell) => cell.type.createAndFill(cell.attrs) ?? []),
      ...inside,
    ];
  if (typeof attrs.start === "number")
    attrs = { ...attrs, start: attrs.start + index };
  // What can't stand at its beginning (a list under a line that is written) goes before it.
  let out = 0;
  while (
    out < inside.length &&
    !first.type.validContent(Fragment.fromArray(inside.slice(out)))
  )
    out += 1;
  const block = (node: PMNode): PMNode[] =>
    /\bblock\b/.test(node.type.spec.group ?? "")
      ? [node]
      : node.content.content.flatMap(block);
  return [
    ...inside.slice(0, out).flatMap(block),
    ...(out < inside.length
      ? [first.type.create(attrs, inside.slice(out), first.marks)]
      : []),
    ...others,
  ];
}

/** What comes after its first `count` letters (`lettersIn`), in whole blocks. */
function afterLetters(whole: PMNode, count: number): Fragment {
  let left = count;
  let from: number | null = null;
  whole.descendants((node, pos, parent) => {
    if (from !== null) return false;
    if (node.isText) {
      const text = node.text!;
      for (let at = 0; at < text.length; at++) {
        if (/\s/.test(text[at]!)) continue;
        if (left-- > 0) continue;
        // A line of code keeps the space it begins with.
        const line = parent?.type.spec.code
          ? text.lastIndexOf("\n", at) + 1
          : at;
        from = pos + (/\S/.test(text.slice(line, at)) ? at : line);
        break;
      }
    } else if (node.isLeaf && !isBreak(node) && left-- <= 0) from = pos;
    return true;
  });
  if (from === null) return Fragment.empty;
  return Fragment.fromArray(
    mended(whole.content.cut(from), whole.resolve(from)),
  );
}

/** The source from there on, its links' addresses as words: what they belong to is written already. */
function plainFrom(source: string, from: number): string {
  const text = source.slice(from);
  return /^ *(`{3}|~{3})/m.test(text)
    ? text
    : text.replace(/^( {0,3})\[(?=[^\]\n]+\]:)/gm, "$1\\[");
}

/** Blocks after others; a line goes on where the source was cut in one. */
function joined(rest: Fragment, nodes: PMNode[], source: string): Fragment {
  const last = rest.lastChild;
  const [first, ...others] = nodes;
  if (
    !last?.isTextblock ||
    first?.type.name !== "paragraph" ||
    /\n\s*$/.test(source)
  )
    return rest.append(Fragment.fromArray(nodes));
  const space = /\s$/.test(source) ? [last.type.schema.text(" ")] : [];
  return rest
    .cut(0, rest.size - last.nodeSize)
    .addToEnd(
      last.copy(
        last.content.append(Fragment.from(space)).append(first.content),
      ),
    )
    .append(Fragment.fromArray(others));
}

/** Whether the two stand in blocks of the same kinds, with the same words before them in their line. */
function sameLine(
  doc: PMNode,
  at: number,
  written: PMNode,
  pos: number,
): boolean {
  const $at = doc.resolve(at);
  const $pos = written.resolve(pos);
  const kinds = $at.depth - $pos.depth;
  if (kinds < 0) return false;
  for (let depth = $pos.depth; depth > 0; depth--)
    if ($pos.node(depth).type !== $at.node(depth + kinds).type) return false;
  if (!$pos.parent.isTextblock) return true;
  const line = ($to: typeof $at) =>
    $to.parent.textBetween(0, $to.parentOffset, "\n", "\uFFFC");
  return line($at) === line($pos);
}

/** Where blocks are written: over the empty line there, or under the block at `pos`. */
function blockPlace(
  doc: PMNode,
  pos: number,
): { from: number; to: number } | null {
  const { paragraph, bulletList, heading } = doc.type.schema.nodes;
  const fits = (parent: PMNode, index: number) =>
    [paragraph, bulletList, heading].every(
      (type) => !type || parent.canReplaceWith(index, index, type as NodeType),
    );
  const $pos = doc.resolve(pos);
  for (let depth = $pos.depth; depth > 0; depth--) {
    const parent = $pos.node(depth - 1);
    const index = $pos.index(depth - 1);
    if (/^(listItem|taskItem)$/.test(parent.type.name)) continue;
    if (!fits(parent, index + 1)) continue;
    const node = $pos.node(depth);
    const empty =
      node.type === paragraph && node.content.size === 0 && fits(parent, index);
    return {
      from: empty ? $pos.before(depth) : $pos.after(depth),
      to: $pos.after(depth),
    };
  }
  return null;
}

function placeOf(
  editor: Editor,
  at: NonNullable<TextEditWritingOptions["at"]>,
): { from: number; to: number; inline: boolean } | null {
  const { doc, selection } = editor.state;
  if (at === "inline") {
    const { $to } = selection;
    return $to.parent.inlineContent && !$to.parent.type.spec.code
      ? { from: $to.pos, to: $to.pos, inline: true }
      : null;
  }
  const under = (pos: number) => {
    const place = blockPlace(doc, pos);
    return place && { ...place, inline: false };
  };
  if (at === "caret") return under(selection.to);
  if (at === "start") {
    const first = doc.firstChild;
    return first?.type.name === "paragraph" && first.content.size === 0
      ? under(1)
      : { from: 0, to: 0, inline: false };
  }
  if (at === "end") {
    const { lastChild, content } = doc;
    return lastChild?.type.name === "paragraph" && lastChild.content.size === 0
      ? under(content.size - 1)
      : { from: content.size, to: content.size, inline: false };
  }
  let found: number | null = null;
  doc.descendants((node, pos) => {
    if (found === null && node.attrs.blockId === at.blockId) found = pos;
    return found === null;
  });
  if (found === null) return null;
  const node = doc.nodeAt(found)!;
  if (node.isTextblock) return under(found + 1);
  const end = found + node.nodeSize;
  return { from: end, to: end, inline: false };
}

/**
 * Starts writing; null when there is no place for it, or the text can't be changed. A second one
 * stops the first.
 */
export function startWriting(
  editor: Editor,
  { at = "caret", text }: TextEditWritingOptions,
  runtime: TextEditWritingRuntime,
  finished: () => void,
): TextEditWriting | null {
  if (!editor.isEditable) return null;
  active.get(editor)?.();
  const place = placeOf(editor, at);
  if (!place) return null;
  const { schema } = editor.state;
  const { inline } = place;
  const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  const before = editor.state.doc.resolve(place.from).nodeBefore;
  const spaced = inline && /\S$/.test(before?.text ?? "");
  let source = text ?? "";
  let ended = text !== undefined;
  /** What has been written and is ours to go on with, and the letters that came before that. */
  let old = editor.state.doc.slice(place.from, place.to).content;
  let begun = "";
  /** The source `old` was read from, and all it said; the source from `cutAt` on goes after `unread`. */
  let known = { source: "", whole: Fragment.empty };
  let cutAt = 0;
  let unread = Fragment.empty;
  let shown = 0;
  let parsed: { source: string; whole: Fragment; content: Fragment } | null =
    null;
  let end = runtime.hold(editor, place.to);
  /** Where that is now. */
  let here: number | null = place.to;
  const hold = (pos: number) => {
    end.release();
    end = runtime.hold(editor, pos);
    here = pos;
  };
  let group = {};
  let fresh = true;
  /** Someone, this person too, changed the document since `old` was begun. */
  let touched = false;
  let writing = false;
  let over = false;
  let last = performance.now();
  let timer: ReturnType<typeof setTimeout> | undefined;
  // The caret goes along when it stood here, until the person puts it somewhere else.
  const { selection } = editor.state;
  let caret =
    selection.empty && selection.from >= place.from && selection.to <= place.to;
  let resolve: (how: "done" | "stopped") => void;
  const done = new Promise<"done" | "stopped">((settle) => (resolve = settle));

  const contentNow = (): Fragment => {
    const ready = ended ? source : settledMarkdown(source);
    if (parsed?.source === ready) return parsed.content;
    const line = inline
      ? oneLine(ready)
      : cutAt
        ? plainFrom(ready, cutAt)
        : ready;
    const json = editor.markdown?.parse(line) as JSONContent | undefined;
    const fitted = json && (runtime.fit?.(json) ?? json);
    let nodes = (fitted?.content ?? []).map((node) =>
      schema.nodeFromJSON(node),
    );
    if (inline) {
      // One line of text: "1. January" is no list here, also where the editor has no lists and
      // would keep only the line's words.
      const [only, ...more] = nodes;
      nodes =
        json?.content?.[0]?.type === "paragraph" &&
        only?.type.name === "paragraph" &&
        more.length === 0
          ? [...only.content.content]
          : line.trim()
            ? [schema.text(line.trim())]
            : [];
      if (nodes.length > 0 && spaced) nodes.unshift(schema.text(" "));
    }
    const whole = joined(unread, nodes, source.slice(0, cutAt));
    // The address of a link that stands in someone's line by now, say: what was written there reads
    // differently, and its letters count for nothing. It stays, and the rest goes on by itself.
    if (!lettersIn(whole).startsWith(begun)) {
      unread = afterLetters(
        schema.topNodeType.create(null, known.whole),
        begun.length,
      );
      cutAt = known.source.length;
      begun = "";
      return contentNow();
    }
    const content = begun
      ? afterLetters(schema.topNodeType.create(null, whole), begun.length)
      : whole;
    parsed = { source: ready, whole, content };
    return content;
  };

  const wrap = (content: Fragment) =>
    (inline ? schema.nodes.paragraph! : schema.topNodeType).create(
      null,
      content,
    );

  const write = (next: Fragment): boolean => {
    const to = end.get();
    if (to === null) return false;
    const { state } = editor;
    const before = wrap(old);
    const after = wrap(next);
    const a = old.findDiffStart(next);
    if (a === null) return true;
    const ends = old.findDiffEnd(next)!;
    const overlap = a - Math.min(ends.a, ends.b);
    if (overlap > 0) {
      ends.a += overlap;
      ends.b += overlap;
    }
    // From the end back, so that what others changed before it doesn't matter.
    const at = to - (old.size - a);
    const read = (doc: PMNode, x: number, y: number) =>
      doc.textBetween(x, y, "\n", "\uFFFC");
    /** Someone is in the line being written: it is theirs now, and what is still to come goes under it. */
    const leave = () => {
      if (inline || !touched) return false;
      touched = false;
      begun += lettersIn(old);
      old = Fragment.empty;
      shown = 0;
      parsed = null;
      return true;
    };
    if (at < 0 || read(state.doc, at, to) !== read(before, a, old.size))
      return leave();
    if (touched && !inline && !sameLine(state.doc, at, before, a))
      return leave();
    // The blocks that change, as they are and as they shall be.
    let same = 0;
    while (
      same < Math.min(old.childCount, next.childCount) &&
      old.child(same).eq(next.child(same))
    )
      same += 1;
    const rest = (content: Fragment) =>
      Fragment.fromArray(content.content.slice(same));
    const was = rest(old);
    const will = rest(next);
    const from = to - was.size;
    const grown = from + will.size;
    let { tr } = state;
    let fits = false;
    try {
      tr.replace(at, at + (ends.a - a), after.slice(a, ends.b));
      const now = between(tr.doc, from, grown);
      fits = now !== null && sameWords(now, will);
      // Someone wrote in a line of it that is finished: theirs stays, and the rest goes on in its place.
      if (!fits && touched && !inline) {
        const end = to + next.size - old.size;
        fits =
          tr.doc.resolve(end).depth === state.doc.resolve(to).depth &&
          sameWords(
            tr.doc.slice(at, end).content,
            after.slice(a, next.size).content,
          );
      }
    } catch {
      // Not to be cut there.
    }
    // A table and the words after it can't be opened in one cut: whole blocks for whole blocks.
    if (!fits) {
      const now = between(state.doc, from, to);
      if (!now || !sameWords(now, was)) return leave();
      tr = state.tr.replaceWith(from, to, will);
    }
    const behind = state.doc.content.size - to;
    if (!still)
      tr.setMeta(KEY, {
        fresh: {
          from: Math.min(fits ? at : from, grown),
          to: grown,
          until: Date.now() + FADE_MS,
        },
      } satisfies Meta);
    if (caret) tr.setSelection(Selection.near(tr.doc.resolve(grown), -1));
    // One undo step for all of it, however long a pause between two words is.
    const undo = runtime.undoManager(editor);
    const capture = undo?.captureTimeout ?? 0;
    if (fresh) {
      group = {};
      closeHistory(tr);
      undo?.stopCapturing();
    } else if (undo) {
      undo.lastChange = Date.now();
      undo.captureTimeout = Infinity;
    }
    tr.setMeta("composition", group);
    fresh = false;
    writing = true;
    try {
      editor.view.dispatch(tr);
    } finally {
      writing = false;
      if (undo) {
        undo.captureTimeout = capture;
        undo.stopCapturing();
      }
    }
    old = next;
    if (parsed) known = parsed;
    hold(editor.state.doc.content.size - behind);
    return true;
  };

  const finish = (how: "done" | "stopped") => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    editor.off("transaction", watch);
    editor.off("destroy", stop);
    end.release();
    if (active.get(editor) === stop) active.delete(editor);
    if (!editor.isDestroyed) {
      editor.view.dispatch(closeHistory(editor.state.tr));
      finished();
    }
    resolve(how);
  };
  const stop = () => finish("stopped");

  const tick = () => {
    try {
      step();
    } catch (error) {
      // Whoever waits for its end hears of it.
      stop();
      throw error;
    }
  };
  const step = () => {
    timer = undefined;
    if (over || editor.isDestroyed) return;
    // Made read-only meanwhile.
    if (!editor.isEditable) return stop();
    const now = performance.now();
    const ticks = Math.max(1, Math.floor((now - last) / TICK_MS));
    last = now;
    const content = contentNow();
    const total = countWords(content);
    if (shown < total) {
      const words = Math.max(1, Math.ceil((total - shown) / CATCH_UP_TICKS));
      shown = still ? total : Math.min(total, shown + words * ticks);
      if (!write(shown >= total ? content : firstWords(content, shown)))
        return stop();
    } else if (ended && content.size === 0 && shown === 0) {
      // Nothing came: nothing changes, the empty line it stood in neither.
      return finish("done");
    } else if (ended) {
      // The words are all here; the last of them may still end differently (a space, a mark).
      if (!write(content)) return stop();
      // Not while some of it is still to go under someone's line.
      if (parsed) return finish("done");
    }
    if (shown < total || ended) timer = setTimeout(tick, still ? 0 : TICK_MS);
  };
  const wake = () => {
    if (over || timer !== undefined) return;
    last = performance.now();
    timer = setTimeout(tick, 0);
  };

  function watch({
    transaction: tr,
    appendedTransactions,
  }: {
    transaction: Transaction;
    appendedTransactions?: readonly Transaction[];
  }) {
    if (writing) return;
    if (tr.docChanged) {
      touched = true;
      if (runtime.undoing(tr)) return stop();
      // Typed in between: that is a step of its own, and so is what comes after it.
      if (!runtime.shared(tr)) {
        fresh = true;
        caret = false;
        // A shared document knows the block it stands under, not what that is split into here.
        if (here !== null)
          hold(
            [tr, ...(appendedTransactions ?? [])].reduce(
              (pos, each) => each.mapping.map(pos, -1),
              here,
            ),
          );
      } else here = end.get();
    }
    if (tr.selectionSet && !runtime.shared(tr)) caret = false;
  }

  active.set(editor, stop);
  editor.on("transaction", watch);
  editor.on("destroy", stop);
  if (source || ended) wake();
  return {
    add: (chunk) => {
      if (over || ended || !chunk) return;
      source += chunk;
      wake();
    },
    end: () => {
      if (over || ended) return;
      ended = true;
      wake();
    },
    stop,
    done,
  };
}
