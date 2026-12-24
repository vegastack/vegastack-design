"use client";

import { type ReactNode, useState } from "react";
import { Wrapper } from "./wrapper";
import { AgentActivity } from "@/components/ui/agent-activity";
import {
  BoardCard,
  BoardCardChip,
  BoardCardSkeleton,
} from "@/components/ui/board-card";
import { Button } from "@/components/ui/button";
import { PersonAvatar } from "@/components/ui/person-avatar";
import {
  StatusPicker,
  type StatusOption,
  type StatusPickerGroup,
} from "@/components/ui/status-chip";
import { WorkflowIcon } from "@/components/ui/workflow-icon";
import { CalendarDays, Tag } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InlineEditTrigger } from "@/components/ui/editable-cell";
import { PriorityIcon } from "@/components/ui/priority-icon";
import {
  RowActionsMenu,
  type RowAction,
} from "@/components/ui/data-table-parts";

const DAY = 86_400_000;
const at = (days: number) => new Date(Date.now() + days * DAY);

const actions: RowAction[] = [
  { label: "Open", onSelect: () => {} },
  { label: "Copy link", onSelect: () => {} },
  { type: "separator" },
  { label: "Cancel task", destructive: true, onSelect: () => {} },
];

export function boardCard(): ReactNode {
  const [done, setDone] = useState(false);
  return (
    <Wrapper className="block max-w-xs bg-background">
      <BoardCard
        title="Send the revised lighting schedule to the contractor"
        context="Harbour Tower · Acme Build"
        done={done}
        onDoneChange={setDone}
        due={at(2)}
        priority="high"
        assignee={{ name: "Priya Shah", hue: "purple" }}
        actions={
          <RowActionsMenu
            label="Send the revised lighting schedule"
            actions={actions}
          />
        }
      />
    </Wrapper>
  );
}

const STATUSES: StatusOption[] = [
  { id: "todo", label: "Todo", group: "unstarted" },
  { id: "doing", label: "In progress", group: "started" },
  { id: "done", label: "Done", group: "completed" },
];
const STATUS_GROUPS: StatusPickerGroup[] = [
  { key: "unstarted", label: "Todo" },
  { key: "started", label: "In progress" },
  { key: "completed", label: "Done" },
];

/** The status circle leads the title's line; a wrapped title hangs under its own first line. */
export function boardCardStatus(): ReactNode {
  const [status, setStatus] = useState("doing");
  const cards = [
    { title: "Site survey for Orchid Pune", weight: "medium" as const },
    { title: "Send Halo the revised lobby fixture schedule for sign-off" },
  ];
  return (
    <Wrapper className="grid gap-2 sm:grid-cols-2 bg-background">
      {cards.map((card) => (
        <BoardCard
          key={card.title}
          title={card.title}
          titleWeight={card.weight}
          context="Halo Pune rollout"
          status={
            <StatusPicker
              trigger="icon"
              options={STATUSES}
              groups={STATUS_GROUPS}
              value={status}
              quickValue="done"
              recordLabel={card.title}
              onValueChange={setStatus}
            />
          }
          done={status === "done"}
          due={at(3)}
          priority="urgent"
          assignee={{ name: "Priya Shah", hue: "purple" }}
        />
      ))}
    </Wrapper>
  );
}

/** The due date: red when overdue, amber when due today, muted otherwise. */
export function boardCardDue(): ReactNode {
  return (
    <Wrapper className="grid max-w-xs gap-3 bg-background">
      <BoardCard title="Overdue" context="Website · Northwind" due={at(-2)} />
      <BoardCard title="Due today" context="Website · Northwind" due={at(0)} />
      <BoardCard title="Due later" context="Website · Northwind" due={at(9)} />
    </Wrapper>
  );
}

/** The priority chip: Urgent and High are coloured, Medium and Low are quiet. */
export function boardCardPriority(): ReactNode {
  return (
    <Wrapper className="grid max-w-xs gap-3 bg-background">
      <BoardCard title="Fix the checkout outage" priority="urgent" />
      <BoardCard title="Draft the Q4 plan" priority="high" />
      <BoardCard title="Tidy the style guide" priority="medium" />
      <BoardCard title="Rename the old folders" priority="low" />
    </Wrapper>
  );
}

/** Done: the tick is filled and the title struck through; the due date goes. */
export function boardCardDone(): ReactNode {
  const [done, setDone] = useState(true);
  return (
    <Wrapper className="block max-w-xs bg-background">
      <BoardCard
        title="Book the site visit"
        context="Harbour Tower · Acme Build"
        done={done}
        onDoneChange={setDone}
        due={at(-1)}
        assignee={{ name: "Alex Lee", hue: "green" }}
      />
    </Wrapper>
  );
}

/** Minimal: a title alone, and a standalone card that is a link. */
export function boardCardMinimal(): ReactNode {
  return (
    <Wrapper className="grid max-w-xs gap-3 bg-background">
      <BoardCard title="Just a title" />
      <BoardCard
        title="A card that opens its record"
        context="Linked with href"
        href="#task"
      />
    </Wrapper>
  );
}

const CARD_PRIORITIES = ["urgent", "high", "medium", "low"] as const;
type CardPriority = (typeof CARD_PRIORITIES)[number];

