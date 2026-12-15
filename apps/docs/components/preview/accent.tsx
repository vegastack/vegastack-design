"use client";

import * as React from "react";
import { ACCENTS, type AccentId } from "@vegastack/design-tokens/accents";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/accent` (dogfoods the registry) → auto-scanned.
import { AccentPicker } from "@/components/ui/accent-picker";
import { AccentPreview } from "@/components/ui/accent-preview";
import { TextSpinner } from "@/components/ui/text-spinner";

export function accent(): React.ReactNode {
  return <PickerExample />;
}

function PickerExample() {
  const [value, setValue] = React.useState<AccentId | null>("violet");
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <AccentPicker
        workspaceAccent="black"
        value={value}
        onValueChange={setValue}
      />
      <AccentPreview accent={value ?? "black"} />
    </Wrapper>
  );
}

export function accentColours(): React.ReactNode {
  return <ColoursExample />;
}

function ColoursExample() {
  const [value, setValue] = React.useState<AccentId>("black");
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <AccentPicker
        aria-label="Workspace theme"
        value={value}
        onValueChange={(next) => next && setValue(next)}
      />
    </Wrapper>
  );
}

/**
 * Agent presence (COL-32) in one accent: the focused composer's glow, a working line in Geist Pixel
 * with the bolt, and an agent's presence dot — the one warm note, drawn in that accent.
 */
function PresenceExample({ accent }: { accent: AccentId }) {
  return (
    <div
      data-accent={accent}
      aria-hidden="true"
      inert
      className="grid gap-3 text-sm @min-[34rem]/accent-row:grid-cols-2"
    >
      <div className="flex h-12 min-w-0 items-center rounded-overlay border border-input-focus bg-raised px-3.5 text-muted-foreground glow-presence surface-grain">
        Ask William anything…
      </div>
      <div className="flex min-w-0 items-center gap-3 px-1">
        <span className="relative flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
          W
          <span className="absolute -end-0.5 -bottom-0.5 size-2.5 rounded-full bg-presence ring-2 ring-card" />
        </span>
        <span className="flex min-w-0 items-center gap-2">
          <TextSpinner label="" className="text-presence" />
          <span className="min-w-0 truncate font-pixel text-muted-foreground">
            Searching the web
          </span>
        </span>
      </div>
    </div>
  );
}

export function accentRoles(): React.ReactNode {
  return (
    // `flex-nowrap`: a wrapping column measured its sections at the accent previews' narrow
    // container-query layout and left ~1,200px of blank space under each one.
    <Wrapper className="flex-col flex-nowrap items-stretch gap-8">
      {ACCENTS.map(({ id, label }) => (
        <section
          key={id}
          aria-label={label}
          className="@container/accent-row flex flex-col gap-3"
        >
          <span className="text-sm font-medium">{label}</span>
          <AccentPreview accent={id} />
          <PresenceExample accent={id} />
        </section>
      ))}
    </Wrapper>
  );
}
