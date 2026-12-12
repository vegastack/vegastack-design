import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { expectNoA11yViolations } from "../../test/a11y";
import {
  ActivityEvent,
  ActivityEventGroup,
  ActivityFeed,
  ActivityFeedItem,
  ActivityFeedList,
  ActivityFeedSkeleton,
  ActivityJumpToLatest,
  ActivityKindIcon,
  ActivityUnreadDivider,
  ActivityValue,
  groupActivityRuns,
  useActivityFeedKeyboard,
} from "./activity-feed";
import { CommentThread } from "./comments";
import "../../test/geometry.css";

const NOW = Date.parse("2026-10-04T12:00:00Z");
const HOUR = 3_600_000;
const priya = {
  name: "Priya Shah",
  email: "priya@acme.com",
  hue: "blue" as const,
};

/** A scroll the reader made: the floating jump control only shows while they scroll. */
const readerScrolls = () => document.dispatchEvent(new Event("scroll"));

test("the header shows the count, the filter and the order toggle, and reports changes", async () => {
  const onFilterChange = vi.fn();
  const onOrderChange = vi.fn();
  const screen = await render(
    <ActivityFeed
      count={3}
      filter="all"
      onFilterChange={onFilterChange}
      order="oldest"
      onOrderChange={onOrderChange}
    >
      <ActivityFeedList />
    </ActivityFeed>,
  );
  await expect
    .element(screen.getByRole("heading", { name: /^Activity\s*3 comments$/ }))
    .toBeVisible();
  await screen.getByRole("button", { name: "Oldest first" }).click();
  expect(onOrderChange).toHaveBeenCalledWith("newest");
  await screen.getByRole("combobox", { name: "Show" }).click();
  await screen.getByRole("option", { name: "Comments" }).click();
  expect(onFilterChange).toHaveBeenCalledWith("comments");
});

