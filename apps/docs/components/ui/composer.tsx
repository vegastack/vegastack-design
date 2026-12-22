// @vegastack composer@0.186.0 sha256-PgSFF5k8jDG0dxQBG6SLzLMhAZfIvinAbVreZBi1y30=

"use client";

import * as React from "react";
import {
  ArrowUp,
  AtSign,
  ChevronDown,
  CornerDownRight,
  Info,
  Mic,
  Play,
  Plus,
  RotateCw,
  Square,
  TriangleAlert,
  X,
} from "lucide-react";
import { cn, mergeRefs } from "@vegastack/design";
import { composerSurfaceVariants } from "@/lib/composer-surface";
import { tileOverlayButtonClasses } from "@/lib/tile-overlay";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  TextEdit,
  type MentionOption,
  type TextEditHandle,
  type TextEditProps,
} from "@/components/ui/text-edit";
import { AgentActivityMark } from "@/components/ui/agent-activity";
import { FileTile } from "@/components/ui/file-tile";
import type { Agent } from "@/components/ui/person-hover-card";
import {
  useTypingPlaceholder,
  type TypingExamples,
} from "@/components/ui/typing-placeholder";
import { useShownText } from "@/components/ui/inline-chip";
import { TextSpinner } from "@/components/ui/text-spinner";
import { useAnnouncer } from "@/components/ui/use-announcer";
import {
  useMediaQuery,
  usePrefersReducedMotion,
} from "@/components/ui/use-media-query";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/* ------------------------------------------------------------------------------------------------
 * Composer — the box a person talks to an agent in, as a compound. The root is the card and
 * owns the turn: the text, the send, Stop, the files, the drop. Its parts lay the card out, top to
 * bottom:
 *
 *   ╭──────────────────────────────────────────────────────╮
 *   │ ┃ The margin on Q-212 stays at 21% after…          × │  ComposerQuote
 *   │ [▣][▣][▤]                                            │  ComposerAttachments (56px tiles)
 *   │ Ask Quote check anything…                            │  ComposerInput
 *   │ (+) [Plan]                                   (🎙) (↑) │  ComposerActions
 *   ╰──────────────────────────────────────────────────────╯
 *     AI can make mistakes                      Sonnet 5.5 ▾    ComposerMeta (under the card; in a
 *                                                              window under 640px the model is a pill
 *                                                              beside + and the note is the thread's)
 *
 *   ╭──────────────────────────────────────────────────────╮
 *   │ (+)  Reply to Quote check                    (🎙) (↑) │  the same card at rest (`rest`)
 *   ╰──────────────────────────────────────────────────────╯
 *
 * One radius: the card is `rounded-overlay` (24px, the grown composer). Everything inside is
 * concentric with it: the actions row sits 7px in (1px border + 6px padding), so 24 − 7 leaves a full
 * circle on its 32px controls (`corner-scope`: pills and circles), and the attachment tiles sit 10px
 * in with `--corner-composer-inner` (24 − 10 = 14). A `ComposerNotice` runs edge to edge on the top
 * edge. Steers wait above the card; the quiet `ComposerMeta` row (agent, model, scope) and a failed
 * send sit under it. No agent tag in the card: the thread's agent (`target`) is first in the `@` list.
 *
 * At rest (`rest`, nothing in the card focused, nothing to keep in view) the same card is one 48px
 * capsule: 1px border + 7px + a 32px control + 7px + 1px, so the 24px corner makes a capsule and the
 * circles inside sit 8px in, concentric (24 − 8 = 16). +, the mic and `ComposerSubmit` stay; the
 * text shows one line. Focus, a click or a key grows it back into the card (MOT-13): its height
 * eases on `duration-quick ease-enter`, the +, the mic and Send stay where they are at its foot, and
 * the text glides from beside the + to its own line on the same motion, so nothing jumps.
 *
 * Speaking keeps the shape it starts from: + becomes ✕, a line of sound fills the middle, the mic
 * becomes a stop square and Send stays bright. With words it is the card, that row under them.
 *
 * In a window under 640px, or in a panel under 24rem, the chat card is glass over the conversation
 * (`composer-glass:`); `ComposerDock` stands it at the foot of the scroller, with the conversation
 * fading out behind it and the ↓ button 8px above it.
 * ----------------------------------------------------------------------------------------------*/

/**
 * Where the turn stands. `sending` — the message is on its way (Send shows a spinner; the host
 * keeps it at most ~300ms). `running` — the agent works: Send is Stop. `stopping` — Stop was
 * pressed and the agent is winding down: Stop is held.
 */
export type ComposerState = "idle" | "sending" | "running" | "stopping";

/** A file going with the message: one 56px tile, a picture or video as its thumbnail, any other file as a neutral `FileTile mono`. */
export interface ComposerAttachment {
  /** A stable id; `onRemoveAttachment` and `onRetryAttachment` receive it. */
  id: string;
  /** The file's name, shown with a middle ellipsis when long. */
  name: string;
  /** Its media type ("image/png", "application/pdf"); picks the icon. */
  mediaType: string;
  /** A preview URL: a picture or a video's frame fills its 56px tile. @default undefined */
  thumbUrl?: string;
  /** Its size, after the name in the tile's tooltip: "2.4 MB". @default undefined */
  size?: string;
  /** A video's length, in the tile's corner: "0:48". @default undefined */
  duration?: string;
  /** Upload progress 0–1 while it uploads; `undefined` once it's ready. @default undefined */
  progress?: number;
  /** Why it failed to upload, in a few words. @default undefined */
  error?: string;
}

/** A message typed while the agent works, waiting to be read at its next step. */
export interface ComposerSteer {
  /** A stable id; `onCancelSteer` receives it. */
  id: string;
  /** The words, as typed. */
  text: string;
  /** `queued` — waiting for the next step (it can be taken back); `read` — the agent has it. */
  state: "queued" | "read";
}

