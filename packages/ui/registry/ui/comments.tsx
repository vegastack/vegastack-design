// @vegastack comments@0.196.0 sha256-RZd9RHAshUC2UH3xxeeatXIatxJmBb5in5D8i59+qEM=

"use client";

import * as React from "react";
import { dayDelta, formatDate, formatTooltip } from "@/lib/date-time";
import {
  ArrowUp,
  ArrowUpDown,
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
} from "lucide-react";
import { cn, mergeRefs } from "@vegastack/design";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { composerSurfaceVariants } from "@/lib/composer-surface";
import { Input } from "@/components/ui/input";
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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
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
 * the body. `CommentComposer` is a bordered card: the text on top and a toolbar row (attach, a
 * ↑ send icon button) under it; Cmd/Ctrl+Enter sends and files drop onto it. `CommentList` is the
 * section: "Comments N", an Oldest / Newest first toggle, day dividers, older pages on scroll, and the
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
   * A visitor wrote it from a public link (guest mode): "Guest" after the name, and the body is
   * shown as the plain text it was typed — a visitor's words are untrusted, so no Markdown, links
   * or mentions. It takes no edit or reply; delete still shows with `canDelete`. @default false
   */
  guest?: boolean;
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

/** A plain thread's avatar: 24px, the column its replies and the stream's changes line up on. */
const PLAIN_AVATAR = "data-[size=sm]:size-6";

/** Where a reply was started, for focus to return to: Reply, or the ⋯ that holds it on touch. */
const REPLY_FROM = '[data-slot="comment-reply"],[data-slot="comment-actions"]';

/** The hover actions (resolve, add reaction, ⋯): shown on hover or focus inside the comment, while their
 * popup is open, and always on a coarse pointer, where there is no hover. */
const HOVER_ACTION =
  "opacity-0 transition-opacity duration-instant group-hover/comment:opacity-100 group-focus-within/comment:opacity-100 focus-visible:opacity-100 data-popup-open:opacity-100 pointer-coarse:opacity-100";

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
   * `null` when editing ends (the save succeeded, or Cancel/Escape) — e.g. to guard an unsaved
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
   * How the header time reads: `relative` ("2h", "Yesterday") or `clock` ("4:12 PM") under a day
   * divider that already names its day, so the day isn't said twice (like `ActivityEvent`).
   * @default "relative"
   */
  time?: "relative" | "clock";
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
  /** Classes for the item. @default undefined */
  className?: string;
}

/**
 * True inside a thread card or a replies list: there a comment is a row of that card, not a
 * resting surface of its own, so it draws no surface edge (BRD-14) — the edge would read as a
 * second box inside the card and double every hairline between rows.
 */
const CommentRowContext = React.createContext<false | "card" | "plain">(false);

