"use client";

import { useState, type ReactNode } from "react";
import {
  CalendarDays,
  CheckCheck,
  ChevronDown,
  FileText,
  MessageCircle,
  SquareCheck,
} from "lucide-react";
import {
  Inbox,
  InboxDetail,
  InboxDetailBanner,
  InboxDetailFacts,
  InboxDetailFine,
  InboxDetailFooter,
  InboxDetailHeader,
  InboxDetailHistory,
  InboxDetailPane,
  InboxDetailPreview,
  InboxDetailQuote,
  InboxDetailSources,
  InboxEmpty,
  InboxError,
  InboxFilters,
  InboxGroup,
  InboxHeaderAction,
  InboxList,
  InboxMenuAction,
  InboxRow,
  InboxMoveBack,
  InboxSkeleton,
  InboxSplit,
  InboxStepper,
  InboxUpdateGroup,
  InboxUpdateLine,
  type InboxLabel,
} from "@/components/ui/inbox";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { SnoozeChoice } from "@/components/ui/snooze-menu";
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
        <InboxEmpty
          mark="done"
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

/** A Snoozed row: "Returns {text}" ends the line; Unsnooze, and Change time ▾ with the Snooze menu. */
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
                changeTime: {
                  choices: SNOOZE_CHOICES,
                  maxUntil: at(TODAY + 30 * DAY),
                  onChange: () => {},
                },
              }}
              menu={calmMenu("answer")}
            />
          ) : (
            <InboxEmpty description="Nothing is snoozed." />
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

/** The list failed to load: `InboxError` — the Inbox's words on `ListError` — with Try again. */
export function inboxError(): ReactNode {
  const [retrying, setRetrying] = useState(false);
  return (
    <Frame>
      <Inbox
        filters={<InboxFilters value="for-you" onValueChange={() => {}} />}
      >
        <InboxError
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

/* ------------------------------------------------------------- split page */

const SNOOZE_CHOICES: SnoozeChoice[] = [
  { key: "1h", label: "In 1 hour", until: at(NOW + 60 * MIN) },
  {
    key: "next-day",
    label: "Next working day",
    timeLabel: "Tomorrow, 9:30",
    until: at(TODAY + DAY + 9.5 * 60 * MIN),
  },
];

const PRIYA = { name: "Priya Shah" };

const SPLIT_ROWS = [
  {
    value: "discount",
    label: "approve" as const,
    kindLine: "Approve · Priya",
    title: "Approve 12% discount for Halo Hotels",
    why: "Discounts above 10% need the Sales lead",
    dueAt: at(TODAY + 17 * 60 * MIN),
    unread: true,
    avatar: PRIYA,
  },
  {
    value: "freight",
    label: "answer" as const,
    kindLine: "Answer · Meera",
    title:
      "Can Coatwell's freight terms go into the purchase order as they are?",
    dueAt: at(TODAY + 18 * 60 * MIN),
    unread: false,
    avatar: { name: "Meera Iyer" },
    waitingFor: "Meera",
  },
  {
    value: "slack",
    label: "approve" as const,
    kindLine: "Allow · Quote check",
    title: "Post the price check in #sales",
    dueAt: at(TODAY + 2 * DAY + 17 * 60 * MIN),
    unread: true,
    agent: { name: "Quote check" },
    hint: "You’ve allowed this 3 times",
  },
];

function RespondMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button>
            Respond
            <ChevronDown aria-hidden data-icon="inline-end" />
          </Button>
        }
      />
      <DropdownMenuContent align="start">
        <DropdownMenuItem>Approve</DropdownMenuItem>
        <DropdownMenuItem>Request changes</DropdownMenuItem>
        <DropdownMenuItem>Decline</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SplitList({
  openId,
  onOpen,
}: {
  openId: string | null;
  onOpen: (value: string) => void;
}) {
  return (
    <Inbox
      filters={<InboxFilters value="for-you" onValueChange={() => {}} />}
      activeId={openId}
      onActiveChange={onOpen}
      onOpen={onOpen}
    >
      <InboxGroup label="Due today" count={2}>
        {SPLIT_ROWS.slice(0, 2).map((row) => (
          <InboxRow key={row.value} {...row} menu={calmMenu(row.label)} />
        ))}
      </InboxGroup>
      <InboxGroup label="Due this week" count={1}>
        {SPLIT_ROWS.slice(2).map((row) => (
          <InboxRow key={row.value} {...row} menu={calmMenu(row.label)} />
        ))}
      </InboxGroup>
    </Inbox>
  );
}

function SplitFrame({ children }: { children: ReactNode }) {
  return (
    <div className="not-prose h-[44rem] w-full overflow-hidden rounded-card border bg-background">
      {children}
    </div>
  );
}

/**
 * The Inbox as a page: the list on the left, the opened request on the right with the crumb, "1 of
 * 3", the requester's quote, the facts, the fine print, the answer row that stays in view, Sources
 * and History. J / K in the list and the stepper move the open item.
 */
export function inboxSplit(): ReactNode {
  const [openId, setOpenId] = useState<string | null>("discount");
  const ids = SPLIT_ROWS.map((row) => row.value);
  const index = openId ? ids.indexOf(openId) : -1;
  const item = SPLIT_ROWS[index];
  return (
    <SplitFrame>
      <InboxSplit list={<SplitList openId={openId} onOpen={setOpenId} />}>
        <InboxDetailPane
          crumb="For you"
          title={item?.title}
          stepper={
            <InboxStepper
              index={index}
              total={ids.length}
              onPrevious={() => setOpenId(ids[index - 1] ?? openId)}
              onNext={() => setOpenId(ids[index + 1] ?? openId)}
            />
          }
        >
          {item ? (
            <InboxDetail key={item.value}>
              <InboxDetailHeader
                kind={item.kindLine.split(" · ")[0]!}
                title={item.title}
                dueAt={item.dueAt}
                by={item.avatar}
                agent={item.agent}
                at={at(NOW - 2 * 60 * MIN)}
              />
              {item.waitingFor ? (
                <InboxDetailBanner icon={<MessageCircle />}>
                  You asked {item.waitingFor}: “Do the terms include insurance?”
                </InboxDetailBanner>
              ) : null}
              {item.avatar === PRIYA ? (
                <InboxDetailQuote person={PRIYA}>
                  Halo is comparing us with one other supplier. Their
                  procurement head said 12% closes it this week, and the order
                  repeats for two more properties next quarter.
                </InboxDetailQuote>
              ) : null}
              <InboxDetailFacts
                title="What is asked"
                rows={[
                  { label: "Quote", value: "Quote Q-2041, version 3" },
                  { label: "List value", value: "₹18,48,000" },
                  { label: "Discount", value: "12% · ₹2,21,760" },
                  {
                    label: "Margin after discount",
                    value: "21% · the floor for this range is 18%",
                  },
                  {
                    label: "Why it comes to you",
                    value: "Discounts above 10% need the Sales lead",
                  },
                ]}
              >
                {item.agent ? (
                  <InboxDetailPreview label="The message">
                    Price check for Halo Hotels: Q-2041 v3 matches Price list
                    v7.
                  </InboxDetailPreview>
                ) : null}
              </InboxDetailFacts>
              <InboxDetailFine>
                You are deciding on version 3 of the quote, as Priya sent it at
                09:05. If the quote changes, she asks again.
              </InboxDetailFine>
              <InboxDetailFooter
                respond={<RespondMenu />}
                hint={item.hint}
                onDiscuss={() => {}}
                snooze={{
                  choices: SNOOZE_CHOICES,
                  maxUntil: at(TODAY + 30 * DAY),
                  onSnooze: () => {},
                }}
              />
              <InboxDetailSources
                sources={[
                  { label: "Quote Q-2041 v3", icon: <FileText /> },
                  { label: "Price list v7", icon: <FileText /> },
                  { label: "Halo weekly, 2 Dec", icon: <CalendarDays /> },
                ]}
              />
              <InboxDetailHistory
                entries={[
                  {
                    at: "09:05",
                    person: PRIYA,
                    text: "Priya asked for your approval",
                  },
                  {
                    at: "09:03",
                    agent: { name: "Quote check" },
                    text: "Quote check compared the quote with Price list v7: no differences",
                  },
                  {
                    at: "Tue",
                    person: PRIYA,
                    text: "Priya updated the prices in the quote",
                  },
                ]}
              />
            </InboxDetail>
          ) : null}
        </InboxDetailPane>
      </InboxSplit>
    </SplitFrame>
  );
}

/** The page with nothing open: the detail pane says "No item open" and how to open one. */
export function inboxSplitEmpty(): ReactNode {
  const [openId, setOpenId] = useState<string | null>(null);
  return (
    <SplitFrame>
      <InboxSplit list={<SplitList openId={openId} onOpen={setOpenId} />}>
        <InboxDetailPane crumb="For you" />
      </InboxSplit>
    </SplitFrame>
  );
}

/** An opened Done item: how it was settled, and Move back to For you. */
export function inboxDetailDone(): ReactNode {
  return (
    <div className="not-prose h-[22rem] w-full max-w-2xl overflow-hidden rounded-card border bg-background">
      <InboxDetailPane crumb="Done" title="Approve the December dealer payout">
        <InboxDetail>
          <InboxDetailHeader
            kind="Approve"
            title="Approve the December dealer payout"
            by={PRIYA}
            at={at(NOW - 3 * DAY)}
          />
          <InboxDetailBanner>
            Approved by Priya. Priya was your Delegate from 3 to 8 Dec.
          </InboxDetailBanner>
          <InboxDetailFooter sticky={false} respond={<InboxMoveBack />} />
        </InboxDetail>
      </InboxDetailPane>
    </div>
  );
}
