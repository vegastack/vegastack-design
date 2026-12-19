"use client";

import type { ReactNode } from "react";
import { CalendarDays, Flag, UserRound } from "lucide-react";
import { Wrapper } from "./wrapper";
import { DecisionsSent } from "@/components/ui/decisions-sent";

/** Under a sent message: one row each, "you chose" on the ones you set. */
export function decisionsSent(): ReactNode {
  return (
    <Wrapper className="block">
      <DecisionsSent
        decisions={[
          {
            id: "to",
            glyph: <UserRound />,
            sentence: (
              <>
                for <b>Priya Nair</b>
              </>
            ),
            fill: "sure",
          },
          {
            id: "due",
            glyph: <CalendarDays />,
            sentence: (
              <>
                due <b>Fri 25 Dec</b>
              </>
            ),
            fill: "check",
          },
          {
            id: "prio",
            glyph: <Flag />,
            sentence: (
              <>
                <b>High</b> priority
              </>
            ),
            fill: "set",
          },
        ]}
      />
    </Wrapper>
  );
}
