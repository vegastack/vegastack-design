// @vegastack text-edit@0.219.0 sha256-RNl8btyRkiO7kLSWp6G41LVGmaWX4A9XW6e+JJKtKKM=

// @vegastack text-edit

"use client";

import * as React from "react";
import {
  Extension,
  useEditorState,
  type Editor,
  type JSONContent,
} from "@tiptap/react";
import {
  Plugin,
  PluginKey,
  TextSelection,
  type EditorState,
  type Transaction,
} from "@tiptap/pm/state";
import { Decoration, DecorationSet, type EditorView } from "@tiptap/pm/view";
import {
  DOMSerializer,
  type Mark,
  type Node as PMNode,
  type Slice,
} from "@tiptap/pm/model";
import { Toolbar } from "@base-ui/react/toolbar";
import { cn } from "@vegastack/design";
import { leafText } from "@/lib/text-anchor-doc";
import {
  GAP_CLASS,
  gapAddress,
  readGap,
  type Gap,
} from "@/lib/text-edit-grammar";
import { Button } from "@/components/ui/button";
import type { TextEditGapOffer } from "@/components/ui/text-edit";
import { oneLine } from "@/components/ui/text-edit-writing";
import {
  SUGGESTION_SURFACE,
  usePlacedUnder,
} from "@/components/ui/text-edit-suggestions";

/* ---
A gap: a piece of the text still to fill in. In the document it is words with a link to `gap://<key>`, which
an editor that knows no gaps keeps as it is. Here it is one thing: a press, or an arrow key into it,
selects all of it, and what is typed then takes its place as plain text.
--- */

type GapAt = Gap & { from: number; to: number };

/** A gap whose place is being written in: what it was, and where that is now. */
interface Taken {
  from: number;
  to: number;
  content: Slice;
}
/** On the transaction that gives one back: which one. */
const TAKEN = "textEditGapTaken";

/** Where the gap that was filled in last stood, while the caret is still in its words. */
const FILLED = new PluginKey<{ from: number; to: number } | null>(
  "textEditGapFilled",
);

const gapMark = (marks: readonly Mark[] | undefined) =>
  marks?.find(({ type, attrs }) => type.name === "link" && readGap(attrs.href));

/** How long after its end the letters of a composition are surely in the document. */
const COMPOSED_MS = 80;

/** Marks for words that are no gap's. */
const plain = (marks: readonly Mark[]): readonly Mark[] => {
  const gap = gapMark(marks);
  return gap ? gap.removeFromSet(marks) : marks;
};

/** The gap that goes on, or ends, `after` or `before` a position. */
function gapBeside(
  doc: PMNode,
  pos: number,
  side: "after" | "before",
): GapAt | null {
  const $pos = doc.resolve(pos);
  const { parent, textOffset } = $pos;
  if (!parent.inlineContent) return null;
  let first = $pos.index() - (side === "before" && textOffset === 0 ? 1 : 0);
  const mark = gapMark(parent.maybeChild(first)?.marks);
  if (!mark) return null;
  const holds = (index: number) =>
    mark.isInSet(parent.maybeChild(index)?.marks ?? []);
  let last = first;
  while (holds(first - 1)) first -= 1;
  while (holds(last + 1)) last += 1;
  const from = $pos.posAtIndex(first);
  const to = $pos.posAtIndex(last + 1);
  return {
    words: doc.textBetween(from, to, " ", leafText),
    key: readGap(mark.attrs.href)!.key,
    from,
    to,
  };
}

/** The gap the selection holds, exactly. */
export function gapSelected(state: EditorState): GapAt | null {
  const { selection, doc } = state;
  if (!(selection instanceof TextSelection) || selection.empty) return null;
  const gap = gapBeside(doc, selection.from, "after");
  return gap?.from === selection.from && gap.to === selection.to ? gap : null;
}

const select = (tr: Transaction, { from, to }: GapAt): Transaction =>
  tr.setSelection(TextSelection.create(tr.doc, from, to));

