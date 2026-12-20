"use client";

import type { ReactNode } from "react";
import { CalendarDays, UserRound } from "lucide-react";
import { Wrapper } from "./wrapper";
import { FirstLine } from "@/components/ui/first-line";

/** A record's first activity line: how it was made, and each decision. */
export function firstLine(): ReactNode {
  return (
    <Wrapper className="block">
      <FirstLine
        className="mx-auto max-w-md"
        activity={
          <>
            <b>You</b> created this from one sentence
          </>
        }
        time="10:42"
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
            fill: "set",
          },
        ]}
      />
    </Wrapper>
  );
}
