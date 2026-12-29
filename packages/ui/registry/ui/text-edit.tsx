// @vegastack text-edit@0.223.1 sha256-puNwfNNxNeRQjVdqYU54EF+lkJkuiWjbfYkzYBgEujs=

"use client";

import * as React from "react";
import type { Selection } from "@tiptap/pm/state";
import type { Editor, JSONContent } from "@tiptap/react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import {
  cn,
  mergeRefs,
  proseClassName,
  proseDocument,
} from "@vegastack/design";
import {
  MarkdownView,
  documentPrintClassName,
  type BlockViews,
  type MarkdownCitation,
  type MarkdownSectionMark,
  type LiveBlockRender,
  type TaskQueryRenderProps,
} from "@/components/ui/markdown-view";
import type { Gap, LiveBlockKind, MentionKind } from "@/lib/text-edit-grammar";
import type { AppEmbed, EmbedProviders } from "@/lib/embed-providers";
import type { FileViewerItem } from "@/components/ui/file-viewer";
import type { AvatarHue } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useInlineChipResolver } from "@/components/ui/inline-chip";
import { ListError } from "@/components/ui/list-error";
import { loadPart, type LoadPartMiss } from "@/lib/load-part";
import { useHydrated } from "@/lib/server-label";
import type { TextAnchor } from "@/lib/text-anchor";
import type { TextEditBlock } from "@/lib/text-edit-schema";
import type { TaskInlinePerson } from "@/components/ui/task-inline";
import type { Doc as YDoc } from "yjs";
import type { Awareness } from "y-protocols/awareness";

export type { Gap, LiveBlockKind, MentionKind } from "@/lib/text-edit-grammar";
export type { TextAnchor } from "@/lib/text-anchor";
// Type only: the schema module (and Tiptap) stays out of the light first paint.
export type { TextEditBlock } from "@/lib/text-edit-schema";

/* ------------------------------------------------------------------------------------------------
 * Slash commands
 * ----------------------------------------------------------------------------------------------*/

/** A block the `/` menu can insert. */
export type TextEditSlashCommand =
  | "text"
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "bulletList"
  | "orderedList"
  | "taskList"
  | "blockquote"
  | "callout"
  | "toggle"
  | "codeBlock"
  | "diagram"
  | "table"
  | "image"
  | "video"
  | "audio"
  | "file"
  | "bookmark"
  | "divider"
  | "link";

/**
 * Every slash command, in menu order — the default `slashCommands`. `file` shows only when
 * `onFileUpload` is set, `diagram` only when `blockViews.mermaid` is, `bookmark` only with
 * `bookmarks`.
 */
/**
 * Every floating part of an editing `TextEdit` — the bubble menu, link and image panels, the slash
 * and mention menus, block and table menus. Focus moving into one of them stays in the edit
 * session; a host wrapping the editor (an inline property editor) uses it to tell "focus left the
 * editor" from "focus went into the editor's own panel".
 *
 * @example
 * if ((next as Element | null)?.closest(TEXT_EDIT_SESSION_SELECTOR)) return; // still editing
 */
export const TEXT_EDIT_SESSION_SELECTOR =
  "[data-slot=text-edit-bubble-menu],[data-slot=text-edit-link],[data-slot=text-edit-image],[data-slot=text-edit-media],[data-slot=text-edit-turn-into],[data-slot=text-edit-link-card],[data-slot=text-edit-paste],[data-slot=text-edit-suggestion],[data-slot=text-edit-gap-actions],[data-slot=text-edit-suggestions],[data-slot=suggestion-menu],[data-slot=suggestion-menu-sheet],[data-slot=text-edit-table-grip],[data-slot=text-edit-table-add],[data-text-edit-menu]";

export const TEXT_EDIT_SLASH_COMMANDS: readonly TextEditSlashCommand[] = [
  "text",
  "h1",
  "h2",
  "h3",
  "h4",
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
  "bookmark",
  "divider",
  "link",
];

/** A smaller set for comments and replies: lists, a quote, code and links — no headings. */
export const TEXT_EDIT_COMPACT_SLASH_COMMANDS: readonly TextEditSlashCommand[] =
  ["bulletList", "orderedList", "taskList", "blockquote", "codeBlock", "link"];

/* ------------------------------------------------------------------------------------------------
 * Mentions, uploads, outline, comment anchors
 * ----------------------------------------------------------------------------------------------*/

/**
 * One kind the `@` menu offers (`TextEditMentions.kinds`): its id (`MENTION_KIND_PATTERN`), how
 * it is named and drawn, and where its group sits.
 */
export interface MentionKindConfig {
  /** The kind's id — written into the Markdown as `mention://<id>/…`. */
  id: MentionKind;
  /** One of it, in a sentence: "Page", "Family". */
  noun: string;
  /** The menu's group heading: "Pages", "Families". */
  plural: string;
  /**
   * The kind's icon, in the menu and on the chip (16px in the menu, 1em on a chip). A built-in
   * kind (`user`, `agent`) has its own; any other falls back to a link glyph.
   * @default the built-in kind's icon, else a link glyph
   */
  icon?: React.ReactNode;
  /**
   * Where its group sits in the menu: lower first; kinds with the same order keep array order.
   * With a query, groups sit by their best match on the name first (the whole name, its start, a
   * word's start, anywhere), then by `order`.
   */
  order: number;
}

/** One result the `@` menu offers. */
export interface MentionOption {
  /** What it is: one of the menu's `kinds`. */
  kind: MentionKind;
  /** The target's id — written into the Markdown as `mention://<kind>/<id>`. */
  id: string;
  /** The name shown in the menu and on the chip. */
  label: string;
  /**
   * A second, muted line of context (an email, a folder, a status).
   * @default undefined
   */
  description?: string;
  /**
   * Replaces the kind's icon in the menu (a page's emoji, a person's avatar).
   * @default undefined
   */
  icon?: React.ReactNode;
  /**
   * Shows the option under this heading ("Recent") instead of its kind's: every such group comes
   * first, in the order its options arrive, ahead of the kinds' groups (with `order: "answer"`,
   * where it arrives). Its kind must still be one of the menu's `kinds`.
   * @default undefined — the kind's own group
   */
  group?: string;
  /**
   * When `description` shows: always, or only on the highlighted row. With `sections`, a
   * person's description (an email) shows only on the highlighted row unless another person in
   * the menu has the same name; pass `"always"` for a note that must stay in view ("Can't see
   * this page").
   * @default "active" for a person in a menu with `sections`, else "always"
   */
  descriptionShown?: "always" | "active";
}

/**
 * A section of the `@` menu (`TextEditMentions.sections`): `people` (the `user` kind), `agents`
 * (the `agent` kind) or `records` (every other kind, a group per kind under its `plural`).
 */
export type MentionSection = "people" | "agents" | "records";

/** One row of the `@` menu that opens a submenu (`TextEditMentions.submenus`). */
export interface TextEditMentionSubmenu {
  /** Its words: "Agents", "People", "Pages and records". */
  label: string;
  /** The kinds it holds; more than one, and each has its own heading inside. */
  kinds: readonly MentionKind[];
  /** Its icon. @default undefined — its first kind's icon */
  icon?: React.ReactNode;
}

/** What `TextEditMentions.search` is asked with besides the query. */
export interface TextEditMentionSearchOptions {
  /** Aborts once no menu waits for this answer any more. */
  signal: AbortSignal;
  /**
   * The one kind asked for (`@task …`, or <kbd>Tab</kbd>): answer only that kind.
   * @default undefined — every kind in `kinds`
   */
  only?: MentionKind;
}

/** One field of a record the `@` menu offers once the record is picked (`TextEditMentions.fields`). */
export interface TextEditMentionField {
  /**
   * What goes in: an ordinary mention, of a kind the `InlineChipProvider` draws as a value
   * (`look: "value"`). Its `label` is what is stored, so keep it neutral ("Value"): what the field
   * holds comes to each reader from the provider.
   */
  mention: { kind: MentionKind; id: string; label: string };
  /** The field's name: "Expected to close". */
  label: string;
  /** Its icon. @default undefined */
  icon?: React.ReactNode;
  /** What it holds right now, as this person may read it ("€18,900"). @default undefined */
  now?: string | null;
}

/** The `@` menu's source: which kinds it offers, and the search behind it. */
export interface TextEditMentions {
  /**
   * The kinds the menu offers, each a group under its `plural` heading, in `order` (People ·
   * Pages · Files · …); with a query, the group holding the best match on the name comes first.
   * Each group keeps its results in the order they arrive. A result of a kind not listed here is
   * not shown.
   */
  kinds: readonly MentionKindConfig[];
  /**
   * Results for what follows the `@`: asked at once when the menu opens, then 120ms after the
   * last keystroke. The signal aborts when the query changes and nothing else waits for that
   * answer. Answers are kept per query (`cacheKey`) and shown at once when the query comes back
   * (asked again after 30 seconds, the kept answer on show meanwhile). The menu shows at most
   * five per kind. A query that starts with a kind's id, noun or plural and a space (`@task `,
   * `@pages roadmap`, or picked with <kbd>Tab</kbd>) asks for that kind only: `only` names it
   * and `query` is the rest. Reject (throw) when the search fails: the menu says so and offers
   * Retry; an empty array means nothing matched.
   */
  search: (
    query: string,
    options: TextEditMentionSearchOptions,
  ) => Promise<MentionOption[]>;
  /**
   * Names everything `search`'s answers depend on besides the query (who asks, the kinds, the
   * record written in): every editor in the tab with the same key shares one set of answers, so
   * a menu another editor (or `prefetchMentions`) asked for shows at once. Leave it out when the
   * answers belong to this `mentions` object alone.
   * @default undefined — answers kept for this `mentions` object
   */
  cacheKey?: string;
  /**
   * A person picked `option` from the `@` menu and its chip is in the text: where the chip sits on
   * screen, to anchor something to it. With `fields`, once that step is over and the name stayed.
   * Only a pick here calls it, never a pasted link, loaded text
   * or a collaborator's edit.
   * @default undefined
   */
  onPick?: (
    option: MentionOption,
    at: { top: number; right: number; bottom: number; left: number },
  ) => void;
  /**
   * A second step after a pick: what of the record to show. Its name goes in at once, and this
   * menu stands under it: "Name only", then these fields with what each holds now; choosing
   * one puts the field in the name's place, all of it one undo step. Escape, a click elsewhere or
   * simply writing on keeps the name. Answer `null` for a record without fields (no second step);
   * an empty list, or a rejection, closes the menu.
   * @default undefined — a pick is done
   */
  fields?: (
    option: MentionOption,
    options: { signal: AbortSignal },
  ) => Promise<readonly TextEditMentionField[]> | null;
  /**
   * A pasted link to one of the app's own records, as the mention it becomes. Return `null` at
   * once for a link that is not the app's (it stays a link, titled through the
   * `InlineChipProvider`'s `linkPreview`); return a promise for one that is — the record it
   * names, as the reader may see it (a `restricted:` id for one they may not open), or `null`
   * when it names nothing to mention, and the paste stays a link. The pasted URL lands at once
   * as text; the mention replaces it when the answer comes, unless the text was edited
   * meanwhile, and a small popover offers **Mention · Link** until the next keystroke, click or
   * Escape. ⌘Z right after puts the URL back as text.
   * @default undefined — a pasted link is a link
   */
  fromUrl?: (
    url: string,
    options: { signal: AbortSignal },
  ) => Promise<MentionOption | null> | null;
  /**
   * Fixed sections, in this order: People, then Agents, then Records — each record kind its own
   * group, nearest match first — whatever the query matches best (an option's own `group`,
   * "Recent", still comes first). A section left out is not shown. People and agents show their
   * avatar (an agent's is the bot variant) when the option brings no `icon`, and a person's email
   * shows only on the highlighted row unless two people share the name.
   * @default undefined — groups by kind, ordered by `order` and the query's best match
   */
  sections?: readonly MentionSection[];
  /**
   * How the menu orders its groups. `kinds`: by each kind's `order` (and `sections`), the group
   * holding the best match first. `answer`: as `search` answers — each group (an option's own
   * `group`, else its kind) where its first option arrives, so a source that ranks its own
   * groups (the record the person is on, then Recent, then each kind) is shown as it ranks them;
   * typing filters those rows in place until the next answer comes. Either way a kind shows at
   * most five rows (twenty under a kind filter); `sections` still decides which kinds are offered
   * and how people and agents are drawn.
   * @default "kinds"
   */
  order?: "kinds" | "answer";
  /**
   * Before anything is typed, the kinds that each open from one row, in this order, under the
   * options that carry a `group` of their own ("Recent"): "Agents ›", "People ›", "Pages and
   * records ›". A submenu shows up to twenty of a kind; one with nothing in it is not shown, and a
   * kind in none of them stays in the list. As soon as something is typed (or a kind filter is on)
   * the menu is one flat list under group headings.
   * @default undefined — every kind in the list
   */
  submenus?: readonly TextEditMentionSubmenu[];
  /**
   * Whether each group shows its heading. Off, the menu is one plain list: rows that say their kind
   * on a second line (`menuSize="lg"`) need none.
   * @default true
   */
  headings?: boolean;
}

/** What an image upload resolves to: the image's final URL (and optional alt text and size). */
export interface TextEditImageUpload {
  /** The uploaded image's URL, written into the Markdown as `![alt](src)`. */
  src: string;
  /** Alt text for the image.
   * @default undefined */
  alt?: string;
  /** Intrinsic width in px. Read from the file when omitted: the size is stored with the image
   * (`![alt|320x180](src)` in Markdown), so its box is reserved before it loads.
   * @default undefined */
  width?: number;
  /** Intrinsic height in px (with `width`).
   * @default undefined */
  height?: number;
}

/**
 * What `onImageUpload` and `onFileUpload` are handed with the file.
 *
 * @example
 * onImageUpload={(file, { signal, onProgress }) => upload(file, { signal, onProgress })}
 */
export interface TextEditUploadOptions {
  /** Aborts when the placeholder is deleted or the editor unmounts (`TEXT_EDIT_UPLOAD_ABORT`). */
  signal: AbortSignal;
  /**
   * Report how far the upload is (0–1): the placeholder shows it — a bar on an image, a ring on a
   * file chip — instead of a spinner. Optional to call.
   */
  onProgress: (fraction: number) => void;
}

/** What a file upload resolves to: a link inserted as `[name](href)`, shown as a file chip. */
export interface TextEditFileUpload {
  /** The file's URL; one starting with `fileLinkPrefix` renders as a file chip. */
  href: string;
  /** The link text — the file's name. */
  name: string;
}

/** One heading in the document's outline. */
export interface TextEditOutlineItem {
  /** The heading's element id — its words, hyphenated, `-1`, `-2`… for a repeat. */
  id: string;
  /** `#` to `####`. */
  level: 1 | 2 | 3 | 4;
  /** The heading's text; a mention reads as `@label` (a restricted one as `@Restricted <noun>`). */
  text: string;
  /**
   * The heading's block id (`blockId`), stable across renames — what a heading link carries after
   * its slug (`#<slug>~<blockId>`). Absent before the editor is in, or when it has none yet.
   */
  blockId?: string;
}

/** What a host's `/` menu item can do once chosen (`TextEditSlashAction.onSelect`). */
export interface TextEditSlashActionContext {
  /**
   * Insert a mention chip at the caret, followed by a space — the chip the `@` menu inserts. In a
   * shared document a record's title is not stored (each reader's chip resolves it).
   */
  insertMention: (mention: { kind: string; id: string; label: string }) => void;
  /**
   * Insert content at the caret (ProseMirror JSON, a node or a list of nodes) — a block such as a
   * live task list. An empty paragraph the caret sits in is replaced.
   */
  insertContent: (content: JSONContent | readonly JSONContent[]) => void;
}

/** A host-defined `/` menu item (`slashActions`). */
export interface TextEditSlashAction {
  /** Stable id, unique among the host's items. */
  id: string;
  /** The row's text ("Page"). */
  label: string;
  /** Muted text after the label. @default undefined */
  description?: string;
  /** Extra words the `/` query matches. @default undefined */
  keywords?: readonly string[];
  /** The row's glyph (a lucide icon). */
  icon: React.ReactNode;
  /** Shown but not choosable. @default false */
  disabled?: boolean;
  /** Why it is disabled, shown in place of `description`. @default undefined */
  disabledReason?: string;
  /**
   * The heading it is listed under in the full menu ("Workspace"); host items with the same group sit
   * together, after the basic blocks on a `menuSize="lg"` menu and at the end otherwise.
   * @default "Insert"
   */
  group?: string;
  /** Chosen: the typed `/query` is already gone. */
  onSelect: (ctx: TextEditSlashActionContext) => void;
}

/** The row the `/` menu shows for what was typed in one's own words (`slashWish`). */
export interface TextEditSlashWish {
  /** What it will make ("Table: Floor, Fittings, Watts each"). */
  label: string;
  /** A muted line under it ("4 floors, filled in from this page"). @default undefined */
  description?: string;
  /** The row's glyph (a lucide icon). */
  icon: React.ReactNode;
  /** Chosen: the typed words are already gone. `query` is what stood there at that moment. */
  onSelect: (ctx: TextEditSlashActionContext, query: string) => void;
}

/** A list line, as `lineAside` and `lineMenu` see it. */
export interface TextEditLine {
  /** The line's own text (its nested lines left out). */
  text: string;
  /** The item's stable `blockId`; "" while it has none (a line just typed, outside collaboration). */
  blockId: string;
  /** Its place among the document's list lines, top to bottom, from 0. */
  index: number;
}

/** One row of a `lineMenu`. */
export interface TextEditMenuItem {
  /** Stable id, unique within the menu. */
  id: string;
  /** The row's text ("Forget this"). */
  label: string;
  /** A lucide icon before the label. @default undefined */
  icon?: React.ReactNode;
  /** Drawn in the destructive tone (a delete). @default false */
  destructive?: boolean;
  /** Shown but not choosable. @default false */
  disabled?: boolean;
  /** Chosen: the menu has closed. */
  onSelect: () => void;
}

/**
 * How a mention chip shows its target's state (`mentionStatus`): a done task's check, or a closed
 * target struck through with a status tag.
 */
export interface TextEditMentionStatus {
  /** A finished task: its chip leads with a check instead of the task glyph. @default false */
  done?: boolean;
  /** Strike the chip's label through (a canceled or duplicate task). @default false */
  struck?: boolean;
  /** A small tag after the label ("Canceled", "Duplicate"). @default undefined */
  status?: string;
  /**
   * A task's assignee: with `onTaskOpen`, a linked checklist line shows their avatar after the
   * title.
   * @default undefined
   */
  assignee?: TaskInlinePerson | null;
  /**
   * A task's due date, as the host words it ("Fri 31 Oct"): with `onTaskOpen`, a linked line shows
   * it as a small date chip.
   * @default undefined
   */
  due?: string | null;
  /** The due date has passed: the chip takes the destructive ink. @default false */
  overdue?: boolean;
}

/** An unlinked checklist line `onMakeTask` offers: its key and its text. */
export interface TextEditTaskItem {
  /**
   * The line's `blockId` (Create task gives it one if it has none): pass it back to
   * `linkTaskItems`. It follows the line through every edit, a collaborator's included.
   */
  key: string;
  /** The line's text, trimmed: the new task's suggested title. */
  text: string;
}

/**
 * What a host's selection action (`bubbleActions`) is handed.
 *
 * @example
 * bubbleActions={({ text, close }) => <Button size="sm" variant="ghost" onClick={() => { ask(text); close(); }}>Ask…</Button>}
 */
export interface TextEditBubbleContext {
  /** The selected text (blocks joined by line breaks). */
  text: string;
  /** Collapse the selection to its end — the bubble closes, the caret stays. */
  close: () => void;
}

/** Where `write` writes, and what. */
export interface TextEditWritingOptions {
  /**
   * `caret`: in the empty line the caret is in, or under its block. `inline`: at the caret, as part
   * of its line. Under the block with an id (`{ blockId }`), or at the document's `start` or `end`.
   * @default "caret"
   */
  at?: "caret" | "inline" | "start" | "end" | { blockId: string };
  /** The whole text, as Markdown. Leave it out when it comes in pieces (`add`, then `end`). */
  text?: string;
}

