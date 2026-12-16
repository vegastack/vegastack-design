// @vegastack draft-block@0.174.0 sha256-KNHtq0HuEFKMzdGhuMKw5Jl1hWAFZzBdemA0YXWaX4U=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { UserPlus } from "lucide-react";

import type { Agent } from "@/components/ui/person-hover-card";
import { Button } from "@/components/ui/button";
import { ChipInput } from "@/components/ui/chip-input";
import { ConnectionIcon } from "@/components/ui/connection-icon";
import { DateTimePicker } from "@/components/ui/date-picker";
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
import { TextEdit } from "@/components/ui/text-edit";
import { Textarea } from "@/components/ui/textarea";
import { ThreadBlock } from "@/components/ui/thread-block";
import { useShownText } from "@/components/ui/inline-chip";
import { formatDateRange, formatDateTime } from "@/lib/date-time";

/* ------------------------------------------------------------------------------------------------
 * DraftBlock — something an agent drafted for the person to send: an email, a Slack message or a
 * calendar event, editable in place. Send, Save as draft, Discard, in that order; sending is the
 * permission, so no request card stands beside it. Once acted on it settles into one line the
 * server wrote ("Sent to Priya · 14:02").
 * ----------------------------------------------------------------------------------------------*/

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

interface DraftBlockBase extends Omit<
  React.HTMLAttributes<HTMLElement>,
  "title" | "onChange"
> {
  /** Where it stands. @default "editing" */
  state?: DraftState;
  /** The settled line the server wrote ("Sent to Priya · 14:02"), for `sent`, `saved`, `kept` and `discarded`. @default undefined */
  settledLine?: React.ReactNode;
  /** Sends it. */
  onSend: () => void;
  /** Saves it as a draft (in Gmail, or kept here). */
  onSaveDraft: () => void;
  /** Throws it away. */
  onDiscard: () => void;
  /** Opens a draft kept here for editing again (Edit on its settled line). @default undefined */
  onReopen?: () => void;
  /** No connection: the buttons are off and "Needs a connection" shows beside them. @default false */
  offline?: boolean;
  /** Which button's action is on its way. @default undefined */
  pending?: "send" | "draft" | "discard";
  /** Why it didn't go through: a line under the fields, which stay. @default undefined */
  error?: React.ReactNode;
  /** The app's key for the header's logo (`ConnectionIcon`). @default "gmail", "slack" or "google_calendar" by `kind` */
  connectionKey?: string;
  /** The agent that drafted it, named in the header. @default undefined */
  madeBy?: Agent | null;
}

