"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  CommentComposer,
  CommentItem,
  CommentList,
  CommentStream,
  CommentThread,
  CommentWorkingRow,
  type CommentData,
  type CommentOrder,
  type CommentStreamEntry,
  type CommentStreamFilter,
  type CommentThreadData,
} from "@/components/ui/comments";
import { Button } from "@/components/ui/button";
import { agentFaceFor } from "@/components/ui/agent-face";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { AgentName } from "@/components/ui/person-hover-card";
import { toggleReaction } from "@/components/ui/reactions";
import {
  InlineChipProvider,
  type InlineChipResolver,
} from "@/components/ui/inline-chip";
import { CalendarDays, ListTodo } from "lucide-react";

const NOW = Date.parse("2026-09-26T10:00:00Z");
const ME = { name: "Asha Rao", email: "asha@acme.com", hue: "blue" as const };
const ARJUN = {
  name: "Arjun Mehta",
  email: "arjun@acme.com",
  image: "/preview/avatar-2.svg",
};
const PRIYA = { name: "Priya Nair", hue: "pink" as const, badge: "Inactive" };
const ME_REACTOR = { id: "asha", name: ME.name };

const COMMENTS: CommentData[] = [
  {
    id: "c1",
    author: PRIYA,
    body: "The client asked for the **revised quote** by Friday.",
    createdAt: NOW - 26 * 3_600_000,
  },
  {
    id: "c2",
    author: ARJUN,
    body: "Sent it over. Details:\n\n- 12 units\n- delivery in October",
    createdAt: NOW - 3 * 3_600_000,
    editedAt: NOW - 2 * 3_600_000,
    reactions: [
      {
        emoji: "👍",
        count: 4,
        reacted: true,
        users: [
          ME_REACTOR,
          { id: "neha", name: "Neha Kapoor" },
          { id: "priya", name: "Priya Nair", inactive: true },
          { id: "ravi", name: "Ravi Iyer" },
        ],
      },
      {
        emoji: "🎉",
        count: 1,
        reacted: false,
        users: [{ id: "neha", name: "Neha Kapoor" }],
      },
    ],
  },
  {
    id: "c3",
    author: ME,
    body: "Thanks — marking this done once they confirm.",
    createdAt: NOW - 5 * 60_000,
    canEdit: true,
    canDelete: true,
  },
];

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function Demo({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Wrapper className={className ?? "block max-w-2xl"}>{children}</Wrapper>
  );
}

function CommentsDemo() {
  const [items, setItems] = React.useState(COMMENTS);
  const [order, setOrder] = React.useState<CommentOrder>("oldest");
  return (
    <Demo>
      <CommentList
        comments={items}
        order={order}
        onOrderChange={setOrder}
        now={NOW}
        hasEarlier
        onLoadEarlier={() => {}}
        onCopyLink={() => {}}
        onCopyText={() => {}}
        onEdit={async (id, body) => {
          await wait(400);
          setItems((xs) =>
            xs.map((c) => (c.id === id ? { ...c, body, editedAt: NOW } : c)),
          );
        }}
        onDelete={(id) => setItems((xs) => xs.filter((c) => c.id !== id))}
        onReactionToggle={(id, emoji) =>
          setItems((xs) =>
            xs.map((c) =>
              c.id === id
                ? {
                    ...c,
                    reactions: toggleReaction(
                      c.reactions ?? [],
                      emoji,
                      ME_REACTOR,
                    ),
                  }
                : c,
            ),
          )
        }
        composer={
          <CommentComposer
            onSubmit={async (body) => {
              await wait(600);
              setItems((xs) => [
                ...xs,
                {
                  id: `c${xs.length + 10}`,
                  author: ME,
                  body,
                  createdAt: NOW,
                  canEdit: true,
                  canDelete: true,
                },
              ]);
            }}
          />
        }
      />
    </Demo>
  );
}

