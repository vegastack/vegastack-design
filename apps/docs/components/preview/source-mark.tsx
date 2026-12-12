"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  SourceMark,
  SourcePopover,
  type SourceEntry,
} from "@/components/ui/source-mark";

const SOURCES: SourceEntry[] = [
  {
    kind: "web",
    label: "abclighting.in",
    href: "https://abclighting.in/contact",
    date: "2026-12-03T10:00:00Z",
    quote: "Head office: Baner Road, Pune 411045",
  },
  {
    kind: "email",
    label: "Email of 3 Dec",
    date: "2026-12-03T10:00:00Z",
    quote: "Our office moved to Baner last month.",
  },
];

/** A filled value with its mark: hover or focus it (tap on touch) for who filled it and the sources. */
export function sourceMark(): ReactNode {
  return (
    <Wrapper>
      <p className="text-sm">
        Baner Road, Pune{" "}
        <SourceMark by="Sales agent" confidence="medium" sources={SOURCES} />
      </p>
    </Wrapper>
  );
}

/** The card's body: who filled it and how sure, then each source with its date and quote. */
export function sourceMarkPopover(): ReactNode {
  return (
    <Wrapper>
      <div className="w-72 max-w-full rounded-card border border-border bg-popover p-2.5">
        <SourcePopover by="Sales agent" confidence="medium" sources={SOURCES} />
      </div>
    </Wrapper>
  );
}

/** Other sources: a business card, a recording, a provider; a quote the reader can't open is left out. */
export function sourceMarkKinds(): ReactNode {
  return (
    <Wrapper>
      <div className="w-72 max-w-full rounded-card border border-border bg-popover p-2.5">
        <SourcePopover
          by="Business card"
          confidence="high"
          sources={[
            {
              kind: "card",
              label: "Business card",
              date: "2026-11-20T10:00:00Z",
              quote: "Vikram Rao · Purchase head",
            },
            {
              kind: "recording",
              label: "Call with Vikram",
              date: "2026-12-01T10:00:00Z",
            },
            {
              kind: "provider",
              label: "Company registry",
              date: "2026-10-02T10:00:00Z",
            },
          ]}
        />
      </div>
    </Wrapper>
  );
}

/** Loading, an error, and a value with no sources listed. */
export function sourceMarkStates(): ReactNode {
  return (
    <Wrapper className="items-start">
      {[
        <SourcePopover key="l" by="Sales agent" loading />,
        <SourcePopover key="e" by="Sales agent" error />,
        <SourcePopover key="n" by="Priya Shah" confidence="low" />,
      ].map((body, index) => (
        <div
          key={index}
          className="w-60 max-w-full rounded-card border border-border bg-popover p-2.5"
        >
          {body}
        </div>
      ))}
    </Wrapper>
  );
}
