"use client";

import { useState, type ReactNode } from "react";
import {
  ArrowUp,
  CalendarDays,
  FileText,
  FolderOpen,
  Mail,
  Mic,
  SquareCheckBig,
} from "lucide-react";
import { AgentActivity } from "@/components/ui/agent-activity";
import { AgentFace } from "@/components/ui/agent-face";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { StatusIcon } from "@/components/ui/status-icon";
import { PersonName } from "@/components/ui/person-hover-card";
import type { RequestAnswer } from "@/components/ui/respond";
import { TimeZoneProvider } from "@/components/ui/relative-time";
import type { SnoozeChoice } from "@/components/ui/snooze-menu";
import {
  CheckInCard,
  ConversationOpening,
  ForYouTodayCard,
  ForYouTodayCardSkeleton,
  ForYouTodayList,
  HomeForYouCount,
  HomeFrame,
  HomeOpening,
  HomeStatusLine,
  ReportsList,
  ThoughtCard,
  TodayList,
  WorkCard,
  WorkCardSkeleton,
  WorkList,
  YourWeekCard,
  type WorkCardBaseProps,
} from "@/components/ui/home";

const TIME_ZONE =
  typeof Intl === "undefined"
    ? "UTC"
    : Intl.DateTimeFormat().resolvedOptions().timeZone;
const NOW = Date.now();
const HOUR = 60 * 60_000;
const DAY = 24 * HOUR;

/** The Snooze choices as the server serves them (DS-5). */
const SNOOZE = {
  choices: [
    {
      key: "hour",
      label: "In 1 hour",
      until: new Date(NOW + HOUR).toISOString(),
    },
    {
      key: "next-working-day",
      label: "Next working day",
      timeLabel: "Tomorrow, 9:30",
      until: new Date(NOW + DAY).toISOString(),
    },
    {
      key: "next-week",
      label: "Next week",
      timeLabel: "Mon, 9:30",
      until: new Date(NOW + 7 * DAY).toISOString(),
    },
  ] satisfies SnoozeChoice[],
  maxUntil: new Date(NOW + 30 * DAY).toISOString(),
  onSnooze: () => {},
};

const answer = (
  id: string,
  label: string,
  line: string,
  kind: RequestAnswer["kind"] = "neutral",
): RequestAnswer => ({ id, label, line, kind, needs: "none" });

const TWO = [
  answer("approve", "Approve", "The discount applies to the quote", "primary"),
  answer("decline", "Decline", "Priya hears why", "decline"),
];
const ONE = [answer("open", "Open notes", "The prep notes for the call")];
const THREE = [
  answer("approve", "Approve", "The discount applies", "primary"),
  answer("counter", "Counter at 8%", "Priya sends 8% instead"),
  answer("ask", "Ask a question", "Nothing changes until Priya answers"),
];

const wait = () => new Promise<void>((done) => setTimeout(done, 600));

type CardData = Omit<WorkCardBaseProps, "open" | "onOpenChange"> & {
  answers?: readonly RequestAnswer[];
};