/** The comments section: list, edit/delete/copy link, and the composer. */
export function comments(): ReactNode {
  return <CommentsDemo />;
}

/** The composer at rest: the chat's box without a model, one line until it is focused. */
export function commentsComposer(): ReactNode {
  return (
    <Demo className="flex max-w-2xl flex-col items-stretch gap-6">
      <CommentComposer onSubmit={() => {}} onAttachFiles={() => {}} />
      <CommentComposer
        size="sm"
        submitVariant="text"
        submitLabel="Comment"
        onSubmit={() => {}}
        onCancel={() => {}}
        hint="Asha can't see this page yet"
        defaultValue="Check the finish with the site team"
      />
    </Demo>
  );
}

/** No comments: just the composer. */
export function commentsEmpty(): ReactNode {
  return (
    <Demo>
      <CommentList
        comments={[]}
        composer={<CommentComposer onSubmit={() => {}} />}
      />
    </Demo>
  );
}

/** Loading: the skeleton. */
export function commentsLoading(): ReactNode {
  return (
    <Demo>
      <CommentList comments={[]} loading />
    </Demo>
  );
}

/** An edited comment, a deleted one kept for its replies, and a reply. */
export function commentsThread(): ReactNode {
  return (
    <Demo>
      <ul className="flex flex-col gap-3">
        <CommentItem
          now={NOW}
          comment={{
            id: "d1",
            author: ARJUN,
            body: "",
            createdAt: NOW - 7_200_000,
            deleted: true,
          }}
          replies={
            <CommentItem
              now={NOW}
              comment={{
                id: "d2",
                author: ME,
                body: "Replying to the removed note — still relevant.",
                createdAt: NOW - 3_600_000,
                editedAt: NOW - 1_800_000,
              }}
            />
          }
        />
      </ul>
    </Demo>
  );
}

/** Editing in place, and highlighted from a `#comment-<id>` link. */
export function commentsEditing(): ReactNode {
  return (
    <Demo>
      <ul className="flex flex-col gap-3">
        <CommentItem
          now={NOW}
          editing
          onEditingChange={() => {}}
          onEdit={() => {}}
          comment={{ ...COMMENTS[2]! }}
        />
        <CommentItem now={NOW} highlighted comment={COMMENTS[1]!} />
      </ul>
    </Demo>
  );
}

/** The composer posting, and after a failed post. */
export function commentsComposerStates(): ReactNode {
  return (
    <Demo className="flex max-w-2xl flex-col items-stretch gap-6">
      <CommentComposer onSubmit={() => {}} posting />
      <CommentComposer
        onSubmit={() => {}}
        error="Couldn't post the comment. Check your connection and try again."
      />
    </Demo>
  );
}

function ReactionsDemo() {
  const [comment, setComment] = React.useState<CommentData>(COMMENTS[1]!);
  return (
    <Demo>
      <ul>
        <CommentItem
          comment={comment}
          now={NOW}
          onReactionToggle={async (_id, emoji) => {
            setComment((c) => ({
              ...c,
              reactions: toggleReaction(c.reactions ?? [], emoji, ME_REACTOR),
            }));
            await wait(300);
          }}
        />
      </ul>
    </Demo>
  );
}

/** Reactions: pills under the body, and an add-reaction button in the hover actions. */
export function commentsReactions(): ReactNode {
  return <ReactionsDemo />;
}

const THREAD: CommentThreadData = {
  id: "t1",
  quote: "Use a 25 A breaker for the cooker",
  root: {
    id: "t1-1",
    author: ARJUN,
    body: "Is 25 A right for a 7 kW cooker?",
    createdAt: NOW - 5 * 3_600_000,
  },
  replies: [
    {
      id: "t1-2",
      author: ME,
      body: "Yes — it's on its own radial, 6 mm² cable.",
      createdAt: NOW - 4 * 3_600_000,
      canEdit: true,
      canDelete: true,
    },
    {
      id: "t1-3",
      author: PRIYA,
      body: "Agreed. Adding it to the checklist.",
      createdAt: NOW - 3_600_000,
    },
  ],
};

