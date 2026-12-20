"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Underline } from "@/components/ui/underline";

/** Sure, check, set by you, and open (its picker showing). */
export function underline(): ReactNode {
  return (
    <Wrapper className="text-base">
      <p>
        Remind <Underline>Rohit</Underline> about the Halo quote{" "}
        <Underline mark="check">next week</Underline> with{" "}
        <Underline mark="set">the usual discount</Underline>, from{" "}
        <Underline open>Sales</Underline>.
      </p>
    </Wrapper>
  );
}