test("actions sit in the header before the filter menu", async () => {
  const screen = await render(
    <ActivityFeed
      filter="all"
      onFilterChange={() => {}}
      actions={<button type="button">Summarize</button>}
    >
      <ActivityFeedList />
    </ActivityFeed>,
  );
  const action = screen.getByRole("button", { name: "Summarize" }).element();
  const filter = screen.container.querySelector(
    "[data-slot=activity-feed-filter]",
  )!;
  expect(action.parentElement).toBe(filter.parentElement);
  expect(
    action.compareDocumentPosition(filter) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
});

test("an event shows its actor, value and time; icon='avatar' draws the actor", async () => {
  const screen = await render(
    <>
      <ActivityEvent
        actor={priya}
        icon={<ActivityKindIcon kind="status" />}
        date={NOW - 2 * HOUR}
        now={NOW}
      >
        changed status to <ActivityValue>Done</ActivityValue>
      </ActivityEvent>
      <ActivityEvent actor={priya} icon="avatar" date={NOW} now={NOW}>
        assigned <ActivityValue>Kavya Nair</ActivityValue>
      </ActivityEvent>
      <ActivityEvent actor={null} date={NOW} now={NOW}>
        archived the task
      </ActivityEvent>
    </>,
  );
  const [first, second, third] = Array.from(
    screen.container.querySelectorAll<HTMLElement>(
      "[data-slot=activity-event]",
    ),
  );
  expect(first!.textContent).toContain("Priya Shah");
  expect(first!.textContent).toContain("Done");
  expect(first!.querySelector("time")).not.toBeNull();
  expect(first!.querySelector("[data-slot=activity-kind-icon]")).not.toBeNull();
  expect(
    second!.querySelector("[data-slot=activity-event-icon] [data-slot=avatar]"),
  ).not.toBeNull();
  expect(third!.textContent).toContain("System");
  expect(
    first!.querySelector("[data-slot=name-card-trigger]")?.textContent,
  ).toBe("Priya Shah");
});

test("an actor's badge follows their name inside the sentence", async () => {
  const screen = await render(
    <ActivityEvent
      actor={{ ...priya, badge: "Inactive" }}
      date={NOW - 2 * HOUR}
      now={NOW}
    >
      changed status to <ActivityValue>Done</ActivityValue>
    </ActivityEvent>,
  );
  const event = screen.container.querySelector<HTMLElement>(
    "[data-slot=activity-event]",
  )!;
  const badge = event.querySelector("[data-slot=person-badge]");
  expect(badge?.textContent).toBe("Inactive");
  expect(event.textContent).toMatch(
    /^Priya Shah Inactive changed status to Done/,
  );
  await expectNoA11yViolations(screen.container);
});

test("a group folds to one event with 'N more changes' and unfolds to 'Show less'", async () => {
  const screen = await render(
    <ActivityEventGroup>
      {["one", "two", "three"].map((w) => (
        <ActivityEvent key={w} actor={priya} date={NOW} now={NOW}>
          edit {w}
        </ActivityEvent>
      ))}
    </ActivityEventGroup>,
  );
  const events = () =>
    screen.container.querySelectorAll("[data-slot=activity-event]").length;
  expect(events()).toBe(1);
  const toggle = screen.getByRole("button", { name: "2 more changes" });
  await expect.element(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  expect(events()).toBe(3);
  await screen.getByRole("button", { name: "Show less" }).click();
  expect(events()).toBe(1);
});

test("combined changes stay visible with one actor and latest time, aligned when wrapping", async () => {
  const screen = await render(
    <div style={{ width: 320 }}>
      <ActivityEventGroup
        events={[
          {
            actor: priya,
            date: NOW - HOUR,
            now: NOW,
            children: (
              <>
                set priority to <ActivityValue>High</ActivityValue>
              </>
            ),
          },
          {
            actor: priya,
            date: NOW,
            now: NOW,
            children: (
              <>
                changed status from <ActivityValue>Open</ActivityValue> to{" "}
                <ActivityValue>Done</ActivityValue>
              </>
            ),
          },
        ]}
      />
    </div>,
  );
  await expect.element(screen.getByText("Done", { exact: true })).toBeVisible();
  const event = screen.container.querySelector('[data-slot="activity-event"]')!;
  expect(event.textContent).toContain("High; changed status");
  expect(
    event.querySelectorAll('[data-slot="name-card-trigger"]'),
  ).toHaveLength(1);
  expect(event.querySelectorAll("time")).toHaveLength(1);
  expect(event.querySelector("time")?.getAttribute("datetime")).toBe(
    new Date(NOW).toISOString(),
  );
  expect(
    screen.container.querySelector('[data-slot="activity-event-group-toggle"]'),
  ).toBeNull();
  const actor = event
    .querySelector('[data-slot="name-card-trigger"]')!
    .getBoundingClientRect();
  const icon = event
    .querySelector('[data-slot="activity-event-icon"] svg')!
    .getBoundingClientRect();
  expect(
    Math.abs(icon.y + icon.height / 2 - actor.y - actor.height / 2),
  ).toBeLessThan(1);
  expect(event.scrollWidth).toBeLessThanOrEqual(event.clientWidth);
  await expectNoA11yViolations(screen.container);
});

test("countLabel names what the heading's count counts", async () => {
  const screen = await render(
    <>
      <ActivityFeed count={1}>
        <ActivityFeedList />
      </ActivityFeed>
      <ActivityFeed
        title="History"
        count={5}
        countLabel={(n) => `${n} entries`}
      >
        <ActivityFeedList />
      </ActivityFeed>
    </>,
  );
  await expect
    .element(screen.getByRole("heading", { name: "Activity 1 comment" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("heading", { name: "History 5 entries" }))
    .toBeInTheDocument();
});

const statusChange = (
  id: string,
  from: string,
  to: string,
  minutes: number,
) => ({
  id,
  actor: priya,
  date: NOW + minutes * 60_000,
  now: NOW + 10 * 60_000,
  change: { field: "status", verb: "moved it", from, to },
  children: (
    <>
      changed status from <ActivityValue>{from}</ActivityValue> to{" "}
      <ActivityValue>{to}</ActivityValue>
    </>
  ),
});

test("a run of one field's changes reads as one chain", async () => {
  const screen = await render(
    <ActivityEventGroup
      events={[
        statusChange("1", "Todo", "In progress", 0),
        statusChange("2", "In progress", "In review", 2),
      ]}
    />,
  );
  const group = screen.container.querySelector(
    '[data-slot="activity-event-group"]',
  )!;
  expect(group).toHaveAttribute("data-layout", "chain");
  expect(
    group.querySelector('[data-slot="activity-run-chain"]')?.textContent,
  ).toBe("moved it Todo →to In progress →to In review");
  expect(group.querySelectorAll("time")).toHaveLength(1);
  expect(group.querySelector("time")?.getAttribute("datetime")).toBe(
    new Date(NOW + 2 * 60_000).toISOString(),
  );
  // The chain stands for every event in it, so pagination can re-find it by any of them.
  expect(
    group
      .querySelector('[data-slot="activity-change"]')
      ?.getAttribute("data-activity-ids"),
  ).toBe('["1","2"]');
  await expectNoA11yViolations(screen.container);
});

test("summarizeAt folds a run of different changes into an expandable line", async () => {
  const changes = ["renamed it", "set the due date", "added a label"].map(
    (text, i) => ({
      id: `c${i}`,
      actor: priya,
      date: NOW + i * 60_000,
      now: NOW,
      children: text,
    }),
  );
  const screen = await render(
    <>
      <ActivityEventGroup events={changes} summarizeAt={3} />
      <ActivityEventGroup
        events={changes}
        summarizeAt={3}
        summarizeRun={() => "tidied the task"}
      />
      <ActivityEventGroup events={changes} />
    </>,
  );
  const [folded, custom, listed] = Array.from(
    screen.container.querySelectorAll('[data-slot="activity-event-group"]'),
  ) as HTMLElement[];
  expect(folded).toHaveAttribute("data-layout", "run");
  const toggle = screen.getByRole("button", { name: "made 3 changes" });
  await expect.element(toggle).toHaveAttribute("aria-expanded", "false");
  const list = folded!.querySelector<HTMLElement>(
    '[data-slot="activity-run-changes"]',
  )!;
  expect(toggle.element().getAttribute("aria-controls")).toBe(list.id);
  expect(list.hidden).toBe(true);
  expect(list.querySelector("[data-activity-id]")).toBeNull();
  await expectNoA11yViolations(screen.container);
  await toggle.click();
  expect(list.hidden).toBe(false);
  expect(
    Array.from(list.querySelectorAll("li"), (li) => li.textContent),
  ).toEqual(["renamed it", "set the due date", "added a label"]);
  expect(list.querySelectorAll("[data-activity-id]")).toHaveLength(3);
  await expectNoA11yViolations(screen.container);
  await expect
    .element(screen.getByRole("button", { name: "tidied the task" }))
    .toBeInTheDocument();
  expect(custom).toHaveAttribute("data-layout", "run");
  expect(listed).toHaveAttribute("data-layout", "combined");
  expect(listed!.textContent).toContain(
    "renamed it; set the due date; added a label",
  );
});

test("groupActivityRuns: one actor within the window, broken by comments and host boundaries", () => {
  type Item = { id: string; who: string | null; at: number; comment?: boolean };
  const min = 60_000;
  const items: Item[] = [
    { id: "a", who: "priya", at: 0 },
    { id: "b", who: "priya", at: 3 * min },
    { id: "c", who: "priya", at: 9 * min },
    { id: "d", who: "priya", at: 11 * min }, // past 10 minutes from "a"
    { id: "e", who: "raj", at: 12 * min },
    { id: "f", who: "raj", at: 13 * min, comment: true },
    { id: "g", who: "raj", at: 14 * min },
    { id: "h", who: null, at: 15 * min },
    { id: "i", who: null, at: 16 * min },
    { id: "j", who: null, at: 17 * min },
  ];
  const runs = groupActivityRuns(items, {
    actorKey: (item) => item.who,
    date: (item) => item.at,
    isBreak: (item) => !!item.comment,
    breakBefore: (item) => item.id === "j",
  });
  expect(runs.map((run) => run.map((item) => item.id).join(""))).toEqual([
    "abc",
    "d",
    "e",
    "f",
    "g",
    "hi",
    "j",
  ]);
  expect(
    groupActivityRuns(items.slice(0, 4), {
      actorKey: (item) => item.who,
      date: (item) => item.at,
      runWindowMs: 20 * min,
    }),
  ).toHaveLength(1);
});

test("the unread divider reports once when it is on screen", async () => {
  const onVisible = vi.fn();
  const screen = await render(<ActivityUnreadDivider onVisible={onVisible} />);
  await expect
    .element(screen.getByRole("separator", { name: "New" }))
    .toBeVisible();
  await vi.waitFor(() => expect(onVisible).toHaveBeenCalledTimes(1));
});

test("a reset can page its new dataset while an obsolete cursor request is outstanding", async () => {
  let releaseOld!: () => void;
  const oldRequest = new Promise<void>((resolve) => {
    releaseOld = resolve;
  });
  function Resettable() {
    const [dataset, setDataset] = React.useState("A");
    const [loaded, setLoaded] = React.useState(false);
    return (
      <>
        <button type="button" onClick={() => setDataset("B")}>
          Switch dataset
        </button>
        <div
          data-testid="reset-scroll"
          style={{ height: 160, overflowY: "auto" }}
        >
          <ActivityFeed
            order="newest"
            paginationKey={`${dataset}:${loaded ? "end" : "cursor"}`}
            loadingMoreLabel="Fetching history…"
            retryMoreLabel="Try history again"
            loadMore={{
              hasMore: !loaded,
              onLoadMore: async () => {
                if (dataset === "A") {
                  await oldRequest;
                  return;
                }
                setLoaded(true);
              },
            }}
          >
            <ActivityFeedList>
              {Array.from({ length: 12 }, (_, i) => (
                <ActivityFeedItem key={i}>
                  <ActivityEvent actor={priya} date={NOW} now={NOW}>
                    current {dataset} entry {i}
                  </ActivityEvent>
                </ActivityFeedItem>
              ))}
              {loaded ? (
                <ActivityFeedItem>
                  <ActivityEvent actor={priya} date={NOW} now={NOW}>
                    older B entry
                  </ActivityEvent>
                </ActivityFeedItem>
              ) : null}
            </ActivityFeedList>
          </ActivityFeed>
        </div>
      </>
    );
  }
  const screen = await render(<Resettable />);
  const scroller = screen.container.querySelector<HTMLElement>(
    '[data-testid="reset-scroll"]',
  )!;
  scroller.scrollTop = scroller.scrollHeight;
  // Loading earlier entries shows skeleton rows (the label is screen-reader text), no button.
  await expect
    .element(screen.getByText("Fetching history…"))
    .toBeInTheDocument();
  expect(
    screen.container.querySelector('[data-slot="activity-feed-more-skeleton"]'),
  ).not.toBeNull();
  await screen.getByRole("button", { name: "Switch dataset" }).click();
  await expect
    .element(screen.getByText("older B entry", { exact: false }))
    .toBeInTheDocument();
  expect(
    screen.container.querySelector('[data-slot="activity-feed-more"]'),
  ).toBeNull();
  releaseOld();
  await vi.waitFor(() =>
    expect(screen.container.textContent).toContain("older B entry"),
  );
});

test("prepending a cursor page preserves the visible change even when its group joins older edits", async () => {
  function Joined() {
    const [loaded, setLoaded] = React.useState(false);
    const change = (id: number) => ({
      id: String(id),
      actor: priya,
      date: NOW + id * 1000,
      now: NOW,
      children: `Recorded change ${id}`,
    });
    const groups = loaded
      ? [
          [0, 30, 60, 90],
          [150, 210],
        ]
      : [[90, 150, 210]];
    return (
      <div
        data-testid="joined-scroll"
        style={{ height: 160, width: 320, overflowY: "auto" }}
      >
        <ActivityFeed
          paginationKey={loaded ? null : "older"}
          loadMore={{
            hasMore: !loaded,
            onLoadMore: async () => {
              setLoaded(true);
            },
          }}
        >
          <ActivityFeedList>
            {groups.map((group) => (
              <ActivityFeedItem key={group[0]}>
                <ActivityEventGroup events={group.map(change)} />
              </ActivityFeedItem>
            ))}
            {Array.from({ length: 12 }, (_, i) => (
              <ActivityFeedItem key={`tail-${i}`}>
                <ActivityEvent actor={priya} date={NOW} now={NOW}>
                  Later entry {i}
                </ActivityEvent>
              </ActivityFeedItem>
            ))}
          </ActivityFeedList>
        </ActivityFeed>
      </div>
    );
  }
  const screen = await render(<Joined />);
  const scroller = screen.container.querySelector<HTMLElement>(
    '[data-testid="joined-scroll"]',
  )!;
  scroller.scrollTop = 40;
  const top = screen.container
    .querySelector('[data-activity-id="90"]')!
    .getBoundingClientRect().top;
  await vi.waitFor(() =>
    expect(screen.container.textContent).toContain("Recorded change 0"),
  );
  expect(
    Math.abs(
      screen.container
        .querySelector('[data-activity-id="90"]')!
        .getBoundingClientRect().top - top,
    ),
  ).toBeLessThan(1);
});

test("scrolling while a cursor request waits preserves the current reading position", async () => {
  let complete!: () => void;
  const page = new Promise<void>((resolve) => {
    complete = resolve;
  });
  const started = vi.fn();
  function Joined() {
    const [loaded, setLoaded] = React.useState(false);
    const change = (id: number) => ({
      id: String(id),
      actor: priya,
      date: NOW + id * 1000,
      now: NOW,
      children: `Recorded change ${id}`,
    });
    const groups = loaded
      ? [
          [0, 30, 60, 90],
          [150, 210],
        ]
      : [[90, 150, 210]];
    return (
      <div
        data-testid="joined-scroll"
        style={{ height: 160, width: 320, overflowY: "auto" }}
      >
        <ActivityFeed
          paginationKey={loaded ? null : "older"}
          loadMore={{
            hasMore: !loaded,
            onLoadMore: async () => {
              started();
              await page;
              setLoaded(true);
            },
          }}
        >
          <ActivityFeedList>
            {groups.map((group) => (
              <ActivityFeedItem key={group[0]}>
                <ActivityEventGroup events={group.map(change)} />
              </ActivityFeedItem>
            ))}
            {Array.from({ length: 12 }, (_, i) => (
              <ActivityFeedItem key={`tail-${i}`}>
                <ActivityEvent actor={priya} date={NOW} now={NOW}>
                  Later entry {i}
                </ActivityEvent>
              </ActivityFeedItem>
            ))}
          </ActivityFeedList>
        </ActivityFeed>
      </div>
    );
  }
  const screen = await render(<Joined />);
  const scroller = screen.container.querySelector<HTMLElement>(
    '[data-testid="joined-scroll"]',
  )!;
  scroller.scrollTop = 40;
  await vi.waitFor(() => expect(started).toHaveBeenCalledOnce());
  scroller.scrollTop = 65;
  await new Promise((resolve) => setTimeout(resolve, 50));
  const top = screen.container
    .querySelector('[data-activity-id="90"]')!
    .getBoundingClientRect().top;
  complete();
  await vi.waitFor(() =>
    expect(screen.container.textContent).toContain("Recorded change 0"),
  );
  expect(
    Math.abs(
      screen.container
        .querySelector('[data-activity-id="90"]')!
        .getBoundingClientRect().top - top,
    ),
  ).toBeLessThan(1);
});

test("newest-first cursor regrouping preserves the visible change", async () => {
  function Joined() {
    const [loaded, setLoaded] = React.useState(false);
    const change = (id: number) => ({
      id: String(id),
      actor: priya,
      date: NOW + id * 1000,
      now: NOW,
      children: `Recorded change ${id} ${"a long title that wraps across the narrow activity column ".repeat(4)}`,
    });
    const groups = loaded
      ? [
          [0, 30, 60, 90],
          [150, 210],
        ]
      : [[90, 150, 210]];
    return (
      <div
        data-testid="joined-scroll"
        style={{ height: 160, width: 320, overflowY: "auto" }}
      >
        <ActivityFeed
          order="newest"
          paginationKey={loaded ? null : "older"}
          loadMore={{
            hasMore: !loaded,
            onLoadMore: async () => {
              setLoaded(true);
            },
          }}
        >
          <ActivityFeedList>
            {Array.from({ length: 12 }, (_, i) => (
              <ActivityFeedItem key={`tail-${i}`}>
                <ActivityEvent actor={priya} date={NOW} now={NOW}>
                  Later entry {i}
                </ActivityEvent>
              </ActivityFeedItem>
            ))}
            {[...groups].reverse().map((group) => (
              <ActivityFeedItem key={group[0]}>
                <ActivityEventGroup events={group.map(change)} />
              </ActivityFeedItem>
            ))}
          </ActivityFeedList>
        </ActivityFeed>
      </div>
    );
  }
  const screen = await render(<Joined />);
  const scroller = screen.container.querySelector<HTMLElement>(
    '[data-testid="joined-scroll"]',
  )!;
  scroller.scrollTop = scroller.scrollHeight;
  const top = screen.container
    .querySelector('[data-activity-id="210"]')!
    .getBoundingClientRect().top;
  await vi.waitFor(() =>
    expect(screen.container.textContent).toContain("Recorded change 0"),
  );
  expect(
    Math.abs(
      screen.container
        .querySelector('[data-activity-id="210"]')!
        .getBoundingClientRect().top - top,
    ),
  ).toBeLessThan(1);
});

test.each([false, true])(
  "leaving the feed during a request respects re-entry=%s",
  async (reenter) => {
    let complete!: () => void;
    const page = new Promise<void>((resolve) => {
      complete = resolve;
    });
    const started = vi.fn();
    function Waiting() {
      const [loaded, setLoaded] = React.useState(false);
      return (
        <div
          data-testid="leave-scroll"
          style={{ height: 160, width: 320, overflowY: "auto" }}
        >
          <ActivityFeed
            paginationKey={loaded ? null : "older"}
            loadMore={{
              hasMore: !loaded,
              onLoadMore: async () => {
                started();
                await page;
                setLoaded(true);
              },
            }}
          >
            <ActivityFeedList>
              {loaded && (
                <ActivityFeedItem>
                  <ActivityEvent actor={priya} date={NOW} now={NOW}>
                    Loaded older change
                  </ActivityEvent>
                </ActivityFeedItem>
              )}
              {Array.from({ length: 15 }, (_, i) => (
                <ActivityFeedItem key={i}>
                  <ActivityEvent
                    id={`current-${i}`}
                    actor={priya}
                    date={NOW}
                    now={NOW}
                  >
                    Current change {i}
                  </ActivityEvent>
                </ActivityFeedItem>
              ))}
            </ActivityFeedList>
          </ActivityFeed>
          {Array.from({ length: 15 }, (_, i) => (
            <p key={i} data-testid={`outside-${i}`} style={{ height: 64 }}>
              Outside paragraph {i}
            </p>
          ))}
        </div>
      );
    }
    const screen = await render(<Waiting />);
    const scroller = screen.container.querySelector<HTMLElement>(
      '[data-testid="leave-scroll"]',
    )!;
    scroller.scrollTop = 40;
    await vi.waitFor(() => expect(started).toHaveBeenCalledOnce());
    scroller.scrollTop = scroller.scrollHeight;
    await new Promise((resolve) => setTimeout(resolve, 50));
    if (reenter) {
      scroller.scrollTop = 65;
      await new Promise((resolve) => setTimeout(resolve, 50));
    }
    const selector = reenter
      ? '[data-activity-id="current-0"]'
      : '[data-testid="outside-14"]';
    const top = screen.container
      .querySelector(selector)!
      .getBoundingClientRect().top;
    complete();
    await vi.waitFor(() =>
      expect(screen.container.textContent).toContain("Loaded older change"),
    );
    expect(
      Math.abs(
        screen.container.querySelector(selector)!.getBoundingClientRect().top -
          top,
      ),
    ).toBeLessThan(1);
  },
);

test("cursor pages load at the scroll edge and a failed page requires a retry", async () => {
  function Paged() {
    const [cursor, setCursor] = React.useState<string | null>("earlier");
    const [attempted, setAttempted] = React.useState(false);
    const [older, setOlder] = React.useState(false);
    return (
      <div
        data-testid="scroll-history"
        style={{ height: 160, overflowY: "auto" }}
      >
        <ActivityFeed
          order="newest"
          paginationKey={cursor}
          loadMore={{
            hasMore: cursor !== null,
            onLoadMore: async () => {
              if (!attempted) {
                setAttempted(true);
                throw new Error("Temporary network failure");
              }
              setOlder(true);
              setCursor(null);
            },
          }}
        >
          <ActivityFeedList>
            {Array.from({ length: 12 }, (_, i) => (
              <ActivityFeedItem key={i}>
                <ActivityEvent actor={priya} date={NOW} now={NOW}>
                  recent change {i}
                </ActivityEvent>
              </ActivityFeedItem>
            ))}
            {older ? (
              <ActivityFeedItem>
                <ActivityEvent actor={priya} date={NOW - HOUR} now={NOW}>
                  earlier change
                </ActivityEvent>
              </ActivityFeedItem>
            ) : null}
          </ActivityFeedList>
        </ActivityFeed>
      </div>
    );
  }
  const screen = await render(<Paged />);
  expect(screen.container.textContent).not.toContain("earlier change");
  const scroller = screen.container.querySelector<HTMLElement>(
    '[data-testid="scroll-history"]',
  )!;
  scroller.scrollTop = scroller.scrollHeight;
  await expect
    .element(screen.getByRole("button", { name: "Retry loading earlier" }))
    .toBeVisible();
  expect(screen.container.textContent).not.toContain("earlier change");
  await screen.getByRole("button", { name: "Retry loading earlier" }).click();
  await expect
    .element(screen.getByText("earlier change", { exact: false }))
    .toBeInTheDocument();
  expect(
    screen.container.querySelector('[data-slot="activity-feed-more"]'),
  ).toBeNull();
});

function KeyboardFeed({ onToggle }: { onToggle: (item: HTMLElement) => void }) {
  const ref = useActivityFeedKeyboard({ onToggle });
  return (
    <ActivityFeed ref={ref}>
      <input aria-label="Reply" />
      <ActivityFeedList>
        {["a", "b", "c"].map((id) => (
          <ActivityFeedItem key={id} id={id}>
            <ActivityEvent actor={priya} date={NOW} now={NOW}>
              did {id}
            </ActivityEvent>
          </ActivityFeedItem>
        ))}
      </ActivityFeedList>
    </ActivityFeed>
  );
}

test("J/K move the focused item, X toggles it, Esc clears, and typing in a field is ignored", async () => {
  const onToggle = vi.fn();
  const screen = await render(<KeyboardFeed onToggle={onToggle} />);
  const focused = () =>
    screen.container.querySelector(
      "[data-slot=activity-feed-item][data-focused]",
    )?.id;
  await userEvent.keyboard("j");
  expect(focused()).toBe("a");
  await userEvent.keyboard("jj");
  expect(focused()).toBe("c");
  await userEvent.keyboard("k");
  expect(focused()).toBe("b");
  await userEvent.keyboard("x");
  expect(onToggle).toHaveBeenCalledWith(screen.container.querySelector("#b"));
  await userEvent.keyboard("{Escape}");
  expect(focused()).toBeUndefined();
  await screen.getByRole("textbox", { name: "Reply" }).click();
  await userEvent.keyboard("j");
  expect(focused()).toBeUndefined();
});

test("a full feed — events, a group, a thread, the New line, jump button — is axe-clean", async () => {
  const screen = await render(
    <ActivityFeed count={1} onFilterChange={() => {}} onOrderChange={() => {}}>
      <ActivityFeedList>
        <ActivityFeedItem>
          <ActivityEvent
            actor={priya}
            icon={<ActivityKindIcon kind="created" />}
            date={NOW - 5 * HOUR}
            now={NOW}
          >
            created the task
          </ActivityEvent>
        </ActivityFeedItem>
        <ActivityFeedItem>
          <ActivityEventGroup>
            <ActivityEvent actor={priya} date={NOW - 4 * HOUR} now={NOW}>
              set priority to <ActivityValue>High</ActivityValue>
            </ActivityEvent>
            <ActivityEvent actor={priya} date={NOW - 4 * HOUR} now={NOW}>
              set due date to <ActivityValue>Oct 9</ActivityValue>
            </ActivityEvent>
          </ActivityEventGroup>
        </ActivityFeedItem>
        <ActivityFeedItem kind="divider">
          <ActivityUnreadDivider />
        </ActivityFeedItem>
        <ActivityFeedItem kind="thread">
          <CommentThread
            now={NOW}
            thread={{
              id: "t1",
              root: {
                id: "c1",
                author: { name: "Kavya Nair" },
                body: "Looks good.",
                createdAt: NOW - HOUR,
              },
              replies: [],
            }}
          />
        </ActivityFeedItem>
      </ActivityFeedList>
      <ActivityJumpToLatest target={null} />
    </ActivityFeed>,
  );
  await expect.element(screen.getByText("Looks good.")).toBeVisible();
  await expectNoA11yViolations(screen.container);
  const skeleton = await render(<ActivityFeedSkeleton />);
  expect(
    skeleton.container.querySelector("[data-slot=activity-feed-skeleton]"),
  ).not.toBeNull();
});

test("pending dims the list and marks the section busy; an agent's event is said to be an agent's", async () => {
  const screen = await render(
    <ActivityFeed pending>
      <ActivityFeedList>
        <ActivityFeedItem>
          <ActivityEvent
            actor={{ ...priya, kind: "agent" }}
            date={NOW - HOUR}
            now={NOW}
          >
            set priority to <ActivityValue>High</ActivityValue>
          </ActivityEvent>
        </ActivityFeedItem>
      </ActivityFeedList>
    </ActivityFeed>,
  );
  const section = screen.container.querySelector(
    '[data-slot="activity-feed"]',
  )!;
  expect(section.getAttribute("aria-busy")).toBe("true");
  expect(section.hasAttribute("data-pending")).toBe(true);
  // Agent-first, no label: its face shows it, and a screen reader hears it.
  expect(
    screen.container.querySelector("[data-slot=person-agent-label]"),
  ).toBeNull();
  expect(
    screen.container.querySelector("[data-slot=agent-name] .sr-only")
      ?.textContent,
  ).toBe(", agent");
});

test("an agent actor reads agent-first, for its owner, with no label; the agent kinds draw in their status tones", async () => {
  const claude = {
    id: "a1",
    name: "Claude Code",
    kind: "agent" as const,
    forPerson: { id: "m1", name: "Manoj" },
  };
  const screen = await render(
    <ActivityFeedList>
      <ActivityFeedItem>
        <ActivityEvent
          actor={priya}
          icon={<ActivityKindIcon kind="delegated" />}
          date={NOW - HOUR}
          now={NOW}
        >
          delegated this to{" "}
          <ActivityValue>Claude Code, for Manoj</ActivityValue>
        </ActivityEvent>
      </ActivityFeedItem>
      <ActivityFeedItem>
        <ActivityEvent
          actor={claude}
          icon={<ActivityKindIcon kind="agent-needs-you" />}
          date={NOW - 60_000}
          now={NOW}
        >
          needs Manoj
        </ActivityEvent>
      </ActivityFeedItem>
    </ActivityFeedList>,
  );
  const events = screen.container.querySelectorAll<HTMLElement>(
    "[data-slot=activity-event]",
  );
  expect(events[0]!.hasAttribute("data-agent")).toBe(false);
  expect(events[1]!.hasAttribute("data-agent")).toBe(true);
  expect(
    events[1]!.querySelector("[data-slot=agent-name-for]")?.textContent,
  ).toBe(", for Manoj");
  expect(events[1]!.querySelector("[data-slot=person-agent-label]")).toBeNull();
  // Two names, each opening its own card.
  await expect
    .element(screen.getByRole("button", { name: /^Claude Code ?, agent$/ }))
    .toBeVisible();
  await expect
    .element(screen.getByRole("button", { name: "Manoj" }))
    .toBeVisible();
  const icons = screen.container.querySelectorAll<SVGElement>(
    "[data-slot=activity-kind-icon]",
  );
  expect(icons[0]!.classList).toContain("lucide-bot");
  expect(icons[0]!.classList).toContain("text-tag-purple-text");
  expect(icons[1]!.classList).toContain("lucide-circle-alert");
  expect(icons[1]!.classList).toContain("text-warning-text");
  await expectNoA11yViolations(screen.container);
});

test("Jump to latest reaches the supplied boundary and transfers focus", async () => {
  const reached = vi.fn();
  function Fixture() {
    const [target, setTarget] = React.useState<HTMLDivElement | null>(null);
    return (
      <div style={{ height: 200, overflowY: "auto" }}>
        <ActivityFeed>
          <div style={{ height: 1000 }}>History</div>
          <div
            ref={setTarget}
            tabIndex={-1}
            role="group"
            aria-label="Latest activity"
          >
            Latest
          </div>
          <ActivityJumpToLatest target={target} onReached={reached} />
        </ActivityFeed>
      </div>
    );
  }
  const screen = await render(<Fixture />);
  readerScrolls();
  await screen.getByRole("button", { name: "Jump to latest" }).click();
  await vi.waitFor(() => expect(reached).toHaveBeenCalledOnce());
  expect(document.activeElement?.getAttribute("aria-label")).toBe(
    "Latest activity",
  );
});

test("keys already handled elsewhere are left alone, and X never acts on an item that left", async () => {
  const onToggle = vi.fn();
  function Feed({ items }: { items: number[] }) {
    const ref = useActivityFeedKeyboard({ onToggle });
    return (
      <ActivityFeed ref={ref as React.RefObject<HTMLElement>}>
        <ActivityFeedList>
          {items.map((i) => (
            <ActivityFeedItem key={i}>item {i}</ActivityFeedItem>
          ))}
        </ActivityFeedList>
      </ActivityFeed>
    );
  }
  const screen = await render(<Feed items={[1, 2]} />);
  const handled = (event: KeyboardEvent) => event.preventDefault();
  document.addEventListener("keydown", handled, { capture: true });
  await userEvent.keyboard("j");
  expect(screen.container.querySelector("[data-focused]")).toBeNull();
  document.removeEventListener("keydown", handled, { capture: true });
  await userEvent.keyboard("j");
  expect(screen.container.querySelector("[data-focused]")?.textContent).toBe(
    "item 1",
  );
  await screen.rerender(<Feed items={[2]} />);
  await userEvent.keyboard("x");
  expect(onToggle).not.toHaveBeenCalled();
});

test("the floating control targets an explicit boundary and reports completion", async () => {
  const reached = vi.fn();
  function Fixture() {
    const [target, setTarget] = React.useState<HTMLDivElement | null>(null);
    return (
      <div style={{ height: 200, overflowY: "auto" }}>
        <div style={{ height: 800 }}>History</div>
        <div ref={setTarget} tabIndex={-1} aria-label="Newest content">
          Latest
        </div>
        <ActivityJumpToLatest target={target} onReached={reached} />
      </div>
    );
  }
  const screen = await render(<Fixture />);
  readerScrolls();
  const button = screen.getByRole("button", { name: "Jump to latest" });
  await expect.element(button).toBeVisible();
  await button.click();
  await vi.waitFor(() => expect(reached).toHaveBeenCalledOnce());
  expect(document.activeElement?.getAttribute("aria-label")).toBe(
    "Newest content",
  );
});

test("held clicks on padding, icon and label all reach the latest boundary", async () => {
  const reached = vi.fn();
  function Fixture() {
    const [target, setTarget] = React.useState<HTMLDivElement | null>(null);
    return (
      <div
        data-testid="press-scroller"
        style={{ height: 200, overflowY: "auto" }}
      >
        <ActivityFeed>
          <div style={{ height: 1000 }}>History</div>
          <div ref={setTarget} tabIndex={-1}>
            Latest
          </div>
          <ActivityJumpToLatest target={target} onReached={reached} />
        </ActivityFeed>
      </div>
    );
  }
  const screen = await render(<Fixture />);
  const scroller = screen.container.querySelector<HTMLElement>(
    '[data-testid="press-scroller"]',
  )!;
  const pill = Array.from(
    screen.container.querySelectorAll<HTMLButtonElement>("button"),
  ).find((node) => node.textContent?.trim() === "Jump to latest")!;
  const bottomPadding = pill.getBoundingClientRect().height - 3;
  const clicks = [
    { x: 5, y: 14 },
    { x: 17, y: 14 },
    { x: 65, y: 14 },
    { x: 65, y: bottomPadding },
  ];
  for (const [index, position] of clicks.entries()) {
    scroller.scrollTop = 0;
    readerScrolls();
    const button = screen.getByRole("button", { name: "Jump to latest" });
    await expect.element(button).toBeVisible();
    await button.click({ position, delay: 250 });
    await vi.waitFor(() => expect(reached.mock.calls.length).toBe(index + 1));
  }
});

test("a visible activation captures before completion and cancels a replaced target", async () => {
  const order: string[] = [];
  const cancelled = vi.fn();
  function Fixture() {
    const [target, setTarget] = React.useState<HTMLDivElement | null>(null);
    const [replaced, setReplaced] = React.useState(false);
    return (
      <div>
        <div
          key={String(replaced)}
          ref={setTarget}
          tabIndex={-1}
          style={{ height: 24 }}
        >
          Latest
        </div>
        <ActivityJumpToLatest
          target={target}
          forceVisible
          onJump={() => {
            order.push("capture");
            setReplaced(true);
          }}
          onReached={() => order.push("reached")}
          onCancel={cancelled}
        />
      </div>
    );
  }
  const screen = await render(<Fixture />);
  await screen.getByRole("button", { name: "Jump to latest" }).click();
  await vi.waitFor(() => expect(cancelled).toHaveBeenCalledOnce());
  expect(order).toEqual(["capture"]);
  await screen.getByRole("button", { name: "Jump to latest" }).click();
  await vi.waitFor(() =>
    expect(order).toEqual(["capture", "capture", "reached"]),
  );
});

test("an interrupted jump cannot complete on later independent scrolling", async () => {
  const reached = vi.fn();
  const capture = vi.fn();
  const cancelled = vi.fn();
  function Fixture() {
    const [target, setTarget] = React.useState<HTMLDivElement | null>(null);
    return (
      <div
        data-testid="cancel-scroller"
        style={{ height: 200, overflowY: "auto" }}
      >
        <div style={{ height: 800 }}>History</div>
        <div ref={setTarget} tabIndex={-1}>
          Latest
        </div>
        <ActivityJumpToLatest
          target={target}
          forceVisible
          onJump={capture}
          onReached={reached}
          onCancel={cancelled}
        />
      </div>
    );
  }
  const screen = await render(<Fixture />);
  const target =
    screen.container.querySelector<HTMLElement>('[tabindex="-1"]')!;
  const scroll = vi
    .spyOn(target, "scrollIntoView")
    .mockImplementation(() => {});
  await screen.getByRole("button", { name: "Jump to latest" }).click();
  await vi.waitFor(() => expect(scroll).toHaveBeenCalledOnce());
  expect(capture).toHaveBeenCalledOnce();
  expect(reached).not.toHaveBeenCalled();
  document.dispatchEvent(new WheelEvent("wheel"));
  expect(cancelled).toHaveBeenCalledOnce();
  screen.container.querySelector<HTMLElement>(
    '[data-testid="cancel-scroller"]',
  )!.scrollTop = 1000;
  await vi.waitFor(() =>
    expect(target.getBoundingClientRect().top).toBeLessThan(200),
  );
  await new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  );
  expect(reached).not.toHaveBeenCalled();
  scroll.mockRestore();
});

test.each(["x", "y"] as const)(
  "a boundary clipped on the %s axis completes only when the same activation becomes visible",
  async (axis) => {
    for (const scale of [1, 0.5, 2]) {
      const capture = vi.fn();
      const reached = vi.fn();
      const cancelled = vi.fn();
      function Fixture() {
        const [target, setTarget] = React.useState<HTMLDivElement | null>(null);
        return (
          <>
            <div
              data-testid="outer-clip"
              style={{
                transform: `scale(${scale})`,
                transformOrigin: "top left",
                width: axis === "x" ? 100 : 300,
                height: axis === "y" ? 100 : 300,
                overflowX: axis === "x" ? "clip" : "visible",
                overflowY: axis === "y" ? "clip" : "visible",
              }}
            >
              <div
                data-testid="inner-scroller"
                style={{ width: 300, height: 300, overflow: "auto" }}
              >
                <div
                  ref={setTarget}
                  data-testid="clipped-boundary"
                  tabIndex={-1}
                  style={{
                    width: 24,
                    height: 24,
                    marginLeft: axis === "x" ? 150 : 0,
                    marginTop: axis === "y" ? 150 : 0,
                  }}
                >
                  Latest
                </div>
              </div>
            </div>
            <ActivityJumpToLatest
              target={target}
              onJump={capture}
              onReached={reached}
              onCancel={cancelled}
            />
          </>
        );
      }
      const screen = await render(<Fixture />);
      const outer = screen.container.querySelector<HTMLElement>(
        '[data-testid="outer-clip"]',
      )!;
      const inner = screen.container.querySelector<HTMLElement>(
        '[data-testid="inner-scroller"]',
      )!;
      const target = screen.container.querySelector<HTMLElement>(
        '[data-testid="clipped-boundary"]',
      )!;
      const rect = target.getBoundingClientRect();
      const innerRect = inner.getBoundingClientRect();
      expect(rect.top).toBeGreaterThanOrEqual(innerRect.top);
      expect(rect.bottom).toBeLessThanOrEqual(innerRect.bottom);
      expect(rect.left).toBeGreaterThanOrEqual(innerRect.left);
      expect(rect.right).toBeLessThanOrEqual(innerRect.right);
      expect(rect.bottom).toBeLessThan(window.innerHeight);
      expect(rect.right).toBeLessThan(window.innerWidth);
      const hitBoundary = () => {
        const current = target.getBoundingClientRect();
        return document.elementFromPoint(
          current.left + current.width / 2,
          current.top + current.height / 2,
        );
      };
      expect(hitBoundary()).not.toBe(target);
      const floating = screen.container.querySelector<HTMLElement>(
        '[data-slot="activity-jump-floating"]',
      )!;
      readerScrolls();
      await vi.waitFor(() =>
        expect(floating.hasAttribute("data-shown")).toBe(true),
      );
      const scroll = vi.spyOn(target, "scrollIntoView");
      try {
        await screen.getByRole("button", { name: "Jump to latest" }).click();
        await new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(resolve)),
        );
        expect(capture).toHaveBeenCalledExactlyOnceWith(target);
        expect(reached).not.toHaveBeenCalled();
        expect(scroll).toHaveBeenCalledOnce();
        expect(document.activeElement).not.toBe(target);
        expect(hitBoundary()).not.toBe(target);
        outer.style[axis === "x" ? "width" : "height"] = "300px";
        await vi.waitFor(() =>
          expect(reached).toHaveBeenCalledExactlyOnceWith(target),
        );
        expect(hitBoundary()).toBe(target);
        expect(document.activeElement).toBe(target);
        expect(capture).toHaveBeenCalledOnce();
        expect(cancelled).not.toHaveBeenCalled();
        await vi.waitFor(() =>
          expect(floating.hasAttribute("data-shown")).toBe(false),
        );
      } finally {
        scroll.mockRestore();
        await screen.unmount();
      }
    }
  },
);

test("Jump to latest shows only while the reader scrolls away, and fades once they settle", async () => {
  function Fixture() {
    const [target, setTarget] = React.useState<HTMLDivElement | null>(null);
    return (
      <div
        data-testid="idle-scroller"
        style={{ height: 200, overflowY: "auto" }}
      >
        <div style={{ height: 800 }}>History</div>
        <div ref={setTarget} tabIndex={-1}>
          Latest
        </div>
        <ActivityJumpToLatest target={target} />
      </div>
    );
  }
  const screen = await render(<Fixture />);
  const floating = screen.container.querySelector<HTMLElement>(
    '[data-slot="activity-jump-floating"]',
  )!;
  await new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  );
  expect(floating.hasAttribute("data-shown")).toBe(false);
  screen.container.querySelector<HTMLElement>(
    '[data-testid="idle-scroller"]',
  )!.scrollTop = 100;
  await vi.waitFor(() =>
    expect(floating.hasAttribute("data-shown")).toBe(true),
  );
  await vi.waitFor(
    () => expect(floating.hasAttribute("data-shown")).toBe(false),
    { timeout: 3000 },
  );
});