/** An agent still answering in the thread: the row under the last reply, and who it listens to. */
export function commentsWorking(): ReactNode {
  return (
    <Demo>
      <CommentThread
        className="max-w-80"
        now={NOW}
        viewer={ME}
        thread={THREAD}
        onReply={() => {}}
        composer={{ hint: "BOQ processor sees replies in this thread." }}
        working={
          <CommentWorkingRow
            avatar={
              <PersonAvatar
                person={{ name: "BOQ processor", kind: "agent" }}
                size="xs"
              />
            }
            action={
              <Button size="xs" variant="outline">
                Stop
              </Button>
            }
          >
            BOQ processor · Matching line 21…
          </CommentWorkingRow>
        }
      />
    </Demo>
  );
}

/**
 * A thread about a piece of text: the quote (click it to find the highlight), the first comment,
 * its replies and a one-line "Reply…" box that opens when focused. The first comment's ✓
 * resolves it.
 */
export function commentsThreadCard(): ReactNode {
  const [thread, setThread] = React.useState(THREAD);
  return (
    <Demo>
      <CommentThread
        className="max-w-80"
        active
        now={NOW}
        viewer={ME}
        thread={thread}
        onQuoteClick={() => {}}
        // A control on a reply, after its time.
        renderMeta={(comment) =>
          comment.id === thread.replies[0]?.id ? (
            <Button
              variant="ghost"
              size="icon-xs"
              aria-label="Add to my calendar"
            >
              <CalendarDays />
            </Button>
          ) : null
        }
        onReply={(body) =>
          setThread((current) => ({
            ...current,
            replies: [
              ...current.replies,
              {
                id: `r${current.replies.length + 2}`,
                author: ME,
                body,
                createdAt: Date.now(),
              },
            ],
          }))
        }
        onResolve={() =>
          setThread((current) => ({
            ...current,
            resolved: { by: ME, at: Date.now() },
          }))
        }
        onReopen={() =>
          setThread((current) => ({ ...current, resolved: null }))
        }
      />
    </Demo>
  );
}

const TASK_THREADS: CommentThreadData[] = [
  {
    id: "k1",
    root: {
      id: "k1-1",
      author: PRIYA,
      body: "Can we confirm the luminaire spec for the lobby before Friday? The **driver** needs to be dimmable.",
      createdAt: NOW - 26 * 3_600_000,
      reactions: [
        {
          emoji: "👀",
          count: 1,
          reacted: true,
          users: [ME_REACTOR],
        },
      ],
    },
    replies: [
      {
        id: "k1-5",
        author: ARJUN,
        body: "Confirmed with the vendor — DALI driver is fine.",
        createdAt: NOW - 3 * 3_600_000,
        editedAt: NOW - 2 * 3_600_000,
      },
      {
        id: "k1-6",
        author: ME,
        body: "Great, I'll update the BOQ.",
        createdAt: NOW - 5 * 60_000,
        canEdit: true,
        canDelete: true,
      },
    ],
  },
  {
    id: "k2",
    root: {
      id: "k2-1",
      author: ME,
      body: "Uploaded the revised drawings. Please review section 3.",
      createdAt: NOW - 20 * 60_000,
      canEdit: true,
      canDelete: true,
    },
    replies: [],
  },
];

