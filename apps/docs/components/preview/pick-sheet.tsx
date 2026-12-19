"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { FillValue } from "@/components/ui/fill-value";
import { PickRows } from "@/components/ui/pick";
import { PickSheet } from "@/components/ui/pick-sheet";

/** The picker as a phone sheet: larger rows, a tick on the current one. */
function PickSheetExample() {
  const [who, setWho] = useState("priya");
  const people = [
    { id: "priya", label: "Priya Nair", meta: "Owns Halo Hotels", section: "Likely" },
    { id: "rohit", label: "Rohit Shah", meta: "Sales · Pune", section: "Everyone" },
  ];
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
        allowEmpty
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
