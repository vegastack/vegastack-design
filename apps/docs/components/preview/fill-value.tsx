"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { DatePicker } from "@/components/ui/date-picker";
import { FillControl, FillValue } from "@/components/ui/fill-value";

/** By who filled it: sure, check, set by you, empty, plain. */
export function fillValue(): ReactNode {
  return (
    <Wrapper className="flex-col items-start text-sm">
      <FillValue fill="sure" reason="Priya owns Halo Hotels">
        Priya Nair
      </FillValue>
      <FillValue fill="check">Fri 25 Dec</FillValue>
      <FillValue fill="set">High</FillValue>
      <FillValue fill="empty" />
      <FillValue fill="plain">Sales</FillValue>
      <FillValue fill="sure" aiOff>
        Priya Nair (smart input off)
      </FillValue>
    </Wrapper>
  );
}

/** In a chip: the amber icon instead of "Check this". */
export function fillValueCompact(): ReactNode {
  return (
    <Wrapper className="text-sm">
      <span className="inline-flex h-7 items-center rounded-item bg-tag-orange/10 px-2.5">
        <FillValue fill="check" compact>
          Fri 25 Dec
        </FillValue>
      </span>
    </Wrapper>
  );
}

/** On a picker that draws its own value: marked, with the reason, until you pick another day. */
export function fillControl(): ReactNode {
  const [due, setDue] = useState<Date | undefined>(new Date(2026, 11, 25));
  const [mine, setMine] = useState(false);
  return (
    <Wrapper>
      <FillControl
        fill={mine ? "set" : "check"}
        reason="You typed “before Christmas”"
      >
        <DatePicker
          aria-label="Due"
          locale="en-US"
          value={due}
          onValueChange={(next) => {
            setDue(next);
            setMine(true);
          }}
        />
      </FillControl>
    </Wrapper>
  );
}