/** Text on its way into the document (`TextEditHandle.write`). */
export interface TextEditWriting {
  /** The next piece of Markdown, cut anywhere. */
  add: (markdown: string) => void;
  /** No more is coming; what is left still arrives. */
  end: () => void;
  /** Stop here and keep the words that came. <kbd>Esc</kbd> in the text and ⌘Z do too. */
  stop: () => void;
  /** Settles when the last word is in, or it was stopped. */
  done: Promise<"done" | "stopped">;
}

/** What a selected gap can be filled in with (`gapOffer`). */
export interface TextEditGapOffer {
  /** What is asked for: "When does the ceiling open?" */
  question?: string;
  /** Answers to choose from. `value` is the Markdown that takes the gap's place. */
  answers?: { value: string; label?: string; note?: string }[];
  /**
   * Other things to do. `fill` writes Markdown in the gap's place while it is still selected; for an
   * answer that comes later, use a suggestion over the gap's words.
   */
  actions?: {
    label: string;
    icon?: React.ReactNode;
    onSelect: (fill: (markdown: string) => void) => void;
  }[];
}

/** Where `onMakeTask` was asked from: the first line's element, to point a popover at. */
export interface TextEditMakeTaskContext {
  /** The first line's element (its `li`), or null when it is not on the page. */
  anchor: HTMLElement | null;
}

/** A checklist line to link to a task (`linkTaskItems`). */
export interface TextEditTaskLink {
  /**
   * The line's key, as `onMakeTask` gave it. The line is skipped once it is removed, its text
   * changed, or it was linked.
   */
  key: string;
  /** The task's id: the line's leading chip is `mention://task/<id>`. */
  id: string;
  /** The task's title, the chip's label (a shared document stores it empty). */
  label: string;
}

/**
 * A marked section (`sectionMarks`): a gutter marker on its heading and a bar along its blocks,
 * drawn as decorations — never written to the document and never moving the text. The same mark
 * `MarkdownView` draws in a read view.
 */
export type TextEditSectionMark = MarkdownSectionMark;

/** What `linkedTaskId` reads: a ProseMirror node, or anything shaped like one. */
export interface TextEditNodeLike {
  type: { name: string };
  attrs: Record<string, unknown>;
  firstChild: TextEditNodeLike | null;
}

/**
 * The task a checklist line is linked to: the id of its leading task mention, when `node` is a
 * task item whose first inline is a `mention` of kind `task` (VegaStack Markdown's linked task
 * line, `- [x] [@Order glass](mention://task/<id>)`); otherwise `null`.
 *
 * @example
 * linkedTaskId(editor.state.doc.nodeAt(pos)); // "t1" | null
 */
export function linkedTaskId(
  node: TextEditNodeLike | null | undefined,
): string | null {
  if (!node || node.type.name !== "taskItem") return null;
  const first = node.firstChild;
  if (!first || first.type.name !== "paragraph") return null;
  const inline = first.firstChild;
  if (
    !inline ||
    inline.type.name !== "mention" ||
    inline.attrs.kind !== "task" ||
    typeof inline.attrs.id !== "string" ||
    !inline.attrs.id
  )
    return null;
  return inline.attrs.id;
}

/** A heading's slug and block id — what `headingLinkHref` builds a link from. */
export interface TextEditHeadingAnchor {
  /** The heading's block id (`blockId`), stable across renames. Absent when it has none yet. */
  id?: string;
  /** The heading's slug: its words, hyphenated, `-1`, `-2`… for a repeat. */
  slug: string;
}

/**
 * Each viewer's own open and closed toggles in a shared document (`collaboration`), kept by the
 * host — `MarkdownView`'s `toggleState`, so one record serves the read view and the editor.
 */
export interface TextEditToggleState {
  /** Whether the toggle with this block id is open for this viewer; `fallback` is the document's default. */
  isOpen: (id: string, fallback: boolean) => boolean;
  /** The viewer opened or closed a toggle (a chevron click; never a find or link reveal). */
  onToggle: (id: string, open: boolean) => void;
}

/** The document's size, as `getStats` and `onStatsChange` report it. */
export interface TextEditStats {
  /** Words: runs of non-space characters. */
  words: number;
  /** Characters of text (block breaks not counted). */
  characters: number;
  /** Minutes to read at 230 words a minute, rounded up (0 for an empty document). */
  readingMinutes: number;
  /** Words in the selection; 0 when nothing is selected. */
  selectedWords: number;
}

/**
 * Where a highlight sits in a collaborative document: Yjs relative positions of its two boundaries
 * (`Y.encodeRelativePosition` bytes), each bound to the quoted character beside it. They follow
 * every edit — anyone's — exactly; once the whole quote is deleted they meet, and the highlight is
 * orphaned.
 */
export interface TextEditYAnchor {
  /** Before the first quoted character, bound to it (text typed before the quote stays outside). */
  start: Uint8Array;
  /** After the last quoted character, bound to it (text typed after the quote stays outside). */
  end: Uint8Array;
}

/**
 * A highlight's anchor: offsets, quote and context (`TextAnchor`), and — in a collaborative
 * editor — `y`, the relative positions that resolve it before the quote fallback is needed.
 */
export type TextEditAnchor = TextAnchor & {
  /** Yjs relative positions; set by a collaborative editor. @default undefined */
  y?: TextEditYAnchor;
};

/** A comment's highlight: its id and where it sits in the text. */
export interface TextEditAnnotation {
  /** The comment (thread) id — the highlight's `data-annotation`. */
  id: string;
  /**
   * Where it sits, as stored (`anchorFromRange` / `onAnnotationsLayout`). With `y` in a
   * collaborative editor, the relative positions place it; without, the quote does.
   */
  anchor: TextEditAnchor;
  /**
   * How many comments the thread holds — the number on its count pill (`annotationCounts`) and in
   * its accessible name. Absent (or below 1) counts as 1.
   * @default undefined
   */
  count?: number;
}

/** Where a highlight sits now, for laying out comments beside the text. */
export interface TextEditAnnotationLayout {
  /** The annotation's id. */
  id: string;
  /** The highlight's top edge, in px from the TextEdit root's top; null when orphaned. */
  top: number | null;
  /**
   * The highlight's current anchor (persist it when it moved); null when orphaned. In a
   * collaborative editor it keeps its `y` relative positions, which follow every edit unchanged.
   */
  anchor: TextEditAnchor | null;
}

/**
 * Which words a suggestion is about: an anchor as `getAnchorForSelection` gives it, or only the
 * `quote`, with some of the text around it when the words stand in the text more than once. With the
 * `blockId` of their block they are looked for in that block alone: when they don't stand there exactly
 * once, with the `prefix` and `suffix` given right beside them, the suggestion is out of date, and is
 * never drawn anywhere else.
 */
export type TextEditSuggestionWords = (
  TextEditAnchor | { quote: string; prefix?: string; suffix?: string }
) & { blockId?: string };

/**
 * Where a suggestion goes. Words alone: it replaces (or deletes) them. `after` and `before`: inside
 * the line, next to these words. `below`: a new block under the block that holds these words, or
 * under the one with this `blockId`; under a list line it is a new line. `start` and `end`: a new
 * block at the document's start or end.
 */
export type TextEditSuggestionPlace =
  | TextEditSuggestionWords
  | { after: TextEditSuggestionWords }
  | { before: TextEditSuggestionWords }
  | { below: TextEditSuggestionWords | { blockId: string } }
  | "start"
  | "end";

/** Where a suggestion comes from: the words of its link, and where they lead. */
export interface TextEditSuggestionSource {
  /** What it is, in a few words ("Site visit, 24 December, 12:40"). */
  label: string;
  /** Opens the source. Without it the label is only text. @default undefined */
  href?: string;
}

/**
 * A change someone (the Assistant, a proofreader, a colleague's words) proposes to the text. It is
 * drawn over the document and written into it only when it is kept: until then neither the saved
 * text, a copy, a print nor a collaborator has it.
 *
 * @example
 * { id: "1", from: "Tuesday", to: "Thursday", why: "You said so at 10:42" }
 */
export interface TextEditSuggestion {
  /** Stable id: the answer names it. */
  id: string;
  /**
   * Where it goes.
   * @default the words of `from`
   */
  place?: TextEditSuggestionPlace;
  /**
   * The words there now. When the text says something else by now, the suggestion is out of date: it
   * is not shown and can't be kept (`onSuggestionsGone`). So is one whose words run over the edge of a
   * table cell, a list line, a callout or a toggle.
   * @default the place's own quote
   */
  from?: string;
  /**
   * The new words, as Markdown; "" deletes the old ones. Without it there is nothing to write: the
   * words are only marked, with `why` said about them.
   * @default undefined
   */
  to?: string;
  /** The reason, or the command that made it ("Shorter"), in a few words. @default undefined */
  why?: string;
  /** Where it comes from. @default undefined */
  source?: TextEditSuggestionSource;
  /**
   * How certain it is. `guess` wears a dotted line. `unknown` is a question: it wears the dots too,
   * and Keep for all leaves it for the person to answer.
   * @default "yes"
   */
  sure?: "yes" | "guess" | "unknown";
  /**
   * `change`: the old words struck and the new ones beside them. `new`: the new words alone, in the
   * old ones' place. `mark`: only a line under the old words, for a list beside the page that shows
   * the change itself.
   * @default "change", and "mark" without `to`
   */
  show?: "change" | "new" | "mark";
  /** The hue of a `mark`'s line. @default "purple" */
  hue?: "red" | "blue" | "gray" | "orange" | "purple";
  /**
   * `working`: the new words are still being made, and the old ones shimmer. `arriving`: `to` still
   * grows. Neither can be kept yet.
   * @default "ready"
   */
  state?: "working" | "arriving" | "ready";
  /**
   * Words of `to` a person should check (names, numbers, dates the answer put in), each drawn under a
   * dotted blue line inside the new words. Matched as written, within a line.
   * @default undefined
   */
  check?: readonly string[];
  /**
   * The person asked for these words (Edit on a selection): its bar is the larger one, 13px under
   * the words and, below 640px wide, along the window's bottom, and while the words are made or
   * still coming it offers Stop, which answers `undo`. Without it the bar keeps its quiet size,
   * 6px under the words, and shows only once the words are ready (Proofread's finds).
   * @default false
   */
  asked?: boolean;
  /**
   * Why it could not be kept, in a few words ("Someone changed this line"), after
   * `onSuggestionsKeep` asked for it: it shows in the reason's place, and it can be kept again. Give the
   * suggestion back as a new object that has it; one made anew at every render leaves it out while it is
   * being kept.
   * @default undefined
   */
  refused?: string;
}

/** The imperative handle `handleRef` receives. */
export interface TextEditHandle {
  /**
   * Scroll a heading into view: its outline id (slug), its block id, or a heading link's
   * `<slug>~<blockId>` — the block id wins, so a renamed heading is still found, then the slug.
   * Closed toggles around it open for this viewer. Returns whether the heading was found.
   */
  scrollToHeading: (id: string) => boolean;
  /** The document's word and character counts, and the selection's words; null before the editor is in. */
  getStats: () => TextEditStats | null;
  /**
   * Open the find bar (what <kbd>⌘F</kbd> does inside the editor): a page's "Find in page" on a
   * phone. Mounts the editor first when it is not in yet. Needs an editable or read-only editor
   * with `findReplace`.
   */
  openFind: () => void;
  /** Commit pending edits now (before a comment is created, before navigating); resolves once uploads in flight have landed. */
  flush: () => Promise<void>;
  /**
   * Move focus into the editor: the caret where it was, or at the document's `start` or `end`.
   */
  focus: (position?: "start" | "end") => void;
  /**
   * Put `value` in place of the whole document now, focused or not, with the caret at its end: a
   * draft that arrived, a box emptied as it sends. Keys pressed right after land in the new text. It
   * is the host's own change: `onValueChange` and `onCommit` stay quiet, <kbd>⌘Z</kbd> starts from
   * it, and dictated words not settled yet go. Before the editor is in, it opens on this text.
   * Returns whether it was taken: never for a shared document or a diff.
   */
  setValue: (value: string) => boolean;
  /** The anchor of the current selection (with `y` in a collaborative editor), or null when nothing is selected. */
  getAnchorForSelection: () => TextEditAnchor | null;
  /** Pulse an annotation's highlight for 3 seconds and scroll it into view. */
  pulseAnnotation: (id: string) => void;
  /**
   * Write suggestions into the text, all of them (but the `unknown`) or those named, as one undo
   * step, and report them through `onSuggestionsAnswer`. Returns the ids that were written: one whose words changed
   * meanwhile, or that is still arriving, is left out. With `onSuggestionsKeep` it asks for them instead and
   * returns the ids asked for. Needs an editor that can be edited.
   */
  keepSuggestions: (ids?: readonly string[]) => string[];
  /** Let suggestions go, all of them or those named: the text stays as it is. Returns their ids. */
  undoSuggestions: (ids?: readonly string[]) => string[];
  /** Scroll a suggestion into view and make it the active one. Returns whether it was there. */
  revealSuggestion: (id: string) => boolean;
  /**
   * Write text that arrives word by word, about twenty words a second. Each word is part of the
   * document as it comes; all of them are one undo step. Null when the text can't be changed or
   * there is no place for it. Mounts the editor first when it is not in yet.
   *
   * @example
   * const writing = handle.write({ at: "end" });
   * for await (const chunk of answer) writing?.add(chunk);
   * writing?.end();
   */
  write: (options?: TextEditWritingOptions) => TextEditWriting | null;
  /**
   * Put a gap in place of the selection. Its words default to the selected ones. Returns false when
   * there are none, the text can't be changed, or `key` is no key (letters, digits, `.`, `_` and `-`,
   * up to 64).
   */
  setGap: (gap?: { words?: string; key?: string | null }) => boolean;
  /**
   * Select the gap after the caret, or before it, so that typing fills it in. Returns it, or null
   * when there is none that way.
   * @default "next"
   */
  selectGap: (to?: "next" | "previous") => Gap | null;
  /**
   * The host has saved the current document: advance the baseline Escape reverts to (and a commit
   * compares against) to it, so a later `escapeBehavior="revert"` never restores older text. It
   * also settles words a commit was refused: call it when the host keeps or drops them itself.
   */
  markSaved: () => void;
  /**
   * Upload files at the caret through the editor's own upload flow (the placeholder, spinner and
   * abort a paste or drop gets) — e.g. from an attach button's file picker. Needs `onImageUpload`
   * or `onFileUpload`; mounts the editor first when it is not in yet.
   */
  uploadFiles: (files: readonly File[]) => void;
  /**
   * Open the editor's file picker (images only without `onFileUpload`); the picked files upload
   * at the caret through `uploadFiles`. Mounts the editor first when it is not in yet.
   */
  pickFiles: () => void;
  /** How many uploads are still landing: a host shows "Uploading…" and guards leaving while any are. */
  pendingUploads: () => number;
  /**
   * What was typed or pasted before the editor is in still waits for it, so `value` lacks it (the
   * editor loads slowly, or couldn't): don't send or save yet.
   */
  pendingInput: () => boolean;
  /**
   * Type `@` at the caret and focus the editor, which opens the mention menu; a space goes first
   * when the caret follows a word, since `@` starts a mention only after a space. While the menu
   * is open it closes it, and an `@` already at the caret is used again. Needs `mentions`; mounts the editor first when it is not in yet.
   */
  openMentionMenu: () => void;
  /**
   * Put a mention's chip at the caret, as picking it from the `@` menu would (`onPick` included),
   * and focus the editor: for the same list opened elsewhere (a composer's + menu). Mounts the
   * editor first when it is not in yet.
   */
  insertMention: (mention: MentionOption) => void;
  /**
   * A shared document: forget what <kbd>⌘Z</kbd> would undo. For a host that replaced the text
   * under the reader (a version restored): undoing their earlier changes onto the new text would
   * splice the old text into it, letter by letter. Nothing happens in a document of one's own.
   */
  clearHistory: () => void;
  /**
   * Link checklist lines to tasks (after `onMakeTask` created them): each line's text becomes a
   * leading task chip — text after a matching plain-text title stays after the chip, otherwise
   * the whole line does (mentions included); nested content stays below — and its box becomes the
   * task's done state. A line removed, edited or linked since `onMakeTask` offered it is skipped. One undo step; never reported through `onTaskItemToggle`. Returns how
   * many lines were linked (0 before the editor is in).
   */
  linkTaskItems: (links: readonly TextEditTaskLink[]) => number;
  /**
   * Tick or untick every line linked to `taskId` (the task changed elsewhere). Not an undo step,
   * and never reported through `onTaskItemToggle`. Returns how many lines changed (0 before the
   * editor is in).
   */
  setTaskItemChecked: (taskId: string, checked: boolean) => number;
  /**
   * Put plain words where a mention stands ("Make it plain text"), as one undo step. `at` says
   * which of the mentions with this id, from 0 in reading order. False when it is gone, or this
   * person can't write here. A chip's own hover card gets the same through
   * `InlineChipResolver.preview`'s `replace`.
   * @example handle.current?.replaceMention("deal.d1.value", "€18,900");
   */
  replaceMention: (id: string, text: string, at?: number) => boolean;
  /**
   * Dictation: show words not yet settled at the caret, in muted ink, never italic (`text` null removes them).
   * They are drawn over the text, never part of it: never sent, saved or undone. Each call replaces
   * the words; the first one pins them where the caret is, and edits elsewhere keep them there.
   * Mounts the editor first when it is not in yet.
   */
  setInterim: (text: string | null) => void;
  /**
   * Dictation: the words are settled. Inserts `text` where the unsettled words stood (at the caret
   * when none show), as one undo step, removes the unsettled words and puts the caret after the
   * text; a space goes first when the text before doesn't end in one, and one stands after the caret
   * when a word follows.
   */
  commitInterim: (text: string) => void;
  /** Dictation stopped or failed: remove the unsettled words and insert nothing. */
  clearInterim: () => void;
  /** Dictation starts: `discardDictation` takes back what `commitInterim` writes from here on. */
  beginDictation: () => void;
  /**
   * Dictation thrown away: remove every word it wrote since `beginDictation`, the unsettled ones
   * too, as one undo step. What was typed, before or meanwhile, stays.
   */
  discardDictation: () => void;
}

/** Who this viewer is to collaborators: their caret, selection and name label wear it. */
export interface TextEditCollaborationUser {
  /** The member's (or agent's) id. */
  id: string;
  /** The name on their caret's label ("Asha Rao", "Claude (via Manoj)"). */
  name: string;
  /** Their colour — a tag hue, never a colour string. An agent always draws purple. */
  hue: AvatarHue;
  /** A person or a member's agent. @default "person" */
  kind?: "person" | "agent";
}

/**
 * A shared document. The editor binds to `document`'s XML fragment (`field`) and shows each
 * collaborator's caret from `provider.awareness`; the app owns the provider (Hocuspocus or any
 * other) — it is typed structurally, so the design system never imports one.
 */
/**
 * A version diff to show: the newer version's text with what changed marked — `ychange` marks on
 * changed text and a `ychange` attribute on whole blocks added or removed (`textEditDiffSchema()`,
 * the shape a Yjs snapshot diff of two version states produces).
 */
export interface TextEditDiffView {
  /** The diff, as a ProseMirror document. */
  doc: JSONContent;
  /**
   * What it is compared with, named above it after "Compared with" ("the previous
   * version", "the current text", a version's name). @default undefined
   */
  baseline?: React.ReactNode;
}

export interface TextEditCollaboration {
  /** The shared Yjs document. Never seeded by the editor: a server seeds it once. */
  document: YDoc;
  /** The XML fragment the document lives in. @default "default" */
  field?: string;
  /** The connection: its `awareness` carries carets and names; "synced" fires once it has the document. */
  provider: {
    awareness: Awareness;
    on: (event: "synced", listener: () => void) => unknown;
    off: (event: "synced", listener: () => void) => unknown;
  };
  /** This viewer, as this client announces itself (the server stamps the identity peers trust). */
  user: TextEditCollaborationUser;
  /**
   * Who a collaborator is, by their awareness client id — from an authority no client can write
   * (the collaboration server's authenticated identity for that connection). A caret's name, hue
   * and agent badge come only from here: the `user` fields a client writes into awareness are
   * never shown, so no one can draw a caret as someone else. Without it, or for an unknown client,
   * a caret is a plain grey bar with no name.
   */
  peer?: (clientId: number) => TextEditCollaborationUser | null | undefined;
  /** The document's Markdown, shown read-only until the editor is in (a server-rendered read copy). @default "" */
  readCopy?: string;
}

