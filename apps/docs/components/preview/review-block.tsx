"use client";

import { useState, type ReactNode } from "react";
import { CircleCheck, FileText, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Wrapper } from "./wrapper";
import { ReviewBlock, type ReviewItem } from "@/components/ui/review-block";

const scout = {
  id: null,
  name: "Scout",
  face: null,
  status: "active" as const,
};
const task = <CircleCheck aria-hidden="true" strokeWidth={1.5} />;
const ITEMS: ReviewItem[] = [
  {
    id: "t1",
    icon: task,
    title: "Send samples to Marriott",
    href: "#",
    fields: [
      { label: "Status", before: "To do", after: "Done" },
      { label: "Due", before: "Dec 10", after: "Dec 14" },
    ],
  },
  {
    id: "t2",
    icon: task,
    title: "Call Halonix about the pendants",
    fields: [
      { label: "Assignee", after: "Arjun Mehta" },
      { label: "Due", after: "Monday" },
    ],
  },
  {
    id: "p1",
    icon: <FileText aria-hidden="true" strokeWidth={1.5} />,
    title: "Pune site notes",
    href: "#",
    fields: [
      { label: "Title", before: "Pune notes", after: "Pune site notes" },
    ],
  },
];
const noop = () => {};

/** Changes for review: before → after per field, then Apply, Edit, Discard. */
export function reviewBlock(): ReactNode {
  return (
    <Wrapper className="items-start">
      <ReviewBlock
        className="w-full max-w-160"
        items={ITEMS}
        madeBy={scout}
        onApply={noop}
        onEdit={noop}
        onDiscard={noop}
      />
    </Wrapper>
  );
}

/** A list the person picks from: Apply counts the picks. */
export function reviewBlockSelectable(): ReactNode {
  const [selected, setSelected] = useState<number[]>([0, 1]);
  return (
    <Wrapper className="items-start">
      <ReviewBlock
        className="w-full max-w-160"
        title="Tasks from the check-in"
        items={ITEMS.slice(0, 2)}
        selectable
        selected={selected}
        onSelectedChange={setSelected}
        applyLabel={`Add ${selected.length} of 2`}
        onApply={noop}
        onDiscard={noop}
      />
    </Wrapper>
  );
}

/** After applying: how each row went, with Retry on a failed one. */
export function reviewBlockResults(): ReactNode {
  return (
    <Wrapper className="items-start">
      <ReviewBlock
        className="w-full max-w-160"
        items={ITEMS}
        state="settled"
        settledLine="Applied 2 of 3"
        onApply={noop}
        onDiscard={noop}
        onRetry={noop}
        results={[
          { index: 0, status: "done", at: "2:04 PM" },
          { index: 1, status: "left_out" },
          { index: 2, status: "failed", error: "The page was moved to Trash" },
        ]}
      />
    </Wrapper>
  );
}

const TO_CONFIRM: ReviewItem[] = [
  {
    id: "c1",
    title: "Book the lobby mock-up visit with Rohit",
    fields: [],
    trailing: <span className="tabular-nums">Mon 14 Dec</span>,
  },
  {
    id: "c2",
    title: "Confirm Coatwell delivery slot",
    href: "/tasks/164",
    fields: [],
    detail: "Change to an existing task · due date",
    warning: "Anu changed this task after it was suggested",
    trailing: <span className="tabular-nums">Tue 15 Dec</span>,
  },
  {
    id: "c3",
    title: "Share the final banquet layout with Ravi",
    fields: [],
    trailing: <span className="tabular-nums">Thu 10 Dec</span>,
  },
  {
    id: "c4",
    title: "New project: Halo banquet hall, lot 1",
    fields: [],
    detail: "In Sales · groups the 3 banquet tasks · Owner Manoj",
  },
];

export function reviewBlockList(): ReactNode {
  const [selected, setSelected] = useState<number[]>([0, 1, 2]);
  return (
    <Wrapper className="block">
      <div className="mx-auto w-full max-w-xl">
        <ReviewBlock
          layout="list"
          items={TO_CONFIRM}
          selected={selected}
          onSelectedChange={setSelected}
          onApply={noop}
          onDiscard={noop}
          applyLabel={`Confirm ${selected.length}`}
          barStart={
            <>
              <Button variant="secondary" size="icon-lg" aria-label="Play">
                <Play aria-hidden />
              </Button>
              <span className="text-small text-muted-foreground tabular-nums">
                12:04
              </span>
            </>
          }
        />
      </div>
    </Wrapper>
  );
}

/** A short list with more of the page under it: the bar is at the foot of the page's own column. */
export function reviewBlockPageFoot(): ReactNode {
  const [selected, setSelected] = useState<number[]>([0, 1]);
  const [column, setColumn] = useState<HTMLElement | null>(null);
  return (
    <Wrapper className="block">
      <div
        ref={setColumn}
        className="relative mx-auto flex h-120 w-full max-w-xl flex-col gap-6 overflow-y-auto"
      >
        <ReviewBlock
          layout="list"
          items={TO_CONFIRM.slice(0, 2)}
          selected={selected}
          onSelectedChange={setSelected}
          onApply={noop}
          onDiscard={noop}
          applyLabel={`Confirm ${selected.length}`}
          barContainer={column}
        />
        <section className="flex flex-col gap-2">
          <h3 className="text-base font-semibold">From this recording</h3>
          <p className="text-sm">Book the site visit with Halo</p>
          <p className="text-sm">Share the banquet hall drawings</p>
        </section>
      </div>
    </Wrapper>
  );
}

const WITH_LOCKED: ReviewItem[] = [
  ...TO_CONFIRM.slice(0, 1),
  {
    id: "l1",
    title: "Send Coatwell the revised drawings",
    fields: [],
    detail: "Already done by Ravi on Friday",
    locked: true,
    trailing: <span className="tabular-nums">Fri 11 Dec</span>,
  },
  {
    id: "l2",
    title: "Order the sample pendants for the Marriott lobby",
    fields: [],
    trailing: (
      <Button variant="secondary" size="sm">
        Due Tue 15 Dec
      </Button>
    ),
  },
];

/** A locked row is read, never picked; on a narrow page each row's trailing control moves under it. */
export function reviewBlockLocked(): ReactNode {
  const [selected, setSelected] = useState<number[]>([0, 2]);
  return (
    <Wrapper className="block">
      <div className="mx-auto w-full max-w-xl">
        <ReviewBlock
          layout="list"
          items={WITH_LOCKED}
          selected={selected}
          onSelectedChange={setSelected}
          onApply={noop}
          onDiscard={noop}
          applyLabel={`Confirm ${selected.length}`}
        />
      </div>
    </Wrapper>
  );
}

/** While a discard is on its way, Discard spins and the rest waits. */
export function reviewBlockDiscarding(): ReactNode {
  return (
    <Wrapper className="items-start">
      <ReviewBlock
        className="w-full max-w-160"
        items={ITEMS}
        state="discarding"
        onApply={noop}
        onEdit={noop}
        onDiscard={noop}
      />
    </Wrapper>
  );
}
