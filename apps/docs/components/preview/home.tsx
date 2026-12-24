"use client";

import { useState, type ReactNode } from "react";
import {
  CalendarDays,
  CircleAlert,
  CircleCheck,
  FileText,
  FolderOpen,
  Lightbulb,
  Mail,
  MoreHorizontal,
  Zap,
} from "lucide-react";
import { AgentActivity } from "@/components/ui/agent-activity";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Logo } from "@/components/ui/logo";
import { StreakCount } from "@/components/ui/streak-count";
import { WorkflowIcon } from "@/components/ui/workflow-icon";
import { PersonName } from "@/components/ui/person-hover-card";
import type { RequestAnswer } from "@/components/ui/answer-menu";
import { TimeZoneProvider } from "@/components/ui/relative-time";
import { ThreadLine } from "@/components/ui/thread-block";
import type { SnoozeChoice } from "@/components/ui/snooze-menu";
import {
  CheckInCard,
  ConversationOpening,
  EndQuote,
  ForYouTodayCard,
  ForYouTodayCardSkeleton,
  ForYouTodayList,
  HomeForYouCount,
  HomeFrame,
  HomeOpening,
  ReportsList,
  TodayList,
  WorkCard,
  WorkCardSkeleton,
  WorkList,
  WorkRow,
  YourWeekCard,
  type WorkCardBaseProps,
  type WorkRowStatus,
} from "@/components/ui/home";
import { StatusGlyph } from "@/components/ui/status-glyph";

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
      { label: "Quote", value: "₹18,40,000" },
      { label: "Asked by", value: "Priya Nair" },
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
      { label: "Finished", value: "Site survey for Rao Lighting" },
      { label: "Finished", value: "Sample order sent" },
      { label: "Slipped", value: "Price list review" },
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
          onSelect: () => {},
        },
        {
          id: "t2",
          kind: "meeting",
          time: "11:00",
          title: "Mehta call",
          sub: "Dev, Arjun Mehta · in 1 hr 20 min",
          logo: (
            <Logo
              provider="google-calendar"
              name="Google Calendar"
              size={16}
              iconUrl={DOCS_ICON}
            />
          ),
          onSelect: jump("work-prep"),
        },
        {
          id: "t3",
          kind: "task",
          title: "Send the revised price list",
          sub: "Due today · Rao Lighting",
          onSelect: () => {},
        },
      ]}
    />
  );
}

function Reports() {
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
              mark: <WorkflowIcon group="completed" size="xs" label="" />,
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
      <ForYouTodayCard
        kind="thought"
        size="large"
        topic="Focus"
        quote="Well begun is half done."
        author="Aristotle"
        work="Politics"
        source={{ label: "Politics", href: "https://www.gutenberg.org" }}
        onLessLikeThis={() => {}}
      />
    </ForYouTodayList>
  );
}

function Opening() {
  return (
    <HomeOpening
      date="Saturday 12 December"
      by={
        <>
          <Zap className="size-4" aria-hidden /> Scout · written at 7:02
        </>
      }
    >
      Two quotes wait on you before the Mehta call at 11. Rao Lighting's site
      survey is in, and the Sharma install has slipped two days.
    </HomeOpening>
  );
}

function Greeting() {
  return (
    <HomeOpening
      date="Wednesday 9 December"
      greeting="Morning, Asha."
      by={
        <>
          <Zap className="size-4" aria-hidden /> Scout · written at 7:02
        </>
      }
    >
      Two quotes wait on you before the Mehta call at 11.
    </HomeOpening>
  );
}

function CheckIn() {
  return (
    <CheckInCard
      purpose="How does today look, with Kestrel at 11?"
      streak={<StreakCount count={12} />}
      lastCheckIn="yesterday at 18:10"
      onStart={() => {}}
    />
  );
}

/* The leading state marks: `StatusGlyph` draws them once DS-2.26 lands; lucide stands in here. */
const LEAD = {
  needs: <CircleAlert aria-hidden className="size-4.5 text-warning-text" />,
  working: <StatusGlyph state="working" size={18} label={null} />,
  done: <CircleCheck aria-hidden className="size-4.5 text-success-text" />,
  suggested: (
    <Lightbulb aria-hidden className="size-4.5 text-muted-foreground" />
  ),
};

type Row = {
  id: string;
  lead: keyof typeof LEAD;
  title: string;
  status: WorkRowStatus;
  trailing: string;
  body?: boolean;
};