/* ------------------------------------------------------------------------------------------------
 * Styling — shared by the read view below and the editor (`text-edit-editor.tsx`)
 * ----------------------------------------------------------------------------------------------*/

/**
 * The editor surface (ProseMirror's `.tiptap` root) wears the shared `prose` recipe — the SAME
 * string `MarkdownView` puts on its root — so edited and rendered markdown are one typography.
 * Added here: no outline, no border and NO fill in any state — the caret is the focus cue
 * (`data-focus-cue="caret"`); the placeholder as a muted zero-height pseudo-element (the field placeholder ink, AA on the page) (no reflow on
 * the first keystroke), which becomes the "Type / for commands" hint while focused; the table
 * scroll box, the selected-cell wash and the column-resize line; and the selected-node wash
 * `MarkdownView` has no equivalent of.
 */
const editorBaseClassName = cn(
  proseClassName,
  "tiptap min-h-6 min-w-0 max-w-full outline-none",
  // The selected words: a pale blue under text that keeps its own ink, and the same while the focus
  // is in a menu the selection opened (`text-edit-held-selection`).
  // Held, it is padded out to the full line (1.29em is Geist's own height of a line of letters).
  "selection:bg-info/20 selection:text-current [&_.text-edit-held-selection]:bg-info/20 [&_.text-edit-held-selection]:box-decoration-clone [&_.text-edit-held-selection]:py-[calc((1lh_-_1.29em)/2)]",
  // Dictation's unsettled words stand in an empty line instead of its hint.
  "[&_p.is-editor-empty:has([data-slot=text-edit-interim])]:before:hidden",
  "[&_p.is-editor-empty:first-child]:before:pointer-events-none [&_p.is-editor-empty:first-child]:before:float-start [&_p.is-editor-empty:first-child]:before:h-0 [&_p.is-editor-empty:first-child]:before:text-muted-foreground [&_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]",
  // The zero-height placeholder holds one line: a narrow editor ends it with "…" instead of
  // wrapping a second line out of the box over what follows (a composer's buttons).
  "[&_p.is-editor-empty:first-child]:before:max-w-full [&_p.is-editor-empty:first-child]:before:overflow-x-clip [&_p.is-editor-empty:first-child]:before:text-ellipsis [&_p.is-editor-empty:first-child]:before:whitespace-nowrap",
  "[&_.tableWrapper]:my-2 [&_.tableWrapper]:w-full [&_.tableWrapper]:max-w-full [&_.tableWrapper]:overflow-x-auto [&_.selectedCell]:bg-accent",
  // A wide table fades at an edge with more beyond it (24px), like `MarkdownView`'s. CSS only —
  // scroll-driven, so nothing writes to the editable DOM ProseMirror watches; a browser without
  // scroll timelines shows no fade rather than a wrong one.
  "supports-[animation-timeline:scroll()]:[&_.tableWrapper]:scroll-fade-x [&_.tableWrapper]:[--scroll-fade-size:--spacing(6)] [&_.tableWrapper]:[--scroll-fade-reveal:--spacing(6)]",
  // Fixed layout: columns keep their width (equal, or as resized) while you type, and text wraps
  // inside its cell instead of pushing the other columns right.
  // The editor's own tables only (`.tableWrapper`), never a table a block view draws (an embedded
  // DataGrid sizes its own columns).
  "[&_.tableWrapper>table]:table-fixed",
  // A document ending in a table or an atom keeps room under it to click, where the caret goes.
  "[&.te-open-end]:pb-6",
  // Column resizing (editable only): a thin primary line on the hovered column border, and the
  // resize cursor while the pointer is on it. Scoped to the editor's own table cells (direct
  // children of `.tableWrapper`'s table): a bare `[&_td]:relative` also reached a table drawn
  // inside a block view — an embedded `DataGrid`, even one nested in an editor table's cell — and
  // beat its frozen cells' `sticky`, so the pinned column scrolled away.
  "[&_.tableWrapper>table>tbody>tr>td]:relative [&_.tableWrapper>table>tbody>tr>th]:relative [&_.column-resize-handle]:pointer-events-none [&_.column-resize-handle]:absolute [&_.column-resize-handle]:-inset-y-px [&_.column-resize-handle]:-end-px [&_.column-resize-handle]:w-0.5 [&_.column-resize-handle]:bg-primary/50 [&.resize-cursor]:cursor-col-resize",
  // A selected atom (a mention, a divider) gets a tint; a selected image keeps its own radius and
  // shows its outline instead (the image node view).
  "[&_.ProseMirror-selectednode:not([data-slot=text-edit-image-node])]:rounded-inline [&_.ProseMirror-selectednode:not([data-slot=text-edit-image-node])]:bg-accent",
  // An empty toggle title or body shows its hint (the Placeholder extension's `is-empty`).
  "[&_[data-slot=toggle-content]>[data-node-view-content-react]>.is-empty]:before:pointer-events-none [&_[data-slot=toggle-content]>[data-node-view-content-react]>.is-empty]:before:float-start [&_[data-slot=toggle-content]>[data-node-view-content-react]>.is-empty]:before:h-0 [&_[data-slot=toggle-content]>[data-node-view-content-react]>.is-empty]:before:text-muted-foreground [&_[data-slot=toggle-content]>[data-node-view-content-react]>[data-slot=toggle-summary].is-empty]:before:content-[attr(data-placeholder)] [&_[data-slot=toggle-content]>[data-node-view-content-react]>p.is-empty]:before:content-['Empty_toggle._Type_or_press_/_for_commands']",
);

/**
 * The editor surface at the document type scale (TYP-20): the `proseDocument` overlay merged over
 * the editor's own rules, then the print rules — the same metrics `MarkdownView` reads at with
 * `typeScale="document"`, so the swap from the read view into the editor moves nothing.
 */
const documentSurfaceClassName = cn(
  editorBaseClassName,
  Object.values(proseDocument).join(" "),
  // An image block sits 16 from its neighbours, as the read view's (`markdown-figure`) does.
  "[&_[data-slot=text-edit-image-node]]:my-4",
  documentPrintClassName,
);

/*
 * A version diff (`diff`): the same inks as `DiffView` — added text underlined on the success
 * tint, removed text struck through on the destructive tint, as `ins`/`del` (a cue beyond colour
 * either way) — and a whole block added or removed
 * (`data-ychange` on its element) tinted once, not again for each block inside it. Each change
 * starts with a visually hidden "Added:"/"Removed:" so a screen reader hears it.
 */
const diffClassName = cn(
  "[&_ins[data-ychange]]:rounded-mark [&_ins[data-ychange]]:bg-success/10 [&_ins[data-ychange]]:text-success-text [&_ins[data-ychange]]:underline [&_ins[data-ychange]]:decoration-success [&_ins[data-ychange]]:underline-offset-2 dark:[&_ins[data-ychange]]:bg-success/20",
  "[&_del[data-ychange]]:rounded-mark [&_del[data-ychange]]:bg-destructive/10 [&_del[data-ychange]]:text-destructive-text [&_del[data-ychange]]:line-through dark:[&_del[data-ychange]]:bg-destructive/20",
  "[&_:not(ins)[data-ychange=added]:not(:is([data-ychange]_*))]:rounded-mark [&_:not(ins)[data-ychange=added]:not(:is([data-ychange]_*))]:bg-success/10 [&_:not(ins)[data-ychange=added]:not(:is([data-ychange]_*))]:text-success-text [&_:not(ins)[data-ychange=added]:not(:is([data-ychange]_*))]:underline [&_:not(ins)[data-ychange=added]:not(:is([data-ychange]_*))]:decoration-success [&_:not(ins)[data-ychange=added]:not(:is([data-ychange]_*))]:underline-offset-2 dark:[&_:not(ins)[data-ychange=added]:not(:is([data-ychange]_*))]:bg-success/20",
  "[&_:not(del)[data-ychange=removed]:not(:is([data-ychange]_*))]:rounded-mark [&_:not(del)[data-ychange=removed]:not(:is([data-ychange]_*))]:bg-destructive/10 [&_:not(del)[data-ychange=removed]:not(:is([data-ychange]_*))]:text-destructive-text [&_:not(del)[data-ychange=removed]:not(:is([data-ychange]_*))]:line-through dark:[&_:not(del)[data-ychange=removed]:not(:is([data-ychange]_*))]:bg-destructive/20",
  "[&_img[data-ychange=added]]:outline-2 [&_img[data-ychange=added]]:outline-offset-2 [&_img[data-ychange=added]]:outline-success [&_img[data-ychange=removed]]:opacity-60 [&_img[data-ychange=removed]]:outline-2 [&_img[data-ychange=removed]]:outline-offset-2 [&_img[data-ychange=removed]]:outline-dashed [&_img[data-ychange=removed]]:outline-destructive",
  "[&_[data-ychange=added]:not(:is([data-ychange]_*))]:before:sr-only [&_[data-ychange=added]:not(:is([data-ychange]_*))]:before:content-['Added:_']",
  "[&_[data-ychange=removed]:not(:is([data-ychange]_*))]:before:sr-only [&_[data-ychange=removed]:not(:is([data-ychange]_*))]:before:content-['Removed:_']",
);

/** A diff's legend: what it is compared with, and the two inks. */
function DiffLegend({ baseline }: { baseline?: React.ReactNode }) {
  return (
    <p
      data-slot="text-edit-diff-legend"
      className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground"
    >
      {baseline !== undefined && baseline !== null ? (
        <span className="min-w-0 wrap-anywhere">Compared with {baseline}</span>
      ) : null}
      <ins className="rounded-mark bg-success/10 px-1 text-success-text underline decoration-success underline-offset-2 dark:bg-success/20">
        Added
      </ins>
      <del className="rounded-mark bg-destructive/10 px-1 text-destructive-text line-through dark:bg-destructive/20">
        Removed
      </del>
    </p>
  );
}

/*
 * `variant="composer"` — `Input`'s box (32px: a 1px border, 3px of padding and a 24px row; 14px
 * type from md, 16px on a phone) on a light fill, as a grid: the leading controls (attach), the
 * text, the actions (Send). The 24px controls sit 4px in from the border on every side — never on
 * the corners — centred on a single line and pinned to the last line as the text grows
 * (`self-end`); the text starts 8px in when nothing leads. One line of text is exactly the 24px row.
 * The text scrolls inside past about ten lines; the footer spans the row under it. Its corner is
 * the multi-line field's `rounded-card` (16), so as the text grows the box keeps a 16px corner
 * instead of turning into a stadium (Input's single line is the 10px `rounded-control`).
 */
const COMPOSER_ROOT = "grid min-h-8 items-end gap-x-1 bg-muted/30 p-[3px]";
const COMPOSER_LEADING =
  "col-start-1 row-start-1 flex shrink-0 items-center gap-1 self-end";
const COMPOSER_CONTENT =
  "relative row-start-1 max-h-[calc(10*1.5rem)] scroll-fade-y overflow-y-auto md:max-h-[calc(10*1.25rem+0.25rem)] [&>*]:py-0 [&>*]:text-base [&>*]:leading-6 md:[&>*]:text-sm md:[&>*]:leading-5 md:[&_[role=textbox]]:py-0.5 [&>*>*:first-child]:mt-0 [&>*>*:last-child]:mb-0 [&_[data-slot=inline-chip]]:before:hidden";
const COMPOSER_ACTIONS =
  "row-start-1 flex shrink-0 items-center gap-1 self-end";
// An empty footer (a host passing a wrapper with no files in it) takes no room.
const COMPOSER_FOOTER =
  "col-span-full row-start-2 min-w-0 px-1 pt-1 pb-1 has-[>:only-child:empty]:hidden";

/** While focused and empty, the placeholder yields to the slash hint. */
const slashHintClassName =
  "[&.ProseMirror-focused_p.is-editor-empty:first-child]:before:content-['Type_/_for_commands']";

/* ------------------------------------------------------------------------------------------------
 * Field bridge
 * ----------------------------------------------------------------------------------------------*/

function toCssLength(value: number | string | undefined): string | undefined {
  if (value == null) return undefined;
  return typeof value === "number" ? `${value}px` : value;
}

function isAriaInvalid(value: React.AriaAttributes["aria-invalid"]): boolean {
  return value !== undefined && value !== false && value !== "false";
}

function toAriaInvalidAttribute(
  value: React.AriaAttributes["aria-invalid"],
): string | undefined {
  if (!isAriaInvalid(value)) return undefined;
  return value === true ? "true" : String(value);
}

/** The ARIA wiring an enclosing `Field` resolved for the editor (see `FieldControlBridge`). */
interface FieldAria {
  id?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
  disabled?: boolean;
}

/**
 * DS-47: renders nothing, and reports the props Base UI's `Field.Control` resolved so `TextEdit`
 * can put them on its editable surface (the read view, then the contenteditable Tiptap creates),
 * which cannot itself BE the control element.
 */
function FieldControlBridge({
  control,
  onResolve,
}: {
  control: FieldAria;
  onResolve: (aria: FieldAria) => void;
}) {
  const {
    id,
    "aria-labelledby": labelledBy,
    "aria-describedby": describedBy,
    "aria-invalid": invalid,
    disabled,
  } = control;
  React.useLayoutEffect(() => {
    onResolve({
      id,
      "aria-labelledby": labelledBy,
      "aria-describedby": describedBy,
      "aria-invalid": invalid,
      disabled,
    });
  }, [id, labelledBy, describedBy, invalid, disabled, onResolve]);
  return null;
}

/* ------------------------------------------------------------------------------------------------
 * The lazily loaded editor
 * ----------------------------------------------------------------------------------------------*/

type EditorModule = typeof import("@/components/ui/text-edit-editor");

let editorLoad: Promise<EditorModule> | undefined;
/** True once the module is here: a `TextEdit` mounted after that swaps its editor in at once. */
let editorLoaded = false;

/** Fetch the editor module once. Safe to call on every hover and focus; a failed load retries. */
function loadEditor(): Promise<EditorModule> {
  editorLoad ??= import("@/components/ui/text-edit-editor").then(
    (module) => {
      editorLoaded = true;
      return module;
    },
    (error: unknown) => {
      editorLoad = undefined;
      throw error;
    },
  );
  return editorLoad;
}

/**
 * Why an upload's `signal` aborted (`signal.reason`): `removed` — the person deleted its placeholder
 * (let the file go); `unmounted` — the editor went away with the placeholder still in its text (a
 * host may keep the file, as an attachment).
 *
 * @example
 * if (signal.reason === TEXT_EDIT_UPLOAD_ABORT.unmounted) keepAsAttachment(file);
 */
export const TEXT_EDIT_UPLOAD_ABORT = {
  unmounted: "text-edit:unmounted",
  removed: "text-edit:removed",
} as const;

/**
 * `preloadTextEdit` — start loading the editor now, instead of on the first hover, focus or tap.
 * Once it has loaded, every `TextEdit` mounted afterwards swaps its editor in right after its
 * first paint. Call it where editing is about to start (a "New" dialog opening); a no-op on the
 * server.
 *
 * @example
 * <Button onPointerEnter={() => void preloadTextEdit()}>New task</Button>
 */
export function preloadTextEdit(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  return loadEditor().then(() => undefined);
}

function prefetchEditor() {
  void loadEditor().catch(() => {});
}

/** Props of `TextEditAction`. */
export interface TextEditActionProps extends Omit<
  React.ComponentProps<typeof Button>,
  "variant" | "size"
> {
  /** Its icon, drawn in the action's own ink. @default undefined */
  icon?: React.ReactElement<{ "aria-hidden"?: boolean; className?: string }>;
  /**
   * The one action that stands out (an AI edit): purple words on a lavender ground, solid purple
   * with white words while its menu is open (`aria-expanded` or `data-popup-open`).
   * @default false
   */
  accent?: boolean;
  /**
   * Its keys, shown in the tooltip an icon-only action gets ("⇧⌘R").
   * @default undefined
   */
  shortcut?: string;
}

/**
 * `TextEditAction` — a host's action in the selection's bubble, the dock and the phone's action bar
 * (`bubbleLead`, `bubbleActions`): 34px high at 14px in the bubble, 32px on a coarse pointer. A
 * press keeps the selection where it is. Icon-only (an `icon`, no words), its `aria-label` is its
 * tooltip, with `shortcut` after it: a "?" alone would read as Help.
 *
 * @example
 * bubbleLead={() => (
 *   <TextEditAction accent icon={<Sparkles />} onClick={openEdit}>Edit</TextEditAction>
 * )}
 */
export function TextEditAction({
  icon,
  accent = false,
  className,
  children,
  onMouseDown,
  shortcut,
  ...props
}: TextEditActionProps) {
  const button = (
    <Button
      variant="ghost"
      size="sm"
      data-slot="text-edit-action"
      data-accent={accent ? "" : undefined}
      onMouseDown={(event) => {
        // The selection stays while the action takes the press.
        event.preventDefault();
        onMouseDown?.(event);
      }}
      className={cn(
        // 34px over text; 36px at 16px in a phone's selection bar.
        "h-8.5 gap-1.5 px-2.75 text-sm pointer-coarse:h-9 pointer-coarse:px-3 pointer-coarse:text-base",
        accent &&
          "bg-tag-purple-subtle text-tag-purple-text hover:text-tag-purple-text aria-expanded:bg-tag-purple-text aria-expanded:text-background data-popup-open:bg-tag-purple-text data-popup-open:text-background",
        className,
      )}
      {...props}
    >
      {icon
        ? React.cloneElement(icon, {
            "aria-hidden": true,
            className: cn("size-4", icon.props.className),
            // Its own tone: the action's ink, not a ghost button's muted icon.
            ...({ "data-icon-tone": "" } as object),
          })
        : null}
      {children}
    </Button>
  );
  const label = props["aria-label"];
  if (!icon || children != null || !label) return button;
  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent shortcut={shortcut}>{label}</TooltipContent>
    </Tooltip>
  );
}

/* ------------------------------------------------------------------------------------------------
 * The `@` menu's answers, shared by every editor in the tab
 * ----------------------------------------------------------------------------------------------*/

/** How long a kept answer is shown without asking again. */
const MENTION_FRESH_MS = 30_000;
/** How many queries are kept per source (`cacheKey`). */
const MENTION_QUERIES_KEPT = 50;
/** How many sources are kept; the least recently asked goes first. */
const MENTION_SOURCES_KEPT = 24;

interface MentionAnswer {
  at: number;
  options: MentionOption[];
}

interface MentionAsking {
  promise: Promise<MentionOption[]>;
  controller: AbortController;
  /** Menus still waiting for it; the last one to stop waiting aborts it. */
  waiting: number;
}

/** What a `mentions` source's answers are kept under: its `cacheKey`, else the object itself. */
const mentionSourceKey = (source: TextEditMentions): unknown =>
  source.cacheKey ?? source;

const mentionQueryKey = (query: string, only: MentionKind | undefined) =>
  `${only ?? ""}\u0000${query}`;

/**
 * The tab's `@` answers by source and query, and the searches in flight: two menus (or a
 * prefetch and the menu it was for) asking the same thing share one request.
 */
class MentionAnswers {
  private answers = new Map<unknown, Map<string, MentionAnswer>>();
  private asking = new Map<unknown, Map<string, MentionAsking>>();

  private of(source: TextEditMentions) {
    const key = mentionSourceKey(source);
    let kept = this.answers.get(key);
    if (kept) this.answers.delete(key);
    else kept = new Map();
    // Most recently used last: the oldest source is dropped first.
    this.answers.set(key, kept);
    if (this.answers.size > MENTION_SOURCES_KEPT)
      this.answers.delete(this.answers.keys().next().value);
    return kept;
  }

  /** The kept answer for `query`, and whether it is still fresh. */
  peek(source: TextEditMentions, query: string, only?: MentionKind) {
    const hit = this.answers
      .get(mentionSourceKey(source))
      ?.get(mentionQueryKey(query, only));
    return hit
      ? { options: hit.options, fresh: Date.now() - hit.at < MENTION_FRESH_MS }
      : null;
  }

  /** Whether a fresh answer is kept or one is on its way. */
  covered(source: TextEditMentions, query: string, only?: MentionKind) {
    const at = mentionQueryKey(query, only);
    return (
      this.peek(source, query, only)?.fresh === true ||
      Boolean(this.asking.get(mentionSourceKey(source))?.has(at))
    );
  }

