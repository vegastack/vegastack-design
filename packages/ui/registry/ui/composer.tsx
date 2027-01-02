// @vegastack composer@0.249.0 sha256-3ENg2YYkZ9I9NCV6/o54DKWehNv4stgLMh/rj7gDYEM=

"use client";

import * as React from "react";
import {
  ArrowUp,
  AtSign,
  Info,
  Mic,
  Play,
  Plus,
  RotateCw,
  Square,
  TriangleAlert,
  Undo2,
  X,
} from "lucide-react";
import { cn, mergeRefs } from "@vegastack/design";
import { composerSurfaceVariants } from "@/lib/composer-surface";
import {
  ComposerDisabledContext,
  useComposerMenuOffset,
} from "@/lib/use-composer-menu-offset";
import { tileOverlayButtonClasses } from "@/lib/tile-overlay";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FieldCounter } from "@/components/ui/field";
import {
  PanelList,
  PanelSearch,
  PanelSearchField,
} from "@/components/ui/panel-search";
import { Skeleton } from "@/components/ui/skeleton";
import {
  mentionAnswers,
  TextEdit,
  type MentionOption,
  type TextEditHandle,
  type TextEditMentions,
  type TextEditProps,
} from "@/components/ui/text-edit";
import { groupResults, MentionMark } from "@/components/ui/mention-mark";
import { AgentActivityMark } from "@/components/ui/agent-activity";
import { FileLine } from "@/components/ui/file-tile";
import type { Agent } from "@/components/ui/person-hover-card";
import {
  useTypingPlaceholder,
  type TypingExamples,
} from "@/components/ui/typing-placeholder";
import { useShownText } from "@/components/ui/inline-chip";
import { Spinner } from "@/components/ui/spinner";
import { TextSpinner } from "@/components/ui/text-spinner";
import { useAnnouncer } from "@/components/ui/use-announcer";
import {
  tokenMs,
  usePrefersReducedMotion,
} from "@/components/ui/use-media-query";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/* ------------------------------------------------------------------------------------------------
 * Composer — the box a person writes in, as a compound: to an agent, or a comment. The root is the
 * card and owns the turn: the text, the send, Stop, the files, the drop. Its parts lay the card out,
 * top to bottom:
 *
 *      ╭────────────────────────────────────────────────╮
 *      │ Also check the bar area.              Next  (↶)│     the messages that go next (`steers`)
 *   ╭──┴────────────────────────────────────────────────┴──╮
 *   │ ┃ The margin on Q-212 stays at 21% after…          × │  ComposerQuote
 *   │ [▣][▤ Lobby drawings.pdf][▤ Fixtures.xlsx]           │  ComposerAttachments
 *   │ Is this the right finish?                            │  ComposerInput
 *   │ (+) Sonnet 5.6 Med ▾                         (🎙) (↑) │  ComposerActions
 *   ╰──────────────────────────────────────────────────────╯
 *
 *   ╭──────────────────────────────────────────────────────╮
 *   │ (+)  Reply to Assistant                      (🎙) (↑) │  the same card at rest
 *   ╰──────────────────────────────────────────────────────╯
 *
 * One box that changes size, never two that swap. At rest (nothing in the card focused, nothing to
 * keep in view) it is one 50px line: +, the words, the mic, Send. Focus, a click or a key opens it:
 * the card grows from its foot, so the row stays where it is; the text glides from beside the + to
 * its own line; what only the open card has (the model, a page's chip) shows. The size, the text,
 * the strip and the voice row share one motion, `duration-state` on the spring; under reduced
 * motion nothing moves and the card fades in place.
 *
 * One radius: the card is `rounded-overlay` (24px) and its round 36px controls sit 6px in from its
 * edge. Files and the quote stand on the text's inset with `--corner-composer-inner`. A
 * `ComposerNotice` runs edge to edge on the top edge.
 *
 * Speaking keeps the shape it starts from: + becomes ✕, a line of sound takes the model's place, the
 * mic becomes a stop square and Send stays bright. With words it is the open card, that row under
 * them.
 *
 * `ComposerDock` stands the card at the foot of a conversation's scroller, with the messages fading
 * out behind it and the ↓ button 8px above it.
 * ----------------------------------------------------------------------------------------------*/

/**
 * Where the turn stands. `sending` — the message is on its way (Send shows the bolt; the host
 * keeps it at most ~300ms). `running` — the agent works: Send is Stop. `stopping` — Stop was
 * pressed and the agent is winding down: Stop is held.
 */
export type ComposerState = "idle" | "sending" | "running" | "stopping";

/** A file going with the message: a picture or video as its 56px thumbnail, any other file as a card. */
export interface ComposerAttachment {
  /** A stable id; `onRemoveAttachment` and `onRetryAttachment` receive it. */
  id: string;
  /** The file's name; a long one is cut at its end, whole in the tooltip. */
  name: string;
  /** Its media type ("image/png", "application/pdf"); picks the icon. */
  mediaType: string;
  /** A preview URL: a picture or a video's frame fills its 56px tile. @default undefined */
  thumbUrl?: string;
  /** Its size, after its type on the card: "4.2 MB". @default undefined */
  size?: string;
  /** A video's length, in the tile's corner: "0:48". @default undefined */
  duration?: string;
  /** Upload progress 0–1 while it uploads; `undefined` once it's ready. @default undefined */
  progress?: number;
  /** It didn't upload: why, in a few words (the tooltip; the card says "Didn't upload"). @default undefined */
  error?: string;
}

/** A message sent while the agent works: it goes at the agent's next step. */
export interface ComposerSteer {
  /** A stable id; `onTakeBack` receives it. */
  id: string;
  /** The words, as typed. */
  text: string;
}

/** Reach into the box from outside: a starter prompt filling it, an add menu's Mention item. */
export interface ComposerHandle {
  /** Put the caret in the box, at the end of the text. */
  focus: () => void;
  /**
   * Replace the text: a starter prompt, a message brought back to edit, a draft that arrived after
   * the box mounted. Focuses the box; with `focus: false` the focus stays where it is, in the box too.
   * A Send that still waits for the mic is dropped with the text it was for.
   */
  setValue: (value: string, options?: { focus?: boolean }) => void;
  /**
   * Put words ahead of what is in the box, a blank line between: a message taken back
   * (`onTakeBack`), so nothing half typed is lost. Focus, and a Send that still waits for the mic,
   * as in `setValue`.
   */
  prepend: (value: string, options?: { focus?: boolean }) => void;
  /**
   * Upload files into the text, as pasting them there would: for a `ComposerInput` with
   * `onImageUpload` or `onFileUpload`.
   */
  uploadFiles: (files: File[]) => void;
  /** Open the `@` list at the caret, as typing `@` would; close it when it is open. Never a second `@`. */
  openMentionMenu: () => void;
  /**
   * Dictation: show words not yet settled at the caret, muted, never part of the text and
   * never sent (null removes them). Each call replaces them.
   */
  setInterim: (text: string | null) => void;
  /** Dictation: the words are settled; they become the text where the unsettled words stood. */
  commitInterim: (text: string) => void;
  /**
   * Dictation ended: the unsettled words go and nothing is inserted. Say `finished: true` when the
   * engine got to its end, so every word said is in the text, just before `state` goes `idle` or
   * with it: a Send pressed while someone spoke goes only then. After a failure, or without it, the
   * text stays in the box for the person to look at and send, since it may be cut off.
   */
  clearInterim: (options?: { finished?: boolean }) => void;
}

/** The composer's words. */
export interface ComposerLabels {
  /** The text box's name. @default "Message" */
  message?: string;
  /** @default "Send" */
  send?: string;
  /** Send while the message goes. @default "Sending" */
  sending?: string;
  /** @default "Stop" */
  stop?: string;
  /** Stop once pressed, while the agent winds down. @default "Stopping" */
  stopping?: string;
  /** `ComposerAddButton`'s name. @default "Add" */
  add?: string;
  /** The search field in `ComposerMentionItem`'s list. @default "Search" */
  searchMentions?: string;
  /** Over the card while files are dragged on it. @default "Drop to add to chat" */
  drop?: string;
  /** Under the card when a send fails, unless `error` says more. @default "Couldn't send. Try again." */
  sendFailed?: string;
  /** Beside a message that goes next, and the strip's name. @default "Next" */
  next?: string;
  /** Takes a message that goes next back. @default "Take back" */
  takeBack?: string;
  /** On a file's card while it uploads. @default (percent) => `Uploading ${percent}%` */
  uploading?: (percent: number) => string;
  /** On the card of a file that failed. @default "Didn't upload" */
  notUploaded?: string;
  /** The words of that card's button. @default "Try again" */
  tryAgain?: string;
  /** Takes an attachment off. @default (name) => `Remove ${name}` */
  removeAttachment?: (name: string) => string;
  /** The button's name for a screen reader. @default (name) => `Try ${name} again` */
  retryAttachment?: (name: string) => string;
  /** What a screen reader calls `ComposerQuote`. @default (author) => author ? `Quote from ${author}` : "Quote" */
  quote?: (author?: string) => string;
  /** Takes the quote off. @default "Remove quote" */
  removeQuote?: string;
}

/* ------------------------------------------------------------------------------------------------
 * The root's context: what every part reads.
 * ----------------------------------------------------------------------------------------------*/

interface ComposerContextValue {
  state: ComposerState;
  size: ComposerSize;
  /** The card rests at one line now. */
  resting: boolean;
  disabled: boolean;
  labels: ComposerLabels | undefined;
  body: string;
  draft: { generation: number; value: string | undefined };
  box: React.RefObject<TextEditHandle | null>;
  onEditorChange: (value: string, generation: number) => void;
  onEditorSubmit: (value: string, generation: number) => void;
  /** Send what the box holds. */
  send: () => void;
  /** The caret into the text, without opening an empty card: it opens on the next key or press. */
  settle: () => void;
  canSend: boolean;
  /** A send may go now, whatever the box holds. */
  sendOpen: boolean;
  sending: boolean;
  pending: boolean;
  working: boolean;
  empty: boolean;
  queues: boolean;
  stop: (() => void) | undefined;
  /** What describes the text: the error, the hint. */
  describedBy: string | undefined;
  /** The text is over `maxLength`. */
  over: boolean;
  /** How many files are still on their way into the text: nothing sends until they are in. */
  onUploads: (count: number) => void;
  /** The `@` list's source, from `ComposerInput`: the + menu's list reads the same one. */
  mentions: React.RefObject<TextEditMentions | undefined>;
  /** The card's contents: a list over the card stands clear of it. */
  parts: React.RefObject<HTMLDivElement | null>;
  attachments: readonly ComposerAttachment[] | undefined;
  onRemoveAttachment: ((id: string) => void) | undefined;
  onRetryAttachment: ((id: string) => void) | undefined;
  target: Agent | undefined;
  /** Dictation, as the card draws it: `ComposerMic` reports it, the other parts follow. */
  voice: ComposerVoice;
}

/** What a `ComposerMic` tells its composer. */
interface ComposerMicReport {
  state: ComposerMicProps["state"];
  toggle: () => void;
  cancel: (() => void) | undefined;
  cancelLabel: string;
}

interface ComposerVoice {
  /** It listens, or its last words settle, and nobody has thrown it away. */
  live: boolean;
  /** Send was pressed while it listened: the message goes once the last words are in. */
  settling: boolean;
  cancelLabel: string;
  report: (mic: ComposerMicReport | null) => void;
  cancel: () => void;
}

const ComposerContext = React.createContext<ComposerContextValue | null>(null);

function useComposer(part: string): ComposerContextValue {
  const context = React.useContext(ComposerContext);
  if (!context) throw new Error(`${part} must be used inside <Composer>.`);
  return context;
}

/**
 * The text as it sends. The editor writes a space it must keep as `&#32;`, so a plain `trim` would
 * leave a box of spaces something to send.
 */