function TaskThreadsDemo() {
  const [threads, setThreads] = React.useState(TASK_THREADS);
  const [open, setOpen] = React.useState(false);
  const earlier: CommentData[] = [
    {
      id: "k1-2",
      author: ARJUN,
      body: "Checking with the vendor.",
      createdAt: NOW - 25 * 3_600_000,
    },
    {
      id: "k1-3",
      author: PRIYA,
      body: "Thanks — they quoted 0–10 V last time.",
      createdAt: NOW - 24 * 3_600_000,
    },
  ];
  return (
    <Demo>
      <div className="flex flex-col gap-3">
        {threads.map((thread) => (
          <CommentThread
            key={thread.id}
            now={NOW}
            viewer={ME}
            thread={
              thread.id === "k1" && open
                ? { ...thread, replies: [...earlier, ...thread.replies] }
                : thread
            }
            hiddenReplies={thread.id === "k1" && !open ? earlier.length : 0}
            onShowReplies={() => wait(400).then(() => setOpen(true))}
            onHideReplies={
              thread.id === "k1" && open ? () => setOpen(false) : undefined
            }
            onCopyLink={() => {}}
            onCopyText={() => {}}
            onEdit={() => {}}
            onDelete={() => {}}
            onReactionToggle={() => {}}
            onReply={(body) =>
              setThreads((ts) =>
                ts.map((t) =>
                  t.id === thread.id
                    ? {
                        ...t,
                        replies: [
                          ...t.replies,
                          {
                            id: `${t.id}-${t.replies.length + 10}`,
                            author: ME,
                            body,
                            createdAt: NOW,
                            canEdit: true,
                            canDelete: true,
                          },
                        ],
                      }
                    : t,
                ),
              )
            }
            composer={{ onAttachFiles: () => {} }}
          />
        ))}
      </div>
    </Demo>
  );
}

/**
 * A record's threads, Linear style: each a card — the first comment, "Show N more replies", the
 * replies indented to the name over hairlines, and a flat reply row with the viewer's avatar.
 */
export function commentsTaskThreads(): ReactNode {
  return <TaskThreadsDemo />;
}

/**
 * Compact threads for a busy record history: no reply box under each thread — hover or focus the
 * first comment for Reply, which opens the box with the caret in it; it folds away again once the
 * reply posts or is left empty.
 */
export function commentsCompactThreads(): ReactNode {
  const [threads, setThreads] = React.useState(TASK_THREADS);
  return (
    <Demo>
      <div className="flex flex-col gap-3">
        {threads.map((t) => (
          <CommentThread
            key={t.id}
            density="compact"
            thread={t}
            viewer={ME}
            now={NOW}
            onReply={(body) =>
              setThreads((list) =>
                list.map((current) =>
                  current.id === t.id
                    ? {
                        ...current,
                        replies: [
                          ...current.replies,
                          {
                            id: `${current.id}-${current.replies.length + 10}`,
                            author: ME,
                            body,
                            createdAt: NOW,
                          },
                        ],
                      }
                    : current,
                ),
              )
            }
          />
        ))}
      </div>
    </Demo>
  );
}

/**
 * Restored drafts: a composer and a reply box that open on the text the viewer left
 * (`defaultValue`), and a reply box held busy by the host while an upload runs (`posting`).
 */
export function commentsDrafts(): ReactNode {
  return (
    <Demo className="flex max-w-2xl flex-col items-stretch gap-6">
      <CommentComposer
        defaultValue="Draft: the company wants **delivery in October**"
        onSubmit={() => wait(600)}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <CommentThread
          now={NOW}
          viewer={ME}
          thread={{ ...THREAD, replies: [] }}
          onReply={() => wait(600)}
          composer={{ defaultValue: "Checking the cable size first" }}
        />
        <CommentThread
          now={NOW}
          viewer={ME}
          thread={{ ...THREAD, replies: [] }}
          onReply={() => {}}
          composer={{
            defaultValue: "Photo of the panel attached",
            posting: true,
          }}
        />
      </div>
    </Demo>
  );
}

