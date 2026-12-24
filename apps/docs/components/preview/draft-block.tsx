"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  ExternalLink,
  MoreHorizontal,
  ReceiptText,
  Wrench,
  X,
} from "lucide-react";
import {
  DraftBlock,
  type DraftAttachment,
  type DraftPlaceholder,
  type DraftState,
  type EmailDraft,
  type EmailDraftItem,
  type EventDraft,
  type MessageDraft,
  type SlackDraft,
} from "@/components/ui/draft-block";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Pick, PickChoice, PickScale } from "@/components/ui/pick";

const scout = {
  id: null,
  name: "Scout",
  face: null,
  status: "active" as const,
};
const noop = () => {};
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

const PEOPLE = [
  { id: "omar", name: "Omar Shah", email: "omar@vegastack.example" },
  { id: "om", name: "Om Patel", email: "om@marriott.example" },
];
const findPeople = async (query: string) => ({
  items: PEOPLE.filter((person) =>
    person.name.toLowerCase().includes(query.toLowerCase()),
  ),
});
const openInGmail = (
  <DropdownMenuItem
    render={
      <a
        href="https://mail.google.com/mail/#drafts"
        target="_blank"
        rel="noreferrer"
      />
    }
  >
    <ExternalLink aria-hidden="true" />
    Open in Gmail
  </DropdownMenuItem>
);

/**
 * An email the agent drafted, whole: its subject at the top, who it goes to and from as chips, and
 * More, Save as draft and Send. Send runs the bolt; then the email stays, marked Sent.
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
          {
            value: "sales@vegastack.example",
            label: "sales@vegastack.example",
          },
        ]}
        people={findPeople}
        menuItems={openInGmail}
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
        settledLine="Sent, 2:04 PM"
        settledLink={{
          href: "https://mail.google.com/mail/#sent",
          label: "Open in Gmail",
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

/** A Slack message, and a calendar invitation with a note on its time. */
export function draftBlockKinds(): ReactNode {
  const [slack, setSlack] = useState<SlackDraft>({
    to: "sales",
    text: "The weekly summary is up in the Sales sheet.",
  });
  const [event, setEvent] = useState<EventDraft>({
    title: "Pune site walk-through",
    start: "2026-01-05T05:30:00.000Z",
    end: "2026-01-05T06:15:00.000Z",
    guests: ["arjun@vegastack.example"],
    location: "Pune site office",
    description: "We'll walk the lobby and settle the finish of the pendants.",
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
        madeBy={scout}
        onSend={noop}
        onDiscard={noop}
      />
      <DraftBlock
        kind="event"
        value={event}
        onChange={setEvent}
        names={{ "arjun@vegastack.example": "Arjun Rao" }}
        whenNote="Priya is busy from 11:30"
        onSend={noop}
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
 * sent, offline, a send that didn't go through (why, in red over the buttons, with Copy and Try again), one that may
 * have gone (its line and a neutral Alert), a send approved as written, an approver's logged edit,
 * and a draft that waits in the person's own mailbox.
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
      <DraftBlock {...common} error="Slack is not answering." />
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
      <DraftBlock
        kind="email"
        state="read-only"
        title="Draft in Gmail"
        value={HALO}
        onChange={noop}
        settledLink={{
          href: "https://mail.google.com/mail/#drafts",
          label: "Open in Gmail",
        }}
        onSend={noop}
        onDiscard={noop}
      />
    </Wrapper>
  );
}

/** A draft that goes later: its button says Schedule, and holds that width while it is on its way. */
export function draftBlockSchedule(): ReactNode {
  const common = {
    kind: "slack" as const,
    value: { to: "sales", text: "Weekly summary is up." },
    onChange: noop,
    destinations: [{ value: "sales", label: "#sales" }],
    sendLabel: "Schedule",
    sendingLabel: "Scheduling",
    onSend: noop,
    onDiscard: noop,
  };
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <DraftBlock {...common} />
      <DraftBlock {...common} state="sending" />
      <DraftBlock {...common} state="kept" onReopen={noop} />
    </Wrapper>
  );
}

/* ----------------------------------------------------------------- the design's thread states */