/** Plain words in the gap's place, looking as it did. */
function writeOver(state: EditorState, gap: GapAt, words: string): Transaction {
  const { tr, schema, doc } = state;
  const marks = plain(doc.nodeAt(gap.from)!.marks);
  if (words) tr.replaceWith(gap.from, gap.to, schema.text(words, marks));
  else tr.delete(gap.from, gap.to);
  const to = gap.from + words.length;
  return tr
    .setSelection(TextSelection.create(tr.doc, to))
    .setStoredMarks(marks)
    .setMeta(FILLED, { from: gap.from, to })
    .scrollIntoView();
}

/**
 * Selects the gap after the selection, or before it, and returns it; null when there is none.
 *
 * @example
 * selectGapIn(editor, "next"); // { words: "company", key: "company.name" }
 */
export function selectGapIn(
  editor: Editor,
  to: "next" | "previous",
): Gap | null {
  const { state } = editor;
  const { selection } = state;
  let found: GapAt | null = null;
  state.doc.descendants((node, at) => {
    if (to === "next" && found) return false;
    if (!node.isInline || !gapMark(node.marks)) return true;
    if (to === "next" ? at < selection.to : at >= selection.from) return false;
    const gap = gapBeside(state.doc, at, "after");
    if (gap && (to === "next" ? gap.from === at : gap.to <= selection.from))
      found = gap;
    return false;
  });
  if (!found) return null;
  editor.view.dispatch(select(state.tr, found).scrollIntoView());
  const { words, key } = found as GapAt;
  return { words, key };
}

/**
 * Puts a gap in the selection's place: the words given, or those selected. False when there are none,
 * the text there takes no gap, or `key` can't be one.
 *
 * @example
 * setGapIn(editor, { words: "company", key: "company.name" });
 */
export function setGapIn(
  editor: Editor,
  { words, key }: { words?: string; key?: string | null },
): boolean {
  const { state } = editor;
  const { from, to, $from, $to } = state.selection;
  const { link, code } = state.schema.marks;
  const href = gapAddress(key);
  const text = (words ?? state.doc.textBetween(from, to, " ", leafText))
    .replace(/\s+/g, " ")
    .trim();
  if (!text || href === null || !link) return false;
  if (!$from.parent.isTextblock || !$from.sameParent($to)) return false;
  if (!$from.parent.type.allowsMarkType(link)) return false;
  const marks = ($from.marksAcross($to) ?? []).filter(
    ({ type }) => type !== link && type !== code,
  );
  const gap = state.schema.text(text, link.create({ href }).addToSet(marks));
  const tr = state.tr.replaceWith(from, to, gap);
  tr.setSelection(TextSelection.create(tr.doc, from + text.length));
  editor.view.dispatch(tr.scrollIntoView());
  return true;
}

/** A gap in the editor: its words, and for a screen reader that they are still to fill in. */
function gapView(): { dom: HTMLElement; contentDOM: HTMLElement } {
  const dom = document.createElement("span");
  // The words are no text in the page: the browser's own changes beside them are read back as typed.
  dom.className = cn(
    GAP_CLASS,
    "cursor-pointer after:sr-only after:content-[',_to_fill_in']",
  );
  dom.dataset.type = "gap";
  dom.dataset.slot = "text-edit-gap";
  const contentDOM = document.createElement("span");
  dom.append(contentDOM);
  return { dom, contentDOM };
}