/** Resolved (who — with their "Inactive" badge — and when, with Reopen), orphaned (its text is gone), and collapsed. */
export function commentsThreadStates(): ReactNode {
  return (
    <Demo>
      <div className="grid gap-4 md:grid-cols-3">
        <CommentThread
          now={NOW}
          thread={{ ...THREAD, resolved: { by: PRIYA, at: NOW - 600_000 } }}
          onReply={() => {}}
          onReopen={() => {}}
        />
        <CommentThread
          now={NOW}
          thread={{ ...THREAD, orphaned: true, replies: [] }}
          onReply={() => {}}
          onResolve={() => {}}
        />
        <CommentThread
          now={NOW}
          collapsed
          onExpand={() => {}}
          thread={THREAD}
          onReply={() => {}}
          onResolve={() => {}}
        />
      </div>
    </Demo>
  );
}

const MENTIONED: CommentData[] = [
  {
    id: "mention-1",
    author: ARJUN,
    body: "Filed as [@Fix the hinge](mention://task/t-42) — [@Asha Rao](mention://user/u-1) can you take it? Spec in [@Hinge spec](mention://page/p-7).",
    createdAt: NOW - 3_600_000,
  },
];

/**
 * `mentionHref` on the list links every comment's mention chips (a person is never a link);
 * without it the chips are plain labels.
 */
export function commentsMentions(): ReactNode {
  return (
    <Demo className="flex max-w-2xl flex-col gap-8">
      <CommentList
        title="Mentions as links"
        comments={MENTIONED}
        now={NOW}
        mentionHref={(kind, id) => `#${kind}-${id}`}
      />
      <CommentList title="Mentions as labels" comments={MENTIONED} now={NOW} />
    </Demo>
  );
}

const REFERENCED: CommentData[] = [
  {
    id: "ref-1",
    author: PRIYA,
    body: "Same as #57 — we agreed it in R-12. The fix is tracked in [/tasks/T-42](/tasks/T-42).",
    createdAt: NOW - 2 * 3_600_000,
  },
  {
    id: "ref-2",
    author: ARJUN,
    body: "The photometry is in https://www.ies.org/standards/lm-79 and `#57` is the old key.",
    createdAt: NOW - 3_600_000,
  },
];

/** The host's answers for plain references and app links (`InlineChipResolver.ref`, `appLink`). */
const REFERENCES: InlineChipResolver = {
  kinds: {
    task: { icon: <ListTodo />, noun: "Task" },
    meeting: { icon: <CalendarDays />, noun: "Meeting" },
  },
  href: (kind, id) => `#${kind}-${id}`,
  ref: (text) =>
    text === "#57"
      ? { kind: "task", id: "T-889", label: "Measure lobby ceiling" }
      : text === "R-12"
        ? { kind: "meeting", id: "m12", label: "Site walk with Acme" }
        : null,
  appLink: (href) =>
    href.endsWith("/tasks/T-42")
      ? { kind: "task", id: "T-42", label: "Fix the hinge" }
      : null,
};

/**
 * A comment's plain references (`#57`, `R-12`) and app links draw as their records' chips when
 * the provider names them; an outside address is its site's link chip. Code stays as written.
 */
export function commentsReferences(): ReactNode {
  return (
    <Demo>
      <InlineChipProvider value={REFERENCES}>
        <CommentList title="References" comments={REFERENCED} now={NOW} />
      </InlineChipProvider>
    </Demo>
  );
}

/**
 * An agent's comment beside a person's: the agent's face and "Claude Code, for Arjun" — two names, each with its own card. Its question to Arjun has a ✋ and
 * "Needs your reply" in ink, and suggested answers. Every author's name opens their card.
 */
const CLAUDE = {
  name: "Claude Code",
  kind: "agent" as const,
  forPerson: { name: "Arjun" },
};

