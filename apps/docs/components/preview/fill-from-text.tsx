"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { FillFromText } from "@/components/ui/fill-from-text";

/** The optional sentence above a form: it fills only the empty fields. */
export function fillFromText(): ReactNode {
  return (
    <Wrapper className="block">
      <FillFromText
        className="mx-auto max-w-md"
        onFill={() => {}}
        placeholder="Halo wants 40 downlights by Friday, Priya to quote"
      />
    </Wrapper>
  );
}
