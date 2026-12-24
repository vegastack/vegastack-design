"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/model-effort-menu` (dogfoods the registry) → auto-scanned.
import {
  ModelEffortMenu,
  type EffortLevel,
  type ModelOption,
} from "@/components/ui/model-effort-menu";

const MODELS: ModelOption[] = [
  {
    id: "haiku",
    name: "Haiku 5.5",
    line: "Fast. Quick answers and sorting",
    provider: "anthropic",
  },
  {
    id: "sonnet",
    name: "Sonnet 5.6",
    line: "Balanced. Everyday work and writing",
    provider: "anthropic",
    isDefault: true,
  },
  {
    id: "opus",
    name: "Opus 5.6",
    line: "Most capable. The hardest problems",
    provider: "anthropic",
  },
];
const MORE: ModelOption[] = [
  { id: "luna", name: "GPT-6 Luna", line: "Fast", provider: "openai" },
  { id: "sol", name: "GPT-6.2 Sol", line: "Balanced", provider: "openai" },
  {
    id: "astra",
    name: "GPT-6.3 Astra",
    line: "Most capable",
    provider: "openai",
  },
  {
    id: "flash",
    name: "Gemini 3.5 Flash-Lite",
    line: "Fast",
    provider: "google",
  },
  {
    id: "helium",
    name: "Gemini 3.5 Helium",
    line: "Balanced",
    provider: "google",
  },
  {
    id: "carbon",
    name: "Gemini 4 Carbon",
    line: "Most capable",
    provider: "google",
  },
];

const LEVELS: Record<string, EffortLevel[]> = {
  haiku: ["low", "medium", "high"],
};

export function modelEffortMenu(): ReactNode {
  function Demo(): ReactNode {
    const [model, setModel] = useState("sonnet");
    const [effort, setEffort] = useState<EffortLevel>("medium");
    return (
      <ModelEffortMenu
        models={MODELS}
        moreModels={MORE}
        modelId={model}
        onModel={setModel}
        efforts={LEVELS[model] ?? ["low", "medium", "high", "max"]}
        effort={effort}
        onEffort={setEffort}
        maxNote="Max thinks longest and uses more of your limit."
      />
    );
  }
  return (
    <Wrapper className="items-end">
      <Demo />
    </Wrapper>
  );
}

export function modelEffortMenuReadOnly(): ReactNode {
  return (
    <Wrapper>
      <ModelEffortMenu
        models={MODELS}
        modelId="haiku"
        efforts={["low", "medium", "high"]}
        effort="high"
        readOnly
      />
    </Wrapper>
  );
}

export function modelEffortMenuNoEffort(): ReactNode {
  return (
    <Wrapper>
      <ModelEffortMenu models={MODELS} modelId="haiku" onModel={() => {}} />
    </Wrapper>
  );
}