export function commentsAgent(): ReactNode {
  return (
    <Demo>
      <CommentThread
        now={NOW}
        onChoose={() => new Promise((done) => setTimeout(done, 600))}
        thread={{
          id: "agent",
          root: {
            id: "ag1",
            author: ARJUN,
            body: "Can someone summarise where the quote stands?",
            createdAt: NOW - 40 * 60_000,
          },
          replies: [
            {
              id: "ag2",
              author: CLAUDE,
              body: "The **revised quote** went out yesterday (12 units, October delivery). The company hasn't replied yet.",
              createdAt: NOW - 38 * 60_000,
            },
            {
              id: "ag3",
              author: CLAUDE,
              tone: "question",
              choices: [
                { id: "chase", label: "Chase today" },
                { id: "wait", label: "Wait until Friday" },
              ],
              body: "Should I chase the company today, or wait until Friday?",
              createdAt: NOW - 37 * 60_000,
            },
          ],
        }}
      />
    </Demo>
  );
}

const SCOUT = { name: "Scout", kind: "agent" as const };
const SCOUT_FACE = agentFaceFor({ name: "Scout" });
const SCOUT_OWNER = {
  name: (
    <AgentName
      agent={{
        id: "agent-scout",
        name: "Scout",
        face: SCOUT_FACE,
        status: "active",
      }}
      variant="compact"
    />
  ),
  face: SCOUT_FACE,
};
const SCOUT_THREAD: CommentThreadData = {
  id: "scout",
  root: {
    id: "sc1",
    author: SCOUT,
    body: "Drafted the BOQ from the site survey. Two fittings have no price in v2 — I used last quarter's.",
    createdAt: NOW - 50 * 60_000,
  },
  replies: [
    {
      id: "sc2",
      author: ARJUN,
      body: "Use the v2 prices for those too, they changed in May.",
      createdAt: NOW - 30 * 60_000,
    },
    {
      id: "sc3",
      author: SCOUT,
      body: "Updated both lines to v2.",
      createdAt: NOW - 25 * 60_000,
    },
  ],
};

/**
 * An agent's thread on a task: "Scout Thread · 2 replies" above its first comment and the reply
 * note over the box; once the task is Done the app resolves it (`by: null`) and it folds to one
 * row that opens on a press.
 */
export function commentsAgentThread(): ReactNode {
  return (
    <Demo>
      <div className="grid gap-4 md:grid-cols-2">
        <CommentThread
          now={NOW}
          owner={SCOUT_OWNER}
          thread={SCOUT_THREAD}
          viewer={ME}
          onReply={() => {}}
          replyNote="Send back to Scout · the task leaves In review"
          composer={{
            placeholder: "Reply to Scout…",
            submitLabel: "Send back",
          }}
        />
        <div className="flex flex-col gap-4">
          <CommentThread
            now={NOW}
            owner={SCOUT_OWNER}
            foldResolved
            thread={{
              ...SCOUT_THREAD,
              resolved: { by: null, at: NOW - 10 * 60_000 },
            }}
          />
          <CommentThread
            now={NOW}
            thread={{
              ...THREAD,
              resolved: { by: null, at: NOW - 10 * 60_000 },
            }}
          />
        </div>
      </div>
    </Demo>
  );
}

const GUEST_COMMENTS: CommentData[] = [
  {
    id: "g1",
    author: { name: "Priya Nair" },
    body: "The demo at 0:16 is exactly what we need for the Pune showroom.",
    createdAt: NOW - 1000 * 60 * 42,
    guest: true,
  },
  {
    id: "g2",
    author: { name: "Rahul" },
    body: "Can you share the price list before Friday?",
    createdAt: NOW - 1000 * 60 * 8,
    guest: true,
    reactions: [
      {
        emoji: "👍",
        count: 2,
        reacted: false,
        users: [
          { id: "a", name: "Asha Rao" },
          { id: "d", name: "Dev Mehta" },
        ],
      },
    ],
  },
];