/** Props accepted by `DraftBlock`: one shape per `kind`. */
export type DraftBlockProps =
  | (DraftBlockBase & {
      kind: "email";
      value: EmailDraft;
      onChange: (value: EmailDraft) => void;
      /** The accounts it can send from. @default undefined */
      accounts?: readonly DraftOption[];
      /** Finds people to add by name; their address joins To, Cc or Bcc. Free addresses always type in. @default undefined */
      people?: PeoplePickerSearch;
    })
  | (DraftBlockBase & {
      kind: "slack";
      value: SlackDraft;
      onChange: (value: SlackDraft) => void;
      /** The channels and people it can go to. @default undefined */
      destinations?: readonly DraftOption[];
    })
  | (DraftBlockBase & {
      kind: "event";
      value: EventDraft;
      onChange: (value: EventDraft) => void;
      /** Finds people to invite by name; their address joins Guests. Free addresses always type in. @default undefined */
      people?: PeoplePickerSearch;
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
const SETTLED_DEFAULT: Partial<Record<DraftState, string>> = {
  sent: "Sent",
  saved: "Saved as a draft",
  kept: "Kept as a draft here",
  discarded: "Discarded",
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const validEmail = (chip: string) =>
  EMAIL.test(chip) ? null : "Enter an address like name@example.com";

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

/** A field read back as text, for a reader who can't send. */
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
 * A draft from an agent — an email (To, Cc, Bcc, From, Subject, Body), a Slack message (where to,
 * the message) or a calendar event (title, start and end, guests, location, description) — edited in
 * place, with Send, Save as draft and Discard. While it sends it is `aria-busy`; offline the
 * buttons are off with "Needs a connection"; a failure leaves the fields with a line under them.
 * Sent, saved, kept or discarded, it settles into the server's line; one kept here offers Edit and
 * Send again. A reader who can't send sees the fields as text.
 *
 * @example
 * <DraftBlock kind="email" value={draft} onChange={setDraft} accounts={accounts}
 *   onSend={send} onSaveDraft={save} onDiscard={discard} madeBy={scout} />
 */
function DraftBlock(props: DraftBlockProps) {
  const {
    kind,
    state = "editing",
    settledLine,
    onSend,
    onSaveDraft,
    onDiscard,
    onReopen,
    offline = false,
    pending,
    error,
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
  // The read-only body and message are the person's Markdown: shown with their mentions as the
  // reader may see them (a restricted one as its kind), never stored labels or ids.
  const shownText = useShownText();
  const icon = (
    <ConnectionIcon connectionKey={connectionKey ?? KIND_APP[kind]} />
  );
  const settled =
    state === "sent" ||
    state === "saved" ||
    state === "kept" ||
    state === "discarded";

  const readOnly = state === "read-only";
  const sending = state === "sending" || pending === "send";
  const busy = sending || pending !== undefined;
  const off = busy || offline;

  if (settled) {
    return (
      <ThreadBlock
        data-kind={kind}
        data-draft-state={state}
        state="settled"
        settledStatus={state === "discarded" ? "declined" : "done"}
        settledLine={settledLine ?? SETTLED_DEFAULT[state]}
        aria-busy={(state === "kept" && sending) || undefined}
        settledActions={
          state === "kept" ? (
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
              <Button
                data-action="send"
                variant="ghost"
                size="xs"
                disabled={off}
                loading={sending}
                onClick={onSend}
              >
                Send
              </Button>
              {offline ? (
                <span
                  data-slot="draft-block-offline"
                  className="text-xs text-muted-foreground"
                >
                  Needs a connection
                </span>
              ) : null}
              {error ? (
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
        className={className}
        {...blockProps}
      />
    );
  }

  return (
    <ThreadBlock
      data-kind={kind}
      data-draft-state={state}
      aria-busy={sending || undefined}
      icon={icon}
      title={
        kind === "email"
          ? props.value.subject || "No subject"
          : kind === "event"
            ? props.value.title || "New event"
            : "Message"
      }
      kindLabel={KIND_LABEL[kind]}
      madeBy={madeBy}
      className={cn("@container/draft-block", className)}
      actions={
        readOnly ? undefined : (
          <>
            <Button
              data-action="send"
              disabled={off}
              loading={sending}
              onClick={onSend}
            >
              Send
            </Button>
            <Button
              data-action="draft"
              variant="outline"
              disabled={off}
              loading={pending === "draft"}
              onClick={onSaveDraft}
            >
              Save as draft
            </Button>
            <Button
              data-action="discard"
              variant="ghost"
              disabled={off}
              loading={pending === "discard"}
              onClick={onDiscard}
            >
              Discard
            </Button>
            {offline ? (
              <span
                data-slot="draft-block-offline"
                className="text-xs text-muted-foreground"
              >
                Needs a connection
              </span>
            ) : null}
          </>
        )
      }
      {...blockProps}
    >
      {readOnly ? (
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
              <ReadRow label="Body" value={shownText(props.value.body)} />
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
              <ReadRow label="Message" value={shownText(props.value.text)} />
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
        </dl>
      ) : (
        <div
          data-slot="draft-block-fields"
          className="flex flex-col gap-2"
          // Fields stay editable while it sends; the buttons hold.
        >
          {props.kind === "email" ? (
            <EmailFields id={id} {...props} />
          ) : props.kind === "slack" ? (
            <SlackFields id={id} {...props} />
          ) : (
            <EventFields id={id} {...props} />
          )}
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
      )}
    </ThreadBlock>
  );
}

function EmailFields({
  id,
  value,
  onChange,
  accounts,
  people,
}: Extract<DraftBlockProps, { kind: "email" }> & { id: string }) {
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
      <TextEdit
        format="markdown"
        aria-label="Body"
        value={value.body}
        onValueChange={(body) => set({ body })}
        minHeight={96}
        maxHeight={320}
      />
    </>
  );
}

function SlackFields({
  id,
  value,
  onChange,
  destinations,
}: Extract<DraftBlockProps, { kind: "slack" }> & { id: string }) {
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
      <TextEdit
        format="markdown"
        aria-label="Message"
        value={value.text}
        onValueChange={(text) => set({ text })}
        minHeight={72}
        maxHeight={320}
      />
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