/** Reach into the box from outside: a starter prompt filling it, an add menu's Mention item. */
export interface ComposerHandle {
  /** Put the caret in the box, at the end of the text. */
  focus: () => void;
  /**
   * Replace the text: a starter prompt, a message brought back to edit, a draft that arrived after
   * the box mounted. Focuses the box unless `focus` is false.
   */
  setValue: (value: string, options?: { focus?: boolean }) => void;
  /** Open the `@` list at the caret, as typing `@` would; close it when it is open. Never a second `@`. */
  openMentionMenu: () => void;
  /**
   * Dictation: show words not yet settled at the caret, muted italic, never part of the text and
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
  /** `ComposerMentionButton`'s name. @default "Mention" */
  mention?: string;
  /** Over the card while files are dragged on it. @default "Drop to add to chat" */
  drop?: string;
  /** Under the card when a send fails, unless `error` says more. @default "Couldn't send. Try again." */
  sendFailed?: string;
  /** The steers list's name. @default "Waiting to be read" */
  steers?: string;
  /** A queued steer's state. @default "read after this step" */
  steerQueued?: string;
  /** A steer the agent has read. @default "read" */
  steerRead?: string;
  /** Takes a queued steer back. @default "Take back" */
  cancelSteer?: string;
  /** Takes an attachment off. @default (name) => `Remove ${name}` */
  removeAttachment?: (name: string) => string;
  /** Uploads a failed attachment again. @default (name) => `Try ${name} again` */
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
  variant: ComposerVariant;
  /** The card rests at one line now. */
  resting: boolean;
  disabled: boolean;
  labels: ComposerLabels | undefined;
  body: string;
  draft: { generation: number; value: string | undefined };
  box: React.RefObject<TextEditHandle | null>;
  onEditorChange: (value: string) => void;
  submit: (text: string) => Promise<void>;
  canSend: boolean;
  /** A send may go now, whatever the box holds. */
  sendOpen: boolean;
  sending: boolean;
  pending: boolean;
  working: boolean;
  empty: boolean;
  queues: boolean;
  stop: (() => void) | undefined;
  errorId: string | undefined;
  attachments: readonly ComposerAttachment[] | undefined;
  onRemoveAttachment: ((id: string) => void) | undefined;
  onRetryAttachment: ((id: string) => void) | undefined;
  target: Agent | undefined;
  /**
   * `ComposerMeta`'s model, when the root can place it by width: beside + (`inCard`), under the card
   * (`under`), or both until the window is known. Undefined, it stays where it was given.
   */
  model: { node: React.ReactNode; inCard: boolean; under: boolean } | undefined;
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

/** Whether a slot was given anything to draw. */
const drawn = (node: React.ReactNode) =>
  node !== undefined && node !== null && node !== false;

/** Whether `part` is among the parts as given, through every level of plain children. */
function holdsPart(node: React.ReactNode, part: React.ElementType): boolean {
  return React.Children.toArray(node).some(
    (child) =>
      React.isValidElement<{ children?: React.ReactNode }>(child) &&
      (child.type === part || holdsPart(child.props.children, part)),
  );
}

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
 * is in the menu's portal, its trigger says it is open), a notice, a quote, files or chips, or the host's
 * own `data-composer-hold` (a mode that is on).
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

/** Where the text stands in the card, from the card's top left corner. */
function textOffset(card: HTMLElement): { x: number; y: number } | null {
  const text = card.querySelector("[data-slot=composer-input] [role=textbox]");
  if (!text) return null;
  const from = card.getBoundingClientRect();
  const at = text.getBoundingClientRect();
  return { x: at.left - from.left, y: at.top - from.top };
}

/** The card's growth as an animation's options: `duration-quick ease-enter`, read from the tokens. */
function growth(node: HTMLElement): KeyframeAnimationOptions {
  const style = getComputedStyle(node);
  const time = style.getPropertyValue("--duration-quick").trim();
  return {
    // A minified stylesheet may write 180ms as .18s.
    duration: (parseFloat(time) || 0) * (/\ds$/.test(time) ? 1000 : 1),
    easing: style.getPropertyValue("--motion-ease-enter").trim() || "ease",
  };
}

/** A press on the card's own chrome (not a control, not the text) puts the caret in the text. */
const CHROME_SLOTS = new Set([
  "composer-box",
  "composer-input",
  "text-edit",
  "composer-actions",
  "composer-actions-start",
  "composer-actions-end",
]);

/* ------------------------------------------------------------------------------------------------
 * Root
 * ----------------------------------------------------------------------------------------------*/

/**
 * Where the composer stands (API-50: the one composer). `chat` — a thread, an agent's page, the
 * desktop's quick ask — and `comment` — a task's or record's comments — rest at one line
 * (placeholder · Send) until focused or given something to send, then open to the full card with
 * its pickers (polish L15). `hero` — the point of the screen (Home's ask, a new thread) — is three
 * lines with its pickers in view and never rests: there the composer IS the next step, it is
 * usually focused already, and choosing the agent or model is part of starting.
 */
export type ComposerVariant = "chat" | "hero" | "comment";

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
  /** The card's parts: `ComposerNotice`, `ComposerQuote`, `ComposerAttachments`, `ComposerInput`, `ComposerActions`; a `ComposerMeta` among them is drawn under the card. @default undefined */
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
   * The next message still sends while `running` (a steer, or a message held until the answer
   * ends): Enter sends it, and with text in the box a small Send stands beside Stop.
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
  /** ↻ on a failed attachment. @default undefined */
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
  /** Steers waiting above the card. @default undefined */
  steers?: readonly ComposerSteer[];
  /** × on a queued steer. @default undefined */
  onCancelSteer?: (id: string) => void;
  /** The message that failed to send, under the card; `onSubmit`'s rejection shows otherwise. @default undefined */
  error?: React.ReactNode;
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
  /**
   * The agent this thread talks to: first in the `@` list (among the agents) and named by
   * `ComposerMeta` when it is given no `agent`. The card itself carries no agent tag. @default undefined
   */
  target?: Agent;
  /**
   * The card rests at one 48px line — the placeholder and Send (or Stop) — while it is empty,
   * nothing in it has focus and it holds nothing to keep in view (files, a notice, steers, an
   * error, an open menu, `holdOpen`). Focus, a click on it or a key the host sends to the box opens
   * it and reveals the pickers (polish L15) without moving focus; it rests again on blur only when
   * empty, so a draft stays open. Its height eases on `duration-quick ease-enter` (CSS
   * `interpolate-size`, set by `base.css`; browsers without it switch at once). The `hero` composer never rests.
   * @default true (false for `variant="hero"`)
   */
  rest?: boolean;
  /** Keep a resting card open for the host's own reason. @default false */
  holdOpen?: boolean;
  /**
   * Which composer this is: `chat` (a thread, an agent page, quick ask) or `comment` (a record's
   * comments), both resting at one line until focused or filled, or `hero` (Home's ask, a new thread:
   * three lines with the pickers in view, never at rest). @default "chat"
   */
  variant?: ComposerVariant;
  /**
   * The message just left the box: its words and the card's rect as it left. The thread renders
   * the new bubble with `motion-send` (an 8px rise on `state`), so the message reads as lifting
   * out of the composer. Called once per send, before `onSubmit` settles. @default undefined
   */
  onSent?: (sent: ComposerSent) => void;
}

