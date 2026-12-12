"use client";

import { useState, type ReactNode } from "react";
import { CircleCheck, FileText } from "lucide-react";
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
