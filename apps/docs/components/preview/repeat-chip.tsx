"use client";

import { type ReactNode, useState } from "react";
import { Wrapper } from "./wrapper";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  RecurrencePicker,
  type RecurrenceValue,
} from "@/components/ui/recurrence-picker";
import { RepeatChip } from "@/components/ui/repeat-chip";

const PRESETS = [
  {
    id: "daily",
    label: "Every day",
    value: { freq: "daily", interval: 1, ends: { kind: "never" } },
  },
  {
    id: "weekly",
    label: "Every week on Wednesday",
    value: {
      freq: "weekly",
      interval: 1,
      weekdays: ["WE"],
      ends: { kind: "never" },
    },
  },
] satisfies { id: string; label: string; value: RecurrenceValue }[];

/** The chip opens the picker; what you choose is what it says. */
export function repeatChip(): ReactNode {
  const [value, setValue] = useState<RecurrenceValue | null>(PRESETS[1]!.value);
  const preset = PRESETS.find((p) => p.value.freq === value?.freq);
  return (
    <Wrapper>
      <Popover>
        <PopoverTrigger
          render={
            <RepeatChip
              face={value ? "live" : "none"}
              sentence={preset?.label ?? "Custom repeat"}
            />
          }
        />
        <PopoverContent className="w-80">
          <RecurrencePicker
            value={value}
            onChange={setValue}
            presets={PRESETS}
            noneLabel="Doesn't repeat"
            preview={["Wed 16 Dec", "Wed 23 Dec", "Wed 30 Dec"]}
          />
        </PopoverContent>
      </Popover>
    </Wrapper>
  );
}

/** The four faces. */
export function repeatChipFaces(): ReactNode {
  return (
    <Wrapper className="flex-col items-start gap-1">
      <RepeatChip face="none" />
      <RepeatChip face="live" sentence="Every week on Wednesday" />
      <RepeatChip face="stopped" />
      <RepeatChip face="ended" />
    </Wrapper>
  );
}
