// @vegastack comments@0.249.0 sha256-c/PoHncYsHZ3TaLNMZ87rq2r6EKLjNAaQbuUnfx48M0=

"use client";

import * as React from "react";
import { dayDelta, formatTooltip } from "@/lib/date-time";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  AtSign,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  Ellipsis,
  Link,
  Paperclip,
  Pencil,
  Reply,
  SmilePlus,
  Trash2,
  X,
  CircleAlert,
  CircleCheck,
} from "lucide-react";
import { cn, mergeRefs } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Composer,
  ComposerActions,
  ComposerActionsEnd,
  ComposerActionsStart,
  ComposerAddButton,
  ComposerAttachments,
  ComposerCancel,
  ComposerInput,
  ComposerSubmit,
  type ComposerAttachment,
  type ComposerHandle,
} from "@/components/ui/composer";
import { Input } from "@/components/ui/input";
import { DayLine, NewLine } from "@/components/ui/day-line";
import { ItemTrailing } from "@/components/ui/item";
import {
  markdownAsShown,
  useInlineChipResolver,
} from "@/components/ui/inline-chip";
import type { AgentFaceSpec } from "@/components/ui/agent-face";
import { NoNameCards, PersonName } from "@/components/ui/person-hover-card";
import { FieldCounter } from "@/components/ui/field";
import { Attachment } from "@/components/ui/attachment";
import { LoadMore } from "@/components/ui/load-more";
import type { FileViewerItem } from "@/components/ui/file-viewer";
import { Spinner } from "@/components/ui/spinner";
import { StatusGlyph } from "@/components/ui/status-glyph";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  MarkdownView,
  type MarkdownViewProps,
} from "@/components/ui/markdown-view";
import {
  AgentFaceStateProvider,
  PersonAvatar,
  PersonBadge,
  type Person,
} from "@/components/ui/person-avatar";
import {
  ReactionAdd,
  Reactions,
  type ReactionData,
} from "@/components/ui/reactions";
import {
  DateTime,
  RelativeTime,
  useDateFormat,
  useDateTimeNow,
  useTimeZone,
} from "@/components/ui/relative-time";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ActivityEvent,
  ActivityEventFold,
  ActivityFeedSkeleton,
} from "@/components/ui/activity-feed";
import {
  TEXT_EDIT_COMPACT_SLASH_COMMANDS,
  ImageViewerScope,
  TextEdit,
  type TextEditHandle,
  type TextEditProps,
} from "@/components/ui/text-edit";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useMediaQuery } from "@/components/ui/use-media-query";

/**
 * The face, loaded on demand (as `PersonAvatar` loads it): its drawing and presets stay out of the
 * first bundle of every page that shows this part. Streaming server rendering still renders it.
 */
const AgentFace = React.lazy(() =>
  import("@/components/ui/agent-face").then((m) => ({ default: m.AgentFace })),
);

/* ------------------------------------------------------------------------------------------------
 * Comments — a record's discussion, Linear-style. `CommentThread` is one card: the first comment,
 * "Show N more replies", the replies (indented under the name) as rows split by hairlines, and a
 * flat reply row at the foot with the viewer's avatar. `CommentItem` is one comment: avatar, name,
 * relative time, "(edited)", hover actions (add reaction, a ⋯ menu with Reply / Copy link / Copy
 * text / Edit / Delete), in-place editing with ✕ / ✓ in the header, files and reaction pills under
 * the body. `CommentComposer` is the `Composer` without a model; Cmd/Ctrl+Enter sends and files
 * drop onto it. `CommentList` is the section: "Comments N", an Oldest / Newest first toggle, day dividers, older pages on scroll, and the
 * composer at the end (at the top while newest first). The parts hold only transient UI state —
 * the host owns the data and persists through callbacks; a callback that returns a promise drives
 * the saving/posting state and, on rejection, the error.
 * ----------------------------------------------------------------------------------------------*/

/** One comment, as `CommentList` and `CommentItem` show it. */
export interface CommentData {
  /** Stable id; the item's anchor is `comment-<id>`. */
  id: string;
  /** Who wrote it — name, image and a status `badge` such as "Inactive". */
  author: Person;
  /** The body, in Markdown. Ignored once `deleted`. */
  body: string;
  /**
   * The body already rendered by the host, shown in place of `body`'s Markdown (an update's
   * composed text). `body` stays what Edit and Copy text work on. @default undefined
   */
  content?: React.ReactNode;
  /**
   * A line over the words, 2px above them and never folded: what the comment is, such as a
   * logged call's kind line ("Call · Connected · 12 min") over its notes. The words stay `body`,
   * so `fold` still folds them under it. Not shown while it is edited or once deleted.
   * @default undefined
   */
  lead?: React.ReactNode;
  /** When it was posted. */
  createdAt: Date | string | number;
  /** When it was last edited; shows "(edited)" with this time on hover. @default undefined */
  editedAt?: Date | string | number | null;
  /** Soft-deleted: its author and time stay over "This comment was deleted" (hide it yourself when it has no replies). @default false */
  deleted?: boolean;
  /** The viewer may edit it (the menu shows Edit). @default false */
  canEdit?: boolean;
  /** The viewer may delete it (the menu shows Delete). @default false */
  canDelete?: boolean;
  /**
   * An agent wrote the body, whoever the author shows as (the app hides agents while its Agents
   * module is off): it renders as an agent's does, `untrusted` with `showLinkDomains` and the
   * item's `agentMarkdown`. An `author.kind` of `"agent"` implies it. @default false
   */
  agentWritten?: boolean;
  /**
   * `question` — an agent's question waiting on the viewer: a ✋ and "Needs your reply" in the
   * body ink after the name (the person's turn, never amber: COL-25), with the `choices` under
   * the body. Set it back to
   * `default` once answered. @default "default"
   */
  tone?: "default" | "question";
  /**
   * A question's suggested answers, as buttons under the body; picking one calls the item's
   * `onChoose`. Shown only while `tone` is `question` and `onChoose` is set. @default undefined
   */
  choices?: readonly CommentChoice[];
  /** Emoji reactions, shown as pills under the body. @default undefined */
  reactions?: ReactionData[];
  /**
   * `false`: this one takes no reactions (no React action and no add disc; any pills it has only
   * show who reacted) while the rest of its thread keeps them, as for a record's entry that leads
   * the replies under it. @default true
   */
  reactable?: false;
  /**
   * Fold its Markdown body at three lines when it runs longer, with Show more (Show less once
   * open), as an Activity row's does. `false` shows it whole in an Activity row too. A host's
   * `content` is never folded. @default false (true in an Activity row)
   */
  fold?: boolean;
  /**
   * A visitor wrote it from a public link (guest mode): "Guest" after the name, and the body is
   * shown as the plain text it was typed — a visitor's words are untrusted, so no Markdown, links
   * or mentions. It takes no edit or reply; delete still shows with `canDelete`. @default false
   */
  guest?: boolean;
  /**
   * The viewer's own comment on its way: `sending` — its words show muted until the server has it;
   * `failed` — "Not sent" in place of the time, and "Couldn't send the comment" with Try again
   * (the item's `onRetrySend`) and Delete (`onDiscardSend`) under the words. Leave it out once it
   * is posted. @default undefined
   */
  sendState?: "sending" | "failed";
}

/** A suggested answer to an agent's question (`CommentData.choices`). */
export interface CommentChoice {
  /** Stable id, passed to `onChoose`. */
  id: string;
  /** The button's text — and, usually, the reply it posts. */
  label: string;
}

/** The send/save shortcut as the viewer's keyboard names it (a tooltip renders only on the client). */
const submitShortcut = () =>
  typeof navigator !== "undefined" &&
  /Mac|iP(hone|ad|od)/.test(navigator.platform)
    ? "⌘↵"
    : "Ctrl+Enter";

/** A callback that may persist asynchronously; a rejected promise shows its message. */
type MaybeAsync<T extends unknown[]> = (...args: T) => void | Promise<unknown>;

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

/** What a box says while its text is over `maxLength`, when the host gave no words of its own. */
const defaultMaxLengthMessage = (excess: number) =>
  `Remove ${excess} ${excess === 1 ? "character" : "characters"}`;

/**
 * What a box's limit counts: the text as it posts, trimmed as a server trims it before its
 * `String.length` check.
 */
const countedText = (text: string) => postable(text).trim();

/**
 * The text over `maxLength`: the box is invalid with the host's message and refuses to send.
 * Typing, pasting and an IME composing are never cut; the limit holds at the send. `null` while
 * within it — compare with `null`, never on the message's truthiness.
 */
function overLimitMessage(
  text: string,
  maxLength: number | undefined,
  message: ((excess: number) => string) | undefined,
): string | null {
  if (maxLength === undefined) return null;
  const excess = countedText(text).length - maxLength;
  if (excess <= 0) return null;
  return message?.(excess) || defaultMaxLengthMessage(excess);
}

/**
 * The body as it posts: a trailing lone "@" — a mention started and then left (Escape closes its
 * menu and keeps the "@") — is dropped with the space before it.
 */
function postable(body: string): string {
  const dangling = /(^|\s)@\s*$/.exec(body);
  return dangling ? body.slice(0, dangling.index).trimEnd() : body;
}

/**
 * A 40px touch target around a 24px control on a coarse pointer, without growing the control (or
 * the row) itself.
 */
const TOUCH_TARGET =
  "pointer-coarse:after:absolute pointer-coarse:after:-inset-2 pointer-coarse:after:rounded-full";

/** A comment's avatar (and the reply row's): 20px, as Linear's. */
const AVATAR = "data-[size=sm]:size-5";

/**
 * A plain thread's avatar: 24px, the column its replies and the stream's changes line up on. Its
 * initials are the drawn two letters, 10px semibold in the hue's ink, and a hued circle has no
 * hairline ring: the soft tint is its edge (CMT-1). A photo keeps the ring.
 */
const PLAIN_AVATAR =
  "data-[size=sm]:size-6 has-data-hue:after:hidden [&_[data-slot=avatar-fallback]]:font-semibold [&_[data-slot=person-avatar-initials]]:text-[83.333%]";

/**
 * An agent's face in an Activity row: the character's own face (`AgentFace`, at 16px) on a soft
 * 24px square in the agents' tint, beside the Agent label (CMT-1 #9).
 */
const AGENT_TILE =
  "flex size-6 shrink-0 items-center justify-center rounded-tile bg-tag-purple-subtle";

/** A panel thread's avatar: 26px, one column for every comment. */
const PANEL_AVATAR = "data-[size=sm]:size-6.5";

/** The @ button of a grey reply or comment pill: it opens the names, as typing @ does. */
function MentionButton({
  className,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size" | "variant">) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            data-slot="comment-mention"
            aria-label="Mention someone"
            className={cn(
              "text-muted-foreground hover:text-foreground",
              TOUCH_TARGET,
              className,
            )}
            {...props}
          />
        }
      >
        <AtSign aria-hidden />
      </TooltipTrigger>
      <TooltipContent>Mention someone</TooltipContent>
    </Tooltip>
  );
}

/** Where a reply was started, for focus to return to: Reply, or the ⋯ that holds it on touch. */
const REPLY_FROM = '[data-slot="comment-reply"],[data-slot="comment-actions"]';

/** The hover actions (resolve, add reaction, ⋯): shown on hover or focus inside the comment, while their
 * popup is open, and always on a coarse pointer, where there is no hover. */
const HOVER_ACTION =
  "opacity-0 transition-opacity duration-instant group-hover/comment:opacity-100 group-focus-within/comment:opacity-100 focus-visible:opacity-100 data-popup-open:opacity-100 pointer-coarse:opacity-100";

/** How a comment's time reads: see `CommentItemProps.time`. */
type CommentTime = "relative" | "clock" | "ladder" | "today";

/** What each of them, but the bare clock, asks of `RelativeTime`. */
const TIME_MODES = {
  relative: { mode: "ago" },
  ladder: { mode: "auto", clock: true },
  today: { mode: "day", withTime: true, capitalize: true },
} as const;

/* ------------------------------------------------------------------------------------------------
 * CommentItem
 * ----------------------------------------------------------------------------------------------*/

/** Props for `CommentItem`. */
export interface CommentItemProps {
  /** The comment. */
  comment: CommentData;
  /**
   * `root` — the body runs the row's full width under the avatar; `reply` — the body is indented
   * to the name. A comment inside a `comment-replies` list reads as a reply either way.
   * @default "root"
   */
  variant?: "root" | "reply";
  /** Save an edit: called with the comment's id and the new Markdown. @default undefined */
  onEdit?: MaybeAsync<[id: string, body: string]>;
  /** Delete at once (no confirm dialog — the host offers Undo, e.g. in a toast). @default undefined */
  onDelete?: MaybeAsync<[id: string]>;
  /** Copy a link to the comment; the menu shows Copy link when set. @default undefined */
  onCopyLink?: (id: string) => void;
  /**
   * Copy the comment's Markdown; the menu shows Copy text when set. `body` is the Markdown as this
   * reader may see it (`markdownAsShown`): a restricted mention reads "Restricted <noun>" with an
   * opaque id, never its stored label or real id. @default undefined
   */
  onCopyText?: (id: string, body: string) => void;
  /**
   * Start a reply (focus the thread's reply box); the menu shows Reply on a touch screen, where
   * the box may be off screen. @default undefined
   */
  onReply?: () => void;
  /**
   * Show Reply as a hover action (beside add-reaction, on every pointer) instead of a touch-screen
   * menu item — a compact thread's way in to its reply box. Needs `onReply`. @default false
   */
  replyAction?: boolean;
  /**
   * Resolve the comment's thread — a ✓ hover action before add-reaction. `CommentThread` passes
   * it to the first comment while the thread is open. May return a promise. @default undefined
   */
  onResolve?: () => void | Promise<unknown>;
  /**
   * Add or remove the viewer's reaction; enables the pills and the add-reaction hover action.
   * May return a promise. @default undefined
   */
  onReactionToggle?: MaybeAsync<[id: string, emoji: string]>;
  /**
   * Answer a question (`tone: "question"`) with one of its `choices` — e.g. post it as the reply.
   * Pass it only to whoever may answer (the agent's owner); without it the choices are hidden. A
   * promise keeps the picked button busy, and a rejection shows its message. @default undefined
   */
  onChoose?: MaybeAsync<[id: string, choice: CommentChoice]>;
  /** Tint the comment — it was opened from its `#comment-<id>` link. @default false */
  highlighted?: boolean;
  /** Start in editing mode (controlled when `onEditingChange` is set). @default undefined */
  editing?: boolean;
  /** Called when editing starts or ends. @default undefined */
  onEditingChange?: (editing: boolean) => void;
  /**
   * The edit box's starting text whenever editing starts — on mount in editing mode, or from the
   * ⋯ menu's Edit — so an unsaved edit the host retained comes back. Save stays enabled while it
   * differs from the body. Pass `undefined` (clear the draft on the `null` from
   * `onEditValueChange`) to start from the body.
   * @default comment.body
   */
  editDefaultValue?: string;
  /**
   * Called with the comment's id and the edit box's text on every change while editing, and with
   * `null` when editing ends (the save succeeded, Cancel, or Escape with nothing changed) — e.g. to guard an unsaved
   * edit. @default undefined
   */
  onEditValueChange?: (commentId: string, value: string | null) => void;
  /**
   * The most characters an edit may hold, counted as it saves (`String.length`, as a server
   * counts it). A `n/max` count shows under the edit box from 80% of it; past it the box is
   * invalid with `maxLengthMessage` and Save is refused. Typing and pasting are never cut.
   * @default undefined
   */
  maxLength?: number;
  /**
   * What the edit box says while its text is over `maxLength`, given how many characters are over
   * — the host's words ("Comment can be up to 10,000 characters. Remove 400 to save.").
   * @default (excess) => `Remove ${excess} characters`
   */
  maxLengthMessage?: (excess: number) => string;
  /** Replies, under the comment (one level of `CommentItem`s, each split by a hairline). @default undefined */
  replies?: React.ReactNode;
  /** Pin the relative time's clock (docs, tests). @default undefined */
  now?: number;
  /**
   * How the header time reads: `relative` ("2h ago"); `clock` ("4:12 PM") under a day divider that
   * already names its day, so the day isn't said twice (like `ActivityEvent`); or, for a later
   * day's reply under that divider, `ladder` ("Yesterday, 4:12 PM", "Tue, 4:12 PM") and `today`
   * ("Today, 4:12 PM", never a bare clock that reads as the divider's day).
   * @default "relative"
   */
  time?: CommentTime;
  /**
   * Under the body — the comment's files, e.g. an `AttachmentGroup layout="list"`.
   * @default undefined
   */
  attachments?: React.ReactNode;
  /** `@` mentions in the edit box (see `TextEdit`'s `mentions`). @default undefined */
  mentions?: TextEditProps["mentions"];
  /** Where a mention chip in the body links (see `MarkdownView`'s `mentionHref`). @default undefined */
  mentionHref?: TextEditProps["mentionHref"];
  /** A person mention's avatar URL (see `MarkdownView`'s `mentionImage`). @default undefined */
  mentionImage?: TextEditProps["mentionImage"];
  /** A file chip's content type by href (see `MarkdownView`'s `fileContentType`). @default undefined */
  fileContentType?: TextEditProps["fileContentType"];
  /**
   * For an agent's comment or an `agentWritten` body, which always render as `untrusted` with
   * `showLinkDomains`: where its images may load from on this site (`allowedImagePaths`), and how
   * to offer the rest on request (`imageProxy`). Pass it on the items you render yourself too. A
   * person's comments never use it.
   * @default undefined
   */
  agentMarkdown?: Pick<MarkdownViewProps, "allowedImagePaths" | "imageProxy">;
  /**
   * A line under the edit box, from what it holds now: `null` for none. For what an edit won't do
   * that a new comment would.
   * @default undefined
   */
  editHint?: (value: string) => React.ReactNode;
  /**
   * Quiet controls after the time in the header — a recording comment's moment ("0:16", a button
   * that plays from there). @default undefined
   */
  meta?: React.ReactNode;
  /** A control right after the time, before `meta` (`CommentThread`'s `renderMeta`). @default undefined */
  timeControl?: React.ReactNode;
  /**
   * A plain thread's next message from the same person within five minutes of the one above
   * (`continuesThread`): only its words show, 6px down; the name and time stay for assistive
   * technology. @default false
   */
  continued?: boolean;
  /** Send a `sendState: "failed"` comment again (its Try again). @default undefined */
  onRetrySend?: (id: string) => void;
  /**
   * Take away a `sendState: "failed"` comment, which never reached the server (its Delete, beside
   * Try again). @default undefined
   */
  onDiscardSend?: (id: string) => void;
  /**
   * An Activity row's replies line, beside its reactions, 10px under its words and files: the
   * folded replies ("2 replies · Last reply 2:30 PM") or, open, Hide replies (`CommentThread`
   * passes it). @default undefined
   */
  repliesLine?: React.ReactNode;
  /**
   * The host's own items at the end of the ⋯ menu (`DropdownMenuItem`s) — a logged call's Edit and
   * Delete, which open the host's own sheet and confirm. @default undefined
   */
  menuItems?: React.ReactNode;
  /** Classes for the item. @default undefined */
  className?: string;
}

/**
 * True inside a thread card or a replies list: there a comment is a row of that card, not a
 * resting surface of its own, so it draws no surface edge (BRD-14) — the edge would read as a
 * second box inside the card and double every hairline between rows.
 */
const CommentRowContext = React.createContext<
  false | "card" | "plain" | "panel"
>(false);

/**
 * `CommentItem` — one comment: a header row (avatar, name and badge, relative time, "(edited)")
 * with hover actions at its end (✓ Resolve with `onResolve`, add reaction, and a ⋯ menu — Reply on
 * a touch screen, Copy link, Copy text, Edit, Delete — for what the viewer may do), then the
 * Markdown body, its files and its reaction pills. Edit turns the body into a compact box and the header actions into ✕ Cancel and
 * ✓ Save (disabled while empty or unchanged); Cmd/Ctrl+Enter saves; Escape keeps changed words, and only Cancel throws them away. Delete is
 * immediate — the host offers Undo.
 *
 * @example
 * <CommentItem comment={c} onEdit={save} onDelete={remove} onCopyLink={copy}
 *   onReactionToggle={(id, emoji) => toggle(id, emoji)} />
 */
