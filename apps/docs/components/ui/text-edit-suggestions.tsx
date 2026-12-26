// @vegastack text-edit@0.205.10 sha256-mk+y9Nn3ug5eW2IRerLjDGrRiBe4vLlzN36AvYVPQg4=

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
import { Decoration, DecorationSet, type EditorView } from "@tiptap/pm/view";
import { Toolbar } from "@base-ui/react/toolbar";
import { Sparkles } from "lucide-react";
import { cn } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import { leafText } from "@/lib/text-anchor-doc";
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
written, and back when the words are.
--- */

/** What the editor lends to its suggestions. */
export interface TextEditSuggestionRuntime {
  /** A press on a suggestion's words, or Alt+Enter in them (`focus`). */
  open: (id: string, focus: boolean) => void;
  /** Finds words in the document, with what follows them in a shared one. */
  locate: (
    state: EditorState,
    anchor: TextEditAnchor,
  ) => { from: number; to: number; refs: unknown } | null;
  /** Reads `locate`'s `refs` again. */
  read: (
    state: EditorState,
    refs: unknown,
  ) => { from: number; to: number } | null;
  /** Whether a change rebuilt the document, so that positions can't be mapped through it. */
  rebuilt: (tr: Transaction) => boolean;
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
  /** Looked for in a document that had text: not found then is not there. */
  settled: boolean;
  answered: boolean;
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
  | { type: "answered"; ids: readonly string[] };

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
    return "blockId" in place.below
      ? { words: null, side: "below", blockId: place.below.blockId }
      : { words: place.below, side: "below" };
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

function blockById(doc: PMNode, id: string): number | null {
  let found: number | null = null;
  doc.descendants((node, pos) => {
    if (found === null && node.attrs.blockId === id) found = pos;
    return found === null;
  });
  return found;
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
  const $from = doc.resolve(words.from);
  const inLine =
    $from.sameParent(doc.resolve(words.to)) &&
    (!long || $from.parent.type.spec.code === true);
  return { ...words, block: !inLine, line: null };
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
  return common ?? [];
}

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

const OLD_CLASS = "text-muted-foreground line-through";
const OLD_HIDDEN_CLASS = "not-print:hidden";
const NEW_CLASS =
  "rounded-mark bg-tag-purple-subtle box-decoration-clone text-foreground";
const NEW_ACTIVE_CLASS = "bg-tag-purple/22";
const UNSURE_CLASS =
  "underline decoration-tag-purple decoration-dotted decoration-2 underline-offset-4";
/** The words while their new ones are made: the working shimmer, in the suggestions' own ink. */
const WORKING_CLASS =
  "text-working [--color-foreground:var(--tag-purple-text)]";
const MARK_CLASS = "underline decoration-2 underline-offset-4";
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
    born: number[];
    open: () => void;
  },
): HTMLElement {
  const serializer = DOMSerializer.fromSchema(view.state.schema);
  const ground = cn(
    NEW_CLASS,
    options.active && NEW_ACTIVE_CLASS,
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
  arrive(
    grounds,
    options.active ? NEW_ACTIVE_CLASS : "bg-tag-purple-subtle",
    options.born,
  );
  root.contentEditable = "false";
  root.dataset.slot = "text-edit-suggestion-new";
  root.dataset.suggestion = item.id;
  if (options.active) root.dataset.active = "";
  root.classList.add("cursor-pointer", "print:hidden");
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
    const { item, spot, content } = tracked;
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
        Decoration.widget(at, () => document.createTextNode(" "), {
          key: `suggestion:${id}:space`,
          side: -2,
          marks: [],
          ignoreSelection: true,
        }),
      );
    pieces.forEach((piece, index) => {
      drawn.push(
        Decoration.widget(
          at,
          (view) =>
            newWords(item, piece, view, {
              active: on,
              born: words,
              open: () => runtime.open(id, false),
            }),
          {
            id,
            key: `suggestion:${id}:${index}:${on ? 1 : 0}:${item.sure ?? ""}:${item.to}`,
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
        if (tracked.settled || !words) return tracked;
        const { doc } = state;
        const settled = doc.textContent !== "" || doc.childCount > 1;
        if (!words.quote) return { ...tracked, settled };
        const found = runtime.locate(state, {
          start: -1,
          end: -1,
          prefix: "",
          suffix: "",
          ...words,
        });
        if (!found) return { ...tracked, settled };
        // Its own words, unless a name in them reads differently to this person.
        let named = false;
        doc.nodesBetween(found.from, found.to, (node) => {
          if (node.type.name === "mention") named = true;
        });
        const old = tracked.item.from;
        const expected =
          !named && squash(reads(doc, found)) !== squash(words.quote)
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
          return { ...tracked, words: runtime.read(state, refs) };
        if (!words) return tracked;
        // Words that read differently take in what comes to their edges: an undo puts it there.
        const lost = tracked.spot === null;
        const a = tr.mapping.map(words.from, lost ? -1 : 1);
        const b = tr.mapping.map(words.to, lost ? 1 : -1);
        return {
          ...tracked,
          words: { from: Math.min(a, b), to: Math.max(a, b) },
        };
      };

      /** Its place and content in this document; no place when its words are not there. */
      const place = (tracked: Tracked, doc: PMNode): Tracked => {
        const { words, expected, item } = tracked;
        const here =
          wordsOf(item).words === null ||
          (words !== null &&
            words.from < words.to &&
            squash(reads(doc, words)) === squash(expected ?? ""));
        const spot = here ? spotOf(doc, { ...tracked }) : null;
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
                  if (known?.key === key) return { ...known, item };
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
                        settled: same ? known.settled : false,
                        answered: false,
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
                items = items.map((each) =>
                  ids.has(each.item.id) ? { ...each, answered: true } : each,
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
      .filter((each) => !each.spot && each.settled)
      .map((each) => each.item.id),
  };
}

/** Where a suggestion's words are; null when it is not on show. */
export const suggestionRangeIn = (state: EditorState, id: string) =>
  KEY.getState(state)?.items.find(
    (each) => each.item.id === id && !each.answered,
  )?.spot ?? null;

function write(tr: Transaction, tracked: Tracked) {
  const { content } = tracked;
  const spot = tracked.spot!;
  const { doc } = tr;
  const { from, to } = spot;
  const next = content ?? Fragment.empty;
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
    // One of the two spaces around a deleted word goes with it.
    const { parent } = $from;
    const start = $from.start();
    const char = (pos: number) =>
      pos >= start && pos < start + parent.content.size
        ? parent.textBetween(pos - start, pos - start + 1, undefined, "x")
        : " ";
    const spare = char(from - 1) === " " && char(to) === " ";
    const before = spare && from > start;
    tr.delete(before ? from - 1 : from, to);
    return;
  }
  if (!spot.block) {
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

/**
 * Writes suggestions into the document as one undo step and returns the ids it wrote. Without `ids`
 * it takes every one but the questions (`sure: "unknown"`).
 */
export function keepSuggestionsIn(
  editor: Editor,
  ids: readonly string[] | undefined,
  ownStep: (view: EditorView, tr: Transaction) => void,
): string[] {
  if (!editor.isEditable) return [];
  const items = KEY.getState(editor.state)?.items ?? [];
  const chosen = items
    .map((each, index) => ({ each, index }))
    .filter(
      ({ each }) =>
        each.spot &&
        !each.answered &&
        isReady(each.item) &&
        (ids ? ids.includes(each.item.id) : each.item.sure !== "unknown"),
    )
    // From the end of the document to its start, so that no place moves under the next one.
    .sort((a, b) => b.each.spot!.from - a.each.spot!.from || b.index - a.index);
  const { tr } = editor.state;
  const kept: string[] = [];
  let floor = Infinity;
  for (const { each } of chosen) {
    if (each.spot!.to > floor) continue;
    write(tr, each);
    floor = each.spot!.from;
    kept.push(each.item.id);
  }
  if (kept.length === 0) return [];
  tr.setMeta(KEY, { type: "answered", ids: kept } satisfies SuggestionMeta);
  ownStep(editor.view, tr);
  return kept.reverse();
}

/** Lets suggestions go and returns their ids; the document is not touched. */
export function undoSuggestionsIn(
  editor: Editor,
  ids: readonly string[] | undefined,
): string[] {
  const known = (KEY.getState(editor.state)?.items ?? [])
    .filter((each) => !each.answered && (!ids || ids.includes(each.item.id)))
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
      const { offsetHeight: height, offsetWidth: width } = node;
      const left = Math.min(...rects.map((rect) => rect.left));
      // It floats over the page: the window is its room, not the box the text scrolls in.
      const below = bottom + 6 + height <= floor - 8;
      node.style.left = `${Math.max(8, Math.min(left, window.innerWidth - width - 8))}px`;
      node.style.top = `${Math.max(safeTop + 8, below ? bottom + 6 : top - 6 - height)}px`;
    };
    // Once a frame: a transaction and the scroll it causes come together.
    const soon = () => {
      frame ||= requestAnimationFrame(place);
    };
    place();
    editor.on("transaction", soon);
    window.addEventListener("scroll", soon, true);
    window.addEventListener("resize", soon);
    return () => {
      cancelAnimationFrame(frame);
      editor.off("transaction", soon);
      window.removeEventListener("scroll", soon, true);
      window.removeEventListener("resize", soon);
    };
  }, [ref, editor, selector, safeTop, safeBottom]);
}

/** Props of `TextEditSuggestionCapsule`. */
export interface TextEditSuggestionCapsuleProps {
  editor: Editor;
  suggestion: TextEditSuggestion;
  /** Set when it was opened from the keyboard: Keep takes the focus. */
  focus: number;
  safeArea: { top: number; bottom: number };
  actions?: React.ReactNode;
  onAnswer: (answer: "keep" | "undo", focus: boolean) => void;
  onClose: () => void;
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
  const { id, why, source, sure } = suggestion;
  const writes = isReady(suggestion);
  usePlacedUnder(
    ref,
    editor,
    `[data-suggestion="${CSS.escape(id)}"]`,
    safeArea,
  );

  React.useEffect(() => {
    if (focus > 0) first.current?.focus();
  }, [focus, id]);

  const range = suggestionRangeIn(editor.state, id);
  const old = range ? reads(editor.state.doc, range) : "";
  // Enter and Space press a button as a click without a pointer: `detail` is 0.
  const answer = (what: "keep" | "undo") => (event: React.MouseEvent) =>
    onAnswer(what, event.detail === 0);

  return (
    <Toolbar.Root
      ref={ref}
      data-slot="text-edit-suggestion"
      aria-label={[sentenceOf(suggestion, old), why, source?.label]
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
      )}
    >
      <span className="flex min-w-0 items-center gap-1.5 ps-2.5 pe-2 font-medium">
        <Sparkles
          aria-hidden
          className="size-4 shrink-0 text-tag-purple-text"
        />
        <span className="truncate">
          {why ?? (sure === "unknown" ? "Is this right?" : "Suggested")}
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
      {actions}
      <Toolbar.Button
        ref={writes ? undefined : first}
        render={<Button variant="secondary" onClick={answer("undo")} />}
      >
        {writes ? "Undo" : "Leave it"}
      </Toolbar.Button>
      {writes ? (
        <Toolbar.Button
          ref={first}
          render={<Button onClick={answer("keep")} />}
        >
          Keep
        </Toolbar.Button>
      ) : null}
    </Toolbar.Root>
  );
}

/** Props of `TextEditSuggestionBar`. */
export interface TextEditSuggestionBarProps {
  editor: Editor;
  /** Px the bar keeps from the window's bottom. */
  bottom: number;
  onAnswer: (answer: "keep" | "undo") => void;
}

/**
 * Keep all and Undo all, while more than one suggestion is open: it stays at the bottom of the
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
  const { count, ready } = useEditorState({
    editor,
    selector: ({ editor: ed }) => {
      const live = suggestionsIn(ed.state).live.filter((item) => !isMark(item));
      return {
        count: live.length,
        ready: live.some((item) => isReady(item) && item.sure !== "unknown"),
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
        <Button variant="secondary" onClick={() => onAnswer("undo")}>
          Undo all
        </Button>
        <Button disabled={!ready} onClick={() => onAnswer("keep")}>
          Keep all
        </Button>
      </div>
    </div>
  );
}
