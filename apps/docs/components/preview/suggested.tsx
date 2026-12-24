"use client";

import { type ReactNode, useState } from "react";
import { Wrapper } from "./wrapper";
import { Board, type BoardColumn } from "@/components/ui/board";
import { BoardCard } from "@/components/ui/board-card";
import { PlaceIcon } from "@/components/ui/place-icon";
import {
  NeedsChip,
  SuggestedCard,
  SuggestedRail,
} from "@/components/ui/suggested";

interface Task {
  id: string;
  title: string;
  place: string;
  ask?: string;
}

const LANES: BoardColumn<Task>[] = [
  {
    id: "todo",
    title: "To do",
    items: [
      {
        id: "168",
        title: "Send Halo the lobby fixture schedule",
        place: "Sales",
      },
      {
        id: "151",
        title: "Book the Pune site survey",
        place: "Halo Pune rollout",
      },
    ],
  },
  {
    id: "doing",
    title: "In progress",
    items: [
      {
        id: "147",
        title: "Revised quote for Halo",
        place: "Sales",
        ask: "Approve the 12% discount?",
      },
    ],
  },
];

const PROPOSED = [
  {
    id: "s1",
    title: "Send Orchid the drawing comments from the site walk",
    reason: "Orchid site walk · Sara asked for them by Friday",
    place: (
      <>
        <PlaceIcon
          kind="space"
          icon={{ kind: "icon", name: "palette" }}
          hue="purple"
          size="2xs"
        />
        <span>Design</span>
      </>
    ),
  },
  {
    id: "s2",
    title: "Confirm the dimmer count with the electrician",
    reason: "Halo weekly · no one took it",
    place: (
      <>
        <PlaceIcon kind="project" hue="orange" size="2xs" />
        <span>Halo Pune rollout</span>
      </>
    ),
  },
];

/** The Tasks board: the Suggested lane leads and folds to a rail; Needs you quietens the rest. */
export function suggested(): ReactNode {
  const [lanes, setLanes] = useState(LANES);
  const [open, setOpen] = useState(true);
  const [only, setOnly] = useState(false);
  const [proposed, setProposed] = useState(PROPOSED);
  const drop = (id: string) =>
    setProposed((prev) => prev.filter((s) => s.id !== id));
  return (
    <Wrapper className="flex-col items-stretch gap-3">
      <div className="flex">
        <NeedsChip count={1} pressed={only} onPressedChange={setOnly} />
      </div>
      <Board
        height="26rem"
        columnWidth="17rem"
        aria-label="Tasks"
        columns={lanes}
        collapsible={false}
        leading={
          <SuggestedRail
            count={proposed.length}
            open={open}
            onOpenChange={setOpen}
          >
            {proposed.map((s) => (
              <SuggestedCard
                key={s.id}
                by={{ name: "Meeting notes" }}
                title={s.title}
                reason={s.reason}
                place={s.place}
                faded={only}
                onAdd={() => drop(s.id)}
                onDismiss={() => drop(s.id)}
              />
            ))}
          </SuggestedRail>
        }
        getItemId={(task) => task.id}
        getItemLabel={(task) => task.title}
        onMove={({ id, to }) =>
          setLanes((prev) => {
            const task = prev.flatMap((l) => l.items).find((t) => t.id === id);
            if (!task) return prev;
            return prev.map((lane) => {
              const items = lane.items.filter((t) => t.id !== id);
              if (lane.id === to.container) items.splice(to.index, 0, task);
              return { ...lane, items };
            });
          })
        }
        renderCard={(task) => (
          <BoardCard
            surface={false}
            title={task.title}
            context={task.place}
            figure={`#${task.id}`}
            assignee={{ name: "Priya Shah", hue: "purple" }}
            faded={only && !task.ask}
            ask={task.ask ? { text: task.ask, onOpen: () => {} } : undefined}
          />
        )}
      />
    </Wrapper>
  );
}

/** The lane folded: a slim rail that says how many wait. */
export function suggestedRailFolded(): ReactNode {
  const [open, setOpen] = useState(false);
  return (
    <Wrapper className="h-90 items-stretch justify-start">
      <div className={open ? "w-68" : undefined}>
        <SuggestedRail count={1} open={open} onOpenChange={setOpen}>
          <SuggestedCard
            by={{ name: "Meeting notes" }}
            title={PROPOSED[0]!.title}
            reason={PROPOSED[0]!.reason}
            place={PROPOSED[0]!.place}
            onAdd={() => {}}
            onDismiss={() => {}}
          />
        </SuggestedRail>
      </div>
    </Wrapper>
  );
}

/** One card's states: at rest, being added, and quiet while Needs you is pressed. */
export function suggestedCardStates(): ReactNode {
  const card = PROPOSED[1]!;
  return (
    <Wrapper className="grid grid-cols-1 items-start gap-3 sm:grid-cols-3">
      <SuggestedCard
        by={{ name: "Meeting notes" }}
        title={card.title}
        reason={card.reason}
        place={card.place}
        onAdd={() => {}}
        onDismiss={() => {}}
      />
      <SuggestedCard
        by={{ name: "Meeting notes" }}
        title={card.title}
        reason={card.reason}
        place={card.place}
        pending="add"
        onAdd={() => {}}
        onDismiss={() => {}}
      />
      <SuggestedCard
        by={{ name: "Meeting notes" }}
        title={card.title}
        reason={card.reason}
        place={card.place}
        faded
        onAdd={() => {}}
        onDismiss={() => {}}
      />
    </Wrapper>
  );
}

/** The header chip, at rest and pressed. */
export function needsChip(): ReactNode {
  const [on, setOn] = useState(false);
  const [off, setOff] = useState(true);
  return (
    <Wrapper className="gap-3">
      <NeedsChip count={2} pressed={on} onPressedChange={setOn} />
      <NeedsChip count={2} pressed={off} onPressedChange={setOff} />
    </Wrapper>
  );
}
