"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { FillValue } from "@/components/ui/fill-value";
import { PickRows } from "@/components/ui/pick";
import { PickSheet } from "@/components/ui/pick-sheet";
import { PersonAvatar } from "@/components/ui/person-avatar";

/** The picker as a phone sheet: a grabber, the question and why the order, rows with a face, a
 * tick on the current one. */
function PickSheetExample() {
  const [who, setWho] = useState("priya");
  const people = [
    {
      id: "priya",
      label: "Priya Nair",
      meta: "Owns Halo Hotels",
      section: "Likely",
    },
    {
      id: "anika",
      label: "Anika Shah",
      meta: "Gets Meera's ops tasks",
      section: "Likely",
    },
    {
      id: "rohit",
      label: "Rohit Shah",
      meta: "Sales · Pune",
      section: "Everyone",
    },
  ].map((p) => ({
    ...p,
    lead: <PersonAvatar person={{ name: p.label }} size="default" />,
  }));
  return (
    <Wrapper>
      <PickSheet
        trigger={
          <button type="button" className="text-base">
            <FillValue fill="sure">
              {people.find((p) => p.id === who)?.label}
            </FillValue>
          </button>
        }
        question="Who's it for?"
        description="Ranked by who works on Halo Hotels"
        allowEmpty
        emptyLabel="Nobody: leave it unassigned"
        onSomethingElse={() => {}}
      >
        <PickRows
          options={people}
          value={who}
          onValueChange={(v) => setWho(v as string)}
        />
      </PickSheet>
    </Wrapper>
  );
}

export function pickSheet(): ReactNode {
  return <PickSheetExample />;
}
