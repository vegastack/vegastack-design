"use client";

import type { ReactNode } from "react";
import * as React from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/chip` (dogfoods the registry) → auto-scanned.
import { Chip, ComposerChipRow } from "@/components/ui/chip";
import { CalendarDays, Flag, MoreHorizontal, UserRound } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";

export function chip(): ReactNode {
  return (
    <Wrapper className="flex-col items-center gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Chip>Uncategorized</Chip>
        <Chip hue="blue">B2B</Chip>
        <Chip hue="green">SaaS</Chip>
        <Chip hue="purple">Enterprise</Chip>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Chip size="md" active>
          Status: Open
        </Chip>
        <Chip size="md" active={false}>
          Owner
        </Chip>
      </div>
    </Wrapper>
  );
}

export function chipSizes(): ReactNode {
  // `sm` (28px) is the inline tag tier; `md` (32px) lines up with Buttons and Inputs.
  return (
    <Wrapper className="items-center gap-3">
      <Chip size="sm">Inline · sm</Chip>
      <Chip size="md">Control · md</Chip>
    </Wrapper>
  );
}

export function chipHues(): ReactNode {
  return (
    <Wrapper>
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            "neutral",
            "blue",
            "cyan",
            "green",
            "lime",
            "yellow",
            "orange",
            "red",
            "pink",
            "magenta",
            "purple",
            "gray",
          ] as const
        ).map((hue) => (
          <Chip key={hue} hue={hue}>
            {hue}
          </Chip>
        ))}
      </div>
    </Wrapper>
  );
}

export function chipRemovable(): ReactNode {
  return <ChipRemovableExample />;
}

function ChipRemovableExample() {
  // Every remove control is a real 24x24 target, at both tiers — the WCAG 2.5.8 floor
  // is the button's own border box, not an invisible pseudo-element.
  const [labels, setLabels] = React.useState([
    "Design partner",
    "Priority",
    "EMEA",
  ]);
  const hues = ["purple", "orange", "cyan"] as const;
  return (
    <Wrapper className="flex-col items-center gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {labels.map((label, index) => (
          <Chip
            key={label}
            hue={hues[index % hues.length]}
            onRemove={() =>
              setLabels((prev) => prev.filter((item) => item !== label))
            }
            removeLabel={`Remove ${label}`}
          >
            <span className="min-w-0 truncate">{label}</span>
          </Chip>
        ))}
      </div>
      {labels.length === 0 ? (
        <p className="text-xs text-muted-foreground">No labels</p>
      ) : null}
    </Wrapper>
  );
}

/** Tokens and states are pills: chips, badges, counts, a switch, a person. */
export function shapeTokens(): ReactNode {
  return (
    <Wrapper>
      <Chip>Lighting</Chip>
      <Chip hue="blue">Downlights</Chip>
      <Badge variant="outline">Customer</Badge>
      <Badge variant="success">Active</Badge>
      <Badge>12</Badge>
      <Switch aria-label="Record what I open" defaultChecked />
      <Avatar>
        <AvatarFallback>MK</AvatarFallback>
      </Avatar>
    </Wrapper>
  );
}

/**
 * The field chips of a composer's chip row (New task): a filled `value`, a `suggested` value with
 * its sparkle, a `placeholder` naming the empty field, and one whose picker is open; then a row
 * with `wrap`, its chips on two lines.
 */
export function chipField(): ReactNode {
  return (
    <Wrapper className="flex-col items-start gap-4">
      <ComposerChipRow aria-label="Task details" className="w-full max-w-120">
        <Chip
          variant="value"
          render={<button type="button" aria-haspopup="dialog" />}
        >
          <UserRound aria-hidden />
          Me
        </Chip>
        <Chip
          variant="suggested"
          render={<button type="button" aria-haspopup="dialog" />}
        >
          <CalendarDays aria-hidden />
          Fri 11 Dec
        </Chip>
        <Chip
          variant="value"
          render={<button type="button" aria-haspopup="dialog" aria-expanded />}
        >
          Orchid Hotels
        </Chip>
        <Chip
          variant="placeholder"
          render={<button type="button" aria-haspopup="dialog" />}
        >
          <Flag aria-hidden />
          Priority
        </Chip>
        <Chip
          variant="placeholder"
          render={<button type="button" aria-haspopup="menu" />}
        >
          <MoreHorizontal aria-hidden />
          More
        </Chip>
      </ComposerChipRow>
      {/* `wrap`: what a reading found, every chip in view on a narrow box. */}
      <ComposerChipRow
        wrap
        aria-label="What was read"
        className="w-full max-w-64"
      >
        <Chip
          variant="value"
          render={<button type="button" aria-haspopup="dialog" />}
        >
          Call
        </Chip>
        <Chip
          variant="value"
          render={<button type="button" aria-haspopup="dialog" />}
        >
          <UserRound aria-hidden />
          Meera Shah
        </Chip>
        <Chip
          variant="value"
          render={<button type="button" aria-haspopup="dialog" />}
        >
          Connected
        </Chip>
        <Chip
          variant="value"
          render={<button type="button" aria-haspopup="dialog" />}
        >
          12 min
        </Chip>
        <Chip
          variant="suggested"
          render={<button type="button" aria-haspopup="dialog" />}
        >
          Stage: Quoted
        </Chip>
      </ComposerChipRow>
    </Wrapper>
  );
}
