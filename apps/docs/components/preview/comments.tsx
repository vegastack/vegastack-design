"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  CommentComposer,
  CommentItem,
  CommentMedia,
  CommentList,
  CommentStream,
  CommentThread,
  CommentWorkingRow,
  type CommentData,
  type CommentOrder,
  type CommentStreamEntry,
  type CommentThreadData,
} from "@/components/ui/comments";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  HEALTH_LABEL,
  HealthIndicator,
} from "@/components/ui/health-indicator";
import type { HealthPickerValue } from "@/components/ui/health-picker";
import { agentFaceFor } from "@/components/ui/agent-face";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { AgentName } from "@/components/ui/person-hover-card";
import { toggleReaction } from "@/components/ui/reactions";
import {
  InlineChipProvider,
  type InlineChipResolver,
} from "@/components/ui/inline-chip";
import {
  Bot,
  CalendarDays,
  ChevronDown,
  ListTodo,
  Mail,
  Send,
  Sparkles,
} from "lucide-react";
import {
  ActivityDecided,
  ActivityEmailPreview,
  ActivityFeed,
  ActivityFeedNotice,
  ActivityKindIcon,
  ActivityTranscript,
  ActivityTypeLine,
  ActivityValue,
  ActivityWorkSummary,
  type ActivityFilter,
  type ActivityOrder,
} from "@/components/ui/activity-feed";
import { AttachmentPreview } from "@/components/ui/attachment";
import { ComposerMic, type ComposerHandle } from "@/components/ui/composer";
import { FileCard } from "@/components/ui/file-card";
import { FileTile } from "@/components/ui/file-tile";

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

/** A stand-in for the host's dictation: the mic listens until it is pressed again. */
function PreviewMic() {
  const [state, setState] = React.useState<"idle" | "listening">("idle");
  return (
    <ComposerMic
      state={state}
      onToggle={() =>
        setState((now) => (now === "idle" ? "listening" : "idle"))
      }
    />
  );
}

/**
 * The composer at rest: one line, + at its left and the mic at its right; Send takes the mic's
 * place once you type, and the box stays one line until the words wrap.
 */