export function CommentItem({
  comment,
  variant = "root",
  onEdit,
  onDelete,
  onCopyLink,
  onCopyText,
  onReply,
  replyAction = false,
  onResolve,
  onReactionToggle,
  onChoose,
  highlighted = false,
  editing: editingProp,
  onEditingChange,
  editDefaultValue,
  onEditValueChange,
  maxLength,
  maxLengthMessage,
  replies,
  now,
  time = "relative",
  attachments,
  mentions,
  mentionHref,
  mentionImage,
  fileContentType,
  agentMarkdown,
  editHint,
  meta,
  timeControl,
  continued = false,
  onRetrySend,
  onDiscardSend,
  repliesLine,
  menuItems,
  className,
}: CommentItemProps) {
  const [editingState, setEditingState] = React.useState(editingProp ?? false);
  // A visitor's comment (guest mode) is never edited, replied to or copied as Markdown.
  const guest = comment.guest === true;
  const asRow = React.useContext(CommentRowContext);
  const panel = asRow === "panel";
  const plain = asRow === "plain" || panel;
  /** A plain thread on the page (not a panel): the Activity row, with its floating actions. */
  const row = asRow === "plain";
  /** An Activity row's reply: a 20px face, the name in 13px, the words 4px under it. */
  const replyRow = row && variant === "reply";
  /** An Activity row's deleted comment that keeps its replies: one quiet line in its place. */
  const deletedRow = row && !!comment.deleted;
  const sending = comment.sendState === "sending";
  const notSent = comment.sendState === "failed";
  const canEditThis =
    !!onEdit &&
    !!comment.canEdit &&
    !comment.deleted &&
    !guest &&
    !comment.sendState;
  const editingRequested = onEditingChange ? !!editingProp : editingState;
  const editing = canEditThis && editingRequested;
  React.useEffect(() => {
    if (!canEditThis && editingRequested) {
      setEditingState(false);
      onEditingChange?.(false);
    }
  }, [canEditThis, editingRequested, onEditingChange]);
  const setEditing = (next: boolean) => {
    setEditingState(next);
    onEditingChange?.(next);
  };
  const [saving, setSaving] = React.useState(false);
  // What the edit box opens with: the host's retained draft (`editDefaultValue`) when it has one,
  // else the body — decided each time editing starts, however it starts.
  const [editStart, setEditStart] = React.useState(
    () => editDefaultValue ?? comment.body,
  );
  const [draft, setDraft] = React.useState(editStart);
  const [wasEditing, setWasEditing] = React.useState(editing);
  if (editing !== wasEditing) {
    setWasEditing(editing);
    if (editing) {
      const start = editDefaultValue ?? comment.body;
      setEditStart(start);
      setDraft(start);
    }
  }
  const [error, setError] = React.useState<string | null>(null);
  // Reply sits in the menu on a touch screen only; with a mouse the reply box is right there.
  const coarse = useMediaQuery("(pointer: coarse)");
  const timeZone = useTimeZone();
  const dateFormat = useDateFormat();
  // An agent is its author's `kind`.
  const agent = comment.author.kind === "agent";
  const author = comment.author;
  const agentWritten = agent || comment.agentWritten === true;
  const question = comment.tone === "question";
  const [choosing, setChoosing] = React.useState<string | null>(null);
  const [deleting, setDeleting] = React.useState(false);
  // In use, waiting for an answer or saying what failed: a fold never takes it away.
  const holdReplies = React.useContext(HoldRepliesContext);
  // A comment on its way, or one that couldn't be sent, is in use too: it stays in sight.
  const inUse =
    editing ||
    choosing !== null ||
    deleting ||
    error !== null ||
    !!comment.sendState;
  React.useLayoutEffect(
    () => (inUse ? holdReplies?.() : undefined),
    [inUse, holdReplies],
  );
  const reactions = comment.reactions?.filter((r) => r.count > 0) ?? [];
  // One that takes no reactions (`reactable: false`) is handed no toggle, whatever its thread's.
  const toggleReaction =
    onReactionToggle && comment.reactable !== false
      ? (emoji: string) => onReactionToggle(comment.id, emoji)
      : undefined;
  const canReact =
    !!toggleReaction && !comment.deleted && !editing && !comment.sendState;
  // Long words fold at three lines in an Activity row, or wherever the comment asks (`fold`).
  const folds = comment.fold ?? row;
  const unchanged = postable(draft).trim() === comment.body.trim();
  const overLimit = editing
    ? overLimitMessage(draft, maxLength, maxLengthMessage)
    : null;
  const shownError = error ?? overLimit;
  const errorId = React.useId();
  const editHintId = React.useId();
  const editNote = editing ? editHint?.(draft) : null;

  const editBox = React.useRef<TextEditHandle>(null);
  const save = async (value: string) => {
    if (editBox.current?.pendingInput()) return;
    const body = postable(value);
    if (!onEdit || !canEditThis || !body.trim() || saving) return;
    if (overLimitMessage(value, maxLength, maxLengthMessage) !== null) return;
    if (body.trim() === comment.body.trim()) return cancel();
    setSaving(true);
    setError(null);
    try {
      await onEdit(comment.id, body);
      setEditing(false);
      onEditValueChange?.(comment.id, null);
    } catch (e) {
      setError(errorMessage(e, "Couldn't save the comment."));
    } finally {
      setSaving(false);
    }
  };

  const cancel = () => {
    setError(null);
    setEditing(false);
    onEditValueChange?.(comment.id, null);
  };

  const remove = async () => {
    if (!onDelete || !comment.canDelete || comment.deleted) return;
    setError(null);
    setDeleting(true);
    try {
      await onDelete?.(comment.id);
    } catch (e) {
      setError(errorMessage(e, "Couldn't delete the comment."));
    } finally {
      setDeleting(false);
    }
  };

  const choose = async (choice: CommentChoice) => {
    if (!onChoose || choosing) return;
    setChoosing(choice.id);
    setError(null);
    try {
      await onChoose(comment.id, choice);
    } catch (e) {
      setError(errorMessage(e, "Couldn't send your answer."));
    } finally {
      setChoosing(null);
    }
  };
  const showChoices =
    question &&
    !!onChoose &&
    !!comment.choices?.length &&
    !comment.deleted &&
    !editing;

  // A compact thread's Reply is a hover action on every pointer; otherwise a touch-screen menu item.
  // A deleted first comment keeps its thread's Reply: the host's `onReply` decides.
  // On a touch screen a plain comment draws nothing beside its name: a long press opens the ⋯ with
  // every action in it, as `ItemTrailing swap` rows do.
  const quiet = plain && coarse;
  const [picking, setPicking] = React.useState(false);
  /** A mouse is over the comment, on a device whose first pointer is a finger: it hovers. */
  const [mouseOver, setMouseOver] = React.useState(false);
  /** The menu's item moves focus on (a box, the emoji picker): the ⋯ doesn't take it back. */
  const leavingMenu = React.useRef(false);
  const resolve = () => void Promise.resolve(onResolve?.()).catch(() => {});
  /**
   * A press the browser answers itself: on a link (its own menu), and on text the ⋯ can't copy
   * (selecting it is then the one way to). `data-long-press` tells `ItemTrailing`.
   */
  const leaveNativePress = (event: React.PointerEvent<HTMLElement>) => {
    const at = event.target instanceof Element ? event.target : null;
    event.currentTarget.toggleAttribute(
      "data-long-press",
      !!at?.closest(
        selectable ? 'a[href], [data-slot="comment-body"]' : "a[href]",
      ),
    );
  };
  // An Activity row's Reply is a quiet text button at the end of its name line, on a mouse and a
  // finger alike; a next message from the same person has no name line, so its Reply is in its bar.
  const replyLink =
    row &&
    !continued &&
    !!onReply &&
    !editing &&
    !guest &&
    !comment.deleted &&
    !comment.sendState;
  const canReplyAction =
    !!onReply &&
    (replyAction || row) &&
    !replyLink &&
    !editing &&
    !guest &&
    !quiet &&
    !comment.sendState;
  const canResolve = !!onResolve && !editing && !comment.sendState;
  const canReply =
    !!onReply &&
    coarse &&
    !replyLink &&
    !guest &&
    !comment.sendState &&
    (replyAction || row ? quiet : !comment.deleted);
  const canCopy = !!onCopyLink && !comment.deleted && !comment.sendState;
  const canCopyText =
    !!onCopyText &&
    !comment.deleted &&
    !comment.sendState &&
    !!comment.body.trim();
  /** An Activity row's actions float in one bar at its right, before Reply: React, Resolve and ⋯. */
  const bar = row && !quiet;
  /** Each action's own show-on-hover; a bar shows and hides as one. */
  const hoverAction = bar ? undefined : HOVER_ACTION;
  /** Text that only a selection can copy; a photo alone or a deleted comment has none. */
  const selectable =
    !canCopyText &&
    !comment.deleted &&
    !!(comment.body.trim() || comment.content || hasLead(comment.lead));
  // Copy text is a copy, not a save: the body as this reader may see it (Text Edit › Restricted mentions).
  const chipResolver = useInlineChipResolver();
  const canDeleteThis = !!onDelete && !!comment.canDelete && !comment.deleted;
  const hasShare = canReply || canCopy || canCopyText;
  const resolveInMenu = quiet && canResolve;
  const hasMenu =
    (hasShare ||
      canEditThis ||
      canDeleteThis ||
      resolveInMenu ||
      !!menuItems ||
      (quiet && canReact)) &&
    !editing &&
    !sending;

  const menu = hasMenu ? (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            data-slot="comment-actions"
            aria-label={`Actions for comment by ${author.name}`}
            className={cn("text-muted-foreground", hoverAction)}
          />
        }
      >
        <Ellipsis aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        data-slot="comment-actions-content"
        className="w-auto min-w-0 whitespace-nowrap"
        // Base UI gives focus back whenever it stands nowhere, as it does for a moment while a box's
        // editor comes in: an item that moves focus on says so. Any other focus outside the menu is
        // left alone, as Base UI's own rule does (a function here overrides it).
        finalFocus={() => {
          const leaving = leavingMenu.current;
          leavingMenu.current = false;
          const at = document.activeElement;
          return (
            !leaving &&
            (!at ||
              at === document.body ||
              !!at.closest('[data-slot="comment-actions-content"]'))
          );
        }}
      >
        {canReply ? (
          <DropdownMenuItem
            onClick={() => {
              leavingMenu.current = quiet;
              onReply?.();
            }}
          >
            <Reply aria-hidden />
            Reply
          </DropdownMenuItem>
        ) : null}
        {quiet && canReact ? (
          <DropdownMenuItem
            onClick={() => {
              leavingMenu.current = true;
              setPicking(true);
            }}
          >
            <SmilePlus aria-hidden />
            Add reaction
          </DropdownMenuItem>
        ) : null}
        {resolveInMenu ? (
          <DropdownMenuItem onClick={resolve}>
            <Check aria-hidden />
            Resolve
          </DropdownMenuItem>
        ) : null}
        {canCopy ? (
          <DropdownMenuItem onClick={() => onCopyLink?.(comment.id)}>
            <Link aria-hidden />
            Copy link
          </DropdownMenuItem>
        ) : null}
        {canCopyText ? (
          <DropdownMenuItem
            onClick={() =>
              onCopyText?.(
                comment.id,
                markdownAsShown(comment.body, chipResolver),
              )
            }
          >
            <Copy aria-hidden />
            Copy text
          </DropdownMenuItem>
        ) : null}
        {(canEditThis || canDeleteThis) && hasShare ? (
          <DropdownMenuSeparator />
        ) : null}
        {canEditThis ? (
          <DropdownMenuItem
            onClick={() => {
              leavingMenu.current = true;
              setEditing(true);
            }}
          >
            <Pencil aria-hidden />
            Edit
          </DropdownMenuItem>
        ) : null}
        {canDeleteThis ? (
          <DropdownMenuItem variant="destructive" onClick={() => void remove()}>
            <Trash2 aria-hidden />
            Delete
          </DropdownMenuItem>
        ) : null}
        {menuItems ? (
          <>
            {hasShare || canEditThis || canDeleteThis || resolveInMenu ? (
              <DropdownMenuSeparator />
            ) : null}
            {menuItems}
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  ) : null;
  const addReaction = canReact ? (
    <ReactionAdd
      onSelect={(emoji) => {
        if (reactions.some((r) => r.emoji === emoji && r.reacted)) return;
        void Promise.resolve(toggleReaction?.(emoji)).catch(() => {});
      }}
      size="icon-sm"
      open={quiet ? picking : undefined}
      onOpenChange={quiet ? setPicking : undefined}
      className={cn(
        "text-muted-foreground",
        quiet ? "absolute end-7" : hoverAction,
      )}
    />
  ) : null;
  // Everything else a mouse may do to an Activity row, in one bar floating on its top, just before
  // its Reply (at its right edge when it has none).
  const rowActions =
    bar && !editing && (menu || canReact || canReplyAction || canResolve) ? (
      <div
        data-slot="comment-row-actions"
        className={cn(
          "pointer-events-none absolute -top-3.5 z-10",
          replyLink ? "end-20" : "-end-1",
          "flex items-center gap-0.5 rounded-capsule capsule-scope border border-border bg-popover p-0.5 text-popover-foreground opacity-0 shadow-sm transition-opacity duration-instant",
          "group-hover/comment:pointer-events-auto group-hover/comment:opacity-100 group-focus-within/comment:pointer-events-auto group-focus-within/comment:opacity-100 has-data-popup-open:pointer-events-auto has-data-popup-open:opacity-100",
        )}
      >
        {addReaction}
        {canResolve ? (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  data-slot="comment-resolve"
                  aria-label="Resolve"
                  className="text-muted-foreground"
                  onClick={resolve}
                />
              }
            >
              <CircleCheck aria-hidden />
            </TooltipTrigger>
            <TooltipContent>Resolve</TooltipContent>
          </Tooltip>
        ) : null}
        {canReplyAction ? (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon-sm"
                  data-slot="comment-reply"
                  aria-label="Reply"
                  className="text-muted-foreground"
                  onClick={onReply}
                />
              }
            >
              <Reply aria-hidden />
            </TooltipTrigger>
            <TooltipContent>Reply</TooltipContent>
          </Tooltip>
        ) : null}
        {menu}
      </div>
    ) : null;

  return (
    <li
      id={`comment-${comment.id}`}
      data-slot="comment-item"
      data-variant={variant}
      data-deleted={comment.deleted ? "" : undefined}
      data-agent={agent ? "" : undefined}
      data-tone={question ? "question" : undefined}
      data-guest={guest ? "" : undefined}
      data-continued={continued ? "" : undefined}
      data-send-state={comment.sendState}
      data-surface={asRow ? undefined : ""}
      className={cn(
        // On its own (a `CommentList`), a comment is a resting card: one tone off the page and its
        // surface edge (BRD-14). Inside a thread or a
        // replies list it is a row of that card, split from the row above by a hairline
        // (`comment-replies` / `CommentThread`). Only a `#comment-<id>` highlight tints a row.
        "flex min-w-0 scroll-mt-24 flex-col overflow-hidden rounded-card bg-surface",
        "in-data-[slot=comment-replies]:overflow-visible in-data-[slot=comment-replies]:rounded-none in-data-[slot=comment-replies]:border-0 in-data-[slot=comment-replies]:bg-transparent",
        className,
      )}
    >
      <div
        data-slot="comment-card"
        data-highlighted={highlighted ? "" : undefined}
        // 16px in from the card's sides, 12px above and below. An agent's comment is marked by its
        // face and "for Manoj" alone: no bar or stripe (R14), and a question's ✋ and words are its
        // one mark (C28).
        className={cn(
          "group/comment flex min-w-0 flex-col rounded-item transition-colors data-[highlighted]:bg-state-hover",
          // A plain thread sits flush with the text around it; its highlight reaches 8px past. An
          // Activity row's reaches 12px past and 8px above and below without moving it, and a mouse
          // over it (or the keyboard in it) tints it the same.
          row
            ? cn(
                "relative -mx-3 -my-2 px-3 py-2",
                !quiet &&
                  !editing &&
                  "pointer-fine:hover:bg-state-hover has-[:focus-visible]:bg-state-hover",
              )
            : plain
              ? "-mx-2 px-2 py-1"
              : "m-1.25 px-3 py-2",
          // `ItemTrailing`'s row: what its long press and its focus styles read.
          quiet && "group/item",
        )}
        {...(quiet
          ? {
              onPointerEnter: (event: React.PointerEvent) =>
                setMouseOver(event.pointerType === "mouse"),
              onPointerLeave: () => setMouseOver(false),
              onPointerDownCapture: leaveNativePress,
            }
          : undefined)}
      >
        {rowActions}
        {/* An Activity row's next message from the same person: its author for screen readers
            only, with no name card, clock or marker to tab to. */}
        {continued && !editing ? (
          <span data-slot="comment-continued-author" className="sr-only">
            {author.name}
          </span>
        ) : null}
        <div
          data-slot="comment-header"
          // Pinned to the first line: when the badge and time wrap under the name, the avatar and
          // the actions stay level with the name (C1), not centred on the two-line block. The avatar
          // (20px, an agent's face 24px) is centred in a box the height of the name's 24px line.
          className={cn(
            "flex min-w-0 items-start",
            replyRow ? "min-h-5" : "min-h-6",
            panel ? "gap-3" : "gap-2",
            continued && !editing && "hidden",
            // One height with and without the ⋯, so every comment of a panel stands 56px apart.
            panel && "min-h-7",
          )}
        >
          <span
            data-slot="comment-avatar"
            className={cn(
              "flex shrink-0 items-center",
              replyRow ? "h-5" : "h-6",
            )}
          >
            {deletedRow ? (
              // The comment is gone, its author with it: a quiet bin in the face's place.
              <span
                aria-hidden
                className={cn(
                  "flex items-center justify-center rounded-full border border-border text-muted-foreground",
                  replyRow ? "size-5" : "size-6",
                )}
              >
                <Trash2 className="size-3" />
              </span>
            ) : row && agent ? (
              <span data-slot="comment-agent-face" className={AGENT_TILE}>
                <PersonAvatar person={author} size="2xs" />
              </span>
            ) : (
              <PersonAvatar
                person={author}
                className={
                  panel
                    ? PANEL_AVATAR
                    : replyRow
                      ? AVATAR
                      : row || (plain && variant === "root")
                        ? PLAIN_AVATAR
                        : AVATAR
                }
              />
            )}
          </span>
          {/* A card's line wraps, so the name keeps its own width and the badge and time drop to their own line
              when they don't fit beside it. An Activity row's name line never wraps: the name ends in an ellipsis
              first. */}
          <span
            className={cn(
              "flex min-w-0 flex-1 items-center gap-x-2",
              row
                ? cn(
                    "@container flex-nowrap *:shrink-0 *:first:shrink",
                    replyRow ? "min-h-5" : "min-h-6",
                  )
                : "flex-wrap",
            )}
          >
            {deletedRow ? (
              <span
                data-slot="comment-deleted"
                // Its slant leans past the box: 2px more so the last letter isn't cut.
                className={cn(
                  "min-w-0 truncate pe-0.5 text-muted-foreground italic",
                  replyRow ? "text-small" : "text-sm",
                )}
              >
                Comment deleted
              </span>
            ) : (
              <PersonName
                person={author}
                className={cn(
                  "-my-0.5 flex max-w-full min-w-0 items-center gap-2 py-1 text-sm [&>[data-slot=agent-name-for]]:-ms-2 [&>[data-slot=agent-name-for]]:whitespace-nowrap font-medium text-foreground [&>[data-slot^=name-card]]:min-w-0 [&>[data-slot^=name-card]]:truncate",
                  // An agent's ", for Vikram" gives way before its name does: in a name line under
                  // 288px it is left to screen readers, and above that it is cut first.
                  row &&
                    "py-0 @max-[18rem]:[&>[data-slot=agent-name-for]]:sr-only [&>[data-slot=agent-name-for]]:min-w-0 [&>[data-slot=agent-name-for]]:shrink-[999] [&>[data-slot=agent-name-for]]:truncate",
                  // Under a finger, the phone's sizes: the name 15px, a reply's 14px.
                  row &&
                    (replyRow
                      ? "text-small pointer-coarse:text-sm"
                      : "pointer-coarse:text-chat"),
                )}
              />
            )}
            {/* An Activity row says an agent wrote it beside the name, in the agents' own tint. */}
            {row && agent && !deletedRow ? (
              <span
                data-slot="comment-agent-label"
                className="shrink-0 rounded-chip bg-tag-purple-subtle px-1.5 text-small text-tag-purple-text"
              >
                Agent
              </span>
            ) : null}
            {/* An agent's comment: its face and "for Manoj" say so; no label (U11). */}
            {question ? (
              <span
                data-slot="comment-question"
                className="flex shrink-0 items-center gap-1 text-xs font-medium whitespace-nowrap text-foreground"
              >
                <StatusGlyph status="needs-you" size={14} label={null} />
                Needs your reply
              </span>
            ) : null}
            {guest ? (
              <Badge variant="outline" data-slot="comment-guest">
                Guest
              </Badge>
            ) : (
              <PersonBadge badge={author.badge} />
            )}
            <span
              className={cn(
                "flex shrink-0 items-center gap-1 text-xs text-muted-foreground",
                row && "pointer-coarse:text-small",
                // A reply's name line is 20px: its clock's 24px target overhangs it.
                replyRow && "-my-0.5",
              )}
            >
              {notSent ? (
                <span data-slot="comment-not-sent">Not sent</span>
              ) : time === "clock" ? (
                <DateTime
                  date={comment.createdAt}
                  variant="time"
                  options={now !== undefined ? { now } : undefined}
                />
              ) : (
                <RelativeTime
                  date={comment.createdAt}
                  {...TIME_MODES[time]}
                  now={now}
                />
              )}
              {comment.editedAt && !comment.deleted && !notSent ? (
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <span
                        tabIndex={0}
                        className="relative before:absolute before:inset-x-0 before:-inset-y-1"
                      />
                    }
                    data-slot="comment-edited"
                  >
                    {/* An Activity row says it after a dot, as a word of the time line. */}
                    {row ? "· Edited" : "(edited)"}
                  </TooltipTrigger>
                  <TooltipContent>
                    Edited{" "}
                    {formatTooltip(comment.editedAt, { timeZone, dateFormat })}
                  </TooltipContent>
                </Tooltip>
              ) : null}
            </span>
            {timeControl != null ? (
              <span
                data-slot="comment-time-control"
                className="flex shrink-0 items-center text-xs text-muted-foreground"
              >
                {timeControl}
              </span>
            ) : null}
            {meta != null ? (
              <span
                data-slot="comment-meta"
                className={cn(
                  "flex shrink-0 items-center text-xs text-muted-foreground",
                  plain && "ms-auto",
                )}
              >
                {meta}
              </span>
            ) : null}
          </span>
          {replyLink ? (
            // A quiet text button at the end of the name line, so Reply takes no row of its own.
            <Button
              variant="ghost"
              size="sm"
              data-slot="comment-reply"
              onClick={onReply}
              className="-my-0.5 -me-2 h-7 shrink-0 gap-1.5 px-2 text-small font-medium text-muted-foreground hover:text-foreground"
            >
              <Reply aria-hidden className="size-3.5" />
              Reply
            </Button>
          ) : null}
          {editing ? (
            <span
              data-slot="comment-edit-actions"
              className="-me-1 flex shrink-0 items-center gap-1"
            >
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      className={cn("text-muted-foreground", TOUCH_TARGET)}
                      aria-label="Cancel"
                      onClick={cancel}
                    />
                  }
                >
                  <X aria-hidden />
                </TooltipTrigger>
                <TooltipContent>Cancel</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      size="icon-xs"
                      className={TOUCH_TARGET}
                      aria-label="Save"
                      loading={saving}
                      disabled={
                        !postable(draft).trim() ||
                        unchanged ||
                        overLimit !== null
                      }
                      onClick={() => void save(draft)}
                    />
                  }
                >
                  <Check aria-hidden />
                </TooltipTrigger>
                <TooltipContent>Save · {submitShortcut()}</TooltipContent>
              </Tooltip>
            </span>
          ) : quiet && menu ? (
            // The ⋯ comes first: a long press on the comment presses the first button here.
            <ItemTrailing
              swap
              className={cn(
                "relative -me-1",
                // An Activity row keeps its name line for Reply: the ⋯ (pressed by a long press)
                // floats where the row's bar would.
                row &&
                  cn(
                    "absolute -top-3.5 z-10 me-0",
                    replyLink ? "end-20" : "-end-1",
                  ),
                mouseOver &&
                  "[&>[data-slot=item-trailing-action]]:pointer-events-auto [&>[data-slot=item-trailing-action]]:opacity-100",
              )}
              action={
                <>
                  {menu}
                  {addReaction}
                </>
              }
            />
          ) : !bar && (menu || canReact || canReplyAction || canResolve) ? (
            <span className="-me-1 flex shrink-0 items-center gap-0.5">
              {canResolve ? (
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        data-slot="comment-resolve"
                        aria-label="Resolve"
                        className={cn("text-muted-foreground", HOVER_ACTION)}
                        onClick={resolve}
                      />
                    }
                  >
                    <Check aria-hidden />
                  </TooltipTrigger>
                  <TooltipContent>Resolve</TooltipContent>
                </Tooltip>
              ) : null}
              {canReplyAction ? (
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        data-slot="comment-reply"
                        aria-label="Reply"
                        className={cn("text-muted-foreground", HOVER_ACTION)}
                        onClick={onReply}
                      />
                    }
                  >
                    <Reply aria-hidden />
                  </TooltipTrigger>
                  <TooltipContent>Reply</TooltipContent>
                </Tooltip>
              ) : null}
              {addReaction}
              {menu}
            </span>
          ) : null}
        </div>
        {/* 4px under the header; a reply's body lines up with the name (20px avatar + 8px), and
            every body of a plain thread does (24px + 12px, a reply's 20px + 12px; a panel's 26px + 12px). */}
        {/* An Activity row's words, files, reactions and replies start at the avatar's left edge,
            6px under the name line (a reply's 4px; a next message from the same person: at once);
            files 12px under the words, the reactions and the replies line 10px under those. */}
        <div
          data-slot="comment-body"
          className={cn(
            "flex min-w-0 flex-col gap-1.5",
            row
              ? cn(
                  // Files 12 under the words; an agent's line of work 4.
                  "gap-2.5 *:data-[slot=comment-attachments]:not-first:not-has-[[data-slot=activity-work-summary]:first-child]:mt-0.5 *:data-[slot=comment-attachments]:not-first:has-[[data-slot=activity-work-summary]:first-child]:-mt-1.5",
                  !(continued && !editing) &&
                    (deletedRow
                      ? repliesLine && "mt-2.5"
                      : replyRow
                        ? "mt-1"
                        : "mt-1.5"),
                )
              : plain
                ? panel
                  ? "ps-9.5"
                  : cn("mt-0.5", variant === "root" ? "ps-9" : "ps-8")
                : "mt-1 in-data-[variant=reply]:ps-7 in-data-[slot=comment-replies]:ps-7",
            // On its way: its words stay muted until the server has them.
            comment.sendState && "text-muted-foreground",
            quiet &&
              cn(
                "[&_a]:[-webkit-touch-callout:default]",
                (selectable || mouseOver) &&
                  "select-text [-webkit-touch-callout:default]",
              ),
          )}
        >
          {deletedRow ? null : comment.deleted ? (
            <p className="text-sm text-muted-foreground italic">
              This comment was deleted.
            </p>
          ) : editing ? (
            <>
              <CommentBox
                layout="edit"
                handleRef={editBox}
                autoFocus
                label="Edit comment"
                defaultValue={editStart}
                onValueChange={(value) => {
                  setDraft(value);
                  onEditValueChange?.(comment.id, value);
                }}
                onSubmit={(value) => void save(value)}
                // Escape keeps changed words in the box; with nothing changed (and nothing typed
                // still waiting for the editor) it ends the edit.
                onEscape={() => {
                  if (editBox.current?.pendingInput()) return;
                  if (draft.trim() === comment.body.trim()) cancel();
                }}
                sending={saving}
                invalid={shownError !== null}
                describedBy={
                  [
                    shownError !== null ? errorId : null,
                    editNote ? editHintId : null,
                  ]
                    .filter(Boolean)
                    .join(" ") || undefined
                }
                maxLength={maxLength}
                value={draft}
                mentions={mentions}
                mentionHref={mentionHref}
                mentionImage={mentionImage}
              />
              {editNote ? (
                <p
                  id={editHintId}
                  data-slot="comment-edit-hint"
                  className="text-xs text-muted-foreground"
                >
                  {editNote}
                </p>
              ) : null}
            </>
          ) : (
            <CommentLead lead={comment.lead}>
              {comment.content != null ? (
                <div
                  data-slot="comment-content"
                  className={cn(
                    "min-w-0 wrap-anywhere",
                    row
                      ? "text-sm/5.5 pointer-coarse:text-chat/5.5"
                      : "text-sm",
                  )}
                >
                  {comment.content}
                </div>
              ) : guest && comment.body.trim() ? (
                // A visitor's words are untrusted: the plain text they typed, never Markdown.
                <p
                  data-slot="comment-guest-body"
                  className={cn(
                    "wrap-break-word whitespace-pre-wrap",
                    row
                      ? "text-sm/5.5 pointer-coarse:text-chat/5.5"
                      : "text-sm",
                  )}
                >
                  {comment.body}
                </p>
              ) : comment.body.trim() ? (
                // A posted comment's images open in the `FileViewer`. An Activity row (or `fold`) folds
                // long words at three lines, with Show more.
                <LongWords fold={folds} words={comment.body}>
                  <ImageViewerScope>
                    <MarkdownView
                      // On its way, or not sent: its words stay muted until the server has them.
                      className={cn(
                        row
                          ? "text-sm/5.5 pointer-coarse:text-chat/5.5"
                          : "text-sm",
                        comment.sendState && "text-muted-foreground",
                      )}
                      mentionHref={mentionHref}
                      mentionImage={mentionImage}
                      // An Activity row's name line shows the faces: its words name people as "@Name".
                      people={row ? "mention" : "chip"}
                      fileContentType={fileContentType}
                      // A pasted address shows as its site's chip, as in chat and every other surface.
                      linkChips
                      // An agent's words may not match where its links go, and its Markdown must not
                      // fetch anything for the reader on its own.
                      {...(agentWritten
                        ? {
                            ...agentMarkdown,
                            untrusted: true,
                            showLinkDomains: true,
                          }
                        : null)}
                    >
                      {comment.body}
                    </MarkdownView>
                  </ImageViewerScope>
                </LongWords>
              ) : null}
            </CommentLead>
          )}
          {showChoices ? (
            <div
              role="group"
              aria-label="Suggested answers"
              data-slot="comment-choices"
              className="flex flex-wrap gap-1.5 pt-0.5"
            >
              {comment.choices!.map((choice) => (
                <Button
                  key={choice.id}
                  variant="outline"
                  size="sm"
                  loading={choosing === choice.id}
                  disabled={choosing !== null && choosing !== choice.id}
                  onClick={() => void choose(choice)}
                >
                  {choice.label}
                </Button>
              ))}
            </div>
          ) : null}
          {!comment.deleted && !editing && attachments ? (
            // An attachment that draws nothing takes no gap.
            <div
              data-slot="comment-attachments"
              className="min-w-0 empty:hidden"
            >
              {attachments}
            </div>
          ) : null}
          {row &&
          (repliesLine ||
            (!editing && !comment.deleted && reactions.length > 0)) ? (
            // An Activity row's foot: the pills, then the replies line, 6px apart on one line.
            <div
              data-slot="comment-foot"
              // The replies line's padding hangs out on the avatar edge, on its own line or 14 after the pills.
              className="flex min-h-5 min-w-0 flex-wrap items-center gap-1.5 *:data-[slot=reactions]:not-last:me-2"
            >
              {!editing && !comment.deleted && reactions.length > 0 ? (
                // No add disc after the pills: React is in the row's bar (the ⋯ on touch).
                <Reactions
                  reactions={reactions}
                  onToggle={toggleReaction}
                  showAdd={false}
                />
              ) : null}
              {repliesLine}
            </div>
          ) : !row && !comment.deleted && !editing && reactions.length > 0 ? (
            // The pills, and an add-reaction button after them.
            <Reactions
              reactions={reactions}
              onToggle={toggleReaction}
              showAdd={canReact}
            />
          ) : null}
          {shownError !== null ? (
            <p id={errorId} role="alert" className="text-xs text-destructive">
              {shownError}
            </p>
          ) : null}
          {notSent ? (
            <p
              role="alert"
              data-slot="comment-send-failed"
              className={cn(
                "flex min-h-6 flex-wrap items-center text-small text-destructive-text",
                row ? "-mt-0.5 gap-x-3" : "gap-x-2",
              )}
            >
              <span className="flex items-center gap-1.5">
                <CircleAlert aria-hidden className="size-3.5 shrink-0" />
                Couldn&apos;t send the comment
              </span>
              {onRetrySend ? (
                <Button
                  variant="inline"
                  size="xs"
                  className={cn(
                    "-mx-1 px-1 text-small font-medium",
                    row
                      ? "text-destructive-text hover:text-destructive-text"
                      : "text-link hover:text-link-hover",
                  )}
                  onClick={() => onRetrySend(comment.id)}
                >
                  Try again
                </Button>
              ) : null}
              {onDiscardSend ? (
                <Button
                  variant="inline"
                  size="xs"
                  className="-mx-1 px-1 text-small font-medium text-muted-foreground hover:text-foreground"
                  onClick={() => onDiscardSend(comment.id)}
                >
                  Delete
                </Button>
              ) : null}
            </p>
          ) : null}
        </div>
      </div>
      {replies ? (
        <ul
          data-slot="comment-replies"
          className="flex flex-col divide-y divide-border/50 border-t border-border/50"
          aria-label="Replies"
        >
          <CommentRowContext.Provider value="card">
            {replies}
          </CommentRowContext.Provider>
        </ul>
      ) : null}
    </li>
  );
}

