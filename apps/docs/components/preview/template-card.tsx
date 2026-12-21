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
} from "../../../../packages/ui/registry/blocks/make-01/components/template-scenes";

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
