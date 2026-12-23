"use client";

import { useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CalendarDays,
  Check,
  CheckCheck,
  Clock,
  Disc3,
  FileText,
  IdCard,
  ScanLine,
  SquareCheck,
} from "lucide-react";
import { AnswerBar } from "@/components/ui/answer-bar";
import { Button } from "@/components/ui/button";
import { FileTile } from "@/components/ui/file-tile";
import { IconTile } from "@/components/ui/icon-tile";
import { Logo } from "@/components/ui/logo";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { TimeZoneProvider } from "@/components/ui/relative-time";
import { ScanReview } from "@/components/ui/scan-review";
import { SnoozeMenu, type SnoozeChoice } from "@/components/ui/snooze-menu";
import { Empty } from "@/components/ui/empty";
import {
  Inbox,
  InboxDetailPane,
  InboxFilters,
  InboxGroup,
  InboxHeaderAction,
  InboxList,
  InboxMenuAction,
  InboxRow,
  InboxSkeleton,
  InboxSplit,
  InboxStepper,
  InboxUpdateGroup,
  InboxUpdateLine,
  type InboxLabel,
} from "@/components/ui/inbox";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { ListError } from "@/components/ui/list-error";
import { DEMO_ANCHOR } from "@/lib/demo-now";

// A fixed instant: a module-level `Date.now()` differs between the server and the browser, and
// every row's `<time dateTime>` failed to hydrate.
const NOW = DEMO_ANCHOR;
const MIN = 60_000;

function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="not-prose h-[32rem] w-full max-w-sm overflow-hidden rounded-card border bg-background">
      {children}
    </div>
  );
}

/**
 * The full panel: For you · Updates · Done, Mark all read and the ⋯ menu in the header, today's
 * rows, and J / K walking the rows (the active row is the one a peek would show).
 */
export function inbox(): ReactNode {
  const [tab, setTab] = useState("for-you");
  const [read, setRead] = useState<Record<string, boolean>>({});
  const [active, setActive] = useState<string | null>("answer");
  const rows = CALM_ROWS.slice(0, 4).map((row) => ({
    ...row,
    unread: row.unread && !read[row.value],
  }));
  const unreadCount = rows.filter((row) => row.unread).length;
  return (
    <Frame>
      <Inbox
        onClose={() => {}}
        actions={
          <>
            <InboxHeaderAction
              label="Mark all read"
              icon={<CheckCheck />}
              disabled={unreadCount === 0}
              onClick={() =>
                setRead(
                  Object.fromEntries(rows.map((row) => [row.value, true])),
                )
              }
            />
            <InboxMenuAction>
              <DropdownMenuItem>Notification settings</DropdownMenuItem>
            </InboxMenuAction>
          </>
        }
        filters={
          <InboxFilters
            value={tab}
            onValueChange={setTab}
            tabs={[
              { value: "for-you", label: "For you", count: unreadCount },
              { value: "updates", label: "Updates" },
              { value: "done", label: "Done" },
            ]}
          />
        }
        activeId={active}
        onActiveChange={setActive}
        onOpen={setActive}
        onLoadMore={() => {}}
        hasMore={false}
      >
        <InboxGroup label="Today">
          {rows.map((row) => (
            <InboxRow key={row.value} {...row} menu={calmMenu(row.label)} />
          ))}
        </InboxGroup>
      </Inbox>
    </Frame>
  );
}

/** The next page is loading: three skeleton rows under the list. */
export function inboxLoadingMore(): ReactNode {
  return (
    <Frame>
      <Inbox onLoadMore={() => {}} hasMore loadingMore>
        <InboxGroup label="Today">
          <InboxRow
            value="assigned"
            label="assigned"
            kindLine="Assigned · Asha"
            title="Send the Skyline delivery schedule"
            at={at(NOW - 2 * MIN)}
            unread
            avatar={{ name: "Asha Kumar" }}
          />
        </InboxGroup>
      </Inbox>
    </Frame>
  );
}

