"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { TemplateCard, TemplateSheet } from "@/components/ui/template-card";
import { MiniList } from "@/components/ui/mini-list";
import {
  EmailScene,
  MeetingScene,
  SchedulerScene,
  TrackerScene,
} from "../../../../packages/ui/registry/blocks/start-page-01/components/template-scenes";

/** A row of starters: one stage height and tone, scenes from real parts; point at one for its background fill. */
export function templateCard(): ReactNode {
  return (
    <Wrapper className="@container/templates block bg-background p-4 sm:p-6">
      <div className="grid grid-cols-1 gap-4 @md/templates:grid-cols-2 @4xl/templates:grid-cols-4">
        <TemplateCard
          href="#emails"
          title="Emails to answer"
          description="Replies drafted in your voice, ready to send"
          scene={<EmailScene />}
        />
        <TemplateCard
          href="#meetings"
          title="Meeting notes"
          description="Decisions, owners and follow-ups from every call"
          scene={<MeetingScene />}
        />
        <TemplateCard
          href="#scheduler"
          title="Calendar scheduler"
          description="Free slots this week, ready to offer"
          scene={<SchedulerScene />}
        />
        <TemplateCard
          href="#deals"
          title="Deal tracker"
          description="Every deal's stage at a glance"
          scene={<TrackerScene />}
        />
      </div>
    </Wrapper>
  );
}

/** One card with a scene of one sheet: a short task list. */
export function templateCardSingle(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <div className="max-w-xs">
        <TemplateCard
          href="#weekly"
          title="Weekly planning"
          description="Your week's tasks, sorted by what is due"
          scene={
            <TemplateSheet className="absolute inset-x-4 top-5 bottom-0 rounded-b-none py-2">
              <MiniList
                items={[
                  { title: "Send the Bay 3 quote", meta: "Today" },
                  { title: "Book the site visit", meta: "Thu" },
                  { title: "Confirm fixtures", done: true },
                ]}
              />
            </TemplateSheet>
          }
        />
      </div>
    </Wrapper>
  );
}

/** The template's own first lines or cells in place of a scene (Library's "Start from a template"). */
export function templateCardPreview(): ReactNode {
  return (
    <Wrapper className="@container/templates block bg-background p-4 sm:p-6">
      <div className="grid grid-cols-1 gap-4 @md/templates:grid-cols-2 @4xl/templates:grid-cols-3">
        <TemplateCard
          href="#site-visit"
          title="Site visit checklist"
          description="Page · Templates"
          preview={
            <div className="flex flex-col gap-1.5">
              <p className="font-medium">Before you go</p>
              <p className="text-muted-foreground">
                Confirm the time with the site manager, print the drawings and
                pack the sample case.
              </p>
              <p className="font-medium">On site</p>
              <p className="text-muted-foreground">Photograph every fixture.</p>
            </div>
          }
        />
        <TemplateCard
          href="#sample-requests"
          title="Sample requests"
          description="Table · Starters"
          preview={
            <div className="grid grid-cols-3 gap-x-3 gap-y-2 text-xs">
              {[
                "Name",
                "Status",
                "Qty",
                "Atrium pendant",
                "Sent",
                "3",
                "Lobby strip",
                "Requested",
                "12",
              ].map((cell) => (
                <span key={cell} className="truncate">
                  {cell}
                </span>
              ))}
            </div>
          }
        />
      </div>
    </Wrapper>
  );
}
