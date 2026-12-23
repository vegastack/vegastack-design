// @vegastack draft-block@0.192.0 sha256-Wo+A/E6s9m5bgrLY+Mar/rSJqnXyzFk20GgLwNBqk3E=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  CircleAlert,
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
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FileTile } from "@/components/ui/file-tile";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  PeoplePickerContent,
  type PeoplePickerSearch,
} from "@/components/ui/people-picker";
import { Placeholder } from "@/components/ui/placeholder";
import { Progress } from "@/components/ui/progress";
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
import { fileKindOf, fileLabelOf, formatBytes } from "@/lib/file-kind";

/* ------------------------------------------------------------------------------------------------
 * DraftBlock — something an agent drafted for the person to send: an email, a Slack message or a
 * calendar event, editable in place; or a text, WhatsApp or Teams message the person sends
 * themself from their own app. Transparent with a hairline: the app's logo and the draft's title,
 * the fields as inline label/value rows, the body at the thread's reading size, the files, then
 * Send · Save as draft · ⋯ (Don't send). Sending is the permission (decision 17), so no request
 * card stands beside it (API-57): Send sends exactly what is shown. A gap the agent couldn't fill
 * is a `Placeholder` in the text (`{{ph:<id>}}`); Send waits while one is empty, with "1
 * placeholder left · Fill it" (decision 75). While it sends, Send becomes the bolt; once acted on,
 * the card folds into one line the server wrote ("Sent to Priya · 14:02", MOT-21). Who may edit
 * which field, and which actions show, is the host's call (`editable`, `editableFields`,
 * `actions`): the component never decides it.
 * ----------------------------------------------------------------------------------------------*/

/** A file going with a draft. */
export interface DraftAttachment {
  /** Stable identity when files can be reordered or removed. @default undefined */
  id?: string;
  /** The file's name, as people saved it: plain text the host prepares for this reader. */
  name: string;
  /** Its size in bytes. @default undefined */
  size?: number | null;
  /** Its MIME type, for the tile. @default undefined */
  mimeType?: string | null;
  /** Opens it in the app's viewer. @default undefined */
  onOpen?: () => void;
  /** Where it opens, when it is a link. @default undefined */
  href?: string;
  /** A delivery mode or status, as plain text for this reader. @default undefined */
  supportingText?: string;
  /** Upload progress from 0 to 100, when known. @default undefined */
  progress?: number;
  /** The host’s file controls, with accessible names, beside the file while editing. @default undefined */
  actions?: React.ReactNode;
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
  /** The channel or person (one of `destinations`): the `channel` field. */
  to: string | null;
  /** The message, as Markdown: the `body` field. */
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

/**
 * A draft's fields, as the host names them in `editableFields` and placeholders: an email's `to`,
 * `cc`, `bcc`, `from`, `subject` and `body`; a Slack message's `channel` (`SlackDraft.to`) and
 * `body` (`SlackDraft.text`).
 */
export type DraftFieldId =
  "to" | "cc" | "bcc" | "from" | "subject" | "body" | "channel";

/** An action the host offers on an open draft. */
export type DraftAction = "send" | "save" | "discard";

/**
 * A gap the agent couldn't fill (decision 75), anchored in its field's text as `{{ph:<id>}}`.
 * `value` `null` (or blank) is empty; Send waits while any one is.
 */
export interface DraftPlaceholder {
  id: string;
  /** The field whose text carries its anchor. */
  field: DraftFieldId;
  /** What it asks for, in a few words ("how long"). */
  label: string;
  /** Its value; `null` while empty. */
  value: string | null;
}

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
   * anyone else sends or declines it as written. `false` reads every field as text whatever
   * `editableFields` says. @default true
   */
  editable?: boolean;
  /** A muted line under the fields while editable ("Your edits are logged"). @default undefined */
  editNotice?: React.ReactNode;
  /** Files going with it, under the body. @default undefined */
  attachments?: readonly DraftAttachment[];
  /** Extra ⋯ menu items (`DropdownMenuItem`s), after the built-in actions. @default undefined */
  menuItems?: React.ReactNode;
  /** Called with what Copy wrote (the words as this reader may see them), e.g. to toast. @default undefined */
  onCopied?: (text: string) => void;
  /** The app's key for the header's logo (`ConnectionIcon`). @default by `kind` */
  connectionKey?: string;
  /** The agent that drafted it, named under the title. @default undefined */
  madeBy?: Agent | null;
}