const HALO: EmailDraft = {
  to: ["rohit.jain@halohotels.in", "projects@halohotels.in"],
  cc: [],
  bcc: [],
  from: "mk@aster.in",
  subject: "Re: Revised quote Q-212 for Halo Pune",
  body: "Hi Rohit,\n\nThanks for the call yesterday. Attached is the revised quote for the Pune lobby and rooms, with 12% off the full order if we confirm by 31 Dec.\n\nBest,\nManoj",
};
const HALO_FILE = [
  {
    name: "Q-212 Halo Pune revised.pdf",
    size: 253_952,
    mimeType: "application/pdf",
  },
];
const ACCOUNTS = [{ value: "mk@aster.in", label: "mk@aster.in" }];

/** Several emails in one card: each opens to be read, edited or left out, and one press sends the rest. */
export function draftBlockSeveral(): ReactNode {
  const [emails, setEmails] = useState<EmailDraftItem[]>(() =>
    [
      ["priya@marriott.example", "Quote Q-207, lobby downlights"],
      ["rohit.jain@halohotels.in", "Quote Q-212, room fittings"],
      ["arjun@vegastack.example", "Quote Q-214, terrace bollards"],
    ].map(([to, subject], index) => ({
      id: String(index),
      to: [to!],
      cc: [],
      bcc: [],
      from: "mk@aster.in",
      subject: subject!,
      body: "Hi,\n\nHave you had time to look at the quote? I can walk you through it this week.\n\nThanks",
    })),
  );
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <DraftBlock
        kind="emails"
        value={emails}
        onChange={setEmails}
        accounts={ACCOUNTS}
        names={{
          "priya@marriott.example": "Priya Shah",
          "rohit.jain@halohotels.in": "Rohit Jain",
          "arjun@vegastack.example": "Arjun Rao",
        }}
        onSend={noop}
        onDiscard={noop}
      />
    </Wrapper>
  );
}

/** An email in a thread: the yes and the no. */
export function draftBlockEmail(): ReactNode {
  const [value, setValue] = useState<EmailDraft>({
    ...HALO,
    cc: ["leena@aster.in"],
  });
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <DraftBlock
        kind="email"
        value={value}
        onChange={setValue}
        accounts={ACCOUNTS}
        attachments={HALO_FILE}
        menuItems={openInGmail}
        onSend={noop}
        onSaveDraft={noop}
        onDiscard={noop}
      />
    </Wrapper>
  );
}

/** An email that went, and one that didn't: why, in red over Copy and Try again. */
export function draftBlockEmailAfter(): ReactNode {
  const common = {
    kind: "email" as const,
    value: HALO,
    onChange: noop,
    onSend: noop,
    onDiscard: noop,
  };
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <DraftBlock
        {...common}
        state="sent"
        settledLine="Sent, 2:04 PM"
        settledLink={{
          href: "https://mail.google.com/mail/#sent",
          label: "Open in Gmail",
        }}
      />
      <DraftBlock
        {...common}
        editable={false}
        error="It didn't go out, so nothing was sent."
      />
    </Wrapper>
  );
}

/** A Slack message in a thread; and the settled line. */
export function draftBlockSlack(): ReactNode {
  const [value, setValue] = useState<SlackDraft>({
    to: "sales-quotes",
    text: "Halo Q-212 checked against Price list v7: no differences. With 12% off, margin is 21.4%, above the 18% floor. Draft to Rohit is ready for Manoj.",
  });
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <DraftBlock
        kind="slack"
        value={value}
        onChange={setValue}
        destinations={[{ value: "sales-quotes", label: "#sales-quotes" }]}
        actions={["send"]}
        onSend={noop}
        onDiscard={noop}
      />
      <DraftBlock
        kind="email"
        value={HALO}
        onChange={noop}
        state="sent"
        settledLine={
          <>
            Sent to <b className="font-medium">projects@halohotels.in</b> ·
            09:31
          </>
        }
        settledLink={{
          href: "https://mail.google.com/mail/#sent",
          label: "Open",
        }}
        onSend={noop}
        onDiscard={noop}
      />
    </Wrapper>
  );
}