const CARDS: CardData[] = [
  {
    id: "work-decide",
    kind: "decide",
    label: "Decide",
    title: "Discount for Acme Lighting above the 10% limit",
    meta: "Due today",
    warn: true,
    line: "Priya asks for 12% to close before the quarter ends.",
    facts: [
      { label: "After discount", value: "₹16,19,200 · margin 21%, floor 18%" },
      {
        label: "Waiting",
        value: (
          <>
            <PersonName person={{ name: "Priya Nair", hue: "orange" }} />
            since 09:05
          </>
        ),
      },
      {
        label: "Records point to",
        value: (
          <>
            <b className="font-semibold">Approve</b> · the quote check found no
            difference from Price list v7
          </>
        ),
      },
    ],
    source: {
      label: "Acme quote Q-212",
      href: "/quotes/212",
      icon: <FileText />,
    },
    answers: TWO,
  },
  {
    id: "work-prep",
    kind: "meeting_prep",
    label: "Meeting prep",
    title: "Mehta call",
    meta: "11:00",
    line: "Two open questions from last week's visit.",
    source: { label: "Mehta call", href: "/meetings/9" },
    answers: ONE,
  },
  {
    id: "work-catch-up",
    kind: "catch_up",
    label: "Catch-up",
    title: "While you were away",
    facts: [
      {
        group: "Finished",
        lines: [
          {
            text: "Site survey for Rao Lighting",
            sub: "Mon 7 Dec",
            source: {
              label: "#152",
              href: "/tasks/152",
              icon: <SquareCheckBig />,
            },
          },
          {
            text: "Price list v7 replaced v6: 31 prices changed",
            source: {
              label: "Price list v7",
              href: "/library/7",
              icon: <FileText />,
            },
          },
        ],
      },
      {
        group: "Slipped",
        lines: [
          {
            text: "Collect signed NDA from Halo: 2 days overdue",
            sub: "Yours",
            source: {
              label: "#139",
              href: "/tasks/139",
              icon: <SquareCheckBig />,
            },
          },
        ],
      },
      { label: "Decided for you", value: "Moved the Kapoor visit to Friday" },
    ],
    source: { label: "This week", href: "/catch-up" },
  },
  {
    id: "work-risk",
    kind: "at_risk",
    label: "At risk",
    title: "Install at Sharma Towers",
    meta: "2 days late",
    warn: true,
    source: { label: "Sharma Towers", href: "/projects/4" },
    answers: THREE,
  },
  {
    id: "work-waiting",
    kind: "waiting",
    label: "Waiting",
    title: "Samples from Rao Lighting",
    meta: "Since Tue",
    line: "Asked twice, no reply yet.",
    source: { label: "Rao Lighting", href: "/companies/7" },
  },
];

/** Your work as the app keeps it: one card open at a time. */
function Work({
  cards = CARDS,
  initial = "work-decide",
  more,
  open: shared,
  onOpen,
  leaving,
}: {
  cards?: CardData[];
  initial?: string | null;
  more?: number;
  /** The open card, when the page holds it (Today's rows open their card). */
  open?: string | null;
  onOpen?: (id: string | null) => void;
  leaving?: string;
}) {
  const [own, setOwn] = useState<string | null>(initial);
  const open = shared === undefined ? own : shared;
  const setOpen = onOpen ?? setOwn;
  return (
    <TimeZoneProvider timeZone={TIME_ZONE}>
      <WorkList more={more}>
        {cards.map((card) => (
          <WorkCard
            key={card.id}
            {...card}
            {...(card.answers?.length
              ? { answers: card.answers, onAnswer: wait }
              : { answers: undefined })}
            open={open === card.id}
            onOpenChange={(next) => setOpen(next ? card.id : null)}
            leaving={leaving === card.id}
            onDiscuss={() => {}}
            snooze={SNOOZE}
            onNotUseful={() => {}}
            onHideKind={() => {}}
          />
        ))}
      </WorkList>
    </TimeZoneProvider>
  );
}

/** Today's rows open their card and bring it into view. */
function Today({ onOpen }: { onOpen?: (id: string) => void }) {
  const jump = (id: string) => () => {
    onOpen?.(id);
    requestAnimationFrame(() =>
      document.getElementById(id)?.scrollIntoView({ block: "center" }),
    );
  };
  return (
    <TodayList
      summary="2 meetings · 1 due"
      items={[
        {
          id: "t1",
          kind: "meeting",
          time: "9:30",
          title: "Stand-up",
          past: true,
          notesHref: "#",
          onSelect: () => {},
        },
        {
          id: "t2",
          kind: "meeting",
          time: "11:00",
          title: "Mehta call",
          onSelect: jump("work-prep"),
        },
        {
          id: "t3",
          kind: "task",
          title: "Send the revised price list",
          number: "#161",
          sub: "Due today",
          onSelect: () => {},
        },
      ]}
    />
  );
}

function Reports() {
  return (
    <ReportsList
      note="4 new since Mon 7 Dec"
      rows={[
        {
          id: "priya",
          person: <PersonName person={{ name: "Priya Nair", hue: "orange" }} />,
          count: "1 overdue",
          warn: true,
          onSelect: () => {},
        },
        {
          id: "dev",
          person: <PersonName person={{ name: "Dev Shah", hue: "green" }} />,
          count: "2 overdue",
          warn: true,
          onSelect: () => {},
        },
        {
          id: "rohan",
          person: <PersonName person={{ name: "Rohan Gupta", hue: "blue" }} />,
          count: "1 blocked",
          onSelect: () => {},
        },
      ]}
    />
  );
}

