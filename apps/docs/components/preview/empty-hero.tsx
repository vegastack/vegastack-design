"use client";

import type { ReactNode } from "react";
import { CalendarDays, Sparkles } from "lucide-react";
import { Wrapper } from "./wrapper";
import {
  EmptyHero,
  EmptyHeroMark,
  type EmptyHeroMarkName,
} from "@/components/ui/empty-hero";
import { NewButton } from "@/components/ui/new-button";

/** Tier 1: grain canvas, a dot-matrix mark, a serif headline, one sentence, one action, starters. */
export function emptyHero(): ReactNode {
  return (
    <Wrapper className="block p-0">
      <EmptyHero
        mark="tasks"
        title="No tasks yet"
        description="Tasks you create, and the ones agents hand you, land here."
        action={<NewButton thing="task" onClick={() => {}} />}
        starters={[
          {
            id: "week",
            label: "Plan my week",
            icon: <CalendarDays aria-hidden />,
            onSelect: () => {},
          },
          {
            id: "notes",
            label: "Turn meeting notes into tasks",
            icon: <Sparkles aria-hidden />,
            onSelect: () => {},
          },
        ]}
      />
    </Wrapper>
  );
}

/** Without starters: the mark, the headline, one sentence and the action. */
export function emptyHeroPlain(): ReactNode {
  return (
    <Wrapper className="block p-0">
      <EmptyHero
        mark="chats"
        title="No chats yet"
        description="Ask an agent anything about your work; your chats stay here."
        action={<NewButton thing="chat" onClick={() => {}} />}
      />
    </Wrapper>
  );
}

const MARKS: EmptyHeroMarkName[] = [
  "tasks",
  "chats",
  "pages",
  "files",
  "agents",
  "people",
  "search",
];

/** The built-in marks. */
export function emptyHeroMarks(): ReactNode {
  return (
    <Wrapper className="gap-8">
      {MARKS.map((mark) => (
        <figure key={mark} className="flex flex-col items-center gap-2">
          <EmptyHeroMark mark={mark} />
          <figcaption className="text-xs text-muted-foreground">
            {mark}
          </figcaption>
        </figure>
      ))}
    </Wrapper>
  );
}
