"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { CountryFlag } from "@/components/ui/country-flag";

const SHOWN = [
  ["IN", "India"],
  ["AE", "United Arab Emirates"],
  ["GB", "United Kingdom"],
  ["US", "United States"],
] as const;

export function countryFlag(): ReactNode {
  return (
    <Wrapper className="flex-col items-start">
      {SHOWN.map(([code, name]) => (
        <span key={code} className="flex items-center gap-1.5 text-sm">
          <CountryFlag country={code} />
          {name}
        </span>
      ))}
    </Wrapper>
  );
}
