"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  DraftBlock,
  type EmailDraft,
  type EventDraft,
  type SlackDraft,
} from "@/components/ui/draft-block";

const scout = {
  id: null,
  name: "Scout",
  face: null,
  status: "active" as const,
};
const noop = () => {};

/** An email the agent drafted, edited in place: Send, Save as draft, Discard. */
export function draftBlock(): ReactNode {
  const [value, setValue] = useState<EmailDraft>({
    to: ["priya@marriott.example"],
    cc: [],
    bcc: [],
    from: "mk@vegastack.example",
    subject: "Lobby lighting quote",
    body: "Hi Priya,\n\nAttached is the quote for the lobby: 24 downlights and 6 pendants.\n\nThanks",
  });
  return (
    <Wrapper className="items-start">
      <DraftBlock
        className="w-full max-w-160"
        kind="email"
        value={value}
        onChange={setValue}
        accounts={[
          { value: "mk@vegastack.example", label: "mk@vegastack.example" },
        ]}
        madeBy={scout}
        onSend={noop}
        onSaveDraft={noop}
        onDiscard={noop}
      />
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

/** Settled lines: sent, kept here with Edit and Send, and discarded; offline holds the buttons. */
export function draftBlockStates(): ReactNode {
  const slack: SlackDraft = { to: "sales", text: "Done." };
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <DraftBlock
        kind="slack"
        value={slack}
        onChange={noop}
        state="sent"
        settledLine="Sent in #sales · 2:04 PM"
        onSend={noop}
        onSaveDraft={noop}
        onDiscard={noop}
      />
      <DraftBlock
        kind="slack"
        value={slack}
        onChange={noop}
        state="kept"
        onSend={noop}
        onSaveDraft={noop}
        onDiscard={noop}
        onReopen={noop}
      />
      <DraftBlock
        kind="slack"
        value={slack}
        onChange={noop}
        state="discarded"
        onSend={noop}
        onSaveDraft={noop}
        onDiscard={noop}
      />
      <DraftBlock
        kind="slack"
        value={slack}
        onChange={noop}
        destinations={[{ value: "sales", label: "#sales" }]}
        offline
        onSend={noop}
        onSaveDraft={noop}
        onDiscard={noop}
      />
    </Wrapper>
  );
}
