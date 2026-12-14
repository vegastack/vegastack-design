"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  AgentPromptLine,
  SideChat,
  SideChatButton,
  SideChatLine,
  type SideChatMessage,
} from "@/components/ui/side-chat";
import { Button } from "@/components/ui/button";
import { ThreadBlock } from "@/components/ui/thread-block";

const MESSAGES: SideChatMessage[] = [
  { id: "m1", role: "user", text: "Which site is the BOQ for?" },
  {
    id: "m2",
    role: "agent",
    text: "The **Pune** site. Mumbai's plan isn't in the thread yet.",
  },
  { id: "m3", role: "user", text: "Add that to the thread." },
  {
    id: "m4",
    role: "agent",
    text: "Mumbai needs its plan before I can count it.",
    added: true,
  },
];

/** The side chat over the thread; closed, it leaves its line. */
export function sideChat(): ReactNode {
  const [open, setOpen] = useState(true);
  const [messages, setMessages] = useState(MESSAGES);
  return (
    <Wrapper className="relative h-140 items-end justify-start p-4">
      {open ? null : (
        <SideChatLine count={messages.length} onClick={() => setOpen(true)} />
      )}
      <SideChat
        open={open}
        onOpenChange={setOpen}
        messages={messages}
        onSend={(text) =>
          setMessages((all) => [
            ...all,
            { id: `m${all.length + 1}`, role: "user", text },
          ])
        }
        onAddToThread={(id) =>
          setMessages((all) =>
            all.map((m) => (m.id === id ? { ...m, added: true } : m)),
          )
        }
      />
    </Wrapper>
  );
}

/** Empty: what it is for. */
export function sideChatEmpty(): ReactNode {
  return (
    <Wrapper className="relative h-100 p-4">
      <SideChat
        open
        onOpenChange={() => {}}
        messages={[]}
        onSend={() => {}}
        onAddToThread={() => {}}
      />
    </Wrapper>
  );
}

/** The ways in: the composer's button, and the agent's prompt line (open, then settled). */
export function sideChatEntry(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <SideChatButton className="self-start" />
      <AgentPromptLine
        text="I read this as the Pune site — say if you meant Mumbai."
        onStart={() => {}}
      />
      <AgentPromptLine
        text="I read this as the Pune site."
        onStart={() => {}}
        wentWith="the Pune site"
      />
      <AgentPromptLine text="I read this as the Pune site — say if you meant Mumbai." />
    </Wrapper>
  );
}

/** A reply that holds a card: the app draws it in `content`, at the panel's width. */
export function sideChatContent(): ReactNode {
  return (
    <Wrapper className="relative h-120 p-4">
      <SideChat
        open
        onOpenChange={() => {}}
        messages={[
          { id: "c1", role: "user", text: "Draft a reply to Priya." },
          {
            id: "c2",
            role: "agent",
            text: "Here's a draft. Send it, or change it first.",
            content: (
              <ThreadBlock
                title="Re: Pune BOQ"
                kindLabel="Email draft"
                actions={
                  <>
                    <Button variant="outline" size="sm">
                      Edit
                    </Button>
                    <Button size="sm">Send</Button>
                  </>
                }
              >
                Hi Priya, the BOQ covers the Pune site only; Mumbai follows once
                its plan is in.
              </ThreadBlock>
            ),
          },
        ]}
        onSend={() => {}}
        onAddToThread={() => {}}
      />
    </Wrapper>
  );
}