  /**
   * Ask `source` for `query` (joining a search already on its way), and keep the answer. With a
   * `signal`, this caller stops waiting when it aborts; the search itself aborts once no one
   * waits. A failed search is not kept.
   */
  /** Forget the flight for `at` (if it is still `flight`), and its source's map once empty. */
  private settle(key: unknown, at: string, flight: MentionAsking) {
    const flights = this.asking.get(key);
    if (flights?.get(at) !== flight) return;
    flights.delete(at);
    if (flights.size === 0) this.asking.delete(key);
  }

  ask(
    source: TextEditMentions,
    query: string,
    only?: MentionKind,
    signal?: AbortSignal,
  ): Promise<MentionOption[]> {
    const key = mentionSourceKey(source);
    const at = mentionQueryKey(query, only);
    let flights = this.asking.get(key);
    if (!flights) this.asking.set(key, (flights = new Map()));
    let flight = flights.get(at);
    if (!flight) {
      const controller = new AbortController();
      const started: MentionAsking = {
        controller,
        waiting: 0,
        promise: Promise.resolve()
          .then(() =>
            source.search(query, {
              signal: controller.signal,
              ...(only ? { only } : {}),
            }),
          )
          .then((options) => {
            // Stopped (no one waits, or the cache was cleared): never kept, never delivered.
            if (controller.signal.aborted)
              throw new DOMException("The search was stopped.", "AbortError");
            const kept = this.of(source);
            kept.delete(at);
            kept.set(at, { at: Date.now(), options });
            if (kept.size > MENTION_QUERIES_KEPT)
              kept.delete(kept.keys().next().value!);
            return options;
          })
          .finally(() => this.settle(key, at, started)),
      };
      flight = started;
      flights.set(at, flight);
    }
    const mine = flight;
    if (!signal) {
      // Nothing will stop waiting (a prefetch): it runs to the end.
      mine.waiting = Infinity;
      return mine.promise;
    }
    mine.waiting += 1;
    const stop = () => {
      mine.waiting -= 1;
      if (mine.waiting <= 0) {
        mine.controller.abort();
        this.settle(key, at, mine);
      }
    };
    signal.addEventListener("abort", stop, { once: true });
    const detach = () => signal.removeEventListener("abort", stop);
    mine.promise.then(detach, detach);
    return mine.promise;
  }

  clear() {
    for (const flights of this.asking.values())
      for (const flight of flights.values()) flight.controller.abort();
    this.asking.clear();
    this.answers.clear();
  }
}

/** The tab's one `MentionAnswers`, read by every `TextEdit`'s `@` menu. */
export const mentionAnswers = new MentionAnswers();

/**
 * `prefetchMentions` — ask `mentions` for what a bare `@` shows (unless a fresh answer is kept or
 * on its way), so the menu opens with its rows. Every `TextEdit` with `mentions` does this when
 * it takes focus; call it where a mention is likely before then (a chat box as it mounts). Keyed
 * by `cacheKey`; a no-op on the server.
 *
 * @example
 * React.useEffect(() => prefetchMentions(mentions), [mentions]);
 */
export function prefetchMentions(mentions: TextEditMentions | undefined): void {
  if (typeof window === "undefined" || !mentions?.kinds.length) return;
  if (mentionAnswers.covered(mentions, "")) return;
  mentionAnswers.ask(mentions, "").catch(() => {});
}

/**
 * `clearMentionCache` — forget every kept `@` answer and stop every search in flight: call it
 * when what the answers depend on changes for the whole tab (the person switches workspace).
 *
 * @example
 * onWorkspaceSwitch(clearMentionCache);
 */
export function clearMentionCache(): void {
  mentionAnswers.clear();
}

const LazyEditor = loadPart<
  React.ComponentProps<EditorModule["TextEditEditor"]> & {
    /** What was typed on the read view so far: it goes in with the editor. */
    typed: React.RefObject<ReadInput[]>;
    /** The reader edits this one, or misses what only the editor shows. */
    asked: boolean;
  }
>(() => loadEditor().then((module) => module.TextEditEditor), {
  failed: (miss, { rootRef, typed, asked }) => (
    <EditorMissed {...miss} rootRef={rootRef} typed={typed} asked={asked} />
  ),
});

/**
 * Under the read view when the editor couldn't load: Try again, and what was typed meanwhile, which
 * the read view can't show. Back online, it tries by itself. A message box nobody has touched
 * says nothing.
 */
function EditorMissed({
  again,
  busy,
  rootRef,
  typed,
  asked,
}: LoadPartMiss & {
  rootRef: React.RefObject<HTMLElement | null>;
  typed: React.RefObject<ReadInput[]>;
  asked: boolean;
}) {
  const [words, setWords] = React.useState("");
  const read = React.useEffectEvent(() => {
    // A Select all took what came before it in: the next words replace that.
    const kept = typed.current
      .map((input) => "key" in input && input.key === "Mod-a")
      .lastIndexOf(true);
    setWords(
      typed.current
        .slice(kept + 1)
        .map((input) => {
          if ("key" in input) return input.key === "Enter" ? "\n" : "";
          const files = "files" in input ? input.files : [];
          return [input.text, ...files.map((file) => file.name)].join(" ");
        })
        .join(""),
    );
  });
  // The host may have put another text in place, which drops them.
  React.useEffect(() => read());
  React.useEffect(() => {
    const root = rootRef.current;
    // Once the read view has kept it.
    let timer: ReturnType<typeof setTimeout> | undefined;
    const kept = () => {
      clearTimeout(timer);
      timer = setTimeout(() => read());
    };
    const events = ["beforeinput", "paste", "drop"];
    for (const type of events) root?.addEventListener(type, kept);
    return () => {
      clearTimeout(timer);
      for (const type of events) root?.removeEventListener(type, kept);
    };
  }, [rootRef]);
  const retry = React.useEffectEvent(again);
  React.useEffect(() => {
    const online = () => retry();
    window.addEventListener("online", online);
    return () => window.removeEventListener("online", online);
  }, []);
  // Asked for only now: it may have failed long ago. A new miss mounts anew, asked from the start.
  const before = React.useRef(asked);
  React.useEffect(() => {
    if (asked && !before.current) retry();
    before.current = asked;
  }, [asked]);
  if (!asked) return null;
  return (
    <div className="col-span-full pt-1">
      <ListError
        size="inline"
        things="the editor"
        onRetry={again}
        retrying={busy}
      />
      {words.trim() ? (
        <p className="ps-6 text-sm break-words whitespace-pre-wrap text-muted-foreground">
          Added once it loads: {words}
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Images in the viewer
 * ----------------------------------------------------------------------------------------------*/

const LazyFileViewer = React.lazy(() =>
  import("@/components/ui/file-viewer").then((module) => ({
    default: module.FileViewer,
  })),
);

/** Every image of a document — the read view's and the editor's — in reading order. */
const DOCUMENT_IMAGES =
  "img[data-slot=markdown-image],[data-slot=text-edit-image-node] img";

const IMAGE_TYPES: Record<string, string> = {
  avif: "image/avif",
  gif: "image/gif",
  jpeg: "image/jpeg",
  jpg: "image/jpeg",
  png: "image/png",
  svg: "image/svg+xml",
  webp: "image/webp",
};

/**
 * One document image as a `FileViewer` item: named by its alt text, else its file name. A proxied
 * image says its real name in `data-file-name`: the address it loads from names only the proxy.
 */
function imageItem(
  image: HTMLImageElement,
  index: number,
  downloadHref?: (src: string) => string | null | undefined,
): FileViewerItem {
  const src = image.currentSrc || image.src;
  let file = image.dataset.fileName ?? "";
  try {
    file ||= decodeURIComponent(
      new URL(src, document.baseURI).pathname.split("/").pop() ?? "",
    );
  } catch {
    // An unparsable URL: name it by its alt text or "Image".
  }
  const extension = /\.([a-z0-9]+)$/i.exec(file)?.[1]?.toLowerCase() ?? "";
  return {
    id: `${index}:${src}`,
    name: image.alt || file || "Image",
    contentType: IMAGE_TYPES[extension] ?? "image/*",
    src,
    downloadHref: downloadHref?.(image.getAttribute("src") ?? src) ?? src,
  };
}

/**
 * The document image viewer: `open(image)` shows that image in the `FileViewer`, paging through
 * every image inside `root`.
 */
function useImageViewer(
  root: React.RefObject<HTMLElement | null>,
  downloadHref?: (src: string) => string | null | undefined,
) {
  const [viewer, setViewer] = React.useState<{
    items: FileViewerItem[];
    index: number | null;
  } | null>(null);
  const open = React.useCallback(
    (image: HTMLImageElement) => {
      const images = [
        ...(root.current?.querySelectorAll<HTMLImageElement>(DOCUMENT_IMAGES) ??
          []),
      ].filter((each) => each.currentSrc || each.src);
      const index = images.indexOf(image);
      if (index === -1) return;
      setViewer({
        items: images.map((each, at) => imageItem(each, at, downloadHref)),
        index,
      });
    },
    [root, downloadHref],
  );
  /** Show one file (a file chip) in the viewer: rendered when it can be, else its info and download. */
  const openFile = React.useCallback((item: FileViewerItem) => {
    setViewer({ items: [item], index: 0 });
  }, []);
  const element = viewer ? (
    // Stays mounted once used, so closing plays the viewer's own exit.
    <React.Suspense fallback={null}>
      <LazyFileViewer
        items={viewer.items}
        index={viewer.index}
        onIndexChange={(index) =>
          setViewer((current) => current && { ...current, index })
        }
        onOpenChange={(next) => {
          if (!next)
            setViewer((current) => current && { ...current, index: null });
        }}
      />
    </React.Suspense>
  ) : null;
  return { open, openFile, element };
}

/** A file chip's link as a `FileViewer` item. */
function fileItem(
  href: string,
  name: string,
  contentType: string | null | undefined,
): FileViewerItem {
  return {
    id: href,
    name: name || "File",
    contentType: contentType || "application/octet-stream",
    src: href,
    downloadHref: href,
  };
}

/** The read view's image under an event, unless it sits inside a link (the link wins). */
function readImage(target: EventTarget): HTMLImageElement | null {
  const image = (target as Element).closest?.<HTMLImageElement>(
    "img[data-slot=markdown-image]",
  );
  return image && !image.closest("a") ? image : null;
}

/** Click or Enter/Space on a read-view image opens it; images become buttons for the keyboard. */
function useReadImages(
  root: React.RefObject<HTMLElement | null>,
  enabled: boolean,
  open: (image: HTMLImageElement) => void,
) {
  // The images made buttons, so turning the viewer off (or unmounting) gives them back as they were.
  const madeRef = React.useRef(new Set<HTMLImageElement>());
  React.useEffect(() => {
    if (!enabled) return;
    for (const image of madeRef.current)
      if (!image.isConnected) madeRef.current.delete(image);
    for (const image of root.current?.querySelectorAll<HTMLImageElement>(
      "img[data-slot=markdown-image]",
    ) ?? []) {
      if (image.closest("a") || image.hasAttribute("data-viewer")) continue;
      image.setAttribute("data-viewer", "");
      image.tabIndex = 0;
      image.setAttribute("role", "button");
      image.setAttribute(
        "aria-label",
        image.alt ? `Open image: ${image.alt}` : "Open image",
      );
      madeRef.current.add(image);
    }
  });
  React.useEffect(() => {
    if (!enabled) return;
    const made = madeRef.current;
    return () => {
      for (const image of made)
        for (const name of ["data-viewer", "tabindex", "role", "aria-label"])
          image.removeAttribute(name);
      made.clear();
    };
  }, [enabled]);
  return {
    onClick: (event: React.MouseEvent) => {
      const image = enabled ? readImage(event.target) : null;
      if (!image) return;
      event.preventDefault();
      open(image);
    },
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const image = enabled ? readImage(event.target) : null;
      if (!image || event.target !== image) return;
      event.preventDefault();
      open(image);
    },
  };
}

/** Props accepted by `ImageViewerScope`. */
export interface ImageViewerScopeProps extends React.ComponentProps<"div"> {
  /**
   * Leave the images as plain pictures.
   * @default false
   */
  disabled?: boolean;
  /**
   * The link the viewer's Download saves from, given an image's `src` (`TextEdit`'s
   * `imageDownloadHref`). Without it, Download uses the `src`.
   * @default undefined
   */
  imageDownloadHref?: (src: string) => string | null | undefined;
}

/**
 * `ImageViewerScope` — wrap a `MarkdownView` (a posted comment, a summary) so a click on one of
 * its images opens it in the `FileViewer`, paging through every image inside. `TextEdit` and
 * `CommentThread` already do this for their own documents.
 *
 * @example
 * <ImageViewerScope>
 *   <MarkdownView>{summary}</MarkdownView>
 * </ImageViewerScope>
 */
export function ImageViewerScope({
  disabled = false,
  imageDownloadHref,
  className,
  children,
  onClick,
  onKeyDown,
  ref,
  ...props
}: ImageViewerScopeProps) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const setRootRef = React.useMemo(() => mergeRefs(rootRef, ref), [ref]);
  const viewer = useImageViewer(rootRef, imageDownloadHref);
  const handlers = useReadImages(rootRef, !disabled, viewer.open);
  return (
    <div
      ref={setRootRef}
      data-slot="image-viewer-scope"
      className={cn("min-w-0 [&_img[data-viewer]]:cursor-zoom-in", className)}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) handlers.onClick(event);
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented) handlers.onKeyDown(event);
      }}
      {...props}
    >
      {children}
      {viewer.element}
    </div>
  );
}

/** Where the caret goes once the editor is in: the clicked point, or an end of the document. */
type Intent = { x: number; y: number; checkbox: boolean } | "start" | "end";
type Point = { x: number; y: number };

/**
 * A press is over: let go, taken by the system, turned into a menu, or let go where this window
 * doesn't hear it (a frame), which the next move shows.
 */
const PRESS_ENDS = [
  "mouseup",
  "mousemove",
  "pointercancel",
  "contextmenu",
  "blur",
] as const;

/** Where on screen the selection inside `root` begins and ends; null without one, or beyond it. */
/** A point on screen for a place in the text: where its caret is drawn. */
function caretPointAt(
  root: HTMLElement,
  node: Node,
  offset: number,
): Point | null {
  const range = root.ownerDocument.createRange();
  range.setStart(node, offset);
  const caret = range.getClientRects()[0];
  if (caret) return { x: caret.left, y: caret.top + caret.height / 2 };
  // Between blocks there is no caret: the edge of the one beside it.
  const next = node.childNodes[offset];
  const beside = next ?? node.childNodes[offset - 1];
  if (!beside) return null;
  range.selectNodeContents(beside);
  const rects = range.getClientRects();
  const box = next ? rects[0] : rects[rects.length - 1];
  if (!box) return null;
  return { x: next ? box.left : box.right, y: box.top + box.height / 2 };
}

function selectionPoints(
  root: HTMLElement,
): { anchor: Point; head: Point } | null {
  const selection = root.ownerDocument.getSelection();
  if (!selection || selection.isCollapsed) return null;
  const { anchorNode, anchorOffset, focusNode, focusOffset } = selection;
  if (!root.contains(anchorNode) || !root.contains(focusNode)) return null;
  const anchor = caretPointAt(root, anchorNode!, anchorOffset);
  const head = caretPointAt(root, focusNode!, focusOffset);
  return anchor && head && { anchor, head };
}

/** Where a collapsed caret stands in `root`, as a point on screen. */
function caretPoint(root: HTMLElement): Point | null {
  const selection = root.ownerDocument.getSelection();
  if (!selection || !selection.isCollapsed || !selection.focusNode) return null;
  if (!root.contains(selection.focusNode)) return null;
  return caretPointAt(root, selection.focusNode, selection.focusOffset);
}

/** What stood selected in the read view, for the editor: `all` when a Select all covers its text. */
type ReadSelection = {
  /** How far the text was scrolled then. */
  scrolled: number;
  points: ReturnType<typeof selectionPoints>;
  all: boolean;
};

/** Whether the selection covers every word of `root`, wherever they are scrolled to, or it has none. */
function coversText(root: HTMLElement): boolean {
  if (root.querySelector(":scope > .is-editor-empty")) return true;
  const selection = root.ownerDocument.getSelection();
  if (!selection || selection.isCollapsed) return false;
  if (!root.contains(selection.anchorNode)) return false;
  const whole = root.ownerDocument.createRange();
  whole.selectNodeContents(root);
  return selection.getRangeAt(0).toString().trim() === whole.toString().trim();
}

/** Keys that move or change a selection: a Select all before one no longer stands. */
const SELECTION_KEYS = /^(Arrow|Home$|End$|Page)/;

/** An edit made on the read view while the editor loaded, kept to replay into it. */
type ReadInput =
  | { text: string }
  | { key: "Enter" | "Shift-Enter" | "Backspace" | "Delete" | "Mod-a" }
  | { html: string; text: string; files: File[] };

/** Keep a cancelled `beforeinput`: text joins the text before it, a deletion trims it first. */
function keepInput(queue: ReadInput[], event: InputEvent) {
  const last = queue.at(-1);
  const typed = last && "text" in last && !("html" in last) ? last : null;
  const trim = (pattern: RegExp) => {
    typed!.text = typed!.text.replace(pattern, "");
    if (!typed!.text) queue.pop();
  };
  switch (event.inputType) {
    case "insertText":
    case "insertReplacementText":
      if (!event.data) return;
      if (typed) typed.text += event.data;
      else queue.push({ text: event.data });
      return;
    case "insertParagraph":
      queue.push({ key: "Enter" });
      return;
    case "insertLineBreak":
      // Not Enter, which submits a message box.
      queue.push({ key: "Shift-Enter" });
      return;
    case "deleteContentBackward":
      if (typed) trim(/[\s\S]$/u);
      else queue.push({ key: "Backspace" });
      return;
    case "deleteWordBackward":
      if (typed) trim(/\S*\s*$/u);
      else queue.push({ key: "Backspace" });
      return;
    case "deleteContentForward":
    case "deleteWordForward":
      queue.push({ key: "Delete" });
      return;
  }
}

/** Keep a cancelled paste or drop's content: its HTML, text and files. */
function keepTransfer(queue: ReadInput[], data: DataTransfer | null) {
  if (!data) return;
  const html = data.getData("text/html");
  const text = data.getData("text/plain");
  const files = Array.from(data.files);
  if (html || text || files.length) queue.push({ html, text, files });
}

/** Replay one kept edit into the editor at its caret, as the key or paste would have done. */
function replayInput(editor: Editor, input: ReadInput) {
  if ("html" in input) {
    // The whole clipboard, through the editor's own paste handling (files upload, Markdown
    // parses, a lone link embeds) — a drop on the loading view lands at the caret.
    const data = new DataTransfer();
    if (input.html) data.setData("text/html", input.html);
    if (input.text) data.setData("text/plain", input.text);
    for (const file of input.files) data.items.add(file);
    editor.view.dom.dispatchEvent(
      new ClipboardEvent("paste", {
        clipboardData: data,
        bubbles: true,
        cancelable: true,
      }),
    );
    return;
  }
  if ("text" in input) {
    // A selected gap takes letters itself, as it does from the keyboard.
    const typed = new InputEvent("beforeinput", {
      inputType: "insertText",
      data: input.text,
      bubbles: true,
      cancelable: true,
    });
    if (editor.view.dom.dispatchEvent(typed))
      editor.commands.insertContent({ type: "text", text: input.text });
    return;
  }
  if (input.key === "Mod-a") {
    editor.commands.selectAll();
    return;
  }
  // Through the key handlers themselves: Tiptap's `keyboardShortcut` holds every step back until
  // the last, so a key that takes two (``` and Enter) would work on the old document.
  const event = new KeyboardEvent("keydown", {
    key: input.key === "Shift-Enter" ? "Enter" : input.key,
    shiftKey: input.key === "Shift-Enter",
    bubbles: true,
    cancelable: true,
  });
  const { view } = editor;
  if (view.someProp("handleKeyDown", (handle) => handle(view, event))) return;
  if (event.key === "Enter") return;
  // A character the browser itself would have deleted (no key binding takes plain text).
  const { selection } = editor.state;
  if (!selection.empty) {
    editor.commands.deleteSelection();
    return;
  }
  const { $from } = selection;
  const back = input.key === "Backspace";
  if (
    back
      ? $from.parentOffset === 0
      : $from.parentOffset === $from.parent.content.size
  )
    return;
  const at = selection.from;
  editor.commands.deleteRange(
    back ? { from: at - 1, to: at } : { from: at, to: at + 1 },
  );
}