/** The next page failed: a ghost Try again. */
export function inboxLoadMoreError(): ReactNode {
  return (
    <Frame>
      <Inbox onLoadMore={() => {}} hasMore loadMoreError>
        <InboxGroup label="Yesterday">
          <InboxRow
            value="fyi"
            label="fyi"
            kindLine="FYI · Exports"
            title="Price list export finished"
            why="1,284 products"
            at={at(NOW - 26 * HOUR)}
            unread={false}
          />
        </InboxGroup>
      </Inbox>
    </Frame>
  );
}

/** Nothing to show. */
export function inboxEmpty(): ReactNode {
  return (
    <Frame>
      <Inbox
        filters={<InboxFilters value="for-you" onValueChange={() => {}} />}
      >
        <Empty
          tier="page"
          art="sketch-inbox"
          title="Nothing needs you right now."
          description="New assignments and meeting updates show up here."
        />
      </Inbox>
    </Frame>
  );
}

/** The first page is loading. */
export function inboxLoading(): ReactNode {
  return (
    <Frame>
      <Inbox
        filters={<InboxFilters value="for-you" onValueChange={() => {}} />}
      >
        <InboxSkeleton />
      </Inbox>
    </Frame>
  );
}

/** App-defined tabs with counts. */
export function inboxFilters(): ReactNode {
  const [tab, setTab] = useState("mentions");
  return (
    <div className="w-full max-w-sm">
      <InboxFilters
        value={tab}
        onValueChange={setTab}
        tabs={[
          { value: "for-you", label: "For you", count: 4 },
          { value: "mentions", label: "Mentions", count: 2 },
          { value: "updates", label: "Updates" },
        ]}
      />
    </div>
  );
}

/* -------------------------------------------------------------- InboxRow */

/**
 * Dates for the calm rows, anchored to the start of today so every visit reads the same: "Due
 * tomorrow", "Overdue 2d", "2h".
 */
const TODAY = (() => {
  const day = new Date(NOW);
  day.setHours(0, 0, 0, 0);
  return day.getTime();
})();
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;
const at = (ms: number) => new Date(ms).toISOString();

function TallFrame({ children }: { children: ReactNode }) {
  return (
    <div className="not-prose h-[44rem] w-full max-w-md overflow-hidden rounded-card border bg-background">
      {children}
    </div>
  );
}

/** The row menu the Inbox passes: Done for Assigned, Mention and FYI only, then Snooze. */
function calmMenu(label: InboxLabel) {
  const done = label === "assigned" || label === "mention" || label === "fyi";
  return (
    <>
      {done ? <DropdownMenuItem>Done</DropdownMenuItem> : null}
      <DropdownMenuItem>Snooze</DropdownMenuItem>
    </>
  );
}

const CALM_ROWS: {
  value: string;
  label: InboxLabel;
  kindLine: string;
  title: string;
  at?: string;
  why?: string;
  dueAt?: string;
  overdue?: boolean;
  unread: boolean;
  via?: string;
  agent?: { name: string };
  avatar?: { name: string };
}[] = [
  {
    value: "approve",
    label: "approve",
    kindLine: "Approve · Scout",
    title: "Discount of 14% for Northwind's spring order",
    why: "Above the 10% limit for this company",
    dueAt: at(TODAY + DAY + 17 * HOUR),
    unread: true,
    agent: { name: "Scout" },
  },
  {
    value: "answer",
    label: "answer",
    kindLine: "Answer · Ravi",
    title: "Which warehouse ships the Northwind order?",
    at: at(NOW - 10 * MIN),
    why: "Ravi needs it before he books the truck",
    unread: true,
    via: "slack",
  },
  {
    value: "confirm",
    label: "confirm",
    kindLine: "Confirm · Quote check, for Ravi",
    title: "Quote 2207 matches the price list",
    why: "Scout checked 42 lines; two prices changed this week",
    dueAt: at(TODAY - 2 * DAY + 17 * HOUR),
    overdue: true,
    unread: true,
  },
  {
    value: "reminder",
    label: "reminder",
    kindLine: "Reminder · You",
    title: "Send the delivery schedule to Northwind",
    dueAt: at(TODAY + 17 * HOUR),
    unread: false,
  },
  {
    value: "fix",
    label: "fix",
    kindLine: "Fix · Mail sync",
    title: "Reconnect the sales mailbox",
    why: "Mail stopped syncing yesterday at 18:40",
    unread: true,
  },
  {
    value: "assigned",
    label: "assigned",
    kindLine: "Assigned · Priya",
    title: "Prepare the samples for the showroom visit",
    why: "Priya assigned it to you",
    dueAt: at(TODAY + 3 * DAY + 12 * HOUR),
    unread: false,
    avatar: { name: "Priya Nair" },
  },
  {
    value: "mention",
    label: "mention",
    kindLine: "Mention · Ravi",
    title: "“Can you check the lead time with the factory?”",
    why: "In Northwind spring order",
    unread: false,
    via: "gmail",
  },
  {
    value: "fyi",
    label: "fyi",
    kindLine: "FYI · Scout",
    title:
      "The Northwind contract renews on 1 March and the price list attached to it is older than the one in use",
    why: "Scout found it while checking the quote",
    unread: false,
  },
];