/** The earlier My reports blocks (`people`), deprecated. */
function ReportsBlocks() {
  return (
    <ReportsList
      note="3 new since Mon 7 Dec"
      summary="3 new since Mon 7 Dec"
      people={[
        {
          id: "asha",
          person: <PersonName person={{ name: "Asha Kumar", hue: "orange" }} />,
          items: [
            {
              id: "r1",
              title: "Site survey for Rao Lighting",
              line: "Done · yesterday",
              mark: <StatusIcon group="completed" size="xs" label="" />,
              onSelect: () => {},
            },
            {
              id: "r2",
              title: "Sample order",
              line: "Waiting on the client",
              onSelect: () => {},
            },
          ],
          goodWork: { line: "Good work: closed 4 tasks this week", href: "#" },
        },
        {
          id: "arjun",
          person: <PersonName person={{ name: "Arjun Mehta", hue: "green" }} />,
          items: [
            {
              id: "r3",
              title: "Kapoor visit",
              line: "Moved to Friday",
              onSelect: () => {},
            },
          ],
        },
      ]}
    />
  );
}

function ForYou() {
  return (
    <ForYouTodayList>
      <ForYouTodayCard
        kind="win"
        title="Acme signed the Q4 order"
        source={{ label: "Acme order", href: "/orders/88" }}
        onLessLikeThis={() => {}}
      >
        Your quote went out in a day. They signed in three.
      </ForYouTodayCard>
      <ForYouTodayCard
        kind="tip"
        title="Speak your check-in"
        action={{ label: "Show me", href: "#" }}
        onLessLikeThis={() => {}}
      >
        Tap the mic on the Check-in card and talk. Your Assistant writes it up.
      </ForYouTodayCard>
      <Week />
      <ForYouTodayCard
        kind="whats_new"
        title="Side chat"
        action={{ label: "See it in a thread", href: "#" }}
        onLessLikeThis={() => {}}
      >
        Ask an agent a quick question while it works, without stopping it.
      </ForYouTodayCard>
      <Thought />
    </ForYouTodayList>
  );
}

function Week() {
  return (
    <YourWeekCard
      days={[
        { label: "Mon", closed: 3 },
        { label: "Tue", closed: 5 },
        { label: "Wed", closed: 4, today: true },
        { label: "Thu", closed: 0 },
        { label: "Fri", closed: 0 },
        { label: "Sat", closed: 0 },
        { label: "Sun", closed: 0 },
      ]}
      onLessLikeThis={() => {}}
    >
      12 closed this week, 3 more than last week.
    </YourWeekCard>
  );
}

function Thought() {
  return (
    <ThoughtCard
      topic="Design"
      quote="Good design is as little design as possible."
      author="Dieter Rams"
      work="Ten principles for good design"
      onLessLikeThis={() => {}}
      onChooseTopics={() => {}}
    />
  );
}

function Opening({ status }: { status?: ReactNode }) {
  return (
    <HomeOpening
      date="Wed 9 Dec 2026"
      status={status}
      by={
        <>
          <AgentFace name="Your Assistant" size={20} label="" />
          Your Assistant · 09:02
        </>
      }
    >
      Two quotes wait on you before the Mehta call at 11. Rao Lighting's site
      survey is in, and the Sharma install has slipped two days.
    </HomeOpening>
  );
}

function CheckIn() {
  return (
    <CheckInCard
      purpose="Tell me how today looks and what you need."
      streak="5 days"
      lastCheckIn="2 hours ago"
      onStart={() => {}}
    />
  );
}

/** The floating Ask capsule, as the app draws it (the composer is the app's). */
function AskCapsule() {
  return (
    <div className="flex h-13 items-center gap-2 rounded-capsule border border-input bg-popover ps-3.5 pe-2 shadow-sm">
      <AgentFace name="Your Assistant" size={20} label="" />
      <span className="min-w-0 flex-1 truncate text-muted-foreground">
        Ask your Assistant
      </span>
      <Button variant="ghost" size="icon-sm" aria-label="Speak">
        <Mic />
      </Button>
      <Button size="icon-sm" aria-label="Send" className="rounded-capsule">
        <ArrowUp />
      </Button>
    </div>
  );
}