/** Whether a saved value holds nothing to show. */
function isEmptyDocument(source: string, html: boolean): boolean {
  if (!html) return source.trim() === "";
  // A block that is all attributes (an image, a player, a live task list) is something to show.
  return (
    !/<(img|hr|table|video|audio)\b|\bdata-type\s*=\s*["']?task-query\b/i.test(
      source,
    ) && source.replace(/<[^>]*>|&nbsp;/g, "").trim() === ""
  );
}

/* ------------------------------------------------------------------------------------------------
 * TextEdit
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `TextEdit`. */
export interface TextEditProps {
  /**
   * What `value`, `defaultValue` and `onValueChange` carry: HTML, or Markdown (CommonMark + GFM
   * through `@tiptap/markdown`, lossless for headings, lists, tasks, code, links, images, quotes
   * and tables). Fixed for the editor's life.
   * @default "html"
   */
  format?: "html" | "markdown";
  /**
   * Controlled value. Synced into the editor when it changes externally and the editor is not
   * focused — a change that arrives while focused is applied on blur, so the caret never jumps, and
   * one that arrives over words `onCommit` has not taken waits until it has (or `markSaved()`).
   * @default undefined
   */
  value?: string;
  /**
   * Which record the text belongs to. Pass it (or a `key` per record) wherever one editor shows
   * record after record, as a side panel does: a new id ends the last record's edit under its own
   * `onCommit`, then starts clean on the new `value`, whatever became of the last save. With it,
   * words handed over again go to the newest `onCommit`; without it, to the one that refused them.
   * An id that arrives where there was none keeps the editor, for a new record's first save; a draft
   * that can give way to another record needs an id of its own.
   * @default undefined
   */
  recordId?: string;
  /**
   * Uncontrolled initial content, used only on first render. Ignored when `value` is provided.
   * @default ''
   */
  defaultValue?: string;
  /**
   * Called with the serialized document whenever it changes.
   * @default undefined
   */
  onValueChange?: (value: string) => void;
  /**
   * Shown, faint, in the first line while the document is empty — "Add a description…", "Add a
   * summary…", "Add a comment…". While focused and still empty it becomes the "Type / for
   * commands" hint (when any slash command is allowed).
   * @default undefined
   */
  placeholder?: string;
  /**
   * The blocks the `/` menu offers, in order. `[]` turns the menu off. Markdown typed or pasted
   * for any block still works — this limits the menu, not the schema.
   * @default TEXT_EDIT_SLASH_COMMANDS (all)
   */
  slashCommands?: readonly TextEditSlashCommand[];
  /**
   * The only kinds this editor offers and keeps (`TEXT_EDIT_BLOCKS`): the `/` menu, Turn into, the
   * bubble's marks and link, the block menu, uploads, embeds, bookmarks and mentions show only
   * what it names; Markdown shortcuts for anything else stay text. Pasted or dropped content that
   * holds anything else is rewritten to text and links (`toAllowedBlocks`: a table becomes
   * "cell · cell" lines, an image a link, a code block plain lines, an H1 an H2), and so is
   * anything a shortcut or a command makes. `paragraph` is always allowed. Omit it for every kind.
   * @default undefined (everything)
   */
  blocks?: readonly TextEditBlock[];
  /**
   * Called after a paste or a drop was rewritten to fit `blocks`, with the kinds it held that
   * `blocks` does not allow ("table", "image"), so the host can say why it looks different.
   * @default undefined
   */
  onBlockConverted?: (kinds: TextEditBlock[]) => void;
  /**
   * Quiet facts about a list line, drawn muted at the end of its last row — "Saved 12 Nov ·
   * Assistant" — while the pointer is over it or the caret is in it (on touch, a tap shows it).
   * It sits in the room the line leaves free, truncating to fit, and never moves or covers text:
   * a line too full for it shows nothing there (with `lineMenu`, its menu leads with it, in full). Return
   * null for none. Bullet and numbered list items only. Mounts the editor at once.
   * @default undefined
   */
  lineAside?: (line: TextEditLine) => React.ReactNode | null;
  /**
   * A ⋯ menu for a list line, at the line's end on hover or while the caret is in it (on touch,
   * a tap). The editor keeps a narrow gutter at the end of every list for it, so showing it never
   * moves text. An empty list shows no button. Bullet and numbered list items only. Mounts the
   * editor at once.
   * @default undefined
   */
  lineMenu?: (line: TextEditLine) => readonly TextEditMenuItem[];
  /**
   * A document made of fixed `##` sections (a profile, a memory): each key is a level-2 heading's
   * text, its value the hint that section shows while empty. Those headings are read-only — they
   * can't be edited, merged into, moved or deleted — and an empty section shows its hint as a
   * muted line under the heading: a click there, Enter in the heading, or text typed in it starts
   * a line inside that section, never in the next heading. Headings it does not name, and the
   * rest of the document, edit as usual. Fixed for the editor's life. Mounts the editor at once.
   * @default undefined
   */
  sectionHints?: Readonly<Record<string, string>>;
  /**
   * The host's own `/` menu items, listed after the built-in ones and filtered by the same query
   * (label and `keywords`). Choosing one removes the typed `/query` and calls `onSelect`, which can
   * insert a mention chip at the caret through `ctx.insertMention` (a new sub-page, say). A
   * `disabled` item shows muted with its `disabledReason` and cannot be chosen.
   * @default []
   */
  slashActions?: readonly TextEditSlashAction[];
  /**
   * An answer to what is typed after `/` in one's own words ("table of floors with fittings"): from
   * three words on, once the typing pauses, it is asked for the row the menu shows last. Null for
   * nothing to offer; the menu closes when nothing else matches either. With it a `/` phrase can be
   * 24 words long, without it three.
   * @default undefined
   */
  slashWish?: (
    query: string,
    options: { signal: AbortSignal },
  ) => Promise<TextEditSlashWish | null> | TextEditSlashWish | null;
  /**
   * The host's own selection actions ("Request information"), after Comment, in the bubble (and
   * the dock). Called with the selection's text each time the bubble draws; return
   * `TextEditAction`s (an icon-only one, with its `aria-label`, gets that name as its tooltip). With `onMakeTask`, a selection reaching unlinked
   * checklist lines also shows **Create task** / **Create N tasks** there.
   * @default undefined
   */
  bubbleActions?: (context: TextEditBubbleContext) => React.ReactNode;
  /**
   * The host's own rows at the end of the bubble's **More** menu, after a divider ("Ask
   * Assistant"). Called with the selection's text when More opens, so a row's `onSelect` acts on
   * the words selected then, although the menu took the focus; `close()` works as in
   * `bubbleActions`. On a coarse pointer (the dock, the phone's action bar) the rows are buttons
   * after `bubbleActions`. No rows, no divider.
   * @default undefined
   */
  bubbleMore?: (context: TextEditBubbleContext) => readonly TextEditMenuItem[];
  /**
   * The host's first selection action ("Edit"), before everything else in the bubble, the dock and
   * the phone's action bar (`toolbar="actions"`). Return a `TextEditAction` (`accent` for one that
   * stands out). Called with the selection's text each time the bubble draws.
   * @default undefined
   */
  bubbleLead?: (context: TextEditBubbleContext) => React.ReactNode;
  /**
   * Where the selection's bubble floats: `above` the selection, centred; `below` it, at its left
   * edge, so it never covers the line before.
   * @default "above"
   */
  bubblePlacement?: "above" | "below";
  /**
   * Where the selection's formatting shows on a coarse pointer: `bubble` floats it over the
   * selection; `dock` puts it in a 44px bar at the bottom of the window (above the on-screen
   * keyboard), as phone editors do; `actions` floats a bar of actions below the selection in place
   * of the formatting: `bubbleLead`, Copy, Comment, then `bubbleActions`. A fine pointer always gets
   * the bubble.
   * @default "bubble"
   */
  toolbar?: "bubble" | "dock" | "actions";
  /**
   * The block menu on a coarse pointer: `handle` shows the ⋮⋮ grip beside the caret's block (a tap
   * opens the menu); `longPress` shows no grip — a long press on a block (half a second, held
   * still) opens its menu as a bottom sheet.
   * @default "handle"
   */
  touchBlockMenu?: "handle" | "longPress";
  /**
   * The slash and mention menus' size (`SuggestionMenu`'s): `lg` is 320px wide and up to
   * `min(60vh, 440px)` tall, each block with a line saying what it is, the slash menu grouped Basic ·
   * the host's items · Media · Advanced.
   * @default "default"
   */
  menuSize?: "default" | "lg";
  /**
   * Where the slash and mention menus show (`SuggestionMenu`'s `presentation`): `auto` opens a
   * bottom sheet with a search field on a coarse pointer or a window under 640px, and floats at
   * the caret otherwise.
   * @default "popover"
   */
  menuPresentation?: "popover" | "auto";
  /**
   * Whether the placeholder yields to the "Type / for commands" hint while focused and empty.
   * Off keeps the placeholder (a comment box's "Add a comment…") in every state.
   * @default true
   */
  slashHint?: boolean;
  /**
   * Show the hover chrome: the ⋮⋮ drag handle beside the hovered block, and a table's row and
   * column grips (menus, drag to reorder), corner grip and "+" bars. Turn it off where the editor
   * sits in a tight box (comments). ⌘⇧↑ / ⌘⇧↓ move blocks and Tab / ⇧Tab move between cells either way.
   * @default true
   */
  dragHandles?: boolean;
  /**
   * A + beside the ⋮⋮ grip: a press adds a line under the block, ⌥ and a press one above it. It
   * needs 24px more room in the margin than the grip, and stays away where there is none, and on
   * touch.
   * @default false
   */
  blockAdd?: boolean;
  /**
   * What <kbd>Tab</kbd> does where it has nothing to do (plain text, a list's first line). `leave`
   * goes on to the next control, as in any form. `stay` keeps the caret in the text: for a page,
   * where the next words typed would be lost. <kbd>Esc</kbd> leaves the text then.
   * @default "leave"
   */
  tabKey?: "leave" | "stay";
  /**
   * The text's inline start. `auto`: inside a Dialog, Sheet, Drawer, Popover or Card whose padding
   * is narrower than the block grip needs, the content takes just enough start padding for the ⋮⋮
   * grip to sit before the text. `none`: the text starts at the editor's own edge — flush with a
   * ghost `Input` or `Textarea` title above it (a New task dialog's description), placeholder and
   * caret included — and the block grip, which would have no room, is not shown. Everything it
   * opens stays: ⌘/ and ⇧F10 open the block menu, and on touch a long-press does (as with
   * `touchBlockMenu="longPress"`, which `inset="none"` implies),
   * ⌘⇧↑ / ⌘⇧↓ move blocks, and a table keeps its own grips.
   * @default "auto"
   */
  inset?: "auto" | "none";
  /**
   * Called with the serialized document when an edit is committed: focus leaves the editor with a
   * document that differs from the one focus arrived with, the page is hidden, the editor
   * unmounts mid-edit, or `autosave` fires. One commit path — a value is never committed twice.
   *
   * Return the save (a promise) and the words count as saved only once it is: `false`, a rejection
   * or a throw leaves them uncommitted, so the next blur, hide, unmount or `flush()` hands them over
   * again, and a new `value` waits rather than replace them. Only the newest text's answer counts,
   * and a failed save is reported (`reportError`). Returning nothing counts as saved. An editor that
   * goes from one record to another also needs `recordId` or a `key`.
   * @default undefined
   */
  onCommit?: (value: string) => void | boolean | Promise<void | boolean>;
  /**
   * Called after Escape reverts the document to what it was when focus arrived and blurs the
   * editor (`escapeBehavior="revert"`). Nothing is committed.
   * @default undefined
   */
  onRevert?: () => void;
  /**
   * What Escape does. `"revert"` restores the document as focus found it (or as the last
   * `markSaved()` left it), blurs and calls `onRevert` — right for a field edited then confirmed.
   * `"blur"` keeps the text, commits it and blurs — right for a document, where reverting would
   * erase text already saved. Defaults to `"blur"` for a `document` (and whenever `autosave` is
   * set); a `collaboration` editor always blurs.
   * @default variant === "document" || autosave ? "blur" : "revert"
   */
  escapeBehavior?: "revert" | "blur";
  /**
   * Fired on Cmd/Ctrl+Enter with the serialized document (send a comment, create the record).
   * Without it, Cmd/Ctrl+Enter commits and blurs.
   * @default undefined
   */
  onSubmit?: (value: string) => void;
  /**
   * Enter sends too, and Shift+Enter breaks the line: a chat box. Enter keeps its usual job in a
   * code block, after a ``` that opens one, and on a coarse pointer (a phone's return key, where
   * the send button sends), and an open menu keeps its Enter. In a list Enter sends. Needs
   * `onSubmit`.
   * @default false
   */
  submitOnEnter?: boolean;
  /**
   * Also call `onCommit` after this many milliseconds without typing (`true` is 1000ms).
   * @default false
   */
  autosave?: boolean | number;
  /**
   * Mark the editor busy (`aria-busy`) while the host persists a commit.
   * @default false
   */
  saving?: boolean;
  /**
   * Render the document without letting it be edited; the surface reports `aria-readonly`. Its
   * images still open in the `FileViewer` on a click.
   * @default false
   */
  readOnly?: boolean;
  /**
   * Disable the editor: the surface reports `aria-disabled`, and the root dims.
   * @default false
   */
  disabled?: boolean;
  /**
   * Minimum height of the editable content area (a number is `px`).
   * @default undefined
   */
  minHeight?: number | string;
  /**
   * Maximum height of the editable content area; it grows with its text up to this, then scrolls
   * inside.
   * @default undefined
   */
  maxHeight?: number | string;
  /** Accessible label for the editable region.
   * @default undefined
   */
  "aria-label"?: string;
  /** `id` applied to the contenteditable surface.
   * @default undefined
   */
  id?: string;
  /** Id(s) of the element(s) that label the editable region.
   * @default undefined
   */
  "aria-labelledby"?: string;
  /** Marks the textbox invalid.
   * @default undefined
   */
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
  /** Id(s) of helper or error text describing the editor.
   * @default undefined
   */
  "aria-describedby"?: string;
  /**
   * The editor's chrome and focus cue. `document` is the Notion-style page editor (a task
   * description, a meeting summary): no border and no fill in any state, the caret is the focus
   * cue. `boxed` frames the editor in a bordered field (a comment composer): the border darkens
   * subtly with a 150ms ease while the editor holds focus, an invalid box keeps its destructive
   * border, and a click anywhere in the box starts editing. Neither mode paints a focus fill.
   * `composer` is a comment box that looks exactly like `Input` at rest (32px, its border, radius,
   * padding, type and focus cue) and grows line by line to about ten lines, then scrolls inside;
   * `actions` sit at its end on the first line and stay pinned bottom-right as the text wraps, and
   * `footer` (pending file cards) renders inside the box under the text.
   * @default "document"
   */
  variant?: "document" | "boxed" | "composer";
  /**
   * `variant="document"` inside a bordered frame an ancestor draws (a `data-field-group`, such as
   * `Composer`'s card): the surface declares that frame's border as its focus cue
   * (`data-focus-cue="border"`) instead of the caret, and the frame darkens its border while the
   * text has focus (FOC-14's text-entry cue). The editor itself still draws no border or fill.
   * @default false
   */
  framed?: boolean;
  /**
   * `variant="boxed"`: content inside the box above the text (a chat's context chips).
   * @default undefined
   */
  header?: React.ReactNode;
  /**
   * `variant="composer"`: the leading controls (attach), bottom-left.
   * @default undefined
   */
  leading?: React.ReactNode;
  /**
   * `variant="composer"`: the trailing controls (Send), bottom-right.
   * @default undefined
   */
  actions?: React.ReactNode;
  /**
   * `variant="composer"`: content inside the box under the text (the draft's file cards).
   * @default undefined
   */
  footer?: React.ReactNode;
  /**
   * The type scale, as `MarkdownView`'s `typeScale`: `compact` (the app's own) or `document` (a
   * page's, TYP-20: 16/28 text, `#` 22 · `##` 18 · `###` 16, 16px between paragraphs). The read view and the editor wear the same metrics.
   * @default "compact"
   */
  typeScale?: "compact" | "document";
  /**
   * Rendered inside the box, after the document — a composer's actions row. Meant for
   * `variant="boxed"`.
   * @default undefined
   */
  children?: React.ReactNode;
  /** Additional class names on the editor container.
   * @default undefined
   */
  className?: string;
  /** Ref forwarded to the editor's root container `<div>`.
   * @default undefined
   */
  ref?: React.Ref<HTMLDivElement>;
  /**
   * `@` mentions (Markdown format): typing `@` after a space or at a line start opens a menu of
   * people, pages, files and tasks from `search`. A pick becomes a chip stored as
   * `[@<label>](mention://<kind>/<id>)`.
   * @default undefined
   */
  mentions?: TextEditMentions;
  /**
   * Where a mention chip links, by kind and id; ⌘/Ctrl-click opens it while editing. People are
   * never links, and neither is a `restricted:` id (a target the reader may not open).
   * @default undefined
   */
  mentionHref?: (kind: MentionKind, id: string) => string | null;
  /**
   * A person mention's avatar URL, by id: its chip shows it (16px) in place of the person icon.
   * @default undefined
   */
  mentionImage?: (id: string) => string | null | undefined;
  /**
   * A record mention's label for this reader, by kind and id. A collaborative document stores a
   * page's, task's or file's mention without its title (one reader may see a title another may
   * not), so each chip asks here; people and agents keep their stored name. A chip it cannot
   * label reads `@…`. Chips re-render when this function changes.
   * @default undefined
   */
  mentionLabel?: (kind: MentionKind, id: string) => string | null | undefined;
  /**
   * A target's state, by kind and id: `{ done: true }` gives a finished task's chip its check (a
   * task chip shows the task glyph otherwise); `{ struck: true, status: "Canceled" }` strikes the
   * chip's label through and adds a small status tag. Read at render, like `mentionLabel`; chips
   * re-render when this function changes. `null` leaves the chip to the `InlineChipProvider`'s
   * `state`; `{}` is a plain chip. Any state given here replaces the provider's whole answer.
   * @default undefined
   */
  mentionStatus?: (
    kind: MentionKind,
    id: string,
  ) => TextEditMentionStatus | null | undefined;
  /**
   * A linked checklist line (`linkedTaskId`) was ticked or unticked by this person — never by a
   * collaborator, a `value` change or `setTaskItemChecked`. The host sets the task's status.
   * @default undefined
   */
  onTaskItemToggle?: (taskId: string, checked: boolean) => void;
  /**
   * Adds **Create task** to the block menu of an unlinked checklist line (**Create N tasks** when
   * several are selected), and a **→ Task** button at the end of an unlinked checklist line the
   * pointer rests on; called with the lines and the first line's element (`anchor` — point a
   * `MakeTaskPopover` at it). Create the tasks, then `linkTaskItems`.
   * @default undefined
   */
  onMakeTask?: (
    items: TextEditTaskItem[],
    context: TextEditMakeTaskContext,
  ) => void;
  /**
   * A linked checklist line (`linkedTaskId`) draws as a `TaskInline`: one round box (the task's
   * done state), the title — which calls this on a click, or <kbd>Alt</kbd>+<kbd>Enter</kbd> with
   * the caret on the line: open the task's peek — then the assignee's avatar and the due date
   * (`mentionStatus`'s `assignee`, `due` and `overdue`, else the `InlineChipProvider`'s `state`)
   * and ↗ to the task's page (`mentionHref`) on hover. Without it the line is a checkbox and a task
   * chip, as before.
   * @default undefined
   */
  onTaskOpen?: (taskId: string) => void;
  /**
   * Marked sections: each draws a small marker in the gutter beside its heading (named `label`)
   * and a `tone` bar along the section — decorations only, with no layout shift. A key matching
   * no heading draws nothing.
   * @default undefined
   */
  sectionMarks?: readonly TextEditSectionMark[];
  /**
   * A section mark's marker was clicked: its `key`.
   * @default undefined
   */
  onSectionMark?: (key: string) => void;
  /**
   * `MarkdownView`'s `citation`, for the read view: a `[[n]]` marker renders as a superscript
   * citation, and clicking it is the citation's, never an edit. In the editor the markers stay
   * plain `[[n]]` text, so with `citation` set the read view stands in whenever the document is not
   * being edited: the editor swaps in on a click or focus and the read view returns once focus
   * leaves the editor and its menus and panels (after the blur commit, never mid-upload).
   * @default undefined
   */
  citation?: (n: number) => MarkdownCitation | null | undefined;
  /**
   * Upload an image pasted, dropped or picked (the image panel's Upload, the slash menu's Image).
   * It shows dimmed under a spinner until the promise resolves with its URL, then commits — even
   * after focus has left. A rejection leaves it in place as a failed upload (Retry, Remove) and
   * calls `onUploadError`. `signal` aborts when its placeholder is deleted or the editor unmounts;
   * `signal.reason` says which (`TEXT_EDIT_UPLOAD_ABORT`). Call `onProgress(0…1)` as the upload
   * goes and the placeholder (the image itself, dimmed, in its own proportions) shows a bar along
   * its foot instead of a spinner.
   * @default undefined
   */
  onImageUpload?: (
    file: File,
    options: TextEditUploadOptions,
  ) => Promise<TextEditImageUpload>;
  /**
   * Upload any other file dropped, pasted or picked (the slash menu's File): it lands as a link
   * `[name](href)`, shown as a file chip. Without it, non-image files are ignored. While it uploads
   * its chip shows a ring that fills as `onProgress` reports (a spinner until it does).
   * @default undefined
   */
  onFileUpload?: (
    file: File,
    options: TextEditUploadOptions,
  ) => Promise<TextEditFileUpload>;
  /**
   * Called when an upload rejects — show a toast. Its placeholder stays in the text, saying the
   * upload failed, with Retry and Remove (`onFailedUploadsChange` counts them).
   * @default undefined
   */
  onUploadError?: (file: File, error: unknown) => void;
  /**
   * Called with the number of failed uploads still shown (waiting for Retry or Remove), each time
   * it changes — so a host can guard leaving, as it does while uploads land.
   * @default undefined
   */
  onFailedUploadsChange?: (count: number) => void;
  /**
   * The video providers shown as players: `EMBED_PROVIDERS` from `@/lib/embed-providers`, or a
   * subset. Opt-in — without it an `embed` block shows as a link to its URL, a pasted video link
   * stays a link, and the video panel takes only video files; allow `EMBED_FRAME_ORIGINS` in the
   * page's `frame-src` before passing it.
   * @default undefined
   */
  embeds?: EmbedProviders;
  /**
   * The host app's own embeds: a link alone on its line to `https://<host>/recordings/<uuid>` on
   * one of `hosts` — pasted, or already in the Markdown or `div[data-type=embed]` HTML — is an
   * embed block (provider `app`) that `render` draws: the host's own card and player, with no
   * frame from the editor and no `frame-src` origin. Stored as its URL alone on its line, so any other reader (an older app)
   * shows and keeps a link. Without it such a link stays a link, and an `app` embed already in a
   * shared document shows as a link to its URL. `hosts` is read at each parse; the read view before
   * the editor draws the same card.
   * @default undefined
   */
  appEmbed?: AppEmbed;
  /**
   * Bookmarks: a link shown as a card with its page's title, icon and site — **Bookmark** in the
   * slash menu (paste or type the address into the new card), and **Link · Bookmark** in the
   * popover under a lone link pasted where a block can stand (**Embed · Link · Bookmark** for a
   * video with `embeds`). The preview comes from the `InlineChipProvider`'s `linkPreview` (the
   * app's server reads the page; the reader's browser never contacts the site). Stored as
   * `[url](url "bookmark")` on its own line — a link to any other reader. Without it a bookmark
   * already in the document still shows as a card.
   * @default false
   */
  bookmarks?: boolean;
  /**
   * Draws a live task list — a `taskQuery` block, `:::tasks{…}` in Markdown — with the host's own
   * component (it fetches this reader's rows), in the editor and in the read view before it.
   * `blockId` is the list's id (the directive's `id`), `query` its filter (every other attribute,
   * as written), `snapshot` the rows last stored, `editable` whether this reader may change the
   * filter. The block is an atom: selectable and draggable, nothing inside is edited by the editor.
   * Without it, or where it returns `null`/`undefined`, the snapshot shows as a quiet read-only list
   * (`MarkdownLiveBlock`). Insert one with `{ type: "taskQuery", attrs: { query, snapshot } }`; a
   * collaborative editor gives it a `blockId`.
   * @default undefined
   */
  renderTaskQuery?: (props: TaskQueryRenderProps) => React.ReactNode;
  /**
   * Draws a live block of any kind — a `taskQuery` node with that `kind` attribute, `:::<kind>{…}`
   * in Markdown (a name in `liveBlockKinds`) — with the host's own component, in the editor and in
   * the read view before it. Called with the block's kind and the same props as
   * `renderTaskQuery`. Given, it is asked for every kind, `tasks` included, and `renderTaskQuery`
   * is not used. Returning `null`/`undefined` leaves the snapshot (`MarkdownLiveBlock`). Insert one
   * with `{ type: "taskQuery", attrs: { kind, query, snapshot } }` (`kind: null` is a task list).
   * @default undefined
   */
  renderLiveBlock?: LiveBlockRender;
  /**
   * The live block kinds Markdown reads (`:::<name>{…}` … `:::`), read when the editor is
   * created, each with the heading and row kind its stored snapshot shows with where the host
   * draws nothing (`MarkdownLiveBlock`); a block of any other name stays text and a list. A shared
   * document's blocks come from its state, whatever their kind.
   * @default DEFAULT_LIVE_BLOCK_KINDS — the live task list (`tasks`) alone
   */
  liveBlockKinds?: readonly LiveBlockKind[];
  /**
   * Import an image pasted or dropped from another site: resolve with where your storage keeps a
   * copy (`src`). Each such image (one whose `src` is not this origin's or a `blob:`) is taken out
   * of the paste, shows an upload placeholder in its place, and lands as the stored image — or, when
   * the promise rejects, as a link to the original (its words, or its site) with the toast "Couldn't import that image. A
   * link was added instead." A pasted `data:` image uploads as a file through `onImageUpload`.
   * Up to 20 images a paste (the rest land as links), 3 at a time. Without it, pasted images are
   * kept as they are.
   * @default undefined
   */
  onExternalImage?: (
    url: string,
    options: { signal: AbortSignal },
  ) => Promise<{ src: string; alt?: string }>;
  /**
   * A link whose href starts with this renders as a file chip, here and in `MarkdownView`.
   * @default "/api/files/"
   */
  fileLinkPrefix?: string;
  /**
   * The link an image's Download (its toolbar and the viewer) saves from, given the image's `src`
   * — a link that answers as an attachment, say. Without it, or when it returns nothing, Download
   * uses the `src` itself.
   * @default undefined
   */
  imageDownloadHref?: (src: string) => string | null | undefined;
  /**
   * `MarkdownView`'s `fileContentType`, for the read view shown before the editor activates.
   * @default undefined
   */
  fileContentType?: (href: string) => string | null | undefined;
  /**
   * The image types a paste, drop or pick inserts inline (through `onImageUpload`); any other
   * file — an SVG, a HEIC photo — goes to `onFileUpload` and lands as a file chip.
   * @default ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]
   */
  inlineImageTypes?: readonly string[];
  /**
   * The document's headings (`#`–`####`) with stable ids, after load and 150ms after each change —
   * an outline rail. The read view reports them from the Markdown before the editor is in, so
   * setting it never loads the editor on its own.
   * @default undefined
   */
  onOutlineChange?: (headings: TextEditOutlineItem[]) => void;
  /**
   * The imperative handle: `scrollToHeading`, `getStats`, `openFind`, `flush`, `focus`,
   * `getAnchorForSelection`, `pulseAnnotation`.
   * @default undefined
   */
  handleRef?: React.Ref<TextEditHandle>;
  /**
   * A heading's link, copied by the `#` button that shows on a hovered heading or the caret's, and
   * by Copy link in a heading's block menu ("Link copied"). Resolved against the page's address;
   * null shows no link for that heading. `MarkdownView`'s prop of the same name.
   * @default undefined
   */
  headingLinkHref?: (anchor: TextEditHeadingAnchor) => string | null;
  /**
   * In a shared document, each viewer's own open and closed toggles, kept by the host (in
   * `localStorage`, say) so a reload keeps them. A find result, a heading link or a comment inside a
   * closed toggle opens it for the moment without recording it here.
   * @default undefined
   */
  toggleState?: TextEditToggleState;
  /**
   * The document's word and character counts, when idle after a change (300ms) and once after
   * load — a word-count popover, a size warning. Counting never runs per keystroke.
   * @default undefined
   */
  onStatsChange?: (stats: TextEditStats) => void;
  /**
   * Find and replace: <kbd>⌘F</kbd> inside the editor opens a find bar that floats over the top of
   * the text, at its end, like a browser's — the document never moves (Replace only while editable), <kbd>⌘G</kbd> / <kbd>⇧⌘G</kbd> step through the matches,
   * and <kbd>Esc</kbd> closes it with the caret back where it was. Outside the editor the
   * browser's own find runs. `handleRef.openFind()` opens it from a menu.
   * @default false
   */
  findReplace?: boolean;
  /**
   * Type <kbd>:</kbd> and two or more letters for an emoji menu (from `emoji-data`, loaded on
   * first use); the pick lands as the character itself. `10:30`, `Note:` and `https://` never open it.
   * @default false
   */
  emoji?: boolean;
  /**
   * Comment highlights, drawn as decorations over their anchored text (never written into the
   * document), and kept on the same words while the text around them changes. Setting it mounts
   * the editor at once — read-only too, where the highlights still draw.
   * @default undefined
   */
  annotations?: readonly TextEditAnnotation[];
  /**
   * Changes proposed to the text, drawn over it: old words struck, new ones on a purple ground, each
   * with Keep and Undo, and one Keep and Undo for all while there is more than one. Nothing is written
   * into the document until one is kept, a shared document's included. The list is the host's: take
   * an answered one out of it (`onSuggestionsAnswer`). Setting it mounts the editor at once.
   * @default undefined
   */
  suggestions?: readonly TextEditSuggestion[];
  /**
   * The suggestion that is open: it stands out and shows its Keep and Undo. Without the prop the
   * editor keeps it: the one that was pressed, or the only one there is.
   * @default undefined
   */
  activeSuggestionId?: string | null;
  /**
   * A suggestion was opened, or closed (`null`): a press on its words, or <kbd>Alt+Enter</kbd> with
   * the caret in them.
   * @default undefined
   */
  onSuggestionOpen?: (id: string | null) => void;
  /**
   * Suggestions were answered. It is told after the editor has written or undone: `keep`, they are in
   * the text now; `undo`, they are gone and the text is as it was. With `onSuggestionsKeep` it is not
   * called for `keep`.
   * @default undefined
   */
  onSuggestionsAnswer?: (ids: string[], answer: "keep" | "undo") => void;
  /**
   * Suggestions are to be kept, and the host writes them (a server that records who said yes). It is
   * asked instead of writing: with it the editor writes nothing on Keep, and
   * `onSuggestionsAnswer` is not called for `keep`, only for `undo`. Each one stays in the text as being
   * kept, with nothing to press, until it is taken out of `suggestions` or comes back with why it was
   * `refused`.
   * @default undefined
   */
  onSuggestionsKeep?: (ids: string[]) => void;
  /**
   * The suggestions that no longer fit, whenever that changes: their words were edited or deleted.
   * One comes back when the words do (<kbd>⌘Z</kbd>).
   * @default undefined
   */
  onSuggestionsGone?: (ids: string[]) => void;
  /**
   * What stands under the selected gap: a question with answers to choose from, or things to press
   * ("Ask"). Null for nothing.
   * @default undefined
   */
  gapOffer?: (gap: Gap) => TextEditGapOffer | null;
  /**
   * More to do with the open suggestion, before its Undo ("Try again").
   * @default undefined
   */
  suggestionActions?: (suggestion: TextEditSuggestion) => React.ReactNode;
  /**
   * `none`: no Keep and Undo over the text, for a panel beside it that has them and calls
   * `keepSuggestions` and `undoSuggestions`.
   * @default "auto"
   */
  suggestionControls?: "auto" | "none";
  /**
   * The annotation shown as active: its highlight fills.
   * @default null
   */
  activeAnnotationId?: string | null;
  /**
   * Called with an annotation's id to open its thread: a click on its highlight or its count pill,
   * and from the keyboard — in view mode (`readOnly`) each highlight is a tab stop (a button named
   * by `annotationLabel`) that opens on Enter or Space; while editing, a highlight is never a tab
   * stop (it would steal the caret and Tab), so Alt+Enter with the caret inside or at either end
   * of a highlight opens it. Without it, highlights are neither tab stops nor buttons.
   * @default undefined
   */
  onAnnotationClick?: (id: string) => void;
  /**
   * Called with an annotation's id after the pointer rests on its highlight for 250ms, and with
   * `null` when it leaves.
   * @default undefined
   */
  onAnnotationHover?: (id: string | null) => void;
  /**
   * Adds "Comment" to the selection bubble (read-only too; never in code blocks) and calls this
   * with the selection's anchor.
   * @default undefined
   */
  onCreateAnnotation?: (anchor: TextEditAnchor) => void;
  /**
   * Px every floating part — the selection bubble, the link panel, the slash and mention menus —
   * keeps clear at the viewport's top and bottom, beyond its 8px edge gap: a sticky app header's
   * height (`{ top: 56 }`) or a bottom bar's, so none ever sits under one. The selection bubble
   * opens below the selection on a coarse pointer (the platform's own callout sits above).
   * @default undefined
   */
  floatingSafeArea?: { top?: number; bottom?: number };
  /**
   * The box the text sits in, when the mention menu must stand clear of all of it (a composer):
   * level with the caret, 8px above the box.
   * @default undefined
   */
  menuClear?: React.RefObject<HTMLElement | null>;
  /**
   * Each annotation's highlight top (px from this root's top; null when orphaned) and its current
   * anchor — for laying comments beside the text and persisting moved anchors. Called once per
   * frame when anything changed.
   * @default undefined
   */
  onAnnotationsLayout?: (items: TextEditAnnotationLayout[]) => void;
  /**
   * A count pill after each highlight (not orphaned ones), showing its `count` — where the text
   * shows comments without hover or a margin. `auto` shows it only on a coarse pointer or below
   * the `lg` breakpoint (CSS only); `always` everywhere; `never` renders none. The pill is a
   * widget (`contenteditable=false`, never in the document or its Markdown, never copied) with a
   * 24px hit area, a button that calls `onAnnotationClick` without moving the caret, and follows
   * the active highlight (`data-active`). It is not a tab stop: the highlight (view mode) or
   * Alt+Enter (editing) is the keyboard path.
   * @default "never"
   */
  annotationCounts?: "never" | "auto" | "always";
  /**
   * A view-mode highlight's accessible name, from its quoted text and `count`.
   * @default (quote, count) => count > 1 ? `${count} comments on “${quote}”` : `Comment on “${quote}”`
   */
  annotationLabel?: (quote: string, count: number) => string;
  /**
   * The count pill's accessible name (the visible number is `aria-hidden`).
   * @default (count) => count === 1 ? "1 comment" : `${count} comments`
   */
  annotationCountLabel?: (count: number) => string;
  /**
   * Called with the number of uploads still landing, each time it changes — so a host can show
   * "Uploading…" and guard leaving (a document saved while an image uploads is not saved yet).
   * @default undefined
   */
  onPendingUploadsChange?: (count: number) => void;
  /**
   * Edit a shared Yjs document live with others. The document is the truth: `value`,
   * `defaultValue`, `onValueChange`, `onCommit`, `onRevert`, `autosave` and `markSaved` are
   * ignored, Escape blurs, and undo (⌘Z) undoes only this viewer's own changes. Each
   * collaborator's caret and selection show in their hue. The editor mounts at once — read-only
   * too (`readOnly`), so a viewer sees text and carets move. A toggle's open state is each
   * viewer's own, and a record mention is stored without its title (`mentionLabel`).
   * @default undefined
   */
  collaboration?: TextEditCollaboration;
  /**
   * Show a version diff, read-only: added text and blocks underlined in the success ink, removed ones struck
   * through in the destructive ink (`ins`/`del`, each announced "Added"/"Removed"), with a legend
   * naming its `baseline`. The document is `diff.doc` — `value`, `defaultValue` and every editing
   * prop are ignored. Fixed at mount: a TextEdit is a diff view or an editor, never both; a new
   * `diff.doc` replaces the shown one. @default undefined
   */
  diff?: TextEditDiffView;
  /**
   * Fenced languages drawn by a block view instead of as code — `{ mermaid: mermaidBlockView }`
   * draws ```` ```mermaid ```` blocks as diagrams, in the read view and the editor alike. Each block
   * shows a header with the view's label, Preview / Code (Code splits beside a live preview on a
   * block at least 720px wide when the view sets `split`), Expand and a ⋯ menu. The mode is this
   * viewer's own, never saved. ⌘/Ctrl+Enter in the source goes back to the preview, as does
   * Escape; moving the caret into a previewed block opens its source. With `mermaid` set, the
   * slash menu and Turn into offer **Diagram**, which inserts the view's `starter`.
   * @default undefined
   */
  blockViews?: BlockViews;
}