/**
 * `Composer` — the root: a card (one `rounded-overlay` radius, one hairline that darkens a little
 * while the text has focus) that owns the turn. Enter sends and Shift+Enter breaks the line, except on a
 * phone, where return breaks the line and Send sends. Send morphs in place — the bolt spinner while
 * the message goes (`state="sending"`), Stop while the agent works (`running`), Stop held while it
 * winds down (`stopping`). Typing carries on meanwhile; with `queues`, Enter sends it as a steer,
 * which the host shows in `steers` above the card. Files dropped or pasted on the card go to
 * `onFiles`.
 *
 * @example
 * <Composer rest state={state} onSubmit={send} onStop={stop} attachments={files} onFiles={upload}>
 *   <ComposerAttachments />
 *   <ComposerInput placeholder="Ask a follow-up…" restPlaceholder="Reply to William…" mentions={mentions} />
 *   <ComposerActions>
 *     <ComposerActionsStart>
 *       <ComposerAddButton menu={add} />
 *       <ComposerAgent media={<AgentFace name="William" size={20} label="" />} description="Chief of staff">William</ComposerAgent>
 *     </ComposerActionsStart>
 *     <ComposerActionsEnd>
 *       <ModelEffortMenu {...model} />
 *       <ComposerSubmit />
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
  onCancelSteer,
  error: errorProp,
  defaultValue,
  onValueChange,
  autoFocus = false,
  handleRef,
  labels,
  rest: restProp,
  holdOpen = false,
  variant = "chat",
  onSent,
  target,
  className,
  ...props
}: ComposerProps) {
  // The quiet row under the card is given among the parts; it is drawn after the card.
  const parts = React.Children.toArray(children);
  const meta = parts.filter(
    (child) => React.isValidElement(child) && child.type === ComposerMeta,
  );
  const inCard = meta.length
    ? parts.filter((child) => !meta.includes(child))
    : children;
  // The model is given once and drawn in one place: beside + in a window under 640px, under the card
  // in a wider one. Before the window is known (the server, the first paint) both are there and CSS
  // shows one, so nothing moves on load; from then on only that one exists.
  const phone = useMediaQuery("phone", { serverFallback: true });
  const wide = useMediaQuery("(width >= 40rem)", { serverFallback: true });
  const metaModel = meta
    .map(
      (child) => (child as React.ReactElement<ComposerMetaProps>).props.model,
    )
    .find(drawn);
  const model =
    metaModel !== undefined && holdsPart(inCard, ComposerActionsStart)
      ? { node: metaModel, inCard: phone, under: wide }
      : undefined;
  // The chat and comment boxes rest by default; the hero never does.
  const rest = variant === "hero" ? false : (restProp ?? true);
  const [body, setBody] = React.useState(defaultValue ?? "");
  const [pending, setPending] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  // The editor takes its text on mount, so a new text is a new generation of it.
  const [draft, setDraft] = React.useState({
    generation: 0,
    value: defaultValue,
    focus: autoFocus,
  });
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
  const sentAt = React.useRef(0);
  const errorId = React.useId();

  const hasAttachments = !!attachments?.length;
  const working = state === "running" || state === "stopping";
  const sending = state === "sending" || (pending && !working);
  const error =
    errorProp ??
    (failed ? (labels?.sendFailed ?? "Couldn't send. Try again.") : null);
  const empty = !sendable(body) && !hasAttachments;
  // One send at a time, a steer included; while it works only `running` takes one, never
  // `stopping`, so nothing races the stop.
  // Everything but the words: whether a send may go now.
  const sendOpen =
    !!onSubmit &&
    !disabled &&
    !submitDisabled &&
    !sending &&
    !pending &&
    (!working || (queues && state === "running"));
  const canSend = sendOpen && !empty;

  const replace = React.useCallback(
    (value: string, focus: boolean) => {
      setBody(value);
      setFailed(false);
      setDraft((current) => ({
        generation: current.generation + 1,
        value,
        focus,
      }));
      onValueChange?.(value);
    },
    [onValueChange],
  );

  React.useImperativeHandle(
    handleRef,
    () => ({
      focus: () => box.current?.focus("end"),
      setValue: (value, options) => replace(value, options?.focus ?? true),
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
    [replace],
  );

  // A new generation of the editor wants the caret back.
  React.useEffect(() => {
    if (draft.focus) box.current?.focus("end");
  }, [draft]);

  const latest = React.useRef(body);
  React.useEffect(() => {
    latest.current = body;
  }, [body]);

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
      setSettling(true);
      if (!thrown && micState !== "stopping") mic.current?.toggle();
      return;
    }
    // The words given, not the last render's: typed before the editor loaded, they reach it with
    // the Enter that sends them, in the same moment.
    if (!sendOpen || (!sendable(text) && !hasAttachments)) return;
    const value = sendable(text);
    // Nothing typed may be lost, so what failed goes back ahead of what came after it.
    const putBack = () => {
      const since = latest.current;
      replace(since.trim() ? `${value}\n\n${since}` : value, true);
    };
    if (!working) sentAt.current = Date.now();
    // The hand-off: where the words left from, before the box empties.
    if (onSent && card.current)
      onSent({ text: value, rect: card.current.getBoundingClientRect() });
    // Sent from the resting line (its Send), the card stays at rest; otherwise the caret stays.
    replace("", keepCaret);
    latest.current = "";
    setPending(true);
    try {
      if ((await onSubmit?.(value)) === false) putBack();
    } catch {
      putBack();
      setFailed(true);
    } finally {
      setPending(false);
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
      if (gone) return;
      setSettling(false);
      const { thrown, heard, finished } = said.current;
      if (thrown || finished || !heard)
        void submitLatest.current(latest.current, !spokenFromRest.current);
    })();
    return () => {
      gone = true;
    };
  }, [speaking, settling]);

  const onEditorChange = (value: string) => {
    latest.current = value;
    if (value === body) return;
    setBody(value);
    setFailed(false);
    onValueChange?.(value);
  };

  // At rest: the card is empty, nothing in it has focus and nothing in it is to be kept in view.
  // A draft keeps it open (non-empty → expanded). Nothing is focused as it mounts, and what keeps
  // it open is read from its parts as given, so the first frame (the server's too) already has the
  // right shape.
  const mayRest =
    rest &&
    !sendable(body) &&
    !hearing &&
    !holdOpen &&
    !error &&
    !steers?.length &&
    !hasAttachments &&
    state !== "sending" &&
    !holdsOpen(inCard);
  const [resting, setResting] = React.useState(mayRest);
  React.useLayoutEffect(() => {
    wasResting.current = resting;
  }, [resting]);
  // At rest the text sits beside the +; in the open card it has its own line from the card's inset.
  // It glides between the two as the card's height eases, instead of jumping a button's width.
  const reducedMotion = usePrefersReducedMotion();
  const textWas = React.useRef<{ x: number; y: number } | null>(null);
  React.useLayoutEffect(() => {
    const from = textWas.current;
    textWas.current = null;
    const el = card.current;
    const text = el?.querySelector<HTMLElement>("[data-slot=composer-input]");
    const to = from && el ? textOffset(el) : null;
    if (!from || !to || !text || reducedMotion) return;
    if (typeof text.animate !== "function") return;
    text.animate(
      [
        { transform: `translate(${from.x - to.x}px, ${from.y - to.y}px)` },
        { transform: "none" },
      ],
      growth(text),
    );
  }, [resting]); // eslint-disable-line react-hooks/exhaustive-deps -- only a change of shape moves the text
  const evaluate = () => {
    const el = card.current;
    if (!el) return;
    const active = el.ownerDocument.activeElement;
    // A click on what the resting line keeps (Send, Stop, the agent) does its job without opening
    // the card under the pointer; the text, or a key that moves focus in, opens it. An open card
    // stays open while any of its controls has focus.
    const reached =
      !!active &&
      el.contains(active) &&
      !(
        wasResting.current &&
        active.closest("[data-rest-keep]") &&
        !active.matches(":focus-visible")
      );
    const next = mayRest && !reached && !el.querySelector(HOLDS_OPEN);
    // Where the text stood before the shape changes; asked again before it does, the first answer.
    textWas.current =
      next === wasResting.current ? null : (textWas.current ?? textOffset(el));
    setResting(next);
  };
  // The observers and handlers call the latest `evaluate` (what may rest changes with the props).
  const evaluateLatest = React.useRef(evaluate);
  React.useLayoutEffect(() => {
    evaluateLatest.current = evaluate;
    evaluate();
  }, [mayRest, body]); // eslint-disable-line react-hooks/exhaustive-deps -- `evaluate` reads only these and refs
  React.useEffect(() => {
    const el = card.current;
    if (!rest || !el) return;
    // A menu opening or closing, a notice or a chip coming or going.
    const observer = new MutationObserver(() => evaluateLatest.current());
    observer.observe(el, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["aria-expanded", "data-composer-hold"],
    });
    return () => observer.disconnect();
  }, [rest]);
  const restKind = resting ? "empty" : undefined;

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
    variant,
    resting,
    disabled,
    labels,
    body,
    draft,
    box,
    onEditorChange,
    submit,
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
    errorId: error ? errorId : undefined,
    attachments,
    onRemoveAttachment,
    onRetryAttachment,
    target,
    model,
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
  // The chat composer is the one that stands over what it talks about.
  const floats = variant === "chat";

  return (
    <ComposerContext.Provider value={context}>
      <div
        data-slot="composer"
        data-state={state}
        data-variant={variant}
        className={cn(
          "@container/composer-root relative flex min-w-0 flex-col gap-1",
          className,
        )}
        {...props}
      >
        {steers?.length ? (
          <ul
            data-slot="composer-steers"
            aria-label={labels?.steers ?? "Waiting to be read"}
            className="flex min-w-0 flex-col"
          >
            {steers.map((steer) => (
              <SteerRow
                key={steer.id}
                steer={steer}
                onCancel={onCancelSteer}
                disabled={disabled}
                labels={labels}
              />
            ))}
          </ul>
        ) : null}
        <div
          ref={card}
          data-slot="composer-box"
          data-rest={restKind}
          data-voice={context.voice.live ? "" : undefined}
          // A bordered field group around text entry: its border is the text's focus cue, and
          // base.css hangs the forced-colours focus outline on it (FOC-16/FOC-14).
          data-field-group=""
          data-disabled={disabled ? "" : undefined}
          data-dragging={dragging ? "" : undefined}
          className={cn(
            // One radius; the hairline darkens a little while the text has focus (FOC-14's
            // text-entry cue), and the card rises a tone with the grain and the presence glow
            // while anything in it has focus (`composerSurfaceVariants`). Nothing on it ever
            // turns red: a failed send says so under it.
            "group/composer @container/composer relative flex min-w-0 flex-col overflow-hidden rounded-overlay corner-scope",
            composerSurfaceVariants(),
            // The design's composer: the page's white with a soft drop, a hairline in dark. The
            // focus tone and glow above still take over while anything in it has focus.
            "bg-background shadow-composer",
            // At rest: one row, 7px in, so its 32px controls make it 48px tall. Growing and resting
            // ease the card's height between 48px and its natural height on the quick motion —
            // CSS only (`interpolate-size`), never a measured height; the focus tone rides along.
            // Its controls keep to the card's foot and its text to the top while the height moves.
            rest &&
              "transition-[border-color,background-color,box-shadow,height] duration-quick ease-enter",
            "data-rest:h-12 data-rest:flex-row data-rest:items-end data-rest:p-[calc(0.5rem-1px)]",
            disabled && "bg-muted/40 focus-within:bg-muted/40",
            // Floating, one glass at rest and open. In a phone's window its edge stays the glass's
            // own, as in the phone app; in a narrow panel it is darker while the text has focus.
            // On a dock the veil behind keeps the ordinary muted ink readable; alone over content
            // it takes the glass's own.
            floats &&
              "composer-glass:border-glass-edge composer-glass:bg-none composer-glass:chrome-lift composer-glass:surface-chrome composer-glass:not-in-data-[slot=composer-dock]:[--muted-foreground:var(--glass-ink-muted)] composer-glass:before:hidden sm:composer-glass:has-[[contenteditable=true]:focus]:border-input-focus",
          )}
          onFocus={
            rest
              ? (event) => {
                  // The caret is in the text now, and stays there after the Send.
                  if (event.target.matches("[contenteditable=true]"))
                    spokenFromRest.current = false;
                  evaluateLatest.current();
                }
              : undefined
          }
          onBlur={
            rest
              ? () => {
                  // Focus moves on after blur: look once it has landed.
                  requestAnimationFrame(() => evaluateLatest.current());
                }
              : undefined
          }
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
              !sendable(body) &&
              inBox &&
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
              sendable(body) ||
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
                  const text = event.clipboardData?.getData("text/plain") ?? "";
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
          {inCard}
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
        {meta}
        {error ? (
          <p
            id={errorId}
            role="alert"
            data-slot="composer-error"
            className="px-3.5 text-xs text-destructive-text"
          >
            {error}
          </p>
        ) : null}
      </div>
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
    let scroller: HTMLElement | null = room;
    while (
      scroller &&
      !/auto|scroll/.test(getComputedStyle(scroller).overflowY)
    )
      scroller = scroller.parentElement;
    const page = scroller ?? document.documentElement;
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
    const left = () => page.scrollHeight - page.clientHeight - page.scrollTop;
    // `grown` is what the dock has just added below the end the reader knew.
    const grow = (grown: number) => {
      const atEnd = left() - grown <= AT_END;
      // The scroller holds a message at the top with its spacer: the end is not what is read.
      const anchored = room.querySelector(
        "[data-message-scroller-spacer]:not([hidden])",
      );
      stand();
      if (atEnd && !anchored && left() > 0)
        page.scrollTo({ top: page.scrollHeight, behavior: "instant" });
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
      const above =
        top - Math.max(0, scroller?.getBoundingClientRect().top ?? 0);
      if (hidden > 0 && above > 0)
        page.scrollBy({ top: Math.min(hidden, above), behavior: "instant" });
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
        "*:data-[slot=message-scroller-button]:data-[direction=end]:bottom-full *:data-[slot=message-scroller-button]:data-[direction=end]:mb-2",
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
        className="pointer-events-none absolute inset-x-0 -top-3 bottom-0 -z-10 composer-veil composer-glass:-top-6"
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
   * `info` is neutral; `warning` draws ⚠ in the warning ink; `progress` leads with the bolt
   * spinner's Pulse (Reconnecting, Stopping: waiting, not working), the one moving thing. The card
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
 * offline, a held send, a limit.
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
        "flex min-h-9 min-w-0 animate-in items-center gap-2 border-b border-thread-hairline py-1 ps-3.5 pe-3.5 text-xs text-muted-foreground duration-quick ease-enter fade-in-0 has-[button]:pe-1.5",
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
 * Agent — who the message goes to
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `ComposerAgent`. */
export interface ComposerAgentProps extends Omit<
  React.ComponentProps<typeof Button>,
  "size" | "variant" | "children"
