"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { BasisBadge } from "@/components/ui/basis-badge";

export function basisBadge(): ReactNode {
  return (
    <Wrapper>
      <BasisBadge basis="measured" showMeasured />
      <BasisBadge basis="estimated" />
      <BasisBadge basis="billed" />
      <BasisBadge basis="included" />
      <BasisBadge basis="missing" />
      <BasisBadge basis="unknown" />
      <BasisBadge basis="agent" />
    </Wrapper>
  );
}
