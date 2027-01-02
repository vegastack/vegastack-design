// @vegastack draft-block@0.252.0 sha256-mRMRSHfyIFJ81uPG6HevoKBG8nlyR9vHf3/AhAMFhPA=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  ChevronRight,
  CircleAlert,
  Copy,
  ExternalLink,
  Mail,
  MessageCircle,
  MessageSquareText,
  MessagesSquare,
  MoreHorizontal,
  Plus,
  X,
} from "lucide-react";

import type { Agent } from "@/components/ui/person-hover-card";
import {
  cardAnswerClass,
  cardAnswersClass,
} from "@/components/ui/request-card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { ConnectionIcon } from "@/components/ui/connection-icon";
import { CopyButton } from "@/components/ui/copy-button";
import { DateTimePicker } from "@/components/ui/date-picker";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FileTile } from "@/components/ui/file-tile";
import type {
  PeoplePickerOption,
  PeoplePickerSearch,
} from "@/components/ui/people-picker";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { Placeholder } from "@/components/ui/placeholder";
import { Progress } from "@/components/ui/progress";
import {
  useDateFormat,
  useDateTimeNow,
  useTimeZone,
} from "@/components/ui/relative-time";
import {
  PersonOption,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { StatusGlyph } from "@/components/ui/status-glyph";
import { TextEdit, type TextEditHandle } from "@/components/ui/text-edit";
import { TextSpinner } from "@/components/ui/text-spinner";
import { Textarea } from "@/components/ui/textarea";
import { ThreadBlock } from "@/components/ui/thread-block";
import {
  markdownAsShown,
  useInlineChipResolver,
  useShownText,
} from "@/components/ui/inline-chip";
import { useAnnouncer } from "@/components/ui/use-announcer";
import { useAsyncSearch } from "@/components/ui/use-async-search";
import { usePrefersReducedMotion } from "@/components/ui/use-media-query";
import {
  dayDelta,
  formatDateTime,
  formatLongDate,
  formatTimeOfDay,
} from "@/lib/date-time";
import { fileKindOf, fileLabelOf, formatBytes } from "@/lib/file-kind";

/* ------------------------------------------------------------------------------------------------
 * DraftBlock — something an agent drafted for the person to send: an email, several emails, a Slack
 * message or a calendar invitation; or a text, WhatsApp or Teams message the person sends themself
 * from their own app. The same card as `RequestCard`: the app's mark and a title that names the act
 * ("Post this to #design?"; one email's title is its subject), the finished message, whole, with
 * every field edited where it stands, the files, then the answers side by side: the yes and the no
 * (one email: More, with the no in it, Save as draft and Send).
 * Sending is the permission (decision 17), so no request card stands beside it (API-57): Send sends
 * exactly what is shown. A gap the agent couldn't fill is a `Placeholder` in the text
 * (`{{ph:<id>}}`); Send waits while one is empty, with "1 placeholder left · Fill it" (decision 75).
 * While it sends, Send becomes the bolt; once acted on, the card folds into one line the server
 * wrote ("Sent to Priya · 14:02", MOT-21), but for a sent email, which stays with that line at its
 * foot. Who may edit which field, and which actions show, is the
 * host's call (`editable`, `editableFields`, `actions`): the component never decides it.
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

/** One email of several in a card. */
export interface EmailDraftItem extends EmailDraft {
  /** Stable identity. */
  id: string;
  /** The person left it out: it stays on the card, so it can be put back, and isn't sent. @default false */
  leftOut?: boolean;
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
  /**
   * The app's key for the header's logo (`ConnectionIcon`, alone beside the title at the icon's
   * size); an email from no connected mailbox (`vegastack`) shows `Mail` there. @default by `kind`
   */
  connectionKey?: string;
  /** The agent that drafted it: who a Slack message is from, or named under a message's title. @default undefined */
  madeBy?: Agent | null;
}

interface DraftSendProps extends DraftBlockCommon {
  /**
   * The title, when the act isn't the usual one ("Draft in Gmail"). @default the act: "Send this
   * email?", "Send this invitation?", "Post in #sales?"; "Not sent" with an `error`. An email shows
   * its subject there, and this is the card's name to a screen reader.
   */
  title?: string;
  /** The settled line the server wrote ("Sent to Priya · 14:02"), for `sent`, `saved`, `kept`, `discarded` and `error`. @default undefined */
  settledLine?: React.ReactNode;
  /** A link at the settled line's end ("View in Gmail", "Open"). @default undefined */
  settledLink?: DraftLink | null;
  /** Sends it. A returned promise holds Send until it settles; either way it fires once per press. */
  onSend: () => void | Promise<unknown>;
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
  /**
   * The actions the host offers. An email's `save` is Save as draft (with `onSaveDraft`), and its
   * `discard` is in More. @default ["send", "save", "discard"]
   */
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
   * Why it didn't go through. While `editing` or `sending`: a red line under the words, the fields
   * stay, and an email's or a Slack message's Copy stands alone beside Try again. In
   * `error`: a neutral Alert under the settled line. @default undefined
   */
  error?: React.ReactNode;
  /** The yes's words ("Schedule" for a draft that goes later). @default "Send", "Post" in a channel, "Send all 3"; "Try again" with an `error` */
  sendLabel?: string;
  /** What a screen reader hears on that button while it is on its way. @default "Sending" */
  sendingLabel?: string;
  /** The no's words, where nothing would be sent ("Don't save"). @default "Don't send", "Don't post" in a channel */
  discardLabel?: string;
}

/** Props accepted by `DraftBlock`: one shape per `kind`. */
export type DraftBlockProps =
  | (DraftSendProps & {
      kind: "email";
      value: EmailDraft;
      onChange: (value: EmailDraft) => void;
      /** The accounts it can send from: with another to choose, From's chip opens the list. @default undefined */
      accounts?: readonly DraftOption[];
      /** Keeps it as a draft: Save as draft, beside Send. Unset, no such button. @default undefined */
      onSaveDraft?: () => void | Promise<unknown>;
      /** The first items of More (`DropdownMenuItem`s: "Open in Gmail"), before Copy and Don't send. @default undefined */
      menuItems?: React.ReactNode;
      /** The host’s Add files control, shown while this email is editable and no action is pending. @default undefined */
      addFiles?: React.ReactNode;
      /** Finds people to add by name; their address joins To, Cc or Bcc. Free addresses always type in. @default undefined */
      people?: PeoplePickerSearch;
      /** Names by address, shown before the address. @default undefined */
      names?: Readonly<Record<string, string>>;
    })
  | (DraftSendProps & {
      /** Several emails in one card: each opens to be read, edited or left out. */
      kind: "emails";
      value: EmailDraftItem[];
      onChange: (value: EmailDraftItem[]) => void;
      /** The accounts it can send from. @default undefined */
      accounts?: readonly DraftOption[];
      /** Names by address, shown before the address. @default undefined */
      names?: Readonly<Record<string, string>>;
      /** An email with a gap to fill is a card of its own. */
      placeholders?: never;
      onFill?: never;
      onPlaceholderChange?: never;
      renderPick?: never;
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
      /** Names by address, shown before the address. @default undefined */
      names?: Readonly<Record<string, string>>;
      /** What is off with the time ("Priya is busy from 11:30"), under it. @default undefined */
      whenNote?: React.ReactNode;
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
      /** Extra ⋯ menu items (`DropdownMenuItem`s). @default undefined */
      menuItems?: React.ReactNode;
      /** Called with what Copy wrote (the words as this reader may see them), e.g. to toast. @default undefined */
      onCopied?: (text: string) => void;
      /** A one-line note under it. @default "You send it from your own app." */
      footnote?: React.ReactNode;
    });

const KIND_APP = {
  email: "gmail",
  emails: "gmail",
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

/** A sent email stays the email it was, for a reader the host gives its words. */
const staysOpen = (props: DraftBlockProps): boolean =>
  props.kind === "email" &&
  props.state === "sent" &&
  props.value.body.trim() !== "";
/** Lines a body shows in a narrow block before "Show all". */
const CLAMP_LINES = 6;

/** The thread's reading size (TYP-21 `text-chat`, 15/24); one step of the type ramp. */
const chatType = "text-chat";
/** The quiet 13/20 lines (`text-small`). */
const smallType = "text-small";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const problemOf = (address: string) => `"${address}" isn't an email address.`;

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

/** One field of the draft: its name, then what will be sent. */
function Field({
  label,
  chips = false,
  children,
}: {
  label: string;
  /** Its value is a row of chips, so its name stands level with the first of them. */
  chips?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      data-slot="draft-block-field"
      className={cn(
        "flex min-w-0 gap-3 py-1",
        chips ? "items-start" : "items-baseline",
      )}
    >
      <span
        className={cn(
          "w-14 shrink-0 text-muted-foreground group-data-[kind=email]/draft-block:w-10 pointer-coarse:text-chat",
          smallType,
          chips && "leading-7 pointer-coarse:leading-7",
        )}
      >
        {label}
      </span>
      <div className="min-w-0 flex-1 text-sm pointer-coarse:text-base">
        {children}
      </div>
    </div>
  );
}

/** The line between the fields and the words. */
const Rule = () => (
  <div aria-hidden="true" className="mx-4 h-px bg-chat-hairline" />
);

/**
 * A value that is pressed to be edited: plain words until the pointer or focus is on them. By touch
 * its hit area grows into the row's own padding, so every row keeps one height.
 */
const pressable =
  "-mx-1.5 h-auto max-w-[calc(100%+0.75rem)] min-w-0 justify-start rounded-item border-0 px-1.5 py-0 text-start text-sm font-normal whitespace-normal pointer-coarse:text-base pointer-coarse:after:-inset-y-1";

/** Words typed straight onto the card; a light outline stands round the one being typed in. */
const bareField =
  "-mx-1.75 -my-px w-[calc(100%+0.875rem)] border border-transparent px-1.5 focus:border-input-focus";

/** Who it goes to, one line each: the name, and always the address, which is what the mail follows. */
function Recipients({
  value,
  names,
}: {
  value: readonly string[];
  names?: Readonly<Record<string, string>>;
}) {
  return (
    <span className="flex min-w-0 flex-col gap-1">
      {value.map((address, index) => {
        const name = names?.[address];
        return (
          <span
            key={`${address}-${index}`}
            data-slot="draft-block-recipient"
            className="flex min-w-0 gap-x-1.5 @max-sm/ask-card:flex-col"
          >
            {name ? (
              <>
                <span className="shrink-0">{name}</span>{" "}
                <span className="min-w-0 truncate text-muted-foreground @max-sm/ask-card:text-small">
                  {address}
                </span>
              </>
            ) : (
              <span className="min-w-0 truncate">{address}</span>
            )}
          </span>
        );
      })}
    </span>
  );
}

const nobody: PeoplePickerSearch = () => Promise.resolve({ items: [] });

/** A round-ended outlined button in a row of address chips: the plus, "+ Cc", "+ Bcc". */
const chipButton = "font-normal text-small";

/**
 * Where an address is typed, in the plus's place: the people it finds list under it, and Enter, a
 * comma or leaving it adds what was typed. A press on the first of the list never stands in for a
 * whole address typed.
 */
function AddAddress({
  label,
  people,
  taken,
  onAdd,
  onRemoveLast,
  onClose,
}: {
  label: string;
  people?: PeoplePickerSearch;
  taken: readonly string[];
  onAdd: (addresses: string[]) => void;
  onRemoveLast: () => void;
  /** Done adding: `back` when the keyboard ended it, so the plus takes the focus again. */
  onClose: (back: boolean) => void;
}) {
  const search = people ?? nobody;
  // Each person with the words they were found by.
  const found = useAsyncSearch<{ person: PeoplePickerOption; by: string }>(
    async (query, options) => {
      const page = await search(query, options);
      return {
        ...page,
        items: page.items.map((person) => ({ person, by: query })),
      };
    },
    { enabled: false },
  );
  const text = found.query;
  const type = found.onSearchChange;
  const [listing, setListing] = React.useState(true);
  const highlighted = React.useRef(false);
  const input = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => input.current?.focus(), []);
  const has = new Set(taken.map((one) => one.toLowerCase()));
  // The search's own word on who matches; while the next one runs, those found before are held to
  // what is typed now, so Enter never picks a stale row.
  const words = text.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const rows = words.length
    ? found.items.flatMap(({ person, by }) => {
        const address = person.email?.trim();
        const own = `${person.name} ${address}`.toLowerCase();
        return address &&
          person.active !== false &&
          person.status !== "inactive" &&
          !has.has(address.toLowerCase()) &&
          (by === text || words.every((word) => own.includes(word)))
          ? [person]
          : [];
      })
    : [];
  const failed = words.length ? found.error : undefined;
  const open = listing && (rows.length > 0 || failed != null);
  const add = (typed: string) => {
    const addresses = typed
      .split(/[,;\n]/)
      .map((one) => one.trim())
      .filter(Boolean);
    if (addresses.length) onAdd(addresses);
    type("");
  };
  return (
    <Combobox<PeoplePickerOption>
      items={rows}
      filter={null}
      value={null}
      onValueChange={(person) => {
        const address = person?.email?.trim();
        if (address) add(address);
      }}
      inputValue={text}
      onInputValueChange={(next, { reason }) => {
        if (reason !== "input-change") return;
        setListing(true);
        if (/[,;]/.test(next)) add(next);
        else type(next);
      }}
      open={open}
      onOpenChange={setListing}
      itemToStringLabel={(person) => person.email ?? ""}
      isItemEqualToValue={(one, other) => one.id === other.id}
      autoHighlight={!EMAIL.test(text.trim())}
      onItemHighlighted={(person) => {
        highlighted.current = person !== undefined;
      }}
    >
      <ComboboxInput
        ref={input}
        showTrigger={false}
        aria-label={`Add to ${label}`}
        autoComplete="off"
        autoCapitalize="none"
        inputMode="email"
        className="h-7 w-32 rounded-item"
        onKeyDown={(event) => {
          // Safari ends a composition with an Enter it no longer calls composing (229).
          if (event.nativeEvent.isComposing || event.keyCode === 229) return;
          if (event.key === "Enter" && !(open && highlighted.current)) {
            event.preventDefault();
            event.preventBaseUIHandler();
            if (text.trim()) add(text);
            else onClose(true);
          } else if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            event.preventBaseUIHandler();
            onClose(true);
          } else if (event.key === "Backspace" && !text) onRemoveLast();
        }}
        onPaste={(event) => {
          // A field of one line drops the line breaks that part a pasted list.
          const pasted = event.clipboardData.getData("text");
          if (!/[,;\n]/.test(pasted.trim())) return;
          event.preventDefault();
          add(`${text}${pasted}`);
        }}
        onBlur={(event) => {
          // The window went, not the reader.
          if (document.activeElement === event.currentTarget) return;
          add(text);
          onClose(false);
        }}
      />
      <ComboboxContent
        className="w-72 max-w-(--available-width)"
        error={failed}
        onRetry={found.reload}
        // Focus stays in the field while a row is pressed.
        onMouseDown={(event) => event.preventDefault()}
      >
        <ComboboxList>
          {(person: PeoplePickerOption) => (
            <ComboboxItem
              key={person.id}
              value={person}
              disabled={!!person.disabledReason}
            >
              <PersonOption
                avatar={<PersonAvatar person={person} aria-hidden />}
                name={person.name}
                email={person.disabledReason ?? person.email}
              />
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

/**
 * Who it goes to, each address a chip; where the reader may change them each has its ✕, and a round
 * plus after the last adds one more.
 */
function AddressChips({
  label,
  value,
  onValueChange,
  people,
  names,
  startAdding = false,
  end,
}: {
  label: string;
  value: readonly string[];
  /** Unset, the chips only read. */
  onValueChange?: (value: string[]) => void;
  people?: PeoplePickerSearch;
  names?: Readonly<Record<string, string>>;
  /** Opens on its field: the person just asked for this row. */
  startAdding?: boolean;
  /** After them: "+ Cc", "+ Bcc". */
  end?: React.ReactNode;
}) {
  const [adding, setAdding] = React.useState(startAdding);
  const { announce, Announcer } = useAnnouncer();
  const plus = React.useRef<HTMLButtonElement>(null);
  const toPlus = React.useRef(false);
  React.useEffect(() => {
    if (!toPlus.current || !plus.current) return;
    toPlus.current = false;
    plus.current.focus();
  });
  const unfit = (address: string) =>
    onValueChange !== undefined && !EMAIL.test(address);
  const problem = value.filter(unfit).map(problemOf).join(" ");
  const remove = (index: number) => {
    toPlus.current = !adding;
    announce(`Removed ${value[index]}`);
    onValueChange?.(value.filter((_, at) => at !== index));
  };
  return (
    <div role="group" aria-label={label} className="min-w-0">
      <div className="flex min-w-0 flex-wrap items-center gap-1.5">
        {value.map((address, index) => {
          const name = names?.[address];
          const wrong = unfit(address);
          return (
            <Chip
              key={`${address}-${index}`}
              variant="value"
              data-slot="draft-block-recipient"
              data-invalid={wrong ? "" : undefined}
              onRemove={onValueChange ? () => remove(index) : undefined}
              removeLabel={`Remove ${address}`}
              className="rounded-capsule data-invalid:border-destructive"
            >
              {name ? <span className="shrink-0">{name}</span> : null}
              <span
                className={cn(
                  "min-w-0 truncate",
                  name && "text-muted-foreground",
                )}
              >
                {address}
                {wrong ? (
                  <span className="sr-only">, not an email address</span>
                ) : null}
              </span>
            </Chip>
          );
        })}
        {!onValueChange ? null : adding ? (
          <AddAddress
            label={label}
            people={people}
            taken={value}
            onAdd={(addresses) => {
              const has = new Set(value.map((one) => one.toLowerCase()));
              const added = addresses.filter((one) => {
                const known = has.has(one.toLowerCase());
                has.add(one.toLowerCase());
                return !known;
              });
              if (!added.length)
                return announce(`${addresses.join(", ")} is already there`);
              announce(
                [
                  `Added ${added.join(", ")}.`,
                  ...added.filter(unfit).map(problemOf),
                ].join(" "),
              );
              onValueChange([...value, ...added]);
            }}
            onRemoveLast={() => {
              if (value.length) remove(value.length - 1);
            }}
            onClose={(back) => {
              toPlus.current = back;
              setAdding(false);
            }}
          />
        ) : (
          <Button
            ref={plus}
            variant="outline"
            size="icon-sm"
            shape="pill"
            data-action="add-address"
            aria-label={`Add to ${label}`}
            onClick={() => setAdding(true)}
          >
            <Plus aria-hidden="true" className="size-3.5 text-foreground" />
          </Button>
        )}
        {end}
      </div>
      {problem ? (
        <p
          data-slot="draft-block-address-problem"
          className="pt-1 text-small text-destructive-text"
        >
          {problem}
        </p>
      ) : null}
      {onValueChange ? <Announcer /> : null}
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

/** The files going with a draft: its tile, the name as this reader may see it, kind and size. */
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
      className="flex min-w-0 flex-col gap-2 pb-1"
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
              <FileTile kind={kind} size={32} aria-hidden="true" />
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
                    className="block truncate text-sm hover:underline"
                  >
                    {name}
                  </a>
                ) : file.onOpen ? (
                  <Button
                    variant="link"
                    size="xs"
                    onClick={file.onOpen}
                    className="block h-auto max-w-full truncate p-0 text-sm font-normal text-foreground"
                  >
                    {name}
                  </Button>
                ) : (
                  <div className="truncate text-sm">{name}</div>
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
      className="shrink-0 text-small"
    >
      {link.label}
    </Button>
  );
}

/**
 * A draft from an agent: an email, several emails in one card, a Slack message or a calendar
 * invitation, under a title that names the act and over the answers in the open — the yes
 * and the no. One email's title is its subject, who it goes to are chips, and its last row is More
 * (`menuItems`, Copy and the no), Save as draft (`onSaveDraft`) and Send. A press on a field or on the words edits it where it stands. Or a
 * text, WhatsApp or Teams message (`kind "message"`) shown as a bubble with its character count,
 * Edit and Open in the person's own app. Gaps are `Placeholder`s anchored in the text
 * (`placeholders`); Send waits while one is empty, and "Fill it" opens the first (`onFill`,
 * `renderPick`). While it sends, Send becomes the bolt and the block is `aria-busy`; then it folds
 * into the server's line with a link at its end; a sent email stays, with both at its foot. A failure while editing stands in red over
 * the buttons, with Copy beside Try again for one email or message;
 * one that may have gone keeps its line and adds a neutral Alert. Offline the buttons are off with
 * "Needs a connection". A reader who can't change it (`editable={false}`, or `read-only`) sees the
 * fields as text; the host may open only some fields (`editableFields`) and offer only some actions
 * (`actions`).
 *
 * @example
 * <DraftBlock kind="email" value={draft} onChange={setDraft} accounts={accounts}
 *   onSend={send} onDiscard={discard}
 *   settledLink={{ href: sentUrl, label: "Open" }} />
 *
 * @example
 * <DraftBlock kind="email" value={draft} onChange={setDraft} placeholders={gaps}
 *   onFill={setPicking} renderPick={(id, trigger) => <Pick trigger={trigger} open={picking === id} …>…</Pick>}
 *   onSend={send} onDiscard={discard} />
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
        !staysOpen(props) &&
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

/** The email, Slack and event card. */
function SendBlock(props: Exclude<DraftBlockProps, { kind: "message" }>) {
  const {
    kind,
    state = "editing",
    editable = true,
    editNotice,
    attachments,
    settledLine,
    settledLink,
    onSend,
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
    title: titleProp,
    sendLabel: sendLabelProp,
    sendingLabel = "Sending",
    discardLabel,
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
    names: _names,
    whenNote: _whenNote,
    onSaveDraft: _onSaveDraft,
    menuItems: _menuItems,
    ...blockProps
  } = rest as typeof rest & {
    value?: unknown;
    onChange?: unknown;
    accounts?: unknown;
    addFiles?: unknown;
    destinations?: unknown;
    people?: unknown;
    names?: unknown;
    whenNote?: unknown;
    onSaveDraft?: unknown;
    menuItems?: unknown;
  };
  const id = React.useId();
  // The read body and message are the person's Markdown: shown with their mentions as the reader
  // may see them (a restricted one as its kind), never stored labels or ids.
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

  const sent = staysOpen(props);
  const readOnly = state === "read-only" || sent;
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

  const offlineNote = offline ? (
    <span
      data-slot="draft-block-offline"
      className="text-xs text-muted-foreground"
    >
      Needs a connection
    </span>
  ) : null;

  const copyOf = (text: string) =>
    markdownAsShown(
      // A gap still empty is copied as what it asks for.
      bakePlaceholders(text, "body", placeholders ?? []).replace(
        new RegExp(ANCHOR, "g"),
        (_, gap: string) =>
          `[${placeholders?.find((p) => p.id === gap)?.label ?? "…"}]`,
      ),
      resolver,
    ).trim();
  const act = actOf(props);
  const sendLabel =
    sendLabelProp ?? (error && !sending ? "Try again" : act.send);
  // Nothing goes while an address the reader may fix isn't one, a gap stands in one of several
  // emails, or every email is left out.
  const wrong = (field: DraftFieldId, addresses: readonly string[]) =>
    mayEditField(field) &&
    addresses.some((one) => !ANCHOR.test(one) && !EMAIL.test(one));
  const held =
    left.length > 0 ||
    (props.kind === "email"
      ? (["to", "cc", "bcc"] as const).some((field) =>
          wrong(field, props.value[field]),
        )
      : props.kind === "event"
        ? wrong("to", props.value.guests)
        : props.kind === "emails" &&
          (props.value.every((email) => email.leftOut) ||
            props.value.some(
              (email) => !email.leftOut && ANCHOR.test(email.body),
            )));

  if ((SETTLED.has(state) && !sent) || state === "error") {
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
          "flex min-h-11 min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 rounded-card border border-chat-hairline py-1.5 ps-4 pe-1.5 text-sm animate-in fade-in-0 duration-state ease-enter",
          failed ? undefined : className,
        )}
        {...(failed
          ? {}
          : (blockProps as React.HTMLAttributes<HTMLDivElement>))}
      >
        <ConnectionIcon
          connectionKey={connectionKey ?? KIND_APP[kind]}
          size="sm"
          plate={false}
          fallback={kind === "email" ? <Mail aria-hidden /> : undefined}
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
                disabled={off || held}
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

  const plainTitle =
    titleProp ?? (sent ? "Sent" : error && !sending ? "Not sent" : act.title);
  // The title of a Slack draft is where it goes; any other title leaves that to a row.
  const placeInTitle = plainTitle === act.title;

  // It didn't go: its words to take elsewhere stand beside Try again, in the no's place.
  const copy =
    error && props.kind === "email"
      ? copyOf(props.value.body)
      : error && props.kind === "slack"
        ? copyOf(props.value.text)
        : null;
  const first = left[0];
  const count =
    (actions.includes("send") ? 1 : 0) + (actions.includes("discard") ? 1 : 0);
  const openHref = webHref(settledLink?.href);

  return (
    <section
      data-slot="draft-block"
      data-kind={kind}
      data-draft-state={state}
      data-reopened={reopened || undefined}
      aria-busy={sending || undefined}
      aria-label={plainTitle}
      className={cn(
        "group/draft-block @container/ask-card min-w-0 rounded-card border border-chat-hairline",
        className,
      )}
      {...blockProps}
    >
      {props.kind === "email" ? (
        <>
          <h3 data-slot="draft-block-title" className="sr-only">
            {plainTitle}
          </h3>
          <div
            data-slot="draft-block-subject"
            inert={busy}
            className={cn(
              "mx-1.75 mt-1.75 flex min-w-0 items-start gap-2.5 rounded-item border border-transparent px-2 py-1.5 font-semibold focus-within:border-input-focus pointer-coarse:text-base",
              chatType,
            )}
          >
            <span className="flex h-lh shrink-0 items-center">
              <ConnectionIcon
                connectionKey={connectionKey ?? KIND_APP.email}
                size="default"
                plate={false}
                fallback={<Mail aria-hidden />}
              />
            </span>
            <div className="min-w-0 flex-1">
              <EmailSubject {...props} {...shared} />
            </div>
          </div>
        </>
      ) : (
        <div className="flex items-start gap-2.5 px-4 pt-3.5 pb-2">
          <span className="mt-0.5 grid size-5 shrink-0 place-items-center">
            <ConnectionIcon
              connectionKey={connectionKey ?? KIND_APP[kind]}
              size="default"
              plate={false}
              fallback={kind === "email" ? <Mail aria-hidden /> : undefined}
            />
          </span>
          <h3
            data-slot="draft-block-title"
            className={cn(
              "min-w-0 flex-1 font-semibold pointer-coarse:text-base",
              chatType,
            )}
          >
            {props.kind === "slack" && placeInTitle ? (
              <SlackTitle {...props} {...shared} />
            ) : (
              plainTitle
            )}
          </h3>
        </div>
      )}
      {/* What is on its way can't change under it. */}
      <div data-slot="draft-block-fields" inert={busy} className="min-w-0">
        {props.kind === "email" ? (
          <EmailFields
            {...props}
            {...shared}
            settled={sent}
            clip={openHref !== null}
          />
        ) : props.kind === "emails" ? (
          <SeveralEmails
            {...props}
            mayEdit={mayEdit}
            mayWrite={mayEditField("body")}
          />
        ) : props.kind === "slack" ? (
          <SlackFields {...props} {...shared} placeShown={!placeInTitle} />
        ) : (
          <EventFields {...props} mayEdit={mayEdit} />
        )}
        <div className="px-4">
          <Attachments files={attachments} mayEditFiles={mayEdit && !off} />
          {props.kind === "email" &&
          mayEdit &&
          !off &&
          props.addFiles != null ? (
            <div data-slot="draft-block-add-files" className="pt-1.5 pb-1">
              {props.addFiles}
            </div>
          ) : null}
          {editNotice != null && mayEdit ? (
            <p
              data-slot="draft-block-edit-notice"
              className="pt-1 text-xs text-muted-foreground"
            >
              {editNotice}
            </p>
          ) : null}
        </div>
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
      {error ? (
        <div
          role="alert"
          data-slot="draft-block-error"
          className={cn(
            "flex min-w-0 items-start gap-1.5 px-4 pt-1.5 text-destructive-text pointer-coarse:text-chat",
            smallType,
          )}
        >
          <span className="flex h-lh shrink-0 items-center">
            <CircleAlert aria-hidden="true" className="size-3.5" />
          </span>
          <span className="min-w-0 wrap-anywhere">{error}</span>
        </div>
      ) : null}
      {sent ? (
        <div className={emailFootClass}>
          <span
            data-slot="draft-block-settled"
            className="me-auto flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground"
          >
            <StatusGlyph state="done" size={14} label={null} />
            <span className="min-w-0 wrap-anywhere">
              {settledLine ?? SETTLED_DEFAULT.sent}
            </span>
          </span>
          {openHref && settledLink ? (
            <Button
              data-slot="draft-block-settled-link"
              variant="ghost"
              shape="pill"
              className="px-2 pointer-coarse:h-9"
              render={<a href={openHref} target="_blank" rel="noreferrer" />}
              nativeButton={false}
            >
              <ExternalLink aria-hidden="true" className="size-3.5" />
              {settledLink.label}
            </Button>
          ) : null}
        </div>
      ) : readOnly ? (
        openHref && settledLink ? (
          <div className={cardAnswersClass}>
            <Button
              data-action="open"
              shape="pill"
              className={cardAnswerClass("primary", 1)}
              render={<a href={openHref} target="_blank" rel="noreferrer" />}
              nativeButton={false}
            >
              {settledLink.label}
            </Button>
          </div>
        ) : (
          <div className="pb-3" />
        )
      ) : props.kind === "email" ? (
        <div data-slot="draft-block-actions" className={emailFootClass}>
          {offlineNote ? <div className="basis-full">{offlineNote}</div> : null}
          {copy ? (
            <CopyButton
              value={copy}
              showLabel
              size="default"
              shape="pill"
              data-action="copy"
              className="px-2 pointer-coarse:h-9"
            />
          ) : (
            <MoreMenu
              busy={busy}
              copy={copyOf(props.value.body)}
              menuItems={props.menuItems}
              discardLabel={
                actions.includes("discard") ? (discardLabel ?? act.no) : null
              }
              discardOff={off}
              onDiscard={press("discard", onDiscard)}
            />
          )}
          {!copy && props.onSaveDraft && actions.includes("save") ? (
            <Button
              data-action="save-draft"
              shape="pill"
              variant="secondary"
              className="px-3.5 pointer-coarse:h-9"
              disabled={off}
              loading={pending === "draft" || pressed === "draft"}
              onClick={press("draft", props.onSaveDraft)}
            >
              Save as draft
            </Button>
          ) : null}
          {actions.includes("send") ? (
            <SendButton
              label={sendLabel}
              sendingLabel={sendingLabel}
              disabled={off || held}
              sending={sending}
              className="px-3.5 pointer-coarse:h-9"
              onClick={press("send", onSend)}
            />
          ) : null}
        </div>
      ) : (
        <div data-slot="draft-block-actions" className={cardAnswersClass}>
          {offlineNote}
          {copy ? (
            <CopyButton
              value={copy}
              showLabel
              size="default"
              shape="pill"
              data-action="copy"
              className="px-3.5 @max-sm/ask-card:h-11"
            />
          ) : actions.includes("discard") ? (
            <Button
              data-action="discard"
              shape="pill"
              variant="ghost"
              className={cardAnswerClass("decline", count)}
              disabled={off}
              loading={pending === "discard" || pressed === "discard"}
              onClick={press("discard", onDiscard)}
            >
              {discardLabel ?? act.no}
            </Button>
          ) : null}
          {actions.includes("send") ? (
            <SendButton
              label={sendLabel}
              sendingLabel={sendingLabel}
              disabled={off || held}
              sending={sending}
              className={
                copy
                  ? "px-4 @max-sm/ask-card:h-11"
                  : cardAnswerClass("primary", count)
              }
              onClick={press("send", onSend)}
            />
          ) : null}
        </div>
      )}
    </section>
  );
}

/** An email's last row: More at its left edge, the yes at its right. */
const emailFootClass =
  "flex min-w-0 flex-wrap items-center justify-end gap-2 px-4 pt-2 pb-3.5";

/** An email's More: the host's items ("Open in Gmail"), Copy, then the no. */
function MoreMenu({
  busy,
  copy,
  menuItems,
  discardLabel,
  discardOff,
  onDiscard,
}: {
  busy: boolean;
  copy: string;
  menuItems?: React.ReactNode;
  /** `null` where there is no such answer. */
  discardLabel: string | null;
  discardOff: boolean;
  onDiscard: () => void;
}) {
  const { announce, Announcer } = useAnnouncer();
  if (menuItems == null && !copy && discardLabel === null) return null;
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              data-action="more"
              shape="pill"
              variant="secondary"
              disabled={busy}
              className="me-auto px-3.5 pointer-coarse:h-9"
            />
          }
        >
          More
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {menuItems}
          {copy ? (
            <DropdownMenuItem
              data-action="copy"
              onClick={() => {
                // A refused write (no permission) stays quiet, as `CopyButton`'s does.
                navigator.clipboard.writeText(copy).then(
                  () => announce("Copied"),
                  () => undefined,
                );
              }}
            >
              <Copy aria-hidden="true" />
              Copy
            </DropdownMenuItem>
          ) : null}
          {discardLabel !== null ? (
            <DropdownMenuItem
              data-action="discard"
              disabled={discardOff}
              onClick={onDiscard}
            >
              <X aria-hidden="true" />
              {discardLabel}
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
      <Announcer />
    </>
  );
}

/** The act a card asks for: its title, its yes and its no. */
function actOf(props: Exclude<DraftBlockProps, { kind: "message" }>): {
  title: string;
  send: string;
  no: string;
} {
  const no = "Don't send";
  if (props.kind === "event")
    return { title: "Send this invitation?", send: "Send", no };
  if (props.kind === "slack") {
    const place = placeOf(props);
    return place?.startsWith("#")
      ? { title: `Post in ${place}?`, send: "Post", no: "Don't post" }
      : {
          title: place ? `Send to ${place}?` : "Send this message?",
          send: "Send",
          no,
        };
  }
  const count =
    props.kind === "emails"
      ? props.value.filter((email) => !email.leftOut).length
      : 1;
  return count > 1
    ? {
        title: `Send these ${count} emails?`,
        send: count === 2 ? "Send both" : `Send all ${count}`,
        no,
      }
    : { title: "Send this email?", send: "Send", no };
}

/** Where a Slack draft goes, in words; `null` before one is picked or while it is a gap. */
function placeOf({
  value,
  destinations,
}: {
  value: SlackDraft;
  destinations?: readonly DraftOption[];
}): string | null {
  if (!value.to || ANCHOR.test(value.to)) return null;
  return destinations?.find((d) => d.value === value.to)?.label ?? value.to;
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
  className,
}: {
  sending: boolean;
  label: string;
  sendingLabel: string;
  disabled: boolean;
  onClick: () => void;
  variant?: "ghost";
  className?: string;
}) {
  return (
    <Button
      data-action="send"
      size={variant ? "sm" : undefined}
      shape={variant ? undefined : "pill"}
      className={className}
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
            <Button
              data-action="edit"
              variant={href ? "outline" : "default"}
              aria-pressed={editing}
              onClick={() => setEditing((on) => !on)}
            >
              {editing ? "Done" : "Edit"}
            </Button>
            {href ? (
              <Button
                data-action="open"
                render={<a href={href} target="_blank" rel="noreferrer" />}
                nativeButton={false}
              >
                {meta.open}
              </Button>
            ) : null}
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
        // A row of chips by its plus, not by the first one's ✕.
        (
          host.querySelector<HTMLElement>('[data-action="add-address"]') ??
          host.querySelector<HTMLElement>(
            'input, textarea, button, [contenteditable="true"], [tabindex="0"]',
          )
        )?.focus(),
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
  read,
}: {
  text: string;
  onText: (text: string) => void;
  field: DraftFieldId;
  label: string;
  shared: FieldShared;
  /** The editor, given a flag to take focus as it mounts (after the placeholders are written in). */
  editor: (focus: boolean) => React.ReactNode;
  /** The text where it can't be changed. */
  read: (text: string) => React.ReactNode;
}) {
  const [focusNext, setFocusNext] = React.useState(false);
  const canEdit = shared.mayEditField(field);
  if (ANCHOR.test(text))
    return (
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
  return <>{canEdit ? editor(focusNext) : read(shared.shown(text))}</>;
}

/** The words' editor, as tall as they are; it takes focus when asked as it mounts. */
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
    <TextEdit
      handleRef={ref}
      format="markdown"
      aria-label={label}
      value={value}
      onValueChange={onValueChange}
      minHeight={minHeight}
    />
  );
}

/**
 * The words themselves, each line break kept, since that is how they are sent. While they are edited
 * a light outline stands round them; nothing moves.
 */
function Words({ children }: { children: React.ReactNode }) {
  return (
    <div
      data-slot="draft-block-body"
      className="mx-1.75 my-0.75 min-w-0 rounded-item border border-transparent px-2 py-2 text-sm leading-5.5 focus-within:border-input-focus pointer-coarse:text-base pointer-coarse:leading-6 [&_:is(p,li)]:leading-5.5 [&_:is(p,li)]:whitespace-pre-wrap pointer-coarse:[&_:is(p,li)]:text-base pointer-coarse:[&_:is(p,li)]:leading-6 [&_p:not(:first-child)]:mt-2.5"
    >
      {children}
    </div>
  );
}

/** Words nobody can change here, as the characters they are: a blank line starts a paragraph. */
const ReadWords = ({ text }: { text: string }) => (
  <>
    {text.split(/\n{2,}/).map((words, index) => (
      <p key={index} className="wrap-break-word">
        {words}
      </p>
    ))}
  </>
);

/** One line of plain words (a subject, an event's name, a place), typed where it stands. */
function PlainField({
  label,
  value,
  onValueChange,
  mayEdit,
  placeholder,
  strong = false,
}: {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  mayEdit: boolean;
  placeholder: string;
  strong?: boolean;
}) {
  const weight = strong ? "font-medium" : undefined;
  if (!mayEdit)
    return (
      <span className={cn("wrap-break-word", weight)}>
        {value || placeholder}
      </span>
    );
  return (
    <Textarea
      variant="ghost"
      submitOnEnter
      rows={1}
      aria-label={label}
      placeholder={placeholder}
      value={value}
      // One line, whatever is pasted: a subject is a mail header.
      onChange={(event) =>
        onValueChange(event.currentTarget.value.replace(/\s*\n\s*/g, " "))
      }
      className={cn(
        "block text-sm pointer-coarse:text-base",
        bareField,
        weight,
      )}
    />
  );
}

/** The channel or person, itself the control that changes it where the reader may and there is another. */
function SlackPlace({
  value,
  onChange,
  destinations,
  className,
  ...shared
}: Pick<
  Extract<DraftBlockProps, { kind: "slack" }>,
  "value" | "onChange" | "destinations"
> &
  FieldShared & { className?: string }) {
  const { to } = value;
  if (to && ANCHOR.test(to))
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
  if (
    !shared.mayEditField("channel") ||
    !destinations?.some((d) => d.value !== to)
  )
    return <>{placeOf({ value, destinations })}</>;
  return (
    <Select
      items={destinations as DraftOption[]}
      value={to}
      onValueChange={(next) =>
        onChange({ ...value, to: next as string | null })
      }
    >
      <SelectTrigger
        aria-label="Channel or person"
        variant="ghost"
        size="sm"
        className={cn(
          "-mx-1 h-6 w-auto min-w-0 px-1 [&>svg]:hidden",
          className,
        )}
      >
        <SelectValue placeholder="a channel or person" />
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

/** "Post in #sales?": the place in the title is itself the control that changes it. */
function SlackTitle(
  props: Extract<DraftBlockProps, { kind: "slack" }> & FieldShared,
) {
  const { value, destinations, mayEditField } = props;
  const place = placeOf(props);
  const gap = value.to && ANCHOR.test(value.to);
  if (
    !gap &&
    (!mayEditField("channel") ||
      !destinations?.some((d) => d.value !== value.to))
  )
    return <>{actOf(props).title}</>;
  return (
    <span className="flex min-w-0 flex-wrap items-baseline gap-x-1">
      {place && !place.startsWith("#") ? "Send to" : "Post in"}
      <span className="flex min-w-0 items-baseline">
        <SlackPlace
          {...props}
          className={cn("font-semibold pointer-coarse:text-base", chatType)}
        />
        {gap ? null : "?"}
      </span>
    </span>
  );
}

/** What stands beside the app's logo on an email: its subject, typed there. */
function EmailSubject({
  value,
  onChange,
  ...shared
}: Extract<DraftBlockProps, { kind: "email" }> & FieldShared) {
  const set = (subject: string) => onChange({ ...value, subject });
  return (
    <TextField
      text={value.subject}
      onText={set}
      field="subject"
      label="Subject"
      shared={shared}
      read={(text) => (
        <span className="wrap-break-word">{text || "No subject"}</span>
      )}
      editor={(focus) => (
        <Textarea
          variant="ghost"
          submitOnEnter
          rows={1}
          aria-label="Subject"
          autoFocus={focus}
          placeholder="No subject"
          value={value.subject}
          // One line, whatever is pasted: a subject is a mail header.
          onChange={(event) =>
            set(event.currentTarget.value.replace(/\s*\n\s*/g, " "))
          }
          className={cn(
            "block w-full font-semibold pointer-coarse:text-base",
            chatType,
          )}
        />
      )}
    />
  );
}

const COPIES = [
  ["cc", "Cc"],
  ["bcc", "Bcc"],
] as const;

function EmailFields({
  value,
  onChange,
  accounts,
  people,
  names,
  settled = false,
  clip = false,
  ...shared
}: Extract<DraftBlockProps, { kind: "email" }> &
  FieldShared & {
    /** It went: nothing here changes any more. */
    settled?: boolean;
    /** The words fade out after a few lines. */
    clip?: boolean;
  }) {
  const { mayEditField } = shared;
  const set = (patch: Partial<EmailDraft>) => onChange({ ...value, ...patch });
  // Asked for with "+ Cc" or "+ Bcc": the row shows while still empty.
  const [asked, setAsked] = React.useState<readonly string[]>([]);
  const shows = (field: "cc" | "bcc") =>
    value[field].length > 0 || (asked.includes(field) && mayEditField(field));
  const missing = COPIES.filter(
    ([field]) => mayEditField(field) && !shows(field),
  );
  const toShows = value.to.length > 0 || mayEditField("to");
  const host = shows("cc") ? "cc" : toShows ? "to" : null;
  const addCopies = missing.length ? (
    <span
      className={cn(
        "flex gap-1.5 @max-sm/ask-card:basis-full",
        host && "@sm/ask-card:ms-auto",
      )}
    >
      {missing.map(([field, label]) => (
        <Button
          key={field}
          variant="outline"
          size="sm"
          shape="pill"
          data-action={`add-${field}`}
          aria-label={`Add ${label}`}
          onClick={() => setAsked((was) => [...was, field])}
          className={cn(chipButton, "text-muted-foreground")}
        >
          <Plus aria-hidden="true" className="size-3" />
          {label}
        </Button>
      ))}
    </span>
  ) : null;
  const addressRow = (field: "to" | "cc" | "bcc", label: string) => {
    const list = value[field];
    const may = mayEditField(field);
    const end = host === field ? addCopies : null;
    // The same `Field` in both, so the focus the words had can go to what takes their place.
    if (list.some((address) => ANCHOR.test(address)))
      return (
        <Field label={label}>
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
          {end ? <div className="pt-1.5">{end}</div> : null}
        </Field>
      );
    if (field === "to" ? !toShows : !shows(field)) return null;
    return (
      <Field label={label} chips>
        <AddressChips
          label={label}
          value={list}
          onValueChange={
            may
              ? (next) => {
                  // The row stays while it is being changed, its last address taken out included.
                  setAsked((was) => [...was, field]);
                  set({ [field]: next });
                }
              : undefined
          }
          people={people}
          names={names}
          startAdding={field !== "to" && !list.length}
          end={end}
        />
      </Field>
    );
  };
  const from = value.from;
  const fromLabel = accountLabel(accounts, from);
  return (
    <>
      <div className="px-4 pb-1.5">
        {addressRow("to", "To")}
        {addressRow("cc", "Cc")}
        {addressRow("bcc", "Bcc")}
        {host ? null : addCopies ? <Field label="">{addCopies}</Field> : null}
        {from && ANCHOR.test(from) ? (
          <Field label="From">
            <AnchoredWords
              refocus
              text={from}
              field="from"
              label="From"
              shared={shared}
              onOpen={() =>
                set({
                  from: bakePlaceholders(from, "from", shared.placeholders),
                })
              }
            />
          </Field>
        ) : mayEditField("from") &&
          accounts?.some((account) => account.value !== from) ? (
          <Field label="From" chips>
            <Select
              items={accounts as DraftOption[]}
              value={from}
              onValueChange={(next) => set({ from: next as string | null })}
            >
              <SelectTrigger
                aria-label="From"
                variant="ghost"
                size="sm"
                className="flex h-7 w-auto max-w-full min-w-0 gap-1.5 rounded-capsule bg-foreground/5 px-2.5 text-small hover:bg-foreground/8 [&_svg]:size-3"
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
          <Field label="From" chips>
            <Chip variant="value" className="rounded-capsule">
              <span className="min-w-0 truncate">{fromLabel}</span>
            </Chip>
          </Field>
        ) : null}
      </div>
      <Rule />
      {settled ? (
        <Words>
          <Fade on={clip}>
            <ReadWords
              text={shared.shown(
                bakePlaceholders(value.body, "body", shared.placeholders),
              )}
            />
          </Fade>
        </Words>
      ) : (
        <Words>
          <TextField
            text={value.body}
            onText={(body) => set({ body })}
            field="body"
            label="Body"
            shared={shared}
            read={(text) => <ReadWords text={text} />}
            editor={(focus) => (
              <BodyEditor
                label="Body"
                value={value.body}
                onValueChange={(body) => set({ body })}
                focus={focus}
                minHeight={44}
              />
            )}
          />
        </Words>
      )}
    </>
  );
}

/** A sent email's words in a wide card: past three lines they fade out, since its link opens it whole. */
function Fade({ on, children }: { on: boolean; children: React.ReactNode }) {
  const box = React.useRef<HTMLDivElement>(null);
  const [over, setOver] = React.useState(false);
  React.useLayoutEffect(() => {
    const node = box.current;
    if (!node || !on) return;
    const measure = () => setOver(node.scrollHeight > node.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [on]);
  return (
    <div
      ref={box}
      data-slot="draft-block-fade"
      data-clipped={on && over ? "" : undefined}
      className={cn(
        "min-w-0",
        on && "overflow-hidden @sm/ask-card:max-h-18",
        on && over && "mask-b-from-40% mask-b-to-100%",
      )}
    >
      {children}
    </div>
  );
}

const accountLabel = (
  accounts: readonly DraftOption[] | undefined,
  from: string | null | undefined,
) => accounts?.find((account) => account.value === from)?.label ?? from;

/** Several emails in one card: a row each, which opens in place to be read, edited or left out. */
function SeveralEmails({
  value,
  onChange,
  accounts,
  names,
  mayEdit,
  mayWrite,
}: Extract<DraftBlockProps, { kind: "emails" }> & {
  mayEdit: boolean;
  mayWrite: boolean;
}) {
  const shownText = useShownText();
  const [open, setOpen] = React.useState<string | null>(null);
  const baseId = React.useId();
  const set = (id: string, patch: Partial<EmailDraftItem>) =>
    onChange(
      value.map((email) => (email.id === id ? { ...email, ...patch } : email)),
    );
  const from = accountLabel(accounts, value[0]?.from);
  const oneSender = value.every((email) => email.from === value[0]?.from);
  // The email just left out or put back: its new button takes the focus the old one had.
  const moved = React.useRef<string | null>(null);
  const leave = (id: string, leftOut: boolean) => {
    moved.current = id;
    set(id, { leftOut });
  };
  const takesFocus = (id: string) => (node: HTMLElement | null) => {
    if (!node || moved.current !== id) return;
    moved.current = null;
    node.focus();
  };
  return (
    <>
      {from && oneSender ? (
        <div className="px-4 pb-2">
          <Field label="From">
            <span className="block truncate">{from}</span>
          </Field>
        </div>
      ) : null}
      <ul>
        {value.map((email) => {
          const first = email.to[0] ?? "";
          const who = names?.[first] ?? first;
          const bodyId = `${baseId}-${email.id}`;
          const opened = open === email.id && !email.leftOut;
          // Who else gets it, and who it is from where they differ: never only behind the row.
          const also = [
            oneSender ? null : (["From", [email.from ?? ""]] as const),
            ["Cc", email.cc] as const,
            ["Bcc", email.bcc] as const,
          ].filter((line) => line?.[1].some(Boolean));
          return (
            <li
              key={email.id}
              data-slot="draft-block-email"
              data-left-out={email.leftOut ? "" : undefined}
            >
              <Rule />
              {email.leftOut ? (
                <div className="flex min-h-12 items-center gap-3 py-2 ps-4 pe-2 text-sm text-muted-foreground">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{who}</span>
                    <span className="block">Left out</span>
                  </span>
                  {mayEdit ? (
                    <Button
                      ref={takesFocus(email.id)}
                      variant="ghost"
                      size="sm"
                      data-action="put-back"
                      onClick={() => leave(email.id, false)}
                      className="font-normal text-foreground pointer-coarse:h-8 pointer-coarse:rounded-full pointer-coarse:bg-secondary pointer-coarse:px-3.5 pointer-coarse:text-sm"
                    >
                      Put back
                      <span className="sr-only"> the email to {who}</span>
                    </Button>
                  ) : null}
                </div>
              ) : (
                <Button
                  ref={takesFocus(email.id)}
                  variant="ghost"
                  data-disclosure=""
                  aria-expanded={opened}
                  aria-controls={opened ? bodyId : undefined}
                  onClick={() => setOpen(opened ? null : email.id)}
                  className="h-auto min-h-12 w-full min-w-0 justify-start gap-3 rounded-none border-0 px-4 py-2 text-start font-normal whitespace-normal aria-expanded:bg-transparent pointer-coarse:text-chat"
                >
                  <span className="min-w-0 flex-1">
                    <Recipients value={email.to} names={names} />
                    {also.map((line) => (
                      <span
                        key={line![0]}
                        className="block wrap-anywhere text-muted-foreground"
                      >
                        {line![0]}{" "}
                        {line![1]
                          .map((address) =>
                            line![0] === "From"
                              ? accountLabel(accounts, address)
                              : address,
                          )
                          .join(", ")}
                      </span>
                    ))}
                    <span
                      className={cn(
                        "block truncate",
                        opened ? "font-medium" : "text-muted-foreground",
                      )}
                    >
                      {email.subject || "No subject"}
                    </span>
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    data-icon-tone=""
                    className={cn(
                      "size-4 shrink-0 text-muted-foreground transition-transform duration-state ease-standard rtl:rotate-180",
                      opened && "rotate-90 rtl:rotate-90",
                    )}
                  />
                </Button>
              )}
              {opened ? (
                <div id={bodyId} className="-mt-2">
                  <Words>
                    {mayWrite ? (
                      <BodyEditor
                        label={`Email to ${who}`}
                        value={email.body}
                        onValueChange={(body) => set(email.id, { body })}
                        focus={false}
                        minHeight={44}
                      />
                    ) : (
                      <ReadWords text={shownText(email.body)} />
                    )}
                  </Words>
                  {mayEdit ? (
                    <div className="px-2 pb-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        data-action="leave-out"
                        onClick={() => leave(email.id, true)}
                        className="font-normal text-muted-foreground"
                      >
                        Leave this one out
                      </Button>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
      <Rule />
    </>
  );
}

function SlackFields({
  value,
  onChange,
  destinations,
  madeBy,
  placeShown,
  ...shared
}: Extract<DraftBlockProps, { kind: "slack" }> &
  FieldShared & {
    /** The title says something else, so a row says where it goes. */
    placeShown: boolean;
  }) {
  const set = (text: string) => onChange({ ...value, text });
  return (
    <>
      {madeBy || placeShown ? (
        <div className="px-4 pb-2">
          {placeShown ? (
            <Field label="To">
              <SlackPlace
                {...shared}
                value={value}
                onChange={onChange}
                destinations={destinations}
              />
            </Field>
          ) : null}
          {madeBy ? (
            <Field label="From">
              <span className="block truncate">{madeBy.name}</span>
            </Field>
          ) : null}
        </div>
      ) : null}
      <Rule />
      <Words>
        <TextField
          text={value.text}
          onText={set}
          field="body"
          label="Message"
          shared={shared}
          read={(text) => <ReadWords text={text} />}
          editor={(focus) => (
            <BodyEditor
              label="Message"
              value={value.text}
              onValueChange={set}
              focus={focus}
              minHeight={44}
            />
          )}
        />
      </Words>
    </>
  );
}

function EventFields({
  value,
  onChange,
  people,
  names,
  whenNote,
  mayEdit,
}: Extract<DraftBlockProps, { kind: "event" }> & { mayEdit: boolean }) {
  const set = (patch: Partial<EventDraft>) => onChange({ ...value, ...patch });
  const toDate = (iso: string | null) => (iso ? new Date(iso) : undefined);
  const [timing, setTiming] = React.useState(false);
  // The pickers stay once one is used, so a day picked doesn't take the time's away.
  const time = (patch: Partial<EventDraft>) => {
    setTiming(true);
    set(patch);
  };
  const pressedWhen = React.useRef(false);
  const when = useWhen(value.start, value.end);
  return (
    <>
      <div className="px-4 pb-2">
        <Field label="Event">
          <PlainField
            strong
            mayEdit={mayEdit}
            label="Event"
            placeholder="New event"
            value={value.title}
            onValueChange={(title) => set({ title })}
          />
        </Field>
        <Field label="When">
          {mayEdit && (timing || !when) ? (
            <div className="flex min-w-0 flex-col gap-1.5">
              <DateTimePicker
                ref={(node: HTMLElement | null) => {
                  if (!node || !pressedWhen.current) return;
                  pressedWhen.current = false;
                  node.focus();
                }}
                aria-label="Starts"
                value={toDate(value.start)}
                onValueChange={(date) =>
                  time({ start: date?.toISOString() ?? null })
                }
              />
              <DateTimePicker
                aria-label="Ends"
                value={toDate(value.end)}
                onValueChange={(date) =>
                  time({ end: date?.toISOString() ?? null })
                }
              />
            </div>
          ) : mayEdit ? (
            <Button
              variant="ghost"
              data-action="edit-field"
              className={pressable}
              onClick={() => {
                pressedWhen.current = true;
                setTiming(true);
              }}
            >
              <span className="sr-only">Edit When:</span>
              {when}
            </Button>
          ) : (
            when
          )}
          {whenNote != null ? (
            <span className={cn("block text-tag-orange-text", smallType)}>
              {whenNote}
            </span>
          ) : null}
        </Field>
        {mayEdit || value.guests.length ? (
          <Field label="Guests" chips>
            <AddressChips
              label="Guests"
              value={value.guests}
              onValueChange={mayEdit ? (guests) => set({ guests }) : undefined}
              people={people}
              names={names}
            />
          </Field>
        ) : null}
        {mayEdit || value.location ? (
          <Field label="Where">
            <PlainField
              mayEdit={mayEdit}
              label="Where"
              placeholder="Add a place"
              value={value.location}
              onValueChange={(location) => set({ location })}
            />
          </Field>
        ) : null}
      </div>
      {mayEdit || value.description ? (
        <>
          <Rule />
          <Words>
            {mayEdit ? (
              <Textarea
                variant="ghost"
                rows={1}
                aria-label="Description"
                placeholder="Add a description"
                value={value.description}
                onChange={(event) =>
                  set({ description: event.currentTarget.value })
                }
                className="block leading-5.5"
              />
            ) : (
              <div className="whitespace-pre-wrap wrap-break-word">
                {value.description}
              </div>
            )}
          </Words>
        </>
      ) : null}
    </>
  );
}

/** "Tuesday, 5 January, 11:00 to 11:45", in the reader's zone and clock. */
function useWhen(start: string | null, end: string | null): string | null {
  const timeZone = useTimeZone();
  const dateFormat = useDateFormat();
  const now = useDateTimeNow();
  if (!start) return null;
  // The weekday settles the year for a date near today, so only a far one names it.
  const near = !now || Math.abs(dayDelta(start, { timeZone, now })) < 180;
  const options = { timeZone, dateFormat, now: near ? start : now };
  const from = `${formatLongDate(start, options)}, ${formatTimeOfDay(start, options)}`;
  if (!end) return from;
  return dayDelta(end, { ...options, now: start }) === 0
    ? `${from} to ${formatTimeOfDay(end, options)}`
    : `${from} to ${formatLongDate(end, options)}, ${formatTimeOfDay(end, options)}`;
}

export { DraftBlock };
