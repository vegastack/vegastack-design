// @vegastack start-page-01@0.205.10 sha256-QGCxdeDtW47L1Dl2K0rhxnpN4s4e4t/yCXVKnS1Hg40=

"use client";

import * as React from "react";
import { ArrowUp, FileText } from "lucide-react";
import { Chip } from "@/components/ui/chip";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

/**
 * The hero's prompt: a pill field with the chosen type as a removable chip, and Make.
 *
 * @example
 * <HeroPanel title="Make something"><MakePrompt /></HeroPanel>
 */
export function MakePrompt() {
  const [type, setType] = React.useState<string | null>("Quote");
  return (
    <InputGroup shape="pill" className="h-12 bg-raised ps-1.5 pe-1.5">
      {type ? (
        <InputGroupAddon>
          <Chip
            size="sm"
            onRemove={() => setType(null)}
            removeLabel={`Remove ${type}`}
          >
            <FileText aria-hidden />
            {type}
          </Chip>
        </InputGroupAddon>
      ) : null}
      <InputGroupInput
        aria-label="Describe what to make"
        placeholder="Describe it"
        // Beside the chip a very narrow field would cut the words: it says nothing there.
        className="@max-[13rem]/hero:placeholder:text-transparent"
      />
      <InputGroupAddon align="inline-end">
        <InputGroupButton variant="default" size="icon-sm" aria-label="Make it">
          <ArrowUp />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}
