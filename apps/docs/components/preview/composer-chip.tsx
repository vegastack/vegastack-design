"use client";

import { useState, type ReactNode } from "react";
import { Globe, Sparkles } from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/composer-chip` (dogfoods the registry) → auto-scanned.
import { ComposerChip } from "@/components/ui/composer-chip";
import {
  Composer,
  ComposerActions,
  ComposerActionsEnd,
  ComposerActionsStart,
  ComposerAddButton,
  ComposerAttachments,
  ComposerInput,
  ComposerSubmit,
} from "@/components/ui/composer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const MODELS = ["Haiku 5.5", "Sonnet 5.6", "Opus 5.6"];

export function composerChip(): ReactNode {
  function Demo(): ReactNode {
    const [web, setWeb] = useState(false);
    const [model, setModel] = useState(MODELS[0]!);
    return (
      <div className="flex items-center gap-1">
        <ComposerChip
          icon={<Globe />}
          pressed={web}
          onPressedChange={setWeb}
          tooltip="Look things up on the web for this message"
        >
          Web search
        </ComposerChip>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <ComposerChip
                menu
                icon={<Sparkles />}
                aria-label={`Model: ${model}`}
              >
                {model}
              </ComposerChip>
            }
          />
          <DropdownMenuContent align="start">
            <DropdownMenuGroup>
              <DropdownMenuRadioGroup
                value={model}
                onValueChange={(value) => setModel(value as string)}
              >
                {MODELS.map((m) => (
                  <DropdownMenuRadioItem key={m} value={m}>
                    {m}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }
  return (
    <Wrapper>
      <Demo />
    </Wrapper>
  );
}

export function composerChipStates(): ReactNode {
  return (
    <Wrapper>
      <ComposerChip icon={<Globe />} defaultPressed={false}>
        Web search
      </ComposerChip>
      <ComposerChip icon={<Globe />} defaultPressed>
        Web search
      </ComposerChip>
      <ComposerChip menu icon={<Sparkles />}>
        Haiku 5.5
      </ComposerChip>
      <ComposerChip icon={<Globe />} defaultPressed disabled>
        Web search
      </ComposerChip>
      <ComposerChip
        readOnly
        icon={<Sparkles />}
        tooltip="Maintainers and editors change the model in the agent's settings"
      >
        Sonnet 5.6
      </ComposerChip>
    </Wrapper>
  );
}

/** A long paste kept as an attachment: "Pasted · 289 lines", or characters for one long line. A click previews it; × takes it off. */
export function composerChipPasted(): ReactNode {
  function Demo(): ReactNode {
    const [chips, setChips] = useState([
      { id: "a", pasted: { lines: 289 } },
      { id: "b", pasted: { characters: 6166 } },
    ] as { id: string; pasted: { lines: number } | { characters: number } }[]);
    return (
      <div className="flex w-full max-w-2xl flex-col gap-6">
        <Composer onSubmit={() => {}} onStop={() => {}}>
          <ComposerAttachments>
            {chips.map((chip) => (
              <ComposerChip
                key={chip.id}
                pasted={chip.pasted}
                onClick={() => {}}
                aria-haspopup="dialog"
                onRemove={() =>
                  setChips((all) => all.filter((c) => c.id !== chip.id))
                }
              />
            ))}
          </ComposerAttachments>
          <ComposerInput placeholder="Ask the Assistant…" />
          <ComposerActions>
            <ComposerActionsStart>
              <ComposerAddButton onClick={() => {}} />
            </ComposerActionsStart>
            <ComposerActionsEnd>
              <ComposerSubmit />
            </ComposerActionsEnd>
          </ComposerActions>
        </Composer>
        <div
          data-demo="pasted-chips"
          className="flex flex-wrap items-center gap-1.5"
        >
          <ComposerChip
            pasted={{ lines: 1 }}
            onClick={() => {}}
            onRemove={() => {}}
          />
          <ComposerChip
            pasted={{ lines: 289 }}
            onClick={() => {}}
            onRemove={() => {}}
          />
          <ComposerChip
            pasted={{ characters: 6166 }}
            onClick={() => {}}
            onRemove={() => {}}
          />
          <ComposerChip pasted={{ lines: 12_480 }} onClick={() => {}} />
        </div>
      </div>
    );
  }
  return (
    <Wrapper className="flex-col items-stretch p-4 sm:p-6">
      <Demo />
    </Wrapper>
  );
}