const GAPS_BODY =
  "Hi Rohit,\n\nThanks for the call yesterday. Attached is the revised quote for the Pune lobby and rooms, with 12% off the fixtures. It holds for {{ph:hold}}, and installation is {{ph:install}}.\n\nBest,\nManoj";
const HOLD_STOPS = [
  { value: 7, label: "7 days" },
  { value: 15, label: "15 days" },
  { value: 30, label: "30 days" },
  { value: 45, label: "45 days" },
];
const INSTALL = [
  { id: "Included", label: "Included", icon: <Wrench /> },
  {
    id: "quoted separately",
    label: "Quoted separately",
    icon: <ReceiptText />,
  },
  { id: "not needed", label: "Not needed", icon: <X /> },
];

/** Smart › Placeholders in a draft: the body's gaps, their pickers and the check on Send. */
function PlaceholderDraft({
  hold = null,
  install = null,
  picking = null,
}: {
  hold?: string | null;
  install?: string | null;
  picking?: string | null;
}) {
  const [value, setValue] = useState<EmailDraft>({ ...HALO, body: GAPS_BODY });
  const [open, setOpen] = useState<string | null>(picking);
  const [gaps, setGaps] = useState<DraftPlaceholder[]>([
    { id: "hold", field: "body", label: "how long", value: hold },
    { id: "install", field: "body", label: "in or out", value: install },
  ]);
  const set = (id: string, next: string | null) =>
    setGaps((all) => all.map((g) => (g.id === id ? { ...g, value: next } : g)));
  const holdDays = Number.parseInt(gaps[0]!.value ?? "15", 10) || 15;
  return (
    <DraftBlock
      kind="email"
      value={value}
      onChange={setValue}
      accounts={ACCOUNTS}
      attachments={HALO_FILE}
      placeholders={gaps}
      onFill={setOpen}
      onPlaceholderChange={set}
      renderPick={(id, trigger) => (
        <Pick
          trigger={trigger}
          open={open === id}
          onOpenChange={(next) => setOpen(next ? id : null)}
          question={
            id === "hold"
              ? "How long should the quote hold?"
              : "Is installation in the quote?"
          }
          current={gaps.find((g) => g.id === id)?.value ?? undefined}
          size={id === "hold" ? "md" : "default"}
        >
          {id === "hold" ? (
            <PickScale
              stops={HOLD_STOPS}
              value={holdDays}
              onValueChange={(days) => set("hold", `${days} days`)}
            />
          ) : (
            <PickChoice
              options={INSTALL}
              value={gaps[1]!.value}
              onValueChange={(choice) => set("install", choice as string)}
            />
          )}
        </Pick>
      )}
      onSend={noop}
      onDiscard={noop}
    />
  );
}

/** Two placeholders: Send waits, and the check names the first with Fill it. */
export function draftBlockPlaceholders(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <PlaceholderDraft />
    </Wrapper>
  );
}

/** "How long" open: Fill it, or pressing the placeholder, opens its picker. */
export function draftBlockPlaceholderPicking(): ReactNode {
  return (
    <Wrapper className="min-h-140 flex-col flex-nowrap items-stretch justify-start">
      <PlaceholderDraft picking="hold" />
    </Wrapper>
  );
}

/** One left: the check on Send ("1 placeholder left · in or out · Fill it"). */
export function draftBlockPlaceholderLeft(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <PlaceholderDraft hold="15 days" />
    </Wrapper>
  );
}

/** Filled: both read as ink with a faint solid line, still changeable; Send goes. */
export function draftBlockPlaceholdersFilled(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <PlaceholderDraft hold="15 days" install="quoted separately" />
    </Wrapper>
  );
}

/**
 * The host's gates: recipients and From read-only while the words are open (`editableFields`),
 * and only Send offered (`actions`); a draft kept here and opened again (`reopened`).
 */
export function draftBlockHostGates(): ReactNode {
  const [value, setValue] = useState<EmailDraft>(HALO);
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <DraftBlock
        kind="email"
        value={value}
        onChange={setValue}
        accounts={ACCOUNTS}
        editableFields={["subject", "body"]}
        actions={["send"]}
        onSend={noop}
        onDiscard={noop}
      />
      <DraftBlock
        kind="email"
        value={value}
        onChange={setValue}
        accounts={ACCOUNTS}
        reopened
        onSend={noop}
        onDiscard={noop}
      />
    </Wrapper>
  );
}