/** A `lead` that draws something: not unset, `false` (`cond && <Line />`) or "". `0` draws. */
const hasLead = (lead: React.ReactNode) =>
  lead != null && lead !== false && lead !== true && lead !== "";

/**
 * A comment's `lead` over its words, 2px apart, in one block of the body (whose own gap is wider):
 * the words alone when there is none.
 */
function CommentLead({
  lead,
  children,
}: {
  lead: React.ReactNode;
  children: React.ReactNode;
}) {
  if (!hasLead(lead)) return children;
  return (
    <div
      data-slot="comment-lead-group"
      className="flex min-w-0 flex-col gap-0.5"
    >
      <div data-slot="comment-lead" className="min-w-0">
        {lead}
      </div>
      {children}
    </div>
  );
}

/**
 * A comment's words, folded at three lines when they run longer, with Show more (Show less once
 * open) 4px under them: an Activity row's, or any with `fold`. Short words show whole.
 */
function LongWords({
  fold,
  words,
  children,
}: {
  fold: boolean;
  /** The words shown: new words are measured again. */
  words: string;
  children: React.ReactNode;
}) {
  const box = React.useRef<HTMLDivElement>(null);
  const [open, setOpen] = React.useState(false);
  const [long, setLong] = React.useState(false);
  React.useLayoutEffect(() => {
    const node = box.current;
    if (!fold || open || !node) return;
    const measure = () => setLong(node.scrollHeight > node.clientHeight + 1);
    measure();
    // Shown, resized or set in its font: measured again once that has laid out.
    let frame = 0;
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    void document.fonts?.ready.then(later);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(later);
    observer.observe(node);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [fold, open, words]);
  if (!fold) return children;
  return (
    <div
      data-slot="comment-words"
      className="flex min-w-0 flex-col items-start gap-1"
    >
      <div
        ref={box}
        data-folded={!open && long ? "" : undefined}
        className={cn("w-full min-w-0", !open && "line-clamp-3")}
      >
        {children}
      </div>
      {open || long ? (
        <Button
          variant="inline"
          size="xs"
          aria-expanded={open}
          data-slot="comment-show-more"
          onClick={() => setOpen((was) => !was)}
          className="-mx-1 px-1 text-small font-medium text-link hover:text-link-hover aria-expanded:text-link aria-expanded:hover:text-link-hover"
        >
          {open ? "Show less" : "Show more"}
        </Button>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * CommentMedia — a comment's (or a draft's) images, shown as the images themselves
 * ----------------------------------------------------------------------------------------------*/

/** One image `CommentMedia` shows. */
export interface CommentMediaItem {
  /** A stable key. */
  key: string;
  /** The image to show (a thumbnail, or the picked file's local preview while it uploads). */
  src: string;
  /** The file's name: the image's alt text and its open button's name. */
  name: string;
  /**
   * The file for the `FileViewer`: a click opens it, paging through every file in the enclosing
   * `AttachmentPreview` (wrap a comment's or a task's files in one). @default undefined
   */
  file?: FileViewerItem;
  /** The intrinsic size, to reserve the box before the image decodes. @default undefined */
  width?: number | null;
  height?: number | null;
  /** Upload state: `uploading`/`processing` dim it under a spinner. @default "done" */
  state?: "uploading" | "processing" | "error" | "done";
  /** Show a × that takes it off a draft. @default undefined */
  onRemove?: () => void;
}

/**
 * `CommentMedia` — a wrapping row of rounded image previews in the drawn boxes (CMT-6 v3): one
 * image fits 320 × 198 (280 × 174 on a phone), several fit 128px squares (108 on a phone). An image
 * with its stored `width` and `height` keeps its own aspect ratio inside that box; one without fills
 * the box, cropped, so the row's height is set before the image loads and never grows after. A
 * click opens the `FileViewer`. A comment's posted images and a draft's pasted or
 * picked ones look the same (the draft's dim under a spinner while they upload, with a × to take
 * them off). Other files stay `Attachment` cards beside it. With `max`, a logged visit's photos:
 * that many square tiles, the last saying "+N" for the rest, which the viewer still pages through.
 *
 * @example
 * <AttachmentPreview>
 *   <CommentMedia items={images} />
 *   <AttachmentGroup>{otherCards}</AttachmentGroup>
 * </AttachmentPreview>
 */
export function CommentMedia({
  items,
  max,
  className,
}: {
  items: readonly CommentMediaItem[];
  /**
   * Show at most this many, as square tiles of one width each, at most 128px (108 on a phone); in
   * a narrow column they shrink together to fit one line (CMT-5). The last says "+N" for those left, which stay
   * in the viewer's pages, and its open button names them. @default undefined
   */
  max?: number;
  /** Classes for the row. @default undefined */
  className?: string;
}) {
  if (items.length === 0) return null;
  const tiles = max !== undefined && max > 0;
  const shownCount = tiles ? Math.min(max, items.length) : items.length;
  const rest = items.length - shownCount;
  const single = !tiles && items.length === 1;
  return (
    <div
      role="list"
      data-slot="comment-media"
      data-layout={tiles ? "tiles" : undefined}
      className={cn(
        tiles
          ? "grid min-w-0 gap-1.5 [--comment-media-tile:--spacing(32)] max-sm:[--comment-media-tile:--spacing(27)]"
          : "flex min-w-0 flex-wrap gap-1.5",
        className,
      )}
      // One line of equal tiles, each at most 128px (108 on a phone): three fit a 390px column.
      style={
        tiles
          ? {
              gridTemplateColumns: `repeat(${shownCount}, minmax(0, var(--comment-media-tile)))`,
            }
          : undefined
      }
    >
      {items.map((item, index) => {
        const busy = item.state === "uploading" || item.state === "processing";
        const hiddenTile = index >= shownCount;
        const more = tiles && rest > 0 && index === shownCount - 1;
        // Stored size: its own aspect ratio inside the drawn box. None: the box itself, cropped.
        const sized = Boolean(item.width && item.height);
        return (
          <Attachment
            key={item.key}
            role="listitem"
            file={item.file}
            label={
              more && item.file
                ? `Open ${item.name}, and ${rest} more ${rest === 1 ? "photo" : "photos"}`
                : undefined
            }
            state={item.state ?? "done"}
            data-slot="comment-media-item"
            className={cn(
              "max-w-full overflow-hidden rounded-block border-border bg-transparent p-0 has-[>a,>button]:hover:not-focus-visible:bg-none",
              tiles && "aspect-square w-full min-w-0",
              // A photo's box is its own size, never an attachment card's least width; a very tall or
              // very wide photo still leaves room for its ×.
              !tiles && (sized ? "min-h-10 min-w-10" : "min-w-0"),
              !tiles &&
                !sized &&
                (single
                  ? "h-49.5 w-80 max-sm:h-43.5 max-sm:w-70"
                  : "size-32 max-sm:size-27"),
              hiddenTile && "hidden",
              // With an open button, the button's own name says "+N"; without one, the words do.
              more &&
                "has-data-[slot=attachment-trigger]:[&_[data-slot=comment-media-more-words]]:hidden",
            )}
          >
            <img
              src={item.src}
              alt={item.name}
              width={item.width ?? undefined}
              height={item.height ?? undefined}
              loading="lazy"
              decoding="async"
              className={cn(
                tiles || !sized
                  ? "block size-full object-cover"
                  : cn(
                      "block w-auto max-w-full object-contain",
                      single
                        ? "[--comment-media-h:--spacing(49.5)] [--comment-media-w:--spacing(80)] max-sm:[--comment-media-h:--spacing(43.5)] max-sm:[--comment-media-w:--spacing(70)]"
                        : "[--comment-media-h:--spacing(32)] [--comment-media-w:--spacing(32)] max-sm:[--comment-media-h:--spacing(27)] max-sm:[--comment-media-w:--spacing(27)]",
                    ),
                busy && "opacity-60",
              )}
              // Its stored shape, its height set before it loads: as large as the box allows, no
              // taller and no wider (the box's hairline, 1px a side, inside it).
              style={
                !tiles && sized
                  ? {
                      aspectRatio: `${item.width} / ${item.height}`,
                      height: `min(calc(var(--comment-media-h) - 2px), calc((var(--comment-media-w) - 2px) * ${item.height} / ${item.width}))`,
                    }
                  : undefined
              }
            />
            {more ? (
              <span
                data-slot="comment-media-more"
                className="pointer-events-none absolute inset-0 grid place-items-center bg-black/40 text-base font-medium text-white"
              >
                <span aria-hidden>+{rest}</span>
                <span data-slot="comment-media-more-words" className="sr-only">
                  , and {rest} more {rest === 1 ? "photo" : "photos"}
                </span>
              </span>
            ) : null}
            {busy ? (
              <span className="pointer-events-none absolute inset-0 grid place-items-center">
                <Spinner className="size-5" />
              </span>
            ) : null}
            {item.onRemove ? (
              <Button
                type="button"
                variant="secondary"
                size="icon-xs"
                aria-label={`Remove ${item.name}`}
                onClick={item.onRemove}
                className="absolute end-1 top-1 z-10 rounded-capsule shadow-sm"
              >
                <X aria-hidden />
              </Button>
            ) : null}
          </Attachment>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * CommentBox — the editor box the reply row and in-place edit share
 * ----------------------------------------------------------------------------------------------*/

/**
 * Focus the editable surface inside `root`, the caret after its text (an edited comment is added
 * to), retrying for a few frames while the editor mounts.
 */
function focusEditor(root: HTMLElement | null, tries = 10) {
  const surface = root?.querySelector<HTMLElement>("[contenteditable=true]");
  if (surface) {
    surface.focus();
    const selection = surface.ownerDocument.getSelection();
    selection?.selectAllChildren(surface);
    selection?.collapseToEnd();
  } else if (root && tries > 0)
    requestAnimationFrame(() => focusEditor(root, tries - 1));
}

/** The caret is in a field: whoever is typing keeps it. */
const typingElsewhere = () =>
  !!document.activeElement?.matches(
    "input, textarea, select, [contenteditable=true]",
  );

/** The dragged items carry files (not text or a link). */
const carriesFiles = (event: React.DragEvent) =>
  Array.from(event.dataTransfer?.types ?? []).includes("Files");

interface CommentBoxProps {
  /**
   * `inline` — a thread's reply row: no border or fill, one line, attach and Send at the line's
   * end. `edit` — in-place editing: an `Input`-like box with no controls (the comment's header
   * holds ✕ and ✓).
   */
  layout: "inline" | "edit";
  defaultValue?: string;
  placeholder?: string;
  label: string;
  onValueChange: (value: string) => void;
  onSubmit: (value: string) => void;
  onRevert?: () => void;
  /** Escape (which keeps an unsent box's text) also calls this — a reply being cancelled. */
  onEscape?: () => void;
  /** The host is busy (`aria-busy`); typing goes on. */
  busy?: boolean;
  /**
   * This box's text is being sent or saved: it holds still (read-only, no attaching) until that
   * settles, so nothing typed meanwhile is lost when it clears; the caret comes back if it fails.
   */
  sending?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  /** The id of the host's error line under the box, describing the editor. */
  describedBy?: string;
  /** The limit the host holds the text to: a `n/max` count shows under the box near it. */
  maxLength?: number;
  /** The box's text as the host tracks it, for the count. */
  value?: string;
  autoFocus?: boolean;
  /** The host's extra controls, first in the end group before attach and Send. */
  extraActions?: React.ReactNode;
  /** Send (or nothing, for `edit`). */
  actions?: React.ReactNode;
  mentions?: TextEditProps["mentions"];
  mentionHref?: TextEditProps["mentionHref"];
  mentionImage?: TextEditProps["mentionImage"];
  onImageUpload?: TextEditProps["onImageUpload"];
  onFileUpload?: TextEditProps["onFileUpload"];
  onUploadError?: TextEditProps["onUploadError"];
  /** Files picked with the attach button, pasted or dropped go here instead of into the text. */
  onAttachFiles?: (files: File[]) => void;
  /** Inside the box under the text: the draft's attached files (`ComposerFileRow`). */
  files?: React.ReactNode;
  /** How many uploads into the text are still pending (`TextEdit`'s `onPendingUploadsChange`). */
  onPendingUploadsChange?: (count: number) => void;
  /** The editor's handle — the host checks `pendingUploads()` before it sends. */
  handleRef?: React.RefObject<TextEditHandle | null>;
}

/** The one hidden file field behind an attach button: a picker of our own, clicked in the gesture. */
function FilePicker({
  ref,
  imagesOnly,
  onPick,
}: {
  ref: React.Ref<HTMLInputElement>;
  imagesOnly: boolean;
  onPick: (files: File[]) => void;
}) {
  return (
    <input
      ref={ref}
      type="file"
      multiple
      hidden
      tabIndex={-1}
      aria-hidden
      accept={imagesOnly ? "image/*" : undefined}
      onChange={(event) => {
        const picked = Array.from(event.currentTarget.files ?? []);
        event.currentTarget.value = "";
        if (picked.length) onPick(picked);
      }}
    />
  );
}

function CommentBox({
  layout,
  defaultValue,
  placeholder,
  label,
  onValueChange,
  onSubmit,
  onRevert,
  onEscape,
  busy,
  sending = false,
  disabled,
  invalid,
  describedBy,
  maxLength,
  value = "",
  autoFocus,
  extraActions,
  actions,
  mentions,
  mentionHref,
  mentionImage,
  onImageUpload,
  onFileUpload,
  onUploadError,
  onAttachFiles,
  files,
  onPendingUploadsChange,
  handleRef,
}: CommentBoxProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const ownHandle = React.useRef<TextEditHandle>(null);
  const handle = handleRef ?? ownHandle;
  React.useEffect(() => {
    // Through the handle: it keeps the caret after the text while the editor loads. A press made
    // in the box before it was live already put the caret where the person wants it.
    if (autoFocus && !ref.current?.contains(document.activeElement))
      handle.current?.focus("end");
  }, [autoFocus, handle]);
  // Read-only while saving drops the caret: a failed save (the box stays) puts it back.
  const hadFocus = React.useRef(false);
  React.useLayoutEffect(() => {
    if (sending) {
      hadFocus.current = !!ref.current?.contains(document.activeElement);
    } else if (hadFocus.current) {
      hadFocus.current = false;
      focusEditor(ref.current);
    }
  }, [sending]);
  // The count is this editor's: once it is gone (a thread collapsed, a box cleared), its uploads
  // are cancelled and never hold the host's Send again, whenever their promises settle.
  const reportUploads = React.useRef(onPendingUploadsChange);
  reportUploads.current = onPendingUploadsChange;
  const mounted = React.useRef(false);
  React.useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      reportUploads.current?.(0);
    };
  }, []);
  const onUploads = React.useCallback((count: number) => {
    if (mounted.current) reportUploads.current?.(count);
  }, []);
  const canAttach =
    layout !== "edit" &&
    !!(onImageUpload || onFileUpload || onAttachFiles) &&
    !disabled;
  const canDrop = canAttach && !sending && !!onAttachFiles;
  const fileInput = React.useRef<HTMLInputElement>(null);
  // Enter/leave fire for every child the drag crosses: count them.
  const drags = React.useRef(0);
  const [dragging, setDragging] = React.useState(false);

  const controls =
    layout === "edit" ? null : (
      <div
        data-slot="comment-box-actions"
        className="flex shrink-0 items-center gap-1"
      >
        {extraActions}
        {canAttach ? (
          <>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    data-slot="comment-attach"
                    aria-label="Attach files"
                    disabled={sending}
                    className={cn(
                      "text-muted-foreground hover:text-foreground",
                      TOUCH_TARGET,
                    )}
                    // A picker of our own, clicked in the gesture (the lazy editor may not be in
                    // yet); picked files go to the host's tray, or the editor's upload flow.
                    onClick={() => fileInput.current?.click()}
                  />
                }
              >
                <Paperclip aria-hidden />
              </TooltipTrigger>
              <TooltipContent>Attach files</TooltipContent>
            </Tooltip>
            <FilePicker
              ref={fileInput}
              // The editor's rules: images only unless any file may upload.
              imagesOnly={!onFileUpload && !onAttachFiles}
              onPick={(picked) => {
                if (onAttachFiles) onAttachFiles(picked);
                else handle.current?.uploadFiles(picked);
              }}
            />
          </>
        ) : null}
        {actions}
      </div>
    );

  const shared = {
    handleRef: handle,
    format: "markdown" as const,
    slashCommands: TEXT_EDIT_COMPACT_SLASH_COMMANDS,
    slashHint: false,
    defaultValue,
    placeholder,
    "aria-label": label,
    onValueChange,
    onSubmit,
    onRevert,
    // Escape never throws away typed words, an edit's neither: only Cancel does.
    escapeBehavior: "blur" as const,
    saving: busy || sending,
    readOnly: sending,
    disabled,
    dragHandles: false,
    "aria-invalid": invalid ? true : undefined,
    "aria-describedby": describedBy,
    mentions,
    mentionHref,
    mentionImage,
    onImageUpload,
    onFileUpload,
    onUploadError,
    onPendingUploadsChange: onPendingUploadsChange ? onUploads : undefined,
  };

  return (
    <div
      ref={ref}
      data-slot="comment-box"
      data-layout={layout}
      data-dragging={dragging ? "" : undefined}
      aria-invalid={invalid || undefined}
      className="relative flex min-w-0 flex-1 flex-col"
      // With `onAttachFiles`, pasted or dropped files join the box's attached files (the same
      // tray as the paperclip) instead of going into the text.
      onPasteCapture={
        canDrop
          ? (event) => {
              const picked = Array.from(event.clipboardData?.files ?? []);
              if (!picked.length) return;
              event.preventDefault();
              event.stopPropagation();
              onAttachFiles?.(picked);
            }
          : undefined
      }
      onDragEnterCapture={
        canDrop
          ? (event) => {
              if (!carriesFiles(event)) return;
              drags.current += 1;
              setDragging(true);
            }
          : undefined
      }
      onDragOverCapture={
        canDrop
          ? (event) => {
              if (carriesFiles(event)) event.preventDefault();
            }
          : undefined
      }
      onDragLeaveCapture={
        canDrop
          ? (event) => {
              if (!carriesFiles(event)) return;
              drags.current = Math.max(0, drags.current - 1);
              if (drags.current === 0) setDragging(false);
            }
          : undefined
      }
      onDropCapture={
        canDrop
          ? (event) => {
              drags.current = 0;
              setDragging(false);
              const picked = Array.from(event.dataTransfer?.files ?? []);
              if (!picked.length) return;
              event.preventDefault();
              event.stopPropagation();
              onAttachFiles?.(picked);
            }
          : undefined
      }
      onKeyDown={
        onEscape
          ? (event) => {
              // A mention / slash menu's Escape stops propagation, so it only closes the menu.
              if (event.key === "Escape") onEscape();
            }
          : undefined
      }
    >
      <TextEdit
        {...shared}
        variant="composer"
        className={cn(
          // The reply row: no border or fill of its own — the thread card draws the surface.
          layout === "inline" &&
            "min-h-6 rounded-none border-0 bg-transparent p-0 ps-0 dark:bg-transparent",
          // In-place editing: the Input box on the page's own surface, over the card's fill.
          layout === "edit" && "bg-background dark:bg-input/30",
        )}
        footer={
          files ? <div data-slot="comment-box-files">{files}</div> : undefined
        }
        actions={controls}
      />
      {maxLength !== undefined ? (
        <FieldCounter
          data-slot="comment-box-counter"
          value={countedText(value)}
          maxLength={maxLength}
          className="self-end pt-1"
        />
      ) : null}
      {dragging ? (
        <div
          aria-hidden
          data-slot="comment-box-drop"
          className="pointer-events-none absolute inset-0 z-10 grid place-items-center rounded-card border-2 border-dashed border-primary bg-primary/5 text-sm font-medium text-primary-text"
        >
          Drop files to attach
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * CommentComposer
 * ----------------------------------------------------------------------------------------------*/

/** What `CommentComposer`'s `onSubmit` is told besides the words. */
export interface CommentComposerSubmitDetails {
  /** The post's title, with `title` (trimmed; may be empty). */
  title?: string;
}

/** Props for `CommentComposer`. */
export interface CommentComposerProps {
  /**
   * Post the Markdown, and with `title` the post's title. The box clears at once; a rejection puts
   * the words back and shows its message.
   */
  onSubmit: MaybeAsync<[body: string, details?: CommentComposerSubmitDetails]>;
  /** The starting text on mount: a restored draft. @default undefined */
  defaultValue?: string;
  /** Shown in the empty box. @default "Add a comment…" */
  placeholder?: string;
  /** The text box's name, for a screen reader: "Reply" in a thread's reply box. @default "Comment" */
  label?: string;
  /** The round send button's name, or the words on the button with `submitVariant="text"`. @default "Send comment" */
  submitLabel?: string;
  /**
   * How the draft is sent: `icon` — the round ↑; `text` — a button that says `submitLabel`, for a
   * post people are told about, where the words matter. @default "icon"
   */
  submitVariant?: "icon" | "text";
  /** Extra controls in the open row, after +. @default undefined */
  attachments?: React.ReactNode;
  /**
   * The host's own rows in the + menu (`DropdownMenuItem`s with an icon), after Attach files: what
   * goes into a comment besides its words, such as Add email. With them + opens a menu instead of
   * the file picker, and the box stays one line as drawn (`attachments` opens a row).
   * @default undefined
   */
  addMenu?: React.ReactNode;
  /**
   * The box's mic (a `ComposerMic`, the host's dictation), given the composer's handle so its words
   * go into the text. It stands at the box's right while the box is empty, and the round Send
   * takes its place once there are words or files (CMT-1 #11); while someone speaks it stays.
   * @default undefined
   */
  mic?: (composer: React.RefObject<ComposerHandle | null>) => React.ReactNode;
  /**
   * A post with a title: a project's or a space's Updates box (CMT-7 v3). At rest it is the comment
   * box with its own `placeholder`; writing, it grows in place to the title, the words and a row of
   * + with `attachments` (the health menu, Draft it for me) and Send. `value` and `onChange` make
   * the title the host's (Draft it for me fills it); otherwise it clears once the post is sent.
   * @default undefined
   */
  title?: {
    /** @default "Title" */
    placeholder?: string;
    /** The field's name. @default "Title" */
    label?: string;
    /** The title (controlled). @default undefined */
    value?: string;
    /** Every change of the title. @default undefined */
    onChange?: (title: string) => void;
  };
  /**
   * Reach into the box: `setValue` for words the host puts in (Draft it for me), `focus`.
   * @default undefined
   */
  handleRef?: React.RefObject<ComposerHandle | null>;
  /** Focus the box when it mounts. @default false */
  autoFocus?: boolean;
  /** The comment is on its way (controlled; otherwise it follows `onSubmit`'s promise). @default undefined */
  posting?: boolean;
  /** An error under the box (controlled; otherwise a rejected `onSubmit`'s message). @default undefined */
  error?: string | null;
  /**
   * The most characters a comment may hold, counted as it posts (`String.length`, as a server
   * counts it). A `n/max` count shows under the box from 80% of it; past it the box is invalid
   * with `maxLengthMessage` and Send is refused. Typing and pasting are never cut.
   * @default undefined
   */
  maxLength?: number;
  /**
   * What the box says while its text is over `maxLength`, given how many characters are over —
   * the host's words ("Comment can be up to 10,000 characters. Remove 400 to send.").
   * @default (excess) => `Remove ${excess} characters`
   */
  maxLengthMessage?: (excess: number) => string;
  /** Disable the composer. @default false */
  disabled?: boolean;
  /** Called on every change, e.g. to guard unsaved text. @default undefined */
  onValueChange?: (value: string) => void;
  /** `@` mentions (see `ComposerInput`'s `mentions`). @default undefined */
  mentions?: TextEditProps["mentions"];
  /** Where a mention chip links (see `TextEdit`'s `mentionHref`). @default undefined */
  mentionHref?: TextEditProps["mentionHref"];
  /** A person mention's avatar URL (see `TextEdit`'s `mentionImage`). @default undefined */
  mentionImage?: TextEditProps["mentionImage"];
  /** Upload a pasted or dropped image into the text (see `TextEdit`'s `onImageUpload`). @default undefined */
  onImageUpload?: TextEditProps["onImageUpload"];
  /** Upload any other file, inserted as a link (see `TextEdit`'s `onFileUpload`). @default undefined */
  onFileUpload?: TextEditProps["onFileUpload"];
  /** Called when an upload into the text rejects. @default undefined */
  onUploadError?: TextEditProps["onUploadError"];
  /**
   * Files picked with +, pasted or dropped go here instead of into the text: show them as `files`.
   * @default undefined
   */
  onAttachFiles?: (files: File[]) => void;
  /** The comment's files, drawn as `ComposerAttachments` draws them; they post with no text. @default undefined */
  files?: readonly ComposerAttachment[];
  /** ✕ on a file. @default undefined */
  onRemoveFile?: (id: string) => void;
  /** Try again on a file that didn't upload. @default undefined */
  onRetryFile?: (id: string) => void;
  /** `sm` beside a page's text: smaller controls and a tighter card. @default "default" */
  size?: "default" | "sm";
  /**
   * `quiet`: at rest a grey 40px pill without a line, for the foot of a floating list. + and Send come
   * once it is open; with `mentions` it has an @ button, and `attachments` stand beside that one.
   * @default "default"
   */
  variant?: "default" | "quiet";
  /**
   * A row at the top of the open card: what goes with the text (an update's health, `HealthPicker`).
   * @default undefined
   */
  lead?: React.ReactNode;
  /** Shows Cancel before Send: it clears the draft, then calls this. @default undefined */
  onCancel?: () => void;
  /**
   * A quiet line under the box — what the draft will do, say "@Asha can't see this page yet". Not
   * an error (that is `error`). @default undefined
   */
  hint?: React.ReactNode;
  /**
   * Guest mode: a visitor on a public link. The box takes plain text only (no mentions, slash
   * commands or uploads), says "Commenting as {name}" under it, and asks for a name — inline
   * (`onNameChange`) or through the host's own question (`onRequestName`) — before the first post.
   * @default undefined
   */
  guest?: CommentGuest;
  /** Classes for the composer. @default undefined */
  className?: string;
}

/** `CommentComposer`'s guest mode: who a visitor is, and how they give a name. */
export interface CommentGuest {
  /** The name the visitor gave; `null` until they give one. */
  name: string | null;
  /**
   * An inline "Your name" field at the top of the open box while `name` is empty, called with the trimmed name
   * when the visitor leaves the field or sends — never per keystroke, so a host that stores it in
   * `name` doesn't remove the field mid-word. Send stays off until it holds a name.
   * @default undefined
   */
  onNameChange?: (name: string) => void;
  /**
   * Ask for a name the host's own way (a dialog) when Send is pressed without one; resolve `false`
   * to keep the comment unsent. Used instead of the inline field. @default undefined
   */
  onRequestName?: () => boolean | Promise<boolean>;
  /** Where a member signs in to comment as themselves; shown under the box. @default undefined */
  signInHref?: string;
}

/** A guest's words as they typed them: the Markdown the editor writes, unescaped. */
function plainText(markdown: string): string {
  return markdown.replace(/\\([\\`*_{}\[\]()#+\-.!>|~<])/g, "$1");
}

/** A file still uploads: Send waits, as in the chat. One that failed doesn't hold it. */
const filesOnTheWay = (files: readonly ComposerAttachment[] | undefined) =>
  !!files?.some((file) => file.progress !== undefined && !file.error);

/**
 * `CommentComposer` — the `Composer` for a comment: the same box without a model, one line at rest.
 * + attaches files, Enter breaks the line, ⌘/Ctrl+Enter or ↑ sends.
 *
 * @example
 * <CommentComposer onSubmit={(body) => postComment(taskId, body)} />
 */
export function CommentComposer({
  onSubmit,
  defaultValue,
  placeholder = "Add a comment…",
  label = "Comment",
  submitLabel = "Send comment",
  submitVariant = "icon",
  attachments,
  addMenu,
  mic,
  title,
  handleRef,
  autoFocus = false,
  posting,
  error: errorProp,
  maxLength,
  maxLengthMessage,
  disabled = false,
  onValueChange,
  mentions,
  mentionHref,
  mentionImage,
  onImageUpload,
  onFileUpload,
  onUploadError,
  onAttachFiles,
  files,
  onRemoveFile,
  onRetryFile,
  size = "default",
  variant = "default",
  lead,
  onCancel,
  hint,
  guest,
  className,
}: CommentComposerProps) {
  const ownHandle = React.useRef<ComposerHandle>(null);
  const handle = handleRef ?? ownHandle;
  const [ownTitle, setOwnTitle] = React.useState("");
  const titleText = title?.value ?? ownTitle;
  const titleNow = React.useRef(titleText);
  titleNow.current = titleText;
  const setTitle = (next: string) => {
    if (title?.value === undefined) setOwnTitle(next);
    title?.onChange?.(next);
  };
  const fileInput = React.useRef<HTMLInputElement>(null);
  const [errorState, setErrorState] = React.useState<string | null>(null);
  const [body, setBody] = React.useState(defaultValue ?? "");
  // Guest mode: an inline name field until the visitor gives one.
  const askName = !!guest && !guest.name?.trim() && !!guest.onNameChange;
  const [guestName, setGuestName] = React.useState("");
  const nameMissing = askName && !guestName.trim();
  const commitName = () => {
    const next = guestName.trim();
    if (askName && next) guest?.onNameChange?.(next);
  };
  const canAttach =
    !guest && !!(onImageUpload || onFileUpload || onAttachFiles);

  const submit = async (raw: string) => {
    setErrorState(null);
    commitName();
    if (guest && !guest.name?.trim() && !askName && guest.onRequestName) {
      if (!(await guest.onRequestName())) return false;
    }
    try {
      const words = guest ? plainText(postable(raw)) : postable(raw);
      if (title) {
        const sent = titleText;
        await onSubmit(words, { title: sent.trim() });
        // A title changed while it posted is the next post's: it stays.
        if (titleNow.current === sent) setTitle("");
      } else await onSubmit(words);
    } catch (e) {
      setErrorState(errorMessage(e, "Couldn't post the comment."));
      return false;
    }
  };
  const cancel = (event: React.MouseEvent) => {
    setErrorState(null);
    handle.current?.setValue("", { focus: false });
    // Pressed, nothing in the box keeps the focus and it goes back to one line; from the keyboard
    // `ComposerCancel` keeps the caret in that line.
    if (event.detail > 0)
      (document.activeElement as HTMLElement | null)?.blur();
    onCancel?.();
  };
  const quiet = variant === "quiet";
  const guestLine = guest && (guest.name?.trim() || guest.signInHref);
  const micControl = guest || !mic ? null : mic(handle);
  // The mic and the round Send share the box's right: the mic while it is empty, Send once it
  // holds words or files. A labelled Send stays, the mic beside it.
  const micSwaps = micControl != null && submitVariant === "icon";
  const root = React.useRef<HTMLDivElement>(null);
  // The swap hides whichever of the two has the focus (the mic stopped over dictated words, Send
  // pressed): the caret goes back into the text, so a keyboard never loses its place.
  React.useEffect(() => {
    const box = root.current?.querySelector("[data-slot=composer-box]");
    if (!micSwaps || !box) return;
    const observer = new MutationObserver(() => {
      const active = box.ownerDocument.activeElement;
      if (
        !(active instanceof HTMLElement) ||
        !box.contains(active) ||
        !active.matches("[data-slot=composer-mic], [data-slot=composer-send]")
      )
        return;
      requestAnimationFrame(() => {
        const hidden =
          typeof active.checkVisibility === "function"
            ? !active.checkVisibility()
            : active.offsetParent === null;
        if (hidden) handle.current?.focus();
      });
    });
    observer.observe(box, {
      attributes: true,
      attributeFilter: ["data-filled", "data-voice"],
    });
    return () => observer.disconnect();
  }, [micSwaps]);

  return (
    <div
      ref={root}
      data-slot="comment-composer"
      className={cn(
        "min-w-0",
        // The grey pill: 6px less than the usual line at each side, its text on the pill's own curve.
        quiet && [
          "[&_[data-slot=composer-box]]:rounded-bubble [&_[data-slot=composer-box]]:bg-muted [&_[data-slot=composer-box][data-rest]]:border-transparent",
          "[&_[data-slot=composer-box][data-rest]>div]:min-h-9.5 [&_[data-slot=composer-box][data-rest]>div]:py-0 [&_[data-slot=composer-box][data-rest]>div]:ps-2.5 [&_[data-slot=composer-box][data-rest]>div]:pe-2.5",
          "[&_[data-slot=composer-box][data-rest]_:is([data-slot=composer-add],[data-slot=composer-send])]:hidden",
        ],
        micSwaps && [
          // Send stays while a comment is on its way, its spinner the sign.
          "[&_[data-slot=composer-box]:not([data-filled]):not([data-voice])_[data-slot=composer-send]:not([data-face=sending])]:hidden",
          "[&_[data-slot=composer-box][data-filled]:not([data-voice])_[data-slot=composer-mic]]:hidden",
          "[&_[data-slot=composer-box]:has([data-slot=composer-send][data-face=sending])_[data-slot=composer-mic]]:hidden",
        ],
        // The grown Updates box (CMT-7 v3): the words 4px under the title, the row 10px under them.
        title &&
          "[&_[data-slot=composer-box]:not([data-rest])_[data-slot=text-edit]]:pt-1 [&_[data-slot=composer-box]:not([data-rest])_[data-slot=composer-actions]]:pt-1",
        className,
      )}
    >
      <Composer
        size={size}
        // It stands in the page as part of what it answers: the comment box as drawn (CMT-1 #11,
        // CMT-7 v3), the edge alone. The quiet grey pill keeps its own shape, without the drop too.
        variant={quiet ? "default" : "comment"}
        flat={quiet}
        // One box everywhere (CMT-7 v3): a comment or a reply stays one line while you write; a
        // post with a title grows to hold it.
        // A box with Cancel or a labelled Send (an edit, a page's first comment) opens as it did.
        line={
          !title &&
          !quiet &&
          !askName &&
          lead == null &&
          !onCancel &&
          submitVariant === "icon" &&
          // The host's own controls need the open row to stand in; rows in the + menu
          // (`addMenu`) keep the line.
          attachments == null
        }
        // A title written and left keeps the post open, so it never hides under the resting line.
        holdOpen={!!title && !!titleText.trim()}
        state={posting ? "sending" : "idle"}
        onSubmit={submit}
        // A lone "@" is a mention started and left: nothing to post.
        submitDisabled={
          nameMissing ||
          filesOnTheWay(files) ||
          (!!body.trim() && !postable(body).trim() && !files?.length)
        }
        disabled={disabled}
        defaultValue={defaultValue}
        onValueChange={(next) => {
          setBody(next);
          onValueChange?.(next);
        }}
        autoFocus={autoFocus}
        handleRef={handle}
        attachments={files}
        onRemoveAttachment={onRemoveFile}
        onRetryAttachment={onRetryFile}
        onFiles={guest ? undefined : onAttachFiles}
        error={errorProp !== undefined ? errorProp : errorState}
        maxLength={maxLength}
        maxLengthMessage={maxLengthMessage}
        labels={{
          message: label,
          send: submitLabel,
          drop: "Drop files to attach",
        }}
        lead={
          askName || lead != null || title ? (
            <>
              {title ? (
                <Input
                  variant="ghost"
                  data-slot="comment-composer-title"
                  aria-label={title.label ?? "Title"}
                  placeholder={title.placeholder ?? "Title"}
                  value={titleText}
                  disabled={disabled || posting}
                  onChange={(event) => setTitle(event.currentTarget.value)}
                  onKeyDown={(event) => {
                    // Enter goes on to the words, as a title's line ends there.
                    if (event.key !== "Enter" || event.nativeEvent.isComposing)
                      return;
                    event.preventDefault();
                    handle.current?.focus();
                  }}
                  className="h-6 px-0.5 py-0 text-base font-semibold placeholder:font-normal"
                />
              ) : null}
              {askName ? (
                <Input
                  data-slot="comment-composer-name"
                  aria-label="Your name"
                  placeholder="Your name"
                  autoComplete="name"
                  value={guestName}
                  disabled={disabled || posting}
                  onChange={(event) => setGuestName(event.currentTarget.value)}
                  onBlur={commitName}
                  className="max-w-64"
                />
              ) : null}
              {lead}
            </>
          ) : undefined
        }
        hint={
          hint || guestLine ? (
            <>
              {hint}
              {guestLine ? (
                <span data-slot="comment-composer-guest" className="block">
                  {guest.name?.trim()
                    ? `Commenting as ${guest.name.trim()}. `
                    : null}
                  {guest.signInHref ? (
                    <>
                      In the workspace?{" "}
                      <a
                        href={guest.signInHref}
                        className="text-primary-text underline underline-offset-4"
                      >
                        Sign in to comment
                      </a>{" "}
                      as yourself.
                    </>
                  ) : null}
                </span>
              ) : null}
            </>
          ) : undefined
        }
      >
        <ComposerAttachments />
        <ComposerInput
          placeholder={placeholder}
          maxRows={12}
          submitOnEnter={false}
          slashCommands={guest ? undefined : TEXT_EDIT_COMPACT_SLASH_COMMANDS}
          mentions={guest ? undefined : mentions}
          mentionHref={mentionHref}
          mentionImage={mentionImage}
          onImageUpload={guest ? undefined : onImageUpload}
          onFileUpload={guest ? undefined : onFileUpload}
          onUploadError={onUploadError}
        />
        <ComposerActions>
          <ComposerActionsStart>
            {addMenu && !guest ? (
              <ComposerAddButton
                menu={
                  <>
                    {canAttach ? (
                      <DropdownMenuItem
                        onClick={() => fileInput.current?.click()}
                      >
                        <Paperclip aria-hidden />
                        Attach files
                      </DropdownMenuItem>
                    ) : null}
                    {addMenu}
                  </>
                }
              />
            ) : canAttach ? (
              <ComposerAddButton
                aria-label="Attach files"
                onClick={() => fileInput.current?.click()}
              />
            ) : null}
            {quiet ? null : attachments}
          </ComposerActionsStart>
          <ComposerActionsEnd>
            {quiet && mentions && !guest ? (
              <MentionButton
                data-rest-keep=""
                disabled={disabled}
                onClick={() => handle.current?.openMentionMenu()}
              />
            ) : null}
            {quiet && attachments ? (
              <span data-rest-keep="" className="contents">
                {attachments}
              </span>
            ) : null}
            {onCancel ? <ComposerCancel onClick={cancel} /> : null}
            {micControl}
            <ComposerSubmit>
              {submitVariant === "text" ? submitLabel : undefined}
            </ComposerSubmit>
          </ComposerActionsEnd>
        </ComposerActions>
      </Composer>
      {canAttach ? (
        <FilePicker
          ref={fileInput}
          imagesOnly={!onFileUpload && !onAttachFiles}
          onPick={(picked) => {
            if (onAttachFiles) onAttachFiles(picked);
            else handle.current?.uploadFiles(picked);
          }}
        />
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * CommentWorkingRow
 * ----------------------------------------------------------------------------------------------*/

/** Props for `CommentWorkingRow`. */
export interface CommentWorkingRowProps extends React.ComponentPropsWithRef<"div"> {
  /**
   * Who is answering: their avatar, `size="xs"` so the text lines up with the comments'. An agent's
   * face shows the row's state (error: couldn't finish) unless the
   * avatar passes its own `faceState`. @default undefined
   */
  avatar?: React.ReactNode;
  /**
   * `working` — the bolt after the text. `error` — it couldn't finish: an alert icon, and the text
   * in the destructive ink.
   * @default "working"
   */
  status?: "working" | "error";
  /**
   * The row's actions, at its end: a small Stop, or Retry when it failed. Leave Stop out for someone
   * who may not stop this. They wrap under the text when there is no room. @default undefined
   */
  action?: React.ReactNode;
}

/**
 * `CommentWorkingRow` — someone is still answering in this thread: the row under the last reply, in
 * `CommentThread`'s `working`. It announces nothing; the host says when the answer arrives. If focus
 * is on the row when it goes, the reply box takes it.
 *
 * @example
 * <CommentWorkingRow
 *   avatar={<PersonAvatar person={agent} size="xs" />}
 *   action={<Button size="xs" variant="outline" onClick={stop}>Stop</Button>}
 * >
 *   BOQ processor · Matching line 21…
 * </CommentWorkingRow>
 */
export function CommentWorkingRow({
  avatar,
  status = "working",
  action,
  className,
  children,
  ref,
  ...props
}: CommentWorkingRowProps) {
  const own = React.useRef<HTMLDivElement>(null);
  const refs = React.useMemo(() => mergeRefs(ref, own), [ref]);
  // The answer landing takes the row away, Stop and the focus on it with it.
  React.useLayoutEffect(() => {
    const row = own.current;
    return () => {
      if (!row?.contains(document.activeElement)) return;
      const thread = row.closest("[data-slot=comment-thread]");
      (
        thread?.querySelector<HTMLElement>(
          '[contenteditable=true],[data-slot="comment-reply"]',
        ) ?? thread?.querySelector<HTMLElement>('[data-slot="comment-actions"]')
      )?.focus();
    };
  }, []);
  return (
    <div
      ref={refs}
      data-slot="comment-working-row"
      data-status={status}
      className={cn(
        "flex min-w-0 items-start gap-2 px-4 py-2 text-sm text-muted-foreground data-[status=error]:text-destructive-text",
        className,
      )}
      {...props}
    >
      {avatar ? (
        <span className="inline-flex h-6 shrink-0 items-center">
          <AgentFaceStateProvider
            state={status === "error" ? "failed" : "idle"}
          >
            {avatar}
          </AgentFaceStateProvider>
        </span>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-x-2 gap-y-1">
        <span className="min-h-6 min-w-0 flex-1 basis-40 py-0.5 wrap-anywhere">
          {children}
          <span
            aria-hidden
            className="ms-1.5 inline-block align-[-0.125em] [&_svg]:size-3.5"
          >
            {status === "error" ? (
              <CircleAlert />
            ) : (
              <StatusGlyph state="working" size={14} label={null} />
            )}
          </span>
        </span>
        {action ? (
          <span
            data-slot="comment-working-row-action"
            className="inline-flex flex-wrap items-center justify-end gap-1"
          >
            {action}
          </span>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * CommentThread
 * ----------------------------------------------------------------------------------------------*/

/** A list's `editingId` / `onEditingIdChange` / `editDefaultValue` as one item's props. */
function editingPropsFor(
  editingId: string | null | undefined,
  onEditingIdChange: ((id: string | null) => void) | undefined,
  editDefaultValue: ((commentId: string) => string | undefined) | undefined,
) {
  return (
    id: string,
  ): Pick<
    CommentItemProps,
    "editing" | "onEditingChange" | "editDefaultValue"
  > => ({
    editing:
      onEditingIdChange || editingId != null ? editingId === id : undefined,
    onEditingChange: onEditingIdChange
      ? (editing) => {
          if (editing) onEditingIdChange(id);
          else if (editingId === id) onEditingIdChange(null);
        }
      : undefined,
    editDefaultValue: editDefaultValue?.(id),
  });
}

/** "3 replies", "1 reply". */
const replyCount = (n: number) => `${n} ${n === 1 ? "reply" : "replies"}`;

/**
 * The full-width row between the first comment and its replies: "Show N more replies" (or
 * "Show less"), muted, with a chevron; a promise from `onClick` shows a spinner until it settles.
 */
function RepliesToggle({
  children,
  expanded,
  onClick,
}: {
  children: React.ReactNode;
  expanded?: boolean;
  onClick?: () => void | Promise<unknown>;
}) {
  const [busy, setBusy] = React.useState(false);
  if (!onClick)
    return (
      <li
        data-slot="comment-thread-more"
        className="px-4 py-2 text-xs text-muted-foreground"
      >
        {children}
      </li>
    );
  const Icon = expanded ? ChevronUp : ChevronDown;
  return (
    <li data-slot="comment-thread-more" className="p-1">
      <Button
        variant="ghost"
        size="sm"
        aria-expanded={expanded}
        disabled={busy}
        onClick={() => {
          const result = onClick();
          if (!(result instanceof Promise)) return;
          setBusy(true);
          void result.catch(() => {}).finally(() => setBusy(false));
        }}
        className="h-auto w-full justify-start gap-1.5 rounded-item px-3 py-1 text-xs font-medium text-muted-foreground hover:text-foreground"
      >
        {busy ? (
          <Spinner className="size-3.5" />
        ) : (
          <Icon aria-hidden className="size-3.5" />
        )}
        {children}
      </Button>
    </li>
  );
}

/**
 * The line a thread's replies fold to: up to three faces, "2 replies" in the link ink and "Last
 * reply Tue, 2:30 PM" ("Last reply 2:30 PM" under a day label). While they are open the same button reads
 * "Hide replies", so focus stays on it both ways; an Activity row's (`inline`) sits beside its
 * reactions and reads "⌃ Hide replies" in the link ink, the replies opening under it. 28px (36 on a
 * coarse pointer, with a 44px tap area).
 */
function RepliesFold({
  replies,
  count,
  now,
  time,
  open,
  onToggle,
  inline = false,
  disabled = false,
}: {
  replies: CommentData[];
  count: number;
  now?: number;
  /** How the last reply's time reads, as that reply's own header says it. */
  time: CommentTime;
  open: boolean;
  onToggle: () => void;
  /** An Activity row's, in its foot beside the reactions. */
  inline?: boolean;
  /** Open replies in use can't fold: Hide replies stays in sight, unpressable. */
  disabled?: boolean;
}) {
  const faces = new Map(
    replies.map((reply) => [
      reply.author.id ?? reply.author.name,
      reply.author,
    ]),
  );
  const last = replies.at(-1);
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-expanded={open}
      data-disclosure=""
      data-slot="comment-replies-fold"
      onClick={onToggle}
      disabled={disabled}
      className={cn(
        inline
          ? // First in its foot, its faces (inside a border and a 2px ring) stand at the avatar's edge.
            // Its height hangs over the 20px line its words take in the foot.
            "-my-1 h-7 max-w-full min-w-0 justify-start gap-2 px-2 text-small font-normal -ms-2.75 pointer-coarse:-my-2 pointer-coarse:h-9 pointer-coarse:after:-inset-1.25"
          : cn(
              REPLIES_FOLD,
              "-ms-1.5 max-w-full min-w-0 justify-start gap-2 px-1.5 text-small font-normal pointer-coarse:after:-inset-1.25",
            ),
        // A fold is open at rest: no fill, and it stays quiet.
        inline
          ? "aria-expanded:-ms-2.25 aria-expanded:gap-1.5 aria-expanded:bg-transparent aria-expanded:font-medium aria-expanded:text-link aria-expanded:hover:text-link-hover"
          : "aria-expanded:bg-transparent aria-expanded:not-hover:text-muted-foreground",
      )}
    >
      {open ? (
        inline ? (
          <>
            {/* In the words' own ink, not a button icon's. */}
            <ChevronUp aria-hidden data-icon-tone="" className="size-3.5" />
            Hide replies
          </>
        ) : (
          "Hide replies"
        )
      ) : (
        <>
          <span aria-hidden className="flex shrink-0 -space-x-1">
            {[...faces.values()].slice(0, 3).map((person, i) => (
              <PersonAvatar
                key={i}
                person={person}
                className="size-4.5 border-2 border-background"
              />
            ))}
          </span>
          <span className="shrink-0 font-medium text-link">
            {replyCount(count)}
          </span>
          {last ? (
            <span className="min-w-0 truncate text-muted-foreground">
              Last reply{" "}
              {time === "clock" ? (
                <DateTime
                  date={last.createdAt}
                  variant="time"
                  options={now !== undefined ? { now } : undefined}
                  title={false}
                  focusable={false}
                />
              ) : (
                <RelativeTime
                  date={last.createdAt}
                  {...TIME_MODES[time]}
                  now={now}
                  title={false}
                  focusable={false}
                />
              )}
            </span>
          ) : null}
        </>
      )}
    </Button>
  );
}

/** The height the line takes, also while it isn't offered: nothing under it moves. */
const REPLIES_FOLD = "mt-1 h-7 pointer-coarse:h-9";

/**
 * An Activity thread's opened replies: on the name's edge (32px in), 14px under the comment, with
 * no rule; 16px apart, then the comment box, 16px under the last.
 */
const REPLIES_COLUMN = "mt-3.5 flex min-w-0 flex-col gap-4 ps-8";

/**
 * A thread whose replies fold: a reply says while it is being edited, waits for an answer or shows
 * an error, so they stay open. Returns what ends it.
 */
const HoldRepliesContext = React.createContext<(() => () => void) | null>(null);

/** One thread, as `CommentThread` shows it: an optional quote, the first comment and its replies. */
export interface CommentThreadData {
  /** Stable id — the thread's root comment id, or the host's own. */
  id: string;
  /**
   * The words the thread is about (an inline comment's anchor quote). Plain text the host prepares for this reader, not Markdown (Text Edit › Restricted mentions, rule (f)).
   * @default undefined
   */
  quote?: string | null;
  /**
   * Set once the thread is resolved: who (their `badge`, such as "Inactive", follows the name) and
   * when. `by: null` — the app resolved it (an agent's thread when its task is marked Done): the
   * line reads "Resolved" with the time. @default undefined
   */
  resolved?: { by: Person | null; at: Date | string | number } | null;
  /** The quoted text is gone from the document: "Original text was removed" replaces the quote. @default false */
  orphaned?: boolean;
  /** The first comment. */
  root: CommentData;
  /** The replies shown, oldest first. */
  replies: CommentData[];
}

/** Props for `CommentThread`. */
export interface CommentThreadProps {
  /** The thread. */
  thread: CommentThreadData;
  /**
   * The signed-in person: their avatar leads the reply row. @default undefined
   */
  viewer?: Pick<Person, "name" | "email" | "image" | "hue">;
  /** Post a reply; omit to show the thread without a reply row. The box clears on success and keeps text on failure. @default undefined */
  onReply?: MaybeAsync<[body: string]>;
  /**
   * Resolve the thread; the first comment shows a ✓ hover action (before add-reaction) while the
   * thread is open. @default undefined
   */
  onResolve?: () => void | Promise<unknown>;
  /** Reopen a resolved thread; the resolved header shows Reopen when set. @default undefined */
  onReopen?: () => void | Promise<unknown>;
  /** Called when the quote is clicked — scroll the document to the highlight. @default undefined */
  onQuoteClick?: () => void;
  /** The thread's highlight is the active one: the card lifts. @default false */
  active?: boolean;
  /** Show the first comment, "N replies" and the last reply only, and no reply row. @default false */
  collapsed?: boolean;
  /**
   * The agent whose thread it is: a header row above the first comment with its face (16px), its
   * name and "Thread · N replies". No state word and no status line — those are on its
   * Contributor row. @default undefined
   */
  owner?: { name: React.ReactNode; face: AgentFaceSpec };
  /**
   * A resolved thread folds to one row, "Resolved · N replies", a button that opens it
   * again (`aria-expanded`); it starts folded. @default false
   */
  foldResolved?: boolean;
  /**
   * One line above the reply box: "Send back to Scout · the task leaves In review".
   * @default undefined
   */
  replyNote?: React.ReactNode;
  /**
   * `compact` — no reply row at rest: Reply is a hover action on the first comment (shown on hover
   * or focus, always on a touch screen) that opens the row with the caret in it. The row folds
   * away again once its reply posts, or when it is left empty (Escape, or focus moving out). A
   * restored draft (`composer.defaultValue`) starts it open. For a record's busy history, where an
   * open box under every thread doubles its height. @default "default"
   */
  density?: "default" | "compact";
  /**
   * `card` — one bordered card. `plain` — a record's Activity row, no card, on two left edges: the
   * avatar (24px), the name (14px) and the clock (12px) 8px apart on one line ending in a quiet
   * Reply, the words (14px on 22px lines) at the avatar's edge 6px under it, files 12px under them
   * and the reactions and replies line 10px under those; React, Resolve and ⋯ float in one bar
   * before Reply while the row is pointed at or holds the focus. Its replies open in place on the
   * name's edge, 16px apart with 20px faces, and end in the comment box; a comment stream's and a
   * posted update's look. `panel` — the whole of a card or popover of its
   * own, which gives the edge: every comment in one column, no lines, and a grey pill to reply in.
   * With a height limit on it (`className`), or in a flex column that has one, only the comments
   * scroll and the pill stays at the foot.
   * @default "card"
   */
  variant?: "card" | "plain" | "panel";
  /**
   * The replies start folded to one line, "2 replies  Last reply Tue": the faces, the count and
   * the last reply's day, 10px under the comment. A press opens them (`aria-expanded`), and so do
   * starting a reply and a link to one (`highlightedId`). In a card or a panel the line then reads
   * "Hide replies" and folds them again; a `plain` thread's line stands beside its reactions and
   * reads "Hide replies" there, the replies opening under the comment.
   * Neither folds while a reply is edited, is being written, waits for an answer or shows an error
   * (nor, in a card, while one has the focus): they stay open.
   * @default false
   */
  foldReplies?: boolean;
  /**
   * With `foldReplies`: whether the replies are open, kept by the host. Without it the thread
   * keeps its own, and a link to a reply (`highlightedId`) opens them once: a host whose link can
   * be followed twice sets this each time. @default undefined
   */
  repliesOpen?: boolean;
  /**
   * With `foldReplies`: called when the replies open or fold, by a press, a started reply or a
   * link to one; also without `repliesOpen`. @default undefined
   */
  onRepliesOpenChange?: (open: boolean) => void;
  /**
   * Called as something opens under the first comment (its replies, or the box for one) or closes:
   * what follows then isn't the same run of words (`continued`). @default undefined
   */
  onFootChange?: (open: boolean) => void;
  /** Quiet words at the end of the first comment's header, an update's health (`CommentItem`'s `meta`). @default undefined */
  meta?: React.ReactNode;
  /**
   * Quiet controls right after any comment's time, a reply's too, in both variants; `meta` stays
   * the first comment's own. Return `null` for a comment with none. @default undefined
   */
  renderMeta?: (comment: CommentData) => React.ReactNode;
  /** Called from a collapsed thread's "N replies" (shown as a button when set). @default undefined */
  onExpand?: () => void;
  /**
   * Replies not shown (not loaded yet, or folded away): "Show N more replies" sits between the
   * first comment and the replies. @default 0
   */
  hiddenReplies?: number;
  /** Show the hidden replies (load them); a promise shows a spinner on the row. @default undefined */
  onShowReplies?: () => void | Promise<unknown>;
  /** Fold the replies back; shows "Show less" when set and none are hidden. @default undefined */
  onHideReplies?: () => void;
  /** Save an edit to any comment in the thread. @default undefined */
  onEdit?: CommentItemProps["onEdit"];
  /** Delete a comment. @default undefined */
  onDelete?: CommentItemProps["onDelete"];
  /** Add or remove the viewer's reaction on a comment. @default undefined */
  onReactionToggle?: CommentItemProps["onReactionToggle"];
  /** Copy a comment's link. @default undefined */
  onCopyLink?: CommentItemProps["onCopyLink"];
  /** Copy a comment's Markdown, as this reader may see it (`CommentItem`). @default undefined */
  onCopyText?: CommentItemProps["onCopyText"];
  /** Answer an agent's question with one of its choices (see `CommentItem`). @default undefined */
  onChoose?: CommentItemProps["onChoose"];
  /**
   * An edit box's text on every change, and `null` when that edit ends (see `CommentItem`).
   * @default undefined
   */
  onEditValueChange?: CommentItemProps["onEditValueChange"];
  /**
   * The comment being edited. Controlled when `onEditingIdChange` is set; otherwise it only picks
   * the comment that mounts in editing mode, and each comment keeps its own editing state.
   * @default undefined
   */
  editingId?: string | null;
  /** Called with the comment whose editing starts, and `null` when it ends. @default undefined */
  onEditingIdChange?: (id: string | null) => void;
  /**
   * The edit box's starting text for a comment whenever its editing starts (its
   * `editDefaultValue`) — an unsaved edit restored after a remount or a reopen.
   * @default undefined
   */
  editDefaultValue?: (commentId: string) => string | undefined;
  /** The comment to tint (from `#comment-<id>`). @default undefined */
  highlightedId?: string;
  /**
   * Someone came to answer (a mention opened from the Inbox): the reply opens with the caret in
   * it, once each time this turns true. Never on a touch screen, where the keyboard would cover
   * the comment, nor while the person is typing somewhere else.
   * @default false
   */
  focusReply?: boolean;
  /** A comment's files, under its body. @default undefined */
  renderAttachments?: (comment: CommentData) => React.ReactNode;
  /** A file chip's content type by href (see `MarkdownView`'s `fileContentType`). @default undefined */
  fileContentType?: TextEditProps["fileContentType"];
  /** How an agent's comments load images (see `CommentItem`). @default undefined */
  agentMarkdown?: CommentItemProps["agentMarkdown"];
  /** A line under an edit box, from what it holds (see `CommentItem`). @default undefined */
  editHint?: CommentItemProps["editHint"];
  /**
   * The reply box's options, passed through to its editor — `mentions`, `mentionHref`,
   * `mentionImage`, `onImageUpload`, `onFileUpload`, `onUploadError`, `onAttachFiles`, `files`,
   * `onRemoveFile`, `onRetryFile`, `placeholder`, `submitLabel`, `disabled`,
   * `attachments`, `addMenu`; `defaultValue` (the starting text on mount, e.g. a restored draft —
   * Send is enabled), `onValueChange` (every change, and `""` after a reply
   * posts) and `posting` (busy, OR'd with the reply's own posting state: Send shows loading and
   * neither it nor Cmd/Ctrl+Enter sends — e.g. while an upload in the box is running).
   * @default undefined
   */
  composer?: Partial<
    Pick<
      CommentComposerProps,
      | "mentions"
      | "mentionHref"
      | "onImageUpload"
      | "onFileUpload"
      | "onUploadError"
      | "mentionImage"
      | "onAttachFiles"
      | "files"
      | "onRemoveFile"
      | "onRetryFile"
      | "placeholder"
      | "submitLabel"
      | "disabled"
      | "attachments"
      | "addMenu"
      | "defaultValue"
      | "onValueChange"
      | "posting"
      | "maxLength"
      | "maxLengthMessage"
      | "hint"
      | "mic"
    >
  >;
  /**
   * After the last reply: something still answering here, a `CommentWorkingRow`. @default undefined
   */
  working?: React.ReactNode;
  /** Pin the relative times' clock (docs, tests). @default undefined */
  now?: number;
  /**
   * How the first comment's time reads: `clock` under a day divider that already names its day
   * (see `CommentItem`'s `time`). Replies from that same day read their clock too; replies from a
   * later day read the ladder ("Tue, 4:12 PM"). `ladder`: every comment does, for a thread under no
   * day divider of its own.
   * @default "relative"
   */
  time?: "relative" | "clock" | "ladder";
  /**
   * A plain thread's first comment follows one by the same person within five minutes
   * (`continuesThread`): it shows only its words, 6px under the one above. @default false
   */
  continued?: boolean;
  /** Send again a comment whose `sendState` is `failed` (its Try again). @default undefined */
  onRetrySend?: CommentItemProps["onRetrySend"];
  /** Take away a comment whose `sendState` is `failed` (its Delete). @default undefined */
  onDiscardSend?: CommentItemProps["onDiscardSend"];
  /** The host's own ⋯ menu items for a comment (`CommentItem`'s `menuItems`). @default undefined */
  renderMenuItems?: (comment: CommentData) => React.ReactNode;
  /** Classes for the thread. @default undefined */
  className?: string;
}

/**
 * `CommentThread` — one card (Linear style): the quoted words (or "Original text was removed")
 * when the thread is about a piece of text, the first comment, "Show N more replies", the replies
 * — indented to the name, each over a hairline — and a flat reply row at the foot with the
 * viewer's avatar, a one-line "Write a reply…" box, attach and Send (Cmd/Ctrl+Enter sends). The
 * first comment's ✓ resolves it; a resolved thread says who resolved it and when, and offers
 * Reopen. The header shows only when it has something to say: the quote, "Original text was
 * removed", or the resolved line.
 * `collapsed` shows the first comment, "N replies", the last reply and any `working` row.
 * An agent's thread (`owner`) leads with "<face> Scout Thread · 2 replies"; with `foldResolved`
 * a resolved thread folds to "Resolved · 2 replies" and opens on a press. `replyNote` puts
 * one line above the reply box.
 *
 * @example
 * <CommentThread thread={thread} viewer={me} active={thread.id === activeId}
 *   onReply={(body) => reply(thread.id, body)} onResolve={() => resolve(thread.id)}
 *   onQuoteClick={() => editor.current?.pulseAnnotation(thread.id)} />
 */
export function CommentThread({
  thread,
  viewer,
  onReply,
  onResolve,
  onReopen,
  onQuoteClick,
  active = false,
  collapsed = false,
  owner,
  foldResolved = false,
  replyNote,
  density = "default",
  variant = "card",
  foldReplies = false,
  repliesOpen: repliesOpenProp,
  onRepliesOpenChange,
  onFootChange,
  meta,
  renderMeta,
  onExpand,
  hiddenReplies = 0,
  onShowReplies,
  onHideReplies,
  onEdit,
  onDelete,
  onReactionToggle,
  onCopyLink,
  onCopyText,
  onChoose,
  onEditValueChange,
  editingId,
  onEditingIdChange,
  editDefaultValue,
  highlightedId,
  focusReply = false,
  renderAttachments,
  fileContentType,
  agentMarkdown,
  editHint,
  composer,
  working,
  now,
  time = "relative",
  continued = false,
  onRetrySend,
  onDiscardSend,
  renderMenuItems,
  className,
}: CommentThreadProps) {
  // A panel scrolls its comments: after a reply is sent it follows what is added, whoever's comes
  // first, until the reader moves the comments.
  const comments = React.useRef<HTMLDivElement>(null);
  const posted = React.useRef(false);
  const { length: replyTotal } = thread.replies;
  const repliesBefore = React.useRef(replyTotal);
  React.useEffect(() => {
    const added = replyTotal > repliesBefore.current;
    repliesBefore.current = replyTotal;
    if (added && posted.current)
      comments.current?.scrollTo({ top: comments.current.scrollHeight });
  }, [replyTotal]);
  // Only moving up lets go: a press on a reaction or a key alone doesn't, nor a list that got shorter.
  const lastTop = React.useRef(0);
  const onCommentsScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    if (
      scrollTop < lastTop.current &&
      scrollTop + clientHeight < scrollHeight - 1
    )
      posted.current = false;
    lastTop.current = scrollTop;
  };
  const editingProps = editingPropsFor(
    editingId,
    onEditingIdChange,
    editDefaultValue,
  );
  const [generation, setGeneration] = React.useState(0);
  const [draft, setDraft] = React.useState(composer?.defaultValue ?? "");
  // The box's words as they are now (a reply's promise reads them after it settles), and whether a
  // reply is on its way: the box clears as it sends, but the host's draft keeps its words until
  // the reply is in, so a press elsewhere or a reload never loses them.
  const draftNow = React.useRef(draft);
  const replying = React.useRef(false);
  const [pending, setPending] = React.useState(false);
  const posting = pending || !!composer?.posting;
  const [errorState, setError] = React.useState<string | null>(null);
  const overLimit = overLimitMessage(
    draft,
    composer?.maxLength,
    composer?.maxLengthMessage,
  );
  const error = errorState ?? overLimit;
  const replyBox = React.useRef<HTMLDivElement>(null);
  const card = React.useRef<HTMLElement>(null);
  const replyHandle = React.useRef<ComposerHandle>(null);
  const { resolved, orphaned, quote, root } = thread;
  // Under a day divider (`time="clock"`), a reply posted the same day as the first comment reads
  // its clock time too; one from a later day names its day, since the divider doesn't.
  const dayClock = useDayClock(now);
  const timeOf = (comment: CommentData, isRoot: boolean) =>
    time !== "clock"
      ? time
      : isRoot ||
          (dayClock !== null &&
            dayKey(comment.createdAt, dayClock.now, dayClock.timeZone) ===
              dayKey(root.createdAt, dayClock.now, dayClock.timeZone))
        ? "clock"
        : dayClock !== null &&
            dayKey(comment.createdAt, dayClock.now, dayClock.timeZone) === 0
          ? "today"
          : "ladder";
  // A resolved thread that folds starts folded; a reopened one shows in full.
  const foldable = foldResolved && !!resolved;
  const [unfolded, setUnfolded] = React.useState(false);
  // A thread resolved again, or another thread, starts folded again.
  const foldKey = `${thread.id}:${resolved ? "resolved" : "open"}`;
  const [seenFoldKey, setSeenFoldKey] = React.useState(foldKey);
  if (seenFoldKey !== foldKey) {
    setSeenFoldKey(foldKey);
    setUnfolded(false);
  }
  const folded = foldable && !unfolded;
  // A deleted first comment keeps its thread open for replies (the host's `onReply` decides).
  // Nobody answers a comment the server doesn't have yet.
  const canReply = !collapsed && !folded && !!onReply && !root.sendState;
  const compact = density === "compact";
  const panel = variant === "panel";
  const plain = variant === "plain" || panel;
  /** An Activity thread: its replies open in place under it, ending in their box. */
  const rowThread = variant === "plain";
  // The signed-in person's face leads a card's reply row; a panel's pill and an Activity box have none.
  const face = plain ? undefined : viewer;
  // A link to a reply opens the fold it is in, also when it arrives after the thread: once for each
  // link, so a reader can fold it again.
  const linkedReply =
    foldReplies && thread.replies.some((reply) => reply.id === highlightedId)
      ? highlightedId
      : undefined;
  const [ownRepliesOpen, setOwnRepliesOpen] = React.useState(
    () =>
      !foldReplies ||
      !!composer?.defaultValue?.trim() ||
      !!linkedReply ||
      thread.replies.some(
        (reply) => reply.id === editingId || !!reply.sendState,
      ),
  );
  const repliesOpen = repliesOpenProp ?? ownRepliesOpen;
  const changeReplies = (open: boolean) => {
    if (!foldReplies || open === repliesOpen) return;
    setOwnRepliesOpen(open);
    onRepliesOpenChange?.(open);
  };
  // In this render, so the reply is there for whoever scrolls to it. A refresh that drops the
  // replies for a moment is no new link.
  const [openedFor, setOpenedFor] = React.useState(linkedReply);
  const openFor =
    linkedReply ?? (openedFor === highlightedId ? openedFor : undefined);
  if (openedFor !== openFor) {
    setOpenedFor(openFor);
    if (linkedReply) setOwnRepliesOpen(true);
  }
  const wasOpen = React.useRef(repliesOpen);
  const toldFor = React.useRef<string>(undefined);
  const tellLinked = React.useEffectEvent(() => {
    if (!(repliesOpenProp ?? wasOpen.current)) onRepliesOpenChange?.(true);
  });
  React.useEffect(() => {
    if (openedFor && toldFor.current !== openedFor) tellLinked();
    toldFor.current = openedFor;
  }, [openedFor]);
  React.useEffect(() => {
    wasOpen.current = repliesOpen;
  });
  // `compact`: the reply row opens on demand; a restored draft keeps it open. Being in the box or
  // leaving text in it counts as open in either density, so a thread that turns compact (a newer
  // update above it) keeps the reply being written.
  const [replyOpen, setReplyOpen] = React.useState(
    () => !!composer?.defaultValue?.trim(),
  );
  const [openedHere, setOpenedHere] = React.useState(false);
  // Any text keeps the row — a lone "@" too: its mention menu is portalled outside the row.
  const idle = !draft.trim() && !composer?.files?.length && !posting && !error;
  // The replies stay open while one is in use, has the focus, or is being written.
  const [holds, setHolds] = React.useState(0);
  const holdReplies = React.useCallback(() => {
    setHolds((n) => n + 1);
    return () => setHolds((n) => n - 1);
  }, []);
  const [focusInside, setFocusInside] = React.useState(false);
  const lastFocusInside = React.useRef(false);
  const lineFocused = React.useRef(false);
  React.useLayoutEffect(() => {
    // The host took the line away under the focus: the first reply takes it, not the page.
    if (!lineFocused.current || document.activeElement !== document.body)
      return;
    lineFocused.current = false;
    const first = card.current?.querySelector<HTMLElement>(
      "[data-slot=comment-item][data-variant=reply]",
    );
    first?.setAttribute("tabindex", "-1");
    first?.focus({ preventScroll: true });
  });
  React.useEffect(() => {
    // What had the focus is gone (a deleted reply): no blur says so.
    if (focusInside && document.activeElement === document.body)
      setFocusInside(false);
  });
  const repliesHeld =
    holds > 0 ||
    focusInside ||
    (canReply && (compact ? replyOpen : !idle)) ||
    (!!onEditingIdChange &&
      thread.replies.some((reply) => reply.id === editingId));
  const repliesFold = foldReplies && !collapsed && thread.replies.length > 0;
  const repliesFolded = repliesFold && !repliesOpen && !repliesHeld;
  const hasReplies = thread.replies.length > 0 || hiddenReplies > 0;
  // An Activity thread's open replies always end in their Reply box; with none, Reply opens it.
  const showReplyRow =
    canReply &&
    (rowThread && compact
      ? replyOpen || (hasReplies && !repliesFolded)
      : compact
        ? replyOpen
        : !repliesFolded);
  const footOpen =
    showReplyRow || (hasReplies && !repliesFolded && !collapsed && !folded);
  const tellFoot = React.useEffectEvent((open: boolean) =>
    onFootChange?.(open),
  );
  React.useEffect(() => tellFoot(footOpen), [footOpen]);
  // Hide replies can't fold what is in use: a reply edited, answered, being written or failed.
  const hideHeld =
    holds > 0 ||
    (canReply && !idle) ||
    (!!onEditingIdChange &&
      thread.replies.some((reply) => reply.id === editingId));
  // The caret is for the box that opened for a reply: one that comes back with the replies has none.
  if (openedHere && !showReplyRow) setOpenedHere(false);
  const closeReply = (focusReply: boolean) => {
    setReplyOpen(false);
    setOpenedHere(false);
    // It reopens empty, never on a restored draft that was cleared.
    setGeneration((g) => g + 1);
    setDraft("");
    draftNow.current = "";
    if (focusReply)
      requestAnimationFrame(() =>
        card.current?.querySelector<HTMLElement>(REPLY_FROM)?.focus(),
      );
  };

  // `compact`: a press anywhere else folds an empty row (a file picker's dialog is no press, nor
  // is a row of the box's own + menu).
  React.useEffect(() => {
    if (!compact || !replyOpen || !idle) return;
    const onDown = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (
        replyBox.current?.contains(target) ||
        target?.closest('[role="menu"]') ||
        (card.current?.contains(target) &&
          target?.closest('[data-slot="comment-reply"]'))
      )
        return;
      closeReply(false);
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  });

  const reply = async (raw: string) => {
    const body = postable(raw);
    if (
      !canReply ||
      composer?.disabled ||
      (!body.trim() && !composer?.files?.length) ||
      posting ||
      filesOnTheWay(composer?.files) ||
      overLimitMessage(raw, composer?.maxLength, composer?.maxLengthMessage) !==
        null
    )
      return;
    setPending(true);
    setError(null);
    replying.current = true;
    try {
      posted.current = true;
      await onReply?.(body);
      replying.current = false;
      // The box cleared itself as it sent; words typed since stay in it, and the host hears ""
      // only when nothing was.
      const typedSince = !!postable(draftNow.current).trim();
      // A host whose `onReply` cleared its draft hears the words typed since again.
      composer?.onValueChange?.(typedSince ? draftNow.current : "");
      setOpenedHere(true);
      changeReplies(true);
      // An Activity thread keeps its open replies and their box, with the caret in it; a compact
      // card's folds away, unless words were typed while it posted.
      if (compact && !rowThread && !typedSince) closeReply(true);
    } catch (e) {
      replying.current = false;
      posted.current = false;
      const message = errorMessage(e, "Couldn't post the reply.");
      setError(message);
      // The box shows it under itself and puts the words back.
      throw new Error(message);
    } finally {
      setPending(false);
    }
  };

  const startReply = () => {
    changeReplies(true);
    if (compact && !replyOpen) {
      // The row mounts with the caret in it (`autoFocus`).
      setReplyOpen(true);
      setOpenedHere(true);
      return;
    }
    // Opening the fold mounts the box: it takes the caret once it is there.
    requestAnimationFrame(() => {
      replyBox.current?.scrollIntoView({
        block: "center",
        behavior: "smooth",
      });
      focusEditor(replyBox.current);
    });
  };

  // `focusReply`: once per turn to true, also when the page is hidden and shown again.
  const replyFocused = React.useRef(false);
  const openReply = React.useEffectEvent(startReply);
  React.useEffect(() => {
    if (!focusReply) replyFocused.current = false;
    if (!focusReply || !canReply || replyFocused.current) return;
    replyFocused.current = true;
    if (!window.matchMedia("(pointer: coarse)").matches && !typingElsewhere())
      openReply();
  }, [focusReply, canReply]);

  const item = (
    comment: CommentData,
    isRoot: boolean,
    inset = false,
    repliesLine?: React.ReactNode,
  ) => (
    <CommentItem
      key={comment.id}
      comment={comment}
      variant={isRoot ? "root" : "reply"}
      highlighted={comment.id === highlightedId}
      onEdit={onEdit}
      onDelete={onDelete}
      onReactionToggle={onReactionToggle}
      onCopyLink={onCopyLink}
      onCopyText={onCopyText}
      onChoose={onChoose}
      onReply={isRoot && canReply ? startReply : undefined}
      replyAction={isRoot && compact}
      onResolve={isRoot && !resolved ? onResolve : undefined}
      onEditValueChange={onEditValueChange}
      {...editingProps(comment.id)}
      maxLength={composer?.maxLength}
      maxLengthMessage={composer?.maxLengthMessage}
      attachments={renderAttachments?.(comment)}
      mentions={composer?.mentions}
      mentionHref={composer?.mentionHref}
      mentionImage={composer?.mentionImage}
      fileContentType={fileContentType}
      agentMarkdown={agentMarkdown}
      editHint={editHint}
      now={now}
      time={timeOf(comment, isRoot)}
      timeControl={renderMeta?.(comment)}
      meta={isRoot ? meta : undefined}
      continued={isRoot && continued && plain}
      onRetrySend={onRetrySend}
      onDiscardSend={onDiscardSend}
      repliesLine={repliesLine}
      menuItems={renderMenuItems?.(comment)}
      // A reply is a row of the card, over a hairline.
      // Under the first comment the hairline spans the card; between replies it starts at the
      // text (16px padding + 20px avatar + 8px), Linear style.
      className={
        isRoot || plain
          ? undefined
          : inset
            ? "relative border-t-0 before:absolute before:start-11 before:end-0 before:top-0 before:h-px before:bg-border/50"
            : "border-t border-border/50"
      }
    />
  );
  const shown = collapsed ? thread.replies.slice(-1) : thread.replies;
  const hiddenCount = collapsed
    ? Math.max(0, thread.replies.length - 1) + hiddenReplies
    : hiddenReplies;
  const replies = thread.replies.length + hiddenReplies;
  // A folding thread says it is resolved on its own row, so the resolved line stands down.
  const resolvedLine = !!resolved && !foldable;
  const hasHeader = !folded && (orphaned || !!quote || resolvedLine);
  const ownerFace = owner ? (
    <React.Suspense fallback={<span aria-hidden className="size-4 shrink-0" />}>
      <AgentFace face={owner.face} size={16} label="" className="shrink-0" />
    </React.Suspense>
  ) : null;
  const ownerRow = foldable ? (
    <div
      data-slot="comment-thread-owner"
      className="flex min-w-0 items-center gap-1 px-2 py-1.5"
    >
      <Button
        variant="ghost"
        size="sm"
        aria-expanded={!folded}
        onClick={() => setUnfolded((open) => !open)}
        data-slot="comment-thread-fold"
        className="group/fold h-7 min-w-0 flex-1 justify-start gap-1.5 rounded-item px-2 text-xs font-normal text-muted-foreground"
      >
        <ChevronRight
          aria-hidden
          className="size-3.5 shrink-0 transition-transform group-aria-expanded/fold:rotate-90"
        />
        {ownerFace}
        {owner ? (
          <span className="min-w-0 truncate font-medium text-foreground">
            {/* The row is the button: a name's own card would nest a button in it. */}
            <NoNameCards>{owner.name}</NoNameCards>
          </span>
        ) : null}
        <span className="shrink-0">Resolved · {replyCount(replies)}</span>
      </Button>
      {onReopen ? (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => void Promise.resolve(onReopen()).catch(() => {})}
        >
          Reopen
        </Button>
      ) : null}
    </div>
  ) : owner ? (
    <div
      data-slot="comment-thread-owner"
      className="flex min-w-0 items-center gap-1.5 px-4 pt-3 text-xs text-muted-foreground"
    >
      {ownerFace}
      <span className="min-w-0 truncate font-medium text-foreground">
        {owner.name}
      </span>
      <span className="shrink-0">
        Comment{replies > 0 ? ` · ${replyCount(replies)}` : null}
      </span>
    </div>
  ) : null;

  // An Activity thread's line sits in its first comment's foot, beside the reactions; open, it reads
  // Hide replies in the same place, which can't fold what is in use and stays in sight, unpressable.
  const foldLine = !repliesFold ? null : rowThread ? (
    <RepliesFold
      inline
      replies={thread.replies}
      count={replies}
      now={now}
      time={timeOf(thread.replies.at(-1)!, false)}
      open={!repliesFolded}
      disabled={!repliesFolded && hideHeld}
      onToggle={() => {
        if (repliesFolded) return changeReplies(true);
        if (hideHeld) return;
        // Pressed, it folds them even while the focus is still in a reply (a press by script).
        setFocusInside(false);
        setReplyOpen(false);
        changeReplies(false);
      }}
    />
  ) : repliesHeld ? (
    <div aria-hidden className={REPLIES_FOLD} />
  ) : (
    <RepliesFold
      replies={thread.replies}
      count={replies}
      now={now}
      time={timeOf(thread.replies.at(-1)!, false)}
      open={!repliesFolded}
      onToggle={() => {
        // An empty box left open doesn't come back with the next press.
        if (!repliesFolded) setReplyOpen(false);
        changeReplies(repliesFolded);
      }}
    />
  );
  // An agent at work, or one that couldn't finish, never hides in the fold.
  const workingRow = working ? (
    <li
      data-slot="comment-thread-working"
      className={
        plain
          ? "[&_[data-slot=comment-working-row]]:px-0 [&_[data-slot=comment-working-row]]:py-0"
          : shown.length > 0 && !repliesFolded
            ? "relative before:absolute before:start-11 before:end-0 before:top-0 before:h-px before:bg-border/50"
            : "border-t border-border/50"
      }
    >
      {working}
    </li>
  ) : null;
  const hasRepliesColumn =
    shown.length > 0 || hiddenCount > 0 || !!onHideReplies || !!working;
  const repliesRows = (
    <>
      {hiddenCount > 0 || (collapsed && thread.replies.length > 0) ? (
        <RepliesToggle onClick={collapsed ? onExpand : onShowReplies}>
          {collapsed
            ? replyCount(thread.replies.length + hiddenReplies)
            : `Show ${hiddenCount} more ${hiddenCount === 1 ? "reply" : "replies"}`}
        </RepliesToggle>
      ) : !collapsed && onHideReplies ? (
        <RepliesToggle expanded onClick={onHideReplies}>
          Show less
        </RepliesToggle>
      ) : null}
      <HoldRepliesContext.Provider value={foldReplies ? holdReplies : null}>
        {shown.map((comment, i) => item(comment, false, i > 0))}
      </HoldRepliesContext.Provider>
      {workingRow}
    </>
  );
  const replyRow = (
    <div
      ref={replyBox}
      data-slot="comment-thread-reply"
      className={cn(
        "flex min-w-0 flex-col gap-1",
        // The box is its own edge: an Activity thread's stands last in the open replies, a
        // panel's at its foot, a card's under a hairline.
        panel
          ? "mx-3 mb-3 shrink-0"
          : plain
            ? undefined
            : "border-t border-border/50 px-4 py-3",
      )}
      onFocus={() => setReplyOpen(true)}
      onBlur={(event) => {
        const next = event.relatedTarget as Node | null;
        // The box's + menu takes focus as it opens: the box stays open under it.
        const menu = next instanceof Element && next.closest('[role="menu"]');
        if (!next || menu || event.currentTarget.contains(next) || !idle)
          return;
        if (compact) closeReply(false);
        else setReplyOpen(false);
      }}
      onKeyDown={
        compact
          ? (event) => {
              // A mention menu's Escape stops at the menu; one that reaches here is the box's.
              if (event.key !== "Escape" || !idle) return;
              closeReply(true);
            }
          : undefined
      }
    >
      {replyNote != null ? (
        <p
          data-slot="comment-thread-reply-note"
          className={cn("text-xs text-muted-foreground", face && "ps-7")}
        >
          {replyNote}
        </p>
      ) : null}
      <div className="flex min-w-0 items-start gap-2">
        {face ? (
          <PersonAvatar person={face} className={cn(AVATAR, "my-1.5")} />
        ) : null}
        {/* Every reply box is the comment box (CMT-7 v3): 44px, + and the mic, the edge alone,
            one line while you write. */}
        <CommentComposer
          key={generation}
          className="min-w-0 flex-1"
          autoFocus={openedHere}
          defaultValue={generation === 0 ? composer?.defaultValue : undefined}
          placeholder={
            composer?.placeholder ??
            (root.author.name
              ? `Reply to ${root.author.name.split(/\s+/)[0]}`
              : "Reply")
          }
          label="Reply"
          submitLabel={composer?.submitLabel ?? "Send reply"}
          onValueChange={(value) => {
            setDraft(value);
            draftNow.current = value;
            if (value) {
              composer?.onValueChange?.(value);
              return;
            }
            // The box empties just before it hands the words over: wait a beat to tell a send
            // (the host hears "" once the reply is in) from words cleared by hand.
            queueMicrotask(() => {
              if (!replying.current && !draftNow.current)
                composer?.onValueChange?.("");
            });
          }}
          onSubmit={(value) => reply(value)}
          posting={posting}
          disabled={composer?.disabled}
          maxLength={composer?.maxLength}
          maxLengthMessage={composer?.maxLengthMessage}
          hint={composer?.hint}
          handleRef={replyHandle}
          attachments={
            panel && composer?.mentions ? (
              <>
                <MentionButton
                  disabled={composer.disabled || pending}
                  onClick={() => replyHandle.current?.openMentionMenu()}
                />
                {composer.attachments}
              </>
            ) : (
              composer?.attachments
            )
          }
          addMenu={composer?.addMenu}
          mic={composer?.mic}
          mentions={composer?.mentions}
          mentionHref={composer?.mentionHref}
          mentionImage={composer?.mentionImage}
          onImageUpload={composer?.onImageUpload}
          onFileUpload={composer?.onFileUpload}
          onUploadError={composer?.onUploadError}
          onAttachFiles={composer?.onAttachFiles}
          files={composer?.files}
          onRemoveFile={composer?.onRemoveFile}
          onRetryFile={composer?.onRetryFile}
        />
      </div>
    </div>
  );

  const content = (
    <>
      {ownerRow}
      {hasHeader ? (
        <div
          data-slot="comment-thread-header"
          className={cn(
            "flex min-w-0 items-start gap-2",
            panel ? "pb-1" : plain ? "ps-9 pb-1" : "px-4 pt-3",
          )}
        >
          <div className="min-w-0 flex-1">
            {orphaned ? (
              <p
                data-slot="comment-thread-quote"
                data-orphaned=""
                className="text-sm text-muted-foreground italic"
              >
                Original text was removed
              </p>
            ) : quote ? (
              onQuoteClick ? (
                <Button
                  variant="ghost"
                  onClick={onQuoteClick}
                  data-slot="comment-thread-quote"
                  className="h-auto w-full min-w-0 justify-start rounded-none rounded-e-item border-0 border-s-2 border-border px-2 py-0.5 text-start text-sm font-normal whitespace-normal text-muted-foreground"
                >
                  <span className="line-clamp-3 min-w-0">{quote}</span>
                </Button>
              ) : (
                <blockquote
                  data-slot="comment-thread-quote"
                  className="border-s-2 border-border ps-2 text-sm text-muted-foreground"
                >
                  <span className="line-clamp-3">{quote}</span>
                </blockquote>
              )
            ) : null}
            {resolved && resolvedLine ? (
              <p
                data-slot="comment-thread-resolved"
                className="mt-1 text-xs text-muted-foreground"
              >
                {/* One sentence that wraps at its words; the badge, dot and time travel with the
                    name, so a wrap never strands "Inactive ·" or the time on a line of its own. */}
                <Check
                  aria-hidden
                  className="me-1 inline-block size-3.5 align-middle"
                />
                {resolved.by ? `Resolved by ${resolved.by.name}` : "Resolved"}
                {"\u00a0"}
                <span className="whitespace-nowrap">
                  {resolved.by?.badge ? (
                    <>
                      <PersonBadge badge={resolved.by.badge} />{" "}
                    </>
                  ) : null}
                  <span aria-hidden>·</span>{" "}
                  <RelativeTime
                    date={resolved.at}
                    mode={time === "clock" ? "auto" : "ago"}
                    now={now}
                    className="justify-start"
                  />
                </span>
              </p>
            ) : null}
          </div>
          {resolved && onReopen && !foldable ? (
            <Button
              variant="ghost"
              size="sm"
              className="-me-1"
              onClick={() => void Promise.resolve(onReopen()).catch(() => {})}
            >
              Reopen
            </Button>
          ) : null}
        </div>
      ) : null}
      {folded ? null : (
        <ul data-slot="comment-thread-comments" className="flex flex-col">
          <CommentRowContext.Provider value={variant}>
            {item(root, true, false, rowThread ? foldLine : undefined)}
            {foldLine && !rowThread ? (
              <li className={panel ? "ps-9.5" : plain ? "ps-9" : "px-3 pb-2"}>
                {foldLine}
              </li>
            ) : null}
            {rowThread ? (
              // In place, under the comment on the name's edge: the replies, then the box.
              repliesFolded ? (
                workingRow ? (
                  <li className="mt-3.5 ps-8">
                    <ul>{workingRow}</ul>
                  </li>
                ) : null
              ) : hasRepliesColumn || showReplyRow ? (
                <li data-slot="comment-thread-open" className={REPLIES_COLUMN}>
                  {hasRepliesColumn ? (
                    <ul
                      aria-label="Replies"
                      data-slot="comment-thread-replies"
                      className="flex flex-col gap-4"
                    >
                      {repliesRows}
                    </ul>
                  ) : null}
                  {showReplyRow ? replyRow : null}
                </li>
              ) : null
            ) : plain ? (
              repliesFolded ? (
                workingRow ? (
                  <li className={panel ? undefined : "mt-3 ps-9"}>
                    <ul>{workingRow}</ul>
                  </li>
                ) : null
              ) : hasRepliesColumn ? (
                <li className={panel ? undefined : "mt-3 ps-9"}>
                  <ul
                    aria-label="Replies"
                    data-slot="comment-thread-replies"
                    className={cn("flex flex-col", !panel && "gap-3")}
                  >
                    {repliesRows}
                  </ul>
                </li>
              ) : null
            ) : repliesFolded ? (
              workingRow
            ) : (
              repliesRows
            )}
          </CommentRowContext.Provider>
        </ul>
      )}
    </>
  );

  return (
    <article
      ref={card}
      data-slot="comment-thread"
      data-density={density}
      data-variant={variant}
      data-active={active ? "" : undefined}
      data-resolved={resolved ? "" : undefined}
      data-collapsed={collapsed ? "" : undefined}
      data-folded={folded ? "" : undefined}
      aria-label={`Comment by ${root.author.name}`}
      onFocus={(event) => {
        // A menu opened from a comment is outside the thread: it keeps what its comment said.
        if (event.currentTarget.contains(event.target))
          lastFocusInside.current = !!event.target.closest(
            '[data-slot="comment-item"][data-variant="reply"], [data-slot="comment-thread-reply"]',
          );
        setFocusInside(lastFocusInside.current);
        lineFocused.current = !!event.target.closest(
          '[data-slot="comment-replies-fold"]',
        );
      }}
      onBlur={(event) => {
        // Another window took the focus: it comes back to the same place.
        if (!event.relatedTarget && !document.hasFocus()) return;
        setFocusInside(false);
        lineFocused.current = false;
      }}
      onKeyDown={(event) => {
        // Back from the first reply is the line: it is there again before the focus moves.
        if (event.key === "Tab" && event.shiftKey) setFocusInside(false);
      }}
      className={cn(
        // One card: a hairline border and the light fill; its comments are rows (a descendant
        // rule beats the item's own card classes).
        plain
          ? cn("flex min-w-0 flex-col", panel && "min-h-0")
          : "flex min-w-0 flex-col overflow-hidden rounded-card border border-border bg-muted/30 text-card-foreground transition-shadow duration-quick data-active:shadow-md",
        "[&_[data-slot=comment-item]]:overflow-visible [&_[data-slot=comment-item]]:rounded-none [&_[data-slot=comment-item]]:border-x-0 [&_[data-slot=comment-item]]:border-b-0 [&_[data-slot=comment-item]]:bg-transparent [&_[data-slot=comment-item][data-variant=root]]:border-t-0",
        className,
      )}
    >
      {panel ? (
        <div
          ref={comments}
          data-slot="comment-thread-scroll"
          onScroll={onCommentsScroll}
          // Nothing to reply in and perhaps no control inside: the keyboard scrolls it by its focus.
          {...(canReply
            ? undefined
            : { tabIndex: 0, role: "group", "aria-label": "Comments" })}
          className="relative min-h-0 flex-auto scroll-fade-y overflow-y-auto overscroll-contain px-4 py-3"
        >
          {content}
        </div>
      ) : (
        content
      )}
      {showReplyRow && !rowThread ? replyRow : null}
    </article>
  );
}

/* ------------------------------------------------------------------------------------------------
 * CommentDayDivider
 * ----------------------------------------------------------------------------------------------*/

/**
 * The clock and zone day labels are computed in — or `null` while unknown. A calendar day depends
 * on the zone: without a provider's zone, labels wait for the browser's clock (after hydration),
 * so the server's render and the first client render agree.
 */
function useDayClock(nowProp: number | undefined) {
  const timeZone = useTimeZone();
  const dateFormat = useDateFormat();
  const clock = useDateTimeNow();
  if (clock === undefined && timeZone === undefined) return null;
  const now = nowProp ?? clock;
  return now === undefined ? null : { now, timeZone, dateFormat };
}

/** The calendar day an instant falls on, in the viewer's zone, as a comparable key. */
function dayKey(
  date: Date | string | number,
  now: number,
  timeZone: string | undefined,
) {
  return dayDelta(new Date(date), { now, timeZone });
}

/**
 * `CommentDayDivider` — the day label between comments posted on different days, in the middle of
 * a hairline: "Today", "Yesterday", or the long date ("Monday, 28 December"), in the viewer's zone.
 * It is a ruled `DayLine`; under it each row says only its clock.
 *
 * @example
 * <CommentDayDivider date={thread.root.createdAt} />
 */
export function CommentDayDivider({
  date,
  now,
  className,
}: {
  /** An instant on the day to name. */
  date: Date | string | number;
  /** Pin the clock (docs, tests). @default undefined */
  now?: number;
  /** Classes for the divider. @default undefined */
  className?: string;
}) {
  return (
    <DayLine
      rule
      date={date}
      now={now}
      data-slot="comment-day-divider"
      className={className}
    />
  );
}

/** How long a person's next message still joins the one above (`continuesThread`): five minutes. */
const CONTINUE_WINDOW_MS = 5 * 60_000;

const instant = (date: Date | string | number) => new Date(date).getTime();

/**
 * `continuesThread` — whether `next` reads as more of `previous` in an Activity thread: the same
 * person wrote both within five minutes, `previous` has no replies, quote or resolution, and
 * neither is deleted, a question or on its way. Its `CommentThread` takes `continued`.
 *
 * @example
 * <CommentThread variant="plain" continued={continuesThread(before, thread)} … />
 */
export function continuesThread(
  previous: CommentThreadData,
  next: CommentThreadData,
): boolean {
  const a = previous.root;
  const b = next.root;
  const who = (c: CommentData) => c.author.id ?? c.author.name;
  const open = (c: CommentData) =>
    !c.deleted && c.tone !== "question" && !c.sendState && !c.guest;
  const gap = instant(b.createdAt) - instant(a.createdAt);
  return (
    who(a) === who(b) &&
    open(a) &&
    open(b) &&
    previous.replies.length === 0 &&
    !previous.quote &&
    !previous.resolved &&
    !next.quote &&
    !next.resolved &&
    gap >= 0 &&
    gap <= CONTINUE_WINDOW_MS
  );
}

/**
 * Whether a day divider goes before item `index` — the first item, and each item posted on a
 * different calendar day from the one before it (in the order shown).
 */
function startsDay(
  dates: readonly (Date | string | number)[],
  index: number,
  now: number,
  timeZone: string | undefined,
) {
  if (index === 0) return true;
  return (
    dayKey(dates[index]!, now, timeZone) !==
    dayKey(dates[index - 1]!, now, timeZone)
  );
}

/**
 * The list's day dividers: for each index, whether a `CommentDayDivider` goes before it. Empty
 * until the clock is known (no hydration mismatch).
 *
 * @example
 * const dividers = useCommentDayDividers(threads.map((t) => t.root.createdAt));
 */
export function useCommentDayDividers(
  dates: readonly (Date | string | number)[],
  nowProp?: number,
): boolean[] {
  const day = useDayClock(nowProp);
  if (!day) return dates.map(() => false);
  return dates.map((_, i) => startsDay(dates, i, day.now, day.timeZone));
}

/* ------------------------------------------------------------------------------------------------
 * CommentList
 * ----------------------------------------------------------------------------------------------*/

/**
 * The last items a list had, while it fetches them again with none to show: they stay mounted under
 * the skeleton, so an edit or a reply being written in one is still there when they come back.
 */
function useLastWhileLoading<T extends readonly unknown[]>(
  items: T,
  loading: boolean,
): T {
  const last = React.useRef(items);
  if (items.length > 0 || !loading) last.current = items;
  return last.current;
}

/** The order `CommentList` shows comments in. */
export type CommentOrder = "oldest" | "newest";

/** Props for `CommentList`. */
export interface CommentListProps {
  /** The comments, oldest first (the list reverses them for `order="newest"`). */
  comments: CommentData[];
  /** The total, shown after the heading; defaults to the comments shown. @default comments.length */
  count?: number;
  /** The section heading (an `h2`). @default "Comments" */
  title?: string;
  /** The order shown. @default "oldest" */
  order?: CommentOrder;
  /** Called from the header's "Oldest first" / "Newest first" toggle; the toggle shows when set. @default undefined */
  onOrderChange?: (order: CommentOrder) => void;
  /**
   * The comments are loading: the skeleton shows while there are none. Comments already here stay,
   * and so do the composer and anything being written.
   * @default false
   */
  loading?: boolean;
  /** Older comments exist: they load as their edge scrolls into view. @default false */
  hasEarlier?: boolean;
  /** Load the older page. @default undefined */
  onLoadEarlier?: () => void;
  /** The older page is loading. @default false */
  loadingEarlier?: boolean;
  /** The id of the comment to tint and scroll to (from `#comment-<id>`). @default undefined */
  highlightedId?: string;
  /** Save an edit. @default undefined */
  onEdit?: CommentItemProps["onEdit"];
  /** Delete a comment. @default undefined */
  onDelete?: CommentItemProps["onDelete"];
  /** Copy a comment's link. @default undefined */
  onCopyLink?: CommentItemProps["onCopyLink"];
  /** Copy a comment's Markdown, as this reader may see it (`CommentItem`). @default undefined */
  onCopyText?: CommentItemProps["onCopyText"];
  /** Answer an agent's question with one of its choices (see `CommentItem`). @default undefined */
  onChoose?: CommentItemProps["onChoose"];
  /** Add or remove the viewer's reaction on a comment. @default undefined */
  onReactionToggle?: CommentItemProps["onReactionToggle"];
  /**
   * An edit box's text on every change, and `null` when that edit ends (see `CommentItem`).
   * @default undefined
   */
  onEditValueChange?: CommentItemProps["onEditValueChange"];
  /** The most characters an edit may hold (see `CommentItem`). @default undefined */
  maxLength?: CommentItemProps["maxLength"];
  /** What an edit box says while over `maxLength` (see `CommentItem`). @default undefined */
  maxLengthMessage?: CommentItemProps["maxLengthMessage"];
  /**
   * The comment being edited. Controlled when `onEditingIdChange` is set; otherwise it only picks
   * the comment that mounts in editing mode, and each comment keeps its own editing state.
   * @default undefined
   */
  editingId?: string | null;
  /** Called with the comment whose editing starts, and `null` when it ends. @default undefined */
  onEditingIdChange?: (id: string | null) => void;
  /**
   * The edit box's starting text for a comment whenever its editing starts (its
   * `editDefaultValue`) — an unsaved edit restored after a remount or a reopen.
   * @default undefined
   */
  editDefaultValue?: (commentId: string) => string | undefined;
  /** Replies under a comment (threads). @default undefined */
  renderReplies?: (comment: CommentData) => React.ReactNode;
  /** A comment's files, under its body (its `attachments`). @default undefined */
  renderAttachments?: (comment: CommentData) => React.ReactNode;
  /** Where a mention chip in each comment's body links (see `MarkdownView`'s `mentionHref`). @default undefined */
  mentionHref?: CommentItemProps["mentionHref"];
  /** A person mention's avatar URL in each body (see `MarkdownView`'s `mentionImage`). @default undefined */
  mentionImage?: CommentItemProps["mentionImage"];
  /** A file chip's content type by href (see `MarkdownView`'s `fileContentType`). @default undefined */
  fileContentType?: CommentItemProps["fileContentType"];
  /** How an agent's comments load images (see `CommentItem`). @default undefined */
  agentMarkdown?: CommentItemProps["agentMarkdown"];
  /** A line under an edit box, from what it holds (see `CommentItem`). @default undefined */
  editHint?: CommentItemProps["editHint"];
  /**
   * The composer — at the section's end oldest first, and right under the heading newest first
   * (where the newest comment is). @default undefined
   */
  composer?: React.ReactNode;
  /** Name the day between comments posted on different days. @default true */
  dayDividers?: boolean;
  /** A muted line shown while there are no comments; none by default (the composer is enough). @default undefined */
  emptyText?: string;
  /** Pin the relative times' clock (docs, tests). @default undefined */
  now?: number;
  /**
   * Guest mode: the list as a visitor on a public link sees it — read-only. Nothing is edited,
   * answered or reacted to (reaction pills still show), and the composer is a `CommentComposer`
   * with `guest`. Each visitor's own comment is marked by `CommentData.guest`. @default false
   */
  guest?: boolean;
  /** Quiet controls after a comment's time (see `CommentItem`'s `meta`): a moment to play from. @default undefined */
  renderMeta?: (comment: CommentData) => React.ReactNode;
  /** Classes for the section. @default undefined */
  className?: string;
}

/**
 * `CommentList` — a record's comments section: "Comments" with a count and an Oldest / Newest
 * first toggle, older pages on scroll, the comments (each a card, with a day label where the day
 * changes), and the composer — at the end oldest first, at the top newest first. A skeleton while
 * loading; with none, just the composer (or `emptyText` over it).
 *
 * @example
 * <CommentList comments={comments} order={order} onOrderChange={setOrder}
 *   onEdit={edit} onDelete={remove} onCopyLink={copy}
 *   composer={<CommentComposer onSubmit={post} />} />
 */
export function CommentList({
  comments,
  count,
  title = "Comments",
  order = "oldest",
  onOrderChange,
  loading = false,
  hasEarlier = false,
  onLoadEarlier,
  loadingEarlier = false,
  highlightedId,
  onEdit,
  onDelete,
  onCopyLink,
  onCopyText,
  onChoose,
  onReactionToggle,
  onEditValueChange,
  maxLength,
  maxLengthMessage,
  editingId,
  onEditingIdChange,
  editDefaultValue,
  renderReplies,
  renderAttachments,
  mentionHref,
  mentionImage,
  fileContentType,
  agentMarkdown,
  editHint,
  composer,
  dayDividers = true,
  emptyText,
  now,
  guest = false,
  renderMeta,
  className,
}: CommentListProps) {
  const editingProps = editingPropsFor(
    editingId,
    onEditingIdChange,
    editDefaultValue,
  );
  const headingId = React.useId();
  const total = count ?? comments.length;
  const empty = comments.length === 0;
  const firstLoad = loading && empty;
  const kept = useLastWhileLoading(comments, loading);
  const shown = order === "newest" ? [...kept].reverse() : kept;
  const dividers = useCommentDayDividers(
    shown.map((c) => c.createdAt),
    now,
  );
  // Under a divider naming an earlier day, a comment reads its clock time ("Yesterday" is said once).
  const dayClock = useDayClock(now);
  const timeOf = (createdAt: CommentData["createdAt"]) =>
    dayDividers &&
    dayClock &&
    dayKey(createdAt, dayClock.now, dayClock.timeZone) !== 0
      ? "clock"
      : "relative";

  React.useEffect(() => {
    if (!highlightedId || loading) return;
    document
      .getElementById(`comment-${highlightedId}`)
      ?.scrollIntoView({ block: "center" });
  }, [highlightedId, loading]);

  // Older comments load as their edge scrolls into view, with a skeleton card while they do.
  const loadEarlier =
    hasEarlier && onLoadEarlier ? (
      <LoadMore
        hasMore
        loading={loadingEarlier}
        onLoadMore={onLoadEarlier}
        rootMargin="160px 0px"
        skeleton={<Skeleton className="h-16 w-full rounded-card" />}
      />
    ) : null;

  return (
    <section
      data-slot="comment-list"
      data-guest={guest ? "" : undefined}
      aria-labelledby={headingId}
      aria-busy={loading || undefined}
      className={cn("flex min-w-0 flex-col gap-3", className)}
    >
      <CommentListHeader
        headingId={headingId}
        title={title}
        count={firstLoad ? 0 : total}
        order={onOrderChange && !empty ? order : undefined}
        onOrderChange={onOrderChange}
      />
      {/* One composer instance, keyed, moves between the end (oldest first) and the top (newest
          first): React moves it, so its text survives the toggle. */}
      {(order === "newest" ? ["composer", "list"] : ["list", "composer"]).map(
        (part) =>
          part === "composer" ? (
            <React.Fragment key="composer">{composer}</React.Fragment>
          ) : (
            <React.Fragment key="list">
              {firstLoad ? (
                <CommentListSkeleton composer={false} />
              ) : empty && emptyText ? (
                <p
                  data-slot="comment-list-empty"
                  className="text-sm text-muted-foreground"
                >
                  {emptyText}
                </p>
              ) : null}
              {shown.length > 0 ? (
                <>
                  {order === "oldest" && !empty ? loadEarlier : null}
                  <ul hidden={empty} className="flex flex-col gap-3">
                    {shown.map((comment, i) => (
                      <React.Fragment key={comment.id}>
                        {dayDividers && dividers[i] ? (
                          <li>
                            <CommentDayDivider
                              date={comment.createdAt}
                              now={now}
                            />
                          </li>
                        ) : null}
                        <CommentItem
                          comment={comment}
                          highlighted={comment.id === highlightedId}
                          // Guest mode is read-only: no edits, answers or reactions.
                          onEdit={guest ? undefined : onEdit}
                          onDelete={guest ? undefined : onDelete}
                          onCopyLink={onCopyLink}
                          onCopyText={onCopyText}
                          onChoose={guest ? undefined : onChoose}
                          onReactionToggle={
                            guest ? undefined : onReactionToggle
                          }
                          onEditValueChange={onEditValueChange}
                          meta={renderMeta?.(comment)}
                          {...editingProps(comment.id)}
                          maxLength={maxLength}
                          maxLengthMessage={maxLengthMessage}
                          replies={renderReplies?.(comment)}
                          attachments={renderAttachments?.(comment)}
                          mentionHref={mentionHref}
                          mentionImage={mentionImage}
                          fileContentType={fileContentType}
                          agentMarkdown={agentMarkdown}
                          editHint={editHint}
                          now={now}
                          time={timeOf(comment.createdAt)}
                        />
                      </React.Fragment>
                    ))}
                  </ul>
                  {order === "newest" && !empty ? loadEarlier : null}
                </>
              ) : null}
            </React.Fragment>
          ),
      )}
    </section>
  );
}

/**
 * `CommentListHeader` — a comments section's heading row: the title (an `h2`) with its count,
 * and the Oldest / Newest first toggle when `order` is set — for a host that lays out its own
 * threads under it.
 *
 * @example
 * <CommentListHeader headingId={id} count={total} order={order} onOrderChange={setOrder} />
 */
export function CommentListHeader({
  headingId,
  title = "Comments",
  count = 0,
  order,
  onOrderChange,
}: {
  /** The `h2`'s id, for the section's `aria-labelledby`. */
  headingId: string;
  /** The heading. @default "Comments" */
  title?: string;
  /** The total, shown after the heading when above zero. @default 0 */
  count?: number;
  /** The order shown; the toggle shows when it and `onOrderChange` are set. @default undefined */
  order?: CommentOrder;
  /** Called from the toggle. @default undefined */
  onOrderChange?: (order: CommentOrder) => void;
}) {
  return (
    <div
      data-slot="comment-list-header"
      className="flex min-h-8 items-center justify-between gap-2"
    >
      <h2
        id={headingId}
        className="flex items-center gap-2 text-base font-medium"
      >
        {title}{" "}
        {count > 0 ? (
          <span className="text-muted-foreground tabular-nums">{count}</span>
        ) : null}
      </h2>
      {order && onOrderChange ? (
        <Button
          variant="ghost"
          size="sm"
          className="-me-2 text-muted-foreground"
          onClick={() =>
            onOrderChange(order === "newest" ? "oldest" : "newest")
          }
        >
          <ArrowUpDown aria-hidden />
          {order === "newest" ? "Newest first" : "Oldest first"}
        </Button>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * CommentStream
 * ----------------------------------------------------------------------------------------------*/

/** What a `CommentStream` shows: everything, comments only, or changes only. */
export type CommentStreamFilter = "all" | "comments" | "changes";

/**
 * One entry of a `CommentStream`: a thread (a comment, or what a person logged or sent — a call,
 * a visit, an email — as a thread whose first comment's `content` is its body), or a change drawn
 * as one quiet line.
 */
export type CommentStreamEntry =
  | {
      type: "comment";
      /** The thread. Its place in the stream is its first comment's time. */
      thread: CommentThreadData;
      /** An agent still answering, or one that couldn't finish (`CommentWorkingRow`). @default undefined */
      working?: React.ReactNode;
    }
  | {
      type: "change";
      /** Stable id. */
      id: string;
      /** When it happened. */
      date: Date | string | number;
      /**
       * Who made it: their name leads the line (`ActivityEvent`'s `actor`). Leave it out when `body`
       * names them itself. @default undefined
       */
      actor?: Person | null;
      /** The small icon in the avatars' column (`ActivityKindIcon`). @default a muted dot */
      icon?: React.ReactNode;
      /** What changed, in one line ("moved the due date to 14 Dec"). */
      body: React.ReactNode;
      /** One quiet action after the words: "Undo" (`ActivityEvent`'s `action`). @default undefined */
      action?: React.ReactNode;
      /** Under the line at the words' edge: what a linked recording decided (`ActivityDecided`). @default undefined */
      under?: React.ReactNode;
    };

/** Props for `CommentStream`. */
export interface CommentStreamProps extends Omit<
  CommentThreadProps,
  | "thread"
  | "variant"
  | "density"
  | "foldReplies"
  | "repliesOpen"
  | "onRepliesOpenChange"
  | "onFootChange"
  | "working"
  | "time"
  | "className"
  | "onReply"
  | "onResolve"
  | "onReopen"
  | "onQuoteClick"
  | "active"
  | "collapsed"
  | "owner"
  | "foldResolved"
  | "replyNote"
  | "meta"
  | "onExpand"
  | "hiddenReplies"
  | "onShowReplies"
  | "onHideReplies"
  | "composer"
  | "focusReply"
  | "continued"
> {
  /** The threads and changes, oldest first. */
  entries: readonly CommentStreamEntry[];
  /** What shows; the host's All menu (`ActivityFeed`) sets it. @default "all" */
  filter?: CommentStreamFilter;
  /**
   * The order shown: `oldest` first reads like a conversation with the box at its foot; `newest`
   * first is the reader's remembered choice in the All menu. @default "oldest"
   */
  order?: "oldest" | "newest";
  /**
   * The first entry the reader hasn't seen (a thread's or a change's id): the New line goes before
   * it, oldest first (after it, newest first), and carries the day when it lands on a day's first
   * entry ("New · Today"). @default undefined
   */
  newFrom?: string;
  /** Post a reply to a thread; without it nobody can reply here. @default undefined */
  onReply?: MaybeAsync<[threadId: string, body: string]>;
  /** Resolve a thread; pass it only where the record's comments resolve. @default undefined */
  onResolve?: (threadId: string) => void | Promise<unknown>;
  /** Reopen a resolved thread. @default undefined */
  onReopen?: (threadId: string) => void | Promise<unknown>;
  /**
   * The comment someone came to answer, by id: its thread opens its reply with the caret in it
   * (`CommentThread`'s `focusReply`).
   * @default undefined
   */
  replyTo?: string;
  /**
   * The reply box's options, for every thread, or per thread (a restored draft).
   * @default undefined
   */
  replyComposer?:
    | CommentThreadProps["composer"]
    | ((threadId: string) => CommentThreadProps["composer"]);
  /**
   * Where a new comment is written: at the foot oldest first, on top newest first
   * (`CommentComposer`). A reader who may only view passes `ActivityFeedNotice` here.
   * @default undefined
   */
  composer?: React.ReactNode;
  /**
   * The stream is loading: its skeleton shows in its shape while there are no entries. Entries
   * already here stay, and so do the composer and any reply being written.
   * @default false
   */
  loading?: boolean;
  /** Older entries exist: one button at the far end shows them ("Show 14 earlier"). @default false */
  hasEarlier?: boolean;
  /** How many older entries there are, for the button's words; unknown, it reads "Show earlier". @default undefined */
  earlierCount?: number;
  /** Load the older page. @default undefined */
  onLoadEarlier?: () => void;
  /** The older page is loading. @default false */
  loadingEarlier?: boolean;
  /** The stream's accessible name. @default "Activity" */
  label?: string;
  /** The line shown when the filter leaves nothing. @default "No comments yet" ("No changes yet") */
  emptyText?: React.ReactNode;
  /** Classes for the stream. @default undefined */
  className?: string;
}

/** The thread holds this comment: its first one or a reply. */
const holdsComment = (thread: CommentThreadData, id: string | undefined) =>
  id !== undefined &&
  (thread.root.id === id || thread.replies.some((reply) => reply.id === id));

const entryDate = (entry: CommentStreamEntry) =>
  entry.type === "comment" ? entry.thread.root.createdAt : entry.date;

const entryId = (entry: CommentStreamEntry) =>
  entry.type === "comment" ? entry.thread.id : entry.id;

/**
 * `CommentStream` — a record's Activity in one column (a task's, a deal's, a project's), on two
 * left edges: each thread is a plain `CommentThread` — the face, name, clock and a quiet Reply on
 * one line, the words at the face's edge — with its replies folded to one line that opens them in
 * place on the name's edge; a change is one quiet `ActivityEvent` line, its icon in the faces'
 * column, its words on the name's edge and its clock right after them. People, agents and changes
 * stand 24px apart, changes in a run 12px, and a person's next message within five minutes adds
 * only its words, 6px down (`continuesThread`). A run of changes folds (`ActivityEventFold`): on an
 * earlier day from three, whole; on the latest day from five, all but its first two and last two.
 * Day labels and New sit in the middle of a hairline, 36px above and 20px below; New joins the day
 * it lands on ("New · Today"). Older entries wait behind "Show 14 earlier". Oldest first, with the
 * box at the foot, 28px under the last entry.
 *
 * @example
 * <CommentStream
 *   entries={entries}
 *   filter={filter}
 *   newFrom={firstUnreadId}
 *   viewer={me}
 *   onReply={(threadId, body) => reply(threadId, body)}
 *   composer={<CommentComposer onSubmit={post} />}
 * />
 */
export function CommentStream({
  entries,
  filter = "all",
  order = "oldest",
  newFrom,
  onReply,
  onResolve,
  onReopen,
  replyTo,
  replyComposer,
  composer,
  loading = false,
  hasEarlier = false,
  earlierCount,
  onLoadEarlier,
  loadingEarlier = false,
  label = "Activity",
  emptyText,
  highlightedId,
  now,
  className,
  ...thread
}: CommentStreamProps) {
  // The changes of every run the reader opened: a run that gains a change stays open.
  const [openRuns, setOpenRuns] = React.useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const kept = useLastWhileLoading(entries, loading);
  const firstLoad = loading && entries.length === 0;
  const filtered = kept.filter(
    (entry) =>
      filter === "all" ||
      (filter === "comments") === (entry.type === "comment"),
  );
  const shown = order === "newest" ? [...filtered].reverse() : filtered;
  const nothing = entries.length === 0 || shown.length === 0;
  // Threads once shown stay mounted under Changes, hidden, so the reply being written in one is
  // there again on the way back.
  const [threadsShown, setThreadsShown] = React.useState(filter !== "changes");
  if (!threadsShown && filter !== "changes") setThreadsShown(true);
  const all = order === "newest" ? [...kept].reverse() : kept;
  const mounted = filter === "changes" && threadsShown ? all : shown;
  const dividers = useCommentDayDividers(shown.map(entryDate), now);
  React.useEffect(() => {
    if (!highlightedId || loading) return;
    document
      .getElementById(`comment-${highlightedId}`)
      ?.scrollIntoView({ block: "center" });
  }, [highlightedId, loading]);
  // What is new: `newFrom` and everything after it, also when the filter hides `newFrom` itself.
  // Oldest first the New line stands before the first new entry shown; newest first, between the
  // new entries above and the first read one below.
  const newStart =
    newFrom === undefined ? -1 : kept.findIndex((e) => entryId(e) === newFrom);
  const fresh = new Set(
    newStart < 0 ? [] : kept.slice(newStart).map((e) => entryId(e)),
  );
  const isNew = (e: CommentStreamEntry) => fresh.has(entryId(e));
  const newBefore =
    fresh.size === 0
      ? -1
      : order === "newest"
        ? shown.findIndex((e, i) => i > 0 && !isNew(e) && isNew(shown[i - 1]!))
        : shown.findIndex(isNew);
  const showEarlier = !nothing && hasEarlier && !!onLoadEarlier;
  const EarlierIcon = order === "newest" ? ArrowDown : ArrowUp;
  const earlier = showEarlier ? (
    <div
      data-slot="comment-stream-earlier"
      className={cn("flex justify-center", order === "newest" && "mt-6")}
    >
      <Button
        variant="outline"
        size="sm"
        loading={loadingEarlier}
        onClick={onLoadEarlier}
        className="gap-1.5 rounded-capsule capsule-scope px-3 text-small font-medium text-muted-foreground"
      >
        <EarlierIcon aria-hidden className="size-3.5" />
        {earlierCount ? `Show ${earlierCount} earlier` : "Show earlier"}
      </Button>
    </div>
  ) : null;
  // A day or New line parts the entry from the one before it.
  const parted = (i: number) => i === newBefore || !!dividers[i];
  // Runs of changes with no line between them. On an earlier day a run of three or more folds to
  // one line ("4 changes by Vikram Nair"); on the latest day one of five or more keeps its first
  // two and last two, the rest folded between them ("3 more changes by Asha Rao and Scout").
  // Opened, the fold line stays in its place and reads "Show fewer changes" (the focus stays on it).
  const folds = new Map<
    number,
    {
      fold: CommentStreamEntry[];
      ids: string[];
      whole: boolean;
      key: string;
      open: boolean;
    } | null
  >();
  for (let a = 0; a < shown.length;) {
    if (shown[a]!.type !== "change") {
      a++;
      continue;
    }
    let b = a;
    while (
      b + 1 < shown.length &&
      shown[b + 1]!.type === "change" &&
      !parted(b + 1)
    )
      b++;
    const run = shown.slice(a, b + 1);
    const ids = run.map(entryId);
    const open = ids.some((id) => openRuns.has(id));
    // Opened, keyed by a change it already had: one that joins it doesn't remount its line.
    const key = (open && ids.find((id) => openRuns.has(id))) || ids[0]!;
    const latestDay =
      order === "oldest"
        ? !dividers.slice(a + 1).some(Boolean)
        : !dividers.slice(1, a + 1).some(Boolean);
    const whole = !latestDay && run.length >= 3;
    if (whole || (latestDay && run.length >= 5)) {
      const from = whole ? a : a + 2;
      const to = whole ? b : b - 2;
      folds.set(from, {
        fold: run.slice(from - a, to - a + 1),
        ids,
        whole,
        key,
        open,
      });
      if (!open) for (let j = from + 1; j <= to; j++) folds.set(j, null);
    }
    a = b + 1;
  }

  const list = (
    <>
      {firstLoad ? (
        <CommentStreamSkeleton />
      ) : nothing ? (
        <p
          data-slot="comment-stream-empty"
          className="text-sm text-muted-foreground"
        >
          {emptyText ??
            (filter === "changes" ? "No changes yet" : "No comments yet")}
        </p>
      ) : null}
      {mounted.length > 0 ? (
        <div hidden={nothing} className="flex min-w-0 flex-col">
          {order === "oldest" ? earlier : null}
          <ul data-slot="comment-stream-list" className="flex min-w-0 flex-col">
            {mounted.map((entry) => {
              const i = shown.indexOf(entry);
              const before = i > 0 ? shown[i - 1] : undefined;
              const date = entryDate(entry);
              // One line parts a day or marks what is new. Oldest first, New on a day's first
              // entry carries that day; newest first the entry under New is a read one, so its
              // day keeps its own line under New.
              const separator =
                i >= 0 && i === newBefore ? (
                  order === "oldest" ? (
                    <NewLine
                      date={dividers[i] ? date : undefined}
                      now={now}
                      className="mb-5"
                    />
                  ) : (
                    <>
                      <NewLine now={now} className="mb-5" />
                      {dividers[i] ? (
                        <CommentDayDivider
                          date={date}
                          now={now}
                          className="mt-9 mb-5"
                        />
                      ) : null}
                    </>
                  )
                ) : i >= 0 && dividers[i] ? (
                  <CommentDayDivider date={date} now={now} className="mb-5" />
                ) : null;
              // Oldest first only: a later message joins the one above it, never the reverse.
              const continued =
                !separator &&
                order === "oldest" &&
                entry.type === "comment" &&
                before?.type === "comment" &&
                !before.working &&
                continuesThread(before.thread, entry.thread);
              // 36 above a day or New line (20 below it), 6 for the same person's next words, 12
              // inside a run of changes, 24 between everything else; 20 under the heading.
              const gap =
                i <= 0
                  ? showEarlier && order === "oldest"
                    ? separator
                      ? "mt-9"
                      : "mt-6"
                    : "mt-2"
                  : separator
                    ? "mt-9"
                    : continued
                      ? "mt-1.5"
                      : entry.type === "change" && before?.type === "change"
                        ? "mt-3"
                        : "mt-6";
              if (entry.type === "change") {
                const run = i >= 0 ? folds.get(i) : undefined;
                // Folded away: its run's one line stands in its place.
                if (run === null) return null;
                const change = (
                  <li key={`change-${entry.id}`} className={run ? "mt-3" : gap}>
                    {run ? null : separator}
                    <ActivityEvent
                      id={entry.id}
                      actor={entry.actor}
                      icon={entry.icon}
                      date={entry.date}
                      now={now}
                      time="clock"
                      action={entry.action}
                    >
                      {entry.body}
                    </ActivityEvent>
                    {entry.under != null ? (
                      <div
                        data-slot="comment-stream-under"
                        className="ms-8 mt-1.5"
                      >
                        {entry.under}
                      </div>
                    ) : null}
                  </li>
                );
                if (!run) return change;
                // The run's line, then (opened) its changes: one key, so the line is never remounted.
                return (
                  <React.Fragment key={`run-${run.key}`}>
                    <li key="fold" className={gap}>
                      {separator}
                      <ActivityEventFold
                        count={run.fold.length}
                        more={!run.whole}
                        people={run.fold.map((e) =>
                          e.type === "change" ? e.actor : null,
                        )}
                        open={run.open}
                        onToggle={() =>
                          setOpenRuns((was) => {
                            const next = new Set(was);
                            for (const id of run.ids)
                              if (run.open) next.delete(id);
                              else next.add(id);
                            return next;
                          })
                        }
                      />
                    </li>
                    {run.open ? change : null}
                  </React.Fragment>
                );
              }
              const { id } = entry.thread;
              return (
                <li key={`comment-${id}`} hidden={i === -1} className={gap}>
                  {separator}
                  <CommentThread
                    {...thread}
                    thread={entry.thread}
                    variant="plain"
                    density="compact"
                    foldReplies
                    continued={continued}
                    time="clock"
                    now={now}
                    highlightedId={highlightedId}
                    focusReply={holdsComment(entry.thread, replyTo)}
                    working={entry.working}
                    onReply={onReply ? (body) => onReply(id, body) : undefined}
                    onResolve={onResolve ? () => onResolve(id) : undefined}
                    onReopen={onReopen ? () => onReopen(id) : undefined}
                    composer={
                      typeof replyComposer === "function"
                        ? replyComposer(id)
                        : replyComposer
                    }
                  />
                </li>
              );
            })}
          </ul>
          {order === "newest" ? earlier : null}
        </div>
      ) : null}
    </>
  );

  return (
    <section
      data-slot="comment-stream"
      data-filter={filter}
      data-order={order}
      aria-label={label}
      aria-busy={loading || undefined}
      className={cn("flex min-w-0 flex-col gap-7", className)}
    >
      {/* One box, keyed, moves between the foot (oldest first) and the top (newest first): React
          moves it, so its words survive the change. */}
      {(order === "newest" ? ["composer", "list"] : ["list", "composer"]).map(
        (part) => (
          <React.Fragment key={part}>
            {part === "composer" ? composer : list}
          </React.Fragment>
        ),
      )}
    </section>
  );
}

/**
 * `CommentStreamSkeleton` — a stream's placeholder in its shape: per row the face and the name on
 * one 24px line, and a line of words under it at the face's edge, 20px apart. Hidden from assistive
 * technology.
 *
 * @example <CommentStreamSkeleton rows={2} />
 */
export function CommentStreamSkeleton({
  rows = 3,
}: {
  /** How many comments to draw. @default 3 */
  rows?: number;
}) {
  // One placeholder for an Activity, however it is put together.
  return <ActivityFeedSkeleton rows={rows} />;
}

/**
 * `CommentThreadSkeleton` — one placeholder thread card, in its real shape: the author line and
 * two lines of text — for a list loading more threads (a `LoadMore` skeleton). Hidden from
 * assistive technology. @example <LoadMore skeleton={<CommentThreadSkeleton />} … />
 */
export function CommentThreadSkeleton() {
  return (
    <div
      aria-hidden
      data-slot="comment-thread-skeleton"
      className="flex flex-col gap-1 rounded-card border border-border px-4 py-3"
    >
      <div className="flex h-6 items-center gap-2">
        <Skeleton className="size-5 shrink-0 rounded-full" />
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="h-3 w-10" />
      </div>
      <div className="flex flex-col gap-1.5 py-1">
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-2/3" />
      </div>
    </div>
  );
}

/**
 * `CommentListSkeleton` — two placeholder thread cards and the composer's card while comments
 * load, in their real shapes. @example <CommentListSkeleton />
 */
export function CommentListSkeleton({
  composer = true,
}: {
  /** The composer's place at the end; `false` where the real composer shows. @default true */
  composer?: boolean;
}) {
  return (
    <div
      aria-hidden
      data-slot="comment-list-skeleton"
      className="flex flex-col gap-3"
    >
      <CommentThreadSkeleton />
      <CommentThreadSkeleton />
      {composer ? (
        <div className="flex flex-col rounded-card border border-border px-4 pt-3 pb-2">
          <Skeleton className="h-3.5 w-32" />
          <div className="flex justify-end gap-1 pt-5">
            <Skeleton className="size-6 rounded-segment" />
            <Skeleton className="size-6 rounded-segment" />
          </div>
        </div>
      ) : null}
    </div>
  );
}
