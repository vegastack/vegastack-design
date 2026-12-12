"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  ACTIVITY_TYPE_ICONS,
  ActivityTypeChips,
  type ActivityTypeChip,
} from "@/components/ui/activity-type-chips";

const TYPES: ActivityTypeChip[] = (
  [
    ["call", "Call"],
    ["whatsapp", "WhatsApp"],
    ["email", "Email"],
    ["meeting", "Meeting"],
    ["site_visit", "Site visit"],
    ["note", "Note"],
  ] as const
).map(([key, label]) => {
  const Icon = ACTIVITY_TYPE_ICONS[key];
  return { id: key, label, icon: <Icon /> };
});

function Demo({ initial }: { initial: string | null }) {
  const [value, setValue] = React.useState(initial);
  return <ActivityTypeChips types={TYPES} value={value} onChange={setValue} />;
}

export function activityTypeChips(): ReactNode {
  return (
    <Wrapper className="justify-start">
      <Demo initial="call" />
    </Wrapper>
  );
}

export function activityTypeChipsPreselected(): ReactNode {
  return (
    <Wrapper className="justify-start">
      <Demo initial="whatsapp" />
    </Wrapper>
  );
}

export function activityTypeChipsStates(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <ActivityTypeChips
        types={TYPES}
        value="note"
        onChange={() => undefined}
        disabled
      />
      <ActivityTypeChips
        types={[]}
        value={null}
        onChange={() => undefined}
        loading
      />
    </Wrapper>
  );
}