/**
 * The calm row, once per label: the eight kinds' icons (or the agent's face, or the actor's
 * avatar), the served kind line with the due text, the app's logo and the unread dot, the title
 * and one why line. The active row is the selected one.
 */
export function inboxRows(): ReactNode {
  const [active, setActive] = useState<string | null>("confirm");
  return (
    <TallFrame>
      <Inbox
        filters={<InboxFilters value="for-you" onValueChange={() => {}} />}
        activeId={active}
        onActiveChange={setActive}
        onOpen={setActive}
      >
        <InboxList aria-label="For you">
          {CALM_ROWS.map((row) => (
            <InboxRow key={row.value} {...row} menu={calmMenu(row.label)} />
          ))}
        </InboxList>
      </Inbox>
    </TallFrame>
  );
}

/** The eight labels' icons, with no agent and no actor: the tile a row draws from its label. */
export function inboxRowLabels(): ReactNode {
  return (
    <TallFrame>
      <Inbox>
        <InboxList aria-label="Labels">
          {CALM_ROWS.map((row) => (
            <InboxRow
              key={row.value}
              {...row}
              agent={null}
              avatar={null}
              unread={false}
              why={null}
            />
          ))}
        </InboxList>
      </Inbox>
    </TallFrame>
  );
}

/** A Snoozed row: "Returns {text}" ends the line and Unsnooze is the one button. */
export function inboxRowSnoozed(): ReactNode {
  const [snoozed, setSnoozed] = useState(true);
  return (
    <Frame>
      <Inbox
        filters={<InboxFilters value="for-you" onValueChange={() => {}} />}
      >
        <InboxList aria-label="Snoozed">
          {snoozed ? (
            <InboxRow
              value="snoozed"
              label="answer"
              kindLine="Answer · Ravi"
              title="Which warehouse ships the Northwind order?"
              why="Ravi needs it before he books the truck"
              unread={false}
              returns={{
                text: "tomorrow, 9:30",
                onUnsnooze: () => setSnoozed(false),
              }}
              menu={calmMenu("answer")}
            />
          ) : (
            <Empty tier="page" art="sketch-inbox" title="Nothing is snoozed." />
          )}
        </InboxList>
      </Inbox>
    </Frame>
  );
}

/** Done rows: the result takes the why line's place, then who settled it; muted title, no dot. */
export function inboxRowDone(): ReactNode {
  return (
    <Frame>
      <Inbox filters={<InboxFilters value="done" onValueChange={() => {}} />}>
        <InboxList aria-label="Done">
          <InboxRow
            value="done-approve"
            label="approve"
            kindLine="Approve · Scout"
            title="Discount of 14% for Northwind's spring order"
            unread={false}
            agent={{ name: "Scout" }}
            result="Approved"
            settledBy="Priya"
          />
          <InboxRow
            value="done-fyi"
            label="fyi"
            kindLine="FYI · Scout"
            title="The Northwind contract renews on 1 March"
            unread={false}
            result="Marked done"
          />
        </InboxList>
      </Inbox>
    </Frame>
  );
}

/** The list failed to load: `ListError` with Retry in the rows' place. */
export function inboxError(): ReactNode {
  const [retrying, setRetrying] = useState(false);
  return (
    <Frame>
      <Inbox
        filters={<InboxFilters value="for-you" onValueChange={() => {}} />}
      >
        <ListError
          title="Couldn’t load the Inbox."
          retrying={retrying}
          onRetry={() => {
            setRetrying(true);
            setTimeout(() => setRetrying(false), 1500);
          }}
        />
      </Inbox>
    </Frame>
  );
}

