"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { HeroPanel } from "@/components/ui/hero-panel";
import { makeArtifacts } from "../../../../packages/ui/registry/blocks/make-01/components/make-artifacts";
import { MakePrompt } from "../../../../packages/ui/registry/blocks/make-01/components/make-prompt";

/** The neutral hero: the surface with grain, the prompt, and five real artifacts at one scale. */
export function heroPanel(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <HeroPanel
        titleAs="h2"
        title="Make something that works for you"
        artifacts={makeArtifacts()}
      >
        <MakePrompt />
      </HeroPanel>
    </Wrapper>
  );
}

/** `variant="ink"`: the ink panel with a faint brand light from below (the surface tone in dark). */
export function heroPanelInk(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <HeroPanel
        variant="ink"
        titleAs="h2"
        title="Make something that works for you"
        artifacts={makeArtifacts()}
      >
        <MakePrompt />
      </HeroPanel>
    </Wrapper>
  );
}

/** `variant="aurora"`: the panel on a `HeroSurface` ground. */
export function heroPanelAurora(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <HeroPanel
        variant="aurora"
        titleAs="h2"
        title="Make something that works for you"
        artifacts={makeArtifacts()}
      >
        <MakePrompt />
      </HeroPanel>
    </Wrapper>
  );
}
