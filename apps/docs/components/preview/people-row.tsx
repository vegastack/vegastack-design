"use client";

import { type ReactNode, useState } from "react";
import { Wrapper } from "./wrapper";
import { CalendarDays } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  PeopleRow,
  PeopleRowSkeleton,
  type PeopleRowContributor,
} from "@/components/ui/people-row";

const priya = { id: "u1", name: "Priya Shah", hue: "purple" } as const;
const manoj = { id: "u2", name: "Manoj Kumar", hue: "blue" } as const;
const sara = { id: "u3", name: "Sara Mathew", hue: "green" } as const;
const quoteCheck: PeopleRowContributor = {
  id: "a1",
  name: "Quote check",
  kind: "agent",
  state: "working",
};
const salesAgent: PeopleRowContributor = {
  id: "a2",
  name: "Sales agent",
  kind: "agent",
  state: "needs-you",
};

const due = (
  <span className="inline-flex h-8 items-center gap-1.5 text-small">
    <CalendarDays aria-hidden className="size-3.5 text-muted-foreground" />
    Today, 6:00 PM
  </span>
);

/** Each chip is its picker's trigger; Due is the host's own. */
export function peopleRow(): ReactNode {
  const [lead, setLead] = useState("u1");
  const people = [priya, manoj, sara];
  return (
    <Wrapper className="justify-start">
      <PeopleRow
        assignee={people.find((p) => p.id === lead) ?? null}
        contributors={[manoj, quoteCheck, salesAgent]}
        renderField={(field, trigger) =>
          field === "assignee" ? (
            <DropdownMenu>
              <DropdownMenuTrigger render={trigger} />
              <DropdownMenuContent align="start">
                <DropdownMenuRadioGroup value={lead} onValueChange={setLead}>
                  {people.map((p) => (
                    <DropdownMenuRadioItem key={p.id} value={p.id}>
                      {p.name}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            trigger
          )
        }
      >
        {due}
      </PeopleRow>
    </Wrapper>
  );
}

/** Nobody on it yet, and more people than fit by name. */
export function peopleRowStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-start gap-5">
      <PeopleRow
        assignee={null}
        contributors={[]}
        renderField={(_, trigger) => trigger}
      />
      <PeopleRow
        assignee={priya}
        contributors={[manoj, sara, quoteCheck, salesAgent, { name: "Atlas" }]}
        renderField={(_, trigger) => trigger}
      />
    </Wrapper>
  );
}

/** Read-only: no pickers; the Assignee's name opens their card. */
export function peopleRowReadOnly(): ReactNode {
  return (
    <Wrapper className="justify-start">
      <PeopleRow assignee={priya} contributors={[manoj, quoteCheck]}>
        {due}
      </PeopleRow>
    </Wrapper>
  );
}

/** A narrow column: the groups wrap and nothing is cut. */
export function peopleRowNarrow(): ReactNode {
  return (
    <Wrapper className="justify-start">
      <div className="w-80 max-w-full">
        <PeopleRow
          assignee={priya}
          contributors={[manoj, quoteCheck, salesAgent]}
          renderField={(_, trigger) => trigger}
        >
          {due}
        </PeopleRow>
      </div>
    </Wrapper>
  );
}

/** While the task loads. */
export function peopleRowLoading(): ReactNode {
  return (
    <Wrapper className="justify-start">
      <PeopleRowSkeleton />
    </Wrapper>
  );
}