/* ---------------------------------------------------------------- Updates */

/**
 * The Updates tab: one row per record with its newest line, "3 more" and Undo on a change that
 * can be undone. Undo is the undo: it spins while the change is undone, then the line goes.
 */
export function inboxUpdates(): ReactNode {
  const [active, setActive] = useState<string | null>(null);
  const [undoing, setUndoing] = useState(false);
  const [undone, setUndone] = useState(false);
  return (
    <Frame>
      <Inbox
        filters={<InboxFilters value="updates" onValueChange={() => {}} />}
        activeId={active}
        onActiveChange={setActive}
        onOpen={setActive}
      >
        <InboxList aria-label="Updates">
          <InboxUpdateGroup
            value="task:39"
            recordName="Northwind spring order"
            icon={<SquareCheck />}
            unread
            latest={{
              line: undone
                ? "Ravi moved it to In review"
                : "Scout set the due date to Fri 18 Dec",
              at: NOW - 12 * MIN,
              ...(undone
                ? {}
                : {
                    undoLabel: "Undo",
                    undoing,
                    onUndo: () => {
                      setUndoing(true);
                      setTimeout(() => {
                        setUndoing(false);
                        setUndone(true);
                      }, 1200);
                    },
                  }),
            }}
            more={undone ? 2 : 3}
          />
          <InboxUpdateGroup
            value="meeting:12"
            recordName="Weekly sales review"
            icon={<CalendarDays />}
            unread={false}
            latest={{
              line: "Priya added notes",
              at: NOW - 3 * HOUR,
            }}
            more={0}
          />
          <InboxUpdateGroup
            value="page:7"
            recordName="Showroom price list"
            icon={<FileText />}
            unread={false}
            latest={{
              line: "Ravi edited the price of the Linea pendant",
              at: NOW - 26 * HOUR,
            }}
            more={1}
          />
        </InboxList>
      </Inbox>
    </Frame>
  );
}

/** An opened group: the record's lines, Undo on the one an agent did that can be undone. */
export function inboxUpdateLines(): ReactNode {
  const [undoing, setUndoing] = useState(false);
  return (
    <Frame>
      <Inbox
        filters={<InboxFilters value="updates" onValueChange={() => {}} />}
      >
        <InboxList aria-label="Northwind spring order">
          <InboxUpdateLine
            line="Scout set the due date to Fri 18 Dec"
            why="The company asked for it in their last email"
            at={NOW - 12 * MIN}
            agent={{ name: "Scout" }}
            unread
            undoLabel="Undo"
            undoing={undoing}
            onUndo={() => {
              setUndoing(true);
              setTimeout(() => setUndoing(false), 1200);
            }}
          />
          <InboxUpdateLine
            line="Ravi moved it to In review"
            at={NOW - 40 * MIN}
            avatar={{ name: "Ravi Menon" }}
            unread
          />
          <InboxUpdateLine
            line="Priya added 3 products"
            at={NOW - 2 * HOUR}
            avatar={{ name: "Priya Nair" }}
          />
          <InboxUpdateLine
            line="Created from Ravi's email"
            at={NOW - 5 * HOUR}
          />
        </InboxList>
      </Inbox>
    </Frame>
  );
}

/* ---------------------------------------------------------------- the Inbox page */

const DESIGN_CHOICES: readonly SnoozeChoice[] = [
  {
    key: "today",
    label: "Later today",
    timeLabel: "18:00",
    until: new Date(NOW + 4 * 60 * MIN).toISOString(),
  },
  {
    key: "tomorrow",
    label: "Tomorrow",
    timeLabel: "Thu 9:30",
    until: new Date(NOW + 24 * 60 * MIN).toISOString(),
  },
  {
    key: "week",
    label: "Next week",
    timeLabel: "Mon 9:30",
    until: new Date(NOW + 5 * 24 * 60 * MIN).toISOString(),
  },
];
const DESIGN_MAX_UNTIL = new Date(NOW + 30 * 24 * 60 * MIN).toISOString();