/**
 * The block grip (the editor's ⋮⋮ handle) sits 20px before the text — its 16px box and a 4px gap —
 * and at least 6px inside its frame: a Dialog, Sheet, Drawer, Popover or Card (numbers and frames
 * kept equal to `text-edit-editor`'s `HANDLE_WIDTH`/`HANDLE_GUTTER`/`FRAME_INSET`/`HANDLE_FRAME`).
 * Where the frame's padding is narrower than 26px (a Dialog's 16px) the grip used to land on the
 * first characters and the caret, so the content takes just enough start padding to clear it.
 * Measured here, in the shell, so the read view and the editor share it and the swap never moves
 * the text. A `boxed` editor is its own frame and keeps its layout.
 */
const GRIP_CLEARANCE = 6 + 16 + 4;
const GRIP_FRAME =
  '[data-slot="dialog-content"],[data-slot="drawer-popup"],[data-slot="popover-content"],[data-slot="card"]';

function useHandleGutter(
  rootRef: React.RefObject<HTMLDivElement | null>,
  enabled: boolean,
) {
  const [gutter, setGutter] = React.useState(0);
  React.useLayoutEffect(() => {
    const root = rootRef.current;
    const frame = enabled ? root?.closest<HTMLElement>(GRIP_FRAME) : null;
    if (!root || !frame) return setGutter(0);
    const measure = () =>
      setGutter(
        Math.max(
          0,
          Math.ceil(
            frame.getBoundingClientRect().left +
              GRIP_CLEARANCE -
              root.getBoundingClientRect().left,
          ),
        ),
      );
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(frame);
    observer.observe(root);
    return () => observer.disconnect();
  }, [rootRef, enabled]);
  return gutter;
}

