// @vegastack text-edit@0.205.10 sha256-ativbBTVgn/f961iKkDt5gXulD4AaQx1TrdJZ0s+dZQ=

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
  TextSelection,
  type EditorState,
  type Transaction,
} from "@tiptap/pm/state";
import { Decoration, DecorationSet, type NodeView } from "@tiptap/pm/view";
import type { Node as PMNode } from "@tiptap/pm/model";
import { Toolbar } from "@base-ui/react/toolbar";
import { cn } from "@vegastack/design";
import { GAP_CLASS, type Gap } from "@/lib/text-edit-grammar";
import { Button } from "@/components/ui/button";
import type { TextEditGapOffer } from "@/components/ui/text-edit";
import {
  SUGGESTION_SURFACE,
  usePlacedUnder,
} from "@/components/ui/text-edit-suggestions";

/* ---
A gap: a piece of the text still to fill in. It is one thing: a press, or an arrow key into it,
selects all of it, and what is typed then takes its place as plain text.
--- */

/** The gap the selection holds, exactly. */
export function gapSelected(state: EditorState): (Gap & { at: number }) | null {
  const { selection, doc } = state;
  if (!(selection instanceof TextSelection)) return null;
  if (selection.to - selection.from !== 1) return null;
  const node = doc.nodeAt(selection.from);
  return node?.type.name === "gap"
    ? { ...gapOf(node), at: selection.from }
    : null;
}

const gapOf = (node: PMNode): Gap => ({
  words: String(node.attrs.words ?? ""),
  key: node.attrs.key ?? null,
});

const select = (state: EditorState, at: number): Transaction =>
  state.tr
    .setSelection(TextSelection.create(state.doc, at, at + 1))
    .scrollIntoView();

/**
 * Selects the gap after the selection, or before it, and returns it; null when there is none.
 *
 * @example
 * selectGapIn(editor, "next"); // { words: "customer", key: "company.name" }
 */
export function selectGapIn(
  editor: Editor,
  to: "next" | "previous",
): Gap | null {
  const { state } = editor;
  const { from, to: end } = state.selection;
  let found: { node: PMNode; at: number } | null = null;
  state.doc.descendants((node, at) => {
    if (node.type.name !== "gap") return !(found && to === "next");
    if (to === "next" ? !found && at >= end : at < from) found = { node, at };
    return false;
  });
  if (!found) return null;
  const { node, at } = found as { node: PMNode; at: number };
  editor.view.dispatch(select(state, at));
  return gapOf(node);
}

/** A gap in the editor: its words, and for a screen reader that they are still to fill in. */
export function gapView(node: PMNode): NodeView {
  const dom = document.createElement("span");
  dom.className = cn(GAP_CLASS, "cursor-pointer");
  dom.dataset.type = "gap";
  dom.dataset.slot = "text-edit-gap";
  dom.contentEditable = "false";
  const note = document.createElement("span");
  note.className = "sr-only";
  note.textContent = ", to fill in";
  dom.append(String(node.attrs.words ?? ""), note);
  return { dom };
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
      const step = (by: 1 | -1) => () => {
        const { state, view } = this.editor;
        const { selection } = state;
        if (!selection.empty) return false;
        const { nodeBefore, nodeAfter, pos } = selection.$from;
        const beside = by === 1 ? nodeAfter : nodeBefore;
        if (beside?.type.name !== "gap") return false;
        view.dispatch(select(state, by === 1 ? pos : pos - 1));
        return true;
      };
      const next = (to: "next" | "previous") => () =>
        gapSelected(this.editor.state) !== null &&
        selectGapIn(this.editor, to) !== null;
      return {
        ArrowRight: step(1),
        ArrowLeft: step(-1),
        Tab: next("next"),
        "Shift-Tab": next("previous"),
        "Alt-Enter": () =>
          gapSelected(this.editor.state) !== null && runtime.open(),
      };
    },
    addProseMirrorPlugins() {
      const { editor } = this;
      return [
        new Plugin({
          props: {
            decorations: (state) => {
              const gap = editor.isEditable ? gapSelected(state) : null;
              return gap
                ? DecorationSet.create(state.doc, [
                    Decoration.node(gap.at, gap.at + 1, {
                      class:
                        "rounded-mark bg-tag-orange-subtle selection:bg-transparent",
                      "data-active": "",
                    }),
                  ])
                : null;
            },
            handleClickOn(view, _pos, node, at, event) {
              if (node.type.name !== "gap" || !view.editable) return false;
              if (event.shiftKey || event.metaKey || event.ctrlKey)
                return false;
              view.dispatch(select(view.state, at));
              view.focus();
              return true;
            },
            // The browser would type beside an element it can't edit.
            handleKeyPress(view, event) {
              if (event.ctrlKey || event.metaKey || event.key.length !== 1)
                return false;
              if (!gapSelected(view.state)) return false;
              view.dispatch(
                view.state.tr.insertText(event.key).scrollIntoView(),
              );
              return true;
            },
          },
        }),
      ];
    },
  });
}

/** Props of `TextEditGapCapsule`. */
export interface TextEditGapCapsuleProps {
  editor: Editor;
  /** What the host offers for the gap; nothing shows when that is null. */
  offer: (gap: Gap) => TextEditGapOffer | null;
  /** Writes a change as an undo step of its own. */
  ownStep: (view: Editor["view"], tr: Transaction) => void;
  safeArea: { top: number; bottom: number };
  /** Goes up each time the keyboard asks for the first button. */
  focus: number;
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
    const now = gapSelected(editor.state);
    if (now?.at !== gap.at || now.words !== gap.words) return;
    const { schema, tr, doc } = editor.state;
    const { marks } = doc.nodeAt(gap.at)!;
    const words = markdown.trim();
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
      gap.at,
      gap.at + 1,
      nodes.map((node) => (node.marks.length > 0 ? node : node.mark(marks))),
    );
    const end = tr.mapping.map(gap.at + 1);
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
      key={gap.at}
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
  usePlacedUnder(ref, editor, "[data-type=gap][data-active]", safeArea);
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
