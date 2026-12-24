"use client";

import type { ReactNode } from "react";
import { Globe, Handshake, Undo2 } from "lucide-react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { ConnectionIcon } from "@/components/ui/connection-icon";
import { IconTile } from "@/components/ui/icon-tile";
import {
  SetupCard,
  SetupCardAccess,
  SetupCardChange,
  SetupCardText,
  type SetupCardLine,
} from "@/components/ui/setup-card";

const noop = () => {};
const CHASER = {
  name: "Weekly quote chaser",
  face: { v: 1, preset: "orbit", palette: "teal" },
} as const;
const CHECK = {
  name: "Quote check",
  face: { v: 1, preset: "nut", palette: "orange" },
} as const;
const CRM = <IconTile icon={<Handshake />} tone="blue" size={24} />;
const WEB = <IconTile icon={<Globe />} tone="cyan" size={24} />;

const LINES: SetupCardLine[] = [
  {
    label: "Instructions",
    rest: true,
    value: (
      <SetupCardText
        lines={[
          "Find every quote sent more than 7 days ago that has no reply.",
          "Before you call one unanswered, check the deal's emails, calls and notes.",
          "List them with the oldest first: quote, client, value, days waiting and who owns it.",
          "Add what the client said last, in one line.",
          "Leave out quotes that are won or lost.",
          "If there are none, say nothing.",
        ]}
      />
    ),
  },
  {
    label: "Automation",
    value: "Every Monday at 09:00",
    detail: "Runs as you · Sends: nothing",
  },
  {
    label: "Tools & Access",
    value: (
      <SetupCardAccess
        items={[
          { name: "CRM", mark: CRM, level: "Can view" },
          { name: "Web", mark: WEB, level: "Can view" },
        ]}
      />
    ),
  },
  {
    label: "Result",
    rest: true,
    value: "In its own thread",
    detail: "You're told when there is something new",
  },
  { label: "Who can use it", rest: true, value: "Only you" },
];

function Frame({ children }: { children: ReactNode }) {
  return (
    <Wrapper className="flex-col items-stretch bg-background">
      <div className="mx-auto grid w-full max-w-170 gap-3">{children}</div>
    </Wrapper>
  );
}

/** A new agent, ready: a line per part of its setup, and one press. */
export function setupCard(): ReactNode {
  return (
    <Frame>
      <SetupCard
        agent={CHASER}
        kind="New agent"
        description="Lists quotes with no reply for 7 days"
        lines={LINES}
        onConfirm={noop}
        onTry={noop}
        onEdit={noop}
      />
    </Frame>
  );
}

/** Something it needs isn't connected: the line says what stays off, and the press only creates. */
export function setupCardMissing(): ReactNode {
  return (
    <Frame>
      <SetupCard
        agent={CHASER}
        kind="New agent"
        description="Lists quotes with no reply for 7 days"
        lines={[
          {
            label: "Automation",
            value: "Every Monday at 09:00",
            detail: "Runs as you · Sends: post in #sales-weekly",
            warning: "Off until Slack is connected",
          },
          {
            label: "Tools & Access",
            value: (
              <SetupCardAccess
                items={[
                  { name: "CRM", mark: CRM, level: "Can view" },
                  {
                    name: "Slack",
                    mark: <ConnectionIcon connectionKey="slack" size="sm" />,
                    warning: "isn't connected",
                    action: (
                      <Button variant="outline" size="sm">
                        Connect
                      </Button>
                    ),
                  },
                ]}
              />
            ),
          },
        ]}
        confirmLabel="Create"
        onConfirm={noop}
        onTry={noop}
      />
    </Frame>
  );
}

/** A change to an agent: only what changes, before → after. */
export function setupCardChange(): ReactNode {
  return (
    <Frame>
      <SetupCard
        agent={CHECK}
        kind="Change"
        allLines={LINES}
        lines={[
          {
            label: "Automation",
            value: (
              <>
                Every <SetupCardChange from="Monday" to="Tuesday" /> at 09:00
              </>
            ),
          },
          {
            label: "Tools & Access",
            value: (
              <SetupCardAccess
                items={[
                  {
                    name: "Slack",
                    mark: <ConnectionIcon connectionKey="slack" size="sm" />,
                    level: "Can edit",
                    added: true,
                  },
                ]}
              />
            ),
          },
        ]}
        confirmLabel="Save"
        onConfirm={noop}
        onDiscard={noop}
        onTry={noop}
      />
    </Frame>
  );
}

/** On its way, and a press that didn't go through. */
export function setupCardStates(): ReactNode {
  const line = [{ label: "Automation", value: "Every Monday at 09:00" }];
  return (
    <Frame>
      <SetupCard agent={CHASER} lines={line} onConfirm={noop} pending />
      <SetupCard
        agent={CHASER}
        lines={line}
        onConfirm={noop}
        onTry={noop}
        error="Couldn't create it. Try again."
      />
    </Frame>
  );
}

/** Over: created, saved with Undo, and replaced by a newer card. */
export function setupCardSettled(): ReactNode {
  return (
    <Frame>
      <SetupCard
        agent={CHASER}
        onConfirm={noop}
        settled={{
          words: "Created",
          detail: "First run 28 December",
          action: (
            <Button variant="outline" size="sm">
              Open
            </Button>
          ),
        }}
      />
      <SetupCard
        agent={CHECK}
        onConfirm={noop}
        settled={{
          words: "Saved",
          detail: "First post tomorrow",
          action: (
            <Button variant="outline" size="sm">
              <Undo2 />
              Undo
            </Button>
          ),
        }}
      />
      <SetupCard
        agent={CHASER}
        onConfirm={noop}
        settled={{ words: "Updated below", replaced: true }}
      />
    </Frame>
  );
}