> {
  /** The agent's name: "William". Long names truncate; the full name stays in its label and on hover. */
  children: string;
  /** Leads the name: an `Avatar` (size 20) or an icon. At rest it is all that shows. */
  media: React.ReactNode;
  /** Its role, read after the name and shown on hover: "Chief of staff". @default undefined */
  description?: string;
  /** Draw the ▾ that says it opens a list. Off when it only names the agent. @default true */
  chevron?: boolean;
}

/**
 * @deprecated The card carries no agent tag any more (DS-2.41): pass the thread's agent as
 * `target` and name it in `ComposerMeta`. Kept until R2 as a picker's trigger and menu item.
 *
 * `ComposerAgent` — who the message goes to, first in `ComposerActionsStart` after +: the
 * agent's avatar, its name and ▾, as one round ghost button. A long name truncates (the whole name
 * stays in its accessible name and its hover title). A resting card hides it with the other
 * pickers; focus reveals it (polish L15). It spreads every prop onto its button, so a picker can render it
 * (`<PopoverTrigger render={<ComposerAgent …/>} />`).
 *
 * @example
 * <ComposerActionsStart>
 *   <ComposerAddButton menu={add} />
 *   <DropdownMenu density="compact">
 *     <DropdownMenuTrigger render={<ComposerAgent media={<AgentFace face={face} size={20} label="" />} description="Chief of staff">William</ComposerAgent>} />
 *     <DropdownMenuContent side="top">{agents}</DropdownMenuContent>
 *   </DropdownMenu>
 * </ComposerActionsStart>
 */