const ROWS: Row[] = [
  {
    id: "w1",
    lead: "needs",
    title: "Approve 12% discount on the Halo quote",
    status: {
      state: "needs",
      word: "Needs you",
      reason: "Priya asks for it to close before the quarter ends",
    },
    trailing: "09:05",
    body: true,
  },
  {
    id: "w2",
    lead: "needs",
    title: "Collect signed NDA from Halo",
    status: {
      state: "needs",
      word: "Needs you",
      reason: "2 days overdue; Rohit Jain has it for signature",
    },
    trailing: "Mon",
  },
  {
    id: "w3",
    lead: "needs",
    title: "Halo weekly: 4 tasks to confirm",
    status: {
      state: "needs",
      word: "Needs you",
      reason: "Meeting notes found them in Tuesday's recording",
    },
    trailing: "Tue",
  },
  {
    id: "w4",
    lead: "working",
    title: "Revised quote for Halo",
    status: {
      state: "working",
      word: "Working",
      reason: "Sales agent is redrafting it on Price list v7",
    },
    trailing: "09:20",
  },
  {
    id: "w5",
    lead: "done",
    title: "While you were away",
    status: {
      state: "done",
      word: "3 finished",
      reason: "Lumen showroom won, and 2 tasks closed",
    },
    trailing: "Mon",
  },
];

/** An opened row's body: the facts, the answers and the source. */
function DecideBody() {
  return (
    <div className="flex flex-col gap-3">
      <dl className="grid grid-cols-[7rem_1fr] gap-x-3 gap-y-1.5 text-sm">
        <dt className="text-muted-foreground">After discount</dt>
        <dd>₹37,48,800 on ₹42,60,000 · margin 21%, floor 18%</dd>
        <dt className="text-muted-foreground">Recommended</dt>
        <dd>
          <b className="font-medium">Approve</b> · no difference from Price list
          v7
        </dd>
      </dl>
      <div className="flex items-center gap-1.5">
        <Button size="sm" shape="pill">
          Approve
        </Button>
        <Button size="sm" shape="pill" variant="outline">
          Decline
        </Button>
        <Button size="sm" shape="pill" variant="ghost">
          Snooze
        </Button>
      </div>
    </div>
  );
}

/** A row's ⋯: it takes the time's place on hover. */
function RowMenu({ title }: { title: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`More actions for ${title}`}
          >
            <MoreHorizontal />
          </Button>
        }
      />
      <DropdownMenuContent align="end">
        <DropdownMenuItem>Snooze</DropdownMenuItem>
        <DropdownMenuItem>Not useful</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Your work as plain rows: one open at a time. */
function Rows({ initial = "w1" }: { initial?: string | null }) {
  const [open, setOpen] = useState<string | null>(initial);
  return (
    <div className="-mx-3 grid gap-0.5">
      {ROWS.map((row) => (
        <WorkRow
          key={row.id}
          lead={LEAD[row.lead]}
          title={row.title}
          status={row.status}
          trailing={row.trailing}
          menu={<RowMenu title={row.title} />}
          open={open === row.id}
          onOpenChange={(next) => setOpen(next ? row.id : null)}
        >
          {row.body ? <DecideBody /> : null}
        </WorkRow>
      ))}
      <WorkRow
        lead={LEAD.suggested}
        title="Send Sara D'Souza the Orchid site walk notes"
        status={{ word: "Suggested", reason: "She asked for them on Monday" }}
        trailing={
          <Button size="xs" shape="pill" variant="outline">
            Start
          </Button>
        }
      />
    </div>
  );
}

const WEEK = [
  { label: "M", closed: 3 },
  { label: "T", closed: 5 },
  { label: "W", closed: 4, today: true },
  { label: "T", closed: 0 },
  { label: "F", closed: 0 },
  { label: "S", closed: 0 },
  { label: "S", closed: 0 },
];

function Week() {
  return (
    <YourWeekCard days={WEEK}>
      12 closed this week, 3 more than last week.
    </YourWeekCard>
  );
}

function Quote() {
  return (
    <EndQuote
      quote="Well done is better than well said."
      author="Benjamin Franklin · Poor Richard's Almanack"
      actions={
        <Button
          variant="ghost"
          size="icon-xs"
          aria-label="Thought for the day: Less like this, Choose topics"
        >
          <MoreHorizontal />
        </Button>
      }
    />
  );
}

/* The docs site has no favicon route of its own: its previews ask Google's public favicon service. */
const DOCS_ICON = (_site: string, page: string) =>
  `https://t1.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(page)}&size=64`;

/** Home as the phone app orders it: Your work first, Today after it, and Ask floating at the foot. */
export function homeWorkFirst(): ReactNode {
  return (
    <div className="relative h-[40rem] w-full overflow-auto rounded-card border border-border bg-background">
      <div className="mx-auto w-full max-w-[24.375rem] p-4">
        <HomeFrame
          narrowFirst="work"
          opening={<Greeting />}
          forYouCount={<HomeForYouCount count={13} href="#" />}
          work={<Rows initial={null} />}
          checkIn={<CheckIn />}
          today={<Today />}
          reports={<Reports />}
          endQuote={<Quote />}
          ask={
            <Button shape="pill" size="lg">
              Ask anything
            </Button>
          }
        />
      </div>
    </div>
  );
}

