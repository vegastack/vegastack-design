"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { HeroPanel } from "@/components/ui/hero-panel";
import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import { makeArtifacts } from "../../../../packages/ui/registry/blocks/start-page-01/components/make-artifacts";
import { MakePrompt } from "../../../../packages/ui/registry/blocks/start-page-01/components/make-prompt";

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

const PEEKS = [
  "start-6 -bottom-3 h-14 w-22 -rotate-6 bg-file-doc-subtle",
  "start-1/3 -bottom-5 h-14 w-24 rotate-3 bg-file-sheet-subtle",
  "end-1/3 -bottom-4 h-14 w-22 -rotate-2 bg-file-image-subtle",
  "end-6 -bottom-3 h-14 w-24 rotate-6 bg-file-audio-subtle",
];

/** `art` and `searching`: a module's home that opens with a search field. */
export function heroPanelSearch(): ReactNode {
  const [query, setQuery] = useState("");
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <HeroPanel
        variant="aurora"
        tone="lilac"
        titleAs="h2"
        title="What are you working on?"
        searching={query !== ""}
        art={PEEKS.map((place) => (
          <span key={place} className={`absolute rounded-control ${place}`} />
        ))}
      >
        <InputGroup className="h-12 rounded-block bg-background px-1.5">
          <InputGroupInput
            aria-label="Find or make something in the Library"
            placeholder="Find or make something"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </InputGroup>
      </HeroPanel>
    </Wrapper>
  );
}
