"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/reference-chip` (dogfoods the registry) → auto-scanned.
import { ReferenceChip } from "@/components/ui/reference-chip";

const REFERENCE = "SYS-0192F7A4-7C31-7B02-9E11-653838F60002";

/** A click copies the whole reference; the chip shows enough of it to recognise. */
export function referenceChip(): ReactNode {
  return (
    <Wrapper className="gap-3">
      <span className="text-sm">Lumo 12W downlight, 3000K, 36°</span>
      <ReferenceChip value={REFERENCE} />
    </Wrapper>
  );
}

/** A short reference stays whole; `short` shows the host's own form. */
export function referenceChipForms(): ReactNode {
  return (
    <Wrapper className="gap-3">
      <ReferenceChip value="SYS-1042" />
      <ReferenceChip value={REFERENCE} short="…F60002" />
    </Wrapper>
  );
}