const needs = (reason: string) => ({
  state: "needs" as const,
  word: "Needs you",
  reason,
});
const person = (name: string) => (
  <PersonAvatar person={{ name }} size="sm" aria-hidden />
);
const agentFace = (name: string) => (
  <PersonAvatar person={{ name, kind: "agent" }} size="sm" aria-hidden />
);
const company = (name: string) => <Logo name={name} size={28} aria-hidden />;
const pill = (words: ReactNode) => (
  <Button size="sm" shape="pill">
    {words}
  </Button>
);

/** One row of the page, as the server serves it (decision 51). */
interface PageRow {
  value: string;
  lead: ReactNode;
  title: string;
  status?: ReturnType<typeof needs>;
  why?: string;
  at: number;
  unread: boolean;
  actions?: ReactNode;
}

const PAGE_TODAY: PageRow[] = [
  {
    value: "draft",
    lead: agentFace("Quote check"),
    title: "Send the Q-212 reply to Rohit",
    status: needs("Draft ready · Q-212 attached"),
    at: NOW - 29 * MIN,
    unread: true,
  },
  {
    value: "q212",
    lead: agentFace("Quote check"),
    title: "Which price should line 2 use?",
    status: needs("Quote check, before Q-212 goes out"),
    at: NOW - 32 * MIN,
    unread: true,
    actions: pill("Answer"),
  },
  {
    value: "join",
    lead: person("Anika Shah"),
    title: "Anika Shah asks to join Halo Hotels",
    status: needs("Space access · can edit"),
    at: NOW - 36 * MIN,
    unread: true,
    actions: pill("Approve"),
  },
  {
    value: "deal",
    lead: company("Halo Hotels"),
    title: "Halo Pune: lobby and rooms",
    why: "Priya assigned you this deal",
    at: NOW - 45 * MIN,
    unread: true,
  },
  {
    value: "disc",
    lead: person("Priya Nair"),
    title: "Approve 12% discount on the Halo quote",
    status: needs(`Priya asks for it · #${158} due today`),
    at: NOW - 55 * MIN,
    unread: true,
    actions: pill("Approve"),
  },
  {
    value: "nda",
    lead: company("Halo Hotels"),
    title: "Collect signed NDA from Halo",
    status: needs("2 days overdue · Halo Hotels"),
    at: NOW - 60 * MIN,
    unread: true,
  },
  {
    value: "gmail",
    lead: <Logo provider="gmail" name="Gmail" size={28} aria-hidden />,
    title: "Gmail stops syncing on Sat 12 Dec",
    status: needs("Sign in again to keep mail flowing"),
    at: NOW - 58 * MIN,
    unread: false,
    actions: pill("Sign in again"),
  },
  {
    value: "mention",
    lead: person("Priya Nair"),
    title: "“Can you confirm 3000K for the lobby?”",
    why: "Priya mentioned you in Halo lobby lighting brief",
    at: NOW - 80 * MIN,
    unread: true,
  },
];

const PAGE_EARLIER: PageRow[] = [
  {
    value: "rec",
    lead: <IconTile icon={<Disc3 />} tone="pink" size={28} />,
    title: "Halo weekly: 4 tasks to confirm",
    status: needs("From Tuesday's recording"),
    at: NOW - 6 * 24 * 60 * MIN,
    unread: false,
    actions: pill("Confirm"),
  },
  {
    value: "cards",
    lead: <IconTile icon={<IdCard />} tone="orange" size={28} />,
    title: "2 cards to finish",
    status: needs("Not saved yet · Orchid site walk"),
    at: NOW - 7 * 24 * 60 * MIN,
    unread: true,
  },
  {
    value: "autofill",
    lead: <FileTile kind="table" size={28} aria-hidden />,
    title: "Autofill didn't finish on Price list v7",
    status: needs("42 of 310 rows left"),
    at: NOW - 7 * 24 * 60 * MIN,
    unread: false,
    actions: pill("Try again"),
  },
  {
    value: "samples",
    lead: person("Ravi Menon"),
    title: "Prepare samples for the Orchid showroom visit",
    why: "Assigned by Ravi · due Tue 15 Dec",
    at: NOW - 7 * 24 * 60 * MIN,
    unread: false,
    actions: pill("Done"),
  },
  {
    value: "won",
    lead: company("Lumen Interiors"),
    title: "Lumen Interiors signed: ₹9,20,000",
    why: "Priya won the Lumen showroom deal",
    at: NOW - 13 * 24 * 60 * MIN,
    unread: false,
    actions: pill(
      <>
        <Check />
        Seen
      </>,
    ),
  },
];
const PAGE_ORDER = [...PAGE_TODAY, ...PAGE_EARLIER].map((row) => row.value);

