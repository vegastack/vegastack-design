"use client";
import type { ReactNode } from "react";
import { IdentityMark, emojiToIcon } from "@/components/ui/identity-mark";
import type { PersonAvatarSize } from "@/components/ui/person-avatar";
import { Wrapper } from "./wrapper";

const SPACES = [
  {
    name: "Launch",
    meta: "12 members · 3 agents working",
    icon: { kind: "icon", name: "rocket" },
    hue: "purple",
  },
  {
    name: "Purchase",
    meta: "8 members · updated 2h ago",
    icon: { kind: "icon", name: "receipt" },
    hue: "green",
  },
  {
    name: "Field service",
    meta: "21 members · 1 needs you",
    icon: { kind: "icon", name: "hard-hat" },
    hue: "orange",
  },
  {
    name: "Design",
    meta: "Stored as 🎨 — drawn as its icon",
    icon: { kind: "emoji", char: "🎨" },
    hue: null,
  },
  {
    name: "Everyone",
    meta: "42 members",
    icon: { kind: "icon", name: "building-complex" },
    hue: "blue",
  },
  { name: "My space", meta: "Only you", icon: null, hue: null },
] as const;

/** A column of spaces: each identified by its mark, its name and one line of what is happening. */
export function identityMark(): ReactNode {
  return (
    <Wrapper className="justify-start">
      <ul className="flex w-full max-w-sm flex-col gap-1">
        {SPACES.map((space) => (
          <li
            key={space.name}
            className="flex min-w-0 items-start gap-3 rounded-item px-2 py-1.5"
          >
            <IdentityMark
              kind="space"
              icon={space.icon}
              hue={space.hue}
              access={space.name === "My space" ? "personal" : "open"}
              size="default"
            />
            <div className="flex min-w-0 flex-col">
              <span className="truncate text-sm font-medium">{space.name}</span>
              <span className="truncate text-xs text-muted-foreground">
                {space.meta}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </Wrapper>
  );
}

const SIZES: PersonAvatarSize[] = ["2xs", "xs", "sm", "default", "lg", "xl"];

/** The avatar steps, 16 to 64px: the tile's corner and the icon scale with it. */
export function identityMarkSizes(): ReactNode {
  return (
    <Wrapper>
      {SIZES.map((size) => (
        <IdentityMark
          key={size}
          kind="project"
          icon={{ kind: "icon", name: "milestone" }}
          hue="orange"
          size={size}
          label={`Tower B, ${size}`}
        />
      ))}
    </Wrapper>
  );
}

/** The three kinds with nothing chosen, and a muted tile with no hue. */
export function identityMarkKinds(): ReactNode {
  return (
    <Wrapper>
      <IdentityMark kind="space" size="lg" label="A space" />
      <IdentityMark kind="project" size="lg" hue="blue" label="A project" />
      <IdentityMark kind="group" size="lg" hue="green" label="A group" />
      <IdentityMark kind="space" access="personal" size="lg" label="My space" />
    </Wrapper>
  );
}

/** Stored emoji, as the web app's spaces carried them, drawn as their nearest icon and hue. */
export function identityMarkFromEmoji(): ReactNode {
  return (
    <Wrapper>
      {["🚀", "📚", "💡", "🤝", "🎯", "🏢", "❤️", "🇮🇳", "🦑"].map((char) => (
        <IdentityMark
          key={char}
          kind="space"
          icon={{ kind: "emoji", char }}
          size="default"
          label={`Space stored as ${char}`}
        />
      ))}
    </Wrapper>
  );
}

/** The whole map: every emoji the space picker offered, beside the mark it becomes. */
export function identityMarkEmojiTable(): ReactNode {
  const entries = Object.entries(emojiToIcon);
  return (
    <Wrapper className="block p-4">
      <p className="mb-3 text-sm text-muted-foreground">
        {entries.length} emoji, each with the icon and hue it moves to.
      </p>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(--spacing(32),1fr))] gap-x-4 gap-y-1">
        {entries.map(([char, [icon, hue]]) => (
          <li key={char} className="flex min-w-0 items-center gap-2 py-0.5">
            <span className="w-6 shrink-0 text-center text-base">{char}</span>
            <IdentityMark
              kind="space"
              icon={{ kind: "icon", name: icon }}
              hue={hue}
              size="xs"
            />
            <span className="min-w-0 truncate font-mono text-xs text-muted-foreground">
              {icon}
            </span>
          </li>
        ))}
      </ul>
    </Wrapper>
  );
}
