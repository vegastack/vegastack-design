"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  ActivityFeedItem,
  ActivityFeedList,
} from "@/components/ui/activity-feed";
import {
  ActivityItem,
  ActivityItemSkeleton,
  ActivityName,
} from "@/components/ui/activity-item";

const NOW = Date.parse("2026-12-12T10:00:00Z");
const hoursAgo = (h: number) => new Date(NOW - h * 3_600_000).toISOString();

/** A company's Activity tab: a call, a WhatsApp via a contact, a site visit on a deal, a task. */
export function activityItem(): ReactNode {
  return (
    <Wrapper className="block">
      <ActivityFeedList className="w-full max-w-xl">
        <ActivityFeedItem>
          <ActivityItem
            kind="call"
            title={
              <>
                Call · with <ActivityName>Vikram Rao</ActivityName>
              </>
            }
            secondary="Wants samples of the 24 W downlight by Monday"
            at={hoursAgo(2)}
            now={NOW}
            onOpen={() => {}}
          />
        </ActivityFeedItem>
        <ActivityFeedItem>
          <ActivityItem
            kind="whatsapp"
            title={
              <>
                WhatsApp · with <ActivityName>Neha Joshi</ActivityName>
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
          <ActivityItem
            kind="site-visit"
            title={
              <>
                Site visit · <ActivityName>Hotel Pune</ActivityName>
              </>
            }
            secondary="Checked the false-ceiling cut-outs for 64 downlights"
            at={hoursAgo(72)}
            via={{ label: "on Hotel Pune – Job 214" }}
            now={NOW}
          />
        </ActivityFeedItem>
        <ActivityFeedItem>
          <ActivityItem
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
export function activityItemKinds(): ReactNode {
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
            <ActivityItem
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
export function activityItemStates(): ReactNode {
  return (
    <Wrapper className="block">
      <ActivityFeedList className="w-full max-w-xl">
        <ActivityFeedItem>
          <ActivityItem
            kind="email"
            title={
              <>
                Email · to <ActivityName deleted>Rahul Mehta</ActivityName>
              </>
            }
            secondary="Re: Revised quote for the lobby"
            at={hoursAgo(5)}
            now={NOW}
          />
        </ActivityFeedItem>
        <ActivityFeedItem>
          <ActivityItemSkeleton />
        </ActivityFeedItem>
        <ActivityFeedItem>
          <ActivityItemSkeleton />
        </ActivityFeedItem>
      </ActivityFeedList>
    </Wrapper>
  );
}

/** A note read on the timeline itself: cut at two lines, with Show more under it. */
export function activityItemExpandable(): ReactNode {
  return (
    <Wrapper className="block">
      <ActivityFeedList className="w-full max-w-sm">
        <ActivityFeedItem>
          <ActivityItem
            kind="call"
            title={
              <>
                Call · with <ActivityName>Gaurav Chopra</ActivityName>
              </>
            }
            secondary="Gaurav confirmed the clubhouse order at 39 lakh. He wants the PO terms by Friday, the 24 W downlights in warm white, and a site visit next week to check the false-ceiling cut-outs before the electricians start."
            expandable
            at={hoursAgo(1)}
            now={NOW}
          />
        </ActivityFeedItem>
      </ActivityFeedList>
    </Wrapper>
  );
}
