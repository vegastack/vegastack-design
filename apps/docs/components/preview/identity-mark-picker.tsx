"use client";
import { useState, type ReactNode } from "react";
import {
  IdentityMarkPicker,
  type IdentityMarkSuggestion,
} from "@/components/ui/identity-mark-picker";
import { suggestMark } from "@/components/ui/identity-mark";
import type { IconValue } from "@/lib/icon-data";
import type { AvatarHue } from "@/components/ui/avatar";
import { Wrapper } from "./wrapper";

/** A space's settings row: its mark opens the picker; the name sits beside it. */
export function identityMarkPicker(): ReactNode {
  return <SpaceRow initial={{ kind: "icon", name: "rocket" }} hue="purple" />;
}

/** A space still stored as an emoji: the picker shows its mapped icon and hue; a pick replaces it. */
export function identityMarkPickerLegacy(): ReactNode {
  return <SpaceRow initial={{ kind: "emoji", char: "📚" }} hue={null} />;
}

/** A project's mark: nothing chosen yet, so the flag on the muted tile. */
export function identityMarkPickerProject(): ReactNode {
  const [value, setValue] = useState<IconValue | null>(null);
  const [hue, setHue] = useState<AvatarHue | null>(null);
  return (
    <Wrapper className="justify-start">
      <div className="flex min-w-0 items-center gap-3">
        <IdentityMarkPicker
          kind="project"
          name="Tower B fit-out"
          value={value}
          onValueChange={setValue}
          hue={hue}
          onHueChange={setHue}
          closeOnSelect={false}
          triggerLabel="Choose the project's icon"
        />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium">Tower B fit-out</span>
          <span className="truncate text-xs text-muted-foreground">
            Project · 14 open tasks
          </span>
        </div>
      </div>
    </Wrapper>
  );
}

function SpaceRow({
  initial,
  hue: initialHue,
}: {
  initial: IconValue;
  hue: AvatarHue | null;
}) {
  const [value, setValue] = useState<IconValue | null>(initial);
  const [hue, setHue] = useState<AvatarHue | null>(initialHue);
  return (
    <Wrapper className="justify-start">
      <div className="flex min-w-0 items-center gap-3">
        <IdentityMarkPicker
          kind="space"
          name="Launch"
          value={value}
          onValueChange={setValue}
          hue={hue}
          onHueChange={setHue}
          closeOnSelect={false}
          onRemove={() => setValue(null)}
        />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium">Launch</span>
          <span className="truncate text-xs text-muted-foreground">
            Space · 12 members
          </span>
        </div>
      </div>
    </Wrapper>
  );
}

/** A new space, its mark proposed by the app's AI: shown as suggested until kept or changed. */
export function identityMarkPickerSuggested(): ReactNode {
  return (
    <SuggestedRow
      name="Finance ops"
      meta="New space · suggested by AI"
      suggestion={{ icon: "wallet", hue: "green", source: "ai" }}
    />
  );
}

/** No AI available: the same state from `suggestMark`, the deterministic guess from the name. */
export function identityMarkPickerNameFallback(): ReactNode {
  const guess = suggestMark("Field service", "space");
  return (
    <SuggestedRow
      name="Field service"
      meta="New space · suggested from the name"
      suggestion={{ icon: guess.icon, hue: guess.hue, source: "name" }}
    />
  );
}

function SuggestedRow({
  name,
  meta,
  suggestion,
}: {
  name: string;
  meta: string;
  suggestion: IdentityMarkSuggestion;
}) {
  const [value, setValue] = useState<IconValue | null>(null);
  const [hue, setHue] = useState<AvatarHue | null>(null);
  return (
    <Wrapper className="justify-start">
      <div className="flex min-w-0 items-center gap-3">
        <IdentityMarkPicker
          kind="space"
          name={name}
          value={value}
          suggestion={suggestion}
          onValueChange={setValue}
          hue={hue}
          onHueChange={setHue}
          closeOnSelect={false}
        />
        <div className="flex min-w-0 flex-col">
          <span className="truncate text-sm font-medium">{name}</span>
          <span className="truncate text-xs text-muted-foreground">
            {value ? "Space · mark kept" : meta}
          </span>
        </div>
      </div>
    </Wrapper>
  );
}