/** The email's file controls, including a link, unknown size, progress and an interrupted upload. */
export function draftBlockFiles(): ReactNode {
  const [value, setValue] = useState<EmailDraft>({
    to: ["priya@example.com"],
    cc: [],
    bcc: [],
    from: "asha@example.com",
    subject: "Revised specifications",
    body: "Hi Priya,\n\nThe revised specifications are attached. Would 3 pm tomorrow work for a review?\n\nRegards,\nAsha",
  });
  const [files, setFiles] = useState<(DraftAttachment & { id: string })[]>([
    {
      id: "specs",
      name: "Specifications.pdf",
      size: 4_404_019,
      mimeType: "application/pdf",
      supportingText: "Attachment",
    },
    {
      id: "drawings",
      name: "Drawings.zip",
      size: 90_596_966,
      href: "https://example.com/drawings",
      supportingText: "Sharing link",
    },
    {
      id: "notes",
      name: "Notes from the review.docx",
      supportingText: "Attachment",
    },
    {
      id: "upload",
      name: "Site photographs.zip",
      supportingText: "Uploading",
      progress: 38,
    },
    {
      id: "failed",
      name: "Revised drawings.pdf",
      supportingText: "Upload failed",
    },
  ]);
  const updateFile = (id: string, update: Partial<DraftAttachment>) =>
    setFiles((current) =>
      current.map((file) =>
        file.id === id ? { ...file, ...update, id } : file,
      ),
    );
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <DraftBlock
        kind="email"
        className="w-full max-w-160"
        value={value}
        onChange={setValue}
        accounts={[{ value: "asha@example.com", label: "asha@example.com" }]}
        actions={
          files.some(
            (file) =>
              file.progress != null || file.supportingText === "Upload failed",
          )
            ? ["discard"]
            : undefined
        }
        attachments={files.map((file) => ({
          ...file,
          actions:
            file.id === "failed" ? (
              <>
                {file.supportingText === "Upload failed" ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      updateFile(file.id, {
                        supportingText: "Uploading",
                        progress: 0,
                      });
                      await wait(800);
                      updateFile(file.id, {
                        supportingText: "Attachment",
                        progress: undefined,
                      });
                    }}
                  >
                    Try again
                  </Button>
                ) : null}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setFiles((current) =>
                      current.filter((entry) => entry.id !== file.id),
                    )
                  }
                >
                  Remove file
                </Button>
              </>
            ) : file.id === "drawings" ? (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    updateFile(file.id, {
                      supportingText:
                        file.supportingText === "Sharing link"
                          ? "Attachment"
                          : "Sharing link",
                    })
                  }
                >
                  {file.supportingText === "Sharing link"
                    ? "Send as attachment"
                    : "Send as link"}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setFiles((current) =>
                      current.filter((entry) => entry.id !== file.id),
                    )
                  }
                >
                  Remove file
                </Button>
              </>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`More actions for ${file.name}`}
                    />
                  }
                >
                  <MoreHorizontal />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {file.progress == null ? (
                    <DropdownMenuItem
                      onClick={() =>
                        updateFile(file.id, {
                          supportingText:
                            file.supportingText === "Sharing link"
                              ? "Attachment"
                              : "Sharing link",
                        })
                      }
                    >
                      {file.supportingText === "Sharing link"
                        ? "Send as attachment"
                        : "Send as link"}
                    </DropdownMenuItem>
                  ) : null}
                  <DropdownMenuItem
                    onClick={() =>
                      setFiles((current) =>
                        current.filter((entry) => entry.id !== file.id),
                      )
                    }
                  >
                    Remove file
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ),
        }))}
        addFiles={
          <Button
            variant="outline"
            size="sm"
            disabled={files.some((file) => file.id === "schedule")}
            onClick={() =>
              setFiles((current) => [
                ...current,
                {
                  id: "schedule",
                  name: "Schedule.pdf",
                  supportingText: "Attachment",
                },
              ])
            }
          >
            Add files
          </Button>
        }
        onSend={noop}
        onDiscard={noop}
      />
    </Wrapper>
  );
}