/** A gap's behaviour while the text can be changed. */
export function textEditGaps(runtime: {
  /** Alt+Enter on a selected gap: onto what the host offers for it. False when that is nothing. */
  open: () => boolean;
}) {
  return Extension.create({
    name: "textEditGaps",
    // Before a table's and a list's own Tab: only a selected gap takes it.
    priority: 1100,
    addKeyboardShortcuts() {
      const beside = (side: "after" | "before") => {
        const { selection, doc } = this.editor.state;
        return selection.empty && this.editor.isEditable
          ? gapBeside(doc, selection.from, side)
          : null;
      };
      const step = (side: "after" | "before") => () => {
        const gap = beside(side);
        if (gap)
          this.editor.view.dispatch(
            select(this.editor.state.tr, gap).scrollIntoView(),
          );
        return gap !== null;
      };
      // It goes whole, never by one of its letters.
      const remove = (side: "after" | "before") => () => {
        const gap = beside(side);
        if (gap)
          this.editor.view.dispatch(writeOver(this.editor.state, gap, ""));
        return gap !== null;
      };
      // From a selected gap, and from the words that have just taken one's place.
      const next = (to: "next" | "previous") => () =>
        this.editor.isEditable &&
        (gapSelected(this.editor.state) !== null ||
          Boolean(FILLED.getState(this.editor.state))) &&
        selectGapIn(this.editor, to) !== null;
      return {
        ArrowRight: step("after"),
        ArrowLeft: step("before"),
        Backspace: remove("before"),
        Delete: remove("after"),
        Tab: next("next"),
        "Shift-Tab": next("previous"),
        "Alt-Enter": () =>
          gapSelected(this.editor.state) !== null && runtime.open(),
      };
    },
    addProseMirrorPlugins() {
      const { editor } = this;
      /** What is typed, however it comes, takes the selected gap's place. */
      const fill = (view: EditorView, words: string) => {
        const gap = view.editable ? gapSelected(view.state) : null;
        if (gap) view.dispatch(writeOver(view.state, gap, words));
        return gap !== null;
      };
      /**
       * The gaps whose place letters made of several keys are taking, as they stand in the text. Each
       * keeps to its own place, also where two stand side by side: `own` is the one being written in.
       */
      const taken: Taken[] = [];
      let own: Taken | null = null;
      const follow = ({ mapping }: Transaction, writes: Taken | null) => {
        const at = writes ? taken.indexOf(writes) : -1;
        taken.forEach((each, index) => {
          const [left, right] =
            at < 0 || index === at ? [-1, 1] : index < at ? [-1, -1] : [1, 1];
          each.from = mapping.map(each.from, left);
          each.to = mapping.map(each.to, right);
        });
      };
      editor.on("transaction", ({ transaction, appendedTransactions = [] }) => {
        if (taken.length === 0) return;
        for (const tr of [transaction, ...appendedTransactions])
          follow(tr, (tr.getMeta(TAKEN) as Taken | undefined) ?? own);
      });
      const giveBack = (view: EditorView, gone: Taken) => {
        // Not into the letters of the next one.
        if (!view.isDestroyed && view.composing) {
          setTimeout(() => giveBack(view, gone), COMPOSED_MS);
          return;
        }
        const { from, to, content } = gone;
        if (!view.isDestroyed && view.editable && from === to) {
          const { selection, tr } = view.state;
          tr.insert(from, content.content).setMeta(TAKEN, gone);
          if (selection instanceof TextSelection && selection.to === from)
            tr.setSelection(
              selection.empty
                ? TextSelection.create(tr.doc, from, from + content.size)
                : TextSelection.create(tr.doc, selection.from, from),
            );
          view.dispatch(tr);
        }
        taken.splice(taken.indexOf(gone), 1);
      };
      return [
        new Plugin({
          key: FILLED,
          state: {
            init: () => null,
            apply(tr, before) {
              const filled = tr.getMeta(FILLED) ?? before;
              if (!filled) return null;
              const now = tr.getMeta(FILLED)
                ? filled
                : {
                    from: tr.mapping.map(filled.from, -1),
                    to: tr.mapping.map(filled.to, 1),
                  };
              const { from, empty } = tr.selection;
              return empty && from >= now.from && from <= now.to ? now : null;
            },
          },
          appendTransaction(_trs, _old, state) {
            const { selection, doc, tr, storedMarks } = state;
            if (!editor.isEditable || !(selection instanceof TextSelection))
              return null;
            if (!selection.empty) return null;
            const { $from, from } = selection;
            const gap = gapBeside(doc, from, "before");
            // The caret never stands in one, and what is typed beside one is none of it. At a line's
            // start the caret takes its looks from what follows.
            if (gap && gap.to > from) return select(tr, gap);
            return storedMarks || !gapMark($from.marks())
              ? null
              : tr.setStoredMarks(plain($from.marks()));
          },
          props: {
            nodeViews: {
              link: ((mark: Mark, _view: EditorView, inline: boolean) =>
                readGap(mark.attrs.href)
                  ? gapView()
                  : DOMSerializer.renderSpec(
                      document,
                      mark.type.spec.toDOM!(mark, inline),
                    )) as never,
            },
            decorations: (state) => {
              const gap = editor.isEditable ? gapSelected(state) : null;
              return gap
                ? DecorationSet.create(state.doc, [
                    Decoration.inline(gap.from, gap.to, {
                      class:
                        "rounded-mark bg-tag-orange-subtle selection:bg-transparent",
                      "data-gap": "active",
                    }),
                  ])
                : null;
            },
            handleClick(view, _pos, event) {
              const at =
                event.target instanceof Element
                  ? event.target.closest("[data-type=gap]")
                  : null;
              if (!at || !view.editable || !view.dom.contains(at)) return false;
              if (event.shiftKey || event.metaKey || event.ctrlKey)
                return false;
              const gap = gapBeside(
                view.state.doc,
                view.posAtDOM(at, 0),
                "after",
              );
              if (!gap) return false;
              view.dispatch(select(view.state.tr, gap));
              view.focus();
              return true;
            },
            // The browser would write into the link.
            handleKeyPress: (view, event) =>
              !event.ctrlKey &&
              !event.metaKey &&
              event.key.length === 1 &&
              fill(view, event.key),
            handleDOMEvents: {
              // A link pasted over it would be put on its words. A file may be refused: it stays then.
              paste: (view, event) => {
                if (event.clipboardData?.getData("text/plain").trim())
                  fill(view, "");
                return false;
              },
              // Letters made of several keys start in an empty place; given up, the gap is back.
              compositionstart: (view) => {
                const gap = view.editable ? gapSelected(view.state) : null;
                if (!gap) return false;
                const { from, to } = gap;
                const content = view.state.doc.slice(from, to);
                const index = taken.filter((each) => each.to <= from).length;
                fill(view, "");
                own = { from, to: from, content };
                taken.splice(index, 0, own);
                return false;
              },
              compositionend: (view) => {
                const gone = own;
                own = null;
                if (gone) setTimeout(() => giveBack(view, gone), COMPOSED_MS);
                return false;
              },
              beforeinput: (view, event) => {
                if (view.composing || event.isComposing || !event.data)
                  return false;
                if (!/^insert(Text|Replacement)/.test(event.inputType))
                  return false;
                if (!fill(view, event.data)) return false;
                event.preventDefault();
                return true;
              },
            },
          },
        }),
      ];
    },
  });
}