interface DraftSendProps extends DraftBlockCommon {
  /** The settled line the server wrote ("Sent to Priya · 14:02"), for `sent`, `saved`, `kept`, `discarded` and `error`. @default undefined */
  settledLine?: React.ReactNode;
  /** A link at the settled line's end ("View in Gmail", "Open"). @default undefined */
  settledLink?: DraftLink | null;
  /** Sends it. A returned promise holds Send until it settles; either way it fires once per press. */
  onSend: () => void | Promise<unknown>;
  /** Saves it as a draft (in Gmail, or kept here). */
  onSaveDraft: () => void | Promise<unknown>;
  /** Doesn't send it. */
  onDiscard: () => void | Promise<unknown>;
  /** Opens a draft kept here (or one that failed) for editing again. @default undefined */
  onReopen?: () => void;
  /** A draft kept here, opened again (`data-reopened`): drawn open, as `editing`. @default false */
  reopened?: boolean;
  /**
   * The fields this reader may change, decided by the host (recipients and From included,
   * decision 17); the rest read as text. Unset, every field follows `editable`. @default undefined
   */
  editableFields?: readonly DraftFieldId[];
  /** The actions the host offers, in its order of Send, Save as draft, Don't send. @default ["send", "save", "discard"] */
  actions?: readonly DraftAction[];
  /** The gaps anchored in the fields' text as `{{ph:<id>}}`. @default undefined */
  placeholders?: readonly DraftPlaceholder[];
  /** Opens a placeholder's picker (and "Fill it" the first empty one's). @default undefined */
  onFill?: (id: string) => void;
  /**
   * Changes a filled placeholder: `null` empties it again (Backspace or Delete on it).
   * @default undefined
   */
  onPlaceholderChange?: (id: string, value: string | null) => void;
  /**
   * Wraps a placeholder in its picker: return `<Pick trigger={trigger} …>`, opened by `onFill`.
   * Without it, pressing a placeholder only calls `onFill`. @default undefined
   */
  renderPick?: (id: string, trigger: React.ReactElement) => React.ReactNode;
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
  /** The main button's word ("Schedule" for a draft that goes later). @default "Send" */
  sendLabel?: string;
  /** What a screen reader hears on that button while it is on its way. @default "Sending" */
  sendingLabel?: string;
}

