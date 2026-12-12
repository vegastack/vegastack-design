"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/contributor-row` (dogfoods the registry) → auto-scanned.
import {
  ContributorRow,
  ContributorSummary,
} from "@/components/ui/contributor-row";
import { agentFaceFor } from "@/components/ui/agent-face";
import { PersonAvatar } from "@/components/ui/person-avatar";

const noop = () => undefined;
const priya = { name: "Priya Raman", hue: "blue" as const };
const scout = { name: "Scout", face: agentFaceFor({ name: "Scout" }) };
const atlas = { name: "Atlas", face: agentFaceFor({ name: "Atlas" }) };
const orbit = { name: "Orbit", face: agentFaceFor({ name: "Orbit" }) };
const vega = { name: "Vega", face: agentFaceFor({ name: "Vega" }) };

const agent = (a: typeof scout) => ({
  kind: "agent" as const,
  face: a.face,
  name: a.name,
});

function Rows({ editable = true }: { editable?: boolean }): ReactNode {
  const remove = editable ? noop : undefined;
  return (
    <>
      <ContributorRow
        who={agent(scout)}
        state="working"
        statusLine="Reading the 3 linked survey pages and pricing each fitting against the v2 list"
        onRemove={remove}
        removeLabel="Remove Scout"
      />
      <ContributorRow
        who={agent(atlas)}
        state="queued"
        after="Scout"
        onStartNow={editable ? noop : undefined}
        statusLine="Waits for Scout's BOQ to check the totals."
        onRemove={remove}
        removeLabel="Remove Atlas"
      />
      <ContributorRow
        who={agent(orbit)}
        state="needs-you"
        statusLine="Can't open the Showroom space — give it access, or remove it."
        onRemove={remove}
        removeLabel="Remove Orbit"
      />
      <ContributorRow
        who={agent(vega)}
        state="done"
        statusLine="Sent the quote to Acme."
        onRemove={remove}
        removeLabel="Remove Vega"
      />
      <ContributorRow
        who={{
          kind: "person",
          avatar: <PersonAvatar person={priya} size="xs" />,
          name: priya.name,
        }}
        onRemove={remove}
        removeLabel="Remove Priya Raman"
      />
    </>
  );
}

export function contributorRow(): ReactNode {
  return (
    <Wrapper className="items-stretch justify-start">
      <div className="flex w-full max-w-md flex-col">
        <Rows />
      </div>
    </Wrapper>
  );
}

export function contributorRowPending(): ReactNode {
  return (
    <Wrapper className="items-stretch justify-start">
      <div className="flex w-full max-w-md flex-col">
        <ContributorRow
          who={agent(atlas)}
          state="queued"
          after="Scout"
          onStartNow={noop}
          onRemove={noop}
          removeLabel="Remove Atlas"
          pending="start"
        />
        <ContributorRow
          who={agent(orbit)}
          state="queued"
          onStartNow={noop}
          onRemove={noop}
          removeLabel="Remove Orbit"
          pending="remove"
        />
      </div>
    </Wrapper>
  );
}

export function contributorRowReadOnly(): ReactNode {
  return (
    <Wrapper className="items-stretch justify-start">
      <div className="flex w-full max-w-md flex-col">
        <Rows editable={false} />
      </div>
    </Wrapper>
  );
}

export function contributorRowNarrow(): ReactNode {
  return (
    <Wrapper className="items-stretch justify-start">
      <div className="flex w-full max-w-[390px] flex-col">
        <Rows />
      </div>
    </Wrapper>
  );
}

export function contributorSummary(): ReactNode {
  return (
    <Wrapper className="flex-col items-start gap-3">
      <ContributorSummary
        items={[
          { name: "Scout", state: "working" },
          { name: "Atlas", state: "queued" },
        ]}
      />
      <ContributorSummary
        items={[
          { name: "Scout", state: "working" },
          { name: "Orbit", state: "needs-you" },
          { name: "Vega", state: "done" },
        ]}
      />
    </Wrapper>
  );
}
