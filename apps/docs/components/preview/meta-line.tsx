"use client";

import type { ReactNode } from "react";
import { Calendar, Clock, FlaskConical, Mic, Video } from "lucide-react";
import { Wrapper } from "./wrapper";
import { MetaLine, MetaLineItem } from "@/components/ui/meta-line";
import { StatusGlyph } from "@/components/ui/status-glyph";
import { PersonAvatar } from "@/components/ui/person-avatar";

export function metaLine(): ReactNode {
  return (
    <Wrapper>
      <MetaLine>
        <MetaLineItem icon={<Video />}>Video call</MetaLineItem>
        <MetaLineItem icon={<Calendar />}>Sep 25 · 10:30 AM</MetaLineItem>
        <MetaLineItem icon={<Clock />}>42m</MetaLineItem>
        <MetaLineItem icon={<Mic />}>Recorded by Asha Kumar</MetaLineItem>
      </MetaLine>
    </Wrapper>
  );
}

export function metaLineNarrow(): ReactNode {
  return (
    <Wrapper>
      <div className="w-64 rounded-card border border-border p-3">
        <MetaLine>
          <MetaLineItem icon={<Video />}>Video call</MetaLineItem>
          <MetaLineItem icon={<Calendar />}>Sep 25 · 10:30 AM</MetaLineItem>
          <MetaLineItem icon={<Clock />}>42m</MetaLineItem>
          <MetaLineItem icon={<Mic />}>Recorded by Asha Kumar</MetaLineItem>
        </MetaLine>
      </div>
    </Wrapper>
  );
}

/** A record's line: a status dot, a 20px avatar and the names share one centre line. */
export function metaLineStatus(): ReactNode {
  return (
    <Wrapper>
      <MetaLine>
        <MetaLineItem
          icon={<span className="size-2 rounded-full bg-warning" />}
        >
          Negotiating
        </MetaLineItem>
        <MetaLineItem
          icon={
            <PersonAvatar
              size="xs"
              person={{ name: "Mahesh Kumar", hue: "blue" }}
            />
          }
        >
          Mahesh Kumar
        </MetaLineItem>
        <MetaLineItem icon={<Calendar />}>Closes 30 Dec</MetaLineItem>
      </MetaLine>
    </Wrapper>
  );
}

/** Status as words: the word in its colour, the reason after a dot. */
export function metaLineStatusWords(): ReactNode {
  return (
    <Wrapper className="flex-col items-start">
      <MetaLine
        status={{
          state: "needs",
          word: "Needs you",
          reason: "Should I hold the reply until Friday?",
        }}
      />
      <MetaLine
        status={{
          state: "working",
          word: "Working",
          reason: "Comparing three quotes",
          icon: <StatusGlyph state="working" size={14} label={null} />,
        }}
      />
      <MetaLine
        status={{ state: "done", word: "Done", reason: "Sent to Priya" }}
      />
      <MetaLine
        status={{ word: "In R&D", tone: "purple", icon: <FlaskConical /> }}
      >
        <MetaLineItem>Aurora 24W</MetaLineItem>
      </MetaLine>
    </Wrapper>
  );
}
