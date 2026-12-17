// @vegastack draft-block@0.176.0 sha256-90Q0/WO3xCnNp637Mhb+KNCToANrWk0GELG0KCGyUHQ=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  MessageCircle,
  MessageSquareText,
  MessagesSquare,
  MoreHorizontal,
  UserPlus,
} from "lucide-react";

import type { Agent } from "@/components/ui/person-hover-card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ChipInput } from "@/components/ui/chip-input";
import { ConnectionIcon } from "@/components/ui/connection-icon";
import { CopyButton } from "@/components/ui/copy-button";
import { DateTimePicker } from "@/components/ui/date-picker";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FileChip } from "@/components/ui/file-chip";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  PeoplePickerContent,
  type PeoplePickerSearch,
} from "@/components/ui/people-picker";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  useDateFormat,
  useDateTimeNow,
  useTimeZone,
} from "@/components/ui/relative-time";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TextEdit, type TextEditHandle } from "@/components/ui/text-edit";
import { TextSpinner } from "@/components/ui/text-spinner";
import { Textarea } from "@/components/ui/textarea";
import { ThreadBlock } from "@/components/ui/thread-block";
import {
  markdownAsShown,
  useInlineChipResolver,
  useShownText,
} from "@/components/ui/inline-chip";
import { usePrefersReducedMotion } from "@/components/ui/use-media-query";
import { formatDateRange, formatDateTime } from "@/lib/date-time";

/* ------------------------------------------------------------------------------------------------
 * DraftBlock — something an agent drafted for the person to send: an email, a Slack message or a
 * calendar event, editable in place; or a text, WhatsApp or Teams message the person sends
 * themself from their own app. Send, Save as draft, Don't send, in that order; sending is the
 * permission, so no request card stands beside it (API-57). While it sends, Send becomes the bolt;
 * once acted on, the card folds into one line the server wrote ("Sent to Priya · 14:02", MOT-21).
 * Who may edit is the host's call (`editable`): the component never decides it.
 * ----------------------------------------------------------------------------------------------*/

/** A file going with a draft. */
export interface DraftAttachment {
  /** The file's name, as people saved it: plain text the host prepares for this reader. */
  name: string;
  /** Its size in bytes. @default undefined */
  size?: number | null;
  /** Its MIME type, for the icon. @default undefined */
  mimeType?: string | null;
  /** Opens it in the app's viewer. @default undefined */
  onOpen?: () => void;
  /** Where it opens, when it is a link. @default undefined */
  href?: string;
}

/** An email draft's fields. */
export interface EmailDraft {
  to: string[];
  cc: string[];
  bcc: string[];
  /** The sending account's value (one of `accounts`). */
  from: string | null;
  /** The subject line: plain text, not Markdown (Text Edit › Restricted mentions, rule (f)). */
  subject: string;
  /** The body, as Markdown. */
  body: string;
}

/** A Slack message draft's fields. */
export interface SlackDraft {
  /** The channel or person (one of `destinations`). */
  to: string | null;
  /** The message, as Markdown. */
  text: string;
}

/** A calendar event draft's fields. */
export interface EventDraft {
  /** The event's name: plain text, not Markdown (rule (f)). */
  title: string;
  /** ISO instants; `null` before one is picked. */
  start: string | null;
  end: string | null;
  /** Guests' email addresses. */
  guests: string[];
  location: string;
  /** The event's description: plain text, as calendars keep it (rule (f)). */
  description: string;
}

/** A text, WhatsApp or Teams message the person sends from their own app. */
export interface MessageDraft {
  /** The words, as Markdown (a mention reads as the reader may see it). */
  body: string;
}

/** Where a message draft goes. */
export type MessageChannel = "sms" | "whatsapp" | "teams";

/** Who a message draft is for: plain text the host prepares for this reader. */
export interface MessageRecipient {
  name?: string | null;
  /** Their number or handle; hidden from a reader who can't send it. */
  number?: string | null;
}

/** Where a draft stands: the `state` the server's draft part carries. */
export type DraftState =
  | "editing"
  | "sending"
  | "sent"
  | "saved"
  | "kept"
  | "discarded"
  | "error"
  | "read-only";

/** A choice in a draft's select (a sending account, a channel or person). */
export interface DraftOption {
  value: string;
  label: string;
}

/** A link at the settled line's end ("View in Gmail"). Only an `http(s)` address is followed. */
export interface DraftLink {
  href: string;
  label: string;
}

interface DraftBlockCommon extends Omit<
  React.HTMLAttributes<HTMLElement>,
  "title" | "onChange" | "onCopy"