/** Props of `TextEditGapCapsule`. */
export interface TextEditGapCapsuleProps {
  /** The editor the gap is in. */
  editor: Editor;
  /** What the host offers for the gap; nothing shows when that is null. */
  offer: (gap: Gap) => TextEditGapOffer | null;
  /** Writes a change as an undo step of its own. */
  ownStep: (view: Editor["view"], tr: Transaction) => void;
  /** Px to keep free at the window's top and bottom. */
  safeArea: { top: number; bottom: number };
  /** Goes up each time the keyboard asks for the first button. */
  focus: number;
  /** The focus went somewhere else. */
  onLeave: (to: EventTarget | null) => void;
}

/** A row of the list, as a menu's. */
const ROW =
  "flex min-w-0 items-center gap-1.5 rounded-item px-2 py-1 text-start text-sm outline-hidden pointer-coarse:touch-row pointer-coarse:px-3 hover:bg-state-hover focus:bg-state-hover [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground";

/**
 * What the host offers for the selected gap, under it: a list when there is something to choose
 * from, a capsule when there is only something to press.
 *
 * @example
 * <TextEditGapCapsule editor={editor} offer={gapOffer} ownStep={ownStep} safeArea={area} focus={0} onLeave={leave} />
 */
export function TextEditGapCapsule({
  editor,
  offer,
  ownStep,
  safeArea,
  focus,
  onLeave,
}: TextEditGapCapsuleProps) {
  const gap = useEditorState({
    editor,
    selector: ({ editor: ed }) =>
      ed.isEditable ? gapSelected(ed.state) : null,
  });
  if (!gap) return null;
  const fill = (markdown: string) => {
    // It may come late: only while the same gap is still selected in a text that can be changed.
    if (editor.isDestroyed || !editor.isEditable) return;
    const now = gapSelected(editor.state);
    if (now?.from !== gap.from || now.words !== gap.words) return;
    if (now.key !== gap.key) return;
    const { schema, tr, doc } = editor.state;
    const marks = plain(doc.nodeAt(gap.from)!.marks);
    const words = oneLine(markdown.trim());
    const parsed = editor.markdown?.parse(words) as JSONContent | undefined;
    const [line, ...more] = parsed?.content ?? [];
    // One line, as text: "31. January" is a date here, not a list.
    const nodes =
      line?.type === "paragraph" && more.length === 0
        ? (line.content ?? []).map((each) => schema.nodeFromJSON(each))
        : words
          ? [schema.text(words)]
          : [];
    tr.replaceWith(
      gap.from,
      gap.to,
      nodes.map((node) => (node.marks.length > 0 ? node : node.mark(marks))),
    );
    const end = tr.mapping.map(gap.to);
    tr.setMeta(FILLED, { from: gap.from, to: end });
    ownStep(editor.view, tr.setSelection(TextSelection.create(tr.doc, end)));
    editor.view.focus();
  };
  const offered = offer(gap);
  if (!offered) return null;
  const { question, answers = [], actions = [] } = offered;
  const list = Boolean(question) || answers.length > 0;
  if (!list && actions.length === 0) return null;
  return (
    <GapToolbar
      key={gap.from}
      editor={editor}
      name={question ?? `Fill in “${gap.words}”`}
      list={list}
      safeArea={safeArea}
      focus={focus}
      onLeave={onLeave}
    >
      {question ? (
        <p aria-hidden className="px-2 py-1 text-xs text-muted-foreground">
          {question}
        </p>
      ) : null}
      {answers.map(({ value, label, note }) => (
        <Toolbar.Button key={value} className={ROW} onClick={() => fill(value)}>
          <span className="truncate">{label ?? value}</span>
          {note ? (
            <span className="ms-auto shrink-0 ps-6 text-xs text-muted-foreground">
              {note}
            </span>
          ) : null}
        </Toolbar.Button>
      ))}
      {actions.map(({ label, icon, onSelect }) =>
        list ? (
          <Toolbar.Button
            key={label}
            className={cn(ROW, "text-muted-foreground")}
            onClick={() => onSelect(fill)}
          >
            {icon}
            <span className="truncate">{label}</span>
          </Toolbar.Button>
        ) : (
          <Toolbar.Button
            key={label}
            render={<Button variant="ghost" onClick={() => onSelect(fill)} />}
          >
            {icon}
            {label}
          </Toolbar.Button>
        ),
      )}
    </GapToolbar>
  );
}