/**
 * `TextEdit` — a Tiptap v3 markdown-first rich-text editor, Notion-style: no toolbar, no border, no
 * ring and no fill in any state — the caret is the focus cue. `variant="boxed"` frames it in a
 * bordered field whose border darkens subtly while it holds focus (the comment composer). The
 * surface wears the shared `prose` recipe — the same string `MarkdownView` renders with — so an
 * idle editor looks exactly like rendered markdown. Click anywhere and type.
 *
 * - **Light first paint** — the saved document renders as plain read HTML (`MarkdownView`, on the
 *   server too), in the editor's exact typography and still editable to the touch. The editor
 *   (Tiptap, ~180 KB) loads only on intent — a hover, a focus or a tap — and swaps in place before
 *   the next paint, with the caret where the click landed and anything typed meanwhile kept.
 *   `readOnly` and `disabled` never load it.
 * - **Slash menu** — `/` opens a filterable block menu (↑↓, Enter, Esc): text, H1–H4, lists, a
 *   checklist, quote, code block, table, image, divider, link. `slashCommands` limits it.
 * - **Bubble menu** — a selection offers "Turn into", bold, italic, strike, inline code, link
 *   (edit, open, remove) and clear formatting. Every menu floats in a `<body>` portal and flips
 *   to stay in view, so no overflow container clips it.
 * - **Tables** — Notion's simple table: bordered, rounded, a muted header row. Hover a row or column
 *   for its ⠿ grip — click for its menu (insert, move, duplicate, clear, delete), drag to reorder;
 *   the corner grip selects the table (header toggles in HTML, delete); "+" bars add a row or column
 *   at the end; drag a column border to resize (the others keep their width; a wide table scrolls). Tab / ⇧Tab move between cells (Tab in the last cell
 *   adds a row), ⇧F10 opens the menu from the keyboard, and a fully selected table deletes with ⌫.
 * - **Blocks** — a ⋮⋮ handle drags any block (and any list item) to a new place; ⌘⇧↑ / ⌘⇧↓ too.
 * - **Markdown** — input rules (`#`–`####`, `- `, `* `, `1. `, `[ ] `, `> `, ```` ```lang ````,
 *   `---`, `**`, `*`, `_`, `~~`, `` ` ``), ⌘B / ⌘I / ⌘E / ⇧⌘X / ⌘K / ⌘⇧7·8·9, markdown and URL
 *   paste, sanitized HTML paste, and a lossless round-trip with `format="markdown"`.
 * - **Commit** — `onCommit(value)` when focus leaves with a change (and on hide, unmount and
 *   `autosave`); return the save's promise and a refused text is handed over again; Escape reverts and calls `onRevert`; Cmd/Ctrl+Enter calls `onSubmit`, and so does
 *   Enter with `submitOnEnter`.
 * - **Comments** — `annotations` draw highlights (and, with `annotationCounts`, a count pill after
 *   each). Read-only, each highlight is a tab stop that Enter opens; while editing, Alt+Enter with
 *   the caret in a highlight opens it — both call `onAnnotationClick`.
 * - **Suggested changes** — `suggestions` draw what someone proposes over the text, with Keep and
 *   Undo; nothing is written until one is kept.
 *
 * @example
 * <TextEdit format="markdown" defaultValue={md} onCommit={save} placeholder="Add a description…" aria-label="Description" />
 */
export function TextEdit(props: TextEditProps) {
  const { recordId } = props;
  // One editor per record: the last one unmounts with its own props, so its words reach its own
  // `onCommit`, and nothing it still waits for is the next one's.
  const [record, setRecord] = React.useState({ id: recordId, turn: 0 });
  if (record.id !== recordId)
    setRecord({
      id: recordId,
      turn: record.id === undefined ? record.turn : record.turn + 1,
    });
  return <TextEditRecord key={record.turn} {...props} />;
}

