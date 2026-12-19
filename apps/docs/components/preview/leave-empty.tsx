"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { LeaveEmpty } from "@/components/ui/leave-empty";

/** "None fits": leaves the field empty. */
export function leaveEmpty(): ReactNode {
  return (
    <Wrapper className="block">
      <div className="mx-auto w-72 rounded-card bg-popover p-1.5">
        <LeaveEmpty onSelect={() => {}} />
      </div>
    </Wrapper>
  );
}
