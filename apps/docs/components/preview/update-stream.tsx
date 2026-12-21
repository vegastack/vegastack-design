"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  UpdateComposer,
  UpdateStream,
  type UpdateStreamItem,
} from "@/components/ui/update-stream";
import { CommentWorkingRow } from "@/components/ui/comments";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { PersonAvatar } from "@/components/ui/person-avatar";
import type { HealthPickerValue } from "@/components/ui/health-picker";

const NOW = Date.parse("2026-12-18T10:00:00Z");
const DAY = 86_400_000;
const PRIYA = { name: "Priya Nair", hue: "pink" as const };
const ANU = { name: "Anu George", hue: "green" as const };
const RAVI = { name: "Ravi Iyer", hue: "blue" as const };

const UPDATES: UpdateStreamItem[] = [
  {
    id: "u4",
    author: PRIYA,
    date: NOW - DAY,
    health: "at_risk",
    body: "The atrium samples slipped to Tuesday, so the client sign-off moves with them. Everything else is on time.",
    replies: [
      {
        id: "u4r1",
        author: ANU,
        date: NOW - DAY + 3_600_000,
        body: "The supplier confirmed Tuesday morning.",
      },
      {
        id: "u4r2",
        author: RAVI,
        date: NOW - 2 * 3_600_000,
        body: "I can take the sign-off call on Wednesday.",
      },
    ],
  },
  {
    id: "u3",
    author: PRIYA,
    date: NOW - 8 * DAY,
    health: "on_track",
    body: "Drawings are approved and the fixtures are ordered.",
    replies: [
      { id: "u3r1", author: ANU, date: NOW - 7 * DAY, body: "Order is in." },
    ],
  },
  {
    id: "u2",
    author: PRIYA,
    date: NOW - 15 * DAY,
    health: "on_track",
    body: "Survey finished; three rooms need a second look.",
    replies: [],
  },
];

/** Write one over the list: the health, then the words. The newest shows its replies. */
export function updateStream(): ReactNode {
  const [updates, setUpdates] = React.useState(UPDATES);
  const [health, setHealth] = React.useState<HealthPickerValue | null>(null);
  return (
    <Wrapper className="block">
      <UpdateStream
        className="mx-auto max-w-2xl"
        now={NOW}
        updates={updates}
        composer={
          <UpdateComposer
            author={PRIYA}
            health={health}
            onHealthChange={setHealth}
            onSubmit={(body) => {
              setUpdates((current) => [
                {
                  id: `u${current.length + 10}`,
                  author: PRIYA,
                  date: NOW,
                  health: health ?? undefined,
                  body,
                  replies: [],
                },
                ...current,
              ]);
              setHealth(null);
            }}
          />
        }
        onReply={(id, text) =>
          setUpdates((current) =>
            current.map((update) =>
              update.id === id
                ? {
                    ...update,
                    replies: [
                      ...update.replies,
                      {
                        id: `${id}-${update.replies.length}`,
                        author: PRIYA,
                        date: NOW,
                        body: text,
                      },
                    ],
                  }
                : update,
            ),
          )
        }
      />
    </Wrapper>
  );
}

/** An agent asked in a reply, still working; read-only without `onReply`. */
export function updateStreamAgent(): ReactNode {
  return (
    <Wrapper className="block">
      <UpdateStream
        className="mx-auto max-w-2xl"
        now={NOW}
        updates={[
          {
            ...UPDATES[0]!,
            agentWork: (
              <CommentWorkingRow
                avatar={
                  <PersonAvatar
                    person={{ id: "a1", name: "Scout", kind: "agent" }}
                    size="xs"
                  />
                }
              >
                Scout is working on it
              </CommentWorkingRow>
            ),
          },
        ]}
      />
    </Wrapper>
  );
}

/** Loading, and before the first update. */
export function updateStreamStates(): ReactNode {
  return (
    <Wrapper className="block space-y-8">
      <UpdateStream className="mx-auto max-w-2xl" updates={[]} loading />
      <UpdateStream className="mx-auto max-w-2xl" updates={[]} />
    </Wrapper>
  );
}