const sendable = (markdown: string): string =>
  markdown.replace(/^(?:\s|&#32;)+|(?:\s|&#32;)+$/g, "");

/** A double click on Send must not land on the Stop that takes its place. */
const STOP_GUARD_MS = 400;

/** The dragged items are something this box takes. */
function takesDrag(
  event: React.DragEvent,
  files: boolean,
  types: readonly string[] | undefined,
): boolean {
  const dragged = Array.from(event.dataTransfer?.types ?? []);
  return (
    (files && dragged.includes("Files")) ||
    !!types?.some((type) => dragged.includes(type))
  );
}

/**
 * Something in the card that keeps it open at rest: a menu opened from one of its controls (focus
 * is in the menu's portal, its trigger says it is open), a notice, a quote, files or chips, or
 * the host's own `data-composer-hold` (a mode that is on).
 */
const HOLDS_OPEN =
  '[aria-expanded="true"],[data-slot="composer-notice"],[data-slot="composer-quote"],[data-slot="composer-attachments"],[data-composer-hold]';

/**
 * The same holds, read from the parts as given (before anything renders), through every level of
 * plain children: a `ComposerNotice`, a `ComposerQuote`, a `ComposerAttachments` with chips in it, or an element
 * whose `data-composer-hold` is set. Your own component that renders a notice is opaque here: pass
 * `holdOpen` with it, or a server-rendered card starts at rest until it hydrates.
 */
function holdsOpen(node: React.ReactNode): boolean {
  return React.Children.toArray(node).some((child) => {
    if (!React.isValidElement(child)) return false;
    const props = child.props as {
      children?: React.ReactNode;
      "data-composer-hold"?: unknown;
    };
    const hold = props["data-composer-hold"];
    if (child.type === ComposerNotice || child.type === ComposerQuote)
      return true;
    if (hold !== undefined && hold !== null && hold !== false) return true;
    if (child.type === ComposerAttachments)
      return React.Children.toArray(props.children).length > 0;
    return props.children != null && holdsOpen(props.children);
  });
}

/** Where the text stands in the card, from its bottom left corner: the card grows from its foot. */
function textOffset(card: HTMLElement): { x: number; y: number } | null {
  const text = card.querySelector("[data-slot=composer-input] [role=textbox]");
  if (!text) return null;
  const from = card.getBoundingClientRect();
  const at = text.getBoundingClientRect();
  return { x: at.left - from.left, y: at.top - from.bottom };
}

/** The card's one motion as an animation's options: `duration-state` on the spring. */
function motion(node: HTMLElement): KeyframeAnimationOptions {
  const style = getComputedStyle(node);
  const easing = style.getPropertyValue("--motion-ease-spring").trim();
  return {
    duration: tokenMs(style, "--duration-state"),
    easing:
      easing && CSS.supports("animation-timing-function", easing)
        ? easing
        : style.getPropertyValue("--motion-ease-enter").trim() || undefined,
  };
}

/** How long after a key a change of height is the typing's own: a new line opens at once. */
const TYPED_MS = 100;

/** Keys that only pass through: they never open a card that rests with the caret in it. */
const STILL_KEYS = new Set(["Tab", "Shift", "Control", "Alt", "Meta"]);

/** Nothing at all is in the text: spaces and blank lines read as nothing to send, and are there. */
function isBlank(text: Element, body: string): boolean {
  if (sendable(body)) return false;
  if (!text.matches("[contenteditable=true]")) return !body;
  const first = text.firstElementChild;
  // An empty paragraph holds one <br>; a line break in it, one more.
  return (
    !text.textContent &&
    text.childElementCount === 1 &&
    first!.matches("p") &&
    first!.childElementCount <= 1
  );
}

/** A press on the card's own chrome (not a control, not the text) puts the caret in the text. */
const CHROME_SLOTS = new Set([
  "composer-box",
  "composer-parts",
  "composer-input",
  "text-edit",
  "composer-actions",
  "composer-actions-start",
  "composer-actions-end",
]);

/* ------------------------------------------------------------------------------------------------
 * Root
 * ----------------------------------------------------------------------------------------------*/

/** The card's size: `sm` beside a page's text (a comment in its margin), 28px controls. */
export type ComposerSize = "default" | "sm";

/** The card's look: `comment` is the box that stands in a thread (see `ComposerProps.variant`). */
export type ComposerVariant = "default" | "comment";

/** What `onSent` receives: the words that left and where the card stood as they left it. */
export interface ComposerSent {
  /** The message as it was sent (Markdown). */
  text: string;
  /**
   * The card's box in the viewport at the moment of sending, for the thread's hand-off: the new
   * bubble rises from it on `motion-send`.
   */
  rect: DOMRect;
}

/** Props accepted by `Composer`, the root: the card, and the turn it owns. */
export interface ComposerProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "onSubmit" | "defaultValue"
> {
  /** The card's parts: `ComposerNotice`, `ComposerQuote`, `ComposerAttachments`, `ComposerInput`, `ComposerActions`. An element of your own between the files and the text is a line in the open card (say what will go with the message). @default undefined */
  children?: React.ReactNode;
  /**
   * Send the message, as Markdown. The box clears at once, so the person can start the next one. A
   * rejection, or resolving `false` (a question first: "Send without the skill?"), puts the text
   * back, ahead of anything typed since. Without it, Send stays off. What a model or a bubble reads
   * is `markdownAsTyped(value)` (`markdown-as-typed`).
   * @default undefined
   */
  onSubmit?: (value: string) => void | boolean | Promise<unknown>;
  /** Stop the agent. Without it, there is no Stop while it runs. @default undefined */
  onStop?: () => void;
  /** Where the turn stands. @default "idle" */
  state?: ComposerState;
  /**
   * The next message still sends while the one before it is on its way (`sending`, or its
   * `onSubmit` not settled) and while `running`. Enter sends it, and with text in the box Send is
   * there for it, beside Stop while there is one. The host keeps the order: it takes the words into
   * `steers` at once, and sends them after the one before. Files on their own wait for that one.
   * @default false
   */
  queues?: boolean;
  /** Turn the whole card off: the text and every control in it. @default false */
  disabled?: boolean;
  /** Hold Send only: something isn't ready (offline, a file uploading). Say why in a `ComposerNotice`. @default false */
  submitDisabled?: boolean;
  /** Files going with the message; `ComposerAttachments` draws them. They count as something to send. @default undefined */
  attachments?: readonly ComposerAttachment[];
  /** × on an attachment; Backspace in the empty box takes the last one off. @default undefined */
  onRemoveAttachment?: (id: string) => void;
  /** Try again on a failed attachment. @default undefined */
  onRetryAttachment?: (id: string) => void;
  /** Files pasted or dropped on the card. Without it, they go nowhere. @default undefined */
  onFiles?: (files: File[]) => void;
  /** `dataTransfer` types the card takes besides files: a record row dragged in. @default undefined */
  dropTypes?: readonly string[];
  /** One of `dropTypes` was dropped. @default undefined */
  onDropData?: (data: DataTransfer) => void;
  /** ↑ in the empty box: bring back the last message to edit. @default undefined */
  onEditLast?: () => void;
  /**
   * With `onLongPaste`: a paste whose plain text would take the box past this many characters is
   * not inserted; it goes to `onLongPaste` instead. @default undefined
   */
  longPasteOver?: number;
  /** A paste too long for the box (`longPasteOver`): the host attaches it as a file. @default undefined */
  onLongPaste?: (text: string) => void;
  /** Messages that go next, in a strip behind the top of the card, the first on top. @default undefined */
  steers?: readonly ComposerSteer[];
  /** Take back the first message that goes next: the host puts its words ahead of what is in the box (`prepend`). @default undefined */
  onTakeBack?: (id: string) => void;
  /** The message that failed to send, under the card; `onSubmit`'s rejection shows otherwise. @default undefined */
  error?: React.ReactNode;
  /** A quiet line under the card: what the message will do ("Asha can't see this page yet"). @default undefined */
  hint?: React.ReactNode;
  /**
   * The most characters the text may hold, counted as it sends. A `n/max` count shows under the card
   * from 80% of it; past it the text is invalid with `maxLengthMessage` and does not send. Typing
   * and pasting are never cut. @default undefined
   */
  maxLength?: number;
  /** What is said under the card while the text is too long. @default (excess) => `Remove ${excess} characters` */
  maxLengthMessage?: (excess: number) => string;
  /** A row at the top of the open card: what goes with the text (a project update's health). @default undefined */
  lead?: React.ReactNode;
  /** `sm` beside a page's text: 28px controls and a tighter card. @default "default" */
  size?: ComposerSize;
  /**
   * Stay one line while you write (a comment box, CMT-1/CMT-7 v3): + at the left, the words, Send
   * at the right. Words that wrap or take a new paragraph grow it line by line in that row, + and
   * Send on its last line; files or a voice note open the card. Not with `lead`.
   * @default false
   */
  line?: boolean;
  /**
   * A line only, no drop: for a box that stands in a row with other controls (a start page's ask
   * beside its button).
   * @default false
   */
  flat?: boolean;
  /**
   * `comment` — the comment box as drawn (CMT-1, CMT-7 v3), for a box that stands in a thread: the
   * edge alone (no drop), 44px at rest with +, the mic and Send in 32px circles, the idle mic a
   * plain muted glyph. `CommentComposer` wears it, and so does a host's own box in a thread (a
   * record's log box) so that every box there is one box.
   * @default "default"
   */
  variant?: ComposerVariant;
  /** The starting text, as Markdown: a restored draft. @default undefined */
  defaultValue?: string;
  /** Every change of the text, as Markdown, and `""` once it sent. @default undefined */
  onValueChange?: (value: string) => void;
  /** Focus the text when it mounts. @default false */
  autoFocus?: boolean;
  /** Reach into the box. @default undefined */
  handleRef?: React.Ref<ComposerHandle>;
  /** The composer's words. @default undefined */
  labels?: ComposerLabels;
  /** The agent this thread talks to: first in the `@` list, among the agents. @default undefined */
  target?: Agent;
  /**
   * Keep the card open for the host's own reason. It rests at one line while it is empty, nothing in
   * it has focus and it holds nothing to keep in view (files, a notice, an error, an open menu).
   * @default false
   */
  holdOpen?: boolean;
  /**
   * The message just left the box: its words and the card's rect as it left. The thread renders
   * the new bubble with `motion-send` (an 8px rise on `state`), so the message reads as lifting
   * out of the composer. Called once per send, before `onSubmit` settles. @default undefined
   */
  onSent?: (sent: ComposerSent) => void;
}

/**
 * `Composer` — the root: a white card with a thin edge that darkens a little while the text has
 * focus, one line at rest and open while someone writes. It owns the turn. Enter sends and
 * Shift+Enter breaks the line, except on a phone, where return breaks the line and Send sends. Send
 * morphs in place — the bolt while the message goes (`state="sending"`), Stop while the agent works
 * (`running`), Stop held while it winds down (`stopping`). Typing carries on meanwhile; with
 * `queues`, Enter sends it to go next from that first moment on, which the host shows in `steers`.
 * Files dropped or pasted on the card go to `onFiles`.
 *
 * @example
 * <Composer state={state} onSubmit={send} onStop={stop} attachments={files} onFiles={upload}>
 *   <ComposerAttachments />
 *   <ComposerInput placeholder="Reply to Assistant" mentions={mentions} />
 *   <ComposerActions>
 *     <ComposerActionsStart>
 *       <ComposerAddButton menu={add} />
 *       <ModelEffortMenu {...model} />
 *     </ComposerActionsStart>
 *     <ComposerActionsEnd>
 *       <ComposerMic {...mic} />
 *       <ComposerSubmit />
 *     </ComposerActionsEnd>
 *   </ComposerActions>
 * </Composer>
 *
 * @example
 * <Composer size="sm" onSubmit={post} hint={hint} maxLength={10000}>
 *   <ComposerInput placeholder="Add a comment" submitOnEnter={false} />
 *   <ComposerActions>
 *     <ComposerActionsEnd>
 *       <ComposerCancel onClick={close} />
 *       <ComposerSubmit>Post</ComposerSubmit>
 *     </ComposerActionsEnd>
 *   </ComposerActions>
 * </Composer>
 */
export function Composer({
  children,
  onSubmit,
  onStop,
  state = "idle",
  queues = false,
  disabled = false,
  submitDisabled = false,
  attachments,
  onRemoveAttachment,
  onRetryAttachment,
  onFiles,
  dropTypes,
  onDropData,
  onEditLast,
  longPasteOver,
  onLongPaste,
  steers,
  onTakeBack,
  error: errorProp,
  hint,
  maxLength,
  maxLengthMessage,
  lead,
  size = "default",
  line = false,
  flat = false,
  variant = "default",
  defaultValue,
  onValueChange,
  autoFocus = false,
  handleRef,
  labels,
  holdOpen = false,
  onSent,
  target,
  className,
  ...props
}: ComposerProps) {
  const [body, setBody] = React.useState(defaultValue ?? "");
  // How many of its sends the host hasn't answered.
  const [out, setOut] = React.useState(0);
  const pending = out > 0;
  const [failed, setFailed] = React.useState(false);
  const [uploading, setUploading] = React.useState(0);
  // What the editor opens on. A new text goes into the living editor (`replace`); a new generation
  // is only for when there is none.
  const [draft, setDraft] = React.useState({
    generation: 0,
    value: defaultValue,
    focus: autoFocus,
  });
  // The newest one, known before React draws it: an older editor, still going, says nothing more.
  const generation = React.useRef(0);
  const box = React.useRef<TextEditHandle>(null);
  // Dictation: what the mic says it is doing, whether its unsettled words show, and a Send waiting
  // for the last of them.
  const mic = React.useRef<ComposerMicReport | null>(null);
  const [micState, setMicState] =
    React.useState<ComposerMicProps["state"]>("idle");
  const [cancelLabel, setCancelLabel] = React.useState("");
  const [hearing, setHearing] = React.useState(false);
  const [thrown, setThrown] = React.useState(false);
  const [settling, setSettling] = React.useState(false);
  const waits = React.useRef(false);
  // The sends on their way, from the press itself: a second press in the same moment finds the first.
  const going = React.useRef(0);
  // The same facts for the host's calls, which come between renders.
  const spokenFromRest = React.useRef(false);
  const wasResting = React.useRef(false);
  // `heard`: the mic got as far as listening. `finished`: the host said that all of it is in the text.
  const said = React.useRef({
    thrown: false,
    unsettled: false,
    heard: false,
    finished: false,
  });
  const card = React.useRef<HTMLDivElement>(null);
  const partsRef = React.useRef<HTMLDivElement>(null);
  const mentions = React.useRef<TextEditMentions | undefined>(undefined);
  const sentAt = React.useRef(0);
  const typedAt = React.useRef(-Infinity);
  // When the host last put words in (a saved draft, a starter prompt), and those words until they show.
  const putAt = React.useRef(-Infinity);
  const putWords = React.useRef<string | null>(null);
  const errorId = React.useId();
  const hintId = React.useId();

  const hasAttachments = !!attachments?.length;
  const working = state === "running" || state === "stopping";
  const sending = state === "sending" || (pending && !working);
  const excess =
    maxLength === undefined ? 0 : sendable(body).length - maxLength;
  const over = excess > 0;
  const error =
    errorProp ||
    (failed
      ? (labels?.sendFailed ?? "Couldn't send. Try again.")
      : over
        ? maxLengthMessage?.(excess) ||
          `Remove ${excess} ${excess === 1 ? "character" : "characters"}`
        : null);
  const empty = !sendable(body) && !hasAttachments;
  // Everything but the words: whether a send may go now. One at a time, unless the host queues
  // them; never while `stopping`, so nothing races the stop.
  const sendOpen =
    !!onSubmit &&
    !disabled &&
    !submitDisabled &&
    !over &&
    uploading === 0 &&
    (queues ? state !== "stopping" : !sending && !pending && !working);
  // The files in the box may still be those of the message on its way: they send nothing alone.
  const filesSend = hasAttachments && !sending && !pending;
  const canSend = sendOpen && (!!sendable(body) || filesSend);

  // The words in the box, for what comes between renders.
  const latest = React.useRef(body);
  const replace = React.useCallback(
    (value: string, focus: boolean) => {
      latest.current = value;
      putWords.current = value || null;
      if (value) putAt.current = performance.now();
      setBody(value);
      setFailed(false);
      // In the editor that is there: a new one would lose the keys pressed while it opens. With none
      // to take the text (the page is hidden), the next one opens on it.
      if (box.current?.setValue(value)) {
        if (focus) box.current.focus("end");
      } else {
        generation.current += 1;
        setDraft({ generation: generation.current, value, focus });
      }
      onValueChange?.(value);
    },
    [onValueChange],
  );
  // Ahead of what is there, so nothing typed is lost.
  const prepend = React.useCallback(
    (value: string, focus: boolean) => {
      const since = latest.current;
      replace(sendable(since) ? `${value}\n\n${since}` : value, focus);
    },
    [replace],
  );

  React.useImperativeHandle(
    handleRef,
    () => ({
      focus: () => box.current?.focus("end"),
      setValue: (value, options) => {
        // A Send still waiting for the mic was for the text that goes.
        waits.current = false;
        setSettling(false);
        replace(value, options?.focus ?? true);
      },
      prepend: (value, options) => {
        waits.current = false;
        setSettling(false);
        prepend(value, options?.focus ?? true);
      },
      uploadFiles: (files) => box.current?.uploadFiles(files),
      openMentionMenu: () => box.current?.openMentionMenu(),
      // Words that settle after ✕ are thrown away with the rest.
      setInterim: (text) => {
        if (said.current.thrown) return;
        said.current.unsettled = !!text;
        setHearing(!!text);
        box.current?.setInterim(text);
      },
      commitInterim: (text) => {
        if (said.current.thrown) return;
        said.current.unsettled = false;
        setHearing(false);
        box.current?.commitInterim(text);
      },
      clearInterim: (options) => {
        said.current.finished = !!options?.finished && !said.current.unsettled;
        said.current.unsettled = false;
        setHearing(false);
        box.current?.clearInterim();
      },
    }),
    [replace, prepend],
  );

  // The editor as it opens wants the caret: with `autoFocus`, or as a new generation.
  React.useEffect(() => {
    if (draft.focus) box.current?.focus("end");
  }, [draft]);

  const report = React.useCallback((next: ComposerMicReport | null) => {
    mic.current = next;
    if (next?.state === "listening") said.current.heard = true;
    setMicState(next?.state ?? "idle");
    if (next) setCancelLabel(next.cancelLabel);
  }, []);
  const speaking = micState !== "idle";
  React.useLayoutEffect(() => {
    if (!speaking) return;
    said.current = {
      thrown: false,
      unsettled: false,
      heard: mic.current?.state === "listening",
      finished: false,
    };
    setThrown(false);
    spokenFromRest.current = wasResting.current;
    box.current?.beginDictation();
  }, [speaking]);
  const cancelVoice = () => {
    said.current.thrown = true;
    setThrown(true);
    setSettling(false);
    setHearing(false);
    box.current?.discardDictation();
    const last = mic.current;
    if (last?.cancel) last.cancel();
    // Without its own way to throw words away, the host's mic stops; what it settles is dropped.
    // One already off stays off: a toggle would open it again.
    else if (last && last.state !== "stopping" && last.state !== "idle")
      last.toggle();
  };

  const submit = async (text: string, keepCaret = !resting) => {
    if (speaking) {
      // Send stops the mic and waits: the last words settle into the text, then it goes, once. After
      // ✕ it waits too: a mic still stopping could hand the host the words thrown away.
      if (!sendOpen || settling) return;
      if (thrown && !sendable(text) && !hasAttachments) return;
      waits.current = true;
      setSettling(true);
      if (!thrown && micState !== "stopping") mic.current?.toggle();
      return;
    }
    // The words given, not the last render's: typed before the editor loaded, they reach it with
    // the Enter that sends them, in the same moment.
    const behind = going.current > 0;
    if (!sendOpen || (behind && !queues)) return;
    if (!sendable(text) && (behind || !filesSend)) return;
    if (box.current?.pendingUploads()) return;
    // Beside a restored draft: words the editor hasn't taken yet would be lost with it.
    if (box.current?.pendingInput()) return;
    const value = sendable(text);
    // What failed goes back ahead of what came after it, and the caret with it, unless the person
    // has gone on to another field.
    const putBack = () => {
      const doc = card.current?.ownerDocument;
      const active = doc?.activeElement;
      // A dictated Send still waiting was for its own words, not for these too.
      waits.current = false;
      setSettling(false);
      prepend(value, !active || active === doc.body || holdsFocus());
    };
    if (!working) sentAt.current = Date.now();
    // The hand-off: where the words left from, before the box empties.
    if (onSent && card.current)
      onSent({ text: value, rect: card.current.getBoundingClientRect() });
    // Sent from the resting line (its Send), the card stays at rest; otherwise the caret stays.
    replace("", keepCaret);
    going.current += 1;
    setOut(going.current);
    try {
      if ((await onSubmit?.(value)) === false) putBack();
    } catch {
      putBack();
      setFailed(true);
    } finally {
      going.current -= 1;
      setOut(going.current);
    }
  };

  // The mic is off and a Send waits for it: it goes when everything said is in the text (the host
  // said so, or nobody was heard yet) or was thrown away. A dictation that failed, went away or
  // ended without a word about it may be cut off, so its text stays for the person to look at.
  const submitLatest = React.useRef(submit);
  React.useLayoutEffect(() => {
    submitLatest.current = submit;
  });
  React.useEffect(() => {
    if (speaking || !settling) return;
    let gone = false;
    void (async () => {
      await box.current?.flush();
      if (gone || !waits.current) return;
      waits.current = false;
      setSettling(false);
      const { thrown, heard, finished } = said.current;
      if (thrown || finished || !heard)
        void submitLatest.current(latest.current, !spokenFromRest.current);
    })();
    return () => {
      gone = true;
    };
  }, [speaking, settling]);

  const onEditorChange = (value: string, from: number) => {
    if (from !== generation.current || value === latest.current) return;
    typedAt.current = performance.now();
    latest.current = value;
    setBody(value);
    setFailed(false);
    onValueChange?.(value);
  };
  const onEditorSubmit = (value: string, from: number) => {
    if (from === generation.current) void submit(value);
  };

  // At rest: the card is empty, nothing in it has focus and nothing in it is to be kept in view.
  // A draft keeps it open (non-empty → expanded). Nothing is focused as it mounts, and what keeps
  // it open is read from its parts as given, so the first frame (the server's too) already has the
  // right shape.
  const mayRest =
    !sendable(body) &&
    !hearing &&
    !holdOpen &&
    !error &&
    !hasAttachments &&
    uploading === 0 &&
    state !== "sending" &&
    !holdsOpen(children);
  const [resting, setResting] = React.useState(mayRest);
  // `line`: the card keeps the resting line's shape while you write: +, the words, Send. Once the
  // words wrap it grows line by line in that same row (`wrapped`), + and Send on its last line, so
  // the text's width never changes and nothing flickers at the edge of a line. Files, or a voice
  // note, open the card.
  const [wrapped, setWrapped] = React.useState(false);
  if (wrapped && resting) setWrapped(false);
  const lined =
    line && !lead && !resting && !hasAttachments && uploading === 0 && !hearing;
  // Measured on the text itself, as it changes size: a word that wraps, Enter's empty line, a
  // narrower column, a late font, a restored draft whether or not it can be edited yet.
  const lineOpen = line && !lead && !resting;
  React.useLayoutEffect(() => {
    const el = card.current;
    if (!lineOpen || !el) return;
    let text: HTMLElement | null = null;
    let observer: ResizeObserver | undefined;
    const measure = () => {
      if (!text?.isConnected) {
        // The read view gives way to the editor as it loads: watch whichever is there now.
        if (text) observer?.unobserve(text);
        text = el.querySelector<HTMLElement>(
          "[data-slot=composer-input] .tiptap, [data-slot=composer-input] [data-slot=text-edit-read]",
        );
        if (text) observer?.observe(text);
      }
      if (!text) return;
      const style = getComputedStyle(text);
      const lineHeight = parseFloat(style.lineHeight) || 20;
      const height =
        text.scrollHeight -
        (parseFloat(style.paddingTop) || 0) -
        (parseFloat(style.paddingBottom) || 0);
      setWrapped(height > lineHeight * 1.5);
    };
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(measure);
      observer.observe(el);
    }
    measure();
    const swapped = new MutationObserver(measure);
    const input = el.querySelector("[data-slot=composer-input]");
    if (input) swapped.observe(input, { childList: true, subtree: true });
    return () => {
      observer?.disconnect();
      swapped.disconnect();
    };
  }, [lineOpen, body]);
  React.useLayoutEffect(() => {
    wasResting.current = resting;
  }, [resting]);
  // Counted again as the words show: a page that renders slowly would use the time up before.
  React.useLayoutEffect(() => {
    if (body && body === putWords.current) putAt.current = performance.now();
    putWords.current = null;
  }, [body]);
  const reducedMotion = usePrefersReducedMotion();
  // One box that changes size. Its parts are as tall as they are at once and stand on its foot; the
  // card follows them on its one motion, clipping them at the top, so the row under the text never
  // moves. A line typed in, and words the host puts in, open at once.
  React.useLayoutEffect(() => {
    const el = card.current;
    const inner = partsRef.current;
    if (!el || !inner || typeof ResizeObserver === "undefined") return;
    let natural = inner.offsetHeight;
    let moving: Animation | undefined;
    const observer = new ResizeObserver(() => {
      const next = inner.offsetHeight;
      if (next === natural) return;
      const edges = el.offsetHeight - el.clientHeight;
      const from =
        moving?.playState === "running" ? el.offsetHeight : natural + edges;
      const shown = natural > 0 && next > 0;
      natural = next;
      moving?.cancel();
      moving = undefined;
      if (!shown || reducedMotion || typeof el.animate !== "function") return;
      const now = performance.now();
      if (now - Math.max(typedAt.current, putAt.current) < TYPED_MS) return;
      moving = el.animate(
        [{ height: `${from}px` }, { height: `${next + edges}px` }],
        motion(el),
      );
    });
    observer.observe(inner);
    return () => {
      observer.disconnect();
      moving?.cancel();
    };
  }, [reducedMotion]);
  // At rest the text sits beside the +; in the open card it has its own line. It glides between the
  // two with the card's size, but words the host puts in stand there at once: gliding, they would
  // cross the row under them. Under reduced motion the card's parts fade in where they stand.
  const textWas = React.useRef<{ x: number; y: number } | null>(null);
  const gliding = React.useRef<Animation | undefined>(undefined);
  React.useLayoutEffect(() => {
    const from = textWas.current;
    textWas.current = null;
    // One still on its way was to the place before this one.
    gliding.current?.cancel();
    gliding.current = undefined;
    const el = card.current;
    const text = el?.querySelector<HTMLElement>("[data-slot=composer-input]");
    const to = from && el ? textOffset(el) : null;
    if (!from || !to || !text || typeof text.animate !== "function") return;
    if (performance.now() - putAt.current < TYPED_MS) return;
    if (reducedMotion) {
      partsRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: tokenMs(getComputedStyle(text), "--duration-quick"),
      });
      return;
    }
    gliding.current = text.animate(
      [
        { transform: `translate(${from.x - to.x}px, ${from.y - to.y}px)` },
        { transform: "none" },
      ],
      motion(text),
    );
  }, [resting]); // eslint-disable-line react-hooks/exhaustive-deps -- only a change of shape moves the text
  // What took focus last in the card or in a layer opened from it (a menu's portal: its focus events
  // come through React).
  const focusedLast = React.useRef<EventTarget | null>(null);
  /** Focus is in the card, or in a layer opened from it. */
  const holdsFocus = () => {
    const active = card.current?.ownerDocument.activeElement;
    return (
      !!active &&
      (card.current!.contains(active) || focusedLast.current === active)
    );
  };
  const settled = React.useRef(false);
  const layer = React.useRef<MutationObserver | null>(null);
  React.useEffect(() => () => layer.current?.disconnect(), []);
  const evaluate = () => {
    const el = card.current;
    if (!el) return;
    const active = el.ownerDocument.activeElement;
    // A menu that closes keeps focus for a moment, then gives it back to its button, which must still
    // be there. Look again as the page's layers go, since focus may never come back.
    const layered = holdsFocus() && !el.contains(active);
    if (!layered) {
      layer.current?.disconnect();
      layer.current = null;
    } else if (!layer.current) {
      layer.current = new MutationObserver(() =>
        requestAnimationFrame(() => evaluateLatest.current()),
      );
      layer.current.observe(el.ownerDocument.body, {
        childList: true,
        subtree: true,
      });
    }
    // A click on what the resting line keeps (Send, Stop, the agent) does its job without opening
    // the card under the pointer; the text, or a key that moves focus in, opens it. An open card
    // stays open while any of its controls has focus.
    const reached =
      !!active &&
      el.contains(active) &&
      !settled.current &&
      !(
        wasResting.current &&
        active.closest("[data-rest-keep]") &&
        !active.matches(":focus-visible")
      );
    const next =
      mayRest && !reached && !layered && !el.querySelector(HOLDS_OPEN);
    // Where the text stood before the shape changes; asked again before it does, the first answer.
    textWas.current =
      next === wasResting.current ? null : (textWas.current ?? textOffset(el));
    setResting(next);
  };
  const settle = () => {
    box.current?.focus("end");
    settled.current = true;
    evaluate();
  };
  const unsettle = () => {
    if (!settled.current) return;
    settled.current = false;
    evaluate();
  };
  // The observers and handlers call the latest `evaluate` (what may rest changes with the props).
  const evaluateLatest = React.useRef(evaluate);
  React.useLayoutEffect(() => {
    evaluateLatest.current = evaluate;
    evaluate();
  }, [mayRest, body]); // eslint-disable-line react-hooks/exhaustive-deps -- `evaluate` reads only these and refs
  React.useEffect(() => {
    const el = card.current;
    if (!el) return;
    // A menu opening or closing, a notice or a chip coming or going.
    const observer = new MutationObserver(() => evaluateLatest.current());
    observer.observe(el, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["aria-expanded", "data-composer-hold"],
    });
    return () => observer.disconnect();
  }, []);

  // Enter and leave fire for every child the drag crosses, so count them.
  const drags = React.useRef(0);
  const [dragging, setDragging] = React.useState(false);
  const takesFiles = !!onFiles && !disabled;
  const takesLongPaste =
    !!onLongPaste && longPasteOver !== undefined && !disabled;
  const canDrop = takesFiles || (!!dropTypes?.length && !disabled);
  React.useEffect(() => {
    if (canDrop) return;
    drags.current = 0;
    setDragging(false);
  }, [canDrop]);

  const context: ComposerContextValue = {
    state,
    size,
    resting,
    disabled,
    labels,
    body,
    draft,
    box,
    onEditorChange,
    onEditorSubmit,
    send: () => void submit(latest.current),
    settle,
    canSend,
    sendOpen,
    sending,
    pending,
    working,
    empty,
    queues,
    stop:
      working && onStop
        ? () => {
            if (disabled) return;
            if (Date.now() - sentAt.current > STOP_GUARD_MS) onStop();
          }
        : undefined,
    describedBy:
      [error ? errorId : null, hint ? hintId : null]
        .filter(Boolean)
        .join(" ") || undefined,
    over,
    onUploads: setUploading,
    mentions,
    parts: partsRef,
    attachments,
    onRemoveAttachment,
    onRetryAttachment,
    target,
    voice: {
      live:
        (micState === "listening" || micState === "stopping" || settling) &&
        !thrown,
      settling,
      cancelLabel,
      report,
      cancel: cancelVoice,
    },
  };
  return (
    <ComposerContext.Provider value={context}>
      <ComposerDisabledContext.Provider value={disabled}>
        <div
          data-slot="composer"
          data-state={state}
          data-size={size}
          className={cn(
            "@container/composer-root relative flex min-w-0 flex-col",
            className,
          )}
          {...props}
        >
          <NextStrip
            steers={steers}
            onTakeBack={onTakeBack}
            disabled={disabled}
            labels={labels}
          />
          <div
            ref={card}
            data-slot="composer-box"
            // `line` while the words fit one line: the resting shape, with the caret in it.
            data-rest={resting || lined ? "" : undefined}
            data-line={lined ? "" : undefined}
            // The line's words wrap: it grows line by line, + and Send on its last line.
            data-grown={lined && wrapped ? "" : undefined}
            // Words or files are in it: what opens a closed `ComposerPill`.
            data-filled={empty ? undefined : ""}
            data-size={size}
            data-voice={context.voice.live ? "" : undefined}
            // A bordered field group around text entry: its border is the text's focus cue, and
            // base.css hangs the forced-colours focus outline on it (FOC-16/FOC-14).
            data-field-group=""
            data-disabled={disabled ? "" : undefined}
            data-dragging={dragging ? "" : undefined}
            className={cn(
              // One radius; the hairline darkens a little while the text has focus (FOC-14's
              // text-entry cue). Nothing on it ever turns red: a failed send says so under it.
              "group/composer @container/composer relative flex min-w-0 flex-col justify-end overflow-clip rounded-overlay corner-scope",
              composerSurfaceVariants({ flat: flat || variant === "comment" }),
              variant === "comment" && [
                // As drawn: the idle mic is a plain muted glyph.
                "[&_[data-slot=composer-mic][data-state=idle]]:bg-transparent [&_[data-slot=composer-mic][data-state=idle]]:text-muted-foreground [&_[data-slot=composer-mic][data-state=idle]:hover]:text-foreground [&_[data-slot=composer-mic][data-state=idle]_svg:not([data-icon-tone])]:text-current",
                // The resting line: + in a 32px soft circle, the mic or the round Send beside it, 44px
                // with the edge. A labelled Send ("Log call") keeps its own width.
                size === "default" &&
                  "[&_:is([data-slot=composer-add],[data-slot=composer-mic],[data-slot=composer-send][data-face])]:size-8 [&[data-rest]>[data-slot=composer-parts]]:p-1.25",
              ],
              disabled && "bg-muted/40",
            )}
            onFocus={(event) => {
              // The caret is in the text now, and stays there after the Send.
              if (event.target.matches("[contenteditable=true]"))
                spokenFromRest.current = false;
              focusedLast.current = event.target;
              evaluateLatest.current();
            }}
            onPointerDownCapture={unsettle}
            onBlur={() => {
              settled.current = false;
              // Focus moves on after blur: look once it has landed.
              requestAnimationFrame(() => evaluateLatest.current());
            }}
            onMouseDown={(event) => {
              const slot = (event.target as HTMLElement).dataset?.slot;
              if (disabled || !slot || !CHROME_SLOTS.has(slot)) return;
              event.preventDefault();
              box.current?.focus("end");
            }}
            onKeyDownCapture={(event) => {
              const inBox = (event.target as HTMLElement).closest(
                "[role=textbox]",
              );
              if (!STILL_KEYS.has(event.key)) unsettle();
              const plain =
                !event.shiftKey &&
                !event.altKey &&
                !event.metaKey &&
                !event.ctrlKey &&
                !event.nativeEvent.isComposing;
              if (
                event.key === "Backspace" &&
                !disabled &&
                onRemoveAttachment &&
                hasAttachments &&
                inBox &&
                isBlank(inBox, body) &&
                plain
              ) {
                event.preventDefault();
                event.stopPropagation();
                onRemoveAttachment(attachments![attachments!.length - 1]!.id);
                return;
              }
              if (
                event.key !== "ArrowUp" ||
                !onEditLast ||
                !inBox ||
                !isBlank(inBox, body) ||
                hasAttachments ||
                !plain
              )
                return;
              event.preventDefault();
              event.stopPropagation();
              onEditLast();
            }}
            onPasteCapture={
              takesFiles || takesLongPaste
                ? (event) => {
                    const text =
                      event.clipboardData?.getData("text/plain") ?? "";
                    // Only a paste into the message editor; the length counts what the paste
                    // replaces (the selection) as gone.
                    const editor =
                      event.target instanceof Element
                        ? event.target.closest('[contenteditable="true"]')
                        : null;
                    const selection = editor ? window.getSelection() : null;
                    const replaced =
                      selection &&
                      selection.rangeCount > 0 &&
                      editor!.contains(selection.anchorNode) &&
                      editor!.contains(selection.focusNode)
                        ? selection.toString().length
                        : 0;
                    if (
                      takesLongPaste &&
                      text &&
                      editor &&
                      event.currentTarget.contains(editor) &&
                      body.length - replaced + text.length > longPasteOver!
                    ) {
                      event.preventDefault();
                      event.stopPropagation();
                      onLongPaste!(text);
                      return;
                    }
                    if (!takesFiles) return;
                    const files = Array.from(event.clipboardData?.files ?? []);
                    // A spreadsheet's cells paste as text with a picture of them: the text is meant.
                    if (!files.length || text) return;
                    event.preventDefault();
                    event.stopPropagation();
                    onFiles?.(files);
                  }
                : undefined
            }
            onDragEnterCapture={
              canDrop
                ? (event) => {
                    if (!takesDrag(event, takesFiles, dropTypes)) return;
                    drags.current += 1;
                    setDragging(true);
                  }
                : undefined
            }
            onDragOverCapture={
              canDrop
                ? (event) => {
                    if (takesDrag(event, takesFiles, dropTypes))
                      event.preventDefault();
                  }
                : undefined
            }
            onDragLeaveCapture={
              canDrop
                ? (event) => {
                    if (!takesDrag(event, takesFiles, dropTypes)) return;
                    drags.current = Math.max(0, drags.current - 1);
                    if (drags.current === 0) setDragging(false);
                  }
                : undefined
            }
            onDropCapture={
              canDrop
                ? (event) => {
                    if (!takesDrag(event, takesFiles, dropTypes)) return;
                    drags.current = 0;
                    setDragging(false);
                    event.preventDefault();
                    event.stopPropagation();
                    const files = Array.from(event.dataTransfer?.files ?? []);
                    if (takesFiles && files.length) onFiles?.(files);
                    else onDropData?.(event.dataTransfer);
                  }
                : undefined
            }
          >
            <div
              ref={partsRef}
              data-slot="composer-parts"
              // At rest one row: 6px in, its 36px controls make it 50px tall with the card's edge
              // (`composerRestClasses` says the same for a field that stands in for it).
              className="relative flex min-w-0 shrink-0 flex-col group-data-rest/composer:flex-row group-data-rest/composer:not-group-data-grown/composer:items-center group-data-rest/composer:gap-1.5 group-data-rest/composer:p-1.5 group-data-grown/composer:items-end"
            >
              {lead ? (
                <div
                  data-slot="composer-lead"
                  className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5 px-3.5 pt-3 group-data-rest/composer:hidden"
                >
                  {lead}
                </div>
              ) : null}
              {children}
            </div>
            {dragging ? (
              <div
                aria-hidden
                data-slot="composer-drop"
                className="pointer-events-none absolute inset-0 z-10 grid place-items-center rounded-[inherit] border-2 border-dashed border-primary bg-background/90 text-sm font-medium text-primary-text"
              >
                {labels?.drop ?? "Drop to add to chat"}
              </div>
            ) : null}
          </div>
          {error ? (
            <p
              id={errorId}
              role="alert"
              data-slot="composer-error"
              className="mt-1.5 px-3.5 text-xs text-destructive-text"
            >
              {error}
            </p>
          ) : null}
          {hint ? (
            <p
              id={hintId}
              data-slot="composer-hint"
              className="mt-1.5 px-3.5 text-xs text-muted-foreground"
            >
              {hint}
            </p>
          ) : null}
          {maxLength !== undefined ? (
            <FieldCounter
              value={sendable(body)}
              maxLength={maxLength}
              className="self-end px-3.5 pt-1"
            />
          ) : null}
        </div>
      </ComposerDisabledContext.Provider>
    </ComposerContext.Provider>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Dock — where the composer stands over its conversation
 * ----------------------------------------------------------------------------------------------*/

/** How near the end still counts as being there: the scroller's own 8px. */
const AT_END = 8;

/** The keys the scroller takes for a reader's own scrolling. */
const SCROLL_KEYS = new Set([
  " ",
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
]);

/** Props accepted by `ComposerDock`. */
export interface ComposerDockProps extends React.ComponentPropsWithRef<"div"> {
  /** The colour the conversation fades into: that of what it scrolls on. @default "var(--background)" */
  ground?: string;
}

/**
 * `ComposerDock` — the foot of a scrolling conversation: it holds the `Composer` at the bottom of the
 * scroller, over the messages, which fade out behind it, and the scroller's ↓ button centred 8px
 * above whatever stands in it, so the button moves with the composer as it grows. A reader at the end
 * of the thread stays there while it does. Put it inside the
 * scroller (or the page that scrolls), straight after the messages, whose
 * content needs no bottom padding of its own. Give the gap around the card as this
 * part's padding, never as a margin, so nothing shows beside or under it.
 *
 * @example
 * <MessageScrollerViewport className="scroll-fade-none">
 *   <MessageScrollerContent>{messages}</MessageScrollerContent>
 *   <ComposerDock className="px-2 pb-2">
 *     <ThreadJumpToLatest count={unseen} />
 *     <Composer onSubmit={send}>…</Composer>
 *   </ComposerDock>
 * </MessageScrollerViewport>
 */
export function ComposerDock({
  ref,
  ground,
  className,
  style,
  onKeyDown,
  children,
  ...props
}: ComposerDockProps) {
  const dock = React.useRef<HTMLDivElement>(null);
  const mergedRef = React.useMemo(
    () => mergeRefs<HTMLDivElement>(dock, ref),
    [ref],
  );
  // `MessageScrollerContent` leaves the dock's height and 24px free under the last message and the dock stands
  // in that room, so to the scroller the end is the end of what can be read, not what the dock
  // covers. It grows over the messages, and a reader at the end is kept there: the last line rises
  // with the card. Anyone further up stays where they are, and so does one whose last message grew
  // under them: where they are is measured as the dock grows, never remembered.
  React.useLayoutEffect(() => {
    const el = dock.current;
    const room = el?.parentElement;
    if (!el || !room) return;
    // Looked up when it is needed, never kept: a thread that goes from a panel to the page, or over
    // a breakpoint, is scrolled by something else from then on.
    const scrollerOf = () => {
      let scroller: HTMLElement | null = room;
      while (
        scroller &&
        !/auto|scroll/.test(getComputedStyle(scroller).overflowY)
      )
        scroller = scroller.parentElement;
      return scroller;
    };
    let height = el.offsetHeight;
    const stand = () => {
      room.style.setProperty(
        "--composer-dock",
        `calc(${height}px + var(--spacing) * 6)`,
      );
      // Only over room that is really there: content with its own padding ends above the dock.
      const content = el.previousElementSibling;
      const free = content
        ? parseFloat(getComputedStyle(content).paddingBottom)
        : 0;
      el.style.marginTop = free >= height ? `${-height}px` : "";
    };
    // `grown` is what the dock has just added below the end the reader knew.
    const grow = (grown: number) => {
      const page = scrollerOf() ?? document.documentElement;
      const left = () => page.scrollHeight - page.clientHeight - page.scrollTop;
      const atEnd = left() - grown <= AT_END;
      // The scroller holds a message at the top with its spacer: the end is not what is read.
      const anchored = room.querySelector(
        "[data-message-scroller-spacer]:not([hidden])",
      );
      stand();
      // A card that asks stays under the pointer that is on it (`useStickToBottom`).
      const pressing = room.querySelector("[data-under-pointer]");
      if (atEnd && !anchored && !pressing && left() > 0)
        page.scrollTo({ top: page.scrollHeight, behavior: "instant" });
      // A shorter dock moved the view up with the end. Told now, not a frame later: by then the
      // thread may have grown, and it would read as the reader's own move up.
      if (grown < 0 && left() <= 1)
        (page === document.documentElement ? window : page).dispatchEvent(
          new Event("scroll"),
        );
    };
    grow(0);
    const observer = new ResizeObserver(() => {
      const grown = el.offsetHeight - height;
      if (!grown) return;
      height += grown;
      grow(grown);
    });
    observer.observe(el);
    // Keyboard focus in the thread is brought clear of the dock, which the browser takes for free
    // room. Not `scroll-padding`: that scrolls the thread whenever the composer itself has focus.
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      if (target.contains(el) || el.contains(target)) return;
      if (!target.matches(":focus-visible")) return;
      const { top, bottom } = target.getBoundingClientRect();
      const hidden = bottom + AT_END - el.getBoundingClientRect().top;
      // Something taller than the room shows its start.
      const scroller = scrollerOf();
      const above =
        top - Math.max(0, scroller?.getBoundingClientRect().top ?? 0);
      if (hidden > 0 && above > 0)
        (scroller ?? document.documentElement).scrollBy({
          top: Math.min(hidden, above),
          behavior: "instant",
        });
    };
    room.addEventListener("focusin", onFocusIn);
    return () => {
      observer.disconnect();
      room.style.removeProperty("--composer-dock");
      room.removeEventListener("focusin", onFocusIn);
    };
  }, []);
  return (
    <div
      ref={mergedRef}
      data-slot="composer-dock"
      className={cn(
        "@container/composer-root sticky bottom-0 isolate z-10 transition-none px-2 pb-[calc(var(--spacing)*2+env(safe-area-inset-bottom))]",
        // The button is drawn first, so it slides behind the composer as it leaves.
        // Any depth: a thread may draw it here through a portal.
        "**:data-[slot=message-scroller-button]:data-[direction=end]:bottom-full **:data-[slot=message-scroller-button]:data-[direction=end]:mb-2",
        className,
      )}
      style={
        ground
          ? ({ "--composer-ground": ground, ...style } as React.CSSProperties)
          : style
      }
      onKeyDown={(event) => {
        onKeyDown?.(event);
        // Moving the caret is not scrolling the thread, which would stop following its end.
        if (
          SCROLL_KEYS.has(event.key) &&
          (event.target as HTMLElement).matches(
            "input, textarea, [contenteditable=true]",
          )
        )
          event.stopPropagation();
      }}
      {...props}
    >
      <div
        aria-hidden
        data-slot="composer-veil"
        className="pointer-events-none absolute inset-x-0 -top-3 bottom-0 -z-10 composer-veil composer-narrow:-top-6"
      />
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Notice
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `ComposerNotice`. */
export interface ComposerNoticeProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /** What the person should know: "Reconnecting — your agent kept working". */
  children: React.ReactNode;
  /**
   * `info` is neutral; `warning` draws ⚠ in the warning ink; `progress` leads with the
   * bolt's Pulse (Reconnecting, Stopping: waiting, not working), the one moving thing. The card
   * never turns red. @default "info"
   */
  tone?: "info" | "warning" | "progress";
  /** Replaces the tone's lead. @default ⓘ, ⚠ or the pulsing bolt by tone */
  icon?: React.ReactNode;
  /** One small action at the end: a `Button size="xs" variant="ghost"` such as Reload. @default undefined */
  action?: React.ReactNode;
  /** Adds ✕: the person closes the notice. @default undefined */
  onDismiss?: () => void;
  /** ✕'s name. @default "Dismiss" */
  dismissLabel?: string;
  /**
   * The notice appeared because of something the person just did (a send was held, the network
   * dropped): announce it politely. A notice present when the chat opens stays silent.
   * @default false
   */
  live?: boolean;
}

const NOTICE_LEAD = {
  info: <Info aria-hidden className="text-muted-foreground" />,
  warning: <TriangleAlert aria-hidden className="text-warning-text" />,
  // R15: waiting on the connection is the agent's Pulse, the same mark the person reads as "waiting".
  progress: <AgentActivityMark state="thinking" />,
} as const;

/**
 * `ComposerNotice` — a line on the card's top edge, edge to edge with a hairline under it: a
 * lead, the words, an optional action and an optional ✕. Put it first in the card: reconnecting,
 * offline, a held send, a limit. One shows at a time, the first given.
 *
 * @example
 * <Composer submitDisabled={!online}>
 *   {!online ? <ComposerNotice tone="warning" live>You're offline. Your message waits here.</ComposerNotice> : null}
 *   <ComposerInput />
 * </Composer>
 */
export function ComposerNotice({
  tone = "info",
  icon,
  action,
  onDismiss,
  dismissLabel = "Dismiss",
  live = false,
  className,
  children,
  ...props
}: ComposerNoticeProps) {
  return (
    <div
      data-slot="composer-notice"
      data-tone={tone}
      role={live ? "status" : undefined}
      className={cn(
        // One at a time: the first given is the one that shows.
        "flex min-h-9.5 min-w-0 animate-in items-center gap-2 border-b border-thread-hairline px-4 py-1 text-small text-muted-foreground duration-state ease-enter fade-in-0 has-[button]:pe-1.5 [&~[data-slot=composer-notice]]:hidden",
        className,
      )}
      {...props}
    >
      <span className="inline-flex shrink-0 items-center [&_svg:not([class*='size-'])]:size-3.5">
        {icon ?? NOTICE_LEAD[tone]}
      </span>
      <span
        // MOT-19: a progress notice ("Reconnecting", "Sending") is live words: the sweep runs
        // while it shows and the notice leaves when the state ends.
        className={cn(
          "min-w-0 flex-1 leading-5",
          tone === "progress" && "shimmer-live",
        )}
      >
        {children}
      </span>
      {action || onDismiss ? (
        <span className="inline-flex shrink-0 items-center gap-1">
          {action}
          {onDismiss ? (
            <Button
              size="icon-xs"
              variant="ghost"
              aria-label={dismissLabel}
              onClick={onDismiss}
            >
              <X aria-hidden />
            </Button>
          ) : null}
        </span>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Attachments
 * ----------------------------------------------------------------------------------------------*/

/** A picture's upload as a still ring in glass (0–1): a quiet track and the done arc. */
function ProgressRing({ value }: { value: number }) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <span className="grid size-8 place-items-center rounded-full bg-scrim/45 backdrop-blur-sm">
      <span
        aria-hidden
        data-slot="composer-attachment-progress"
        className="block size-5 shrink-0 rounded-full [mask-image:radial-gradient(farthest-side,transparent_calc(100%-2.5px),black_calc(100%-2px))]"
        style={{
          backgroundImage: `conic-gradient(var(--scrim-foreground) ${percent}%, color-mix(in oklab, var(--scrim-foreground) 35%, transparent) 0)`,
        }}
      />
    </span>
  );
}

/**
 * One attachment, 56px tall, its corner nested in the card's (`--corner-composer-inner`, through the
 * row's `corner-scope`). A picture or a video's frame fills a square (a video adds a play mark and
 * its length; uploading dims it under a filling ring, and one that failed shows Try again in its
 * centre). Any other file is a card: its coloured tile and name, and under it the type and size, how
 * far it uploaded, or "Didn't upload" with Try again. ✕ shows on hover and keyboard focus (always on
 * a touch screen); Backspace or Delete on it takes it off.
 */
function AttachmentItem({
  attachment,
  onRemove,
  onRetry,
  disabled,
  labels,
}: {
  attachment: ComposerAttachment;
  disabled: boolean;
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
  labels?: ComposerLabels;
}) {
  const { id, name, mediaType, thumbUrl, size, duration, progress, error } =
    attachment;
  const uploading = progress !== undefined && !error;
  const removeLabel = labels?.removeAttachment?.(name) ?? `Remove ${name}`;
  const retryLabel = labels?.retryAttachment?.(name) ?? `Try ${name} again`;
  const state = error ? "error" : uploading ? "uploading" : "ready";
  const percent = uploading
    ? Math.round(Math.min(1, Math.max(0, progress)) * 100)
    : null;
  const video = mediaType.startsWith("video/");
  const picture = !!thumbUrl && (video || mediaType.startsWith("image/"));
  const named =
    percent !== null
      ? `${name}, ${percent}%`
      : error
        ? `${name}, ${error}`
        : name;
  const tile = (
    <span
      role={picture ? "img" : "group"}
      tabIndex={0}
      aria-label={named}
      data-slot="composer-attachment-tile"
      onKeyDown={(event) => {
        if (
          (event.key === "Backspace" || event.key === "Delete") &&
          onRemove &&
          !disabled
        ) {
          event.preventDefault();
          onRemove(id);
        }
      }}
      className={cn(
        "block rounded-[inherit] outline-none",
        picture ? "absolute inset-0 bg-muted" : "flex h-full items-center",
      )}
    />
  );
  return (
    <li
      data-slot="composer-attachment"
      data-kind={picture ? (video ? "video" : "image") : "file"}
      data-state={state}
      className={cn(
        "group/attachment relative h-14 shrink-0 rounded-(--corner-inner)",
        picture
          ? "w-14 overflow-hidden"
          : "max-w-60 border border-border bg-background px-2.5",
        // On a touch screen the ✕ always shows: the name ends before it.
        !picture && onRemove && "pointer-coarse:pe-7",
      )}
    >
      {picture ? (
        <>
          <Tooltip>
            <TooltipTrigger render={tile}>
              <img
                src={thumbUrl}
                alt=""
                className={cn(
                  "size-full object-cover",
                  state !== "ready" && "opacity-45",
                )}
              />
              {/* A hairline inside the picture, so a white photo keeps its edge. */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_var(--thread-hairline)]"
              />
              {video && state === "ready" ? (
                <>
                  <span
                    aria-hidden
                    className="absolute inset-0 grid place-items-center"
                  >
                    <span className="grid size-6 place-items-center rounded-full bg-scrim/40 text-scrim-foreground backdrop-blur-sm">
                      <Play className="ms-px size-3 fill-current" />
                    </span>
                  </span>
                  {duration ? (
                    <span
                      aria-hidden
                      className="absolute end-1 bottom-1 rounded-mark bg-scrim/50 px-1 text-2xs leading-3.5 font-medium text-scrim-foreground tabular-nums"
                    >
                      {duration}
                    </span>
                  ) : null}
                </>
              ) : null}
              {uploading ? (
                <span className="absolute inset-0 grid place-items-center">
                  <ProgressRing value={progress} />
                </span>
              ) : null}
              {error && !onRetry ? (
                <span className="absolute inset-0 grid place-items-center">
                  <TriangleAlert
                    aria-hidden
                    className="size-4 text-warning-text"
                  />
                </span>
              ) : null}
            </TooltipTrigger>
            <TooltipContent>
              {name}
              {size ? <span className="opacity-70"> · {size}</span> : null}
            </TooltipContent>
          </Tooltip>
          {error && onRetry ? (
            <Button
              variant="ghost"
              aria-label={retryLabel}
              data-slot="composer-attachment-retry"
              disabled={disabled}
              onClick={() => onRetry(id)}
              className="absolute inset-0 grid size-auto h-auto place-items-center rounded-[inherit] p-0 hover:bg-transparent hover:bg-none dark:hover:bg-transparent"
            >
              <span className="grid size-7 place-items-center rounded-full bg-background/85 text-destructive-text shadow-[0_0_0_1px_var(--thread-hairline)]">
                <RotateCw
                  aria-hidden
                  className="size-3.5 text-destructive-text"
                  strokeWidth={2.2}
                />
              </span>
            </Button>
          ) : null}
        </>
      ) : (
        <Tooltip>
          <TooltipTrigger render={tile}>
            <FileLine
              contentType={mediaType}
              name={name}
              size={size}
              detail={
                error ? (
                  <span className="flex min-w-0 gap-1">
                    <span className="truncate text-destructive-text">
                      {labels?.notUploaded ?? "Didn't upload"}
                    </span>
                    {onRetry ? (
                      <Button
                        variant="inline"
                        aria-label={retryLabel}
                        data-slot="composer-attachment-retry"
                        disabled={disabled}
                        onClick={() => onRetry(id)}
                        className="text-xs text-foreground underline underline-offset-2"
                      >
                        {labels?.tryAgain ?? "Try again"}
                      </Button>
                    ) : null}
                  </span>
                ) : percent !== null ? (
                  <span className="tabular-nums">
                    {labels?.uploading?.(percent) ?? `Uploading ${percent}%`}
                  </span>
                ) : undefined
              }
            />
          </TooltipTrigger>
          <TooltipContent>{error ? `${name}: ${error}` : name}</TooltipContent>
        </Tooltip>
      )}
      {onRemove ? (
        <Button
          size="icon-xs"
          variant="ghost"
          aria-label={removeLabel}
          data-slot="composer-attachment-remove"
          disabled={disabled}
          onClick={() => onRemove(id)}
          className={cn(
            tileOverlayButtonClasses,
            "absolute end-1 top-1 size-4.5 min-w-0 opacity-0 transition-opacity duration-quick ease-standard group-focus-within/attachment:opacity-100 group-hover/attachment:opacity-100 pointer-coarse:opacity-100 [&_svg:not([class*='size-'])]:size-3",
            // On a file's card there is no picture under it: the circle is a step darker in light, so
            // the ✕ keeps 3:1, and light in dark, where a dark circle would be lost.
            !picture &&
              "bg-scrim/50 dark:bg-scrim-foreground/25 dark:hover:bg-scrim-foreground/35",
          )}
        >
          <X aria-hidden strokeWidth={2.5} />
        </Button>
      ) : null}
    </li>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Quote
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `ComposerQuote`. */
export interface ComposerQuoteProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /** The quoted words, as Markdown: shown as plain text, each mention as this reader may see it. */
  text: string;
  /** Who wrote them, for a screen reader ("Quote from Sales"). @default undefined */
  author?: string;
  /** Takes the quote off; the typed text stays. Without it there is no ✕. @default undefined */
  onRemove?: () => void;
}

/**
 * `ComposerQuote` — the words being replied to, inside the card above the text: a 2px rule, the
 * quote wrapped at the card's width and cut at three lines with a fade (a screen reader gets all of
 * it), and ✕ level with its first line. It keeps a resting card open.
 * Give it first, before `ComposerAttachments`; sending the quote with the message is the host's job.
 *
 * @example
 * <Composer onSubmit={send}>
 *   {quote ? <ComposerQuote author={quote.author} text={quote.text} onRemove={unquote} /> : null}
 *   <ComposerInput placeholder="Reply to Sales…" />
 * </Composer>
 */
export function ComposerQuote({
  text,
  author,
  onRemove,
  className,
  ...props
}: ComposerQuoteProps) {
  const { box, disabled, labels } = useComposer("ComposerQuote");
  const shown = useShownText()(text)
    .replace(/[^\S\n]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .trim();
  const words = React.useRef<HTMLQuoteElement>(null);
  const [clipped, setClipped] = React.useState(false);
  React.useLayoutEffect(() => {
    const el = words.current;
    if (!el) return;
    const measure = () => setClipped(el.scrollHeight - el.clientHeight > 1);
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [shown]);
  return (
    <div
      data-slot="composer-quote"
      role="group"
      aria-label={
        labels?.quote?.(author) ?? (author ? `Quote from ${author}` : "Quote")
      }
      className={cn("min-w-0 shrink-0", className)}
      {...props}
    >
      {/* The rule stands on the text's own inset. */}
      <div className="px-4 pt-3 pb-0.5">
        <div className="flex min-w-0 items-start gap-1 border-s-2 border-input ps-3">
          <blockquote
            ref={words}
            data-clipped={clipped ? "" : undefined}
            className="max-h-[3lh] min-w-0 flex-1 overflow-hidden text-small wrap-anywhere whitespace-pre-line text-muted-foreground data-clipped:mask-b-from-[calc(100%-1.25lh)] data-clipped:mask-b-to-100%"
          >
            {shown}
          </blockquote>
          {onRemove ? (
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label={labels?.removeQuote ?? "Remove quote"}
              data-slot="composer-quote-remove"
              disabled={disabled}
              // A press leaves the caret where it is; from the keyboard, focus goes on to the text
              // rather than away with the button.
              onMouseDown={(event) => event.preventDefault()}
              onClick={(event) => {
                const held =
                  event.currentTarget.ownerDocument.activeElement ===
                  event.currentTarget;
                onRemove();
                if (held) box.current?.focus("end");
              }}
              className="-my-0.5 -me-1.5"
            >
              <X aria-hidden />
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/** Props accepted by `ComposerAttachments`. */
export interface ComposerAttachmentsProps extends Omit<
  React.ComponentPropsWithRef<"ul">,
  "children"
> {
  /**
   * Other things that travel with the message, after the files: the page's chip, a skill for this
   * turn. @default undefined
   */
  children?: React.ReactNode;
}

/**
 * `ComposerAttachments` — one row above the text, one height: the root's `attachments` 8px apart
 * (pictures and videos as 56px thumbnails, other files as cards with their coloured tile, name, type
 * and size; how far they uploaded, Try again when they didn't, ✕ on hover), then its children. Many
 * scroll sideways and fade at the edge that has more (`scroll-edge-x`); with nothing in it, it
 * renders nothing.
 *
 * @example
 * <Composer attachments={files} onRemoveAttachment={remove} onRetryAttachment={retry}>
 *   <ComposerAttachments><ComposerChip readOnly>SR-12</ComposerChip></ComposerAttachments>
 *   <ComposerInput />
 * </Composer>
 */
export function ComposerAttachments({
  className,
  ...props
}: ComposerAttachmentsProps) {
  const composer = useComposer("ComposerAttachments");
  return (
    <ComposerFileRow
      data-slot="composer-attachments"
      attachments={composer.attachments}
      onRemove={composer.onRemoveAttachment}
      onRetry={composer.onRetryAttachment}
      disabled={composer.disabled}
      labels={composer.labels}
      // On the text's inset.
      className={cn(
        "px-4 pt-3 pb-1 group-data-rest/composer:hidden",
        className,
      )}
      {...props}
    />
  );
}

/** Props accepted by `ComposerFileRow`. */
export interface ComposerFileRowProps extends ComposerAttachmentsProps {
  /** The files. @default undefined */
  attachments?: readonly ComposerAttachment[];
  /** ✕ on a file. @default undefined */
  onRemove?: (id: string) => void;
  /** Try again on a file that didn't upload. @default undefined */
  onRetry?: (id: string) => void;
  /** Its buttons are off. @default false */
  disabled?: boolean;
  /** Its words. @default undefined */
  labels?: ComposerLabels;
}

/**
 * `ComposerFileRow` — `ComposerAttachments`' row on its own, for a box that is not a `Composer` (a
 * thread's reply line), so a file going with a message looks the same everywhere.
 *
 * @example
 * <ComposerFileRow attachments={files} onRemove={remove} onRetry={retry} />
 */
export function ComposerFileRow({
  attachments,
  onRemove,
  onRetry,
  disabled = false,
  labels,
  children,
  className,
  ref: refProp,
  ...props
}: ComposerFileRowProps) {
  const row = React.useRef<HTMLUListElement | null>(null);
  const [edges, setEdges] = React.useState({ start: false, end: false });
  const measure = React.useCallback(() => {
    const el = row.current;
    if (!el) return;
    const start = Math.abs(el.scrollLeft) > 1;
    const end = el.scrollWidth - el.clientWidth - Math.abs(el.scrollLeft) > 1;
    setEdges((was) =>
      was.start === start && was.end === end ? was : { start, end },
    );
  }, []);
  const shown = !!attachments?.length || !!children;
  React.useLayoutEffect(() => {
    measure();
    const el = row.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [measure, attachments, children, shown]);
  const setRef = React.useMemo(
    () => mergeRefs<HTMLUListElement>(row, refProp),
    [refProp],
  );
  if (!shown) return null;
  return (
    <ul
      ref={setRef}
      data-slot="composer-file-row"
      data-fade-start={edges.start ? "" : undefined}
      data-fade-end={edges.end ? "" : undefined}
      // A11Y-6: while the row overflows it is a tab stop, so a keyboard can scroll to the chips past
      // the edge even when none of them has a button.
      tabIndex={edges.start || edges.end ? 0 : undefined}
      onScroll={measure}
      className={cn(
        // The files take the card's inner corner through their own scope.
        "relative flex min-w-0 items-start gap-2 overflow-x-auto corner-scope scroll-edge-x [--corner-outer:var(--corner-composer-inner)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
      {...props}
    >
      {attachments?.map((attachment) => (
        <AttachmentItem
          key={attachment.id}
          attachment={attachment}
          onRemove={onRemove}
          onRetry={onRetry}
          disabled={disabled}
          labels={labels}
        />
      ))}
      {children ? (
        <li
          data-slot="composer-chips"
          className="flex shrink-0 items-center gap-1.5 self-center"
        >
          {children}
        </li>
      ) : null}
    </ul>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Input
 * ----------------------------------------------------------------------------------------------*/

const NO_EXAMPLES: readonly string[] = [];
const NO_COMMANDS: NonNullable<TextEditProps["slashCommands"]> = [];

/**
 * The `@` list with the thread's agent first among the agents: when the menu offers agents, the
 * query is empty or in its name, and it is active. Another kind asked alone leaves it out.
 */
function targetFirst(
  mentions: NonNullable<TextEditProps["mentions"]>,
  target: Agent,
): NonNullable<TextEditProps["mentions"]> {
  const id = target.id;
  if (!id || target.status !== "active") return mentions;
  if (!mentions.kinds.some((kind) => kind.id === "agent")) return mentions;
  return {
    ...mentions,
    cacheKey:
      mentions.cacheKey === undefined
        ? undefined
        : `${mentions.cacheKey}\u0000target:${id}`,
    search: async (query, options) => {
      const found = await mentions.search(query, options);
      if (options.only && options.only !== "agent") return found;
      const words = query.trim().toLowerCase();
      if (words && !target.name.toLowerCase().includes(words)) return found;
      const own: MentionOption = found.find(
        (option) => option.kind === "agent" && option.id === id,
      ) ?? {
        kind: "agent",
        id,
        label: target.name,
        description: target.description ?? undefined,
      };
      return [own, ...found.filter((option) => option !== own)];
    },
  };
}

/** Markdown's escapable punctuation: `\\*` is a literal `*`. */
const ESCAPED = /\\([!-/:-@[-`{-~])/gu;

/** Props accepted by `ComposerInput`. */
export interface ComposerInputProps {
  /** Shown while the box is empty: "Ask William anything…", "Type to steer, or wait…". @default undefined */
  placeholder?: string;
  /** Shown instead while the card rests: "Reply to William…". @default placeholder */
  restPlaceholder?: string;
  /**
   * Shown instead while the agent works (`state="running"`): an invitation to steer, "Steer
   * William…". Words only, no colour. @default placeholder
   */
  workingPlaceholder?: string;
  /**
   * The person's own example asks, typed one after another while the box is empty and unfocused
   * (`{ examples }`, a `TypingPlaceholder`): each types in, holds, then clears for the next. It
   * starts on the first example whole; under reduced motion that one stays, still; no examples,
   * `placeholder`. Focus holds it on the whole current ask. For a prompt on a start page (Home's
   * Ask), not a thread's reply box.
   * @default undefined
   */
  typePlaceholder?: TypingExamples;
  /** Lines tall while the card is open. @default 1 */
  minRows?: number;
  /** Lines it grows to before it scrolls inside, fading at the edge that has more. @default 6 */
  maxRows?: number;
  /**
   * `@` mentions (see `TextEdit`'s `mentions`): typing `@` opens the list its `search` fills, level
   * with the caret and clear of the card: one plain list, each row its mark, its name and a line
   * under it. `ComposerMentionItem` opens the same list from the + menu. A row's mark is the
   * option's `icon` at 28px (an `IconTile`, a `FileTile`, a face), else its kind's icon on a tile.
   * `submenus` is ignored: here the list is always one level.
   * @default undefined
   */
  mentions?: TextEditProps["mentions"];
  /** Where a mention chip links (see `TextEdit`'s `mentionHref`). @default undefined */
  mentionHref?: TextEditProps["mentionHref"];
  /** A person mention's avatar URL (see `TextEdit`'s `mentionImage`). @default undefined */
  mentionImage?: TextEditProps["mentionImage"];
  /** How a mention chip shows its target's state (see `TextEdit`'s `mentionStatus`). @default undefined */
  mentionStatus?: TextEditProps["mentionStatus"];
  /**
   * Enter sends. Off (a comment), Enter breaks the line and ⌘/Ctrl+Enter sends. @default true
   */
  submitOnEnter?: boolean;
  /** The `/` menu's commands (see `TextEdit`'s `slashCommands`); none, no menu. @default [] */
  slashCommands?: TextEditProps["slashCommands"];
  /** Put a pasted or dropped image in the text (see `TextEdit`'s `onImageUpload`); Send waits for it. @default undefined */
  onImageUpload?: TextEditProps["onImageUpload"];
  /** Put any other file in the text, as a link (see `TextEdit`'s `onFileUpload`). @default undefined */
  onFileUpload?: TextEditProps["onFileUpload"];
  /** An upload into the text failed. @default undefined */
  onUploadError?: TextEditProps["onUploadError"];
  /**
   * The words' size: `sm` (14px, a thread's reply box), `base` (16px) or `lg` (18px, a start page's
   * one big ask). Its placeholder and its line height follow.
   * @default "sm"
   */
  textSize?: "sm" | "base" | "lg";
  /** Extra classes on the text's container. @default undefined */
  className?: string;
}

/**
 * `ComposerInput` — the text: Markdown, `@` mentions as the same chips a comment has, one line
 * growing line by line to `maxRows`, then scrolling inside. Enter sends, Shift+Enter
 * breaks the line, ⌘/Ctrl+Enter sends from anywhere, Esc leaves the box with the text kept. Named
 * by `labels.message` and described by the hint and the error under the card.
 *
 * @example
 * <ComposerInput placeholder="Ask William anything…" maxRows={10} mentions={mentions} />
 *
 * @example
 * <ComposerInput placeholder="Ask anything…" typePlaceholder={{ examples }} />
 */
export function ComposerInput({
  placeholder,
  restPlaceholder,
  workingPlaceholder,
  typePlaceholder,
  minRows = 1,
  maxRows = 6,
  mentions,
  mentionHref,
  mentionImage,
  mentionStatus,
  submitOnEnter = true,
  slashCommands = NO_COMMANDS,
  onImageUpload,
  onFileUpload,
  onUploadError,
  textSize = "sm",
  className,
}: ComposerInputProps) {
  const composer = useComposer("ComposerInput");
  const [focused, setFocused] = React.useState(false);
  const examples = typePlaceholder?.examples ?? NO_EXAMPLES;
  const typed = useTypingPlaceholder(examples, { paused: focused });
  const asked = examples.length ? typed : placeholder;
  const shownPlaceholder = composer.resting
    ? (restPlaceholder ?? asked)
    : composer.working
      ? (workingPlaceholder ?? placeholder)
      : asked;
  // The thread's agent leads the agents in the `@` list.
  const target = composer.target;
  const targeted = React.useMemo(
    () =>
      mentions && {
        ...(target ? targetFirst(mentions, target) : mentions),
        submenus: undefined,
        headings: false,
      },
    [mentions, target],
  );
  // The + menu's list asks the same source.
  React.useLayoutEffect(() => {
    composer.mentions.current = targeted;
  }, [composer.mentions, targeted]);
  return (
    <div
      data-slot="composer-input"
      onFocus={examples.length ? () => setFocused(true) : undefined}
      onBlur={examples.length ? () => setFocused(false) : undefined}
      className={cn(
        "min-w-0",
        // At rest: one line on the controls' centre line (a resting card is always empty). While
        // someone speaks from it, the sound line takes its place and its gap.
        "group-data-rest/composer:flex-1 group-data-voice/composer:group-data-rest/composer:w-0 group-data-voice/composer:group-data-rest/composer:-ms-1.5 group-data-voice/composer:group-data-rest/composer:flex-none group-data-voice/composer:group-data-rest/composer:overflow-hidden group-data-voice/composer:group-data-rest/composer:opacity-0 group-data-rest/composer:[--chat-composer-min-h:1lh] group-data-rest/composer:not-group-data-grown/composer:[--chat-composer-max-h:1lh] group-data-rest/composer:not-group-data-grown/composer:[&_.overflow-y-auto]:overflow-hidden",
      )}
    >
      <div className="relative min-w-0">
        <TextEdit
          key={composer.draft.generation}
          handleRef={composer.box}
          format="markdown"
          // The card draws the frame and its focus cue; the editor is only the text.
          variant="document"
          framed
          defaultValue={composer.draft.value}
          placeholder={shownPlaceholder}
          aria-label={composer.labels?.message ?? "Message"}
          aria-invalid={composer.over || undefined}
          aria-describedby={composer.describedBy}
          onValueChange={(value) =>
            composer.onEditorChange(value, composer.draft.generation)
          }
          onSubmit={(value) =>
            composer.onEditorSubmit(value, composer.draft.generation)
          }
          submitOnEnter={submitOnEnter}
          escapeBehavior="blur"
          slashCommands={slashCommands}
          slashHint={false}
          dragHandles={false}
          inset="none"
          saving={composer.sending}
          disabled={composer.disabled}
          mentions={targeted}
          mentionHref={mentionHref}
          mentionImage={mentionImage}
          mentionStatus={mentionStatus}
          onImageUpload={onImageUpload}
          onFileUpload={onFileUpload}
          onUploadError={onUploadError}
          onPendingUploadsChange={
            onImageUpload || onFileUpload ? composer.onUploads : undefined
          }
          menuSize="lg"
          menuClear={composer.parts}
          // `lh` follows the text's own line height, a phone's larger type included.
          // A resting card sets both to one line through these variables.
          minHeight={`var(--chat-composer-min-h, ${Math.max(1, minRows)}lh)`}
          maxHeight={`var(--chat-composer-max-h, ${Math.max(minRows, maxRows)}lh)`}
          className={cn(
            "px-4 pt-3 pb-1.5 text-sm not-group-data-rest/composer:group-data-[size=sm]/composer:px-3 not-group-data-rest/composer:group-data-[size=sm]/composer:pt-2 not-group-data-rest/composer:group-data-[size=sm]/composer:pb-1 group-data-rest/composer:px-1.5 group-data-rest/composer:not-group-data-grown/composer:py-0 [&_[data-slot=text-edit-content]]:scroll-fade-y",
            // Grown, the last line sits on the centre line of the + and Send beside it.
            "group-data-grown/composer:py-1.5",
            // On touch the words are at least 16px (base.css), so `lh` is measured at that size:
            // the resting line holds the whole line and never scrolls it up as the caret comes.
            "pointer-coarse:text-base",
            // With nothing before them at rest, the words stand where they do in the open box.
            "group-data-rest/composer:group-not-data-[size=sm]/composer:group-not-has-[[data-slot=composer-actions-start]_[data-rest-keep]]/composer:ps-2.5",
            // The placeholder is one line ending in an ellipsis, laid over the empty first line, so
            // the caret stays at the line's start.
            "[&_p.is-editor-empty:first-child]:relative [&_p.is-editor-empty:first-child]:before:absolute [&_p.is-editor-empty:first-child]:before:inset-x-0 [&_p.is-editor-empty:first-child]:before:top-0 [&_p.is-editor-empty:first-child]:before:float-none [&_p.is-editor-empty:first-child]:before:h-auto [&_p.is-editor-empty:first-child]:before:truncate",
            // Turned off, its words say why ("William is paused"): the box's muted wash carries the
            // state, and the words stay in the muted ink at full strength, never faded (C24).
            composer.disabled && "opacity-100",
            // The words carry the prose root's own size: set on the read view and the editor.
            textSize === "base" &&
              "[&_.tiptap]:text-base [&_[data-slot=text-edit-read]]:text-base",
            textSize === "lg" &&
              "[&_.tiptap]:text-lg [&_[data-slot=text-edit-read]]:text-lg",
            className,
          )}
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Actions row
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `ComposerActions`. */
export type ComposerActionsProps = React.ComponentPropsWithRef<"div">;

/**
 * `ComposerActions` — the row under the text, 6px in from the card's edge: a
 * `ComposerActionsStart` (+, the model) and a `ComposerActionsEnd` (the mic, then Send).
 *
 * @example
 * <ComposerActions>
 *   <ComposerActionsStart><ComposerAddButton /></ComposerActionsStart>
 *   <ComposerActionsEnd><ComposerSubmit /></ComposerActionsEnd>
 * </ComposerActions>
 */
export function ComposerActions({
  className,
  children,
  ...props
}: ComposerActionsProps) {
  const { voice, box } = useComposer("ComposerActions");
  return (
    <div
      data-slot="composer-actions"
      className={cn(
        "flex min-w-0 items-center gap-1.5 p-1.5",
        // At rest its two groups join the text's row: the start before it, the end after it.
        "group-data-rest/composer:contents",
        className,
      )}
      {...props}
    >
      {voice.live ? (
        // In the +'s place while someone speaks: the words since the mic opened go, the rest stays.
        <ComposerIconButton
          aria-label={voice.cancelLabel}
          tooltip={voice.cancelLabel}
          data-slot="composer-mic-cancel"
          data-rest-keep=""
          className="animate-in duration-state ease-spring spin-in-45 fade-in-0 group-data-rest/composer:-order-1"
          // A press leaves the caret (or a resting card) as it is; from the keyboard, focus goes on
          // to the text rather than away with the button.
          onMouseDown={(event) => event.preventDefault()}
          onClick={(event) => {
            const held =
              event.currentTarget.ownerDocument.activeElement ===
              event.currentTarget;
            voice.cancel();
            if (held) box.current?.focus("end");
          }}
        >
          <X aria-hidden />
        </ComposerIconButton>
      ) : null}
      {children}
    </div>
  );
}

/** Props accepted by `ComposerActionsStart`. */
export type ComposerActionsStartProps = React.ComponentPropsWithRef<"div">;

/**
 * `ComposerActionsStart` — the row's leading controls: + and, in the open card only, the model and
 * effort (`ModelEffortMenu`). At rest it keeps what says so (`data-rest-keep`): +. While someone
 * speaks, ✕ stands in its place.
 *
 * @example
 * <ComposerActionsStart>
 *   <ComposerAddButton menu={add} />
 *   <ModelEffortMenu {...model} />
 * </ComposerActionsStart>
 */
export function ComposerActionsStart({
  className,
  ...props
}: ComposerActionsStartProps) {
  return (
    <div
      data-slot="composer-actions-start"
      className={cn(
        "flex min-w-0 items-center gap-1.5",
        "group-data-rest/composer:-order-1 group-data-rest/composer:shrink-0 group-data-rest/composer:*:not-data-rest-keep:hidden group-data-rest/composer:not-has-data-rest-keep:hidden",
        "group-data-voice/composer:hidden",
        // What the open card adds fades in late, once the gliding text has left its place.
        "*:not-data-rest-keep:animate-in *:not-data-rest-keep:duration-state *:not-data-rest-keep:ease-exit *:not-data-rest-keep:fade-in-0",
        className,
      )}
      {...props}
    />
  );
}

/** Props accepted by `ComposerActionsEnd`. */
export type ComposerActionsEndProps = React.ComponentPropsWithRef<"div">;

/**
 * `ComposerActionsEnd` — the row's trailing controls, at its end: a `ContextRing` while the chat
 * fills up, the mic, then `ComposerSubmit`.
 *
 * @example
 * <ComposerActionsEnd>
 *   <ComposerMic {...mic} />
 *   <ComposerSubmit />
 * </ComposerActionsEnd>
 */
export function ComposerActionsEnd({
  className,
  ...props
}: ComposerActionsEndProps) {
  return (
    <div
      data-slot="composer-actions-end"
      className={cn(
        "ms-auto flex min-w-0 shrink-0 items-center gap-1.5",
        // In a narrow card the context ring drops its percentage (its name carries the number).
        "@max-sm/composer:**:data-[slot=context-ring-percent]:hidden @max-sm/composer:*:data-[slot=context-ring]:px-2",
        // At rest: the mic, then Send or Stop.
        "group-data-rest/composer:*:not-data-rest-keep:hidden",
        // While someone speaks: the sound line, stop and Send, whatever else stood here.
        "group-data-voice/composer:flex-1 group-data-voice/composer:shrink group-data-voice/composer:*:not-data-rest-keep:hidden",
        className,
      )}
      {...props}
    />
  );
}

/** The row's round controls: a quiet fill with an ink glyph, 36px (28px in a `sm` composer). */
const CIRCLE =
  "shrink-0 bg-state-selected text-foreground hover:bg-state-pressed hover:text-foreground aria-expanded:bg-state-pressed [&_svg:not([class*='size-'])]:size-4.5 group-data-[size=sm]/composer:size-7 group-data-[size=sm]/composer:[&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-']):not([data-icon-tone])]:text-foreground";

/** Props accepted by `ComposerIconButton`. */
export interface ComposerIconButtonProps extends Omit<
  React.ComponentProps<typeof Button>,
  "size" | "variant" | "shape"
> {
  /** The button's name: icon-only controls always carry one. */
  "aria-label": string;
  /** Shows on hover and focus. Leave it off when a menu renders the button. @default undefined */
  tooltip?: React.ReactNode;
  /**
   * Where the tooltip shows: `bottom` keeps it off the box's words (a box that opens empty on a
   * start page).
   * @default "top"
   */
  tooltipSide?: "top" | "bottom";
}

/**
 * `ComposerIconButton` — a round 36px button for the actions row, the size Send is, so the row's
 * controls share one hit area. Turned off with the card.
 *
 * @example
 * <ComposerIconButton aria-label="Dictate" tooltip="Dictate"><Mic /></ComposerIconButton>
 */
export function ComposerIconButton({
  tooltip,
  tooltipSide = "top",
  disabled,
  className,
  ...props
}: ComposerIconButtonProps) {
  const composer = useComposer("ComposerIconButton");
  const button = (
    <Button
      variant="ghost"
      size="icon-lg"
      shape="pill"
      data-slot="composer-icon-button"
      disabled={disabled || composer.disabled}
      className={cn(CIRCLE, className)}
      {...props}
    />
  );
  if (!tooltip) return button;
  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent side={tooltipSide}>{tooltip}</TooltipContent>
    </Tooltip>
  );
}

/** Props accepted by `ComposerAddButton`. */
export interface ComposerAddButtonProps extends Omit<
  ComposerIconButtonProps,
  "aria-label" | "children" | "tooltip"
> {
  /**
   * The + menu's rows: `DropdownMenuItem` with an icon and a `DropdownMenuShortcut`,
   * `DropdownMenuSeparator`, a `DropdownMenuSub`, and `ComposerMentionItem` last. Without it, + is a
   * button: give it `onClick` to open the host's file picker. @default undefined
   */
  menu?: React.ReactNode;
  /**
   * Where `menu` opens: over the card, or under it for a box at the top of its page, where the menu
   * would cover what stands above. @default "top"
   */
  side?: "top" | "bottom";
  /** Whether the resting line keeps it. `hide`: it shows once the card opens. @default "keep" */
  rest?: "keep" | "hide";
  /** The button's name. @default labels.add ?? "Add" */
  "aria-label"?: string;
}

/**
 * `ComposerAddButton` — + in the actions row: opens `menu` over the card (`side`: or under it), or
 * calls `onClick`.
 *
 * @example
 * <ComposerAddButton
 *   menu={
 *     <>
 *       <DropdownMenuItem onClick={upload}><Upload />Upload files<DropdownMenuShortcut>⌘U</DropdownMenuShortcut></DropdownMenuItem>
 *       <DropdownMenuSeparator />
 *       <ComposerMentionItem />
 *     </>
 *   }
 * />
 */
export function ComposerAddButton({
  menu,
  side = "top",
  rest = "keep",
  "aria-label": ariaLabel,
  ...props
}: ComposerAddButtonProps) {
  const { labels } = useComposer("ComposerAddButton");
  const [open, setOpen] = React.useState(false);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const offset = useComposerMenuOffset(open, trigger, side);
  const label = ariaLabel ?? labels?.add ?? "Add";
  const keep = rest === "keep" ? "" : undefined;
  if (menu) {
    return (
      <DropdownMenu density="compact" open={open} onOpenChange={setOpen}>
        <DropdownMenuTrigger
          ref={trigger}
          render={
            <ComposerIconButton
              aria-label={label}
              data-slot="composer-add"
              data-rest-keep={keep}
              {...props}
            >
              <Plus aria-hidden />
            </ComposerIconButton>
          }
        />
        <DropdownMenuContent
          side={side}
          align="start"
          sideOffset={offset.side}
          alignOffset={offset.align}
          finalFocus={focusAfterMenu}
          className="min-w-65"
        >
          {menu}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }
  return (
    <ComposerIconButton
      aria-label={label}
      tooltip={label}
      data-slot="composer-add"
      data-rest-keep={keep}
      {...props}
    >
      <Plus aria-hidden />
    </ComposerIconButton>
  );
}

/** A closed menu gives focus back to its button, unless what was picked put the caret in the text. */
const focusAfterMenu = () =>
  !document.activeElement?.closest("[data-slot=composer-input]");

/** Props accepted by `ComposerMentionItem`. */
export interface ComposerMentionItemProps {
  /** The row's words. @default "Mention a page or task" */
  children?: React.ReactNode;
}

/**
 * `ComposerMentionItem` — the + menu's last row: opens, beside the menu, the list typing `@` opens
 * in the text, with a search field. Picking puts the mention in the text and the caret after it. It
 * reads `ComposerInput`'s `mentions`; there is no second source.
 *
 * @example
 * <ComposerAddButton menu={<><DropdownMenuItem>Upload files</DropdownMenuItem><ComposerMentionItem /></>} />
 */
export function ComposerMentionItem({
  children = "Mention a page or task",
}: ComposerMentionItemProps) {
  const { mentions, box, labels } = useComposer("ComposerMentionItem");
  const field = React.useRef<HTMLInputElement>(null);
  // The menu puts focus on a first row of its own as it opens, a frame or more later: until the
  // person points or presses a key in the list, focus belongs to the search field.
  const used = React.useRef(false);
  const use = () => {
    used.current = true;
  };
  return (
    <DropdownMenuSub
      onOpenChange={(open) => {
        if (open) used.current = false;
      }}
    >
      <DropdownMenuSubTrigger
        data-slot="composer-mention"
        // The pointer opened the list on its way here; the press goes on to the search field.
        onClick={() => requestAnimationFrame(() => field.current?.focus())}
      >
        <AtSign aria-hidden />
        <span className="min-w-0 truncate">{children}</span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent
        align="end"
        // Its foot is level with the menu's: the row's own inset in it, and the edge.
        alignOffset={-6}
        sideOffset={12}
        finalFocus={focusAfterMenu}
        className="w-73"
        onPointerMoveCapture={use}
        onPointerDownCapture={use}
        onKeyDownCapture={(event) => {
          use();
          // A letter typed on a row is for the search, not the menu's own jump to a name.
          if (
            event.key.length !== 1 ||
            event.key === " " ||
            event.metaKey ||
            event.ctrlKey ||
            event.altKey ||
            event.target === field.current
          )
            return;
          event.stopPropagation();
          field.current?.focus();
        }}
        onFocus={(event) => {
          if (!used.current && event.target !== field.current)
            field.current?.focus();
        }}
      >
        {mentions.current ? (
          <MentionList
            source={mentions.current}
            field={field}
            search={labels?.searchMentions ?? "Search"}
            onPick={(option) => box.current?.insertMention(option)}
          />
        ) : null}
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
}

/** How long a key in the list's search field waits for the next. */
const MENTION_SEARCH_MS = 120;

/** The `@` list as menu rows: the same source, answers, order and marks as the one typed. */
function MentionList({
  source,
  field,
  search,
  onPick,
}: {
  source: TextEditMentions;
  field: React.RefObject<HTMLInputElement | null>;
  search: string;
  onPick: (option: MentionOption) => void;
}) {
  const [query, setQuery] = React.useState("");
  const [attempt, setAttempt] = React.useState(0);
  const [answer, setAnswer] = React.useState<MentionOption[] | "failed" | null>(
    () => mentionAnswers.peek(source, "")?.options ?? null,
  );
  React.useEffect(() => {
    const asked = query.trim();
    const kept = mentionAnswers.peek(source, asked);
    if (kept) setAnswer(kept.options);
    if (kept?.fresh) return;
    const stop = new AbortController();
    const timer = setTimeout(
      () =>
        mentionAnswers.ask(source, asked, undefined, stop.signal).then(
          (options) => {
            if (!stop.signal.aborted) setAnswer(options);
          },
          () => {
            if (!stop.signal.aborted) setAnswer("failed");
          },
        ),
      asked ? MENTION_SEARCH_MS : 0,
    );
    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  }, [source, query, attempt]);
  const list = React.useRef<HTMLDivElement>(null);
  const rowsOf = () =>
    list.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [];
  // Once the popup has its place: focus before that would scroll the page to it.
  React.useEffect(() => {
    const frame = requestAnimationFrame(() => field.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [field]);
  const failed = answer === "failed";
  const rows = Array.isArray(answer)
    ? groupResults(
        answer,
        source.kinds,
        query.trim(),
        source.sections,
        undefined,
        source.order,
      )
    : [];
  return (
    <>
      <PanelSearch className="static -mx-1.25 -mt-1.25 mb-1.25 bg-transparent">
        <PanelSearchField
          ref={field}
          aria-label={search}
          placeholder={search}
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          // Typing stays in the field; the menu's typeahead would otherwise take the keys.
          onKeyDown={(event) => {
            if (["Escape", "Tab"].includes(event.key)) return;
            event.stopPropagation();
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
            event.preventDefault();
            [...rowsOf()].at(event.key === "ArrowDown" ? 0 : -1)?.focus();
          }}
        />
      </PanelSearch>
      <PanelList
        ref={list}
        data-slot="composer-mention-list"
        onKeyDownCapture={(event) => {
          if (event.key !== "ArrowUp" || event.target !== rowsOf()[0]) return;
          event.preventDefault();
          event.stopPropagation();
          field.current?.focus();
        }}
        aria-busy={answer === null || undefined}
        className="py-0"
      >
        {rows.map((option) => (
          <DropdownMenuItem
            key={`${option.kind}:${option.id}`}
            className="min-h-11 gap-2.5"
            onClick={() => onPick(option)}
          >
            <MentionMark
              option={option}
              config={source.kinds.find((kind) => kind.id === option.kind)}
              face={option.kind === "user" || option.kind === "agent"}
              size={28}
            />
            <span className="flex min-w-0 flex-col">
              <span className="truncate">{option.label}</span>
              {option.description ? (
                <span className="truncate text-xs text-muted-foreground">
                  {option.description}
                </span>
              ) : null}
            </span>
          </DropdownMenuItem>
        ))}
        {answer === null ? (
          <div aria-hidden className="flex flex-col gap-3 p-2">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-5 w-3/5" />
          </div>
        ) : failed ? (
          <div className="flex items-center justify-between gap-2 px-2 py-1.5 text-sm text-muted-foreground">
            <span role="status">Couldn't search.</span>
            <Button
              size="xs"
              variant="ghost"
              onClick={() => {
                setAnswer(null);
                setAttempt((was) => was + 1);
              }}
            >
              Try again
            </Button>
          </div>
        ) : rows.length === 0 ? (
          <p
            role="status"
            className="px-2 py-1.5 text-sm text-muted-foreground"
          >
            No matches
          </p>
        ) : null}
      </PanelList>
    </>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Dictation — the mic, and the line of sound while it listens
 * ----------------------------------------------------------------------------------------------*/

/** The sound level: 0..1, anything else clamped. */
function micLevel(level: number | undefined): number {
  return Number.isFinite(level) ? Math.min(1, Math.max(0, level ?? 0)) : 0;
}

/** How many marks the line keeps: 1,440px of them, wider than any card; a narrow one shows the latest. */
const SOUND_MARKS = 240;
/** How often the line takes the loudest level since the last mark, so a syllable is never missed. */
const SOUND_MARK_MS = 90;
/** A mark's height in silence and at full voice, as a share of the line's height. */
const SOUND_DOT = 0.125;
/** How strong a silent mark is; at full voice it is solid. */
const SOUND_QUIET = 0.35;

/**
 * The voice as a line of dots that rise into bars, the latest at its end, older ones moving along.
 * It fills the row from ✕ to the stop square, 8px from each, in one line and in the open card alike:
 * its width never depends on the voice or the words, so nothing shifts. Drawn straight to the marks,
 * not through React, eleven times a second; still under reduced motion.
 */
function SoundLine({ level, moving }: { level: number; moving: boolean }) {
  const line = React.useRef<HTMLSpanElement>(null);
  const peak = React.useRef(0);
  const reducedMotion = usePrefersReducedMotion();
  React.useEffect(() => {
    peak.current = Math.max(peak.current, level);
  }, [level]);
  React.useEffect(() => {
    const marks = line.current?.children;
    if (!marks || !moving || reducedMotion) return;
    const levels: number[] = new Array(marks.length).fill(0);
    const timer = setInterval(() => {
      levels.shift();
      levels.push(peak.current);
      peak.current = 0;
      levels.forEach((value, at) => {
        const mark = marks[at] as HTMLElement;
        mark.style.height = `${(SOUND_DOT + (1 - SOUND_DOT) * value) * 100}%`;
        mark.style.opacity = String(Math.min(1, SOUND_QUIET + value * 2));
      });
    }, SOUND_MARK_MS);
    return () => clearInterval(timer);
  }, [moving, reducedMotion]);
  return (
    <span
      ref={line}
      aria-hidden
      data-slot="composer-sound"
      data-rest-keep=""
      className="flex h-6 min-w-0 flex-1 animate-in items-center justify-end gap-0.75 overflow-hidden mask-l-from-[calc(100%-0.5rem)] px-0.5 rtl:mask-l-from-100% rtl:mask-r-from-[calc(100%-0.5rem)] duration-state ease-enter fade-in-0"
    >
      {Array.from({ length: SOUND_MARKS }, (_, at) => (
        <span
          key={at}
          className="w-0.75 shrink-0 rounded-full bg-foreground"
          style={{ height: `${SOUND_DOT * 100}%`, opacity: SOUND_QUIET }}
        />
      ))}
    </span>
  );
}

/** Props accepted by `ComposerMic`. */
export interface ComposerMicProps {
  /**
   * `idle` — the mic. `connecting` — on its way (the loader). `listening` — a stop square, with the
   * line of sound before it following `level`. `stopping` — the last words settle (the loader).
   */
  state: "idle" | "connecting" | "listening" | "stopping";
  /** The latest sound level, 0..1, as often as the host has one: the line's newest mark. @default 0 */
  level?: number;
  /**
   * Start or stop: the host owns the capture and moves `state`. Send while it listens calls it too,
   * then waits for `idle` and sends once, with the last words in, if the host then said that they are
   * (`clearInterim({ finished: true })` on the composer's handle).
   */
  onToggle: () => void;
  /**
   * ✕ while it listens: let go of the microphone and drop what is still on its way. The composer has
   * already taken back the words said since the mic opened, kept what was typed, and ignores
   * `setInterim` and `commitInterim` until the mic starts again. @default onToggle
   */
  onCancel?: () => void;
  /** The idle mic is off (a read-only or sending composer); a listening one can always stop. @default false */
  disabled?: boolean;
  /**
   * The buttons' names, and what a screen reader hears once as it starts listening.
   * @default { speak: "Speak", stop: "Stop", cancel: "Discard recording", listening: "Listening" }
   */
  labels?: {
    speak?: string;
    stop?: string;
    cancel?: string;
    listening?: string;
  };
  /** @default undefined */
  className?: string;
}

/**
 * `ComposerMic` — the mic in a composer's actions row, just before Send. While it listens the
 * composer keeps its shape: ✕ in the +'s place, a line of dots and bars that moves with the voice,
 * a stop square, and Send. ✕ takes back what was said and keeps what was typed; stop keeps the
 * words; Send stops and sends once. It draws only: the host captures the audio, shows errors as a
 * toast and feeds the words through the handle's `setInterim` and `commitInterim`.
 *
 * @example
 * <ComposerActionsEnd>
 *   <ComposerMic state={mic.state} level={mic.level} onToggle={mic.toggle} onCancel={mic.cancel} />
 *   <ComposerSubmit />
 * </ComposerActionsEnd>
 */
export function ComposerMic({
  state,
  level,
  onToggle,
  onCancel,
  disabled = false,
  labels,
  className,
}: ComposerMicProps) {
  const composer = useComposer("ComposerMic");
  const { announce, Announcer } = useAnnouncer();
  const { report, live: drawn } = composer.voice;
  // The composer reads the latest callbacks; it hears of a change of state only.
  const latest = React.useRef({ onToggle, onCancel });
  React.useLayoutEffect(() => {
    latest.current = { onToggle, onCancel };
  });
  const cancels = !!onCancel;
  const cancelLabel = labels?.cancel ?? "Discard recording";
  React.useLayoutEffect(() => {
    report({
      state,
      toggle: () => latest.current.onToggle(),
      cancel: cancels ? () => latest.current.onCancel?.() : undefined,
      cancelLabel,
    });
  }, [report, state, cancels, cancelLabel]);
  React.useLayoutEffect(() => () => report(null), [report]);
  const heard = labels?.listening ?? "Listening";
  React.useEffect(() => {
    if (state === "listening") announce(heard);
  }, [state, announce, heard]);
  const live = state === "listening" || state === "stopping";
  const busy = state === "connecting" || state === "stopping";
  const label = live ? (labels?.stop ?? "Stop") : (labels?.speak ?? "Speak");
  return (
    <>
      {drawn ? (
        <SoundLine level={micLevel(level)} moving={state === "listening"} />
      ) : null}
      <ComposerIconButton
        aria-label={label}
        tooltip={label}
        aria-pressed={live}
        aria-busy={busy || undefined}
        data-slot="composer-mic"
        data-state={state}
        // The resting line keeps the mic, so speaking starts from it and a listening mic can always
        // be stopped.
        data-rest-keep=""
        disabled={!live && (disabled || composer.disabled)}
        onClick={onToggle}
        className={className}
      >
        {busy ? (
          <Spinner aria-hidden role={undefined} aria-label={undefined} />
        ) : live ? (
          <Square aria-hidden className="size-3 fill-current" />
        ) : (
          <Mic aria-hidden />
        )}
      </ComposerIconButton>
      {/* Kept while the card is at rest or listening: a hidden live region says nothing. */}
      <Announcer data-rest-keep="" />
    </>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Submit — Send, Sending, Stop
 * ----------------------------------------------------------------------------------------------*/

/** The three faces of the one action button, stacked so they crossfade in place. */
type Face = "send" | "sending" | "stop";

function ActionButton({
  face,
  label,
  disabled,
  primary,
  onClick,
  slot,
}: {
  face: Face;
  label: string;
  disabled: boolean;
  primary: boolean;
  onClick: () => void;
  slot: string;
}) {
  const layer = (shown: boolean) =>
    cn(
      "absolute inset-0 grid place-items-center transition-[opacity,scale]",
      shown
        ? "scale-100 opacity-100 duration-state ease-enter"
        : "scale-90 opacity-0 duration-state-exit ease-exit",
    );
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            size="icon-lg"
            shape="pill"
            variant={primary ? "default" : "secondary"}
            aria-label={label}
            aria-busy={face === "sending" || undefined}
            data-slot={slot}
            data-face={face}
            data-rest-keep=""
            disabled={disabled}
            onClick={onClick}
            className={cn(
              "relative shrink-0 overflow-hidden group-data-[size=sm]/composer:size-7 [&_svg:not([class*='size-'])]:size-4.5 group-data-[size=sm]/composer:[&_svg:not([class*='size-'])]:size-4",
              // An empty box's Send is the row's quiet circle (a pale disc, a grey arrow), not a
              // faded primary, so Button's own disabled fade is turned off here.
              !primary &&
                "bg-muted text-muted-foreground data-disabled:not-data-loading:opacity-100",
            )}
          />
        }
      >
        <span aria-hidden className={layer(face === "send")}>
          <ArrowUp />
        </span>
        <span aria-hidden className={layer(face === "sending")}>
          <TextSpinner
            label=""
            className={cn(
              primary ? "text-primary-foreground" : "text-foreground",
            )}
          />
        </span>
        <span aria-hidden className={layer(face === "stop")}>
          <Square className="size-3 fill-current" />
        </span>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

/** Props accepted by `ComposerSubmit`. */
export interface ComposerSubmitProps {
  /** Words in place of the arrow: a comment's "Post". There is no Stop then. @default undefined */
  children?: React.ReactNode;
}

/**
 * `ComposerSubmit` — the one round action at the end of the row, the size of the icon buttons:
 * ↑ Send (a quiet fill while there is nothing to send), the bolt while the message goes,
 * ■ Stop while the agent works (with the root's `onStop`), held while it winds down. Its name
 * follows its face. A double click on Send never lands on the Stop that replaces it. With `queues`
 * and text in the box while it works, a Send stands beside Stop, for a phone with no Enter. With
 * words as `children` it is a button that says them.
 *
 * @example
 * <ComposerActionsEnd><ComposerSubmit /></ComposerActionsEnd>
 *
 * @example
 * <ComposerActionsEnd><ComposerCancel onClick={close} /><ComposerSubmit>Post</ComposerSubmit></ComposerActionsEnd>
 */
export function ComposerSubmit({ children }: ComposerSubmitProps) {
  const composer = useComposer("ComposerSubmit");
  const {
    labels,
    state,
    sending,
    pending,
    canSend,
    sendOpen: canSpeakSend,
    stop,
    queues,
    empty,
    voice,
    send,
  } = composer;
  const stopLabel =
    state === "stopping"
      ? (labels?.stopping ?? "Stopping")
      : (labels?.stop ?? "Stop");
  // After ✕ a Send may wait for the mic to let go: it is on its way too.
  // With words for the next one in the box, Send is for them.
  const going = (sending && !(queues && canSend)) || voice.settling;
  const sendLabel = going
    ? (labels?.sending ?? "Sending")
    : (labels?.send ?? "Send");
  if (children) {
    return (
      <Button
        size={composer.size === "sm" ? "sm" : "default"}
        shape="pill"
        data-slot="composer-send"
        data-rest-keep=""
        loading={going}
        disabled={!canSend || voice.settling}
        onClick={send}
        className="shrink-0"
      >
        {children}
      </Button>
    );
  }
  // While someone speaks Send is there to stop and send, with words on screen or not yet; the
  // agent's Stop waits its turn when the box takes a steer.
  if (voice.live && (!stop || queues)) {
    return (
      <ActionButton
        slot="composer-send"
        face={voice.settling ? "sending" : "send"}
        label={
          voice.settling
            ? (labels?.sending ?? "Sending")
            : (labels?.send ?? "Send")
        }
        primary={canSpeakSend || voice.settling}
        disabled={!canSpeakSend || voice.settling}
        onClick={send}
      />
    );
  }
  if (!stop) {
    return (
      <ActionButton
        slot="composer-send"
        face={going ? "sending" : "send"}
        label={sendLabel}
        primary={canSend || going}
        disabled={!canSend || voice.settling}
        onClick={send}
      />
    );
  }
  // While it works, a held message still needs a button on a phone: Send stands beside Stop.
  const steerSend = queues && (!empty || pending);
  const steerGoing = (pending && !canSend) || voice.settling;
  return (
    <>
      {steerSend ? (
        <ActionButton
          slot="composer-send"
          face={steerGoing ? "sending" : "send"}
          label={sendLabel}
          primary={canSend}
          disabled={!canSend || voice.settling}
          onClick={send}
        />
      ) : null}
      <ActionButton
        slot="composer-stop"
        face="stop"
        label={stopLabel}
        primary
        disabled={state === "stopping" || composer.disabled}
        onClick={stop}
      />
    </>
  );
}

/** Props accepted by `ComposerCancel`. */
export interface ComposerCancelProps extends Omit<
  React.ComponentProps<typeof Button>,
  "size" | "variant" | "shape"
> {
  /** The button's words. @default "Cancel" */
  children?: React.ReactNode;
}

/**
 * `ComposerCancel` — leaves a box opened for one message (a comment beside a page's text), before
 * `ComposerSubmit`.
 *
 * @example
 * <ComposerCancel onClick={close} />
 */
export function ComposerCancel({
  children = "Cancel",
  disabled,
  onClick,
  ...props
}: ComposerCancelProps) {
  const composer = useComposer("ComposerCancel");
  return (
    <Button
      variant="ghost"
      size={composer.size === "sm" ? "sm" : "default"}
      shape="pill"
      data-slot="composer-cancel"
      disabled={disabled || composer.disabled}
      onClick={(event) => {
        onClick?.(event);
        // From the keyboard, focus stays with the box as its button goes.
        const button = event.currentTarget;
        if (event.detail === 0 && button.ownerDocument.activeElement === button)
          composer.settle();
      }}
      {...props}
    >
      {children}
    </Button>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Next (drawn by the root, behind the top of the card)
 * ----------------------------------------------------------------------------------------------*/

/**
 * The messages that go next: a strip tucked behind the top of the card, the first on top and a
 * second one's edge over it. It comes up from behind the card and goes back there.
 */
function NextStrip({
  steers = NO_STEERS,
  onTakeBack,
  disabled,
  labels,
}: {
  steers?: readonly ComposerSteer[];
  onTakeBack?: (id: string) => void;
  disabled: boolean;
  labels?: ComposerLabels;
}) {
  const shownText = useShownText();
  // The last one stays drawn while the strip goes back behind the card.
  const [kept, setKept] = React.useState<readonly ComposerSteer[]>(steers);
  if (steers.length > 0 && steers !== kept) setKept(steers);
  const leaving = steers.length === 0 && kept.length > 0;
  const rows = leaving ? kept : steers;
  const front = rows[0];
  if (!front) return null;
  const takeBack = labels?.takeBack ?? "Take back";
  const stacked = rows.length > 1;
  return (
    // 20px of it stands behind the card, and nothing of it shows past them as it moves.
    <div
      data-slot="composer-steers"
      data-leaving={leaving ? "" : undefined}
      aria-hidden={leaving || undefined}
      className="relative mx-3.5 -mb-5 min-w-0 overflow-clip"
    >
      <div
        className={cn(
          "relative min-w-0",
          stacked && "pt-2",
          leaving
            ? "animate-out fill-mode-forwards duration-state-exit ease-exit fade-out-0 slide-out-to-bottom-full"
            : "animate-in duration-state ease-spring fade-in-0 slide-in-from-bottom-full",
        )}
        onAnimationEnd={(event) => {
          if (leaving && event.target === event.currentTarget) setKept([]);
        }}
      >
        {stacked ? (
          <span
            aria-hidden
            className="absolute inset-x-3 top-0 h-10 rounded-t-card border border-border bg-surface"
          />
        ) : null}
        <ul
          aria-label={labels?.next ?? "Next"}
          className="relative min-w-0 rounded-t-card border border-b-0 border-border bg-muted pb-5"
        >
          {rows.map((steer, index) => {
            // A steer is the person's Markdown: its mentions read as shown (a restricted one as
            // "Restricted <noun>"), never their stored labels or ids (Text Edit › Restricted
            // mentions).
            const text = shownText(steer.text);
            if (index > 0) {
              return (
                <li key={steer.id} className="sr-only">
                  {text}
                </li>
              );
            }
            return (
              <li
                key={steer.id}
                data-slot="composer-steer"
                className="flex h-10.5 min-w-0 animate-in items-center gap-2 ps-3.5 pe-1.5 text-sm duration-quick ease-enter fade-in-0"
              >
                <span className="min-w-0 flex-1 truncate">{text}</span>
                <span
                  aria-hidden
                  className="shrink-0 text-xs text-muted-foreground"
                >
                  {labels?.next ?? "Next"}
                </span>
                {onTakeBack ? (
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          size="icon"
                          variant="ghost"
                          shape="pill"
                          aria-label={takeBack}
                          disabled={disabled || leaving}
                          onClick={() => onTakeBack(steer.id)}
                        >
                          <Undo2 aria-hidden />
                        </Button>
                      }
                    />
                    <TooltipContent>{takeBack}</TooltipContent>
                  </Tooltip>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

const NO_STEERS: readonly ComposerSteer[] = [];