> {
  /** Where it stands. @default "editing" */
  state?: DraftState;
  /**
   * Whether this reader may change the words. The host decides: an account's owner edits a send
   * made in their own name, an approver a workspace or bot send (say so with `editNotice`);
   * anyone else sends or declines it as written. @default true
   */
  editable?: boolean;
  /** A muted line under the fields while editable ("Your edits are logged"). @default undefined */
  editNotice?: React.ReactNode;
  /** Files going with it, in a row under the fields. @default undefined */
  attachments?: readonly DraftAttachment[];
  /** Extra ⋯ menu items (`DropdownMenuItem`s), after the built-in actions. @default undefined */
  menuItems?: React.ReactNode;
  /** Called with what Copy wrote (the words as this reader may see them), e.g. to toast. @default undefined */
  onCopied?: (text: string) => void;
  /** The app's key for the header's logo (`ConnectionIcon`). @default by `kind` */
  connectionKey?: string;
  /** The agent that drafted it, named in the header. @default undefined */
  madeBy?: Agent | null;
}

interface DraftSendProps extends DraftBlockCommon {
  /** The settled line the server wrote ("Sent to Priya · 14:02"), for `sent`, `saved`, `kept`, `discarded` and `error`. @default undefined */
  settledLine?: React.ReactNode;
  /** A link after the settled line ("View in Gmail", "Check in Gmail"). @default undefined */
  settledLink?: DraftLink | null;
  /** Sends it. A returned promise holds Send until it settles; either way it fires once per press. */
  onSend: () => void | Promise<unknown>;
  /** Saves it as a draft (in Gmail, or kept here). */
  onSaveDraft: () => void | Promise<unknown>;
  /** Doesn't send it. */
  onDiscard: () => void | Promise<unknown>;
  /** Opens a draft kept here (or one that failed) for editing again. @default undefined */
  onReopen?: () => void;
  /** No connection: the buttons are off and "Needs a connection" shows beside them. @default false */
  offline?: boolean;
  /** Which button's action is on its way. @default undefined */
  pending?: "send" | "draft" | "discard";
  /**
   * Why it didn't go through. While `editing` or `sending`: a line under the fields, which stay. In
   * `error`: a neutral Alert under the settled line. @default undefined
   */
  error?: React.ReactNode;
  /** Save as draft's words (the request's own, e.g. "Keep as a draft here"). @default "Save as draft" */
  saveLabel?: string;
}

/** Props accepted by `DraftBlock`: one shape per `kind`. */
export type DraftBlockProps =
  | (DraftSendProps & {
      kind: "email";
      value: EmailDraft;
      onChange: (value: EmailDraft) => void;
      /** The accounts it can send from. @default undefined */
      accounts?: readonly DraftOption[];
      /** Finds people to add by name; their address joins To, Cc or Bcc. Free addresses always type in. @default undefined */
      people?: PeoplePickerSearch;
    })
  | (DraftSendProps & {
      kind: "slack";
      value: SlackDraft;
      onChange: (value: SlackDraft) => void;
      /** The channels and people it can go to. @default undefined */
      destinations?: readonly DraftOption[];
    })
  | (DraftSendProps & {
      kind: "event";
      value: EventDraft;
      onChange: (value: EventDraft) => void;
      /** Finds people to invite by name; their address joins Guests. Free addresses always type in. @default undefined */
      people?: PeoplePickerSearch;
    })
  | (DraftBlockCommon & {
      kind: "message";
      /** SMS, WhatsApp or Teams: the header, the count and the Open action. */
      channel: MessageChannel;
      value: MessageDraft;
      onChange: (value: MessageDraft) => void;
      /** Who it's for. @default undefined */
      to?: MessageRecipient | null;
      /** Opens the person's own app with the words filled in (`sms:`, `https://wa.me/…`, a Teams link). @default undefined */
      openHref?: string | null;
      /** A one-line note under it. @default "You send it from your own app." */
      footnote?: React.ReactNode;
    });

const KIND_LABEL = {
  email: "Email draft",
  slack: "Slack message",
  event: "Calendar event",
} as const;
const KIND_APP = {
  email: "gmail",
  slack: "slack",
  event: "google_calendar",
} as const;
const CHANNEL = {
  sms: {
    label: "Text message",
    open: "Open in Messages",
    Icon: MessageSquareText,
  },
  whatsapp: {
    label: "WhatsApp message",
    open: "Open in WhatsApp",
    Icon: MessageCircle,
  },
  teams: {
    label: "Teams message",
    open: "Open in Teams",
    Icon: MessagesSquare,
  },
} as const;
const SETTLED_DEFAULT: Partial<Record<DraftState, string>> = {
  sent: "Sent",
  saved: "Saved as a draft",
  kept: "Kept as a draft here",
  discarded: "Not sent",
  error: "Not sent",
};
const SETTLED = new Set<DraftState>(["sent", "saved", "kept", "discarded"]);
/** Lines a body shows in a narrow block before "Show all". */
const CLAMP_LINES = 6;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const validEmail = (chip: string) =>
  EMAIL.test(chip) ? null : "Enter an address like name@example.com";

/** An outside address a link may follow: `http(s)` only, never `javascript:` or `data:`. */
function webHref(href: string | null | undefined): string | null {
  if (!href) return null;
  const url = URL.parse(href);
  return url && (url.protocol === "https:" || url.protocol === "http:")
    ? href
    : null;
}

