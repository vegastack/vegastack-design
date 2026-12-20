"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { NumberSource } from "@/components/ui/number-source";

export function numberSource(): ReactNode {
  return (
    <Wrapper>
      <NumberSource basis="measured" showMeasured />
      <NumberSource basis="estimated" />
      <NumberSource basis="billed" />
      <NumberSource basis="included" />
      <NumberSource basis="missing" />
      <NumberSource basis="unknown" />
      <NumberSource basis="agent" />
    </Wrapper>
  );
}