/** Props accepted by `DraftBlock`: one shape per `kind`. */
export type DraftBlockProps =
  | (DraftSendProps & {
      kind: "email";
      value: EmailDraft;
      onChange: (value: EmailDraft) => void;
      /** The accounts it can send from. @default undefined */
      accounts?: readonly DraftOption[];
      /** The host’s Add files control, shown while this email is editable and no action is pending. @default undefined */
      addFiles?: React.ReactNode;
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
const ALL_ACTIONS: readonly DraftAction[] = ["send", "save", "discard"];
/** Lines a body shows in a narrow block before "Show all". */
const CLAMP_LINES = 6;

/** The thread's reading size (TYP-21 `text-chat`, 15/24); one step of the type ramp. */
const chatType = "text-chat";
/** The quiet 13/20 lines (`text-small`). */
const smallType = "text-small";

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

/* -------------------------------------------------------------------------------- placeholders */

/** Splits a field's text at its `{{ph:<id>}}` anchors (odd entries are ids). */
const ANCHOR = /\{\{ph:([^}\s]+)\}\}/;
const anchorOf = (id: string) => `{{ph:${id}}}`;

/**
 * A placeholder still to fill: no value, or only spaces. The one rule for drawing it empty and for
 * holding Send.
 */
const isEmpty = (p: DraftPlaceholder) =>
  p.value == null || p.value.trim() === "";

/** A field's text with its filled placeholders written in, as it would be sent. */
function bakePlaceholders(
  text: string,
  field: DraftFieldId,
  placeholders: readonly DraftPlaceholder[] | undefined,
): string {
  let out = text;
  for (const p of placeholders ?? [])
    if (p.field === field && !isEmpty(p))
      out = out.split(anchorOf(p.id)).join(p.value as string);
  return out;
}

/**
 * Text with its anchors drawn as `Placeholder`s. The words between them read as this reader may
 * see them (`shown`); a placeholder the reader can't fill is drawn but can't be pressed.
 */
function PlaceholderText({
  text,
  placeholders,
  shown,
  canFill,
  onFill,
  onPlaceholderChange,
  renderPick,
}: {
  text: string;
  placeholders: readonly DraftPlaceholder[];
  shown: (text: string) => string;
  canFill: boolean;
  onFill?: (id: string) => void;
  onPlaceholderChange?: (id: string, value: string | null) => void;
  renderPick?: (id: string, trigger: React.ReactElement) => React.ReactNode;
}) {
  const parts = text.split(new RegExp(ANCHOR.source, "g"));
  return (
    <>
      {parts.map((part, index) => {
        if (index % 2 === 0)
          return part ? (
            <React.Fragment key={index}>{shown(part)}</React.Fragment>
          ) : null;
        const p = placeholders.find((x) => x.id === part);
        if (!p)
          return <React.Fragment key={index}>{anchorOf(part)}</React.Fragment>;
        const trigger = (
          <Placeholder
            id={p.id}
            label={p.label}
            value={isEmpty(p) ? null : p.value}
            disabled={!canFill}
            // The draft's own callback, bound to this placeholder: a picker's trigger props
            // never change which one it fills.
            onFill={() => onFill?.(p.id)}
            onKeyDown={(event) => {
              if (
                !isEmpty(p) &&
                onPlaceholderChange &&
                (event.key === "Backspace" || event.key === "Delete")
              ) {
                event.preventDefault();
                onPlaceholderChange(p.id, null);
              }
            }}
          />
        );
        return (
          <React.Fragment key={index}>
            {canFill && renderPick ? renderPick(p.id, trigger) : trigger}
          </React.Fragment>
        );
      })}
    </>
  );
}

/* -------------------------------------------------------------------------------------- fields */

/** One inline field: its label, then its value, with a hairline above (the design's email rows). */
function Field({
  id,
  label,
  end,
  children,
}: {
  /** The control's id; without one the control names itself (`aria-label`). */
  id?: string;
  label: string;
  end?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div
      data-slot="draft-block-field"
      className="flex min-h-10 min-w-0 items-center gap-3 border-t border-chat-hairline py-1.5"
    >
      {id ? (
        <Label
          htmlFor={id}
          className={cn(
            "w-12 shrink-0 font-normal text-muted-foreground",
            smallType,
          )}
        >
          {label}
        </Label>
      ) : (
        <span className={cn("w-12 shrink-0 text-muted-foreground", smallType)}>
          {label}
        </span>
      )}
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 text-sm">
        {children}
      </div>
      {end}
    </div>
  );
}

/** Addresses read back as soft chips, for a field this reader can't change. */
function Recipients({ value }: { value: readonly string[] }) {
  return (
    <>
      {value.map((address, index) => (
        <span
          key={`${address}-${index}`}
          data-slot="draft-block-recipient"
          className={cn(
            "inline-flex h-6 max-w-full min-w-0 items-center rounded-capsule bg-foreground/6 px-2.5",
            smallType,
          )}
        >
          <span className="truncate">{address}</span>
        </span>
      ))}
    </>
  );
}

/** An inline chip input with no box: it sits in its row like the read-back chips. */
const inlineChips =
  "[&_[data-slot=chip-input]]:min-h-7 [&_[data-slot=chip-input]]:border-0 [&_[data-slot=chip-input]]:bg-transparent [&_[data-slot=chip-input]]:p-0 dark:[&_[data-slot=chip-input]]:bg-transparent [&_[data-slot=tag]]:border-transparent [&_[data-slot=tag]]:bg-foreground/6";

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
    <div className="flex min-w-0 flex-1 items-center gap-1">
      <ChipInput
        aria-label={label}
        value={value}
        onValueChange={onValueChange}
        validate={validEmail}
        placeholder={placeholder}
        className={cn("min-w-0 flex-1", inlineChips)}
      />
      {people ? (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Add people to ${label}`}
                data-slot="draft-block-add-people"
                className="text-muted-foreground"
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

/** One labelled field of an event: the label beside the control on a wide block, above it on a narrow one. */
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

/** An event's field read back as text, for a reader who can't change it. */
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
  fadeClassName = "from-background",
}: {
  children: React.ReactNode;
  className?: string;
  /** The fade's colour: the surface the body sits on (the thread's own ground). */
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
            "min-w-0 overflow-hidden",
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

/** The files going with a draft: a mono tile, the name as this reader may see it, kind and size. */
function Attachments({
  files,
  mayEditFiles,
}: {
  files: readonly DraftAttachment[] | undefined;
  mayEditFiles: boolean;
}) {
  const shownText = useShownText();
  if (!files?.length) return null;
  return (
    <ul
      data-slot="draft-block-attachments"
      aria-label="Attachments"
      className="flex min-w-0 flex-col gap-2 py-2.5"
    >
      {files.map((file, index) => {
        const name = shownText(file.name);
        const href = webHref(file.href);
        const kind = fileKindOf(file.mimeType, file.name);
        const meta = [
          fileLabelOf(kind),
          file.size != null ? formatBytes(file.size) : null,
          file.supportingText ? shownText(file.supportingText) : null,
        ]
          .filter(Boolean)
          .join(" · ");
        const actions = mayEditFiles ? file.actions : null;
        return (
          <li
            key={file.id ?? `${file.name}-${index}`}
            className={cn(
              "flex min-w-0 items-center gap-2.5",
              actions != null && "flex-wrap",
            )}
          >
            <div
              className={cn(
                "flex min-w-0 items-center gap-2.5",
                actions != null
                  ? "flex-1 basis-40"
                  : file.progress != null && "flex-1",
              )}
            >
              <FileTile mono kind={kind} size={32} aria-hidden="true" />
              <div
                className={cn(
                  "min-w-0",
                  (file.progress != null || actions != null) && "flex-1",
                )}
              >
                {href ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(
                      "block truncate font-medium hover:underline",
                      smallType,
                    )}
                  >
                    {name}
                  </a>
                ) : file.onOpen ? (
                  <Button
                    variant="link"
                    size="xs"
                    onClick={file.onOpen}
                    className={cn(
                      "block h-auto max-w-full truncate p-0 font-medium text-foreground",
                      smallType,
                    )}
                  >
                    {name}
                  </Button>
                ) : (
                  <div className={cn("truncate font-medium", smallType)}>
                    {name}
                  </div>
                )}
                <div className="wrap-break-word text-xs text-muted-foreground">
                  {meta}
                </div>
                {file.progress != null ? (
                  <Progress
                    aria-label={`Upload progress for ${name}`}
                    value={file.progress}
                    className="mt-1.5 min-w-0"
                  />
                ) : null}
              </div>
            </div>
            {actions != null ? (
              <div
                data-slot="draft-block-attachment-actions"
                role="group"
                aria-label={`Actions for ${name}`}
                className="flex min-w-0 max-w-full flex-wrap items-center gap-1 *:max-w-full *:min-h-max *:whitespace-normal *:wrap-anywhere"
              >
                {actions}
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

/** The settled line's link, as a quiet button at its end ("Open", "View in Gmail"). */
function SettledLink({ link }: { link: DraftLink | null | undefined }) {
  const href = webHref(link?.href);
  if (!href || !link) return null;
  return (
    <Button
      variant="ghost"
      size="sm"
      data-slot="draft-block-settled-link"
      render={<a href={href} target="_blank" rel="noreferrer" />}
      nativeButton={false}
      className="shrink-0"
    >
      {link.label}
    </Button>
  );
}

/**
 * A draft from an agent — an email (To, Cc and Bcc behind "Cc, Bcc", From, the subject as its
 * title, the body), a Slack message (the channel as its title, the message) or a calendar event
 * (title, start and end, guests, location, description) — edited in place, with Send, Save as
 * draft and ⋯ › Don't send; or a text, WhatsApp or Teams message (`kind "message"`) shown as a
 * bubble with its character count, Edit and Open in the person's own app. Gaps are `Placeholder`s
 * anchored in the text (`placeholders`); Send waits while one is empty, and "Fill it" opens the
 * first (`onFill`, `renderPick`). While it sends, Send becomes the bolt and the block is
 * `aria-busy`; then it folds into the server's line with a link at its end. A failed send keeps
 * its line and adds a neutral Alert. Offline the buttons are off with "Needs a connection". A
 * reader who can't change it (`editable={false}`, or `read-only`) sees the fields as text; the
 * host may open only some fields (`editableFields`) and offer only some actions (`actions`).
 *
 * @example
 * <DraftBlock kind="email" value={draft} onChange={setDraft} accounts={accounts}
 *   onSend={send} onSaveDraft={save} onDiscard={discard}
 *   settledLink={{ href: sentUrl, label: "Open" }} />
 *
 * @example
 * <DraftBlock kind="email" value={draft} onChange={setDraft} placeholders={gaps}
 *   onFill={setPicking} renderPick={(id, trigger) => <Pick trigger={trigger} open={picking === id} …>…</Pick>}
 *   onSend={send} onSaveDraft={save} onDiscard={discard} />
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
    reopened = false,
    editableFields,
    actions = ALL_ACTIONS,
    placeholders,
    onFill,
    onPlaceholderChange,
    renderPick,
    offline = false,
    pending,
    error,
    saveLabel = "Save as draft",
    sendLabel = "Send",
    sendingLabel = "Sending",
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
    addFiles: _addFiles,
    destinations: _destinations,
    people: _people,
    ...blockProps
  } = rest as typeof rest & {
    value?: unknown;
    onChange?: unknown;
    accounts?: unknown;
    addFiles?: unknown;
    destinations?: unknown;
    people?: unknown;
  };
  const timeZone = useTimeZone();
  const dateFormat = useDateFormat();
  const now = useDateTimeNow();
  const id = React.useId();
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

  const readOnly = state === "read-only";
  const mayEdit = editable && !readOnly;
  const mayEditField = (field: DraftFieldId) =>
    mayEdit && (editableFields ? editableFields.includes(field) : true);
  const sending =
    state === "sending" || pending === "send" || pressed === "send";
  const busy = sending || pending !== undefined || pressed !== null;
  const off = busy || offline;
  // Send waits while any placeholder is empty (decision 75, contract 2.40), anchored or not.
  const left = (placeholders ?? []).filter(isEmpty);
  const fill = onFill
    ? (placeholderId: string) => onFill(placeholderId)
    : undefined;

  const copy =
    props.kind === "email"
      ? [
          props.value.subject
            ? `Subject: ${bakePlaceholders(props.value.subject, "subject", placeholders)}`
            : "",
          markdownAsShown(
            bakePlaceholders(props.value.body, "body", placeholders),
            resolver,
          ),
        ]
          .filter(Boolean)
          .join("\n\n")
      : props.kind === "slack"
        ? markdownAsShown(
            bakePlaceholders(props.value.text, "body", placeholders),
            resolver,
          )
        : null;

  const icon = (
    <ConnectionIcon
      connectionKey={connectionKey ?? KIND_APP[kind]}
      size="default"
    />
  );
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
    const kept = state === "kept";
    const line = (
      <div
        data-slot="draft-block"
        data-kind={kind}
        data-draft-state={state}
        data-state="settled"
        aria-busy={(kept && sending) || undefined}
        className={cn(
          "flex min-h-11 min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 rounded-card border border-chat-hairline py-1.5 ps-3.5 pe-1.5 text-sm animate-in fade-in-0 duration-state ease-enter",
          failed ? undefined : className,
        )}
        {...(failed
          ? {}
          : (blockProps as React.HTMLAttributes<HTMLDivElement>))}
      >
        <ConnectionIcon
          connectionKey={connectionKey ?? KIND_APP[kind]}
          size="sm"
        />
        <span
          data-slot="draft-block-settled"
          className={cn(
            "min-w-0 flex-1 truncate",
            (state === "discarded" || failed) && "text-muted-foreground",
          )}
        >
          {settledLine ?? SETTLED_DEFAULT[state]}
        </span>
        <SettledLink link={settledLink} />
        {kept || (failed && onReopen) ? (
          <span className="flex shrink-0 items-center gap-1">
            {onReopen ? (
              <Button
                data-action="reopen"
                variant="ghost"
                size="sm"
                disabled={busy}
                onClick={onReopen}
              >
                Edit
              </Button>
            ) : null}
            {kept && actions.includes("send") ? (
              <SendButton
                variant="ghost"
                disabled={off || left.length > 0}
                sending={sending}
                label={sendLabel}
                sendingLabel={sendingLabel}
                onClick={press("send", onSend)}
              />
            ) : null}
            {kept ? offlineNote : null}
          </span>
        ) : null}
        {kept && error ? (
          <span
            role="alert"
            data-slot="draft-block-error"
            className="basis-full pb-1 text-xs text-destructive-text"
          >
            {error}
          </span>
        ) : null}
      </div>
    );
    if (!failed) return line;
    // A failed send keeps its line, and says what happened in a neutral Alert: it may have gone,
    // so it never reads as an error to fix by sending again.
    return (
      <div
        data-slot="draft-block-failed"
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

  const shared = {
    id,
    placeholders: placeholders ?? [],
    mayEditField,
    shown: shownText,
    onFill: fill,
    onPlaceholderChange,
    renderPick,
  };

  const title =
    props.kind === "email" ? (
      <EmailSubject {...props} {...shared} />
    ) : props.kind === "slack" ? (
      <SlackChannel {...props} {...shared} />
    ) : (
      <span className="block truncate">{props.value.title || "New event"}</span>
    );

  const body =
    props.kind === "email" ? (
      <EmailFields {...props} {...shared} />
    ) : props.kind === "slack" ? (
      <SlackFields {...props} {...shared} />
    ) : mayEdit ? (
      <div className="flex flex-col gap-2 pb-2">
        <EventFields id={id} {...props} />
      </div>
    ) : (
      <dl className="flex flex-col gap-2 pb-2 text-sm">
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
      </dl>
    );

  const first = left[0];
  const showMore = actions.includes("discard") || menuItems != null;

  return (
    <section
      data-slot="draft-block"
      data-kind={kind}
      data-draft-state={state}
      data-reopened={reopened || undefined}
      aria-busy={sending || undefined}
      aria-label={
        props.kind === "email"
          ? `Email draft: ${props.value.subject || "No subject"}`
          : props.kind === "slack"
            ? "Slack message draft"
            : `Calendar event: ${props.value.title || "New event"}`
      }
      className={cn(
        "@container/draft-block min-w-0 rounded-card border border-chat-hairline",
        className,
      )}
      {...blockProps}
    >
      <div className="flex items-start gap-2.5 px-4 pt-3.5 pb-2">
        <span className="mt-0.5 flex shrink-0">{icon}</span>
        <div
          data-slot="draft-block-title"
          className={cn("min-w-0 flex-1 font-semibold", chatType)}
        >
          {title}
          {madeBy ? (
            <span className="block text-xs font-normal text-muted-foreground">
              {madeBy.name}
            </span>
          ) : null}
        </div>
        {copy?.trim() ? (
          <CopyButton
            value={copy}
            onCopied={onCopied}
            data-action="copy"
            className="-me-1.5 shrink-0 text-muted-foreground"
          />
        ) : null}
      </div>
      <div data-slot="draft-block-fields" className="min-w-0 px-4">
        {body}
        <Attachments files={attachments} mayEditFiles={mayEdit && !off} />
        {props.kind === "email" && mayEdit && !off && props.addFiles != null ? (
          <div data-slot="draft-block-add-files" className="pb-2.5">
            {props.addFiles}
          </div>
        ) : null}
        {editNotice != null && mayEdit ? (
          <p
            data-slot="draft-block-edit-notice"
            className="pb-1 text-xs text-muted-foreground"
          >
            {editNotice}
          </p>
        ) : null}
        {error ? (
          <p
            role="alert"
            data-slot="draft-block-error"
            className="pb-1 text-xs text-destructive-text"
          >
            {error}
          </p>
        ) : null}
      </div>
      {first && !readOnly ? (
        <p
          data-slot="draft-block-check"
          className={cn(
            "flex min-w-0 items-center gap-1.5 px-4 pt-1.5 pb-1",
            smallType,
          )}
        >
          <CircleAlert
            aria-hidden="true"
            className="size-3.5 shrink-0 text-tag-orange-text"
          />
          <span className="min-w-0 truncate">
            <span className="font-medium text-tag-orange-text">
              {left.length === 1
                ? "1 placeholder left"
                : `${left.length} placeholders left`}
            </span>
            <span className="text-muted-foreground"> · {first.label}</span>
          </span>
          {fill && mayEditField(first.field) ? (
            <>
              <span aria-hidden="true" className="text-muted-foreground">
                ·
              </span>
              <Button
                variant="link"
                size="xs"
                data-action="fill"
                onClick={() => fill(first.id)}
                className={cn(
                  "h-auto shrink-0 p-0 font-medium text-foreground",
                  smallType,
                )}
              >
                Fill it
              </Button>
            </>
          ) : null}
        </p>
      ) : null}
      {readOnly ? (
        <div className="pb-1.5" />
      ) : (
        <div
          data-slot="draft-block-actions"
          className="flex min-w-0 flex-wrap items-center gap-2 px-4 pt-1 pb-3.5"
        >
          {actions.includes("send") ? (
            <SendButton
              label={sendLabel}
              sendingLabel={sendingLabel}
              disabled={off || left.length > 0}
              sending={sending}
              onClick={press("send", onSend)}
            />
          ) : null}
          {actions.includes("save") ? (
            <Button
              data-action="draft"
              size="sm"
              shape="pill"
              className="px-3"
              variant="secondary"
              disabled={off}
              loading={pending === "draft" || pressed === "draft"}
              onClick={press("draft", onSaveDraft)}
            >
              {saveLabel}
            </Button>
          ) : null}
          {offlineNote}
          <span className="flex-1" />
          {showMore ? (
            <DropdownMenu modal={false}>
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
              <DropdownMenuContent align="end">
                {actions.includes("discard") ? (
                  <DropdownMenuItem
                    data-action="discard"
                    disabled={off}
                    onClick={press("discard", onDiscard)}
                  >
                    {"Don't send"}
                  </DropdownMenuItem>
                ) : null}
                {actions.includes("discard") && menuItems != null ? (
                  <DropdownMenuSeparator />
                ) : null}
                {menuItems}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </div>
      )}
    </section>
  );
}

/**
 * Send, which becomes the bolt while it sends (MOT-21): the label keeps its box at `opacity: 0`,
 * so the row never moves, and the bolt (`TextSpinner`, Strike) stands in its place. Under reduced
 * motion the bolt is still (ICO-8).
 */
function SendButton({
  sending,
  label,
  sendingLabel,
  disabled,
  onClick,
  variant,
}: {
  sending: boolean;
  label: string;
  sendingLabel: string;
  disabled: boolean;
  onClick: () => void;
  variant?: "ghost";
}) {
  return (
    <Button
      data-action="send"
      size="sm"
      shape={variant ? undefined : "pill"}
      className={variant ? undefined : "px-3"}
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
          <span aria-hidden="true" className="opacity-0">
            {label}
          </span>
          <span className="sr-only">{sendingLabel}</span>
        </>
      ) : (
        label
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
        <Attachments
          files={attachments}
          mayEditFiles={!readOnly && state === "editing"}
        />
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

/**
 * The message block's header end: Copy (the words as this reader may see them, their Markdown kept)
 * and ⋯ with the host's items. Neither shows when it has nothing.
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

/** What the email and Slack fields share: the host's field gates and the placeholders. */
interface FieldShared {
  id: string;
  placeholders: readonly DraftPlaceholder[];
  mayEditField: (field: DraftFieldId) => boolean;
  shown: (text: string) => string;
  onFill?: (id: string) => void;
  onPlaceholderChange?: (id: string, value: string | null) => void;
  renderPick?: (id: string, trigger: React.ReactElement) => React.ReactNode;
}

/**
 * A field's text with its anchors drawn as `Placeholder`s, each reachable by Tab. Once none in the
 * field is empty and the reader may change it, the words open for editing on an explicit act (a
 * click on the words, Enter or typing on them), which writes the filled values in (`onOpen`).
 * Focus alone never does: Tab passes through to the placeholders.
 */
function AnchoredWords({
  text,
  field,
  label,
  shared,
  onOpen,
  refocus = false,
}: {
  text: string;
  field: DraftFieldId;
  label: string;
  shared: FieldShared;
  onOpen: () => void;
  /** After opening, move focus to the control that replaced the words (the editor focuses itself). */
  refocus?: boolean;
}) {
  const canEdit = shared.mayEditField(field);
  const waiting = shared.placeholders.some(
    (p) => p.field === field && isEmpty(p) && text.includes(anchorOf(p.id)),
  );
  const opens = canEdit && !waiting;
  const open = (host: HTMLElement | null) => {
    onOpen();
    if (refocus && host)
      requestAnimationFrame(() =>
        host
          .querySelector<HTMLElement>(
            'input, textarea, button, [contenteditable="true"], [tabindex="0"]',
          )
          ?.focus(),
      );
  };
  return (
    <div
      data-slot="draft-block-words"
      data-field={field}
      role={opens ? "textbox" : undefined}
      aria-label={opens ? label : undefined}
      aria-readonly={opens ? true : undefined}
      aria-keyshortcuts={opens ? "Enter" : undefined}
      tabIndex={opens ? 0 : undefined}
      onKeyDown={
        opens
          ? (event) => {
              if (event.target !== event.currentTarget) return;
              const typing =
                event.key.length === 1 &&
                !event.ctrlKey &&
                !event.metaKey &&
                !event.altKey;
              if (event.key !== "Enter" && event.key !== "F2" && !typing)
                return;
              event.preventDefault();
              open(event.currentTarget.parentElement);
            }
          : undefined
      }
      onClick={
        opens
          ? (event) => {
              // A click in a placeholder's picker reaches here through the portal: not the words.
              const target = event.target as Element;
              if (!event.currentTarget.contains(target)) return;
              if (target.closest('[data-slot="placeholder"]')) return;
              open(event.currentTarget.parentElement);
            }
          : undefined
      }
      className="min-w-0 whitespace-pre-wrap wrap-break-word outline-none"
    >
      <PlaceholderText
        text={text}
        placeholders={shared.placeholders.filter((p) => p.field === field)}
        shown={shared.shown}
        canFill={canEdit}
        onFill={shared.onFill}
        onPlaceholderChange={shared.onPlaceholderChange}
        renderPick={shared.renderPick}
      />
    </div>
  );
}

/**
 * A text field (a subject or a body) in one of three ways: with its placeholders drawn in place
 * (`AnchoredWords`); in an editor; or read as text.
 */
function TextField({
  text,
  onText,
  field,
  label,
  shared,
  editor,
  inline = false,
}: {
  text: string;
  onText: (text: string) => void;
  field: DraftFieldId;
  label: string;
  shared: FieldShared;
  /** The editor, given a flag to take focus as it mounts (after the placeholders are written in). */
  editor: (focus: boolean) => React.ReactNode;
  /** A one-line field (the subject): no clamp. */
  inline?: boolean;
}) {
  const [focusNext, setFocusNext] = React.useState(false);
  const canEdit = shared.mayEditField(field);
  if (ANCHOR.test(text)) {
    const words = (
      <AnchoredWords
        text={text}
        field={field}
        label={label}
        shared={shared}
        onOpen={() => {
          setFocusNext(true);
          onText(bakePlaceholders(text, field, shared.placeholders));
        }}
      />
    );
    return inline ? words : <Clamp>{words}</Clamp>;
  }
  if (canEdit) return <>{editor(focusNext)}</>;
  const read = (
    <div className="min-w-0 whitespace-pre-wrap wrap-break-word">
      {shared.shown(text)}
    </div>
  );
  return inline ? read : <Clamp>{read}</Clamp>;
}

/** A body's editor, at the thread's reading size; it takes focus when asked as it mounts. */
function BodyEditor({
  value,
  onValueChange,
  label,
  focus,
  minHeight,
}: {
  value: string;
  onValueChange: (value: string) => void;
  label: string;
  focus: boolean;
  minHeight: number;
}) {
  const ref = React.useRef<TextEditHandle>(null);
  React.useEffect(() => {
    if (focus) ref.current?.focus("end");
  }, [focus]);
  return (
    <Clamp>
      <TextEdit
        handleRef={ref}
        format="markdown"
        aria-label={label}
        value={value}
        onValueChange={onValueChange}
        minHeight={minHeight}
        maxHeight={320}
      />
    </Clamp>
  );
}

/** An email's subject, as the draft's title. */
function EmailSubject({
  value,
  onChange,
  ...shared
}: Extract<DraftBlockProps, { kind: "email" }> & FieldShared) {
  return (
    <TextField
      inline
      text={value.subject}
      onText={(subject) => onChange({ ...value, subject })}
      field="subject"
      label="Subject"
      shared={shared}
      editor={(focus) => (
        <Input
          aria-label="Subject"
          autoFocus={focus}
          placeholder="No subject"
          value={value.subject}
          onChange={(event) =>
            onChange({ ...value, subject: event.currentTarget.value })
          }
          className={cn(
            "h-auto rounded-none border-0 bg-transparent px-0 py-0 font-semibold dark:bg-transparent",
            chatType,
          )}
        />
      )}
    />
  );
}

/** A Slack message's channel or person, as the draft's title. */
function SlackChannel({
  value,
  onChange,
  destinations,
  ...shared
}: Extract<DraftBlockProps, { kind: "slack" }> & FieldShared) {
  const { id, mayEditField } = shared;
  if (value.to && ANCHOR.test(value.to)) {
    const to = value.to;
    return (
      <AnchoredWords
        refocus
        text={to}
        field="channel"
        label="Channel or person"
        shared={shared}
        onOpen={() =>
          onChange({
            ...value,
            to: bakePlaceholders(to, "channel", shared.placeholders),
          })
        }
      />
    );
  }
  const label =
    destinations?.find((d) => d.value === value.to)?.label ?? value.to;
  if (!mayEditField("channel") || !destinations?.length)
    return <span className="block truncate">{label || "Message"}</span>;
  return (
    <Select
      items={destinations as DraftOption[]}
      value={value.to}
      onValueChange={(to) => onChange({ ...value, to: to as string | null })}
    >
      <SelectTrigger
        id={`${id}-to`}
        aria-label="Channel or person"
        variant="ghost"
        size="sm"
        className={cn("-ms-2 h-7 max-w-full px-2 font-semibold", chatType)}
      >
        <SelectValue placeholder="Choose a channel or person" />
      </SelectTrigger>
      <SelectContent>
        {destinations.map((destination) => (
          <SelectItem key={destination.value} value={destination.value}>
            {destination.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function EmailFields({
  value,
  onChange,
  accounts,
  people,
  ...shared
}: Extract<DraftBlockProps, { kind: "email" }> & FieldShared) {
  const { id, mayEditField } = shared;
  const set = (patch: Partial<EmailDraft>) => onChange({ ...value, ...patch });
  const [copiesOpen, setCopiesOpen] = React.useState(false);
  const showCopies = copiesOpen || value.cc.length > 0 || value.bcc.length > 0;
  const addressRow = (
    field: "to" | "cc" | "bcc",
    label: string,
    end?: React.ReactNode,
  ) => {
    const list = value[field];
    if (list.some((address) => ANCHOR.test(address)))
      return (
        <Field label={label} end={end}>
          <AnchoredWords
            refocus
            text={list.join(", ")}
            field={field}
            label={label}
            shared={shared}
            onOpen={() =>
              set({
                [field]: list.map((address) =>
                  bakePlaceholders(address, field, shared.placeholders),
                ),
              })
            }
          />
        </Field>
      );
    if (!mayEditField(field))
      return list.length || end ? (
        <Field label={label} end={end}>
          <Recipients value={list} />
        </Field>
      ) : null;
    return (
      <Field label={label} end={end}>
        <AddressField
          label={label}
          value={list}
          onValueChange={(next) => set({ [field]: next })}
          people={people}
          placeholder={field === "to" ? "Add people or addresses" : undefined}
        />
      </Field>
    );
  };
  const copiesLink =
    !showCopies && (mayEditField("cc") || mayEditField("bcc")) ? (
      <Button
        variant="link"
        size="xs"
        data-action="copies"
        onClick={() => setCopiesOpen(true)}
        className={cn(
          "h-auto shrink-0 p-0 font-normal text-muted-foreground hover:text-foreground",
          smallType,
        )}
      >
        Cc, Bcc
      </Button>
    ) : null;
  const fromLabel =
    accounts?.find((a) => a.value === value.from)?.label ?? value.from;
  return (
    <>
      {addressRow("to", "To", copiesLink)}
      {showCopies ? addressRow("cc", "Cc") : null}
      {showCopies ? addressRow("bcc", "Bcc") : null}
      {value.from && ANCHOR.test(value.from) ? (
        <Field label="From">
          <AnchoredWords
            refocus
            text={value.from}
            field="from"
            label="From"
            shared={shared}
            onOpen={() =>
              set({
                from: bakePlaceholders(
                  value.from as string,
                  "from",
                  shared.placeholders,
                ),
              })
            }
          />
        </Field>
      ) : mayEditField("from") && accounts?.length ? (
        <Field id={`${id}-from`} label="From">
          <Select
            items={accounts as DraftOption[]}
            value={value.from}
            onValueChange={(from) => set({ from: from as string | null })}
          >
            <SelectTrigger
              id={`${id}-from`}
              variant="ghost"
              size="sm"
              className="-ms-2 h-7 min-w-0 flex-1 justify-between px-2"
            >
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
        </Field>
      ) : fromLabel ? (
        <Field label="From">
          <span className="min-w-0 truncate">{fromLabel}</span>
        </Field>
      ) : null}
      <div
        data-slot="draft-block-body"
        className={cn("border-t border-chat-hairline pt-3 pb-1", chatType)}
      >
        <TextField
          text={value.body}
          onText={(body) => set({ body })}
          field="body"
          label="Body"
          shared={shared}
          editor={(focus) => (
            <BodyEditor
              label="Body"
              value={value.body}
              onValueChange={(body) => set({ body })}
              focus={focus}
              minHeight={96}
            />
          )}
        />
      </div>
    </>
  );
}

function SlackFields({
  value,
  onChange,
  destinations: _destinations,
  ...shared
}: Extract<DraftBlockProps, { kind: "slack" }> & FieldShared) {
  const set = (text: string) => onChange({ ...value, text });
  return (
    <div data-slot="draft-block-body" className={cn("pb-2", chatType)}>
      <TextField
        text={value.text}
        onText={set}
        field="body"
        label="Message"
        shared={shared}
        editor={(focus) => (
          <BodyEditor
            label="Message"
            value={value.text}
            onValueChange={set}
            focus={focus}
            minHeight={48}
          />
        )}
      />
    </div>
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