/** An app the Open action may hand the words to: the web, or the phone's own `sms:`. */
function openHrefOf(href: string | null | undefined): string | null {
  if (!href) return null;
  const url = URL.parse(href);
  return url && ["https:", "http:", "sms:", "msteams:"].includes(url.protocol)
    ? href
    : null;
}

/** Non-GSM-7 characters take an SMS to Unicode parts. */
const NOT_GSM =
  /[^@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&'()*+,\-./0-9:;<=>?¡A-ZÄÖÑÜ§¿a-zäöñüà^{}\\[~\]|€]/u;

/** "142 characters · 1 SMS": an SMS's parts are 160 (70 in Unicode), then 153 (67) each. */
export function messageCount(channel: MessageChannel, text: string): string {
  const n = [...text].length;
  const chars = `${n.toLocaleString("en")} character${n === 1 ? "" : "s"}`;
  if (channel !== "sms") return chars;
  const [one, each] = NOT_GSM.test(text) ? [70, 67] : [160, 153];
  return `${chars} · ${n <= one ? 1 : Math.ceil(n / each)} SMS`;
}

/** One labelled field: the label beside the control on a wide block, above it on a narrow one. */
function Row({
  id,
  label,
  children,
}: {
  /** The control's id; without one the control names itself (`aria-label`). */
  id?: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-slot="draft-block-field"
      className="grid min-w-0 gap-1.5 @md/draft-block:grid-cols-[5rem_minmax(0,1fr)] @md/draft-block:items-center @md/draft-block:gap-3"
    >
      {id ? (
        <Label htmlFor={id} className="text-muted-foreground">
          {label}
        </Label>
      ) : (
        <span aria-hidden="true" className="text-sm text-muted-foreground">
          {label}
        </span>
      )}
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/**
 * An address list: typed addresses as chips, and — when the host can search people — an Add people
 * button whose picker adds the chosen person's address.
 */
function AddressField({
  label,
  value,
  onValueChange,
  people,
  placeholder,
}: {
  label: string;
  value: string[];
  onValueChange: (value: string[]) => void;
  people?: PeoplePickerSearch;
  placeholder?: string;
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="flex min-w-0 items-start gap-1">
      <ChipInput
        aria-label={label}
        value={value}
        onValueChange={onValueChange}
        validate={validEmail}
        placeholder={placeholder}
        className="min-w-0 flex-1"
      />
      {people ? (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Add people to ${label}`}
                data-slot="draft-block-add-people"
              />
            }
          >
            <UserPlus aria-hidden="true" strokeWidth={1.5} />
          </PopoverTrigger>
          <PopoverContent align="end" className="w-72 p-0">
            <PeoplePickerContent
              search={people}
              onSelect={(person) => {
                const address = person.email?.trim();
                if (address && !value.includes(address))
                  onValueChange([...value, address]);
                setOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>
      ) : null}
    </div>
  );
}

/** A field read back as text, for a reader who can't change it. */
function ReadRow({ label, value }: { label: string; value: React.ReactNode }) {
  if (value == null || value === "") return null;
  return (
    <div className="grid min-w-0 gap-0.5 @md/draft-block:grid-cols-[5rem_minmax(0,1fr)] @md/draft-block:gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 whitespace-pre-wrap wrap-break-word text-foreground">
        {value}
      </dd>
    </div>
  );
}

/**
 * A body that clamps to six lines in a narrow block (under 28rem) with "Show all"; a wide block
 * shows it whole. Focus inside (a link, the editor) opens it, so nothing below the fold takes focus
 * hidden.
 */
function Clamp({
  children,
  className,
  fadeClassName = "from-chat-card",
}: {
  children: React.ReactNode;
  className?: string;
  /** The fade's colour: the surface the body sits on. */
  fadeClassName?: string;
}) {
  const boxRef = React.useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const id = React.useId();
  React.useLayoutEffect(() => {
    const box = boxRef.current;
    const inner = box?.firstElementChild as HTMLElement | null;
    if (!box || !inner) return;
    const measure = () => {
      const lineHeight = parseFloat(getComputedStyle(box).lineHeight) || 20;
      // Only a clamped (narrow) box can overflow: wide, `max-height` is none.
      const clamps = getComputedStyle(box).maxHeight !== "none";
      setOverflows(clamps && inner.scrollHeight > lineHeight * CLAMP_LINES + 1);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(inner);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);
  const clipped = overflows && !open;
  return (
    <div data-slot="draft-block-clamp" className={cn("min-w-0", className)}>
      <div className="relative min-w-0">
        <div
          ref={boxRef}
          id={id}
          data-clipped={clipped ? "" : undefined}
          onFocus={clipped ? () => setOpen(true) : undefined}
          className={cn(
            "min-w-0 overflow-hidden leading-5",
            !open && "@max-md/draft-block:max-h-[calc(6*1lh)]",
          )}
        >
          <div className="min-w-0">{children}</div>
        </div>
        {clipped ? (
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-linear-to-t to-transparent",
              fadeClassName,
            )}
          />
        ) : null}
      </div>
      {overflows ? (
        <Button
          variant="link"
          size="xs"
          aria-expanded={open}
          aria-controls={id}
          data-slot="draft-block-show-all"
          onClick={() => setOpen((value) => !value)}
          className="mt-1 h-7 px-0 text-muted-foreground hover:text-foreground"
        >
          {open ? "Show less" : "Show all"}
        </Button>
      ) : null}
    </div>
  );
}

/** The files going with a draft, as chips; their names as this reader may see them. */
function Attachments({
  files,
}: {
  files: readonly DraftAttachment[] | undefined;
}) {
  const shownText = useShownText();
  if (!files?.length) return null;
  return (
    <div
      data-slot="draft-block-attachments"
      role="group"
      aria-label="Attachments"
      className="flex min-w-0 flex-wrap gap-1.5"
    >
      {files.map((file, index) => (
        <FileChip
          key={`${file.name}-${index}`}
          name={shownText(file.name)}
          size={file.size}
          mimeType={file.mimeType}
          onOpen={file.onOpen}
          href={file.href}
        />
      ))}
    </div>
  );
}

/**
 * The header's end: Copy (the words as this reader may see them, their Markdown kept) and ⋯ with
 * the host's items. Neither shows when it has nothing.
 */
function Aside({
  copy,
  onCopied,
  menuItems,
}: {
  copy: string | null;
  onCopied?: (text: string) => void;
  menuItems?: React.ReactNode;
}) {
  if (!copy?.trim() && menuItems == null) return null;
  return (
    <>
      {copy?.trim() ? (
        <CopyButton
          value={copy}
          onCopied={onCopied}
          data-action="copy"
          className="text-muted-foreground"
        />
      ) : null}
      {menuItems != null ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="More draft actions"
                data-action="more"
                className="text-muted-foreground"
              />
            }
          >
            <MoreHorizontal aria-hidden="true" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">{menuItems}</DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </>
  );
}

/** The settled line's words and, when one is given, its trailing link. */
function settledWords(
  line: React.ReactNode,
  link: DraftLink | null | undefined,
): React.ReactNode {
  const href = webHref(link?.href);
  if (!href || !link) return line;
  return (
    <>
      {line}
      {" · "}
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        data-slot="draft-block-settled-link"
        className="whitespace-nowrap text-foreground underline decoration-muted-foreground/50 underline-offset-4 hover:decoration-current"
      >
        {link.label}
      </a>
    </>
  );
}

/**
 * A draft from an agent — an email (To, Cc, Bcc, From, Subject, Body), a Slack message (where to,
 * the message) or a calendar event (title, start and end, guests, location, description) — edited in
 * place, with Send, Save as draft and Don't send; or a text, WhatsApp or Teams message (`kind
 * "message"`) shown as a bubble with its character count, Edit and Open in the person's own app.
 * Copy and the host's ⋯ items sit at the header's end; Edit focuses the body; files go in a row
 * under the fields; a long body clamps to six lines in a narrow block. While it sends, Send becomes
 * the bolt and the block is `aria-busy`; then it folds into the server's line, with a trailing link
 * ("View in Gmail"). A failed send keeps its line and adds a neutral Alert. Offline the buttons are
 * off with "Needs a connection". A reader who can't change it (`editable={false}`, or `read-only`)
 * sees the fields as text.
 *
 * @example
 * <DraftBlock kind="email" value={draft} onChange={setDraft} accounts={accounts}
 *   onSend={send} onSaveDraft={save} onDiscard={discard} madeBy={scout}
 *   settledLink={{ href: sentUrl, label: "View in Gmail" }} />
 *
 * @example
 * <DraftBlock kind="message" channel="whatsapp" value={{ body }} onChange={setMessage}
 *   to={{ name: "Priya", number: "+91 98200 00000" }} openHref={waLink} />
 */
function DraftBlock(props: DraftBlockProps) {
  const reduced = usePrefersReducedMotion();
  const state = props.state ?? "editing";
  // MOT-21: an open block that settles folds into its line. The card stays drawn, collapsing on
  // `state-exit`, until its animation ends; reduced motion skips straight to the line.
  const [shownState, setShownState] = React.useState(state);
  const [folding, setFolding] = React.useState<DraftState | null>(null);
  if (shownState !== state) {
    setShownState(state);
    setFolding(
      !reduced &&
        SETTLED.has(state) &&
        (shownState === "editing" || shownState === "sending")
        ? shownState
        : null,
    );
  }
  React.useEffect(() => {
    if (!folding) return;
    // Belt and braces: a fold whose animation never reports its end still clears.
    const timer = setTimeout(() => setFolding(null), 600);
    return () => clearTimeout(timer);
  }, [folding]);

  if (props.kind === "message") return <MessageBlock {...props} />;
  if (folding)
    return (
      <div
        data-slot="draft-block-fold"
        inert
        className="motion-list-remove"
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) setFolding(null);
        }}
      >
        <div className="min-h-0 overflow-hidden">
          <SendBlock {...props} state={folding} />
        </div>
      </div>
    );
  return <SendBlock {...props} />;
}

/** The email, Slack and event block. */
function SendBlock(props: Exclude<DraftBlockProps, { kind: "message" }>) {
  const {
    kind,
    state = "editing",
    editable = true,
    editNotice,
    attachments,
    menuItems,
    onCopied,
    settledLine,
    settledLink,
    onSend,
    onSaveDraft,
    onDiscard,
    onReopen,
    offline = false,
    pending,
    error,
    saveLabel = "Save as draft",
    connectionKey,
    madeBy,
    className,
    ...rest
  } = props;
  // The kind-specific props are read from `props`; the rest go on the block.
  const {
    value: _value,
    onChange: _onChange,
    accounts: _accounts,
    destinations: _destinations,
    people: _people,
    ...blockProps
  } = rest as typeof rest & {
    value?: unknown;
    onChange?: unknown;
    accounts?: unknown;
    destinations?: unknown;
    people?: unknown;
  };
  const timeZone = useTimeZone();
  const dateFormat = useDateFormat();
  const now = useDateTimeNow();
  const id = React.useId();
  const bodyRef = React.useRef<TextEditHandle>(null);
  // The read body and message are the person's Markdown: shown with their mentions as the reader
  // may see them (a restricted one as its kind), never stored labels or ids; Copy keeps the
  // Markdown through `markdownAsShown` (Text Edit › Restricted mentions).
  const shownText = useShownText();
  const resolver = useInlineChipResolver();

  // Sending once: a press holds its button until the host answers — a new `state`, `pending` or
  // `error`, or the returned promise settling — so a double press never sends twice. A press that
  // returned a promise holds until that promise settles, whatever else the host re-renders, and
  // only its own settling releases it. `error` counts by its text or presence, never by element
  // identity, so a host re-creating the same error node doesn't release a press.
  const errorKey =
    typeof error === "string" || typeof error === "number"
      ? String(error)
      : Boolean(error);
  const [pressed, setPressed] = React.useState<
    "send" | "draft" | "discard" | null
  >(null);
  const inFlight = React.useRef<symbol | null>(null);
  const [answer, setAnswer] = React.useState({ state, pending, errorKey });
  if (
    answer.state !== state ||
    answer.pending !== pending ||
    answer.errorKey !== errorKey
  ) {
    setAnswer({ state, pending, errorKey });
    if (inFlight.current === null) setPressed(null);
  }
  // The answer a press was made under: a second press under the same answer is the same press.
  const pressedUnder = React.useRef<typeof answer | null>(null);
  const press =
    (
      which: "send" | "draft" | "discard",
      action: () => void | Promise<unknown>,
    ) =>
    () => {
      if (inFlight.current !== null || pressedUnder.current === answer) return;
      pressedUnder.current = answer;
      setPressed(which);
      const result = action();
      if (
        result &&
        typeof (result as Promise<unknown>).finally === "function"
      ) {
        const token = Symbol(which);
        inFlight.current = token;
        void (result as Promise<unknown>)
          .catch(() => undefined)
          .finally(() => {
            if (inFlight.current !== token) return;
            inFlight.current = null;
            pressedUnder.current = null;
            setPressed(null);
          });
      }
    };

  const icon = (
    <ConnectionIcon connectionKey={connectionKey ?? KIND_APP[kind]} />
  );
  const readOnly = state === "read-only";
  const mayEdit = editable && !readOnly;
  const sending =
    state === "sending" || pending === "send" || pressed === "send";
  const busy = sending || pending !== undefined || pressed !== null;
  const off = busy || offline;

  const copy =
    props.kind === "email"
      ? [
          props.value.subject ? `Subject: ${props.value.subject}` : "",
          markdownAsShown(props.value.body, resolver),
        ]
          .filter(Boolean)
          .join("\n\n")
      : props.kind === "slack"
        ? markdownAsShown(props.value.text, resolver)
        : null;

  const offlineNote = offline ? (
    <span
      data-slot="draft-block-offline"
      className="text-xs text-muted-foreground"
    >
      Needs a connection
    </span>
  ) : null;

  if (SETTLED.has(state) || state === "error") {
    const failed = state === "error";
    const line = (
      <ThreadBlock
        data-kind={kind}
        data-draft-state={state}
        state="settled"
        settledStatus={state === "discarded" || failed ? "declined" : "done"}
        settledLine={settledWords(
          settledLine ?? SETTLED_DEFAULT[state],
          settledLink,
        )}
        aria-busy={(state === "kept" && sending) || undefined}
        settledActions={
          state === "kept" || (failed && onReopen) ? (
            <>
              {onReopen ? (
                <Button
                  data-action="reopen"
                  variant="ghost"
                  size="xs"
                  disabled={busy}
                  onClick={onReopen}
                >
                  Edit
                </Button>
              ) : null}
              {state === "kept" ? (
                <SendButton
                  size="xs"
                  variant="ghost"
                  disabled={off}
                  sending={sending}
                  onClick={press("send", onSend)}
                />
              ) : null}
              {state === "kept" ? offlineNote : null}
              {state === "kept" && error ? (
                <span
                  role="alert"
                  data-slot="draft-block-error"
                  className="text-xs text-destructive-text"
                >
                  {error}
                </span>
              ) : null}
            </>
          ) : undefined
        }
        className={failed ? undefined : className}
        {...(failed ? {} : blockProps)}
      />
    );
    if (!failed) return line;
    // A failed send keeps its line, and says what happened in a neutral Alert: it may have gone,
    // so it never reads as an error to fix by sending again.
    return (
      <div
        data-slot="draft-block"
        data-kind={kind}
        data-draft-state={state}
        className={cn("flex min-w-0 flex-col gap-1.5", className)}
        {...(blockProps as React.HTMLAttributes<HTMLDivElement>)}
      >
        {line}
        {error ? (
          <Alert data-slot="draft-block-alert">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}
      </div>
    );
  }

  const fields = !mayEdit ? (
    <dl data-slot="draft-block-fields" className="flex flex-col gap-2">
      {props.kind === "email" ? (
        <>
          <ReadRow label="To" value={props.value.to.join(", ")} />
          <ReadRow label="Cc" value={props.value.cc.join(", ")} />
          <ReadRow label="Bcc" value={props.value.bcc.join(", ")} />
          <ReadRow
            label="From"
            value={
              props.accounts?.find((a) => a.value === props.value.from)
                ?.label ?? props.value.from
            }
          />
          <ReadRow label="Subject" value={props.value.subject} />
          <ReadRow
            label="Body"
            value={
              props.value.body ? (
                <Clamp>{shownText(props.value.body)}</Clamp>
              ) : null
            }
          />
        </>
      ) : props.kind === "slack" ? (
        <>
          <ReadRow
            label="To"
            value={
              props.destinations?.find((d) => d.value === props.value.to)
                ?.label ?? props.value.to
            }
          />
          <ReadRow
            label="Message"
            value={
              props.value.text ? (
                <Clamp>{shownText(props.value.text)}</Clamp>
              ) : null
            }
          />
        </>
      ) : (
        <>
          <ReadRow label="Title" value={props.value.title} />
          <ReadRow
            label="When"
            value={
              props.value.start && props.value.end
                ? formatDateRange(props.value.start, props.value.end, {
                    timeZone,
                    dateFormat,
                    now,
                    withTime: true,
                  })
                : props.value.start
                  ? formatDateTime(props.value.start, {
                      timeZone,
                      dateFormat,
                      now,
                    })
                  : null
            }
          />
          <ReadRow label="Guests" value={props.value.guests.join(", ")} />
          <ReadRow label="Location" value={props.value.location} />
          <ReadRow label="Description" value={props.value.description} />
        </>
      )}
      {attachments?.length ? (
        <ReadRow label="Files" value={<Attachments files={attachments} />} />
      ) : null}
    </dl>
  ) : (
    <div
      data-slot="draft-block-fields"
      className="flex flex-col gap-2"
      // Fields stay editable while it sends; the buttons hold.
    >
      {props.kind === "email" ? (
        <EmailFields id={id} bodyRef={bodyRef} {...props} />
      ) : props.kind === "slack" ? (
        <SlackFields id={id} bodyRef={bodyRef} {...props} />
      ) : (
        <EventFields id={id} {...props} />
      )}
      <Attachments files={attachments} />
      {editNotice != null ? (
        <p
          data-slot="draft-block-edit-notice"
          className="text-xs text-muted-foreground"
        >
          {editNotice}
        </p>
      ) : null}
      {error ? (
        <p
          role="alert"
          data-slot="draft-block-error"
          className="text-xs text-destructive-text"
        >
          {error}
        </p>
      ) : null}
    </div>
  );

  return (
    <ThreadBlock
      data-kind={kind}
      data-draft-state={state}
      aria-busy={sending || undefined}
      icon={icon}
      title={
        props.kind === "email"
          ? props.value.subject || "No subject"
          : props.kind === "event"
            ? props.value.title || "New event"
            : "Message"
      }
      kindLabel={KIND_LABEL[kind]}
      madeBy={madeBy}
      aside={<Aside copy={copy} onCopied={onCopied} menuItems={menuItems} />}
      className={cn("@container/draft-block", className)}
      actions={
        readOnly ? undefined : (
          <>
            <SendButton
              disabled={off}
              sending={sending}
              onClick={press("send", onSend)}
            />
            <Button
              data-action="draft"
              variant="outline"
              disabled={off}
              loading={pending === "draft" || pressed === "draft"}
              onClick={press("draft", onSaveDraft)}
            >
              {saveLabel}
            </Button>
            <Button
              data-action="discard"
              variant="ghost"
              disabled={off}
              loading={pending === "discard" || pressed === "discard"}
              onClick={press("discard", onDiscard)}
            >
              {"Don't send"}
            </Button>
            {mayEdit && kind !== "event" ? (
              <Button
                data-action="edit"
                variant="ghost"
                onClick={() => bodyRef.current?.focus("end")}
              >
                Edit
              </Button>
            ) : null}
            {offlineNote}
          </>
        )
      }
      {...blockProps}
    >
      {fields}
    </ThreadBlock>
  );
}

/**
 * Send, which becomes the bolt while it sends (MOT-21): the label keeps its box at `opacity: 0`,
 * so the row never moves, and the bolt (`TextSpinner`, Strike) stands in its place. Under reduced
 * motion the bolt is still (ICO-8).
 */
function SendButton({
  sending,
  disabled,
  onClick,
  size,
  variant,
}: {
  sending: boolean;
  disabled: boolean;
  onClick: () => void;
  size?: "xs";
  variant?: "ghost";
}) {
  return (
    <Button
      data-action="send"
      size={size}
      variant={variant}
      disabled={disabled}
      aria-busy={sending || undefined}
      // Held, not faded: Send stays at full ink while its bolt runs.
      data-loading={sending ? "" : undefined}
      onClick={onClick}
    >
      {sending ? (
        <>
          <span
            aria-hidden="true"
            data-slot="draft-block-send-bolt"
            className="absolute inset-0 flex items-center justify-center motion-check"
          >
            <TextSpinner label="" className="text-current" />
          </span>
          <span className="opacity-0">Send</span>
          <span className="sr-only">Sending</span>
        </>
      ) : (
        "Send"
      )}
    </Button>
  );
}

/**
 * A text, WhatsApp or Teams message the person sends themself: who it's for, the words as a bubble
 * with their count, Edit (here only), Copy, and Open in their own app with the words filled in.
 * Nothing here sends it. A reader who can't change it reads it with Copy only, without the number.
 */
function MessageBlock(props: Extract<DraftBlockProps, { kind: "message" }>) {
  const {
    kind: _kind,
    channel,
    value,
    onChange,
    to,
    openHref,
    footnote = "You send it from your own app.",
    state = "editing",
    editable = true,
    editNotice,
    attachments,
    menuItems,
    onCopied,
    connectionKey,
    madeBy,
    className,
    ...blockProps
  } = props;
  const shownText = useShownText();
  const resolver = useInlineChipResolver();
  const [editing, setEditing] = React.useState(false);
  const editorRef = React.useRef<TextEditHandle>(null);
  const readOnly = state === "read-only" || !editable;
  React.useEffect(() => {
    if (editing) editorRef.current?.focus("end");
  }, [editing]);
  const meta = CHANNEL[channel];
  const shown = shownText(value.body);
  const href = readOnly ? null : openHrefOf(openHref);
  const who = [to?.name, readOnly ? null : to?.number]
    .filter(Boolean)
    .join(" · ");
  return (
    <ThreadBlock
      data-kind="message"
      data-channel={channel}
      data-draft-state={readOnly ? "read-only" : "editing"}
      icon={
        connectionKey ? (
          <ConnectionIcon connectionKey={connectionKey} />
        ) : (
          <meta.Icon aria-hidden="true" strokeWidth={1.5} />
        )
      }
      title={who ? `For ${who}` : "Message"}
      kindLabel={meta.label}
      meta={
        <span data-slot="draft-block-count">
          {messageCount(channel, shown)}
        </span>
      }
      madeBy={madeBy}
      aside={
        <Aside
          copy={markdownAsShown(value.body, resolver)}
          onCopied={onCopied}
          menuItems={menuItems}
        />
      }
      className={cn("@container/draft-block", className)}
      actions={
        readOnly ? undefined : (
          <>
            {href ? (
              <Button
                data-action="open"
                render={<a href={href} target="_blank" rel="noreferrer" />}
                nativeButton={false}
              >
                {meta.open}
              </Button>
            ) : null}
            <Button
              data-action="edit"
              variant={href ? "outline" : "default"}
              aria-pressed={editing}
              onClick={() => setEditing((on) => !on)}
            >
              {editing ? "Done" : "Edit"}
            </Button>
          </>
        )
      }
      footnote={footnote}
      {...blockProps}
    >
      <div
        data-slot="draft-block-fields"
        className="flex min-w-0 flex-col gap-2"
      >
        {editing && !readOnly ? (
          <TextEdit
            handleRef={editorRef}
            format="markdown"
            variant="boxed"
            aria-label="Message"
            value={value.body}
            onValueChange={(body) => onChange({ body })}
            minHeight={72}
            maxHeight={320}
          />
        ) : (
          <div
            data-slot="draft-block-bubble"
            className="w-fit max-w-[85%] min-w-0 rounded-bubble bg-muted px-3 py-2 text-sm text-foreground max-sm:max-w-full"
          >
            <Clamp fadeClassName="from-muted">
              <p className="whitespace-pre-wrap wrap-break-word">{shown}</p>
            </Clamp>
          </div>
        )}
        <Attachments files={attachments} />
        {editNotice != null && !readOnly ? (
          <p
            data-slot="draft-block-edit-notice"
            className="text-xs text-muted-foreground"
          >
            {editNotice}
          </p>
        ) : null}
      </div>
    </ThreadBlock>
  );
}

function EmailFields({
  id,
  value,
  onChange,
  accounts,
  people,
  bodyRef,
}: Extract<DraftBlockProps, { kind: "email" }> & {
  id: string;
  bodyRef: React.Ref<TextEditHandle>;
}) {
  const set = (patch: Partial<EmailDraft>) => onChange({ ...value, ...patch });
  return (
    <>
      <Row label="To">
        <AddressField
          label="To"
          value={value.to}
          onValueChange={(to) => set({ to })}
          people={people}
          placeholder="Add people or addresses"
        />
      </Row>
      <Row label="Cc">
        <AddressField
          label="Cc"
          value={value.cc}
          onValueChange={(cc) => set({ cc })}
          people={people}
        />
      </Row>
      <Row label="Bcc">
        <AddressField
          label="Bcc"
          value={value.bcc}
          onValueChange={(bcc) => set({ bcc })}
          people={people}
        />
      </Row>
      {accounts?.length ? (
        <Row id={`${id}-from`} label="From">
          <Select
            items={accounts as DraftOption[]}
            value={value.from}
            onValueChange={(from) => set({ from: from as string | null })}
          >
            <SelectTrigger id={`${id}-from`} className="w-full">
              <SelectValue placeholder="Choose an account" />
            </SelectTrigger>
            <SelectContent>
              {accounts.map((account) => (
                <SelectItem key={account.value} value={account.value}>
                  {account.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Row>
      ) : null}
      <Row id={`${id}-subject`} label="Subject">
        <Input
          id={`${id}-subject`}
          value={value.subject}
          onChange={(event) => set({ subject: event.currentTarget.value })}
        />
      </Row>
      <Clamp>
        <TextEdit
          handleRef={bodyRef}
          format="markdown"
          aria-label="Body"
          value={value.body}
          onValueChange={(body) => set({ body })}
          minHeight={96}
          maxHeight={320}
        />
      </Clamp>
    </>
  );
}

function SlackFields({
  id,
  value,
  onChange,
  destinations,
  bodyRef,
}: Extract<DraftBlockProps, { kind: "slack" }> & {
  id: string;
  bodyRef: React.Ref<TextEditHandle>;
}) {
  const set = (patch: Partial<SlackDraft>) => onChange({ ...value, ...patch });
  return (
    <>
      <Row id={`${id}-to`} label="To">
        <Select
          items={(destinations ?? []) as DraftOption[]}
          value={value.to}
          onValueChange={(to) => set({ to: to as string | null })}
        >
          <SelectTrigger id={`${id}-to`} className="w-full">
            <SelectValue placeholder="Choose a channel or person" />
          </SelectTrigger>
          <SelectContent>
            {(destinations ?? []).map((destination) => (
              <SelectItem key={destination.value} value={destination.value}>
                {destination.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Row>
      <Clamp>
        <TextEdit
          handleRef={bodyRef}
          format="markdown"
          aria-label="Message"
          value={value.text}
          onValueChange={(text) => set({ text })}
          minHeight={72}
          maxHeight={320}
        />
      </Clamp>
    </>
  );
}

function EventFields({
  id,
  value,
  onChange,
  people,
}: Extract<DraftBlockProps, { kind: "event" }> & { id: string }) {
  const set = (patch: Partial<EventDraft>) => onChange({ ...value, ...patch });
  const toDate = (iso: string | null) => (iso ? new Date(iso) : undefined);
  return (
    <>
      <Row id={`${id}-title`} label="Title">
        <Input
          id={`${id}-title`}
          value={value.title}
          onChange={(event) => set({ title: event.currentTarget.value })}
        />
      </Row>
      <Row id={`${id}-start`} label="Starts">
        <DateTimePicker
          id={`${id}-start`}
          value={toDate(value.start)}
          onValueChange={(date) => set({ start: date?.toISOString() ?? null })}
        />
      </Row>
      <Row id={`${id}-end`} label="Ends">
        <DateTimePicker
          id={`${id}-end`}
          value={toDate(value.end)}
          onValueChange={(date) => set({ end: date?.toISOString() ?? null })}
        />
      </Row>
      <Row label="Guests">
        <AddressField
          label="Guests"
          value={value.guests}
          onValueChange={(guests) => set({ guests })}
          people={people}
          placeholder="Add people or addresses"
        />
      </Row>
      <Row id={`${id}-location`} label="Location">
        <Input
          id={`${id}-location`}
          value={value.location}
          onChange={(event) => set({ location: event.currentTarget.value })}
        />
      </Row>
      <Row id={`${id}-description`} label="Description">
        <Textarea
          id={`${id}-description`}
          value={value.description}
          rows={3}
          onChange={(event) => set({ description: event.currentTarget.value })}
        />
      </Row>
    </>
  );
}

export { DraftBlock };