/**
 * `CommentItem` — one comment: a header row (avatar, name and badge, relative time, "(edited)")
 * with hover actions at its end (✓ Resolve with `onResolve`, add reaction, and a ⋯ menu — Reply on
 * a touch screen, Copy link, Copy text, Edit, Delete — for what the viewer may do), then the
 * Markdown body, its files and its reaction pills. Edit turns the body into a compact box and the header actions into ✕ Cancel and
 * ✓ Save (disabled while empty or unchanged); Cmd/Ctrl+Enter saves and Escape cancels. Delete is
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
  className,
}: CommentItemProps) {
  const [editingState, setEditingState] = React.useState(editingProp ?? false);
  // A visitor's comment (guest mode) is never edited, replied to or copied as Markdown.
  const guest = comment.guest === true;
  const asRow = React.useContext(CommentRowContext);
  const plain = asRow === "plain";
  const canEditThis =
    !!onEdit && !!comment.canEdit && !comment.deleted && !guest;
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
  const inUse = editing || choosing !== null || deleting || error !== null;
  React.useLayoutEffect(
    () => (inUse ? holdReplies?.() : undefined),
    [inUse, holdReplies],
  );
  const reactions = comment.reactions?.filter((r) => r.count > 0) ?? [];
  const toggleReaction = onReactionToggle
    ? (emoji: string) => onReactionToggle(comment.id, emoji)
    : undefined;
  const canReact = !!toggleReaction && !comment.deleted && !editing;
  const unchanged = postable(draft).trim() === comment.body.trim();
  const overLimit = editing
    ? overLimitMessage(draft, maxLength, maxLengthMessage)
    : null;
  const shownError = error ?? overLimit;
  const errorId = React.useId();
  const editHintId = React.useId();
  const editNote = editing ? editHint?.(draft) : null;

  const save = async (value: string) => {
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
  /** The menu's item moved focus on (the reply box, the emoji picker): the ⋯ doesn't take it back. */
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
  const canReplyAction =
    !!onReply && replyAction && !editing && !guest && !quiet;
  const canResolve = !!onResolve && !editing;
  const canReply =
    !!onReply && coarse && !guest && (replyAction ? quiet : !comment.deleted);
  const canCopy = !!onCopyLink && !comment.deleted;
  const canCopyText = !!onCopyText && !comment.deleted && !!comment.body.trim();
  /** Text that only a selection can copy; a photo alone or a deleted comment has none. */
  const selectable =
    !canCopyText &&
    !comment.deleted &&
    !!(comment.body.trim() || comment.content);
  // Copy text is a copy, not a save: the body as this reader may see it (Text Edit › Restricted mentions).
  const chipResolver = useInlineChipResolver();
  const canDeleteThis = !!onDelete && !!comment.canDelete && !comment.deleted;
  const hasShare = canReply || canCopy || canCopyText;
  const hasMenu =
    (hasShare ||
      canEditThis ||
      canDeleteThis ||
      (quiet && (canReact || canResolve))) &&
    !editing;

  const menu = hasMenu ? (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            data-slot="comment-actions"
            aria-label={`Actions for comment by ${author.name}`}
            className={cn("text-muted-foreground", HOVER_ACTION)}
          />
        }
      >
        <Ellipsis aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        data-slot="comment-actions-content"
        className="w-auto min-w-0 whitespace-nowrap"
        // Only where an item may keep focus: any function here overrides Base UI's own rule, which
        // leaves focus with a field the menu's item opened.
        finalFocus={
          quiet
            ? () => {
                const back = !leavingMenu.current;
                leavingMenu.current = false;
                return back;
              }
            : undefined
        }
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
        {quiet && canResolve ? (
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
          <DropdownMenuItem onClick={() => setEditing(true)}>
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
        quiet ? "absolute end-7" : HOVER_ACTION,
      )}
    />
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
          // A plain thread sits flush with the text around it; its highlight reaches 8px past.
          plain ? "-mx-2 px-2 py-1" : "m-1.25 px-3 py-2",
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
        <div
          data-slot="comment-header"
          // Pinned to the first line: when the badge and time wrap under the name, the avatar and
          // the actions stay level with the name (C1), not centred on the two-line block. The avatar
          // (20px, an agent's face 24px) is centred in a box the height of the name's 24px line.
          className={cn(
            "flex min-h-6 min-w-0 items-start",
            plain ? "gap-3" : "gap-2",
          )}
        >
          <span
            data-slot="comment-avatar"
            className="flex h-6 shrink-0 items-center"
          >
            <PersonAvatar
              person={author}
              className={plain && variant === "root" ? PLAIN_AVATAR : AVATAR}
            />
          </span>
          {/* The row wraps, so the name keeps its own width and the badge and time drop to their own line when they
              don't fit beside it; the name ends in an ellipsis only when it alone is wider than the row. */}
          <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2">
            <PersonName
              person={author}
              className={cn(
                "-my-0.5 flex max-w-full min-w-0 items-center gap-2 py-1 text-sm [&>[data-slot=agent-name-for]]:-ms-2 [&>[data-slot=agent-name-for]]:whitespace-nowrap font-medium text-foreground [&>[data-slot^=name-card]]:min-w-0 [&>[data-slot^=name-card]]:truncate",
                plain && variant === "root" && "font-semibold",
              )}
            />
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
            <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
              {time === "clock" ? (
                <DateTime
                  date={comment.createdAt}
                  variant="time"
                  options={now !== undefined ? { now } : undefined}
                />
              ) : (
                <RelativeTime date={comment.createdAt} now={now} />
              )}
              {comment.editedAt && !comment.deleted ? (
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
                    (edited)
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
                <TooltipContent>Cancel · Esc</TooltipContent>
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
          ) : menu || canReact || canReplyAction || canResolve ? (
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
            every body of a plain thread does (24px + 12px, a reply's 20px + 12px). */}
        <div
          data-slot="comment-body"
          className={cn(
            "flex min-w-0 flex-col gap-1.5",
            plain
              ? cn("mt-0.5", variant === "root" ? "ps-9" : "ps-8")
              : "mt-1 in-data-[variant=reply]:ps-7 in-data-[slot=comment-replies]:ps-7",
            quiet &&
              cn(
                "[&_a]:[-webkit-touch-callout:default]",
                (selectable || mouseOver) &&
                  "select-text [-webkit-touch-callout:default]",
              ),
          )}
        >
          {comment.deleted ? (
            <p className="text-sm text-muted-foreground italic">
              This comment was deleted.
            </p>
          ) : editing ? (
            <>
              <CommentBox
                layout="edit"
                autoFocus
                label="Edit comment"
                defaultValue={editStart}
                onValueChange={(value) => {
                  setDraft(value);
                  onEditValueChange?.(comment.id, value);
                }}
                onSubmit={(value) => void save(value)}
                onRevert={cancel}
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
          ) : comment.content != null ? (
            <div
              data-slot="comment-content"
              className={cn(
                "min-w-0 wrap-anywhere",
                plain ? "text-chat" : "text-sm",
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
                plain ? "text-chat" : "text-sm",
              )}
            >
              {comment.body}
            </p>
          ) : comment.body.trim() ? (
            // A posted comment's images open in the `FileViewer`.
            <ImageViewerScope>
              <MarkdownView
                className={plain ? "text-chat" : "text-sm"}
                mentionHref={mentionHref}
                mentionImage={mentionImage}
                fileContentType={fileContentType}
                // A pasted address shows as its site's chip, as in chat and every other surface.
                linkChips
                // An agent's words may not match where its links go, and its Markdown must not
                // fetch anything for the reader on its own.
                {...(agentWritten
                  ? { ...agentMarkdown, untrusted: true, showLinkDomains: true }
                  : null)}
              >
                {comment.body}
              </MarkdownView>
            </ImageViewerScope>
          ) : null}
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
            <div data-slot="comment-attachments" className="min-w-0">
              {attachments}
            </div>
          ) : null}
          {!comment.deleted && !editing && reactions.length > 0 ? (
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
 * `CommentMedia` — a wrapping row of rounded image previews, each at most 200px tall in its own
 * aspect ratio; a click opens the `FileViewer`. A comment's posted images and a draft's pasted or
 * picked ones look the same (the draft's dim under a spinner while they upload, with a × to take
 * them off). Other files stay `Attachment` cards beside it.
 *
 * @example
 * <AttachmentPreview>
 *   <CommentMedia items={images} />
 *   <AttachmentGroup>{otherCards}</AttachmentGroup>
 * </AttachmentPreview>
 */
export function CommentMedia({
  items,
  className,
}: {
  items: readonly CommentMediaItem[];
  /** Classes for the row. @default undefined */
  className?: string;
}) {
  if (items.length === 0) return null;
  return (
    <div
      role="list"
      data-slot="comment-media"
      className={cn("flex min-w-0 flex-wrap gap-1.5", className)}
    >
      {items.map((item) => {
        const busy = item.state === "uploading" || item.state === "processing";
        return (
          <Attachment
            key={item.key}
            role="listitem"
            file={item.file}
            state={item.state ?? "done"}
            data-slot="comment-media-item"
            className="max-w-full overflow-hidden rounded-block border-border bg-transparent p-0 has-[>a,>button]:hover:not-focus-visible:bg-none"
          >
            <img
              src={item.src}
              alt={item.name}
              width={item.width ?? undefined}
              height={item.height ?? undefined}
              loading="lazy"
              decoding="async"
              className={cn(
                "block h-auto max-h-50 w-auto max-w-full object-contain",
                busy && "opacity-60",
              )}
            />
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
 * CommentBox — the editor box the composer, the reply row and in-place edit share
 * ----------------------------------------------------------------------------------------------*/

/** Focus the editable surface inside `root`, retrying for a few frames while the editor mounts. */
function focusEditor(root: HTMLElement | null, tries = 10) {
  const surface = root?.querySelector<HTMLElement>("[contenteditable=true]");
  if (surface) surface.focus();
  else if (root && tries > 0)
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
   * `card` — a record's new comment: a bordered card, the text on top (two lines at rest) and a
   * toolbar row under it with attach and Send at its end. `inline` — a thread's reply row: no
   * border or fill, one line, attach and Send at the line's end. `edit` — in-place editing: an
   * `Input`-like box with no controls (the comment's header holds ✕ and ✓).
   */
  layout: "card" | "inline" | "edit";
  /** `card` only: `sm` pads the card 12/8 instead of 16/12 — a comment margin's or popover's. */
  size?: "default" | "sm";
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
  /** Inside the box under the text: the draft's attached files (cards with their upload progress). */
  files?: React.ReactNode;
  /** How many uploads into the text are still pending (`TextEdit`'s `onPendingUploadsChange`). */
  onPendingUploadsChange?: (count: number) => void;
  /** Files were picked with the attach button (even while the editor is still loading). */
  onPick?: () => void;
  /** The editor's handle — the host checks `pendingUploads()` before it sends. */
  handleRef?: React.RefObject<TextEditHandle | null>;
  /** Plain text only (a guest): no slash commands, mentions or uploads. */
  plain?: boolean;
}

function CommentBox({
  layout,
  size = "default",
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
  onPick,
  handleRef,
  plain = false,
}: CommentBoxProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const ownHandle = React.useRef<TextEditHandle>(null);
  const handle = handleRef ?? ownHandle;
  React.useEffect(() => {
    if (autoFocus) focusEditor(ref.current);
  }, [autoFocus]);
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
            <input
              ref={fileInput}
              type="file"
              multiple
              hidden
              tabIndex={-1}
              aria-hidden
              // The editor's rules: images only unless any file may upload.
              accept={onFileUpload || onAttachFiles ? undefined : "image/*"}
              onChange={(event) => {
                const picked = Array.from(event.currentTarget.files ?? []);
                event.currentTarget.value = "";
                if (!picked.length) return;
                if (onAttachFiles) onAttachFiles(picked);
                else handle.current?.uploadFiles(picked);
                onPick?.();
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
    slashCommands: plain ? [] : TEXT_EDIT_COMPACT_SLASH_COMMANDS,
    slashHint: false,
    defaultValue,
    placeholder,
    "aria-label": label,
    onValueChange,
    onSubmit,
    onRevert,
    // Escape never throws away an unsent comment or reply; editing a posted one reverts.
    escapeBehavior: layout === "edit" ? ("revert" as const) : ("blur" as const),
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
      {layout === "card" ? (
        // The text on top, then the draft's files, then the toolbar row (attach, Send).
        <TextEdit
          {...shared}
          variant="boxed"
          className={cn(
            size === "sm" ? "px-3 pt-2 pb-1.5" : "px-4 pt-3 pb-2",
            // The one composer surface (`Composer`'s): `surface` at rest, `raised` with the
            // grain and the presence glow while focused.
            composerSurfaceVariants(),
          )}
          // Two 20px lines at rest; about twelve before it scrolls inside.
          minHeight="2.5rem"
          maxHeight="15rem"
        >
          {files ? (
            <div data-slot="comment-box-files" className="pt-1.5">
              {files}
            </div>
          ) : null}
          <div
            data-slot="comment-box-toolbar"
            className="flex items-center justify-end pt-1.5"
          >
            {controls}
          </div>
        </TextEdit>
      ) : (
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
      )}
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

/**
 * The ↑ send icon button (`rounded-icon`). Disabled (nothing to send) it turns into a quiet grey square with a
 * full-strength muted arrow rather than a half-transparent primary one, so it still reads clearly.
 */
function SendButton({
  label,
  disabled,
  loading,
  onClick,
  ...props
}: {
  label: string;
  disabled: boolean;
  loading?: boolean;
  onClick: () => void;
} & Omit<React.ComponentProps<typeof Button>, "onClick" | "disabled">) {
  const idle = disabled && !loading;
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            size="icon-xs"
            variant={idle ? "secondary" : "default"}
            aria-label={label}
            loading={loading}
            disabled={disabled}
            onClick={onClick}
            {...props}
            className={cn(
              "data-disabled:not-data-loading:opacity-100 data-disabled:not-data-loading:text-muted-foreground",
              TOUCH_TARGET,
            )}
          />
        }
      >
        <ArrowUp aria-hidden />
      </TooltipTrigger>
      <TooltipContent>
        {label} · {submitShortcut()}
      </TooltipContent>
    </Tooltip>
  );
}

/* ------------------------------------------------------------------------------------------------
 * CommentComposer
 * ----------------------------------------------------------------------------------------------*/

/** Props for `CommentComposer`. */
export interface CommentComposerProps {
  /** Post the Markdown; the editor clears when it resolves and keeps the text when it rejects. */
  onSubmit: MaybeAsync<[body: string]>;
  /**
   * The editor's starting text on mount — e.g. a restored draft; Send is enabled while it is
   * non-empty. After a successful post the box starts empty. @default undefined
   */
  defaultValue?: string;
  /** Placeholder in the empty editor. @default "Add a comment…" ("Write a reply…" while `replyingTo`) */
  placeholder?: string;
  /** Accessible name of the round send button. @default "Send comment" ("Send reply" while `replyingTo`) */
  submitLabel?: string;
  /**
   * Extra controls on the toolbar row, before the attach and send buttons. The attach (paperclip)
   * button itself shows whenever `onImageUpload`, `onFileUpload` or `onAttachFiles` is set.
   * @default undefined
   */
  attachments?: React.ReactNode;
  /**
   * The comment being replied to: a "Replying to `name` ×" line shows over the box and the
   * placeholder becomes "Write a reply…". × or Escape calls `onCancelReply`; the text stays.
   * @default undefined
   */
  replyingTo?: { name: string } | null;
  /** Called from the "Replying to" line's × and from Escape while replying. @default undefined */
  onCancelReply?: () => void;
  /** Focus the editor when the composer mounts. @default false */
  autoFocus?: boolean;
  /** Mark the composer busy (controlled; otherwise it follows `onSubmit`'s promise). @default undefined */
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
  /** `@` mentions in the editor (see `TextEdit`'s `mentions`). @default undefined */
  mentions?: TextEditProps["mentions"];
  /** Where a mention chip links (see `TextEdit`'s `mentionHref`). @default undefined */
  mentionHref?: TextEditProps["mentionHref"];
  /** Upload a pasted or dropped image (see `TextEdit`'s `onImageUpload`). @default undefined */
  onImageUpload?: TextEditProps["onImageUpload"];
  /** Upload any other file, inserted as a link (see `TextEdit`'s `onFileUpload`). @default undefined */
  onFileUpload?: TextEditProps["onFileUpload"];
  /** Called when an upload rejects. @default undefined */
  onUploadError?: TextEditProps["onUploadError"];
  /** A person mention's avatar URL (see `TextEdit`'s `mentionImage`). @default undefined */
  mentionImage?: TextEditProps["mentionImage"];
  /**
   * Files picked with the attach button, pasted or dropped onto the box go here instead of into
   * the text — for a comment whose files show as cards under its body. Shows the attach button on
   * its own, and "Drop files to attach" while files are dragged over the box. @default undefined
   */
  onAttachFiles?: (files: File[]) => void;
  /** Inside the box under the text: the draft's attached files, e.g. cards with their upload progress. @default undefined */
  files?: React.ReactNode;
  /** The draft carries files (`files`): Send is enabled and posts with no text. @default false */
  hasFiles?: boolean;
  /**
   * At rest, one quiet line ("Add a comment…") instead of the card: a click, a tap or Enter opens
   * the card with the caret in it, and it folds back to the line once it is empty and left — a
   * press elsewhere, focus moving on, Escape, or a comment sent. For a page's own comments under
   * its text, where an open card would weigh more than the text. The line is the same card, one
   * line tall, so a page's comments and a task's read as one composer — use it on every record's
   * comments (a page's, a task's, a company's); leave it off where the composer is the point (a
   * new thread in a comment margin). `autoFocus` or a restored draft starts it open. @default false
   */
  compact?: boolean;
  /**
   * Who is writing: their face leads the resting line of a `compact` composer. The open card has no
   * face. @default undefined
   */
  viewer?: Pick<Person, "name" | "email" | "image" | "hue">;
  /**
   * The card's padding: `default` (16/12) under a record, `sm` (12/8) beside a document — a new
   * thread in a comment margin or popover, where the composer IS the card (put nothing around
   * it: the box draws the one border). @default "default"
   */
  size?: "default" | "sm";
  /**
   * A row over the box, inside the open composer: what goes with the text (an update's health,
   * `HealthPicker`). With `compact` it shows once the line opens, and using it keeps the composer
   * open. @default undefined
   */
  lead?: React.ReactNode;
  /**
   * How the draft is sent: `icon` — the round ↑; `text` — a button that says `submitLabel`, with a
   * Cancel beside it while `compact` (Cancel throws the draft away and folds the composer). For a
   * post people are told about, where the words matter. @default "icon"
   */
  submitVariant?: "icon" | "text";
  /** Called when Cancel throws the draft away — reset what `lead` holds. @default undefined */
  onCancel?: () => void;
  /**
   * A quiet line under the box (12px, muted) — what the draft will do, say "@Asha can't see this
   * page yet". Not an error (that is `error`). @default undefined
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
   * An inline "Your name" field over the box while `name` is empty, called with the trimmed name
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

/**
 * `CommentComposer` — a bordered card holding a Markdown editor that grows with its text (two
 * lines at rest, about twelve before it scrolls inside), the draft's files under it, and a toolbar
 * row with the attach button and an ↑ send icon button at its end, disabled while the box is
 * empty; Cmd/Ctrl+Enter sends too. Files dragged over it show "Drop files to attach".
 *
 * @example
 * <CommentComposer onSubmit={(body) => postComment(taskId, body)} />
 */
export function CommentComposer({
  onSubmit,
  defaultValue,
  placeholder,
  submitLabel,
  attachments,
  replyingTo,
  onCancelReply,
  autoFocus = false,
  posting: postingProp,
  error: errorProp,
  maxLength,
  maxLengthMessage,
  disabled = false,
  onValueChange,
  mentions,
  mentionHref,
  onImageUpload,
  onFileUpload,
  onUploadError,
  mentionImage,
  onAttachFiles,
  files,
  hasFiles = false,
  compact = false,
  viewer,
  size = "default",
  lead,
  submitVariant = "icon",
  onCancel,
  hint,
  guest,
  className,
}: CommentComposerProps) {
  const [generation, setGeneration] = React.useState(0);
  const [pending, setPending] = React.useState(false);
  const [errorState, setErrorState] = React.useState<string | null>(null);
  const [body, setBody] = React.useState(defaultValue ?? "");
  const posting = postingProp ?? pending;
  const overLimit = overLimitMessage(body, maxLength, maxLengthMessage);
  const errorId = React.useId();
  const hintId = React.useId();
  // An empty controlled error is no error: the limit's message still shows.
  const error = (errorProp !== undefined ? errorProp : errorState) || overLimit;
  // `compact`: the card opens on demand, and a draft (a restored one too) keeps it open.
  const [opened, setOpened] = React.useState(
    () => autoFocus || !!defaultValue?.trim(),
  );
  // Guest mode: an inline name field until the visitor gives one.
  const askName = !!guest && !guest.name?.trim() && !!guest.onNameChange;
  const [guestName, setGuestName] = React.useState("");
  const nameMissing = askName && !guestName.trim();
  const commitName = () => {
    const next = guestName.trim();
    if (askName && next) guest?.onNameChange?.(next);
  };
  // One send at a time, from the first press: the host's name question and the post both await.
  const submitting = React.useRef(false);
  // Opened by the reader (not by a restored draft): the caret goes into the card.
  const [openedHere, setOpenedHere] = React.useState(false);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const lineRef = React.useRef<HTMLButtonElement>(null);
  const refocusLine = React.useRef(false);
  // A reply is never folded (`compact` rests a new comment only), nor a draft with text or files.
  const folding = compact && !replyingTo;
  const folded = folding && !opened && !hasFiles && !body.trim();
  // Uploads into the text are decorations until they land: the body reads empty meanwhile, and
  // nothing sends until they have (a send would post the text without them and cancel them).
  const [uploading, setUploading] = React.useState(0);
  const box = React.useRef<TextEditHandle>(null);
  // Files picked into the text: the card stays until Escape or Send, whatever became of them
  // (a file the editor skips is never counted as pending).
  const [picked, setPicked] = React.useState(false);
  const empty =
    !body.trim() && !hasFiles && !posting && !error && uploading === 0;
  const idle = empty && !picked;
  const fold = React.useCallback((focusLine: boolean) => {
    refocusLine.current = focusLine;
    setOpened(false);
    setOpenedHere(false);
    setPicked(false);
    // The card opens empty next time, never on a draft that was cleared.
    setGeneration((g) => g + 1);
  }, []);
  React.useEffect(() => {
    if (!folded || !refocusLine.current) return;
    refocusLine.current = false;
    lineRef.current?.focus();
  }, [folded]);
  // A press anywhere else folds an empty card (a file picker's dialog is no press, so it stays).
  React.useEffect(() => {
    if (!folding || folded || !idle) return;
    const onDown = (event: PointerEvent) => {
      if (rootRef.current?.contains(event.target as Node)) return;
      fold(false);
    };
    document.addEventListener("pointerdown", onDown, true);
    return () => document.removeEventListener("pointerdown", onDown, true);
  }, [folding, folded, idle, fold]);

  // The editor's text as of its last change: a guest's post reads it once the name question
  // resolves, never the snapshot from the press.
  const latest = React.useRef(body);
  const submit = async (raw: string) => {
    const toPost = (text: string) =>
      guest ? plainText(postable(text)) : postable(text);
    let value = toPost(raw);
    if (
      submitting.current ||
      nameMissing ||
      (!value.trim() && !hasFiles) ||
      posting ||
      uploading > 0 ||
      (box.current?.pendingUploads() ?? 0) > 0 ||
      overLimitMessage(raw, maxLength, maxLengthMessage) !== null
    )
      return;
    submitting.current = true;
    setErrorState(null);
    // Read-only from the press: nothing typed while the host asks for a name is lost.
    setPending(true);
    try {
      commitName();
      if (guest && !guest.name?.trim() && !askName && guest.onRequestName) {
        if (!(await guest.onRequestName())) return;
        value = toPost(latest.current);
        if (!value.trim() && !hasFiles) return;
      }
      await onSubmit(value);
      setGeneration((g) => g + 1);
      latest.current = "";
      setBody("");
      onValueChange?.("");
      if (compact) fold(true);
    } catch (e) {
      setErrorState(errorMessage(e, "Couldn't post the comment."));
    } finally {
      submitting.current = false;
      setPending(false);
    }
  };

  const sendLabel = submitLabel ?? (replyingTo ? "Send reply" : "Send comment");
  const sendDisabled =
    disabled ||
    nameMissing ||
    uploading > 0 ||
    overLimit !== null ||
    (!postable(body).trim() && !hasFiles);
  const cancel = () => {
    latest.current = "";
    setBody("");
    setErrorState(null);
    onValueChange?.("");
    onCancel?.();
    fold(true);
  };

  if (folded)
    return (
      <div
        data-slot="comment-composer"
        data-folded=""
        className={cn("flex min-w-0 flex-col", className)}
      >
        {/* At rest: the same card, one line tall — never a link row. A click, a tap or Enter
            opens it with the caret in it. */}
        <Button
          ref={lineRef}
          type="button"
          variant="ghost"
          disabled={disabled}
          data-slot="comment-composer-line"
          onClick={() => {
            setOpened(true);
            setOpenedHere(true);
          }}
          className={cn(
            composerSurfaceVariants(),
            "h-10 w-full min-w-0 cursor-text justify-start rounded-card text-start text-sm font-normal text-muted-foreground hover:not-focus-visible:bg-none hover:text-muted-foreground",
            size === "sm" || viewer ? "px-3" : "px-4",
            viewer && "gap-3",
          )}
        >
          {viewer ? (
            <span aria-hidden className="flex shrink-0">
              <PersonAvatar person={viewer} size="sm" />
            </span>
          ) : null}
          <span className="min-w-0 truncate">
            {placeholder ?? "Add a comment…"}
          </span>
        </Button>
      </div>
    );

  return (
    <div
      ref={rootRef}
      data-slot="comment-composer"
      onBlur={
        folding
          ? (event) => {
              const next = event.relatedTarget as Node | null;
              if (!next || event.currentTarget.contains(next) || !idle) return;
              fold(false);
            }
          : undefined
      }
      onKeyDown={
        folding
          ? (event) => {
              // A mention or slash menu's Escape stops at the menu; one that reaches here is the
              // box's own.
              if (event.key !== "Escape" || !empty) return;
              fold(true);
            }
          : undefined
      }
      className={cn("flex min-w-0 flex-col gap-1.5", className)}
    >
      {replyingTo ? (
        <div
          data-slot="comment-composer-replying"
          className="flex min-w-0 items-center gap-1.5 ps-1 text-xs text-muted-foreground"
        >
          <Reply aria-hidden className="size-3.5 shrink-0" />
          <span className="min-w-0 truncate">
            Replying to{" "}
            <span className="font-medium text-foreground">
              {replyingTo.name}
            </span>
          </span>
          {onCancelReply ? (
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Cancel reply"
              className={TOUCH_TARGET}
              onClick={onCancelReply}
            >
              <X aria-hidden />
            </Button>
          ) : null}
        </div>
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
      {lead != null ? (
        <div
          data-slot="comment-composer-lead"
          className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5"
        >
          {lead}
        </div>
      ) : null}
      <CommentBox
        key={generation}
        layout="card"
        size={size}
        plain={!!guest}
        label={replyingTo ? "Reply" : "Comment"}
        defaultValue={generation === 0 ? defaultValue : undefined}
        placeholder={
          placeholder ?? (replyingTo ? "Leave a reply…" : "Add a comment…")
        }
        onEscape={replyingTo ? onCancelReply : undefined}
        autoFocus={autoFocus || generation > 0 || openedHere}
        onValueChange={(next) => {
          latest.current = next;
          setBody(next);
          onValueChange?.(next);
        }}
        onSubmit={(value) => void submit(value)}
        busy={posting}
        sending={pending}
        disabled={disabled}
        invalid={!!error}
        describedBy={
          [error ? errorId : null, hint ? hintId : null]
            .filter(Boolean)
            .join(" ") || undefined
        }
        maxLength={maxLength}
        value={body}
        extraActions={attachments}
        mentions={guest ? undefined : mentions}
        mentionHref={mentionHref}
        mentionImage={mentionImage}
        onImageUpload={guest ? undefined : onImageUpload}
        onFileUpload={guest ? undefined : onFileUpload}
        onUploadError={onUploadError}
        onAttachFiles={guest ? undefined : onAttachFiles}
        files={files}
        onPendingUploadsChange={setUploading}
        onPick={folding ? () => setPicked(true) : undefined}
        handleRef={box}
        actions={
          submitVariant === "text" ? (
            <>
              {folding ? (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={posting}
                  data-slot="comment-composer-cancel"
                  onClick={cancel}
                >
                  Cancel
                </Button>
              ) : null}
              <Button
                size="sm"
                loading={posting}
                disabled={sendDisabled}
                onClick={() => void submit(body)}
              >
                {sendLabel}
              </Button>
            </>
          ) : (
            <SendButton
              label={sendLabel}
              loading={posting}
              disabled={sendDisabled}
              onClick={() => void submit(body)}
            />
          )
        }
      />
      {error ? (
        <p id={errorId} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
      {hint ? (
        <p
          id={hintId}
          data-slot="comment-composer-hint"
          className="text-xs text-muted-foreground"
        >
          {hint}
        </p>
      ) : null}
      {guest && (guest.name?.trim() || guest.signInHref) ? (
        <p
          data-slot="comment-composer-guest"
          className="text-xs text-muted-foreground"
        >
          {guest.name?.trim() ? `Commenting as ${guest.name.trim()}. ` : null}
          {guest.signInHref ? (
            <>
              In the workspace?{" "}
              <a
                href={guest.signInHref}
                className="text-primary-text underline-offset-4 hover:underline"
              >
                Sign in to comment
              </a>{" "}
              as yourself.
            </>
          ) : null}
        </p>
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
   * face shows the row's state (working: its presence dot; error: couldn't finish) unless the
   * avatar passes its own `faceState`. @default undefined
   */
  avatar?: React.ReactNode;
  /**
   * `working` — a spinner after the text. `error` — it couldn't finish: an alert icon, and the text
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
            state={status === "error" ? "failed" : "working"}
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
              <Spinner aria-hidden role={undefined} aria-label={undefined} />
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
 * The line a thread's replies fold to: up to three faces, "2 replies" in the link ink and "· last
 * Tue" ("· last 09:34" under a day label). Open, the same button reads "Hide replies", so focus
 * stays on it both ways. 28px (36 on a coarse pointer, with a 44px tap area).
 */
function RepliesFold({
  replies,
  count,
  now,
  time,
  open,
  onToggle,
}: {
  replies: CommentData[];
  count: number;
  now?: number;
  /** How the last reply's time reads, as that reply's own header says it. */
  time: "relative" | "clock";
  open: boolean;
  onToggle: () => void;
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
      className={cn(
        REPLIES_FOLD,
        "-ms-1.5 max-w-full min-w-0 justify-start gap-2 px-1.5 text-small font-normal pointer-coarse:after:-inset-1.25",
        // A fold is open at rest: no fill, and it stays quiet.
        "aria-expanded:bg-transparent aria-expanded:not-hover:text-muted-foreground",
      )}
    >
      {open ? (
        "Hide replies"
      ) : (
        <>
          <span aria-hidden className="flex shrink-0 -space-x-1.5">
            {[...faces.values()].slice(0, 3).map((person, i) => (
              <PersonAvatar
                key={i}
                person={person}
                className={cn(AVATAR, "border-2 border-background")}
              />
            ))}
          </span>
          <span className="shrink-0 font-medium text-link">
            {replyCount(count)}
          </span>
          {last ? (
            <span className="min-w-0 truncate text-muted-foreground">
              · last{" "}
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
   * `card` — one bordered card. `plain` — no card: the first comment sits flat on the page, its
   * text under the name at the thread size (15/24), its replies in one column under it;
   * a comment stream's and a posted update's look. @default "card"
   */
  variant?: "card" | "plain";
  /**
   * The replies start folded to one line, "2 replies · last Tue": the faces, the count and the
   * last reply's day. A press opens them (`aria-expanded`), and so do starting a reply and a link
   * to one (`highlightedId`). Open, the line reads "Hide replies" and folds them again; it isn't
   * there while a reply is edited, has the focus, is being written, waits for an answer or shows an
   * error, when they stay open.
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
   * `mentionImage`, `onImageUpload`, `onFileUpload`, `onUploadError`, `onAttachFiles`, `files`, `placeholder`, `submitLabel`, `disabled`,
   * `attachments`; `defaultValue` (the starting text on mount, e.g. a restored draft —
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
      | "hasFiles"
      | "placeholder"
      | "submitLabel"
      | "disabled"
      | "attachments"
      | "defaultValue"
      | "onValueChange"
      | "posting"
      | "maxLength"
      | "maxLengthMessage"
      | "hint"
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
   * later day stay relative.
   * @default "relative"
   */
  time?: "relative" | "clock";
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
  className,
}: CommentThreadProps) {
  const editingProps = editingPropsFor(
    editingId,
    onEditingIdChange,
    editDefaultValue,
  );
  const [generation, setGeneration] = React.useState(0);
  const [draft, setDraft] = React.useState(composer?.defaultValue ?? "");
  const [pending, setPending] = React.useState(false);
  const posting = pending || !!composer?.posting;
  const [errorState, setError] = React.useState<string | null>(null);
  const overLimit = overLimitMessage(
    draft,
    composer?.maxLength,
    composer?.maxLengthMessage,
  );
  const error = errorState ?? overLimit;
  const errorId = React.useId();
  const hintId = React.useId();
  const replyBox = React.useRef<HTMLDivElement>(null);
  const card = React.useRef<HTMLElement>(null);
  // An upload into the reply holds Send until it lands (see `CommentComposer`).
  const [uploading, setUploading] = React.useState(0);
  const box = React.useRef<TextEditHandle>(null);
  const { resolved, orphaned, quote, root } = thread;
  // Under a day divider (`time="clock"`), a reply posted the same day as the first comment reads
  // its clock time too; one from a later day stays relative, since the divider doesn't name it.
  const dayClock = useDayClock(now);
  const timeOf = (comment: CommentData, isRoot: boolean) =>
    time === "clock" &&
    (isRoot ||
      (dayClock !== null &&
        dayKey(comment.createdAt, dayClock.now, dayClock.timeZone) ===
          dayKey(root.createdAt, dayClock.now, dayClock.timeZone)))
      ? "clock"
      : "relative";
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
  const canReply = !collapsed && !folded && !!onReply;
  const compact = density === "compact";
  const plain = variant === "plain";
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
      thread.replies.some((reply) => reply.id === editingId),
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
  const idle =
    !draft.trim() &&
    !composer?.hasFiles &&
    !posting &&
    uploading === 0 &&
    !error;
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
  const showReplyRow = canReply && (compact ? replyOpen : !repliesFolded);
  // The caret is for the box that opened for a reply: one that comes back with the replies has none.
  if (openedHere && !showReplyRow) setOpenedHere(false);
  const closeReply = (focusReply: boolean) => {
    setReplyOpen(false);
    setOpenedHere(false);
    // It reopens empty, never on a restored draft that was cleared.
    setGeneration((g) => g + 1);
    setDraft("");
    if (focusReply)
      requestAnimationFrame(() =>
        card.current?.querySelector<HTMLElement>(REPLY_FROM)?.focus(),
      );
  };

  // `compact`: a press anywhere else folds an empty row (a file picker's dialog is no press).
  React.useEffect(() => {
    if (!compact || !replyOpen || !idle) return;
    const onDown = (event: PointerEvent) => {
      const target = event.target as Element | null;
      if (
        replyBox.current?.contains(target) ||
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
      (!body.trim() && !composer?.hasFiles) ||
      posting ||
      uploading > 0 ||
      (box.current?.pendingUploads() ?? 0) > 0 ||
      overLimitMessage(raw, composer?.maxLength, composer?.maxLengthMessage) !==
        null
    )
      return;
    setPending(true);
    setError(null);
    try {
      await onReply?.(body);
      setGeneration((g) => g + 1);
      setOpenedHere(true);
      setDraft("");
      changeReplies(true);
      composer?.onValueChange?.("");
      if (compact) closeReply(true);
    } catch (e) {
      setError(errorMessage(e, "Couldn't post the reply."));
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

  const item = (comment: CommentData, isRoot: boolean, inset = false) => (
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

  const foldLine = !repliesFold ? null : repliesHeld ? (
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
          ? "flex min-w-0 flex-col"
          : "flex min-w-0 flex-col overflow-hidden rounded-card border border-border bg-muted/30 text-card-foreground transition-shadow duration-quick data-active:shadow-md",
        "[&_[data-slot=comment-item]]:overflow-visible [&_[data-slot=comment-item]]:rounded-none [&_[data-slot=comment-item]]:border-x-0 [&_[data-slot=comment-item]]:border-b-0 [&_[data-slot=comment-item]]:bg-transparent [&_[data-slot=comment-item][data-variant=root]]:border-t-0",
        className,
      )}
    >
      {ownerRow}
      {hasHeader ? (
        <div
          data-slot="comment-thread-header"
          className={cn(
            "flex min-w-0 items-start gap-2",
            plain ? "ps-9 pb-1" : "px-4 pt-3",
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
          <CommentRowContext.Provider value={plain ? "plain" : "card"}>
            {item(root, true)}
            {foldLine ? (
              <li className={plain ? "ps-9" : "px-3 pb-2"}>{foldLine}</li>
            ) : null}
            {plain ? (
              repliesFolded ? (
                workingRow ? (
                  <li className="mt-3 ps-9">
                    <ul>{workingRow}</ul>
                  </li>
                ) : null
              ) : hasRepliesColumn ? (
                <li className="mt-3 ps-9">
                  <ul
                    aria-label="Replies"
                    data-slot="comment-thread-replies"
                    className="flex flex-col gap-3"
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
      {showReplyRow ? (
        <div
          ref={replyBox}
          data-slot="comment-thread-reply"
          className={cn(
            "flex min-w-0 flex-col gap-1",
            // A plain thread's box is a field of its own: there is no card around it.
            plain
              ? "ms-9 mt-3 rounded-control border border-border/70 px-3 py-1.5"
              : "border-t border-border/50 px-4 py-3",
          )}
          onFocus={() => setReplyOpen(true)}
          onBlur={(event) => {
            const next = event.relatedTarget as Node | null;
            if (!next || event.currentTarget.contains(next) || !idle) return;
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
              className={cn("text-xs text-muted-foreground", viewer && "ps-7")}
            >
              {replyNote}
            </p>
          ) : null}
          <div className="flex min-w-0 items-start gap-2">
            {viewer ? (
              <PersonAvatar person={viewer} className={cn(AVATAR, "my-0.5")} />
            ) : null}
            <CommentBox
              key={generation}
              layout="inline"
              autoFocus={openedHere}
              label="Reply"
              defaultValue={
                generation === 0 ? composer?.defaultValue : undefined
              }
              placeholder={composer?.placeholder ?? "Leave a reply…"}
              onValueChange={(value) => {
                setDraft(value);
                composer?.onValueChange?.(value);
              }}
              onSubmit={(value) => void reply(value)}
              busy={posting}
              sending={pending}
              disabled={composer?.disabled}
              invalid={!!error}
              describedBy={
                [error ? errorId : null, composer?.hint ? hintId : null]
                  .filter(Boolean)
                  .join(" ") || undefined
              }
              maxLength={composer?.maxLength}
              value={draft}
              extraActions={composer?.attachments}
              mentions={composer?.mentions}
              mentionHref={composer?.mentionHref}
              mentionImage={composer?.mentionImage}
              onImageUpload={composer?.onImageUpload}
              onFileUpload={composer?.onFileUpload}
              onUploadError={composer?.onUploadError}
              onAttachFiles={composer?.onAttachFiles}
              files={composer?.files}
              onPendingUploadsChange={setUploading}
              handleRef={box}
              actions={
                <SendButton
                  label={composer?.submitLabel ?? "Send reply"}
                  loading={posting}
                  disabled={
                    !!composer?.disabled ||
                    uploading > 0 ||
                    overLimit !== null ||
                    (!postable(draft).trim() && !composer?.hasFiles)
                  }
                  onClick={() => void reply(draft)}
                />
              }
            />
          </div>
          {error ? (
            <p
              id={errorId}
              role="alert"
              className={cn("text-xs text-destructive", viewer && "ps-7")}
            >
              {error}
            </p>
          ) : null}
          {composer?.hint ? (
            <p
              id={hintId}
              data-slot="comment-thread-reply-hint"
              className={cn("text-xs text-muted-foreground", viewer && "ps-7")}
            >
              {composer.hint}
            </p>
          ) : null}
        </div>
      ) : null}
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
 * `CommentDayDivider` — a small, centred, muted day label between comments posted on different
 * days: "Today", "Yesterday", or the date ("Sep 25", "Dec 20, 2025"), in the viewer's zone.
 *
 * @example
 * <CommentDayDivider date={thread.root.createdAt} />
 */
export function CommentDayDivider({
  date,
  now: nowProp,
  className,
}: {
  /** An instant on the day to name. */
  date: Date | string | number;
  /** Pin the clock (docs, tests). @default undefined */
  now?: number;
  /** Classes for the divider. @default undefined */
  className?: string;
}) {
  const day = useDayClock(nowProp);
  if (!day) return null;
  const { now, timeZone, dateFormat } = day;
  const delta = dayKey(date, now, timeZone);
  const label =
    delta === 0
      ? "Today"
      : delta === -1
        ? "Yesterday"
        : formatDate(date, { absolute: true, now, timeZone, dateFormat });
  return (
    <p
      role="separator"
      aria-label={label}
      data-slot="comment-day-divider"
      className={cn(
        "pt-1 text-center text-xs font-medium text-muted-foreground",
        className,
      )}
    >
      {label}
    </p>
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

/** One entry of a `CommentStream`: a thread, or a change drawn as one muted line. */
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
      /** What changed, in one line ("Priya moved the due date to 14 Dec"). */
      body: React.ReactNode;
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
> {
  /** The threads and changes, oldest first. */
  entries: readonly CommentStreamEntry[];
  /** What shows. @default "all" */
  filter?: CommentStreamFilter;
  /** Called from the All · Comments · Changes chips; they show when it is set. @default undefined */
  onFilterChange?: (filter: CommentStreamFilter) => void;
  /** Post a reply to a thread; without it nobody can reply here. @default undefined */
  onReply?: MaybeAsync<[threadId: string, body: string]>;
  /** Resolve a thread. @default undefined */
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
  /** Where a new comment is written, under the stream (`CommentComposer`). @default undefined */
  composer?: React.ReactNode;
  /**
   * The stream is loading: its skeleton shows in its shape while there are no entries. Entries
   * already here stay, and so do the composer and any reply being written.
   * @default false
   */
  loading?: boolean;
  /** Older entries exist: they load as the top scrolls into view. @default false */
  hasEarlier?: boolean;
  /** Load the older page. @default undefined */
  onLoadEarlier?: () => void;
  /** The older page is loading. @default false */
  loadingEarlier?: boolean;
  /** The stream's accessible name. @default "Comments" */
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

const STREAM_FILTERS: readonly [CommentStreamFilter, string][] = [
  ["all", "All"],
  ["comments", "Comments"],
  ["changes", "Changes"],
];

const entryDate = (entry: CommentStreamEntry) =>
  entry.type === "comment" ? entry.thread.root.createdAt : entry.date;

/**
 * `CommentStream` — a record's comments and changes in one flat column (a task's, a project's, a
 * space's): each thread is a plain `CommentThread` with its replies folded to one line, and a run
 * of changes sits close together as muted lines on the same leading column. A day label parts the
 * days. The All · Comments · Changes chips show with `onFilterChange`; the host keeps the filter.
 *
 * @example
 * <CommentStream
 *   entries={entries}
 *   filter={filter}
 *   onFilterChange={setFilter}
 *   viewer={me}
 *   onReply={(threadId, body) => reply(threadId, body)}
 *   composer={<CommentComposer compact onSubmit={post} />}
 * />
 */
export function CommentStream({
  entries,
  filter = "all",
  onFilterChange,
  onReply,
  onResolve,
  onReopen,
  replyTo,
  replyComposer,
  composer,
  loading = false,
  hasEarlier = false,
  onLoadEarlier,
  loadingEarlier = false,
  label = "Comments",
  emptyText,
  highlightedId,
  now,
  className,
  ...thread
}: CommentStreamProps) {
  const kept = useLastWhileLoading(entries, loading);
  const firstLoad = loading && entries.length === 0;
  const shown = kept.filter(
    (entry) =>
      filter === "all" ||
      (filter === "comments") === (entry.type === "comment"),
  );
  const nothing = entries.length === 0 || shown.length === 0;
  // Threads once shown stay mounted under Changes, hidden, so the reply being written in one is
  // there again on the way back.
  const [threadsShown, setThreadsShown] = React.useState(filter !== "changes");
  if (!threadsShown && filter !== "changes") setThreadsShown(true);
  const mounted = filter === "changes" && threadsShown ? kept : shown;
  const dividers = useCommentDayDividers(shown.map(entryDate), now);
  React.useEffect(() => {
    if (!highlightedId || loading) return;
    document
      .getElementById(`comment-${highlightedId}`)
      ?.scrollIntoView({ block: "center" });
  }, [highlightedId, loading]);

  return (
    <section
      data-slot="comment-stream"
      data-filter={filter}
      aria-label={label}
      aria-busy={loading || undefined}
      className={cn("flex min-w-0 flex-col gap-5", className)}
    >
      {onFilterChange ? (
        <ToggleGroup
          aria-label="Show"
          size="sm"
          shape="pill"
          spacing={0.5}
          deselectable={false}
          value={[filter]}
          onValueChange={(next) => {
            const value = next[0] as CommentStreamFilter | undefined;
            if (value) onFilterChange(value);
          }}
        >
          {STREAM_FILTERS.map(([value, text]) => (
            <ToggleGroupItem key={value} value={value} className="px-3">
              {text}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      ) : null}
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
          {!nothing && hasEarlier && onLoadEarlier ? (
            <LoadMore
              hasMore
              loading={loadingEarlier}
              onLoadMore={onLoadEarlier}
              rootMargin="160px 0px"
              skeleton={<CommentStreamSkeleton rows={1} />}
            />
          ) : null}
          <ul className="flex min-w-0 flex-col">
            {mounted.map((entry) => {
              const i = shown.indexOf(entry);
              const before = shown[i - 1];
              // Under a day label an entry says its clock time; the day is said once.
              const day = dividers[i] ? (
                <CommentDayDivider
                  date={entryDate(entry)}
                  now={now}
                  className="flex items-center gap-3 pt-0 pb-5 before:h-px before:flex-1 before:bg-border/70 after:h-px after:flex-1 after:bg-border/70"
                />
              ) : null;
              if (entry.type === "change") {
                const run = before?.type === "change" && !day;
                return (
                  <li
                    key={`change-${entry.id}`}
                    className={i === 0 ? undefined : run ? "mt-0.5" : "mt-5"}
                  >
                    {day}
                    <div
                      data-slot="comment-stream-change"
                      className="flex min-h-7 min-w-0 items-start gap-3 text-small text-muted-foreground"
                    >
                      <span
                        aria-hidden
                        className="grid h-7 w-6 shrink-0 place-items-center"
                      >
                        <span className="size-1.5 rounded-full bg-foreground/25" />
                      </span>
                      <span className="line-clamp-2 min-w-0 flex-1 py-1 wrap-anywhere">
                        {entry.body}
                      </span>
                      <span className="flex h-7 shrink-0 items-center text-xs tabular-nums">
                        <DateTime
                          date={entry.date}
                          variant="time"
                          options={now !== undefined ? { now } : undefined}
                        />
                      </span>
                    </div>
                  </li>
                );
              }
              const { id } = entry.thread;
              return (
                <li
                  key={`comment-${id}`}
                  hidden={i === -1}
                  className={i === 0 ? undefined : "mt-5"}
                >
                  {day}
                  <CommentThread
                    {...thread}
                    thread={entry.thread}
                    variant="plain"
                    density="compact"
                    foldReplies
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
        </div>
      ) : null}
      {composer}
    </section>
  );
}

/**
 * `CommentStreamSkeleton` — a stream's placeholder in its shape: a face, a name and two lines of
 * text per row. Hidden from assistive technology.
 *
 * @example <CommentStreamSkeleton rows={2} />
 */
export function CommentStreamSkeleton({
  rows = 3,
}: {
  /** How many comments to draw. @default 3 */
  rows?: number;
}) {
  return (
    <div
      aria-hidden
      data-slot="comment-stream-skeleton"
      className="flex flex-col gap-5"
    >
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex gap-3 py-1">
          <Skeleton className="size-6 shrink-0 rounded-full" />
          <div className="flex min-w-0 flex-1 flex-col gap-2 pt-1">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="h-3.5 w-full" />
            <Skeleton className="h-3.5 w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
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
