"use client";

import { useState, type ReactNode } from "react";
import {
  CalendarDays,
  FileText,
  KeyRound,
  Package,
  SquareCheck,
  TriangleAlert,
  UserRoundCheck,
} from "lucide-react";
import {
  Inbox,
  InboxEmphasis,
  InboxEmpty,
  InboxFilters,
  InboxGroup,
  InboxItem,
  InboxMarkAllRead,
  InboxList,
  InboxMenuAction,
  InboxRow,
  InboxSkeleton,
  InboxUpdateGroup,
  InboxUpdateLine,
  type InboxItemAction,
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

const SANJAY = { name: "Sanjay Desai", hue: "blue" as const };
const ARJUN = { name: "Arjun Mehta", hue: "green" as const };
const ASHA = { name: "Asha Kumar", hue: "orange" as const };

/** The row ⋯ menu the host supplies. */
const rowMenu = (
  <>
    <DropdownMenuItem>Done</DropdownMenuItem>
    <DropdownMenuItem>Mark unread</DropdownMenuItem>
    <DropdownMenuItem>Unwatch</DropdownMenuItem>
    <DropdownMenuItem>Mute this type</DropdownMenuItem>
  </>
);

/**
 * The full panel: For you · Updates · Done, a record's updates grouped
 * into one row, a pending access request with Allow / Decline, an answered one, and J / K walking
 * the rows (the active row is the one a peek would show).
 */
export function inbox(): ReactNode {
  const [tab, setTab] = useState("for-you");
  const [read, setRead] = useState<Record<string, boolean>>({});
  const [active, setActive] = useState<string | null>("task-39");
  const [request, setRequest] = useState<"pending" | "answered">("pending");
  const [allow, setAllow] = useState<InboxItemAction["state"]>("idle");
  const unread = (id: string) => !read[id];
  const toggle = (id: string) => () => setRead((r) => ({ ...r, [id]: !r[id] }));
  const unreadCount = ["task-39", "access-qa", "notes"].filter(unread).length;
  return (
    <Frame>
      <Inbox
        onClose={() => {}}
        actions={
          <>
            <InboxMarkAllRead
              disabled={unreadCount === 0}
              onClick={() =>
                setRead({ "task-39": true, "access-qa": true, notes: true })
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
              { value: "for-you", label: "For you", count: 2 },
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
          <InboxItem
            value="task-39"
            unread={unread("task-39")}
            icon={<SquareCheck />}
            title={<InboxEmphasis>#39 Agent link RCA test</InboxEmphasis>}
            actors={[SANJAY, ARJUN]}
            count={9}
            events={[
              {
                id: "e3",
                actor: SANJAY,
                text: "commented: “Live comment 80821”",
                time: NOW - 5 * MIN,
              },
              {
                id: "e2",
                actor: ARJUN,
                text: "moved it to In review",
                time: NOW - 12 * MIN,
              },
              {
                id: "e1",
                actor: SANJAY,
                text: "renamed it",
                time: NOW - 20 * MIN,
              },
            ]}
            meta="Sanjay commented"
            time={NOW - 5 * MIN}
            href="#"
            onToggleRead={toggle("task-39")}
            menu={rowMenu}
          />
          <InboxItem
            value="access-qa"
            unread={unread("access-qa")}
            avatar={ARJUN}
            badge={<KeyRound />}
            title={
              <>
                <InboxEmphasis>Arjun</InboxEmphasis> wants access to{" "}
                <InboxEmphasis>QA plan</InboxEmphasis>
              </>
            }
            meta="Page · Can edit"
            time={NOW - 40 * MIN}
            status={request}
            answeredLabel="Granted by you · just now"
            actions={[
              {
                label: "Allow",
                variant: "primary",
                state: allow,
                onClick: () => {
                  setAllow("loading");
                  setTimeout(() => setRequest("answered"), 800);
                },
              },
              { label: "Decline", onClick: () => setRequest("answered") },
            ]}
            onToggleRead={toggle("access-qa")}
            menu={rowMenu}
          />
          <InboxItem
            value="notes"
            unread={unread("notes")}
            icon={<FileText />}
            title={
              <>
                Notes ready for{" "}
                <InboxEmphasis>Lumen Build kickoff</InboxEmphasis>
              </>
            }
            meta="Meeting · 4 action items"
            time={NOW - 60 * MIN}
            href="#"
            onToggleRead={toggle("notes")}
            menu={rowMenu}
          />
        </InboxGroup>
        <InboxGroup label="Earlier">
          <InboxItem
            value="access-sales"
            avatar={ASHA}
            badge={<KeyRound />}
            title={
              <>
                <InboxEmphasis>Asha</InboxEmphasis> wanted access to{" "}
                <InboxEmphasis>Sales pipeline</InboxEmphasis>
              </>
            }
            time={NOW - 5 * 24 * 60 * MIN}
            status="answered"
            answeredLabel="Granted by Sanjay · 5d"
            href="#"
            menu={rowMenu}
          />
          <InboxItem
            value="failed"
            icon={<TriangleAlert />}
            destructive
            title="Processing failed for Weekly sync"
            meta="Meeting · Try uploading the recording again"
            time={NOW - 30 * 60 * MIN}
            href="#"
            onToggleRead={() => {}}
          />
        </InboxGroup>
      </Inbox>
    </Frame>
  );
}

/** One action on several records (a batch): each expanded line links to its own record. */
export function inboxBatch(): ReactNode {
  return (
    <Frame>
      <Inbox>
        <InboxGroup label="Today">
          <InboxItem
            value="batch"
            unread
            avatar={{ name: "Neha Kapoor", hue: "pink" }}
            badge={<SquareCheck />}
            title={
              <>
                <InboxEmphasis>Neha Kapoor</InboxEmphasis> completed 3 tasks you
                follow
              </>
            }
            countLabel={(n) => `${n} tasks`}
            defaultExpanded
            events={[
              { id: "a", text: "Fix driver", href: "/tasks/140" },
              { id: "b", text: "Order samples", href: "/tasks/139" },
              { id: "c", text: "Send quote", href: "/tasks/138" },
            ]}
            time={NOW - 4 * MIN}
            menu={rowMenu}
          />
        </InboxGroup>
      </Inbox>
    </Frame>
  );
}

/** One record's updates grouped into one row: stacked actors, "9 updates" expanding to the list. */
export function inboxGrouped(): ReactNode {
  return (
    <Frame>
      <Inbox>
        <InboxGroup label="Today">
          <InboxItem
            value="task-39"
            unread
            icon={<SquareCheck />}
            title={<InboxEmphasis>#39 Agent link RCA test</InboxEmphasis>}
            actors={[SANJAY, ARJUN, ASHA, { name: "Kavya Nair" }]}
            events={[
              {
                actor: SANJAY,
                text: "commented: “Live comment 80821”",
                time: NOW - 5 * MIN,
              },
              {
                actor: ARJUN,
                text: "moved it to In review",
                time: NOW - 12 * MIN,
              },
              {
                actor: ASHA,
                text: "set the due date to Friday",
                time: NOW - 30 * MIN,
              },
              { actor: SANJAY, text: "renamed it", time: NOW - 45 * MIN },
            ]}
            meta="Sanjay commented"
            time={NOW - 5 * MIN}
            href="#"
            menu={rowMenu}
          />
          <InboxItem
            value="assigned"
            avatar={{ name: "Raj Patel", hue: "cyan" }}
            badge={<UserRoundCheck />}
            count={3}
            countLabel={(n) => `${n} tasks`}
            title={
              <>
                <InboxEmphasis>Raj</InboxEmphasis> assigned you tasks
              </>
            }
            meta="Harbor Coffee · Customer"
            time={NOW - 180 * MIN}
            href="#"
          />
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
          <InboxItem
            unread
            avatar={ASHA}
            title={
              <>
                <InboxEmphasis>Asha</InboxEmphasis> assigned you{" "}
                <InboxEmphasis>Send Skyline delivery schedule</InboxEmphasis>
              </>
            }
            meta="Skyline Tower B · Project"
            time={NOW - 2 * MIN}
            href="#"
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
          <InboxItem
            icon={<Package />}
            title="Price list export finished"
            meta="1,284 products"
            time={NOW - 26 * 60 * MIN}
            href="#"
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
        <InboxEmpty description="New assignments and meeting updates show up here." />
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
    why: "Above the 10% limit for this customer",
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
            why="The customer asked for it in their last email"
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
