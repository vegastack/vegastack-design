"use client";

import type { ReactNode } from "react";
import { CalendarDays, Sparkles } from "lucide-react";
import { Wrapper } from "./wrapper";
import { EmptyHero, type EmptyHeroMarkName } from "@/components/ui/empty-hero";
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
        description="Ask an agent anything about your work. Your chats stay here."
        action={<NewButton thing="chat" onClick={() => {}} />}
      />
    </Wrapper>
  );
}
