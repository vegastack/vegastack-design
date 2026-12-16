"use client";

import { useState, type ReactNode } from "react";
import { ListChecks, Sparkles } from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/composer-chip` (dogfoods the registry) → auto-scanned.
import { ComposerChip } from "@/components/ui/composer-chip";
import {
  ChatComposer,
  ChatComposerActions,
  ChatComposerActionsEnd,
  ChatComposerActionsStart,
  ChatComposerAddButton,
  ChatComposerAttachments,
  ChatComposerInput,
  ChatComposerSubmit,
} from "@/components/ui/chat-composer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const MODELS = ["Haiku 5.5", "Sonnet 5.5", "Opus 5.5"];

export function composerChip(): ReactNode {
  function Demo(): ReactNode {
    const [plan, setPlan] = useState(false);
    const [model, setModel] = useState(MODELS[0]!);
    return (
      <div className="flex items-center gap-1">
        <ComposerChip
          icon={<ListChecks />}
          pressed={plan}
          onPressedChange={setPlan}
          tooltip="Plan first: it reads and proposes, and changes nothing until you accept"
        >
          Plan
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
      <ComposerChip icon={<ListChecks />} defaultPressed={false}>
        Plan
      </ComposerChip>
      <ComposerChip icon={<ListChecks />} defaultPressed>
        Plan
      </ComposerChip>
      <ComposerChip menu icon={<Sparkles />}>
        Haiku 5.5
      </ComposerChip>
      <ComposerChip icon={<ListChecks />} defaultPressed disabled>
        Plan
      </ComposerChip>
      <ComposerChip
        readOnly
        icon={<Sparkles />}
        tooltip="Maintainers and editors change the model in the agent's settings"
      >
        Sonnet 5.5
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
        <ChatComposer onSubmit={() => {}} onStop={() => {}}>
          <ChatComposerAttachments>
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
          </ChatComposerAttachments>
          <ChatComposerInput placeholder="Ask the Assistant…" />
          <ChatComposerActions>
            <ChatComposerActionsStart>
              <ChatComposerAddButton onClick={() => {}} />
            </ChatComposerActionsStart>
            <ChatComposerActionsEnd>
              <ChatComposerSubmit />
            </ChatComposerActionsEnd>
          </ChatComposerActions>
        </ChatComposer>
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