/** Mounted only while there is a gap to stand under. */
function GapToolbar({
  editor,
  name,
  list,
  safeArea,
  focus,
  onLeave,
  children,
}: Pick<
  TextEditGapCapsuleProps,
  "editor" | "safeArea" | "focus" | "onLeave"
> & { name: string; list: boolean; children: React.ReactNode }) {
  const ref = React.useRef<HTMLDivElement>(null);
  usePlacedUnder(ref, editor, "[data-gap=active]", safeArea);
  const seen = React.useRef(focus);
  React.useEffect(() => {
    if (seen.current === focus) return;
    seen.current = focus;
    ref.current?.querySelector<HTMLElement>("button")?.focus();
  }, [focus]);
  return (
    <Toolbar.Root
      ref={ref}
      data-slot="text-edit-gap-actions"
      aria-label={name}
      orientation={list ? "vertical" : "horizontal"}
      style={{ position: "fixed" }}
      onMouseDown={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        editor.view.focus();
      }}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget as Node)) return;
        if (document.hasFocus()) onLeave(event.relatedTarget);
      }}
      className={cn(
        list
          ? "flex min-w-52 flex-col rounded-card border border-popover-border surface-popup bg-popover p-1.25 text-popover-foreground shadow-md"
          : SUGGESTION_SURFACE,
        "z-50 max-w-[calc(100vw-1rem)] animate-in duration-quick ease-enter fade-in-0 print:hidden",
      )}
    >
      {children}
    </Toolbar.Root>
  );
}
