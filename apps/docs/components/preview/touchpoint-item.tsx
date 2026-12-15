"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  ActivityFeedItem,
  ActivityFeedList,
} from "@/components/ui/activity-feed";
import {
  TouchpointItem,
  TouchpointItemSkeleton,
  TouchpointName,
} from "@/components/ui/touchpoint-item";

const NOW = Date.parse("2026-12-12T10:00:00Z");
const hoursAgo = (h: number) => new Date(NOW - h * 3_600_000).toISOString();

/** A company's Activity tab: a call, a WhatsApp via a contact, a site visit on a deal, a task. */
export function touchpointItem(): ReactNode {
  return (
    <Wrapper className="block">
      <ActivityFeedList className="w-full max-w-xl">
        <ActivityFeedItem>
          <TouchpointItem
            kind="call"
            title={
              <>
                Call · with <TouchpointName>Vikram Rao</TouchpointName>
              </>
            }
            secondary="Wants samples of the 24 W downlight by Monday"
            at={hoursAgo(2)}
            now={NOW}
            onOpen={() => {}}
          />
        </ActivityFeedItem>
        <ActivityFeedItem>
          <TouchpointItem
            kind="whatsapp"
            title={
              <>
                WhatsApp · with <TouchpointName>Neha Joshi</TouchpointName>
              </>
            }
            secondary="Sent the revised quote"
            at={hoursAgo(26)}
            via={{ label: "via Metro Depot deal" }}
            now={NOW}
            onOpen={() => {}}
          />
        </ActivityFeedItem>
        <ActivityFeedItem>
          <TouchpointItem
            kind="site-visit"
            title={
              <>
                Site visit · <TouchpointName>Hotel Pune</TouchpointName>
              </>
            }
            secondary="Checked the false-ceiling cut-outs for 64 downlights"
            at={hoursAgo(72)}
            via={{ label: "on Hotel Pune – Job 214" }}
            now={NOW}
          />
        </ActivityFeedItem>
        <ActivityFeedItem>
          <TouchpointItem
            kind="task"
            title="Task · Send the lighting layout"
            secondary="Due Monday · Priya Shah"
            at={hoursAgo(96)}
            now={NOW}
          />
        </ActivityFeedItem>
      </ActivityFeedList>
    </Wrapper>
  );
}

/** Every kind's icon: the logged activity types, then the entries a record gathers. */
export function touchpointItemKinds(): ReactNode {
  const kinds = [
    ["call", "Call"],
    ["whatsapp", "WhatsApp"],
    ["email", "Email"],
    ["meeting", "Meeting"],
    ["site-visit", "Site visit"],
    ["note", "Note"],
    ["recording", "Recording"],
    ["clip", "Clip"],
    ["voice-note", "Voice note"],
    ["event", "Event"],
    ["task", "Task"],
  ] as const;
  return (
    <Wrapper className="block">
      <ActivityFeedList className="w-full max-w-xl">
        {kinds.map(([kind, word], index) => (
          <ActivityFeedItem key={kind}>
            <TouchpointItem
              kind={kind}
              title={word}
              at={hoursAgo(index + 1)}
              now={NOW}
            />
          </ActivityFeedItem>
        ))}
      </ActivityFeedList>
    </Wrapper>
  );
}

/** A deleted counterpart keeps its name, muted; loading rows hold the row's height. */
export function touchpointItemStates(): ReactNode {
  return (
    <Wrapper className="block">
      <ActivityFeedList className="w-full max-w-xl">
        <ActivityFeedItem>
          <TouchpointItem
            kind="email"
            title={
              <>
                Email · to <TouchpointName deleted>Rahul Mehta</TouchpointName>
              </>
            }
            secondary="Re: Revised quote for the lobby"
            at={hoursAgo(5)}
            now={NOW}
          />
        </ActivityFeedItem>
        <ActivityFeedItem>
          <TouchpointItemSkeleton />
        </ActivityFeedItem>
        <ActivityFeedItem>
          <TouchpointItemSkeleton />
        </ActivityFeedItem>
      </ActivityFeedList>
    </Wrapper>
  );
}