/** Guest mode: a public link's comments — read-only list, plain text, name asked inline. */
export function commentsGuest(): ReactNode {
  function GuestDemo(): ReactNode {
    const [list, setList] = React.useState(GUEST_COMMENTS);
    const [name, setName] = React.useState<string | null>(null);
    return (
      <CommentList
        guest
        order="newest"
        comments={list}
        renderMeta={(comment) =>
          comment.id === "g1" ? (
            <Button
              variant="ghost"
              size="xs"
              className="text-muted-foreground tabular-nums"
              aria-label="Play from 0:16"
            >
              0:16
            </Button>
          ) : null
        }
        composer={
          <CommentComposer
            guest={{
              name,
              onNameChange: (next) => setName(next || null),
              signInHref: "#",
            }}
            onSubmit={(body) =>
              setList((all) => [
                ...all,
                {
                  id: String(Date.now()),
                  author: { name: name ?? "Guest" },
                  body,
                  createdAt: Date.now(),
                  guest: true,
                },
              ])
            }
          />
        }
      />
    );
  }
  return (
    <Demo className="flex max-w-2xl flex-col items-stretch gap-6">
      <GuestDemo />
    </Demo>
  );
}

/** A thread that fills a card: one column, no lines, and only the comments scroll. */
export function commentsPanel(): ReactNode {
  const [thread, setThread] = React.useState<CommentThreadData>({
    id: "p1",
    root: {
      ...COMMENTS[0]!,
      author: { name: "Priya Nair", hue: "pink" },
      reactions: undefined,
    },
    replies: [
      ["Both ends. The corridor is 40 metres long.", ARJUN],
      ["Then we need two more.", ME],
      ["Ordered. They come on Thursday with the rest.", ARJUN],
      ["Can someone be there at nine to take them in?", ME],
      ["I will.", ARJUN],
    ].map(([body, author], i) => ({
      id: `p1r${i}`,
      author: author as typeof ARJUN,
      body: body as string,
      createdAt: NOW - (60 - i * 9) * 60_000,
    })),
  });
  return (
    <Demo className="flex items-center justify-center">
      <div className="flex max-h-96 w-91 max-w-full flex-col overflow-hidden rounded-bubble surface-popup">
        <CommentThread
          variant="panel"
          thread={thread}
          viewer={ME}
          now={NOW}
          onReactionToggle={() => {}}
          onReply={async (body) => {
            await wait(300);
            setThread((was) => ({
              ...was,
              replies: [
                ...was.replies,
                {
                  id: `p1r${was.replies.length}`,
                  author: ME,
                  body,
                  createdAt: NOW,
                },
              ],
            }));
          }}
          composer={{
            mentions: {
              kinds: [
                { id: "user", noun: "Person", plural: "People", order: 0 },
              ],
              search: async () => [
                { kind: "user", id: "arjun", label: "Arjun Mehta" },
              ],
            },
          }}
        />
      </div>
    </Demo>
  );
}

const STREAM: CommentStreamEntry[] = [
  {
    type: "change",
    id: "s1",
    date: NOW - 27 * 3_600_000,
    body: "Priya moved the due date to 14 Dec",
  },
  {
    type: "change",
    id: "s2",
    date: NOW - 26.5 * 3_600_000,
    body: "Priya added Arjun",
  },
  {
    type: "comment",
    thread: {
      id: "s3",
      root: COMMENTS[0]!,
      replies: [
        { ...COMMENTS[1]!, id: "s3r1" },
        { ...COMMENTS[2]!, id: "s3r2" },
      ],
    },
  },
  {
    type: "change",
    id: "s4",
    date: NOW - 3_600_000,
    body: "Asha set the health to On track",
  },
];

/** Comments and changes in one column: replies fold to a line, and the chips filter. */
export function commentsStream(): ReactNode {
  const [filter, setFilter] = React.useState<CommentStreamFilter>("all");
  return (
    <Demo>
      <CommentStream
        now={NOW}
        entries={STREAM}
        filter={filter}
        onFilterChange={setFilter}
        onReply={() => wait(400)}
        composer={
          <CommentComposer
            placeholder="Add a comment…"
            onSubmit={() => wait(400)}
          />
        }
      />
    </Demo>
  );
}