function pageRow(row: PageRow): ReactNode {
  return (
    <InboxRow
      key={row.value}
      value={row.value}
      lead={row.lead}
      title={row.title}
      status={row.status}
      why={row.why}
      at={row.at}
      unread={row.unread}
      actions={row.actions}
      menu={
        <>
          <DropdownMenuItem>
            <Check />
            Done
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Clock />
            Snooze
          </DropdownMenuItem>
        </>
      }
    />
  );
}

/** The page's list pane: For you · Updates, the list's ⋯, and the rows grouped Today and Earlier. */
function PageList({
  active,
  onActive,
}: {
  active: string | null;
  onActive: (value: string) => void;
}) {
  return (
    <Inbox
      layout="split"
      filters={
        <InboxFilters
          value="for-you"
          onValueChange={() => {}}
          tabs={[
            { value: "for-you", label: "For you", count: 13 },
            { value: "updates", label: "Updates", count: 7 },
          ]}
        />
      }
      actions={
        <InboxMenuAction label="Inbox options">
          <DropdownMenuItem>
            <CheckCheck />
            Mark all seen
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Check />
            Show done
          </DropdownMenuItem>
          <DropdownMenuItem>
            <Clock />
            Snoozed
          </DropdownMenuItem>
        </InboxMenuAction>
      }
      activeId={active}
      onActiveChange={onActive}
      onOpen={onActive}
    >
      <InboxGroup label="Today" count={PAGE_TODAY.length}>
        {PAGE_TODAY.map(pageRow)}
      </InboxGroup>
      <InboxGroup label="Earlier" count={PAGE_EARLIER.length}>
        {PAGE_EARLIER.map(pageRow)}
      </InboxGroup>
    </Inbox>
  );
}

function PageFrame({ children }: { children: ReactNode }) {
  return (
    <div className="not-prose h-[44rem] w-full overflow-hidden rounded-card border bg-background">
      <TimeZoneProvider
        timeZone="Asia/Kolkata"
        dateFormat={{ dateStyle: "dmy", hourCycle: "h23" }}
      >
        {children}
      </TimeZoneProvider>
    </div>
  );
}

/** The pane's header: Snooze, then the stepper, then Open full page. */
function paneHeader({
  index,
  onStep,
  snoozeOpen = false,
}: {
  index: number;
  onStep: (index: number) => void;
  snoozeOpen?: boolean;
}) {
  return {
    actions: (
      <SnoozeMenu
        choices={DESIGN_CHOICES}
        maxUntil={DESIGN_MAX_UNTIL}
        onSnooze={() => {}}
        defaultOpen={snoozeOpen}
      >
        <Button variant="ghost" size="sm">
          <Clock />
          Snooze
        </Button>
      </SnoozeMenu>
    ),
    stepper: (
      <InboxStepper
        index={index}
        total={PAGE_ORDER.length}
        onPrev={() => onStep(index - 1)}
        onNext={() => onStep(index + 1)}
      />
    ),
    trailing: (
      <InboxHeaderAction label="Open full page" icon={<ArrowUpRight />} />
    ),
  };
}

