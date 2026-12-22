"use client";

import type { ReactNode } from "react";
import { ListFilter, NotebookPen, Plus } from "lucide-react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";

/** A contact page's Open work and Activity: each section's create action on its own title row. */
export function sectionHeader(): ReactNode {
  return (
    <Wrapper className="block">
      <div className="mx-auto flex w-full max-w-180 flex-col gap-8">
        <section aria-labelledby="sh-open-work" className="flex flex-col gap-2">
          <SectionHeader
            titleId="sh-open-work"
            title="Open work"
            count={2}
            action={
              <Button variant="ghost" size="sm">
                <Plus aria-hidden />
                New task
              </Button>
            }
          />
          <ul className="flex flex-col text-sm">
            <li className="py-2">
              Send the revised quote for the lobby fixtures
            </li>
            <li className="py-2">Book a site visit for the Pune branch</li>
          </ul>
        </section>
        <section aria-labelledby="sh-activity" className="flex flex-col gap-2">
          <SectionHeader
            titleId="sh-activity"
            title="Activity"
            action={
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground"
                >
                  <ListFilter aria-hidden />
                  All
                </Button>
                <Button variant="ghost" size="sm">
                  <NotebookPen aria-hidden />
                  Log activity
                </Button>
              </>
            }
          />
          <p className="py-2 text-sm text-muted-foreground">
            Manoj Kumar created the contact · now
          </p>
        </section>
      </div>
    </Wrapper>
  );
}

/** A line under the title saying what the section is for, and a quiet section beside the main one. */
export function sectionHeaderDescription(): ReactNode {
  return (
    <Wrapper className="block">
      <div className="mx-auto flex w-full max-w-180 flex-col gap-8">
        <SectionHeader
          title="Suggested"
          description="Work your agents think is worth doing. Start one or dismiss it."
          action={
            <Button variant="ghost" size="sm">
              Dismiss all
            </Button>
          }
        />
        <SectionHeader title="Earlier this week" tone="muted" size="sm" />
      </div>
    </Wrapper>
  );
}

/** `sm` in a side panel or a card: 14/500, the action an icon button. */
export function sectionHeaderSmall(): ReactNode {
  return (
    <Wrapper className="block">
      <div className="mx-auto w-full max-w-80 rounded-card border border-border p-4">
        <SectionHeader
          size="sm"
          headingLevel="h3"
          title="Files"
          action={
            <Button variant="ghost" size="icon-sm" aria-label="Add file">
              <Plus aria-hidden />
            </Button>
          }
        />
        <p className="text-sm text-muted-foreground">No files yet</p>
      </div>
    </Wrapper>
  );
}
