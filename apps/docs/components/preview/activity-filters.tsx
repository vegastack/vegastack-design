"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  ActivityFilters,
  type ActivityFiltersValue,
} from "@/components/ui/activity-filters";

const TYPES = [
  { id: "t-call", name: "Call" },
  { id: "t-wa", name: "WhatsApp" },
  { id: "t-email", name: "Email" },
  { id: "t-meeting", name: "Meeting" },
  { id: "t-visit", name: "Site visit" },
  { id: "t-note", name: "Note" },
];

const PEOPLE = [
  { id: "u1", name: "Priya Shah", hue: "blue" as const },
  { id: "u2", name: "Manoj K", hue: "green" as const },
];

const START: ActivityFiltersValue = {
  type: "all",
  teammates: [],
  range: null,
  rollup: true,
};

/** A company's Activity filters: the type chips, Teammate, the date and the roll-up switch. */
export function activityFilters(): ReactNode {
  const [value, setValue] = useState(START);
  return (
    <Wrapper className="block">
      <ActivityFilters
        types={TYPES}
        people={PEOPLE}
        rollupLabel="Include contacts, leads and deals"
        value={value}
        onChange={setValue}
      />
    </Wrapper>
  );
}

/** A project's: its roll-up reads Include tagged work; a custom type sits in the workspace's order. */
export function activityFiltersProject(): ReactNode {
  const [value, setValue] = useState<ActivityFiltersValue>({
    ...START,
    type: "t-demo",
    rollup: false,
  });
  return (
    <Wrapper className="block">
      <ActivityFilters
        types={[...TYPES, { id: "t-demo", name: "Showroom demo" }]}
        people={PEOPLE}
        rollupLabel="Include tagged work"
        value={value}
        onChange={setValue}
      />
    </Wrapper>
  );
}

/** Off while the tab loads; a contact has no roll-up switch. */
export function activityFiltersDisabled(): ReactNode {
  return (
    <Wrapper className="block">
      <ActivityFilters
        types={TYPES}
        people={PEOPLE}
        value={START}
        onChange={() => {}}
        disabled
      />
    </Wrapper>
  );
}