/** The whole frame, at the width given. */
function Frame({ width }: { width: "wide" | "narrow" }) {
  const [open, setOpen] = useState<string | null>("work-decide");
  return (
    <div className="relative h-[40rem] w-full overflow-auto rounded-card border border-border bg-background">
      <div
        className={
          width === "wide"
            ? "p-4 sm:p-10"
            : "mx-auto w-full max-w-[24.375rem] p-4"
        }
      >
        <HomeFrame
          opening={<Opening />}
          composer={<AskCapsule />}
          forYouCount={<HomeForYouCount count={4} href="#" />}
          work={<Work more={3} open={open} onOpen={setOpen} />}
          checkIn={<CheckIn />}
          quickActions={
            <>
              <Button variant="outline" size="sm" className="bg-background">
                New task
              </Button>
              <Button variant="outline" size="sm" className="bg-background">
                Log a visit
              </Button>
              <Button variant="outline" size="sm" className="bg-background">
                Start recording
              </Button>
            </>
          }
          today={<Today onOpen={setOpen} />}
          reports={<Reports />}
          forYouToday={<ForYou />}
        />
      </div>
    </div>
  );
}

/** Home at the frame's width: two columns from 861px (open it full screen), one below. */
export function home(): ReactNode {
  return <Frame width="wide" />;
}

/** Home at 390: one column, the lists as one line each. */
export function homeNarrow(): ReactNode {
  return <Frame width="narrow" />;
}

/** The opening with its by-line, Offline, the plain greeting with AI off, and loading. */
export function homeOpening(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch justify-start gap-10">
      <Opening />
      <Opening status={<HomeStatusLine kind="offline" savedAt="11:42" />} />
      <HomeOpening
        date="Wed 9 Dec 2026"
        plain
        status={<HomeStatusLine kind="ai-off" />}
      >
        Good morning, Asha
      </HomeOpening>
      <HomeOpening date="Wed 9 Dec 2026" loading />
    </Wrapper>
  );
}

/** One card open, one closed with a line, one without; "3 more after these". */
export function homeWorkList(): ReactNode {
  return (
    <Wrapper className="block">
      <Work more={3} />
    </Wrapper>
  );
}

/** The three button forms: one answer, two side by side, three under Respond. */
export function homeWorkCardAnswers(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch gap-6">
      <Work cards={[CARDS[1]!]} initial="work-prep" />
      <Work cards={[CARDS[0]!]} initial="work-decide" />
      <Work cards={[CARDS[3]!]} initial="work-risk" />
    </Wrapper>
  );
}

/** Pending, failed, and loading. */
export function homeWorkCardStates(): ReactNode {
  const card = CARDS[0]!;
  return (
    <Wrapper className="flex-col items-stretch gap-6">
      <TimeZoneProvider timeZone={TIME_ZONE}>
        <WorkList>
          <WorkCard
            {...card}
            answers={TWO}
            open
            onOpenChange={() => {}}
            onAnswer={wait}
            onNotUseful={() => {}}
            pending
            error
          />
        </WorkList>
      </TimeZoneProvider>
      <WorkList>
        <WorkCardSkeleton />
        <WorkCardSkeleton />
      </WorkList>
      <Leaving />
    </Wrapper>
  );
}

/** A card leaving Your work (after Not useful, an answer or a snooze), and one leaving For you today. */
function Leaving() {
  const [gone, setGone] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        onClick={() => setGone((value) => !value)}
      >
        {gone ? "Bring them back" : "Make them leave"}
      </Button>
      <Work
        cards={[CARDS[4]!, CARDS[1]!]}
        initial={null}
        leaving={gone ? "work-waiting" : undefined}
      />
      <div className="flex max-w-76 flex-col gap-2.5">
        <ForYouTodayCard
          kind="goal"
          title="Close 5 quotes this week"
          leaving={gone}
        >
          3 of 5 so far.
        </ForYouTodayCard>
        <ForYouTodayCard kind="whats_new" title="Snooze from Home">
          Every card on Home now snoozes like the Inbox.
        </ForYouTodayCard>
      </div>
    </div>
  );
}

/** Nothing in Your work. */
export function homeWorkListEmpty(): ReactNode {
  return (
    <Wrapper className="block">
      <WorkList next="Mehta call at 11:00" />
    </Wrapper>
  );
}