/** A task record's stand-in: the app's own record body renders here (RecordPage, not DS). */
function TaskBody() {
  return (
    <div className="flex flex-col gap-5">
      <AnswerBar
        status={needs("Was due Mon 7 Dec. How is it going?")}
        answers={[
          { id: "done", label: "Done" },
          { id: "still", label: "Still on it" },
          { id: "date", label: "New date" },
          { id: "hand", label: "Hand over" },
          { id: "blocked", label: "Blocked" },
        ]}
        onAnswer={() => {}}
      />
      <h2 className="text-2xl font-semibold">Collect signed NDA from Halo</h2>
      <dl className="grid gap-y-2 text-sm">
        {[
          ["Status", "In progress"],
          ["Due", "Mon 7 Dec · 2 days overdue"],
          ["Assignee", "Manoj Kumar"],
          ["Project", "Halo Hotels"],
        ].map(([k, v]) => (
          <div key={k} className="grid grid-cols-[8.25rem_1fr]">
            <dt className="text-muted-foreground">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/**
 * The Inbox page (decision 35): the list on the left, the opened record on the right with its
 * answers on top, Snooze and "6 of 13" in the pane's header. J / K walk the list; the stepper's
 * arrows (and J / K from the pane) move the open item.
 */
export function inboxPage(): ReactNode {
  const [active, setActive] = useState<string | null>("nda");
  const index = active ? PAGE_ORDER.indexOf(active) : -1;
  const header = paneHeader({
    index,
    onStep: (next) => setActive(PAGE_ORDER[next] ?? active),
  });
  return (
    <PageFrame>
      <InboxSplit
        list={<PageList active={active} onActive={setActive} />}
        detail={
          <InboxDetailPane
            crumb={[
              <>
                <Building2 />
                Halo Hotels
              </>,
              "Tasks",
              <span key="n" className="tabular-nums">
                {`#${139}`}
              </span>,
            ]}
            {...header}
          >
            {active ? <TaskBody /> : null}
          </InboxDetailPane>
        }
      />
    </PageFrame>
  );
}

/** Where one pane fits: the open item covers the list, under the page's own bar with the way back. */
export function inboxPageCovered(): ReactNode {
  const [active, setActive] = useState<string | null>("nda");
  return (
    <div className="not-prose mx-auto flex h-[34rem] w-full max-w-sm flex-col overflow-hidden rounded-card border bg-background">
      <TimeZoneProvider
        timeZone="Asia/Kolkata"
        dateFormat={{ dateStyle: "dmy", hourCycle: "h23" }}
      >
        <div className="flex h-12 shrink-0 items-center gap-1 px-2">
          {active ? (
            <>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Back to Inbox"
                onClick={() => setActive(null)}
              >
                <ArrowLeft />
              </Button>
              <span className="text-sm font-medium">Halo Hotels</span>
            </>
          ) : (
            <span className="px-2 text-sm font-medium">Inbox</span>
          )}
        </div>
        <InboxSplit
          className="flex-1"
          open={active !== null}
          list={<PageList active={active} onActive={setActive} />}
          detail={
            <InboxDetailPane header="beside" crumb={["Halo Hotels", "Tasks"]}>
              {active ? <TaskBody /> : null}
            </InboxDetailPane>
          }
        />
      </TimeZoneProvider>
    </div>
  );
}

/**
 * Hovering a row, or the open row: the time and dot give way to the inline answer and the ⋯ in
 * the same box (`ItemTrailing swap`); the meta line keeps its reason whole and the row its height.
 */
export function inboxPageRowSwap(): ReactNode {
  const [active, setActive] = useState<string | null>("join");
  return (
    <div className="not-prose h-[24rem] w-96 overflow-hidden rounded-card border bg-background">
      <TimeZoneProvider
        timeZone="Asia/Kolkata"
        dateFormat={{ dateStyle: "dmy", hourCycle: "h23" }}
      >
        <PageList active={active} onActive={setActive} />
      </TimeZoneProvider>
    </div>
  );
}

/** The pane with nothing open: "No item open". */
export function inboxPageNothingOpen(): ReactNode {
  return (
    <PageFrame>
      <InboxSplit
        list={<PageList active={null} onActive={() => {}} />}
        detail={<InboxDetailPane />}
      />
    </PageFrame>
  );
}

const SCAN_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="520" height="300" viewBox="0 0 520 300"><rect width="520" height="300" rx="16" fill="rgb(251 250 247)"/><text x="36" y="58" font-family="sans-serif" font-size="20" font-weight="700" fill="rgb(107 33 168)">ORCHID RESORTS</text><text x="36" y="200" font-family="serif" font-size="30" fill="rgb(31 41 55)">Sara D'Souza</text><text x="36" y="226" font-family="sans-serif" font-size="16" fill="rgb(107 114 128)">Procurement · Goa</text><text x="36" y="262" font-family="monospace" font-size="15" fill="rgb(55 65 81)">sara.dsouza@orchidresorts.com · +91 98220 41617</text></svg>`,
  );

/** "2 cards to finish", opened: each scan's review in place (decision 47). */
export function inboxPageCards({
  match = true,
}: { match?: boolean } = {}): ReactNode {
  const [fields, setFields] = useState(() =>
    match
      ? [
          { key: "name", label: "Name", value: "Sara D'Souza" },
          { key: "title", label: "Title", value: "Procurement" },
          { key: "company", label: "Company", value: "Orchid Resorts" },
          {
            key: "email",
            label: "Email",
            value: "sara.dsouza@orchidresorts.com",
          },
          {
            key: "phone",
            label: "Phone",
            value: "+91 98220 41617",
            uncertain: true,
          },
        ]
      : [
          { key: "name", label: "Name", value: "Vikram Desai" },
          {
            key: "title",
            label: "Title",
            value: "Facilities Manager",
            uncertain: true,
          },
          { key: "company", label: "Company", value: "Coral Bay" },
          { key: "email", label: "Email", value: "vikram.d@coralbay.in" },
          { key: "phone", label: "Phone", value: "+91 98470 22310" },
        ],
  );
  const [resolution, setResolution] = useState<"update" | "new">("update");
  const header = paneHeader({ index: 9, onStep: () => {} });
  return (
    <PageFrame>
      <InboxSplit
        list={<PageList active="cards" onActive={() => {}} />}
        detail={
          <InboxDetailPane
            crumb={[
              <>
                <ScanLine />
                Sales
              </>,
              "Cards to finish",
            ]}
            {...header}
          >
            <div className="flex flex-col gap-5">
              <div>
                <p className="flex items-center gap-1.5 text-small text-muted-foreground">
                  <ScanLine className="size-3.5" />
                  Card {match ? 1 : 2} of 2 · Scanned Mon 7 Dec at the Orchid
                  site walk
                </p>
                <h2 className="mt-1.5 text-2xl font-semibold">
                  {fields[0]!.value}
                </h2>
              </div>
              <ScanReview
                image={SCAN_IMAGE}
                fields={fields}
                onFieldChange={(key, value) =>
                  setFields((all) =>
                    all.map((f) => (f.key === key ? { ...f, value } : f)),
                  )
                }
                duplicate={
                  match
                    ? {
                        name: "Sara D'Souza",
                        company: "Orchid Resorts",
                        changes: [{ label: "Phone", after: "+91 98220 41617" }],
                      }
                    : null
                }
                note={
                  match
                    ? undefined
                    : "New contact at Coral Bay. Check the title first."
                }
                resolution={resolution}
                onResolutionChange={setResolution}
                onSave={() => {}}
                onDiscard={() => {}}
                onRetry={() => {}}
                onEnterDetails={() => {}}
                progress={
                  match ? (
                    <>
                      Next:{" "}
                      <span className="text-foreground">
                        Vikram Desai, Coral Bay
                      </span>
                    </>
                  ) : (
                    "Last card. Saving it clears this item."
                  )
                }
              />
            </div>
          </InboxDetailPane>
        }
      />
    </PageFrame>
  );
}

/** The second card: a new person, Save contact, "Check this" on the title. */
export function inboxPageCardsNew(): ReactNode {
  return inboxPageCards({ match: false });
}

/** The pane's Snooze, open: the server's choices with their times, then Pick a date and time. */
export function inboxPageSnooze(): ReactNode {
  const header = paneHeader({ index: 5, onStep: () => {}, snoozeOpen: true });
  return (
    <PageFrame>
      <InboxSplit
        list={<PageList active="nda" onActive={() => {}} />}
        detail={
          <InboxDetailPane
            crumb={[
              <>
                <Building2 />
                Halo Hotels
              </>,
              "Tasks",
              `#${139}`,
            ]}
            {...header}
          >
            <TaskBody />
          </InboxDetailPane>
        }
      />
    </PageFrame>
  );
}
