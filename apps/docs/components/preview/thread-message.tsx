"use client";

import { Fragment, useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { MarkdownView } from "@/components/ui/markdown-view";
import {
  MessageScroller,
  MessageScrollerContent,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import { AgentFace, type AgentFaceSpec } from "@/components/ui/agent-face";
import { DayLine, NewLine } from "@/components/ui/day-line";
import {
  AgentScope,
  ThreadDayDivider,
  ThreadJumpToLatest,
  MessageHold,
  ThreadMessage,
} from "@/components/ui/thread-message";
import { ReplyRow } from "@/components/ui/message-parts";
import { ReactionAdd, Reactions } from "@/components/ui/reactions";
import {
  Composer,
  ComposerActions,
  ComposerActionsEnd,
  ComposerActionsStart,
  ComposerAddButton,
  ComposerInput,
  ComposerQuote,
  ComposerSubmit,
} from "@/components/ui/composer";

const DAY = 86_400_000;
const priya = { id: "p1", name: "Priya Shah" };
const scout = {
  id: null,
  name: "Scout",
  face: null,
  status: "active" as const,
};
const REPLY =
  "The Pune site needs **24 downlights** across the lobby and the two corridors. I put them in the BOQ.";

/** Your messages on the right; others' on the left under their name; an agent's reply plain, with its actions. */
export function threadMessage(): ReactNode {
  return (
    <Wrapper className="items-start bg-background">
      <div className="flex w-full max-w-180 flex-col gap-10">
        <ThreadDayDivider date={Date.now()} />
        <ThreadMessage
          side="other"
          author={priya}
          text="Can we get the Pune numbers before the call?"
          time="1:58 PM"
        />
        <ThreadMessage
          text="@Scout count the downlights for the Pune site."
          time="2:02 PM"
          onEdit={() => {}}
          actions={<ReactionAdd onSelect={() => {}} />}
          reactions={
            <Reactions
              reactions={[
                {
                  emoji: "👍",
                  count: 1,
                  reacted: false,
                  users: [{ id: "p1", name: "Priya Shah" }],
                },
              ]}
              onToggle={() => {}}
              showAdd={false}
            />
          }
        />
        <div className="group/thread-reply relative flex flex-col">
          <MarkdownView typeScale="compact">{REPLY}</MarkdownView>
          <ReplyRow
            text={REPLY}
            onRetry={() => {}}
            onRate={() => {}}
            onQuote={() => {}}
            onReact={() => {}}
          />
        </div>
        <ThreadMessage text="And Mumbai too." queued />
      </div>
    </Wrapper>
  );
}

/** Quoting a reply: it stands in the composer, above the text, until it is sent or removed. */
export function threadMessageQuote(): ReactNode {
  const [quoted, setQuoted] = useState(true);
  return (
    <Wrapper className="items-start">
      <div className="w-full max-w-160">
        <Composer onSubmit={() => {}}>
          {quoted ? (
            <ComposerQuote
              author={scout.name}
              text="The Pune site needs 24 downlights across the lobby and the two corridors."
              onRemove={() => setQuoted(false)}
            />
          ) : null}
          <ComposerInput placeholder="Reply to Scout" />
          <ComposerActions>
            <ComposerActionsStart>
              <ComposerAddButton onClick={() => {}} />
            </ComposerActionsStart>
            <ComposerActionsEnd>
              <ComposerSubmit />
            </ComposerActionsEnd>
          </ComposerActions>
        </Composer>
      </div>
    </Wrapper>
  );
}

const JUMP_LINES = [
  "The revised quote is in: 24 Halo pendants at ₹1,980 each, and the corridor stays on the standard downlight.",
  "Good. Does the lobby still clear 300 lux with the wider spacing?",
  "It does on paper, 340 at the desk. I'll measure it on the walk tomorrow.",
  "Then send it, and copy Rohit.",
];

/** Day dividers stay at the top while their day scrolls; Jump to latest carries the count of new messages. */
export function threadMessageJump(): ReactNode {
  return (
    <Wrapper className="justify-stretch">
      <div className="w-full max-w-md">
        <MessageScrollerProvider defaultScrollPosition="start">
          <MessageScroller className="h-64 rounded-block border border-border bg-card">
            <MessageScrollerViewport aria-label="Thread">
              <MessageScrollerContent className="gap-3 p-4 pt-0">
                {Array.from({ length: 16 }, (_, i) => (
                  <Fragment key={i}>
                    {i === 0 || i === 8 ? (
                      <ThreadDayDivider
                        date={Date.now() - (i === 0 ? DAY : 0)}
                        surface="var(--card)"
                      />
                    ) : null}
                    <ThreadMessage
                      side={i % 2 ? "own" : "other"}
                      author={priya}
                      text={JUMP_LINES[i % JUMP_LINES.length]!}
                    />
                  </Fragment>
                ))}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <ThreadJumpToLatest count={3} />
          </MessageScroller>
        </MessageScrollerProvider>
      </div>
    </Wrapper>
  );
}

/* ---------------------------------------------------------------- the refresh (DS-2.38) */

const ASSISTANT = {
  name: "Assistant",
  face: { v: 1, preset: "squish", palette: "violet" } satisfies AgentFaceSpec,
};
const QUOTE_CHECK = {
  name: "Quote check",
  face: { v: 1, preset: "nut", palette: "orange" } satisfies AgentFaceSpec,
};

/** The agent's turn as a thread draws it: its name 4 above its answer at the chat size. */
function AgentAnswer({
  agent,
  children,
  name = true,
}: {
  agent: { name: string; face: AgentFaceSpec };
  children: string;
  name?: boolean;
}) {
  return (
    <div data-turn="agent">
      {name ? (
        <div className="mb-1 flex h-5 items-center gap-2 text-xs font-medium">
          <AgentFace face={agent.face} size={16} label="" />
          {agent.name}
        </div>
      ) : null}
      <MarkdownView className="text-[length:var(--text-chat,0.9375rem)] leading-[var(--text-chat--line-height,1.5rem)] [&_p]:my-3">
        {children}
      </MarkdownView>
    </div>
  );
}

const LONG = Array.from(
  { length: 6 },
  (_, i) =>
    `Line ${i + 1}: the Halo lobby needs the revised fixture schedule, the east-wall walk notes and Rohit's comments before Thursday.`,
).join("\n\n");

/** A thread in its agent's colour: one day line, the rhythm between turns, New replacing a day line, a clamped and a queued message. */
export function threadMessageThread(): ReactNode {
  return (
    <Wrapper className="items-start bg-background">
      <AgentScope agent={QUOTE_CHECK}>
        <div className="thread-rhythm w-full max-w-180">
          <DayLine date={Date.now() - DAY} time="16:40" />
          <ThreadMessage
            text="Is the 12% discount on Q-212 safe?"
            files={[
              {
                url: "#q-212",
                mediaType: "application/pdf",
                filename: "Quote Q-212.pdf",
                size: "96 KB",
              },
              {
                url: "#boq",
                mediaType:
                  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                filename: "Halo Pune lobby fixture BOQ.xlsx",
                size: "1.2 MB",
              },
            ]}
            time="09:12"
            onEdit={() => {}}
          />
          <AgentAnswer agent={QUOTE_CHECK}>
            Yes. After 12% off the margin is **21.4%**, above the 18% floor.
            Line 2 uses the ₹1,980 Priya agreed on the call.
          </AgentAnswer>
          <NewLine date={Date.now()} />
          <ThreadMessage text={LONG} time="09:20" />
          <ThreadMessage text="Also check line 7." time="09:21" />
          <AgentAnswer agent={QUOTE_CHECK}>
            Checking line 7 against Price list v7.
          </AgentAnswer>
          <ThreadMessage text="And post the result in #sales-quotes." queued />
        </div>
      </AgentScope>
    </Wrapper>
  );
}

/** Hold either with a finger: its menu opens at it, with when it was sent. */
export function threadMessageHold(): ReactNode {
  return (
    <Wrapper className="items-start bg-background">
      <AgentScope agent={QUOTE_CHECK}>
        <div className="thread-rhythm w-full max-w-180">
          <ThreadMessage
            text="Is the 12% discount on Q-212 safe?"
            time="09:12"
            onEdit={() => {}}
            hold={{ onEdit: () => {}, time: "Today, 09:12" }}
          />
          <MessageHold
            data-turn="agent"
            text="Yes. After 12% off the margin is 21.4%, above the 18% floor."
            actions={{
              onQuote: () => {},
              onRetry: () => {},
              time: "Today, 09:13",
            }}
          >
            <AgentAnswer agent={QUOTE_CHECK}>
              Yes. After 12% off the margin is 21.4%, above the 18% floor.
            </AgentAnswer>
          </MessageHold>
        </div>
      </AgentScope>
    </Wrapper>
  );
}

/** Your bubble takes each agent's own colour (8% light, 15% dark); outside an agent scope, the accent. */
export function threadMessageColour(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-3 items-start gap-6 bg-background">
      {[ASSISTANT, QUOTE_CHECK, null].map((agent) => (
        <AgentScope key={agent?.name ?? "none"} agent={agent}>
          <div className="flex min-w-0 flex-col gap-6">
            <div className="flex items-center gap-2 text-xs font-medium">
              {agent ? (
                <AgentFace face={agent.face} size={20} label="" />
              ) : null}
              {agent?.name ?? "No agent (the accent)"}
            </div>
            <div className="thread-rhythm">
              <ThreadMessage text="What should I get done before Thursday's Halo call?" />
              <div data-turn="agent">
                <MarkdownView className="text-[length:var(--text-chat,0.9375rem)] leading-[var(--text-chat--line-height,1.5rem)]">
                  Confirm line 2 with Priya, send the revised Q-212, and read
                  Rohit's notes from Monday.
                </MarkdownView>
              </div>
              <ThreadMessage text="Thanks. Keep me posted if anything changes before then." />
            </div>
          </div>
        </AgentScope>
      ))}
    </Wrapper>
  );
}

const DRAWINGS = [
  "Lobby plan",
  "Lobby ceiling",
  "Reception desk",
  "Corridor",
  "Stairs",
  "Terrace",
  "Restaurant",
  "Meeting rooms",
  "Guest rooms",
  "Facade",
];

/** One picture is whole, in its own shape; several are a row of tiles. */
export function threadMessagePicture(): ReactNode {
  const picture = (name: string) => ({
    url: `/preview/render-${name}.svg`,
    mediaType: "image/svg+xml",
    filename: `${name}.svg`,
  });
  return (
    <Wrapper className="items-start bg-background">
      <div className="flex w-full max-w-170 flex-col gap-8">
        <ThreadMessage
          text="Use this lobby for the cover."
          files={[picture("lobby")]}
          onOpenFile={() => {}}
        />
        <ThreadMessage
          text="And these for the pages after it."
          files={["aisle", "corridor", "office"].map(picture)}
          onOpenFile={() => {}}
        />
      </div>
    </Wrapper>
  );
}

/** More files than fit as tiles are one line; a press lists them. */
export function threadMessagePile(): ReactNode {
  return (
    <Wrapper className="items-start bg-background">
      <div className="w-full max-w-170">
        <ThreadMessage
          text="Compare these with the fixture schedule."
          files={DRAWINGS.map((name) => ({
            url: `#${name}`,
            mediaType: "application/pdf",
            filename: `${name}.pdf`,
          }))}
        />
      </div>
    </Wrapper>
  );
}
