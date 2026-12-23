"use client";

import { useState, type ReactNode } from "react";
import { CalendarDays, Flag, UserRound } from "lucide-react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import type { Decision } from "@/components/ui/decision-line";
import { DecisionsSent } from "@/components/ui/decisions-sent";
import { Popover, PopoverContent } from "@/components/ui/popover";

const DECISIONS: Decision[] = [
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
];

/** Under a sent message: one row each, "you chose" on the ones you set. */
export function decisionsSent(): ReactNode {
  return (
    <Wrapper className="block">
      <DecisionsSent decisions={DECISIONS} />
    </Wrapper>
  );
}

/** Until the agent reads them: each value dotted, a tap opens its picker under the phrase. */
export function decisionsSentSelect(): ReactNode {
  return <DecisionsSentSelect />;
}

function DecisionsSentSelect() {
  const [day, setDay] = useState("Fri 25 Dec");
  const [open, setOpen] = useState<{ id: string; anchor: HTMLElement } | null>(
    null,
  );
  return (
    <Wrapper className="block">
      <DecisionsSent
        decisions={DECISIONS.map((d) =>
          d.id === "due"
            ? {
                ...d,
                fill: day === "Fri 25 Dec" ? "check" : "set",
                sentence: (
                  <>
                    due <b>{day}</b>
                  </>
                ),
              }
            : d,
        )}
        onSelect={(id, anchor) => setOpen({ id, anchor })}
      />
      <Popover
        open={open != null}
        onOpenChange={(next) => {
          if (!next) setOpen(null);
        }}
      >
        <PopoverContent
          anchor={open?.anchor}
          align="start"
          aria-label="Change it"
          className="w-44 gap-1 p-2"
        >
          {["Fri 25 Dec", "Mon 28 Dec", "Fri 1 Jan"].map((option) => (
            <Button
              key={option}
              variant="ghost"
              size="sm"
              className="justify-start"
              onClick={() => {
                setDay(option);
                setOpen(null);
              }}
            >
              {option}
            </Button>
          ))}
        </PopoverContent>
      </Popover>
    </Wrapper>
  );
}
