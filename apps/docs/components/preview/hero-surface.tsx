"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { StreakCount } from "@/components/ui/streak-count";
import {
  HeroSurface,
  type HeroSurfaceTone,
  type HeroSurfaceVariant,
} from "@/components/ui/hero-surface";

/** The check-in card's content (the style reference's sample): kicker, question, Start, last check-in. */
function CheckIn({
  variant,
  tone,
  moving,
}: {
  variant?: HeroSurfaceVariant;
  tone?: HeroSurfaceTone;
  moving?: boolean;
}): ReactNode {
  return (
    <HeroSurface
      variant={variant}
      tone={tone}
      moving={moving}
      className="w-full max-w-sm rounded-card p-5"
    >
      <div className="flex min-h-5 items-center gap-1.5 text-xs font-medium text-hero-ink-muted">
        <span>Check-in</span>
        <span className="ms-auto tabular-nums">
          <StreakCount count={12} />
        </span>
      </div>
      <p className="mt-2 font-serif text-xl">
        How does today look, with Kestrel at 11?
      </p>
      <div className="mt-4">
        <Button
          shape="pill"
          size="lg"
          className="bg-foreground px-4 text-background hover:bg-foreground/90"
        >
          Start check-in
        </Button>
      </div>
      <p className="mt-3 text-xs text-foreground/60">
        Last check-in yesterday at 18:10
      </p>
    </HeroSurface>
  );
}

/** The aurora (decision 26): three soft colour fields drifting slowly, with no edge (63). */
export function heroSurface(): ReactNode {
  return (
    <Wrapper className="bg-background">
      <CheckIn />
    </Wrapper>
  );
}

/** The three grounds: aurora, conic and the still warm grain. */
export function heroSurfaceVariants(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-1 items-start gap-6 bg-background md:grid-cols-3">
      <CheckIn variant="aurora" />
      <CheckIn variant="conic" />
      <CheckIn variant="grain-soft" />
    </Wrapper>
  );
}

/** The aurora's tones: the accent's fields, lilac and warm. */
export function heroSurfaceTones(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-1 items-start gap-6 bg-background md:grid-cols-3">
      <CheckIn tone="accent" />
      <CheckIn tone="lilac" />
      <CheckIn tone="warm" />
    </Wrapper>
  );
}

/** `moving={false}`: a still frame (what reduced motion shows too). */
export function heroSurfaceStill(): ReactNode {
  return (
    <Wrapper className="bg-background">
      <CheckIn moving={false} />
    </Wrapper>
  );
}
