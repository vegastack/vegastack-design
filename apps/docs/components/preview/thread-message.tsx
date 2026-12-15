"use client";

import { Fragment, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { MarkdownView } from "@/components/ui/markdown-view";
import {
  MessageScroller,
  MessageScrollerContent,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import {
  QuotedReplyChip,
  ThreadDayDivider,
  ThreadJumpToLatest,
  ThreadMessage,
  ThreadReplyActions,
} from "@/components/ui/thread-message";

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
      <div className="flex w-full max-w-180 flex-col gap-4">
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
        />
        <div className="group/thread-reply flex flex-col gap-1">
          <MarkdownView typeScale="compact">{REPLY}</MarkdownView>
          <ThreadReplyActions
            text={REPLY}
            onReact={() => {}}
            onQuote={() => {}}
            onRetry={() => {}}
            revealOnHover={false}
          />
        </div>
        <ThreadMessage text="And Mumbai too." queued />
      </div>
    </Wrapper>
  );
}

/** Quoting a reply: the chip sits above the composer's text until it is sent or removed. */
export function threadMessageQuote(): ReactNode {
  return (
    <Wrapper className="items-start">
      <div className="w-full max-w-160">
        <QuotedReplyChip
          author={scout}
          text="The Pune site needs 24 downlights across the lobby and the two corridors."
          onOpen={() => {}}
          onRemove={() => {}}
        />
      </div>
    </Wrapper>
  );
}

/** Day dividers stay at the top while their day scrolls; Jump to latest carries the count of new messages. */
export function threadMessageJump(): ReactNode {
  return (
    <Wrapper className="justify-stretch">
      <div className="w-full max-w-md">
        <MessageScrollerProvider defaultScrollPosition="start">
          <MessageScroller className="h-64 rounded-block border border-border">
            <MessageScrollerViewport
              aria-label="Thread"
              className="scroll-fade-y p-4"
            >
              <MessageScrollerContent className="gap-3">
                {Array.from({ length: 16 }, (_, i) => (
                  <Fragment key={i}>
                    {i === 0 || i === 8 ? (
                      <ThreadDayDivider
                        date={Date.now() - (i === 0 ? DAY : 0)}
                      />
                    ) : null}
                    <ThreadMessage
                      side={i % 2 ? "own" : "other"}
                      author={priya}
                      text={`Message ${i + 1}`}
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