/** The For you line, and while it loads. */
export function homeForYouCount(): ReactNode {
  return (
    <Wrapper>
      <HomeForYouCount count={4} href="#" />
      <HomeForYouCount count={0} href="#" />
      <HomeForYouCount count={null} href="#" />
    </Wrapper>
  );
}

/** The Check-in card: morning, evening, offline, loading. */
export function homeCheckIn(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
      <CheckIn />
      <CheckInCard
        purpose="Tell me how the day went and what moves to tomorrow."
        evening
        streak="5 days"
        lastCheckIn="5 hours ago"
        onStart={() => {}}
      />
      <CheckInCard
        purpose="Tell me how today looks and what you need."
        disabled
        onStart={() => {}}
      />
      <CheckInCard purpose="" loading onStart={() => {}} />
    </Wrapper>
  );
}

/** Today and My reports: rows, empty, stale, failed, loading. */
export function homeLists(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-1 items-start gap-8 sm:grid-cols-2">
      <Today />
      <Reports />
      <TodayList summary="Nothing today" items={[]} stale onRetry={() => {}} />
      <ReportsList note="" rows={[]} loading />
      <ReportsBlocks />
      <TodayList summary="" items={[]} failed onRetry={() => {}} />
      <TodayList summary="" items={[]} loading />
    </Wrapper>
  );
}

/** For you today: a win, a tip, your week, what's new, a thought; and loading. */
export function homeForYouToday(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-1 items-start gap-x-8 gap-y-2.5 sm:grid-cols-2">
      <div className="w-full max-w-76">
        <ForYou />
      </div>
      <div className="flex w-full max-w-76 flex-col gap-2.5">
        <ForYouTodayCard
          kind="goal"
          title="Close 5 quotes this week"
          action={{ label: "See the quotes", href: "#" }}
          onLessLikeThis={() => {}}
        >
          3 of 5 so far. Two wait on Priya.
        </ForYouTodayCard>
        <ForYouTodayCard
          kind="whats_new"
          title="Snooze from Home"
          onLessLikeThis={() => {}}
        >
          Every card on Home now snoozes like the Inbox.
        </ForYouTodayCard>
        <ForYouTodayCardSkeleton />
      </div>
    </Wrapper>
  );
}

const STARTERS = [
  {
    id: "week",
    title: "Plan my week",
    description: "From your calendar, tasks and open quotes",
    icon: <CalendarDays />,
    onSelect: () => {},
  },
  {
    id: "marina",
    title: "Catch me up on Marina Bay Tower",
    description: "What changed and what needs you",
    icon: <FolderOpen />,
    onSelect: () => {},
  },
  {
    id: "email",
    title: "Connect my email",
    description: "So I can draft replies and spot what's waiting",
    icon: <Mail />,
    href: "#",
  },
];

/** A new conversation: the date, the one serif line, the paragraph and three starters. */
export function conversationOpening(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch justify-start bg-background p-6 sm:p-10">
      <ConversationOpening
        className="mx-auto w-full max-w-2xl"
        date="Today at 9:41 AM"
        title="Hi Priya, let me show you around."
        starters={STARTERS}
      >
        This is your conversation with me. Ask anything here. When something
        takes longer, I start a thread for it, and you'll see it on the right
        while it works and here when it's done.
      </ConversationOpening>
    </Wrapper>
  );
}

/** The agent's first turn arriving in the typing slot, and the opening while it loads. */
export function conversationOpeningStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch justify-start bg-background gap-12 p-6 sm:p-10">
      <ConversationOpening
        data-demo="typing"
        className="mx-auto w-full max-w-2xl"
        date="Today at 9:41 AM"
        title="Scout is ready for the Marina Bay Tower project."
        starters={STARTERS.slice(0, 2)}
        typing={
          <AgentActivity
            state="thinking"
            label="Scout is writing"
            className="text-sm"
          />
        }
      >
        Scout reads this project's tasks, files and chat. Ask it to plan, chase
        or summarise anything here.
      </ConversationOpening>
      <ConversationOpening
        data-demo="loading"
        className="mx-auto w-full max-w-2xl"
        date="Today at 9:41 AM"
        title=""
        loading
      />
    </Wrapper>
  );
}