function TextEditRecord(props: TextEditProps) {
  const {
    format = "html",
    value,
    defaultValue = "",
    placeholder,
    slashCommands = TEXT_EDIT_SLASH_COMMANDS,
    slashHint = true,
    saving = false,
    readOnly = false,
    disabled: disabledProp = false,
    minHeight,
    maxHeight,
    "aria-label": ariaLabel,
    id,
    "aria-labelledby": ariaLabelledBy,
    "aria-invalid": ariaInvalid,
    "aria-describedby": ariaDescribedBy,
    variant = "document",
    header,
    typeScale = "compact",
    leading,
    actions,
    footer,
    children,
    className,
    ref,
    handleRef,
    ...editorProps
  } = props;
  const surfaceClassName = cn(
    typeScale === "document" ? documentSurfaceClassName : editorBaseClassName,
    props.diff !== undefined && diffClassName,
  );
  // Highlights need the document model, so they mount the editor at once. An outline does not:
  // the read view reports it from the Markdown, and the editor takes over once it is in.
  const composer = variant === "composer";
  // A composer is an input: its editor mounts at once, never waiting for a click. A shared
  // document mounts at once too — read-only included — so its text and carets move live.
  const collaborative = props.collaboration !== undefined;
  // A version diff needs its document model (its markings are not Markdown): at once, read-only.
  const diffing = props.diff !== undefined;
  // Section marks are decorations on the document model: a read-only document shows them too.
  const marking = (props.sectionMarks?.length ?? 0) > 0;
  // Line asides and menus are drawn by the editor, over its own lines: at once, too.
  const lined = props.lineAside !== undefined || props.lineMenu !== undefined;
  // Fixed sections' hints are decorations on the document model, too.
  const sectioned = props.sectionHints !== undefined;
  const eager =
    props.annotations !== undefined ||
    props.suggestions !== undefined ||
    composer ||
    collaborative ||
    diffing ||
    marking ||
    lined ||
    sectioned;
  const boxed = variant === "boxed" || composer;
  const [field, setField] = React.useState<FieldAria>({});
  const disabled = disabledProp || field.disabled === true;
  const editable = !readOnly && !disabled && !diffing;
  // The server's HTML can't edit: words typed on it before any code listens would stand on screen
  // and never be saved. It is focusable instead, so a press made then is held and carried over.
  const live = useHydrated();
  const resolvedId = field.id ?? id;
  const ariaInvalidAttribute = toAriaInvalidAttribute(
    field["aria-invalid"] ?? ariaInvalid,
  );
  const invalid = ariaInvalidAttribute !== undefined;

  // `active`: the editor is mounted (hidden behind the read view until it is shown). `loaded`: its
  // document is in the DOM. `engaged`: the reader asked to edit.
  //
  // `readFirst`: the read view renders something the editor cannot — citations, which the editor
  // shows as their raw `[[…]]` markers — so it stands in whenever the document is not being
  // edited. A preloaded editor waits behind it for intent instead of swapping in on mount, and
  // when an edit session ends for good (focus left the editor and its floating parts, no upload in
  // flight) the read view comes back, the editor staying mounted for the next click. Any other
  // document swaps the editor in as soon as it is loaded, and it stays.
  const readFirst = !eager && props.citation !== undefined;
  const [active, setActive] = React.useState(false);
  const [loaded, setLoaded] = React.useState(false);
  const [engaged, setEngaged] = React.useState(false);
  // `pressed`: a press that began on the read view is still going on. The swap waits for its end: a
  // browser sends no click for a press whose target is gone, so nothing outside (an open popover)
  // would hear of it, and what the press selects would go with the read view.
  const [pressed, setPressed] = React.useState(false);
  const ready = loaded && !pressed && (engaged || !readFirst);
  const readyRef = React.useRef(ready);
  readyRef.current = ready;
  // The editor's document as the session left it, for the read view until the host's `value`
  // moves on (`forValue` is the `value` it was left against; an uncontrolled field keeps it).
  const [leftDoc, setLeftDoc] = React.useState<{
    doc: string;
    forValue: string | undefined;
  } | null>(null);
  const editorRef = React.useRef<Editor | null>(null);
  const intentRef = React.useRef<Intent | null>(null);
  // The read view's selection as it went, and as it stood at the first edit made on it: that edit
  // is what replaces it.
  const leftRef = React.useRef<ReadSelection | null>(null);
  const editedRef = React.useRef<ReadSelection | null>(null);
  // Select all was pressed on the read view: before anything was typed there, or after.
  const selectAllRef = React.useRef<"text" | "typed" | null>(null);
  // The reader left the read view for another control while the editor loaded: the swap keeps what
  // they typed and leaves their focus where it is.
  const movedOnRef = React.useRef(false);
  // What was typed, pasted or dropped on the read view while the editor loaded: replayed into it.
  const inputRef = React.useRef<ReadInput[]>([]);
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const setRootRef = React.useMemo(() => mergeRefs(rootRef, ref), [ref]);
  // Images open in the `FileViewer`: from the read view while it cannot edit (a click there starts
  // editing otherwise), and from the editor's image menu or a double-click.
  const imageViewer = useImageViewer(rootRef, props.imageDownloadHref);
  const chips = useInlineChipResolver();
  const readImages = useReadImages(rootRef, !editable, imageViewer.open);

  // Read through a ref: the imperative handle keeps the first render's `activate`.
  const editableRef = React.useRef(editable);
  editableRef.current = editable;
  const valueRef = React.useRef(value);
  valueRef.current = value;
  /** One reader's own document: a shared one and a diff take no text from `setValue`. */
  const replaceableRef = React.useRef(true);
  replaceableRef.current = !props.collaboration && !props.diff;
  /**
   * Mount the editor and swap it in. Only an editable document, unless `view`: a reader's own
   * use of the editor that edits nothing (Find in a read-only document).
   */
  const activate = (intent: Intent, view = false) => {
    if (!editableRef.current && !view) return;
    intentRef.current ??= intent;
    movedOnRef.current = false;
    setActive(true);
    setEngaged(true);
  };
  const onLeaveView = React.useCallback(
    (doc: string) => {
      // Only a shown editor hands back; one still waiting behind the read view has nothing to.
      if (!readyRef.current) return;
      setLeftDoc({ doc, forValue: value });
      setEngaged(false);
    },
    [value],
  );
  // The read view already standing in keeps showing the editor's document, whatever `value` says.
  const onReadDoc = React.useCallback(
    (doc: string) => setLeftDoc((left) => left && { doc, forValue: value }),
    [value],
  );
  // A press outside the read view (the box's padding, the blank content area) is cancelled so the
  // caret lands by intent — but focus still has to go somewhere that keeps keystrokes: the read
  // view, whose typed text is replayed into the editor once it is in.
  const holdFocus = () =>
    rootRef.current
      ?.querySelector<HTMLElement>("[data-slot=text-edit-read]")
      ?.focus({ preventScroll: true });
  const activateAndHold = (intent: Intent) => {
    activate(intent);
    holdFocus();
  };
  const endPressRef = React.useRef<(() => void) | null>(null);
  React.useEffect(() => () => endPressRef.current?.(), []);
  /** The read view stays until this press has ended and its click has been heard. */
  const holdPress = () => {
    endPressRef.current?.();
    setPressed(true);
    let timer: ReturnType<typeof setTimeout> | undefined;
    // The click follows the release in the same task.
    const released = (event: Event) => {
      // Of the window itself, not of a field in it.
      if (event.type === "blur" && event.target !== window) return;
      if (event.type === "mousemove" && (event as MouseEvent).buttons & 1)
        return;
      timer ??= setTimeout(() => {
        end();
        setPressed(false);
      });
    };
    const end = () => {
      clearTimeout(timer);
      for (const type of PRESS_ENDS)
        window.removeEventListener(type, released, true);
      endPressRef.current = null;
    };
    for (const type of PRESS_ENDS)
      window.addEventListener(type, released, true);
    endPressRef.current = end;
  };
  // Text put in place while the editor loads can draw the read view anew: the focus it held stays.
  React.useLayoutEffect(() => {
    if (
      pendingValueRef.current !== null &&
      intentRef.current &&
      !movedOnRef.current &&
      document.activeElement === document.body
    )
      holdFocus();
  }, [leftDoc]);
  // A press or a Tab made on the server's HTML, before the part was live: it holds the focus, and
  // the caret it placed is where editing starts.
  React.useLayoutEffect(() => {
    if (!live || !editableRef.current) return;
    const view = rootRef.current?.querySelector<HTMLElement>(
      "[data-slot=text-edit-read]",
    );
    if (!view || !view.contains(document.activeElement)) return;
    // A citation or another control of its own inside the text keeps its focus, as it does live.
    if (document.activeElement !== view && isCitation(document.activeElement!))
      return;
    const caret = caretPoint(view);
    activate(caret ? { ...caret, checkbox: false } : "start");
    // Once, when the part goes live.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live]);
  // The editor is already loaded (it was used on this page before), or the host needs it now:
  // mount it straight away.
  React.useEffect(() => {
    if ((editorLoaded && editable) || eager) setActive(true);
  }, [editable, eager]);
  // An editable document on screen fetches the editor when the page is idle, so the first click
  // swaps it in at once.
  React.useEffect(() => {
    if (!editable || editorLoaded) return;
    if (typeof window.requestIdleCallback === "function") {
      const handle = window.requestIdleCallback(prefetchEditor, {
        timeout: 2000,
      });
      return () => window.cancelIdleCallback(handle);
    }
    const timer = setTimeout(prefetchEditor, 300);
    return () => clearTimeout(timer);
  }, [editable]);
  const settleRef = React.useRef<(() => void) | null>(null);
  const onReady = React.useCallback((editor: Editor, settle: () => void) => {
    editorRef.current = editor;
    settleRef.current = settle;
    setLoaded(true);
  }, []);

  // The public handle passes to the editor once it is in; before that, the read view answers.
  const editorHandle = React.useRef<TextEditHandle | null>(null);
  // Files handed to `uploadFiles` before the editor was in: uploaded once it is.
  const pendingFilesRef = React.useRef<File[]>([]);
  const pendingPickRef = React.useRef(false);
  const pendingMentionRef = React.useRef<boolean | MentionOption>(false);
  // `openFind` before the editor was in: opened once it is.
  const pendingFindRef = React.useRef(false);
  // `setValue` before the editor was in: the text it opens on, under what is typed from then on.
  const pendingValueRef = React.useRef<string | null>(null);
  // Dictation calls before the editor was in: replayed in order once it is.
  const pendingWriteRef = React.useRef<(() => void) | null>(null);
  const stopPendingWriteRef = React.useRef<(() => void) | null>(null);
  const pendingDictationRef = React.useRef<
    (
      | { kind: "set"; text: string | null }
      | { kind: "commit"; text: string }
      | { kind: "clear" }
    )[]
  >([]);
  // `flush()` calls waiting for the files and words queued before the editor was in to reach it.
  const handedRef = React.useRef<(() => void)[]>([]);
  const handOver = React.useCallback(() => {
    for (const resolve of handedRef.current.splice(0)) resolve();
  }, []);
  // Unmounted (or never able to edit) with files or words still queued: nothing will take them.
  React.useEffect(() => {
    if (!editable) {
      pendingFilesRef.current = [];
      pendingDictationRef.current = [];
      handOver();
    }
  }, [editable, handOver]);
  React.useEffect(() => handOver, [handOver]);
  React.useImperativeHandle(
    handleRef,
    () => ({
      scrollToHeading: (id) => {
        if (editorHandle.current && readyRef.current)
          return editorHandle.current.scrollToHeading(id);
        // The read view: by block id (`data-anchor-id`), then by slug.
        const tilde = id.lastIndexOf("~");
        const slug = tilde >= 0 ? id.slice(0, tilde) : id;
        const blockId = tilde >= 0 ? id.slice(tilde + 1) : id;
        const root = rootRef.current;
        const target =
          (blockId
            ? root?.querySelector<HTMLElement>(
                `[data-anchor-id="${CSS.escape(blockId)}"]`,
              )
            : null) ??
          root?.querySelector<HTMLElement>(`[id="${CSS.escape(slug)}"]`);
        target?.scrollIntoView({ block: "start", behavior: "smooth" });
        return Boolean(target);
      },
      getStats: () =>
        editorHandle.current && readyRef.current
          ? editorHandle.current.getStats()
          : null,
      openFind: () => {
        if (editorHandle.current && readyRef.current)
          editorHandle.current.openFind();
        else {
          pendingFindRef.current = true;
          activate("end", true);
        }
      },
      // Files queued before the editor was in are uploads in flight too, and dictated words are
      // text: wait for the editor to take them, then for every upload to land.
      flush: async () => {
        if (
          (pendingFilesRef.current.length > 0 ||
            pendingDictationRef.current.length > 0) &&
          editableRef.current
        )
          await new Promise<void>((resolve) => handedRef.current.push(resolve));
        await editorHandle.current?.flush();
      },
      focus: (position) => {
        if (editorHandle.current && readyRef.current)
          editorHandle.current.focus(position);
        // The read view takes focus meanwhile, so keys typed while the editor loads are kept and
        // replayed into it.
        else activateAndHold(position ?? "end");
      },
      setValue: (next) => {
        if (!replaceableRef.current) return false;
        if (editorHandle.current && readyRef.current)
          return editorHandle.current.setValue(next);
        // Typed or dictated on the text this one replaces.
        inputRef.current = [];
        editedRef.current = null;
        selectAllRef.current = null;
        pendingDictationRef.current = [];
        if (pendingFilesRef.current.length === 0) handOver();
        pendingValueRef.current = next;
        if (intentRef.current) intentRef.current = "end";
        setLeftDoc({ doc: next, forValue: valueRef.current });
        return true;
      },
      getAnchorForSelection: () =>
        editorHandle.current?.getAnchorForSelection() ?? null,
      pulseAnnotation: (id) => editorHandle.current?.pulseAnnotation(id),
      markSaved: () => editorHandle.current?.markSaved(),
      write: (options = {}) => {
        if (!editableRef.current) return null;
        if (editorHandle.current && readyRef.current)
          return editorHandle.current.write(options);
        // Before the editor is in: what comes meanwhile waits for it.
        let writing: TextEditWriting | null = null;
        let settle: (how: "done" | "stopped") => void = () => {};
        const early = { text: "", ended: false, stopped: false };
        // One at a time, as in the editor itself.
        stopPendingWriteRef.current?.();
        stopPendingWriteRef.current = () => {
          early.stopped = true;
          settle("stopped");
        };
        pendingWriteRef.current = () => {
          stopPendingWriteRef.current = null;
          if (early.stopped) return;
          writing = editorHandle.current?.write(options) ?? null;
          if (!writing) return settle("stopped");
          if (early.text) writing.add(early.text);
          if (early.ended) writing.end();
          void writing.done.then(settle);
        };
        activate("end");
        return {
          add: (markdown) => {
            if (writing) writing.add(markdown);
            else if (!early.ended) early.text += markdown;
          },
          end: () => {
            early.ended = true;
            writing?.end();
          },
          stop: () => {
            early.stopped = true;
            if (writing) writing.stop();
            else settle("stopped");
          },
          done: new Promise((resolve) => (settle = resolve)),
        };
      },
      setGap: (gap) => editorHandle.current?.setGap(gap) ?? false,
      selectGap: (to) => editorHandle.current?.selectGap(to) ?? null,
      keepSuggestions: (ids) =>
        editorHandle.current?.keepSuggestions(ids) ?? [],
      undoSuggestions: (ids) =>
        editorHandle.current?.undoSuggestions(ids) ?? [],
      revealSuggestion: (id) =>
        editorHandle.current?.revealSuggestion(id) ?? false,
      uploadFiles: (files) => {
        // A mounted editor (shown, or waiting behind the read view) starts the uploads now, so a
        // `flush()` right after awaits them; a hidden one is then swapped in to show them.
        if (editorHandle.current) {
          editorHandle.current.uploadFiles(files);
          if (!readyRef.current) activate("end");
        } else {
          pendingFilesRef.current.push(...files);
          activate("end");
        }
      },
      pickFiles: () => {
        if (editorHandle.current && readyRef.current)
          editorHandle.current.pickFiles();
        else {
          pendingPickRef.current = true;
          activate("end");
        }
      },
      openMentionMenu: () => {
        if (!editableRef.current) return;
        if (editorHandle.current && readyRef.current)
          editorHandle.current.openMentionMenu();
        else {
          pendingMentionRef.current = true;
          activate("end");
        }
      },
      insertMention: (mention) => {
        if (!editableRef.current) return;
        if (editorHandle.current && readyRef.current)
          editorHandle.current.insertMention(mention);
        else {
          pendingMentionRef.current = mention;
          activate("end");
        }
      },
      clearHistory: () => editorHandle.current?.clearHistory(),
      pendingInput: () =>
        inputRef.current.some(
          (input) => !("key" in input && input.key === "Mod-a"),
        ),
      pendingUploads: () =>
        (editorHandle.current?.pendingUploads() ?? 0) +
        pendingFilesRef.current.length,
      linkTaskItems: (links) => editorHandle.current?.linkTaskItems(links) ?? 0,
      setTaskItemChecked: (taskId, checked) =>
        editorHandle.current?.setTaskItemChecked(taskId, checked) ?? 0,
      replaceMention: (id, text, at) =>
        editorHandle.current?.replaceMention(id, text, at) ?? false,
      // Dictation before the editor is in: the calls wait, in order, and run once it is.
      setInterim: (text) => {
        if (!editableRef.current) return;
        if (editorHandle.current && readyRef.current)
          editorHandle.current.setInterim(text);
        else {
          pendingDictationRef.current.push({ kind: "set", text });
          activate("end");
        }
      },
      commitInterim: (text) => {
        if (!editableRef.current) return;
        if (editorHandle.current && readyRef.current)
          editorHandle.current.commitInterim(text);
        else {
          pendingDictationRef.current.push({ kind: "commit", text });
          activate("end");
        }
      },
      clearInterim: () => {
        if (editorHandle.current && readyRef.current)
          editorHandle.current.clearInterim();
        else if (pendingDictationRef.current.length > 0)
          pendingDictationRef.current.push({ kind: "clear" });
      },
      beginDictation: () => {
        if (editorHandle.current && readyRef.current)
          editorHandle.current.beginDictation();
      },
      discardDictation: () => {
        if (editorHandle.current && readyRef.current)
          editorHandle.current.discardDictation();
        // Nothing said has reached the editor yet.
        else {
          pendingDictationRef.current = [];
          if (pendingFilesRef.current.length === 0) handOver();
        }
      },
    }),
    // `activate` reads only refs and stable setters.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // The swap: the editor's document now sits exactly where the read view was, so the clicked point
  // maps to the same place in it. Focus it there, repeat a click on a task checkbox, and replay
  // any text typed while it loaded.
  React.useLayoutEffect(() => {
    if (!ready) return;
    const editor = editorRef.current;
    const intent = intentRef.current;
    intentRef.current = null;
    const left = leftRef.current;
    leftRef.current = null;
    editedRef.current = null;
    if (!editor || editor.isDestroyed) return;
    if (pendingValueRef.current !== null) {
      editorHandle.current?.setValue(pendingValueRef.current);
      pendingValueRef.current = null;
    }
    // What was asked of the handle before the editor was in, whatever the intent.
    const release = () => {
      if (pendingFilesRef.current.length > 0) {
        editorHandle.current?.uploadFiles(pendingFilesRef.current);
        pendingFilesRef.current = [];
      }
      if (pendingMentionRef.current) {
        const asked = pendingMentionRef.current;
        pendingMentionRef.current = false;
        if (asked === true) editorHandle.current?.openMentionMenu();
        else editorHandle.current?.insertMention(asked);
      }
      if (pendingPickRef.current) {
        pendingPickRef.current = false;
        editorHandle.current?.pickFiles();
      }
      if (pendingFindRef.current) {
        pendingFindRef.current = false;
        editorHandle.current?.openFind();
      }
      const write = pendingWriteRef.current;
      pendingWriteRef.current = null;
      write?.();
      for (const call of pendingDictationRef.current.splice(0)) {
        if (call.kind === "set") editorHandle.current?.setInterim(call.text);
        else if (call.kind === "commit")
          editorHandle.current?.commitInterim(call.text);
        else editorHandle.current?.clearInterim();
      }
      handOver();
    };
    if (!intent) return release();
    // Whatever the press was on, what was typed since goes in, now: never into a later edit.
    const finish = () => {
      const typed = inputRef.current.splice(0);
      for (const input of typed) replayInput(editor, input);
      release();
      // No blur will come to save it: the reader is already elsewhere.
      if (movedOn && typed.length > 0) settleRef.current?.();
    };
    const movedOn = movedOnRef.current;
    movedOnRef.current = false;
    // Nothing typed and nothing waiting: the reader is done here, so the read view stays.
    if (
      movedOn &&
      readFirst &&
      inputRef.current.length === 0 &&
      pendingFilesRef.current.length === 0 &&
      pendingDictationRef.current.length === 0
    )
      setEngaged(false);
    // Focus synchronously, and only here. Tiptap's `focus` command waits a frame: a keystroke in it
    // would land on `<body>`, and focus the reader moves within it would be taken back.
    if (!movedOn) editor.view.focus();
    // `atStart` and `atEnd` are `Selection`'s own statics, reached through the instance so the
    // editor's code stays out of this module.
    const place = (
      at: "start" | "end" | number | { from: number; to: number },
    ) => {
      const { doc, selection } = editor.state;
      const own = selection.constructor as typeof Selection;
      if (typeof at === "number" || typeof at === "object")
        editor.commands.setTextSelection(at);
      else
        editor.view.dispatch(
          editor.state.tr.setSelection(
            at === "start" ? own.atStart(doc) : own.atEnd(doc),
          ),
        );
      if (!movedOn) editor.commands.scrollIntoView();
    };
    // The same lines in sight, so a point on screen is the same place in the text.
    const area = editor.view.dom.closest("[data-slot=text-edit-content]");
    if (area && left) area.scrollTop = left.scrolled;
    const at = (point: Point) =>
      editor.view.posAtCoords({ left: point.x, top: point.y })?.pos;
    if (typeof intent === "object") {
      const selected = left?.points;
      if (intent.checkbox) {
        const box = document
          .elementFromPoint(intent.x, intent.y)
          ?.closest<HTMLElement>("[data-slot=checkbox]");
        if (box) {
          box.click();
          if (left?.all) editor.commands.selectAll();
          else if (inputRef.current.length > 0) place(at(intent) ?? "end");
          return finish();
        }
      }
      if (left?.all) {
        editor.commands.selectAll();
        return finish();
      }
      // A press on a gap, before the editor was here, selects it as a press in the editor does.
      const gap = document
        .elementFromPoint(intent.x, intent.y)
        ?.closest("[data-slot=text-edit-gap]");
      if (gap && editor.view.dom.contains(gap)) {
        place({
          from: editor.view.posAtDOM(gap, 0),
          to: editor.view.posAtDOM(gap, gap.childNodes.length),
        });
        return finish();
      }
      // What the press, or a key after it, selected in the read view: it stays selected.
      const from = selected && at(selected.anchor);
      const to = selected && at(selected.head);
      if (from != null && to != null && from !== to) place({ from, to });
      // Its beginning has scrolled away: the caret stands at its end, not where the press began.
      else place(to ?? at(intent) ?? "end");
    } else if (left?.all) editor.commands.selectAll();
    else {
      const from = left?.points && at(left.points.anchor);
      const to = left?.points && at(left.points.head);
      place(from != null && to != null && from !== to ? { from, to } : intent);
    }
    finish();
  }, [ready, handOver, readFirst]);

  const handleGutter = useHandleGutter(
    rootRef,
    editable &&
      editorProps.dragHandles !== false &&
      editorProps.inset !== "none" &&
      !boxed,
  );
  const minCss = toCssLength(minHeight);
  const maxCss = toCssLength(maxHeight);
  const contentStyle: React.CSSProperties | undefined =
    minCss != null || maxCss != null || handleGutter > 0
      ? ({
          ...(minCss != null && { ["--te-min-h"]: minCss }),
          ...(maxCss != null && { ["--te-max-h"]: maxCss }),
          ...(handleGutter > 0 && { paddingInlineStart: handleGutter }),
        } as React.CSSProperties)
      : undefined;
  const contentClassName = cn(
    // Its own block formatting context: the first and last blocks' margins stay inside it, so the
    // read view and the editor (whose root holds a file input and an announcer before it) start
    // and end at the same place.
    "relative flow-root min-w-0 max-w-full",
    minCss != null && "min-h-[var(--te-min-h)]",
    // A capped area fades only at the edge where content runs past (L17).
    maxCss != null &&
      "relative max-h-[var(--te-max-h)] scroll-fade-y overflow-y-auto print:mask-none",
    composer && COMPOSER_CONTENT,
    composer && (leading ? "col-start-2" : "col-start-1"),
  );

  // Nothing edits the read view itself (React owns its DOM): every native edit is cancelled, and
  // kept — typing, Enter, deletions, a paste or a drop — to replay into the editor once it is in.
  const keepEdit = (view: HTMLElement, keep: (queue: ReadInput[]) => void) => {
    const queue = inputRef.current;
    if (queue.length === 0) editedRef.current = readSelection(view);
    else if (selectAllRef.current === "typed" && coversText(view))
      queue.push({ key: "Mod-a" });
    selectAllRef.current = null;
    const waiting = queue.length;
    keep(queue);
    if (queue.length > 0) return;
    // Typed over a selection and taken back again: the selection is gone all the same.
    if (waiting > 0 && (editedRef.current?.points || editedRef.current?.all))
      queue.push({ key: "Backspace" });
    else editedRef.current = null;
  };
  const readSelection = (view: HTMLElement): ReadSelection => ({
    scrolled: view.closest("[data-slot=text-edit-content]")?.scrollTop ?? 0,
    points: selectionPoints(view),
    all: selectAllRef.current === "text" && coversText(view),
  });
  const guardReadView = React.useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const onBeforeInput = (event: InputEvent) => {
      event.preventDefault();
      keepEdit(node, (queue) => keepInput(queue, event));
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        !event.altKey &&
        event.key.toLowerCase() === "a"
      )
        selectAllRef.current = inputRef.current.length > 0 ? "typed" : "text";
      else if (SELECTION_KEYS.test(event.key)) selectAllRef.current = null;
    };
    const onPress = (event: MouseEvent) => {
      if (event.button === 0) selectAllRef.current = null;
    };
    node.addEventListener("beforeinput", onBeforeInput);
    node.addEventListener("keydown", onKeyDown);
    node.addEventListener("mousedown", onPress);
    return () => {
      node.removeEventListener("beforeinput", onBeforeInput);
      node.removeEventListener("keydown", onKeyDown);
      node.removeEventListener("mousedown", onPress);
      if (!intentRef.current) return;
      // Still in the document here, where the editor is about to stand.
      leftRef.current = editedRef.current ?? readSelection(node);
      if (selectAllRef.current === "typed" && coversText(node))
        inputRef.current.push({ key: "Mod-a" });
      selectAllRef.current = null;
    };
    // `keepEdit` and `readSelection` read only refs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const html = format !== "markdown";
  // A controlled `value` that moves on retires the left document for good (A → C → A must not
  // bring it back).
  React.useEffect(() => {
    setLeftDoc((left) => (left && left.forValue !== value ? null : left));
  }, [value]);
  const source = props.diff
    ? ""
    : props.collaboration
      ? (props.collaboration.readCopy ?? "")
      : leftDoc && leftDoc.forValue === value
        ? leftDoc.doc
        : (value ?? defaultValue);
  const empty = isEmptyDocument(source, html);
  const resolvedLabelledBy = field["aria-labelledby"] ?? ariaLabelledBy;
  const resolvedDescribedBy = field["aria-describedby"] ?? ariaDescribedBy;
  // The read view stands in for ProseMirror's root: the same classes, role and ARIA, and — while
  // editable — `contenteditable`, so a click shows the caret and opens the keyboard at once and the
  // `boxed` focus cue (`:has([contenteditable=true]:focus)`) applies before the editor is there.
  // A read-only document is a document, not a field (B8): no textbox role to announce.
  const entry = editable || disabled;
  // Before the part is live (the server's HTML, while its code is still on the way) the text can't
  // be typed into: the pointer says it is on its way, and a press or Tab on it greys the words
  // until the part takes over, the caret where it was pressed.
  const waiting = editable && !live;
  const surface = {
    className: cn(
      surfaceClassName,
      waiting &&
        "cursor-progress focus:text-muted-foreground focus:transition-colors focus:duration-quick",
    ),
    "data-waiting": waiting ? "" : undefined,
    "data-slot": "text-edit-read",
    "data-focus-cue": boxed || props.framed ? "border" : "caret",
    role: entry ? "textbox" : "document",
    "aria-multiline": entry || undefined,
    id: resolvedId,
    "aria-label": ariaLabel,
    "aria-labelledby": resolvedLabelledBy,
    "aria-describedby": resolvedDescribedBy,
    "aria-invalid":
      ariaInvalidAttribute as React.AriaAttributes["aria-invalid"],
    "aria-busy": saving || waiting || undefined,
    "aria-disabled": disabled || undefined,
    contentEditable: editable && live,
    tabIndex: editable && !live ? 0 : undefined,
    suppressContentEditableWarning: true,
    translate: "no" as const,
    onMouseDown: (event: React.MouseEvent) => {
      if (event.button !== 0) return;
      if (editable) holdPress();
      if (isCitation(event.target)) return;
      activate({
        x: event.clientX,
        y: event.clientY,
        checkbox: Boolean(
          (event.target as Element).closest?.("[data-slot=checkbox]"),
        ),
      });
    },
    // A press selects; it never drags text, a link or an image out of the read view.
    onDragStart: editable
      ? (event: React.DragEvent) => event.preventDefault()
      : undefined,
    onFocus: (event: React.FocusEvent) => {
      if (!isCitation(event.target)) activate("start");
    },
    onBlur: (event: React.FocusEvent) => {
      // Not the blur of the swap itself, or of the window: those name no control.
      const next = event.relatedTarget;
      if (next && !rootRef.current?.contains(next)) movedOnRef.current = true;
    },
    ref: guardReadView,
    onPaste: (event: React.ClipboardEvent) => {
      event.preventDefault();
      const { clipboardData } = event;
      keepEdit(event.currentTarget as HTMLElement, (queue) =>
        keepTransfer(queue, clipboardData),
      );
    },
    onDrop: (event: React.DragEvent) => {
      event.preventDefault();
      const { dataTransfer } = event;
      keepEdit(event.currentTarget as HTMLElement, (queue) =>
        keepTransfer(queue, dataTransfer),
      );
    },
    // A link click places the caret, as in the editor, instead of navigating.
    onClick: (event: React.MouseEvent) => {
      // A task line's ↗, a bookmark card and the host's embed card are links of their own: they
      // navigate.
      const target = event.target as Element;
      if (
        editable &&
        target.closest?.(
          "a:not([data-slot=task-inline-open]):not([data-slot=markdown-bookmark])",
        ) &&
        !target.closest?.("[data-slot=markdown-app-embed-content]")
      )
        event.preventDefault();
    },
  };

  return (
    <div
      ref={setRootRef}
      data-slot="text-edit"
      data-variant={variant}
      data-editable={editable ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      data-invalid={invalid ? "" : undefined}
      className={cn(
        "relative min-w-0 max-w-full bg-transparent",
        // `boxed`: text entry's border cue (FOC-3) — a subtle darker border that eases in while
        // the editor holds focus, never a fill; an invalid box keeps its destructive border.
        boxed &&
          "rounded-card border border-border transition-[color,background-color,border-color] duration-quick ease-standard has-[[contenteditable=true]:focus]:not-data-invalid:border-input-focus data-invalid:border-destructive dark:bg-input/30 dark:data-invalid:border-destructive/50",
        boxed && !composer && "px-2.5 py-2",
        composer && COMPOSER_ROOT,
        composer &&
          (leading
            ? "grid-cols-[auto_minmax(0,1fr)_auto]"
            : "grid-cols-[minmax(0,1fr)_auto] ps-[7px]"),
        editable && "cursor-text",
        !editable && "[&_img[data-viewer]]:cursor-zoom-in",
        disabled && "opacity-50",
        className,
      )}
      onClick={readImages.onClick}
      onKeyDown={readImages.onKeyDown}
      // Intent: fetch the editor before the click lands.
      onPointerEnter={editable ? prefetchEditor : undefined}
      onTouchStart={editable ? prefetchEditor : undefined}
      onFocus={
        editable
          ? () => {
              prefetchEditor();
              prefetchMentions(props.mentions);
            }
          : undefined
      }
      // `boxed`: a click on the box's own padding starts editing, as a textarea's would.
      onMouseDown={
        boxed
          ? (event) => {
              if (!editable || event.target !== event.currentTarget) return;
              event.preventDefault();
              if (editorRef.current && ready)
                editorRef.current.commands.focus("end");
              else activateAndHold("end");
            }
          : undefined
      }
    >
      <FieldPrimitive.Control
        id={id}
        {...(ariaLabelledBy ? { "aria-labelledby": ariaLabelledBy } : {})}
        {...(ariaDescribedBy ? { "aria-describedby": ariaDescribedBy } : {})}
        {...(ariaInvalid !== undefined ? { "aria-invalid": ariaInvalid } : {})}
        render={(control) => (
          <FieldControlBridge control={control} onResolve={setField} />
        )}
      />
      {boxed && !composer && header ? (
        <div data-slot="text-edit-header">{header}</div>
      ) : null}
      {props.diff ? <DiffLegend baseline={props.diff.baseline} /> : null}
      {!ready ? (
        <div
          data-slot="text-edit-content"
          // Clicking the blank space around short content still starts editing, Notion-style.
          onMouseDown={(event) => {
            if (!editable || event.target !== event.currentTarget) return;
            event.preventDefault();
            if (event.button === 0) holdPress();
            activateAndHold("end");
          }}
          className={contentClassName}
          style={contentStyle}
        >
          {empty ? (
            <div {...surface}>
              <p
                className="is-empty is-editor-empty"
                // A disabled field still says what goes in it; a read-only one says nothing.
                data-placeholder={
                  editable || disabled ? placeholder : undefined
                }
              >
                <br />
              </p>
            </div>
          ) : (
            <MarkdownView
              {...surface}
              format={html ? "html" : "markdown"}
              // The editor shows every image; so does the view that stands in for it.
              allowedImageOrigins={ALL_ORIGINS}
              mentionHref={props.mentionHref}
              mentionImage={props.mentionImage}
              mentionStatus={props.mentionStatus}
              onTaskOpen={props.onTaskOpen}
              citation={props.citation}
              fileLinkPrefix={props.fileLinkPrefix}
              embeds={props.embeds}
              appEmbed={props.appEmbed}
              renderTaskQuery={props.renderTaskQuery}
              renderLiveBlock={props.renderLiveBlock}
              liveBlockKinds={props.liveBlockKinds}
              fileContentType={props.fileContentType}
              blockViews={props.blockViews}
              typeScale={typeScale}
              onOutlineChange={props.onOutlineChange}
              headingLinkHref={props.headingLinkHref}
              headingIds={props.headingLinkHref !== undefined}
              // A reader comments from the read view: it stands in for the editor while the
              // document cannot be edited (an editable one loads the editor on the press).
              onCreateAnnotation={
                editable || !props.onCreateAnnotation
                  ? undefined
                  : // The view's selection anchors carry their offsets (`anchorFromRange`).
                    (anchor) => props.onCreateAnnotation?.(anchor as TextAnchor)
              }
            >
              {source}
            </MarkdownView>
          )}
        </div>
      ) : null}
      {active ? (
        <LazyEditor
          typed={inputRef}
          // Comments, suggestions or a diff show in the editor alone: their absence is said at once.
          asked={engaged || (eager && !composer)}
          {...editorProps}
          format={format}
          value={value}
          defaultValue={defaultValue}
          placeholder={placeholder}
          slashCommands={slashCommands}
          saving={saving}
          readOnly={readOnly || diffing}
          disabled={disabled}
          aria-label={ariaLabel}
          aria={{
            id: resolvedId,
            "aria-labelledby": resolvedLabelledBy,
            "aria-describedby": resolvedDescribedBy,
            "aria-invalid": ariaInvalidAttribute,
          }}
          variant={variant}
          surfaceClassName={surfaceClassName}
          hintClassName={slashHint ? slashHintClassName : ""}
          contentClassName={contentClassName}
          contentStyle={contentStyle}
          rootRef={rootRef}
          hidden={!ready}
          onReady={onReady}
          onLeaveView={readFirst ? onLeaveView : undefined}
          onReadDoc={readFirst ? onReadDoc : undefined}
          editorHandle={editorHandle}
          onOpenImage={imageViewer.open}
          onOpenFile={(
            href: string,
            name: string,
            event: React.MouseEvent | MouseEvent,
          ) => {
            const contentType = props.fileContentType?.(href);
            // The app opens its own files, as it does from the same chip in a rendered body: it
            // knows where each one is read from. Without one, the link itself is the file.
            const opened = chips?.onOpen?.(
              { kind: "file", id: href, label: name, href, contentType },
              event,
            );
            if (!chips?.onOpen || opened === false)
              imageViewer.openFile(fileItem(href, name, contentType));
          }}
        />
      ) : null}
      {composer && leading ? (
        <div data-slot="text-edit-leading" className={COMPOSER_LEADING}>
          {leading}
        </div>
      ) : null}
      {composer && actions ? (
        <div
          data-slot="text-edit-actions"
          className={cn(
            COMPOSER_ACTIONS,
            leading ? "col-start-3" : "col-start-2",
          )}
        >
          {actions}
        </div>
      ) : null}
      {composer && footer ? (
        <div data-slot="text-edit-footer" className={COMPOSER_FOOTER}>
          {footer}
        </div>
      ) : null}
      {children}
      {imageViewer.element}
    </div>
  );
}

const ALL_ORIGINS = ["*"] as const;

/**
 * A control of its own in the read view — a citation, a task line's title or ↗, a bookmark card,
 * anything in the host's embed card (`appEmbed`): pressing or focusing it never starts an edit.
 */
const isCitation = (target: EventTarget) =>
  Boolean(
    (target as Element).closest?.(
      "[data-slot=markdown-citation],[data-slot=task-inline-title],[data-slot=task-inline-open],[data-slot=markdown-bookmark],[data-slot=markdown-app-embed-content]",
    ),
  );
