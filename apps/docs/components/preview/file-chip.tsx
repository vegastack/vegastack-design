"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { FileChip } from "@/components/ui/file-chip";

export function fileChip(): ReactNode {
  return (
    <Wrapper>
      <FileChip
        name="Q3 pricing.pdf"
        size={2_516_582}
        mimeType="application/pdf"
        onOpen={() => {}}
      />
    </Wrapper>
  );
}

/** Upload kinds, Google's own files, an uploading file and a failed upload. */
export function fileChipStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-start gap-2">
      <FileChip
        name="Fixture schedule.xlsx"
        size={48_210}
        mimeType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        onOpen={() => {}}
      />
      <FileChip
        name="Q3 plan"
        mimeType="application/vnd.google-apps.document"
        href="#doc"
      />
      <FileChip
        name="Budget"
        mimeType="application/vnd.google-apps.spreadsheet"
        href="#sheet"
      />
      <FileChip
        name="Kickoff deck"
        mimeType="application/vnd.google-apps.presentation"
        href="#slides"
      />
      <FileChip
        name="Site photo.svg"
        size={1_204_000}
        mimeType="image/svg+xml"
        thumbnailUrl="/preview/landscape.svg"
        onOpen={() => {}}
      />
      <FileChip name="Survey notes.docx" size={93_000} status="uploading" />
      <FileChip name="Large drawing.dwg" size={88_000_000} status="failed" />
    </Wrapper>
  );
}