/** The whole frame, at the width given. */
function Frame({ width }: { width: "wide" | "narrow" }) {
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
          forYouCount={<HomeForYouCount count={13} href="#" />}
          work={<Rows />}
          checkIn={<CheckIn />}
          today={<Today />}
          reports={<Reports />}
          forYouToday={
            <div className="flex flex-col gap-9">
              <Week />
              <ForYou />
            </div>
          }
          endQuote={<Quote />}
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

/** The opening in the serif, the plain greeting, and loading. */
export function homeOpening(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch justify-start gap-10">
      <Greeting />
      <Opening />
      <HomeOpening date="Saturday 12 December" plain>
        Good morning, Asha
      </HomeOpening>
      <HomeOpening date="Saturday 12 December" loading />
    </Wrapper>
  );
}

/** One card open, one closed with a line, one without; "3 more waiting". */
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

/** A card whose Discuss started a thread: the thread's row under it, closed and open. */
export function homeWorkCardThread(): ReactNode {
  const card = CARDS[3]!;
  const working = (
    <ThreadLine
      title={card.title}
      time="now"
      state={{ kind: "working", words: "Reading the deal history" }}
      onStop={() => {}}
    />
  );
  const ready = (
    <ThreadLine
      title={CARDS[2]!.title}
      time="10:42"
      state={{ kind: "ready" }}
      summary="Rao Lighting confirmed the samples ship Friday; nothing for you to do."
    />
  );
  return (
    <Wrapper className="block">
      <TimeZoneProvider timeZone={TIME_ZONE}>
        <WorkList>
          <WorkCard
            {...card}
            answers={undefined}
            open={false}
            onOpenChange={() => {}}
            onDiscuss={() => {}}
            thread={working}
          />
          <WorkCard
            {...CARDS[2]!}
            answers={undefined}
            open
            onOpenChange={() => {}}
            onDiscuss={() => {}}
            thread={ready}
          />
        </WorkList>
      </TimeZoneProvider>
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

/** The Check-in card: the hero, before today's question, a moment, offline, loading, and the quiet tone. */
export function homeCheckIn(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
      <CheckIn />
      <CheckInCard
        purpose="Two minutes on your day."
        lastCheckIn="yesterday at 18:10"
        onStart={() => {}}
      />
      <CheckInCard
        purpose=""
        moment={{
          question: "How did it go with Mr Rao?",
          context: "Site visit, 3:00 · Rao Lighting",
          onDismiss: () => {},
        }}
        onStart={() => {}}
      />
      <CheckInCard
        purpose="The schedule's out. How did the rest of the day go?"
        evening
        disabled
        streak={<StreakCount count={12} />}
        lastCheckIn="this morning at 09:12"
        onStart={() => {}}
      />
      <CheckInCard
        purpose="What will you finish before the Kestrel call?"
        line="Two questions left."
        startLabel="Open thread"
        footer="Asked at 09:00"
        onStart={() => {}}
      />
      <CheckInCard purpose="" loading />
      <CheckInCard
        tone="default"
        purpose="How does today look, with Kestrel at 11?"
        lastCheckIn="yesterday at 18:10"
        onStart={() => {}}
      />
    </Wrapper>
  );
}

/** Your work as plain rows: the first open, the rest closed, a suggested thread with Start. */
export function homeWorkRow(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <div className="mx-auto w-full max-w-160">
        <Rows />
      </div>
    </Wrapper>
  );
}

/** Your work with every row closed: the title keeps its one style. */
export function homeWorkRowClosed(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <div className="mx-auto w-full max-w-160">
        <Rows initial={null} />
      </div>
    </Wrapper>
  );
}

/** Your week: today in the unread blue. */
export function homeYourWeek(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <div className="mx-auto w-full max-w-76">
        <Week />
      </div>
    </Wrapper>
  );
}

/** The thought for the day, ending the page: hover it for its ⋯. */
export function homeEndQuote(): ReactNode {
  return (
    <Wrapper>
      <Quote />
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
      <TodayList summary="" items={[]} failed onRetry={() => {}} />
      <TodayList
        summary=""
        items={[]}
        failed
        thing="your day"
        onRetry={() => {}}
      />
      <TodayList summary="" items={[]} loading />
    </Wrapper>
  );
}

/** For you today: a win, a tip, a thought; and loading. */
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

/** For you today as plain rows on the page. */
export function homeForYouTodayRows(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <div className="mx-auto flex w-full max-w-76 flex-col gap-1">
        <ForYouTodayCard
          variant="row"
          kind="win"
          title="Acme signed the Q4 order"
          source={{ label: "Acme order", href: "/orders/88" }}
          onLessLikeThis={() => {}}
        >
          Your quote went out in a day. They signed in three.
        </ForYouTodayCard>
        <ForYouTodayCard
          variant="row"
          kind="tip"
          title="Speak your check-in"
          action={{ label: "Show me", href: "#" }}
          onLessLikeThis={() => {}}
        >
          Tap the mic on the Check-in card and talk.
        </ForYouTodayCard>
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
