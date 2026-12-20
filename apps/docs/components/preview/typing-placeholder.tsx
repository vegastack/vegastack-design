"use client";

import type { ReactNode } from "react";
import { Mic, Search } from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/typing-placeholder` (dogfoods the registry) → auto-scanned.
import { TypingPlaceholder } from "@/components/ui/typing-placeholder";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";

const ASKS = [
  "Check Q-219 for Orchid against Price list v7",
  "Why did Halo's margin drop in November?",
  "Is the 12% discount on Q-212 safe?",
];

/** The person's own asks, typed one after another where a prompt's hint sits. */
export function typingPlaceholder(): ReactNode {
  return (
    <Wrapper className="items-center justify-center">
      <div className="flex h-12 w-full max-w-120 items-center gap-2 rounded-capsule border border-border bg-surface ps-5 pe-1.5 text-chat">
        <TypingPlaceholder examples={ASKS} className="flex-1" />
        <Mic aria-hidden className="size-4 text-muted-foreground" />
      </div>
    </Wrapper>
  );
}

/** The same asks as a field's own placeholder: `InputGroupInput typePlaceholder`. */
export function typingPlaceholderInputGroup(): ReactNode {
  return (
    <Wrapper className="items-center justify-center">
      <InputGroup shape="pill" className="max-w-120">
        <InputGroupAddon>
          <Search aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          aria-label="Search"
          placeholder="Search"
          typePlaceholder={{ examples: ASKS }}
        />
      </InputGroup>
    </Wrapper>
  );
}