export function ComposerAgent({
  children,
  media,
  description,
  chevron = true,
  disabled,
  className,
  "aria-label": ariaLabel,
  ...props
}: ComposerAgentProps) {
  const composer = useComposer("ComposerAgent");
  const label =
    ariaLabel ??
    `Talking to ${children}${description ? `, ${description}` : ""}`;
  return (
    <Button
      variant="ghost"
      aria-label={label}
      title={label}
      data-slot="composer-agent"
      disabled={disabled || composer.disabled}
      className={cn(
        "h-8 min-w-0 shrink justify-start gap-1.5 ps-1.5 pe-2.5 text-xs font-medium text-foreground",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden
        data-slot="composer-agent-media"
        className="inline-flex size-5 shrink-0 items-center justify-center overflow-hidden rounded-full [&_svg:not([class*='size-'])]:size-4"
      >
        {media}
      </span>
      {/* The face and the name together say who the message goes to, on a phone too; a long
          name truncates, never below a few letters, and the whole name stays in the label. */}
      <span
        data-slot="composer-agent-name"
        className="max-w-40 min-w-12 truncate @max-sm/composer:max-w-16"
      >
        {children}
      </span>
      {/* On a phone the face and name are the button: the ▾ gives its 18px to the name. */}
      {chevron ? (
        <ChevronDown
          aria-hidden
          className="-ms-0.5 size-3.5 shrink-0 text-muted-foreground @max-sm/composer:hidden"
        />
      ) : null}
    </Button>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Attachments
 * ----------------------------------------------------------------------------------------------*/

/** Upload progress as a still ring (0–1): a quiet track and the done arc, over a picture in glass. */
function ProgressRing({
  value,
  onPicture,
}: {
  value: number;
  onPicture: boolean;
}) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  const ring = (
    <span
      aria-hidden
      data-slot="composer-attachment-progress"
      className={cn(
        "block shrink-0 rounded-full [mask-image:radial-gradient(farthest-side,transparent_calc(100%-2.5px),black_calc(100%-2px))]",
        onPicture ? "size-5" : "size-5.5",
      )}
      style={{
        backgroundImage: onPicture
          ? `conic-gradient(var(--scrim-foreground) ${percent}%, color-mix(in oklab, var(--scrim-foreground) 35%, transparent) 0)`
          : `conic-gradient(color-mix(in oklab, var(--foreground) 70%, transparent) ${percent}%, color-mix(in oklab, var(--foreground) 15%, transparent) 0)`,
      }}
    />
  );
  return onPicture ? (
    <span className="grid size-8 place-items-center rounded-full bg-scrim/45 backdrop-blur-sm">
      {ring}
    </span>
  ) : (
    ring
  );
}

/**
 * One attachment: a 56px tile for every kind, its corner nested in the card's
 * (`--corner-composer-inner`, through the row's `corner-scope`). A picture or a video's frame fills it (a video adds a play mark and
 * its length); any other file is a neutral `FileTile mono`. Uploading dims it under a filling ring;
 * one that didn't upload shows Try again in its centre. ✕ shows on hover and keyboard focus
 * (always on a touch screen); Backspace or Delete on the focused tile takes it off.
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
  return (
    <li
      data-slot="composer-attachment"
      data-kind={picture ? (video ? "video" : "image") : "file"}
      data-state={state}
      className="group/attachment relative size-14 shrink-0 overflow-hidden rounded-(--corner-inner)"
    >
      <Tooltip>
        <TooltipTrigger
          render={
            <span
              role="img"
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
                "absolute inset-0 block rounded-[inherit] outline-none",
                picture && "bg-muted",
              )}
            />
          }
        >
          <span
            className={cn(
              "absolute inset-0",
              (uploading || error) && "opacity-45",
            )}
          >
            {picture ? (
              <img src={thumbUrl} alt="" className="size-full object-cover" />
            ) : uploading || error ? (
              // A file on its way, or one that didn't upload: the neutral tile alone under the
              // ring or Try again.
              <span className="block size-full bg-file-mono" />
            ) : (
              <FileTile
                aria-hidden
                mono
                contentType={mediaType}
                name={name}
                size={44}
                className="size-full rounded-none"
              />
            )}
          </span>
          {picture ? (
            // A hairline inside the picture, so a white photo keeps its edge.
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_var(--thread-hairline)]"
            />
          ) : null}
          {video && picture && state === "ready" ? (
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
              <ProgressRing value={progress} onPicture={picture} />
            </span>
          ) : null}
          {error && !onRetry ? (
            <span className="absolute inset-0 grid place-items-center">
              <TriangleAlert aria-hidden className="size-4 text-warning-text" />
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
          className="absolute inset-0 grid size-auto h-auto place-items-center rounded-[inherit] p-0 hover:bg-transparent dark:hover:bg-transparent"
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
 * it), and ✕ level with its first line on hover and keyboard focus (always on a touch screen). It keeps a resting card open.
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
      className={cn(
        // It opens the card by its own height, on the card's own motion.
        "group/composer-quote h-auto shrink-0 overflow-hidden transition-[height,opacity] duration-quick ease-enter starting:h-0 starting:opacity-0",
        className,
      )}
      {...props}
    >
      {/* The rule stands on the text's own inset. */}
      <div className="px-3.5 pt-3 pb-0.5">
        <div className="flex min-w-0 items-start gap-1 border-s-2 border-input ps-3">
          <blockquote
            ref={words}
            data-clipped={clipped ? "" : undefined}
            className="max-h-[3lh] min-w-0 flex-1 overflow-hidden text-sm wrap-anywhere whitespace-pre-line text-muted-foreground data-clipped:mask-b-from-[calc(100%-1.25lh)] data-clipped:mask-b-to-100%"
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
              className="-my-0.5 -me-1.5 opacity-0 transition-opacity duration-quick ease-standard group-focus-within/composer-quote:opacity-100 group-hover/composer-quote:opacity-100 pointer-coarse:opacity-100"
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
 * `ComposerAttachments` — one row above the text, one height: the root's `attachments` as 56px
 * tiles 8px apart (pictures and videos as thumbnails, other files as neutral tiles with a
 * monochrome glyph; a ring while uploading, Try again when it didn't upload, ✕ on hover), then
 * its children. Many scroll sideways and fade at the edge that has more (`scroll-edge-x`); with
 * nothing in it, it renders nothing.
 *
 * @example
 * <Composer attachments={files} onRemoveAttachment={remove} onRetryAttachment={retry}>
 *   <ComposerAttachments><ComposerChip readOnly>SR-12</ComposerChip></ComposerAttachments>
 *   <ComposerInput />
 * </Composer>
 */
export function ComposerAttachments({
  children,
  className,
  ref: refProp,
  ...props
}: ComposerAttachmentsProps) {
  const {
    attachments,
    onRemoveAttachment,
    onRetryAttachment,
    disabled,
    labels,
  } = useComposer("ComposerAttachments");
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
      data-slot="composer-attachments"
      data-fade-start={edges.start ? "" : undefined}
      data-fade-end={edges.end ? "" : undefined}
      // A11Y-6: while the row overflows it is a tab stop, so a keyboard can scroll to the chips past
      // the edge even when none of them has a button.
      tabIndex={edges.start || edges.end ? 0 : undefined}
      onScroll={measure}
      className={cn(
        // 10px in from the card's outer edge (1px border + 9px), so the card's 24 less 10 leaves
        // the tiles and chips `--corner-composer-inner` (14): their own corner scope.
        "relative flex min-w-0 items-center gap-2 overflow-x-auto px-[9px] pt-[9px] corner-scope scroll-edge-x [--corner-outer:var(--corner-composer-inner)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className,
      )}
      {...props}
    >
      {attachments?.map((attachment) => (
        <AttachmentItem
          key={attachment.id}
          attachment={attachment}
          onRemove={onRemoveAttachment}
          onRetry={onRetryAttachment}
          disabled={disabled}
          labels={labels}
        />
      ))}
      {children ? (
        <li
          data-slot="composer-chips"
          className="flex shrink-0 items-center gap-1.5"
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

/**
 * MOT-18 (Regent operator 2026-12-16, Round 4 via coordinator, idea 2): a prompt's placeholder
 * types itself out once, the first time a surface is seen in this browser session, then is still.
 * The surfaces already typed live in `sessionStorage` (memory when storage is unavailable), so a
 * remount, a route back or a second composer on the surface never types it again: it never loops.
 */
const TYPED_SURFACES_KEY = "vegastack:typed-placeholders";
const typedSurfaces = new Set<string>();

/** Claim a surface's one typing: `true` only the first time it is seen this session. */
function claimFirstView(surface: string): boolean {
  if (typedSurfaces.has(surface)) return false;
  typedSurfaces.add(surface);
  try {
    const raw = window.sessionStorage.getItem(TYPED_SURFACES_KEY);
    const stored: unknown = raw ? JSON.parse(raw) : [];
    const seen = new Set(Array.isArray(stored) ? stored : []);
    if (seen.has(surface)) return false;
    seen.add(surface);
    window.sessionStorage.setItem(
      TYPED_SURFACES_KEY,
      JSON.stringify([...seen]),
    );
  } catch {
    /* Storage is optional: memory alone keeps it to once per page load. */
  }
  return true;
}

/** A beat before the first letter, then an even, unhurried hand. */
const TYPE_START_MS = 320;
const TYPE_CHAR_MS = 30;

/**
 * The placeholder as it is shown: whole, or — on a surface's first view, with motion allowed — the
 * part typed so far. It claims the surface before the first paint, so the placeholder never shows
 * whole and then restarts; under reduced motion it is whole and still from the start (MOT-5).
 */
function useTypedOnce(
  text: string | undefined,
  surface: string | undefined,
): string | undefined {
  const reduced = usePrefersReducedMotion();
  const [typed, setTyped] = React.useState<number | null>(null);
  const textRef = React.useRef(text);
  textRef.current = text;
  // The first mount only: a placeholder that changes later (rest to open) is never typed again.
  React.useLayoutEffect(() => {
    if (surface && textRef.current && claimFirstView(surface)) setTyped(0);
  }, [surface]);
  const typing = typed !== null;
  React.useEffect(() => {
    if (!typing) return;
    if (reduced) {
      setTyped(null);
      return;
    }
    let count = 0;
    let timer = window.setTimeout(function step() {
      count += 1;
      if (count >= (textRef.current?.length ?? 0)) {
        setTyped(null);
        return;
      }
      setTyped(count);
      timer = window.setTimeout(step, TYPE_CHAR_MS);
    }, TYPE_START_MS);
    return () => window.clearTimeout(timer);
  }, [typing, reduced]);
  return typing && text ? text.slice(0, typed ?? undefined) : text;
}

const NO_EXAMPLES: readonly string[] = [];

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
   *
   * A string (deprecated, kept until R2) names a surface whose `placeholder` types itself out once,
   * on that surface's first view in a browser session, then stays still (MOT-18).
   * @default undefined
   */
  typePlaceholder?: string | TypingExamples;
  /** Lines tall at rest. @default 2 (3 in the `hero` composer) */
  minRows?: number;
  /** Lines it grows to before it scrolls inside. @default 8 */
  maxRows?: number;
  /** `@` mentions (see `TextEdit`'s `mentions`): typing `@` opens the list its `search` fills. @default undefined */
  mentions?: TextEditProps["mentions"];
  /** Where a mention chip links (see `TextEdit`'s `mentionHref`). @default undefined */
  mentionHref?: TextEditProps["mentionHref"];
  /** A person mention's avatar URL (see `TextEdit`'s `mentionImage`). @default undefined */
  mentionImage?: TextEditProps["mentionImage"];
  /** How a mention chip shows its target's state (see `TextEdit`'s `mentionStatus`). @default undefined */
  mentionStatus?: TextEditProps["mentionStatus"];
  /** Extra classes on the text's container. @default undefined */
  className?: string;
}

/**
 * `ComposerInput` — the text: Markdown, `@` mentions as the same chips a comment has, two
 * lines at rest, growing line by line to `maxRows`, then scrolling inside. Enter sends, Shift+Enter
 * breaks the line, ⌘/Ctrl+Enter sends from anywhere, Esc leaves the box with the text kept. Named
 * by `labels.message` and described by the error under the card.
 *
 * @example
 * <ComposerInput placeholder="Ask William anything…" maxRows={10} mentions={mentions} />
 *
 * @example
 * <ComposerInput placeholder="What are you working on?" typePlaceholder="home" />
 */
export function ComposerInput({
  placeholder,
  restPlaceholder,
  workingPlaceholder,
  typePlaceholder,
  minRows: minRowsProp,
  maxRows = 8,
  mentions,
  mentionHref,
  mentionImage,
  mentionStatus,
  className,
}: ComposerInputProps) {
  const composer = useComposer("ComposerInput");
  const minRows = minRowsProp ?? (composer.variant === "hero" ? 3 : 2);
  const [focused, setFocused] = React.useState(false);
  const examples =
    typeof typePlaceholder === "object"
      ? typePlaceholder.examples
      : NO_EXAMPLES;
  const typed = useTypingPlaceholder(examples, { paused: focused });
  const asked = examples.length ? typed : placeholder;
  const shownPlaceholder = useTypedOnce(
    composer.resting
      ? (restPlaceholder ?? asked)
      : composer.working
        ? (workingPlaceholder ?? placeholder)
        : asked,
    typeof typePlaceholder === "string" ? typePlaceholder : undefined,
  );
  // The thread's agent leads the agents in the `@` list.
  const target = composer.target;
  const targeted = React.useMemo(
    () => (mentions && target ? targetFirst(mentions, target) : mentions),
    [mentions, target],
  );
  return (
    <div
      data-slot="composer-input"
      onFocus={examples.length ? () => setFocused(true) : undefined}
      onBlur={examples.length ? () => setFocused(false) : undefined}
      className={cn(
        "min-w-0",
        // At rest: one line on the controls' centre line (a resting card is always empty).
        "group-data-rest/composer:flex group-data-rest/composer:flex-1 group-data-rest/composer:items-center group-data-rest/composer:self-start group-data-voice/composer:group-data-rest/composer:w-0 group-data-voice/composer:group-data-rest/composer:flex-none group-data-voice/composer:group-data-rest/composer:overflow-hidden group-data-voice/composer:group-data-rest/composer:opacity-0 group-data-rest/composer:[--chat-composer-max-h:1.5rem] group-data-rest/composer:[--chat-composer-min-h:1.5rem]",
      )}
    >
      <div className="relative min-w-0 group-data-rest/composer:flex-1">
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
          aria-describedby={composer.errorId}
          onValueChange={composer.onEditorChange}
          onSubmit={(value) => void composer.submit(value)}
          submitOnEnter
          escapeBehavior="blur"
          slashCommands={[]}
          slashHint={false}
          dragHandles={false}
          inset="none"
          saving={composer.sending}
          disabled={composer.disabled}
          mentions={targeted}
          mentionHref={mentionHref}
          mentionImage={mentionImage}
          mentionStatus={mentionStatus}
          // `lh` follows the text's own line height, a phone's larger type included.
          // A resting card sets both to one line through these variables.
          minHeight={`var(--chat-composer-min-h, ${Math.max(1, minRows)}lh)`}
          maxHeight={`var(--chat-composer-max-h, ${Math.max(minRows, maxRows)}lh)`}
          className={cn(
            "px-3.5 pt-2.5 pb-0.5 text-sm",
            // The placeholder wraps to at most two lines, then ends with an ellipsis, laid over the
            // empty first line (not a zero-height float, which spilled a wrapped placeholder past
            // the box into the + / @ row on a phone), so the caret stays at the line's start. The
            // box keeps two lines of height while it is empty, whatever `minRows`, so the
            // placeholder always sits inside the text's own padding box; typed text uses the same
            // box. At rest the card is one line and the placeholder truncates (below).
            "[&_p.is-editor-empty:first-child]:relative [&_p.is-editor-empty:first-child]:before:absolute [&_p.is-editor-empty:first-child]:before:inset-x-0 [&_p.is-editor-empty:first-child]:before:top-0 [&_p.is-editor-empty:first-child]:before:float-none [&_p.is-editor-empty:first-child]:before:h-auto [&_p.is-editor-empty:first-child]:before:line-clamp-2",
            "not-group-data-rest/composer:[&_[role=textbox]:has(>p.is-editor-empty:only-child)]:min-h-[2lh]",
            // At rest (always empty): 4px + the 24px field (a 20px line, 2px above and below) + 4px
            // matches the 32px controls, so the placeholder sits on their centre line.
            "group-data-rest/composer:px-[7px] group-data-rest/composer:py-1 group-data-rest/composer:[&_[role=textbox]>p:first-child]:truncate group-data-rest/composer:[&_[role=textbox]>p:first-child]:before:float-none group-data-rest/composer:[&_[role=textbox]>p:first-child]:before:static group-data-rest/composer:[&_[role=textbox]>p:first-child]:before:inline group-data-rest/composer:[&_[role=textbox]>p:first-child]:static group-data-rest/composer:[&_[role=textbox]]:h-6 group-data-rest/composer:[&_[role=textbox]]:overflow-hidden group-data-rest/composer:[&_[role=textbox]]:py-0.5 group-data-rest/composer:[&_[data-slot=text-edit-content]]:overflow-hidden",
            // Turned off, its words say why ("William is paused"): the box's muted wash carries the
            // state, and the words stay in the muted ink at full strength, never faded (C24).
            composer.disabled && "opacity-100",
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
 * `ComposerActionsStart` (+, @) and a `ComposerActionsEnd` (the model, then Send).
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
        // Held to the card's foot, so + and Send stay in view while the card's height grows.
        "sticky bottom-0 flex min-w-0 items-center gap-1 p-1.5",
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
          className="animate-in duration-quick ease-enter fade-in-0 group-data-rest/composer:-order-1"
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

/**
 * The model menu as the pill beside +: the phone app's, one line high. The effort goes whole when
 * the two don't fit (it wraps out of sight), then the name shortens. A card under 16rem is a phone
 * at a very large text size.
 */
const MODEL_PILL =
  "**:data-[slot=model-effort-menu]:h-8 **:data-[slot=model-effort-menu]:min-w-0 **:data-[slot=model-effort-menu]:flex-wrap **:data-[slot=model-effort-menu]:content-start **:data-[slot=model-effort-menu]:gap-x-1.5 **:data-[slot=model-effort-menu]:gap-y-0 **:data-[slot=model-effort-menu]:overflow-hidden **:data-[slot=model-effort-menu]:rounded-capsule **:data-[slot=model-effort-menu]:border-0 **:data-[slot=model-effort-menu]:bg-state-selected **:data-[slot=model-effort-menu]:px-3 @max-3xs/composer:**:data-[slot=model-effort-menu]:px-1.5 **:data-[slot=model-effort-menu]:text-sm [&_[data-slot=model-effort-menu]>span]:h-8 [&_[data-slot=model-effort-menu]>span]:leading-8 [&_[data-slot=model-effort-menu]>svg]:hidden";

/** Props accepted by `ComposerActionsStart`. */
export type ComposerActionsStartProps = React.ComponentPropsWithRef<"div">;

/**
 * `ComposerActionsStart` — the row's leading controls: round icon buttons, all one size.
 *
 * @example
 * <ComposerActionsStart>
 *   <ComposerAddButton onClick={pick} />
 *   <ComposerMentionButton />
 * </ComposerActionsStart>
 */
export function ComposerActionsStart({
  className,
  children,
  ...props
}: ComposerActionsStartProps) {
  const { model } = useComposer("ComposerActionsStart");
  const parts = React.Children.toArray(children);
  return (
    <div
      data-slot="composer-actions-start"
      className={cn(
        // On a narrow card the model gives way first: this group shrinks a quarter as fast.
        "flex min-w-0 shrink-[0.25] items-center gap-1",
        // At rest: only what it keeps (+), before the text; nothing kept, nothing.
        "group-data-rest/composer:-order-1 group-data-rest/composer:shrink-0 group-data-rest/composer:*:not-data-rest-keep:hidden group-data-rest/composer:not-has-data-rest-keep:hidden",
        // While someone speaks, ✕ stands in its place.
        "group-data-voice/composer:hidden",
        // With the model in it, it is what gives way, never Send; a mode beside it scrolls into view.
        model && "relative max-sm:shrink max-sm:overflow-x-auto no-scrollbar",
        className,
      )}
      {...props}
    >
      {parts.slice(0, 1)}
      {model?.inCard ? (
        <div
          key="composer-model"
          data-slot="composer-model"
          className={cn(
            "flex min-w-16 shrink sm:hidden @max-3xs/composer:min-w-0",
            MODEL_PILL,
          )}
        >
          {typeof model.node === "string" ? (
            <span className="truncate rounded-capsule bg-state-selected px-3 text-sm leading-8 text-foreground">
              {model.node}
            </span>
          ) : (
            model.node
          )}
        </div>
      ) : null}
      {parts.slice(1)}
    </div>
  );
}

/** Props accepted by `ComposerActionsEnd`. */
export type ComposerActionsEndProps = React.ComponentPropsWithRef<"div">;

/**
 * `ComposerActionsEnd` — the row's trailing controls, at its end: a `ModelEffortMenu` (and a
 * `ContextRing`), then `ComposerSubmit`. The model gives way first on a narrow card.
 *
 * @example
 * <ComposerActionsEnd>
 *   <ModelEffortMenu {...model} />
 *   <ComposerSubmit />
 * </ComposerActionsEnd>
 */
export function ComposerActionsEnd({
  className,
  ...props
}: ComposerActionsEndProps) {
  const { model } = useComposer("ComposerActionsEnd");
  return (
    <div
      data-slot="composer-actions-end"
      className={cn(
        "ms-auto flex min-w-0 items-center gap-1",
        // A card under 384px (a phone) keeps every control whole and apart: the context ring
        // drops its percentage (the ring stays, its name carries the number) and the model menu
        // its words, so the agent's face and name stay whole beside Send; the model is one tap
        // away and the trigger's name still says it (operator 16-12-2026, MK26).
        "@max-sm/composer:**:data-[slot=context-ring-percent]:hidden @max-sm/composer:**:data-[slot=model-effort-menu-model]:hidden @max-sm/composer:**:data-[slot=model-effort-menu-effort]:hidden @max-sm/composer:*:data-[slot=context-ring]:px-2 @max-sm/composer:*:data-[slot=model-effort-menu]:px-2",
        // At rest: the mic, then Send or Stop.
        "group-data-rest/composer:*:not-data-rest-keep:hidden",
        // While someone speaks: the sound line, stop and Send, whatever else stood here.
        "group-data-voice/composer:flex-1 group-data-voice/composer:*:not-data-rest-keep:hidden",
        model && "max-sm:not-group-data-voice/composer:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

/* ------------------------------------------------------------------------------------------------
 * Meta — the quiet row under the card
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `ComposerMeta`. */
export interface ComposerMetaProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /**
   * A quiet note at the row's start, on the card's text inset ("AI can make mistakes"). It keeps its
   * words on a narrow card: the model's name shortens first. In a window under 640px it is not
   * drawn: put the same line under the thread's last reply there (`sm:hidden`).
   * @default undefined
   */
  note?: React.ReactNode;
  /**
   * Who the message goes to: a picker's trigger (`ComposerMetaButton`) that opens the agents with
   * the current one checked. `null` leaves it out (the agent is chosen with `@`).
   * @default the root's `target` name, as text
   */
  agent?: React.ReactNode;
  /**
   * The model and effort: a `ModelEffortMenu` (`className="h-6 px-1.5"`) or its words. In a window
   * under 640px it is the pill beside + instead, in the open card (it needs a `ComposerActionsStart`
   * among the card's parts; without one it stays here). Give it once.
   * @default undefined
   */
  model?: React.ReactNode;
  /** Where the thread is about, when it says: a record or a place. @default undefined */
  scope?: React.ReactNode;
}

/**
 * `ComposerMeta` — one quiet row 6px under the card, 12px muted: the note at its start, on the
 * card's text inset, and agent, model and scope at its end, apart by a middle dot (the card itself
 * carries no agent tag). Give it as a direct part of `Composer` (not inside your own component,
 * which the root can't see into); the root draws it under the card, at rest too. In a window under
 * 640px the card stands alone, as in the phone app: the model is a pill beside + while the card is
 * open, the note and the default agent name are not drawn, and only an `agent` or `scope` you give
 * keeps the row. Give the agent or the model only to people who can change them.
 *
 * @example
 * <ComposerMeta
 *   note="AI can make mistakes"
 *   agent={null}
 *   model={<ModelEffortMenu {...model} className="h-6 px-1.5" />}
 * />
 *
 * @example
 * <Composer target={agent}>
 *   <ComposerInput placeholder="Reply to Quote check" />
 *   <ComposerActions>…</ComposerActions>
 *   <ComposerMeta
 *     agent={<DropdownMenu density="compact"><DropdownMenuTrigger render={<ComposerMetaButton>Quote check</ComposerMetaButton>} /><DropdownMenuContent side="top" align="end">{agents}</DropdownMenuContent></DropdownMenu>}
 *     model={<ModelEffortMenu {...model} className="h-6 px-1.5" />}
 *   />
 * </Composer>
 */
export function ComposerMeta({
  note,
  agent,
  model,
  scope,
  className,
  ...props
}: ComposerMetaProps) {
  const { target, model: placed } = useComposer("ComposerMeta");
  // `wide`: drawn only in a window from 640px.
  const parts = [
    { node: scope, wide: false },
    agent === undefined
      ? { node: target?.name, wide: true }
      : { node: agent, wide: false },
    { node: placed && !placed.under ? undefined : model, wide: !!placed },
  ].filter(({ node }) => drawn(node));
  const said = drawn(note);
  if (!parts.length && !said) return null;
  const everywhere = parts.findIndex((part) => !part.wide);
  return (
    <div
      data-slot="composer-meta"
      className={cn(
        // The card's own border, unseen, plus its 14px: both ends stand on the text's inset.
        "mt-0.5 flex min-h-6 min-w-0 items-start gap-x-3 border-x border-transparent px-3.5 text-xs text-muted-foreground",
        everywhere < 0 && "max-sm:hidden",
        className,
      )}
      {...props}
    >
      {said ? (
        // It gives way last: only a note longer than the row itself wraps.
        <div
          data-slot="composer-meta-note"
          className="min-w-0 shrink py-1 text-pretty max-sm:hidden"
        >
          {note}
        </div>
      ) : null}
      {parts.length ? (
        <div
          data-slot="composer-meta-parts"
          // A trigger's own 6px goes past the inset, so its words end on it.
          className="ms-auto -me-1.5 flex min-h-6 min-w-10 shrink-9999 items-center gap-1.5"
        >
          {parts.map(({ node, wide }, index) => (
            <React.Fragment key={index}>
              {index ? (
                <span
                  aria-hidden
                  className={cn(
                    (wide || everywhere < 0 || index <= everywhere) &&
                      "max-sm:hidden",
                  )}
                >
                  ·
                </span>
              ) : null}
              {typeof node === "string" ? (
                <span
                  className={cn(
                    "min-w-0 truncate last:pe-1.5",
                    wide && "max-sm:hidden",
                  )}
                >
                  {node}
                </span>
              ) : wide ? (
                <span className="contents max-sm:hidden">{node}</span>
              ) : (
                node
              )}
            </React.Fragment>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** Props accepted by `ComposerMetaButton`. */
export interface ComposerMetaButtonProps extends Omit<
  React.ComponentProps<typeof Button>,
  "size" | "variant"
> {
  /** Its words: the agent's name. */
  children: React.ReactNode;
}

/**
 * `ComposerMetaButton` — a quiet trigger for `ComposerMeta`: the words and a small ▾, muted until
 * hovered or open. A picker renders it (`<DropdownMenuTrigger render={<ComposerMetaButton>…</ComposerMetaButton>} />`).
 *
 * @example
 * <ComposerMetaButton>Quote check</ComposerMetaButton>
 */
export function ComposerMetaButton({
  children,
  className,
  disabled,
  ...props
}: ComposerMetaButtonProps) {
  // Off with the card it sits under; it also renders on its own.
  const off = React.useContext(ComposerContext)?.disabled;
  return (
    <Button
      variant="ghost"
      data-slot="composer-meta-button"
      disabled={disabled || off}
      className={cn(
        "h-6 min-w-0 gap-1 rounded-capsule px-1.5 text-xs font-normal text-muted-foreground hover:text-foreground aria-expanded:bg-state-hover aria-expanded:text-foreground [&_svg:not([class*='size-'])]:size-3",
        className,
      )}
      {...props}
    >
      <span className="min-w-0 truncate">{children}</span>
      <ChevronDown aria-hidden />
    </Button>
  );
}

/**
 * In a window under 640px the actions row's circles are filled, as in the phone app: + (✕ while
 * someone speaks), @ and the mic in the quiet fill Send has while there is nothing to send.
 */
const PHONE_CIRCLE =
  "max-sm:bg-state-selected max-sm:text-foreground max-sm:[&_svg:not([class*='text-']):not([data-icon-tone])]:text-foreground";

/** Props accepted by `ComposerIconButton`. */
export interface ComposerIconButtonProps extends Omit<
  React.ComponentProps<typeof Button>,
  "size" | "variant"
> {
  /** The button's name: icon-only controls always carry one. */
  "aria-label": string;
  /** Shows on hover and focus. Leave it off when a menu renders the button. @default undefined */
  tooltip?: React.ReactNode;
}

/**
 * `ComposerIconButton` — a round 32px ghost button for the actions row, the size Send is, so
 * the row's controls share one hit area. Turned off with the card.
 *
 * @example
 * <ComposerIconButton aria-label="Dictate" tooltip="Dictate"><Mic /></ComposerIconButton>
 */
export function ComposerIconButton({
  tooltip,
  disabled,
  className,
  ...props
}: ComposerIconButtonProps) {
  const composer = useComposer("ComposerIconButton");
  const button = (
    <Button
      variant="ghost"
      size="icon"
      data-slot="composer-icon-button"
      disabled={disabled || composer.disabled}
      className={cn(
        "shrink-0 text-muted-foreground hover:text-foreground",
        PHONE_CIRCLE,
        className,
      )}
      {...props}
    />
  );
  if (!tooltip) return button;
  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  );
}

/** Props accepted by `ComposerAddButton`. */
export interface ComposerAddButtonProps extends Omit<
  ComposerIconButtonProps,
  "aria-label" | "children" | "tooltip"
> {
  /**
   * The + menu's items (`DropdownMenuItem`, `DropdownMenuSeparator`): Upload files, From Library. Without
   * it, + is a button: give it `onClick` to open the host's file picker. @default undefined
   */
  menu?: React.ReactNode;
  /** The button's name. @default labels.add ?? "Add" */
  "aria-label"?: string;
}

/**
 * `ComposerAddButton` — + in the actions row: opens `menu` above it, or calls `onClick`.
 *
 * @example
 * <ComposerAddButton menu={<DropdownMenuItem onClick={upload}>Upload files</DropdownMenuItem>} />
 */
export function ComposerAddButton({
  menu,
  "aria-label": ariaLabel,
  ...props
}: ComposerAddButtonProps) {
  const { labels } = useComposer("ComposerAddButton");
  const label = ariaLabel ?? labels?.add ?? "Add";
  if (menu) {
    return (
      <DropdownMenu density="compact">
        <DropdownMenuTrigger
          render={
            <ComposerIconButton
              aria-label={label}
              data-slot="composer-add"
              // The resting capsule keeps + (the design's rest: +, the hint, the mic, Send).
              data-rest-keep=""
              {...props}
            >
              <Plus aria-hidden />
            </ComposerIconButton>
          }
        />
        <DropdownMenuContent side="top" align="start">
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
      data-rest-keep=""
      {...props}
    >
      <Plus aria-hidden />
    </ComposerIconButton>
  );
}

/** Props accepted by `ComposerMentionButton`. */
export interface ComposerMentionButtonProps extends Omit<
  ComposerIconButtonProps,
  "aria-label" | "children" | "tooltip"
> {
  /** The button's name. @default labels.mention ?? "Mention" */
  "aria-label"?: string;
}

/**
 * `ComposerMentionButton` — @ in the actions row: opens the input's `@` list at the caret, as
 * typing `@` would (pressed again, it closes it), then calls `onClick`. Needs `mentions` on `ComposerInput`.
 *
 * @example
 * <ComposerMentionButton />
 */
export function ComposerMentionButton({
  "aria-label": ariaLabel,
  onClick,
  ...props
}: ComposerMentionButtonProps) {
  const { labels, box } = useComposer("ComposerMentionButton");
  const label = ariaLabel ?? labels?.mention ?? "Mention";
  return (
    <ComposerIconButton
      aria-label={label}
      tooltip={label}
      data-slot="composer-mention"
      // The caret stays in the text, so a list that is open is still open when the press lands.
      onMouseDown={(event) => event.preventDefault()}
      onClick={(event) => {
        box.current?.openMentionMenu();
        onClick?.(event);
      }}
      {...props}
    >
      <AtSign aria-hidden />
    </ComposerIconButton>
  );
}

/* ------------------------------------------------------------------------------------------------
 * Dictation — the mic, and the line of sound while it listens
 * ----------------------------------------------------------------------------------------------*/

/** The sound level: 0..1, anything else clamped. */
function micLevel(level: number | undefined): number {
  return Number.isFinite(level) ? Math.min(1, Math.max(0, level ?? 0)) : 0;
}

/** How many marks the line keeps: enough for the widest card; a narrow one shows the latest. */
const SOUND_MARKS = 160;
/** How often the line takes the loudest level since the last mark, so a syllable is never missed. */
const SOUND_MARK_MS = 90;
/** A mark's height in silence and at full voice, as a share of the line's height. */
const SOUND_DOT = 0.15;

/**
 * The voice as a line of dots that rise into bars, the latest at its end, older ones moving along.
 * The room it has never depends on the voice, so nothing beside it shifts. Drawn straight to the
 * marks, not through React, eleven times a second; still under reduced motion.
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
        mark.style.opacity = String(0.5 + value / 2);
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
      className="ms-auto me-1.5 flex h-5 min-w-0 flex-1 animate-in items-center justify-end gap-0.5 overflow-hidden mask-l-from-[calc(100%-2rem)] rtl:mask-l-from-100% rtl:mask-r-from-[calc(100%-2rem)] duration-quick ease-enter fade-in-0 not-group-data-rest/composer:max-w-40 group-data-rest/composer:ms-1.5"
    >
      {Array.from({ length: SOUND_MARKS }, (_, at) => (
        <span
          key={at}
          className="w-0.75 shrink-0 rounded-full bg-foreground opacity-50"
          style={{ height: `${SOUND_DOT * 100}%` }}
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
   * @default { speak: "Speak", stop: "Stop", cancel: "Discard what you said", listening: "Listening" }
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
  const cancelLabel = labels?.cancel ?? "Discard what you said";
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
      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label={label}
              aria-pressed={live}
              aria-busy={busy || undefined}
              data-slot="composer-mic"
              data-state={state}
              // The resting capsule keeps the mic, so speaking starts from it and a listening mic
              // can always be stopped.
              data-rest-keep=""
              disabled={!live && (disabled || composer.disabled)}
              onClick={onToggle}
              className={cn(
                "shrink-0",
                live
                  ? "bg-state-selected text-foreground"
                  : "text-muted-foreground hover:text-foreground",
                PHONE_CIRCLE,
                className,
              )}
            />
          }
        >
          {busy ? (
            <TextSpinner label="" className="text-muted-foreground" />
          ) : live ? (
            <Square
              aria-hidden
              className="size-3 fill-current text-foreground"
            />
          ) : (
            <Mic aria-hidden />
          )}
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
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
            size="icon"
            variant={primary ? "default" : "secondary"}
            aria-label={label}
            aria-busy={face === "sending" || undefined}
            data-slot={slot}
            data-face={face}
            data-rest-keep=""
            disabled={disabled}
            onClick={onClick}
            className={cn(
              "relative shrink-0 overflow-hidden",
              // An empty box's Send is a quiet fill with no outline, not a faded primary: nothing on
              // the card may weigh more than the card's own edge. The fill is the phone app's
              // quiet circle and the ↑ stays `muted-foreground` at full strength, so Button's own
              // disabled fade is turned off here.
              !primary &&
                "bg-state-selected text-muted-foreground data-disabled:not-data-loading:opacity-100",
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
              primary ? "text-primary-foreground" : "text-muted-foreground",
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

/**
 * `ComposerSubmit` — the one round action at the end of the row, the size of the icon buttons:
 * ↑ Send (a quiet fill while there is nothing to send), the bolt spinner while the message goes,
 * ■ Stop while the agent works (with the root's `onStop`), held while it winds down. Its name
 * follows its face. A double click on Send never lands on the Stop that replaces it. With `queues`
 * and text in the box while it works, a Send stands beside Stop, for a phone with no Enter.
 *
 * @example
 * <ComposerActionsEnd><ComposerSubmit /></ComposerActionsEnd>
 */
export function ComposerSubmit() {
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
  } = composer;
  const stopLabel =
    state === "stopping"
      ? (labels?.stopping ?? "Stopping")
      : (labels?.stop ?? "Stop");
  // After ✕ a Send may wait for the mic to let go: it is on its way too.
  const going = sending || voice.settling;
  const sendLabel = going
    ? (labels?.sending ?? "Sending")
    : (labels?.send ?? "Send");
  const send = () => void composer.submit(composer.body);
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
  return (
    <>
      {steerSend ? (
        <ActionButton
          slot="composer-send"
          face={pending || voice.settling ? "sending" : "send"}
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

/* ------------------------------------------------------------------------------------------------
 * Steers (drawn by the root, above the card)
 * ----------------------------------------------------------------------------------------------*/

function SteerRow({
  steer,
  onCancel,
  disabled,
  labels,
}: {
  steer: ComposerSteer;
  disabled: boolean;
  onCancel?: (id: string) => void;
  labels?: ComposerLabels;
}) {
  const queued = steer.state === "queued";
  // A steer is the person's Markdown: its mentions read as shown (a restricted one as
  // "Restricted <noun>"), never their stored labels or ids (Text Edit › Restricted mentions).
  const shown = useShownText()(steer.text);
  return (
    <li
      data-slot="composer-steer"
      data-state={steer.state}
      className="flex min-h-7 min-w-0 animate-in items-center gap-1.5 ps-3.5 pe-1 text-xs text-muted-foreground duration-layout ease-enter fade-in-0 slide-in-from-bottom-1"
    >
      <CornerDownRight
        aria-hidden
        className="size-3.5 shrink-0 rtl:-scale-x-100"
      />
      <span className="min-w-0 truncate text-foreground">“{shown}”</span>
      <span aria-hidden className="shrink-0">
        ·
      </span>
      <span className="shrink-0">
        {queued
          ? (labels?.steerQueued ?? "read after this step")
          : (labels?.steerRead ?? "read")}
      </span>
      {queued && onCancel ? (
        <Button
          size="icon-xs"
          variant="ghost"
          aria-label={`${labels?.cancelSteer ?? "Take back"}: ${shown}`}
          disabled={disabled}
          onClick={() => onCancel(steer.id)}
          className="ms-auto size-6 text-muted-foreground hover:text-foreground [&_svg:not([class*='size-'])]:size-3.5"
        >
          <X aria-hidden />
        </Button>
      ) : null}
    </li>
  );
}
