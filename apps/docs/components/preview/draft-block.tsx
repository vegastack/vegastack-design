"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  DraftBlock,
  type DraftState,
  type EmailDraft,
  type EventDraft,
  type MessageDraft,
  type SlackDraft,
} from "@/components/ui/draft-block";
import { Button } from "@/components/ui/button";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

const scout = {
  id: null,
  name: "Scout",
  face: null,
  status: "active" as const,
};
const noop = () => {};
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/**
 * An email the agent drafted, edited in place: Send, Save as draft, Don't send; Edit focuses the
 * body; Copy and ⋯ at the header's end; the files going with it. Send runs the bolt, then the card
 * folds into its line with "View in Gmail".
 */
export function draftBlock(): ReactNode {
  const [value, setValue] = useState<EmailDraft>({
    to: ["priya@marriott.example"],
    cc: [],
    bcc: [],
    from: "mk@vegastack.example",
    subject: "Lobby lighting quote",
    body: "Hi Priya,\n\nAttached is the quote for the lobby: 24 downlights and 6 pendants.\n\nThanks",
  });
  const [state, setState] = useState<DraftState>("editing");
  const send = async () => {
    setState("sending");
    await wait(1600);
    setState("sent");
  };
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <DraftBlock
        className="w-full max-w-160"
        kind="email"
        value={value}
        onChange={setValue}
        state={state}
        accounts={[
          { value: "mk@vegastack.example", label: "mk@vegastack.example" },
        ]}
        attachments={[
          {
            name: "Lobby quote.pdf",
            size: 482_133,
            mimeType: "application/pdf",
          },
          {
            name: "Fixture schedule.xlsx",
            size: 61_440,
            mimeType:
              "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          },
        ]}
        madeBy={scout}
        menuItems={<DropdownMenuItem>Open in Gmail</DropdownMenuItem>}
        settledLine="Sent to Priya · 2:04 PM"
        settledLink={{
          href: "https://mail.google.com/mail/#sent",
          label: "View in Gmail",
        }}
        onSend={send}
        onSaveDraft={noop}
        onDiscard={noop}
      />
      {state === "sent" ? (
        <Button
          variant="link"
          size="xs"
          className="self-start px-0"
          onClick={() => setState("editing")}
        >
          Show the draft again
        </Button>
      ) : null}
    </Wrapper>
  );
}

/** A Slack message, and a calendar event. */
export function draftBlockKinds(): ReactNode {
  const [slack, setSlack] = useState<SlackDraft>({
    to: "sales",
    text: "The weekly summary is up in the Sales sheet.",
  });
  const [event, setEvent] = useState<EventDraft>({
    title: "Pune site walk-through",
    start: null,
    end: null,
    guests: ["arjun@vegastack.example"],
    location: "Pune site office",
    description: "",
  });
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <DraftBlock
        kind="slack"
        value={slack}
        onChange={setSlack}
        destinations={[
          { value: "sales", label: "#sales" },
          { value: "ops", label: "#ops" },
        ]}
        onSend={noop}
        onSaveDraft={noop}
        onDiscard={noop}
      />
      <DraftBlock
        kind="event"
        value={event}
        onChange={setEvent}
        onSend={noop}
        onSaveDraft={noop}
        onDiscard={noop}
      />
    </Wrapper>
  );
}

const LONG =
  "Hi Priya, the lobby fixtures are confirmed.\n\nDownlights: 24, warm white, dimmable.\nPendants: 6, brass, 1.2 m drop.\nDelivery: Thursday morning, loading bay B.\nInstall: Friday from 9.\nSite contact: Arjun, on 98200 11111.\nThe revised quote is in your inbox. Thanks!";

/** Messages the person sends from their own app: a text, a WhatsApp message and a Teams message. */
export function draftBlockMessage(): ReactNode {
  const [sms, setSms] = useState<MessageDraft>({
    body: "Running 10 minutes late for the site walk. Start without me.",
  });
  const [whatsapp, setWhatsapp] = useState<MessageDraft>({ body: LONG });
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <DraftBlock
        kind="message"
        channel="sms"
        value={sms}
        onChange={setSms}
        to={{ name: "Arjun", number: "+91 98200 11111" }}
        openHref="sms:+919820011111"
        madeBy={scout}
      />
      <DraftBlock
        kind="message"
        channel="whatsapp"
        value={whatsapp}
        onChange={setWhatsapp}
        to={{ name: "Priya", number: "+91 98200 22222" }}
        openHref="https://wa.me/919820022222"
      />
      <DraftBlock
        kind="message"
        channel="teams"
        state="read-only"
        value={{ body: "The install crew is booked for Friday." }}
        onChange={noop}
        to={{ name: "Site team" }}
      />
    </Wrapper>
  );
}

/**
 * Sending (Send is the bolt), settled lines with a trailing link, kept here with Edit and Send, not
 * sent, offline, a failed send (its line and a neutral Alert), a send approved as written, and an
 * approver's logged edit.
 */
export function draftBlockStates(): ReactNode {
  const slack: SlackDraft = { to: "sales", text: "Weekly summary is up." };
  const destinations = [{ value: "sales", label: "#sales" }];
  const common = {
    kind: "slack" as const,
    value: slack,
    onChange: noop,
    destinations,
    onSend: noop,
    onSaveDraft: noop,
    onDiscard: noop,
  };
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <DraftBlock {...common} state="sending" />
      <DraftBlock
        {...common}
        state="sent"
        settledLine="Sent in #sales · 2:04 PM"
        settledLink={{
          href: "https://slack.com/app_redirect?channel=sales",
          label: "View in Slack",
        }}
      />
      <DraftBlock {...common} state="kept" onReopen={noop} />
      <DraftBlock {...common} state="discarded" />
      <DraftBlock {...common} offline />
      <DraftBlock
        {...common}
        state="error"
        settledLine="Not confirmed · 2:05 PM"
        settledLink={{
          href: "https://slack.com/app_redirect?channel=sales",
          label: "Check in Slack",
        }}
        error="Slack didn't confirm the message. Check #sales before sending it again."
      />
      <DraftBlock
        {...common}
        editable={false}
        value={{
          to: "sales",
          text: "Sent from the workspace's app, as the agent.",
        }}
      />
      <DraftBlock
        {...common}
        value={{ to: "sales", text: "The bot's weekly post." }}
        editNotice="You're editing a send from the workspace's app: your edits are logged."
      />
    </Wrapper>
  );
}