/** Editable footer fields: each whole field opens its editor; unset ones appear on hover. */
export function boardCardEditable(): ReactNode {
  const [priority, setPriority] = useState<CardPriority | null>("urgent");
  return (
    <Wrapper className="block max-w-xs bg-background">
      <BoardCard
        title="Confirm the site visit with the client"
        context="Harbour Tower · Acme Build"
        due={at(1)}
        priority={priority}
        renderField={(field, face, empty) =>
          field === "priority" ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <InlineEditTrigger
                    layout="chip"
                    aria-label={
                      empty ? "Set priority" : `Priority: ${priority}`
                    }
                  />
                }
              >
                {face}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-40">
                {CARD_PRIORITIES.map((p) => (
                  <DropdownMenuItem key={p} onClick={() => setPriority(p)}>
                    <PriorityIcon priority={p} size="sm" label="" />
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuItem onClick={() => setPriority(null)}>
                  <PriorityIcon priority="none" size="sm" label="" />
                  No priority
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <InlineEditTrigger
              layout="chip"
              aria-label={field === "due" ? "Change due date" : "Set assignee"}
            >
              {face}
            </InlineEditTrigger>
          )
        }
      />
    </Wrapper>
  );
}

/** The quieter Linear-style card: eyebrow, a status lead, an avatar aside, pill chips, an alert and a footnote. */
export function boardCardSlots(): ReactNode {
  return (
    <Wrapper className="block max-w-xs bg-background">
      <BoardCard
        eyebrow="↳ Harbour Tower handover"
        title="Send the revised lighting schedule to the contractor"
        status={<WorkflowIcon group="started" size="sm" />}
        aside={<PersonAvatar person={{ name: "Priya Shah", hue: "purple" }} />}
        chips={
          <>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={<BoardCardChip render={<button type="button" />} />}
              >
                <PriorityIcon priority="high" size="sm" label="" />
                High
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem>Urgent</DropdownMenuItem>
                <DropdownMenuItem>High</DropdownMenuItem>
                <DropdownMenuItem>Medium</DropdownMenuItem>
                <DropdownMenuItem>Low</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <BoardCardChip>
              <CalendarDays />
              Fri
            </BoardCardChip>
            <BoardCardChip>
              <Tag />
              Electrical
            </BoardCardChip>
          </>
        }
        alert="Blocked by 2"
        footnote="Created 9 Oct"
      />
    </Wrapper>
  );
}

/** An unset field stays off the card until you point at it, focus it or open its menu. */
export function boardCardEmptyChips(): ReactNode {
  const [priority, setPriority] = useState<CardPriority | null>(null);
  return (
    <Wrapper className="block max-w-xs bg-background">
      <BoardCard
        title="Order the sample lamps"
        context="Harbour Tower"
        chips={
          <>
            <BoardCardChip>
              <Tag /> Lighting
            </BoardCardChip>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <BoardCardChip
                    empty={priority === null}
                    render={
                      <button
                        type="button"
                        aria-label={
                          priority ? `Priority: ${priority}` : "Set priority"
                        }
                      />
                    }
                  />
                }
              >
                <PriorityIcon
                  priority={priority ?? "none"}
                  size="xs"
                  label=""
                />
                {priority
                  ? priority.charAt(0).toUpperCase() + priority.slice(1)
                  : null}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-40">
                {CARD_PRIORITIES.map((p) => (
                  <DropdownMenuItem key={p} onClick={() => setPriority(p)}>
                    <PriorityIcon priority={p} size="sm" label="" />
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </DropdownMenuItem>
                ))}
                <DropdownMenuItem onClick={() => setPriority(null)}>
                  <PriorityIcon priority="none" size="sm" label="" />
                  No priority
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        }
      />
    </Wrapper>
  );
}

/** A deal: its company, its agent, a quiet line, the value, the close date and the owner. */
export function boardCardDeal(): ReactNode {
  return (
    <Wrapper className="block max-w-xs bg-background">
      <BoardCard
        title="Halo Pune: lobby and rooms"
        context="Halo Hotels"
        agent={
          <AgentActivity
            size="mark"
            state="working"
            faceSize={18}
            agent={{ name: "Sales agent" }}
          />
        }
        quiet="Quote sent 3 days ago"
        figure="₹42.6 L"
        due={at(3)}
        assignee={{ name: "Priya Shah", hue: "purple" }}
        actions={
          <RowActionsMenu
            label="Halo Pune: lobby and rooms"
            actions={actions}
          />
        }
      />
    </Wrapper>
  );
}

/** What a card waits on a person for: "Answer" opens the peek, or the ask is answered in place. */
export function boardCardAsk(): ReactNode {
  const [approved, setApproved] = useState(false);
  return (
    <Wrapper className="grid max-w-xs gap-3 bg-background">
      <BoardCard
        title="Send Halo the lobby fixture schedule"
        context="Halo Pune"
        ask={{
          text: "Which finish for the wall washers?",
          moreCount: 2,
          onOpen: () => {},
        }}
        due={at(0)}
        assignee={{ name: "Alex Lee", hue: "green" }}
      />
      <BoardCard
        title="Revised quote for the banquet hall"
        context="Halo Pune"
        ask={
          approved
            ? undefined
            : {
                text: "Approve the 12% discount",
                action: (
                  <Button
                    size="xs"
                    variant="secondary"
                    shape="pill"
                    onClick={() => setApproved(true)}
                  >
                    Approve
                  </Button>
                ),
              }
        }
        figure="₹8.4 L"
        due={at(-2)}
        assignee={{ name: "Priya Shah", hue: "purple" }}
      />
    </Wrapper>
  );
}

/** Faded by a filter, just landed, and loading. */
export function boardCardStates(): ReactNode {
  return (
    <Wrapper className="grid max-w-xs gap-3 bg-background">
      <BoardCard
        faded
        title="Faded while Needs you is on"
        context="Harbour Tower"
        priority="medium"
        due={at(5)}
      />
      <BoardCard
        landed
        title="Just started from a suggestion"
        context="Harbour Tower"
        due={at(5)}
      />
      <BoardCardSkeleton />
    </Wrapper>
  );
}
