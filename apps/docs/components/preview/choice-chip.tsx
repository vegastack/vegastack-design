"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { ChoiceChip, ChoiceChipGroup } from "@/components/ui/choice-chip";
import { Field, FieldLabel } from "@/components/ui/field";

/** A report's category: one of five short words, all in view. */
export function choiceChip(): ReactNode {
  const [category, setCategory] = React.useState("slow");
  return (
    <Wrapper className="items-stretch bg-background">
      <Field className="mx-auto w-full max-w-lg">
        <FieldLabel>Category</FieldLabel>
        <ChoiceChipGroup
          value={category}
          onValueChange={(value) => setCategory(value as string)}
        >
          <ChoiceChip value="broken">Something&apos;s broken</ChoiceChip>
          <ChoiceChip value="slow">Slow</ChoiceChip>
          <ChoiceChip value="data">Wrong data</ChoiceChip>
          <ChoiceChip value="idea">Idea</ChoiceChip>
          <ChoiceChip value="other">Other</ChoiceChip>
        </ChoiceChipGroup>
      </Field>
    </Wrapper>
  );
}

/** One option not on offer, and a whole group while its form is sending. */
export function choiceChipDisabled(): ReactNode {
  return (
    <Wrapper className="items-stretch bg-background">
      <div className="mx-auto flex w-full max-w-lg flex-col gap-6">
        <Field>
          <FieldLabel>Repeat</FieldLabel>
          <ChoiceChipGroup defaultValue="week">
            <ChoiceChip value="day">Every day</ChoiceChip>
            <ChoiceChip value="week">Every week</ChoiceChip>
            <ChoiceChip value="month" disabled>
              Every month
            </ChoiceChip>
          </ChoiceChipGroup>
        </Field>
        <Field>
          <FieldLabel>Category</FieldLabel>
          <ChoiceChipGroup defaultValue="idea" disabled>
            <ChoiceChip value="broken">Something&apos;s broken</ChoiceChip>
            <ChoiceChip value="idea">Idea</ChoiceChip>
          </ChoiceChipGroup>
        </Field>
      </div>
    </Wrapper>
  );
}