export function commentsComposer(): ReactNode {
  return (
    <Demo className="flex max-w-2xl flex-col items-stretch gap-6">
      <CommentComposer
        placeholder="Comment, or type @ to ask an agent"
        onSubmit={() => {}}
        onAttachFiles={() => {}}
        mic={() => <PreviewMic />}
      />
      <CommentComposer
        placeholder="Comment, or type @ to ask an agent"
        onSubmit={() => {}}
        onAttachFiles={() => {}}
        addMenu={
          <DropdownMenuItem onClick={() => {}}>
            <Mail aria-hidden />
            Add email
          </DropdownMenuItem>
        }
        mic={() => <PreviewMic />}
      />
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

const HEALTHS: readonly HealthPickerValue[] = [
  "on_track",
  "at_risk",
  "off_track",
];

/** The host's health menu, in the Updates box's row. */
function PreviewHealthMenu() {
  const [health, setHealth] = React.useState<HealthPickerValue>("at_risk");
  return (
    <DropdownMenu density="compact">
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            shape="pill"
            aria-label={`Health: ${HEALTH_LABEL[health]}`}
          />
        }
      >
        <HealthIndicator health={health} />
        <ChevronDown aria-hidden className="text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start">
        {HEALTHS.map((value) => (
          <DropdownMenuItem key={value} onClick={() => setHealth(value)}>
            <HealthIndicator health={value} />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function UpdatesBox() {
  const handle = React.useRef<ComposerHandle>(null);
  const [title, setTitle] = React.useState("");
  return (
    <CommentComposer
      placeholder="Post an update, or type @ to ask an agent"
      submitLabel="Post update"
      title={{ placeholder: "Title", value: title, onChange: setTitle }}
      handleRef={handle}
      onSubmit={() => wait(400)}
      onAttachFiles={() => {}}
      mic={() => <PreviewMic />}
      attachments={
        <>
          <PreviewHealthMenu />
          <Button
            variant="ghost"
            size="sm"
            shape="pill"
            className="text-muted-foreground hover:text-foreground"
            onClick={() => {
              setTitle("Week 53: permit late");
              handle.current?.setValue(
                "The council hasn't confirmed the drainage permit.",
              );
            }}
          >
            <Sparkles aria-hidden />
            {/* A phone-wide box keeps the sparkle; the words stay for the button's name. */}
            <span className="@max-sm/composer:sr-only">Draft it for me</span>
          </Button>
        </>
      }
    />
  );
}

/**
 * A project's Updates box: at rest the comment box with its own words; writing, it grows in place
 * to a title, the words, and a row of +, the health, Draft it for me and Send.
 */
export function commentsUpdatesBox(): ReactNode {
  return (
    <Demo className="flex max-w-2xl flex-col items-stretch gap-6">
      <UpdatesBox />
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

/**
 * A comment's photos in their drawn boxes: one with its stored size keeps its shape inside 320 × 198 (this one 4:3);
 * one stored without a size fills that box, cropped; several fill 128px squares (108 on a phone). No
 * box grows when its image loads.
 */
export function commentsPhotos(): ReactNode {
  const [lobby, reception, corridor] = VISIT_PHOTOS;
  const unsized = (photo: (typeof VISIT_PHOTOS)[number]) => ({
    ...photo,
    key: `${photo.key}-unsized`,
  });
  return (
    <Demo>
      <AttachmentPreview>
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <p className="text-small text-muted-foreground">With its size</p>
            <CommentMedia items={[{ ...lobby!, width: 1200, height: 900 }]} />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-small text-muted-foreground">Without its size</p>
            <CommentMedia items={[unsized(reception!)]} />
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-small text-muted-foreground">Several</p>
            <CommentMedia
              items={[unsized(lobby!), unsized(corridor!), unsized(reception!)]}
            />
          </div>
        </div>
      </AttachmentPreview>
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
      <CommentComposer onSubmit={() => {}} posting mic={() => <PreviewMic />} />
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

function EntryThreadDemo() {
  const [thread, setThread] = React.useState<CommentThreadData>({
    id: "e1",
    root: {
      id: "e1-1",
      author: ARJUN,
      // What it is, over its words and never folded; the words are its Markdown body.
      lead: (
        <ActivityTypeLine
          icon={<ActivityKindIcon kind="site-visit" />}
          meta="Facilities team · 45 min"
        >
          Site visit
        </ActivityTypeLine>
      ),
      body:
        "We walked the lobby and both stairs with the facilities team, measured " +
        "every ceiling and agreed the brass finish for the pendants. They want delivery in two " +
        "lots, lobby first, and the warranty letter before the order. The electrician confirmed " +
        "a 25 A radial for the cooker in the staff kitchen, on its own 6 mm² cable. Next step: " +
        "send the revised quote with both lots priced separately.",
      createdAt: NOW - 3 * 3_600_000,
      // The entry leads its replies: folded at three lines, and no reactions of its own.
      fold: true,
      reactable: false,
    },
    replies: [
      {
        id: "e1-2",
        author: PRIYA,
        body: "I'll send the warranty letter today.",
        createdAt: NOW - 3_600_000,
        reactions: [
          {
            emoji: "👍",
            count: 1,
            reacted: false,
            users: [{ id: "u-arjun", name: "Arjun Mehta" }],
          },
        ],
      },
    ],
  });
  return (
    <Demo>
      <CommentThread
        thread={thread}
        variant="plain"
        density="compact"
        now={NOW}
        onReply={async () => {}}
        onReactionToggle={async (id, emoji) => {
          setThread((t) => ({
            ...t,
            replies: t.replies.map((c) =>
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
          }));
          await wait(300);
        }}
      />
    </Demo>
  );
}

/** A record's entry leading its replies, as in a record's Activity: its kind line (`lead`) over its
 * words, which fold at three lines (`fold`), and no reactions of its own (`reactable: false`) while
 * its replies keep theirs. */
export function commentsEntryThread(): ReactNode {
  return <EntryThreadDemo />;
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

/* ------------------------------------------------------------------------------------------------
 * A record's Activity: one thread of rows, every entry kind in one style
 * ----------------------------------------------------------------------------------------------*/

/** The clock of the deal below, in the reader's own zone: Wednesday 30 December, 5 PM. */
const at = (day: number, hour: number, minute = 0) =>
  new Date(2026, 11, day, hour, minute).getTime();
const DEAL_NOW = at(30, 17);
const VIKRAM = { id: "vikram", name: "Vikram Nair", hue: "purple" as const };
const GAURAV = { id: "gaurav", name: "Gaurav Chopra", hue: "green" as const };
const ASHA = { id: "asha", name: "Asha Rao", hue: "orange" as const };
const SCOUT_AGENT = {
  id: "scout",
  name: "Scout",
  kind: "agent" as const,
  forPerson: { name: "Vikram" },
};

/** A file as a row shows it under its words: the 48px chip in its type colour. */
function DealFile({
  name,
  meta,
  contentType,
  page = false,
}: {
  name: string;
  meta: string;
  contentType?: string;
  page?: boolean;
}) {
  return (
    <FileCard
      size="chip"
      name={name}
      contentType={contentType}
      descriptions={[meta]}
      icon={page ? <FileTile kind="page" size={28} aria-hidden /> : undefined}
      file={
        page
          ? undefined
          : {
              id: name,
              name,
              contentType: contentType ?? null,
              pdfSrc:
                contentType === "application/pdf"
                  ? "/preview/spec-sheet.pdf"
                  : undefined,
              downloadHref:
                contentType === "application/pdf"
                  ? "/preview/spec-sheet.pdf"
                  : "/preview/fixture-schedule.xlsx",
            }
      }
      href={page ? "#po-terms" : undefined}
    />
  );
}

const VISIT_PHOTOS = [
  "render-lobby",
  "render-reception",
  "render-corridor",
  "render-office",
  "render-aisle",
].map((name, i) => ({
  key: name,
  src: `/preview/${name}.svg`,
  name: `Clubhouse photo ${i + 1}`,
  file: {
    id: name,
    name: `Clubhouse photo ${i + 1}`,
    contentType: "image/svg+xml",
    src: `/preview/${name}.svg`,
    downloadHref: `/preview/${name}.svg`,
  },
}));

/** What each row carries under its words, by its first comment's id. */
const DEAL_FILES: Record<string, ReactNode> = {
  email1: (
    <div role="list" aria-label="Files" className="flex flex-wrap gap-2">
      <DealFile
        name="site-plan.pdf"
        meta="1.2 MB"
        contentType="application/pdf"
      />
    </div>
  ),
  visit: <CommentMedia items={VISIT_PHOTOS} max={3} />,
  email2: (
    // Files wrap to a new line in a row; they never scroll out of sight.
    <div role="list" aria-label="Files" className="flex flex-wrap gap-2">
      <DealFile
        name="clubhouse-layout-v2.pdf"
        meta="860 KB"
        contentType="application/pdf"
      />
      <DealFile
        name="quote-Q-212.xlsx"
        meta="48 KB"
        contentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      />
    </div>
  ),
  scout: (
    <div role="list" aria-label="Files" className="flex flex-wrap gap-2">
      <DealFile name="PO terms, draft" meta="Page" page />
    </div>
  ),
};

const logged = (
  id: string,
  author: CommentData["author"],
  createdAt: number,
  content: ReactNode,
  body: string,
  extra?: Partial<CommentData>,
): CommentStreamEntry => ({
  type: "comment",
  thread: {
    id,
    root: { id, author, body, content, createdAt, ...extra },
    replies: [],
  },
});

const undo = (
  <Button variant="inline" size="xs">
    Undo
  </Button>
);

const DEAL: CommentStreamEntry[] = [
  {
    type: "change",
    id: "created",
    date: at(28, 10, 2),
    actor: VIKRAM,
    icon: <ActivityKindIcon kind="created" />,
    body: (
      <>
        {/* A no-break space keeps the dot with the words before it. */}
        created the deal{"\u00a0"}· <ActivityValue>₹36,00,000</ActivityValue>
      </>
    ),
  },
  logged(
    "email1",
    GAURAV,
    at(28, 11, 40),
    <div className="flex flex-col gap-1">
      <ActivityTypeLine icon={<ActivityKindIcon kind="email" />}>
        Email to Vikram Nair
      </ActivityTypeLine>
      <ActivityEmailPreview subject="Clubhouse lighting: our site plan">
        Hi Vikram, attached is the site plan for the clubhouse. We would like
        the fittings in before the opening on 30 January. The lobby and the hall
        come first.
      </ActivityEmailPreview>
    </div>,
    "Clubhouse lighting: our site plan",
  ),
  logged(
    "meeting",
    ASHA,
    at(28, 14),
    <div className="flex flex-col gap-1">
      <ActivityTypeLine
        icon={<ActivityKindIcon kind="meeting" />}
        meta="Meridian Heights · 45 min"
      >
        Meeting with Gaurav Chopra
      </ActivityTypeLine>
      <p>Went through the budget. They want a second option for the hall.</p>
    </div>,
    "Went through the budget.",
  ),
  logged(
    "meeting-more",
    ASHA,
    at(28, 14, 3),
    null,
    "I'll share the budget sheet after lunch.",
  ),
  logged(
    "visit",
    VIKRAM,
    at(28, 16, 31),
    <div className="flex flex-col gap-1">
      <ActivityTypeLine
        icon={<ActivityKindIcon kind="site-visit" />}
        meta="Meridian Heights · 1 h"
      >
        Site visit
      </ActivityTypeLine>
      <p>
        Walked the clubhouse with the facilities team. The lobby ceiling is
        lower than the plan shows.
      </p>
    </div>,
    "Walked the clubhouse.",
  ),
  logged(
    "note",
    VIKRAM,
    at(28, 18, 5),
    <div className="flex flex-col gap-1">
      <ActivityTypeLine icon={<ActivityKindIcon kind="note" />}>
        Note
      </ActivityTypeLine>
      <p>The facilities manager prefers WhatsApp for quick questions.</p>
    </div>,
    "The facilities manager prefers WhatsApp.",
  ),
  {
    type: "change",
    id: "stage",
    date: at(29, 9, 15),
    actor: VIKRAM,
    icon: <ActivityKindIcon kind="stage" />,
    body: (
      <>
        moved the stage from <ActivityValue>Qualified</ActivityValue> to{" "}
        <ActivityValue>Proposal</ActivityValue>
      </>
    ),
    action: undo,
  },
  logged(
    "email2",
    VIKRAM,
    at(29, 9, 20),
    <div className="flex flex-col gap-1">
      <ActivityTypeLine
        icon={<Send aria-hidden className="size-4 text-muted-foreground" />}
      >
        Email to Gaurav Chopra
      </ActivityTypeLine>
      <ActivityEmailPreview subject="Revised layout and quote">
        Hi Gaurav, here is the revised layout for the lower ceiling, with the
        quote for 48 fittings…
      </ActivityEmailPreview>
    </div>,
    "Revised layout and quote",
  ),
  {
    type: "change",
    id: "task-done",
    date: at(29, 9, 21),
    actor: VIKRAM,
    icon: <ActivityKindIcon kind="task-done" />,
    body: (
      <>
        completed the task{" "}
        <ActivityValue>Send the revised layout</ActivityValue>
      </>
    ),
  },
  {
    type: "change",
    id: "task-created",
    date: at(29, 9, 24),
    actor: VIKRAM,
    icon: <ActivityKindIcon kind="task-created" />,
    body: (
      <>
        created the task <ActivityValue>Book the walkthrough</ActivityValue> ·
        due Fri 8 Jan
      </>
    ),
  },
  {
    type: "change",
    id: "recording",
    date: at(29, 15),
    actor: ASHA,
    icon: <ActivityKindIcon kind="recording" />,
    body: (
      <>
        linked the recording <ActivityValue>Clubhouse review</ActivityValue> ·
        24:10
      </>
    ),
    under: (
      <ActivityDecided
        items={[
          {
            id: "d1",
            time: "12:31",
            href: "#t=751",
            text: "Delivery in two lots: lobby first, then the hall.",
          },
          {
            id: "d2",
            time: "18:05",
            href: "#t=1085",
            text: "Warm white for the lobby; neutral white for the hall.",
          },
        ]}
      />
    ),
  },
  {
    type: "change",
    id: "mentioned",
    date: at(29, 17, 12),
    actor: ASHA,
    icon: <ActivityKindIcon kind="mentioned" />,
    body: (
      <>
        mentioned this deal in <ActivityValue>Q1 lighting plan</ActivityValue>
      </>
    ),
  },
  logged(
    "call",
    ASHA,
    at(30, 10, 5),
    <div className="flex flex-col gap-1">
      <ActivityTypeLine
        icon={<ActivityKindIcon kind="call" />}
        meta="Connected · 12 min"
      >
        Call with Gaurav Chopra
      </ActivityTypeLine>
      <p>
        Wants delivery in two lots. Agreed ₹39,00,000 for the full order. Sends
        the PO terms on Friday.
      </p>
      <ActivityTranscript length="0:48">
        Gaurav: Two lots work for us, the lobby before the opening.{"\n"}Asha:
        Then ₹39,00,000 for the full order, and you send the PO terms Friday.
      </ActivityTranscript>
    </div>,
    "Wants delivery in two lots.",
  ),
  {
    type: "change",
    id: "close-date",
    date: at(30, 10, 12),
    actor: VIKRAM,
    icon: <ActivityKindIcon kind="edited" />,
    body: (
      <>
        changed <ActivityValue>Close date</ActivityValue> from 31 Jan to{" "}
        <ActivityValue>15 Jan</ActivityValue>
      </>
    ),
    action: undo,
  },
  logged(
    "scout",
    SCOUT_AGENT,
    at(30, 10, 20),
    null,
    "Drafted the PO terms from the call and the quote. They're in the deal's Library.",
    { agentWritten: true },
  ),
  {
    type: "comment",
    thread: {
      id: "crew",
      root: {
        id: "crew",
        author: VIKRAM,
        body: "[@Asha Rao](mention://user/asha) nice. I'll book the crew for the 4th.",
        createdAt: at(30, 11, 2),
        reactions: [
          {
            emoji: "🎉",
            count: 2,
            reacted: true,
            users: [ME_REACTOR, { id: "gaurav", name: "Gaurav Chopra" }],
          },
        ],
      },
      replies: [
        {
          id: "crew-r1",
          author: ASHA,
          body: "Great, I'll tell the facilities team.",
          createdAt: at(30, 11, 10),
        },
      ],
    },
  },
  {
    type: "change",
    id: "won",
    date: at(30, 16, 40),
    actor: ASHA,
    icon: <ActivityKindIcon kind="won" />,
    body: (
      <>
        marked the deal <ActivityValue intent="success">Won</ActivityValue>
        {"\u00a0"}· ₹39,00,000
      </>
    ),
  },
];

/** The words under an agent's row: its one line of work. */
const DEAL_WORK: Record<string, ReactNode> = {
  scout: (
    <ActivityWorkSummary>
      Read 1 call, 1 quote · drafted 1 page · 21s
    </ActivityWorkSummary>
  ),
};

/** A deal's Activity, oldest first, with the box at the foot and the All menu. */
function DealActivity({ newFrom }: { newFrom?: string }) {
  const [filter, setFilter] = React.useState<ActivityFilter>("all");
  const [order, setOrder] = React.useState<ActivityOrder>("oldest");
  return (
    <ActivityFeed
      filter={filter}
      onFilterChange={setFilter}
      order={order}
      onOrderChange={setOrder}
    >
      <AttachmentPreview>
        <CommentStream
          now={DEAL_NOW}
          entries={DEAL}
          filter={filter === "activity" ? "changes" : filter}
          order={order}
          newFrom={newFrom}
          viewer={ASHA}
          onReply={() => wait(400)}
          // Every reply box is the comment box, with the host's mic.
          replyComposer={{ mic: () => <PreviewMic />, onAttachFiles: () => {} }}
          onReactionToggle={() => {}}
          // The host's own ⋯ items, beside Resolve, Edit and Delete where those apply.
          renderMenuItems={() => (
            <DropdownMenuItem onClick={() => {}}>Copy link</DropdownMenuItem>
          )}
          renderAttachments={(comment) =>
            DEAL_FILES[comment.id] || DEAL_WORK[comment.id] ? (
              <div className="flex flex-col gap-2.5">
                {DEAL_FILES[comment.id]}
                {DEAL_WORK[comment.id]}
              </div>
            ) : undefined
          }
          composer={
            <CommentComposer
              placeholder="Log a call, a visit or a note…"
              onSubmit={() => wait(400)}
              onAttachFiles={() => {}}
              mic={() => <PreviewMic />}
            />
          }
        />
      </AttachmentPreview>
    </ActivityFeed>
  );
}

/**
 * A deal's Activity in one thread: a change is one quiet line with its icon in the faces' column
 * and its clock at the right; an email, a meeting, a visit, a note and a call are a person's rows
 * with their type line; a linked recording shows what it decided; an agent says so beside its
 * name. Point at a row for React, Reply and ⋯.
 */
export function commentsStream(): ReactNode {
  return (
    <Demo className="block max-w-3xl">
      <DealActivity newFrom="call" />
    </Demo>
  );
}

/** At 390px: the same rows, the words wrapping under the name line. */
export function commentsStreamNarrow(): ReactNode {
  return (
    <Demo className="block max-w-[390px]">
      <DealActivity />
    </Demo>
  );
}

const FAILED_THREAD: CommentThreadData = {
  id: "failed",
  root: {
    id: "failed",
    author: ASHA,
    body: "Moving the walkthrough to Friday.",
    createdAt: at(30, 9, 40),
    sendState: "failed",
  },
  replies: [],
};

const READ_ONLY: CommentStreamEntry[] = [
  logged("r1", VIKRAM, at(30, 9, 20), null, "Samples arrive on Thursday."),
  logged(
    "r2",
    ASHA,
    at(30, 9, 31),
    null,
    "Thanks, I'll add them to the walkthrough.",
  ),
];

/**
 * The thread's states: a comment that couldn't be sent says so in place of its time, with Try
 * again; a reader who can only view sees why where the box would be.
 */
export function commentsStreamStates(): ReactNode {
  const [sent, setSent] = React.useState<"failed" | "sent" | "gone">("failed");
  return (
    <Demo className="grid max-w-4xl gap-8 md:grid-cols-2">
      <ActivityFeed count={sent === "gone" ? 1 : 2}>
        <CommentStream
          now={DEAL_NOW}
          entries={[
            READ_ONLY[0]!,
            ...(sent === "gone"
              ? []
              : [
                  {
                    type: "comment" as const,
                    thread:
                      sent === "sent"
                        ? {
                            ...FAILED_THREAD,
                            root: {
                              ...FAILED_THREAD.root,
                              sendState: undefined,
                            },
                          }
                        : FAILED_THREAD,
                  },
                ]),
          ]}
          viewer={ASHA}
          onReply={() => wait(400)}
          onRetrySend={() => setSent("sent")}
          onDiscardSend={() => setSent("gone")}
          composer={<CommentComposer onSubmit={() => wait(400)} />}
        />
      </ActivityFeed>
      <ActivityFeed count={2}>
        <CommentStream
          now={DEAL_NOW}
          entries={READ_ONLY}
          composer={
            <ActivityFeedNotice>
              You can view this task, so you can read its activity but not
              comment.
            </ActivityFeedNotice>
          }
        />
      </ActivityFeed>
    </Demo>
  );
}

/* ------------------------------------------------------------------------------------------------
 * A task's Activity, as drawn: two left edges and one set of gaps
 * ----------------------------------------------------------------------------------------------*/

const MEERA = { id: "meera", name: "Meera Iyer", hue: "green" as const };

const comment = (
  id: string,
  author: CommentData["author"],
  createdAt: number,
  body: string,
  extra?: Partial<CommentData>,
  replies: CommentData[] = [],
): CommentStreamEntry => ({
  type: "comment",
  thread: { id, root: { id, author, body, createdAt, ...extra }, replies },
});

const change = (
  id: string,
  actor: Extract<CommentStreamEntry, { type: "change" }>["actor"],
  date: number,
  icon: ReactNode,
  body: ReactNode,
  action?: ReactNode,
): CommentStreamEntry => ({
  type: "change",
  id,
  actor,
  date,
  icon,
  body,
  action,
});

const THUMBS = (count: number, reacted: boolean) => ({
  emoji: "👍",
  count,
  reacted,
  users: [ME_REACTOR, { id: "vikram", name: "Vikram Nair" }],
});

const REPLIES: CommentData[] = [
  {
    id: "quote-r1",
    author: VIKRAM,
    body: "Friday works for the walkthrough.",
    createdAt: at(29, 13, 12),
  },
  {
    id: "quote-r2",
    author: MEERA,
    body: "I'll keep the courier slot open.",
    createdAt: at(29, 14, 30),
  },
];

/** What each of the task's rows carries under its words, by its first comment's id. */
const TASK_FILES: Record<string, ReactNode> = {
  quote: (
    <div role="list" aria-label="Files" className="flex flex-wrap gap-2">
      <DealFile
        name="pendant-quote.pdf"
        meta="240 KB"
        contentType="application/pdf"
      />
    </div>
  ),
  "quote-v2": (
    <div role="list" aria-label="Files" className="flex flex-wrap gap-2">
      <DealFile
        name="pendant-quote-v2.pdf"
        meta="260 KB"
        contentType="application/pdf"
      />
      <DealFile
        name="fittings.xlsx"
        meta="38 KB"
        contentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      />
    </div>
  ),
  photos: <CommentMedia items={VISIT_PHOTOS.slice(0, 4)} max={3} />,
  "photos-3": <CommentMedia items={VISIT_PHOTOS.slice(0, 3)} max={3} />,
  scout: (
    <ActivityWorkSummary>
      Read 2 files, checked 1 price list · 14s
    </ActivityWorkSummary>
  ),
  "scout-short": <ActivityWorkSummary>Read 2 files · 14s</ActivityWorkSummary>,
};

const TASK: CommentStreamEntry[] = [
  change(
    "created",
    VIKRAM,
    at(28, 9, 12),
    <ActivityKindIcon kind="created" />,
    "created the task",
  ),
  comment(
    "ask",
    VIKRAM,
    at(28, 9, 20),
    "[@Asha Rao](mention://user/asha) can you get two pendant samples from the supplier before the walkthrough?",
  ),
  comment(
    "asked",
    ASHA,
    at(29, 11, 4),
    "Asked them this morning. They can send both by Thursday.",
  ),
  comment(
    "quote",
    ASHA,
    at(29, 11, 5),
    "Quote attached.",
    { reactions: [THUMBS(2, true)] },
    REPLIES,
  ),
  change(
    "status",
    ASHA,
    at(29, 11, 6),
    <ActivityKindIcon kind="status" />,
    <>
      changed the status to <ActivityValue>In progress</ActivityValue>
    </>,
  ),
  comment(
    "scout",
    SCOUT_AGENT,
    at(30, 9, 41),
    "I checked the quote against the price list. Both samples are within the budget.",
    { agentWritten: true },
  ),
  comment(
    "courier",
    MEERA,
    at(30, 10, 15),
    "Great. I'll book the courier for Thursday.",
  ),
];

/** One task's Activity in a feed, with the box at the foot. */
function TaskActivity({
  entries,
  count,
  newFrom,
  earlier,
}: {
  entries: CommentStreamEntry[];
  count?: number;
  newFrom?: string;
  earlier?: number;
}) {
  const [filter, setFilter] = React.useState<ActivityFilter>("all");
  const [order, setOrder] = React.useState<ActivityOrder>("oldest");
  return (
    <ActivityFeed
      count={count}
      filter={filter}
      onFilterChange={setFilter}
      order={order}
      onOrderChange={setOrder}
    >
      <AttachmentPreview>
        <CommentStream
          now={DEAL_NOW}
          entries={entries}
          filter={filter === "activity" ? "changes" : filter}
          order={order}
          newFrom={newFrom}
          viewer={ASHA}
          hasEarlier={earlier !== undefined}
          earlierCount={earlier}
          onLoadEarlier={() => {}}
          onReply={() => wait(400)}
          onReactionToggle={() => {}}
          onResolve={() => {}}
          renderMenuItems={() => (
            <DropdownMenuItem onClick={() => {}}>Copy link</DropdownMenuItem>
          )}
          renderAttachments={(c) => TASK_FILES[c.id]}
          composer={<CommentComposer onSubmit={() => wait(400)} />}
        />
      </AttachmentPreview>
    </ActivityFeed>
  );
}

/**
 * A task's Activity: two left edges — the face's (the words, files, reactions and replies line) and
 * the name's (a change's words) — and one set of gaps: 24 between people, agents and changes, 6
 * for the same person again, 36 above a day or New line and 20 under it. Reply is a quiet button at
 * the end of each name line; point at a row for React, Resolve and ⋯.
 */
export function commentsStreamTask(): ReactNode {
  return (
    <Demo className="block max-w-[660px]">
      <TaskActivity entries={TASK} count={5} newFrom="scout" />
    </Demo>
  );
}

const KINDS: CommentStreamEntry[] = [
  comment("short", VIKRAM, at(29, 9, 20), "Samples arrive on Thursday."),
  comment(
    "long",
    ASHA,
    at(29, 9, 42),
    "I went through both samples with the site team this morning. The warm white reads better against the timber in the lobby, and the neutral white is closer to the reception desk lights we keep. The supplier can do either at the same price, but the warm white has a two-week lead time for the full order, so if we pick it we should confirm by Monday. I've also asked them for the dimmer specs, since the hotel wants evening scenes.",
  ),
  comment(
    "mention",
    MEERA,
    at(29, 10, 5),
    "[@Vikram Nair](mention://user/vikram) can you bring both to the walkthrough on Friday?",
    {
      reactions: [
        THUMBS(3, true),
        {
          emoji: "🎉",
          count: 1,
          reacted: false,
          users: [{ id: "vikram", name: "Vikram Nair" }],
        },
      ],
    },
  ),
  comment("photos", VIKRAM, at(29, 10, 30), "Photos from the site."),
  comment(
    "quote-v2",
    ASHA,
    at(29, 11, 4),
    "The quote, updated for 48 fittings.",
    { editedAt: at(29, 11, 9) },
  ),
  comment("gone", MEERA, at(29, 11, 20), "", { deleted: true }, [
    {
      id: "gone-r1",
      author: ASHA,
      body: "I'll send the new dates to the supplier.",
      createdAt: at(29, 11, 24),
    },
  ]),
  comment(
    "scout",
    SCOUT_AGENT,
    at(30, 9, 41),
    "I checked the quote against the price list. Both samples are within the budget.",
    { agentWritten: true },
  ),
];

/**
 * Every kind of comment: a short one, a long one folded at three lines with Show more, a mention
 * and reactions (yours ringed), photos, edited with files, a deleted one that keeps its reply, and
 * an agent with what it did.
 */
export function commentsStreamKinds(): ReactNode {
  return (
    <Demo className="block max-w-[660px]">
      <TaskActivity entries={KINDS} count={6} newFrom="scout" />
    </Demo>
  );
}

const SYSTEM: CommentStreamEntry[] = [
  change(
    "c1",
    VIKRAM,
    at(28, 9, 12),
    <ActivityKindIcon kind="created" />,
    "created the task",
  ),
  change(
    "c2",
    VIKRAM,
    at(28, 9, 12),
    <ActivityKindIcon kind="assigned" />,
    <>
      assigned it to <ActivityValue>Asha Rao</ActivityValue>
    </>,
  ),
  change(
    "c3",
    VIKRAM,
    at(28, 9, 13),
    <ActivityKindIcon kind="linked" />,
    <>
      linked the project <ActivityValue>Harbour Hotel lobby</ActivityValue>
    </>,
  ),
  comment(
    "between",
    VIKRAM,
    at(28, 9, 20),
    "Two samples, please, before the walkthrough.",
  ),
  change(
    "c4",
    ASHA,
    at(28, 11, 6),
    <ActivityKindIcon kind="status" />,
    <>
      changed the status from <ActivityValue>To do</ActivityValue> to{" "}
      <ActivityValue>In progress</ActivityValue>
    </>,
  ),
  change(
    "c5",
    ASHA,
    at(28, 11, 6),
    <ActivityKindIcon kind="due" />,
    <>
      changed the due date to <ActivityValue>Fri 1 Jan</ActivityValue>
    </>,
  ),
  change(
    "c6",
    ASHA,
    at(28, 11, 10),
    <ActivityKindIcon kind="priority" />,
    <>
      changed the priority to <ActivityValue>High</ActivityValue>
    </>,
  ),
  change(
    "c7",
    ASHA,
    at(28, 11, 12),
    <ActivityKindIcon kind="renamed" />,
    <>
      renamed the task to <ActivityValue>Order pendant samples</ActivityValue>
    </>,
  ),
  change(
    "c8",
    SCOUT_AGENT,
    at(28, 11, 38),
    <Bot aria-hidden className="size-4 text-tag-purple-text" />,
    <>
      added the subtask <ActivityValue>Book the courier</ActivityValue>
    </>,
  ),
  change(
    "c9",
    SCOUT_AGENT,
    at(28, 11, 40),
    <Bot aria-hidden className="size-4 text-tag-purple-text" />,
    <>
      added the file <ActivityValue>price-check.pdf</ActivityValue>
    </>,
  ),
  change(
    "c10",
    MEERA,
    at(28, 16, 2),
    <ActivityKindIcon kind="moved" />,
    <>
      moved the task from <ActivityValue>Design</ActivityValue> to{" "}
      <ActivityValue>Engineering</ActivityValue>
    </>,
    undo,
  ),
];

/**
 * Changes: one quiet line each, the clock right after the words, 12 apart in a run; a comment
 * between them takes 24 either side. A run of five or more on the latest day keeps its first two
 * and last two and folds the rest to one line; Undo is for the one who did it.
 */
export function commentsStreamChanges(): ReactNode {
  return (
    <Demo className="block max-w-[660px]">
      <TaskActivity entries={SYSTEM} />
    </Demo>
  );
}

const REPLY_PARENT: CommentThreadData = {
  id: "quote",
  root: {
    id: "quote",
    author: ASHA,
    body: "Asked them this morning. They can send both by Thursday. Quote attached.",
    createdAt: at(29, 11, 4),
  },
  replies: [],
};

/** One thread as a row of a task's Activity. */
function ReplyPane({
  thread,
  open,
}: {
  thread: CommentThreadData;
  open?: boolean;
}) {
  const [repliesOpen, setRepliesOpen] = React.useState(!!open);
  return (
    <div className="rounded-card border border-border bg-background p-6">
      <AttachmentPreview>
        <CommentThread
          thread={thread}
          variant="plain"
          density="compact"
          foldReplies
          repliesOpen={repliesOpen}
          onRepliesOpenChange={setRepliesOpen}
          time="clock"
          now={DEAL_NOW}
          viewer={ASHA}
          onReply={() => wait(400)}
          onReactionToggle={() => {}}
          renderAttachments={(c) =>
            c.id === "quote" ? TASK_FILES.quote : undefined
          }
          composer={{ placeholder: "Reply to Asha" }}
        />
      </AttachmentPreview>
    </div>
  );
}

/**
 * Replies: none yet (Reply is a quiet button at the end of the name line); folded (the count and
 * who answered, under the words, beside the reactions); open in place, on the name's edge, 16
 * apart with smaller faces, ending in the comment box, with Hide replies in the line's place.
 */
export function commentsStreamReplies(): ReactNode {
  const answered = {
    ...REPLY_PARENT,
    root: { ...REPLY_PARENT.root, reactions: [THUMBS(2, true)] },
    replies: REPLIES,
  };
  return (
    <Demo className="grid w-full max-w-[560px] gap-6">
      <ReplyPane thread={REPLY_PARENT} />
      <ReplyPane thread={answered} />
      <ReplyPane thread={answered} open />
    </Demo>
  );
}

const MANY: CommentStreamEntry[] = [
  comment(
    "budget",
    VIKRAM,
    at(23, 16, 10),
    "Budget for the lobby lights is ₹6,40,000.",
  ),
  ...(["priority", "due", "assigned", "linked"] as const).map((kind, i) =>
    change(
      `w${i}`,
      VIKRAM,
      at(23, 16, 20 + i),
      <ActivityKindIcon kind={kind} />,
      {
        priority: (
          <>
            changed the priority to <ActivityValue>High</ActivityValue>
          </>
        ),
        due: (
          <>
            changed the due date to <ActivityValue>Fri 1 Jan</ActivityValue>
          </>
        ),
        assigned: (
          <>
            assigned it to <ActivityValue>Asha Rao</ActivityValue>
          </>
        ),
        linked: (
          <>
            linked it to <ActivityValue>Lobby lights</ActivityValue>
          </>
        ),
      }[kind],
    ),
  ),
  comment(
    "moved",
    MEERA,
    at(28, 10, 5),
    "[@Asha Rao](mention://user/asha) the walkthrough moved to Friday.",
    { reactions: [THUMBS(2, false)] },
  ),
  comment(
    "noted",
    ASHA,
    at(28, 10, 40),
    "Noted. I'll get the samples before then.",
    undefined,
    [
      ...REPLIES,
      {
        id: "noted-r3",
        author: SCOUT_AGENT,
        body: "The supplier confirmed both samples.",
        createdAt: at(29, 9, 0),
        agentWritten: true,
      },
      {
        id: "noted-r4",
        author: VIKRAM,
        body: "Thanks.",
        createdAt: at(29, 9, 30),
      },
    ],
  ),
  change(
    "m1",
    ASHA,
    at(28, 11, 6),
    <ActivityKindIcon kind="status" />,
    <>
      changed the status to <ActivityValue>In progress</ActivityValue>
    </>,
  ),
  change(
    "m2",
    ASHA,
    at(28, 11, 6),
    <ActivityKindIcon kind="due" />,
    <>
      changed the due date to <ActivityValue>Fri 1 Jan</ActivityValue>
    </>,
  ),
  comment("photos-3", VIKRAM, at(29, 9, 2), "Photos from the supplier."),
  comment(
    "scout-short",
    SCOUT_AGENT,
    at(29, 9, 41),
    "Both samples are within the budget.",
    { agentWritten: true },
  ),
  comment(
    "courier",
    MEERA,
    at(30, 10, 15),
    "Courier booked for Thursday, 9 AM.",
  ),
  comment("gate", VIKRAM, at(30, 10, 22), "Thanks. I'll be at the gate."),
];

/**
 * A long Activity: the earliest entries wait behind "Show 14 earlier", a run of changes on an
 * earlier day folds to one line, and the newest stay open.
 */
export function commentsStreamLong(): ReactNode {
  return (
    <Demo className="block max-w-[660px]">
      <TaskActivity entries={MANY} count={22} newFrom="courier" earlier={14} />
    </Demo>
  );
}
