/**
 * Transcript — a timestamped speaker list on MessageScroller's primitive (DS-49).
 *
 * COMPILED CSS IS LOAD-BEARING HERE, as it is for `message-scroller.test.tsx`: follow, pause and
 * "Back to current line" are claims about what is SCROLLED INTO VIEW, which only means something
 * when `h-48` is really 192px and a row really has height. `../../test/geometry.css` compiles the
 * token theme, so axe's `color-contrast` rule is live too.
 */
import "../../test/geometry.css";
import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import {
  Transcript,
  TranscriptList,
  TranscriptSearch,
  type TranscriptNote,
  type TranscriptProps,
  type TranscriptSegment,
} from "./transcript";

const TEXTS = [
  "Thanks for joining. Let's start with the budget review.",
  "The marketing budget came in under plan this quarter.",
  "Good. What drove the savings on events?",
  "We moved two conferences online, which cut travel.",
  "Can we carry that into next quarter?",
  "Probably, if the regional offices agree.",
];

/** `count` segments, starting at 0, 12, 35, 58, … seconds; speakers alternate. */
function makeSegments(count = 6): TranscriptSegment[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `s${i}`,
    start: i === 0 ? 0 : i === 1 ? 12 : 12 + (i - 1) * 23,
    speaker: i % 2 === 0 ? "ana" : "raj",
    text: TEXTS[i % TEXTS.length]!,
  }));
}

const segs = makeSegments();
const NAMES: Record<string, string> = { ana: "Ana Ruiz", raj: "Raj Patel" };
const speakerName = (id: string) => NAMES[id] ?? id;

type HarnessProps = Partial<Omit<TranscriptProps, "children">> & {
  search?: boolean;
};

function Harness({
  search = false,
  segments = segs,
  className = "h-48 w-80",
  ...props
}: HarnessProps) {
  return (
    <Transcript
      aria-label="Transcript"
      segments={segments}
      speakerName={speakerName}
      className={className}
      {...props}
    >
      {search ? <TranscriptSearch /> : null}
      <TranscriptList />
    </Transcript>
  );
}

const viewportOf = (root: Element) =>
  root.querySelector<HTMLElement>('[data-slot="message-scroller-viewport"]')!;

const rowOf = (root: Element, id: string) =>
  root.querySelector<HTMLElement>(`[data-message-id="${id}"]`)!;

/** True when the row's box lies inside the viewport's box. */
function inView(root: Element, id: string) {
  const v = viewportOf(root).getBoundingClientRect();
  const r = rowOf(root, id).getBoundingClientRect();
  return r.bottom > v.top + 1 && r.top < v.bottom - 1;
}

const frames = (n = 3) =>
  new Promise<void>((resolve) => {
    let left = n;
    const tick = () => (--left <= 0 ? resolve() : requestAnimationFrame(tick));
    requestAnimationFrame(tick);
  });

const announcerText = () =>
  document.querySelector('[data-slot="announcer"]')?.textContent ?? "";

// ── structure ─────────────────────────────────────────────────────────────────────────────────

test("renders every part's slot, one row per segment, in a labelled list", async () => {
  const screen = await render(<Harness search />);
  for (const slot of [
    "transcript",
    "transcript-search",
    "transcript-list",
    "message-scroller-viewport",
  ]) {
    expect(
      screen.container.querySelector(`[data-slot="${slot}"]`),
      `missing [data-slot="${slot}"]`,
    ).not.toBeNull();
  }
  await expect
    .element(screen.getByRole("region", { name: "Transcript" }))
    .toBeInTheDocument();
  const list = screen.getByRole("list");
  await expect.element(list).toBeInTheDocument();
  expect(screen.getByRole("listitem").all()).toHaveLength(segs.length);
  // Each row is an Item carrying the engine's messageId.
  const row = rowOf(screen.container, "s0");
  expect(row.getAttribute("data-slot")).toBe("transcript-segment");
  expect(row.classList.contains("group/item")).toBe(true);
  await expect
    .element(screen.getByText("Ana Ruiz").first())
    .toBeInTheDocument();
  await expectNoA11yViolations(screen.container);
});

// ── the plan's own test ───────────────────────────────────────────────────────────────────────

test("seek fires with the segment start and focus stays put on time updates", async () => {
  const onSeek = vi.fn();
  const screen = await render(
    <Transcript
      aria-label="Transcript"
      segments={segs}
      currentTime={0}
      onSeek={onSeek}
    >
      <TranscriptList />
    </Transcript>,
  );
  await screen.getByRole("button", { name: "Play from 0:12" }).click();
  expect(onSeek).toHaveBeenCalledWith(12);
  const focused = document.activeElement;
  await screen.rerender(
    <Transcript
      aria-label="Transcript"
      segments={segs}
      currentTime={40}
      onSeek={onSeek}
    >
      <TranscriptList />
    </Transcript>,
  );
  expect(document.activeElement).toBe(focused);
  await expect.element(screen.getByText(segs[2]!.text)).toBeInTheDocument();
  const row = screen
    .getByText(segs[2]!.text)
    .element()
    .closest('[data-slot="transcript-segment"]');
  expect(row?.getAttribute("aria-current")).toBe("true");
  expect(
    screen.container.querySelectorAll('[aria-current="true"]'),
  ).toHaveLength(1);
});

test("the visible time is inside the seek button's name (label in name)", async () => {
  const screen = await render(<Harness onSeek={() => {}} />);
  const button = screen.getByRole("button", { name: "Play from 0:35" });
  await expect.element(button).toBeInTheDocument();
  expect(button.element().textContent).toContain("0:35");
});

test("the active row is the last one started, by start time, and none before the first start", async () => {
  const late = makeSegments().map((s) => ({ ...s, start: s.start + 5 }));
  const screen = await render(<Harness segments={late} currentTime={2} />);
  expect(screen.container.querySelector('[aria-current="true"]')).toBeNull();
  await screen.rerender(<Harness segments={late} currentTime={17} />);
  expect(rowOf(screen.container, "s1").getAttribute("aria-current")).toBe(
    "true",
  );
  // Exactly on a boundary, the new segment wins.
  await screen.rerender(<Harness segments={late} currentTime={40} />);
  expect(rowOf(screen.container, "s2").getAttribute("aria-current")).toBe(
    "true",
  );
  // A segment with an `end` stops being current in the gap after it.
  const gapped = late.map((s, i) => (i === 2 ? { ...s, end: 45 } : s));
  await screen.rerender(<Harness segments={gapped} currentTime={50} />);
  expect(screen.container.querySelector('[aria-current="true"]')).toBeNull();
});

test("no onSeek means no buttons: the timestamp is plain text", async () => {
  const screen = await render(<Harness currentTime={0} />);
  expect(screen.container.querySelector("button")).toBeNull();
  await expect.element(screen.getByText("0:12")).toBeInTheDocument();
  await expectNoA11yViolations(screen.container);
});

test("formatTime and speakerName shape the row text", async () => {
  const screen = await render(
    <Harness onSeek={() => {}} formatTime={(s) => `${s}s`} />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Play from 12s" }))
    .toBeInTheDocument();
  expect(screen.getByText("Raj Patel").all().length).toBeGreaterThan(0);
});

test("'Now playing' marks the current row once and moves once per segment", async () => {
  const screen = await render(<Harness currentTime={13} />);
  const marks = () =>
    screen.container.querySelectorAll('[data-slot="transcript-now-playing"]');
  expect(marks()).toHaveLength(1);
  const first = marks()[0]!;
  expect(first.textContent).toBe("Now playing");
  expect(first.closest('[data-message-id="s1"]')).not.toBeNull();
  // Time moves inside the same segment: the same node stays, nothing re-renders into it.
  for (const t of [14, 20, 30, 34]) {
    await screen.rerender(<Harness currentTime={t} />);
    expect(marks()).toHaveLength(1);
    expect(marks()[0]).toBe(first);
  }
  await screen.rerender(<Harness currentTime={36} />);
  expect(marks()).toHaveLength(1);
  expect(marks()[0]!.closest('[data-message-id="s2"]')).not.toBeNull();
});

// ── follow, pause, back ───────────────────────────────────────────────────────────────────────

const long = makeSegments(40);

test("follow centres the active row as time moves, starting from the top", async () => {
  const screen = await render(<Harness segments={long} currentTime={0} />);
  await frames();
  expect(viewportOf(screen.container).scrollTop).toBe(0);
  await screen.rerender(
    <Harness segments={long} currentTime={long[30]!.start} />,
  );
  await expect.poll(() => inView(screen.container, "s30")).toBe(true);
  expect(viewportOf(screen.container).scrollTop).toBeGreaterThan(0);
});

test("start positioning does not fight follow: a mid-recording mount lands on the active row", async () => {
  const screen = await render(
    <Harness segments={long} currentTime={long[25]!.start + 1} />,
  );
  await expect.poll(() => inView(screen.container, "s25")).toBe(true);
  await frames(6);
  // Centred, and still centred once layout has settled. With the engine's default
  // `content-visibility: auto` rows this landed ~270px past the row: the jump was computed from
  // estimated row heights that changed as soon as the rows rendered.
  const v = viewportOf(screen.container).getBoundingClientRect();
  const r = rowOf(screen.container, "s25").getBoundingClientRect();
  expect(Math.abs(r.top + r.height / 2 - (v.top + v.height / 2))).toBeLessThan(
    2,
  );
});

test("appending segments does not pin the list to the end (autoScroll off)", async () => {
  const screen = await render(
    <Harness segments={long.slice(0, 20)} currentTime={0} />,
  );
  await frames();
  expect(viewportOf(screen.container).scrollTop).toBe(0);
  await screen.rerender(<Harness segments={long} currentTime={0} />);
  await frames(6);
  expect(viewportOf(screen.container).scrollTop).toBe(0);
  expect(inView(screen.container, "s0")).toBe(true);
});

for (const [how, act] of [
  [
    "wheel",
    (v: HTMLElement) =>
      v.dispatchEvent(new WheelEvent("wheel", { deltaY: 120, bubbles: true })),
  ],
  [
    "scrollbar",
    (v: HTMLElement) =>
      v.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })),
  ],
  [
    "touch",
    (v: HTMLElement) =>
      v.dispatchEvent(new Event("touchmove", { bubbles: true })),
  ],
  [
    "keyboard",
    (v: HTMLElement) =>
      v.dispatchEvent(
        new KeyboardEvent("keydown", { key: "PageDown", bubbles: true }),
      ),
  ],
] as const) {
  test(`a ${how} scroll pauses follow, and "Back to current line" resumes it`, async () => {
    const onFollowChange = vi.fn();
    const screen = await render(
      <Harness
        segments={long}
        currentTime={0}
        onFollowChange={onFollowChange}
      />,
    );
    await frames();
    act(viewportOf(screen.container));
    expect(onFollowChange).toHaveBeenLastCalledWith(false);
    // The active row is still on screen: nothing to go back to.
    await frames();
    expect(
      screen.container.querySelector('[data-slot="transcript-back"]'),
    ).toBeNull();

    await screen.rerender(
      <Harness
        segments={long}
        currentTime={long[30]!.start}
        onFollowChange={onFollowChange}
      />,
    );
    await frames(4);
    // Paused: the list stayed where the reader left it.
    expect(inView(screen.container, "s30")).toBe(false);
    const back = screen.getByRole("button", { name: "Back to current line" });
    await expect.element(back).toBeInTheDocument();
    await expectNoA11yViolations(screen.container);

    await back.click();
    expect(onFollowChange).toHaveBeenLastCalledWith(true);
    await expect.poll(() => inView(screen.container, "s30")).toBe(true);
    await expect
      .poll(() =>
        screen.container.querySelector('[data-slot="transcript-back"]'),
      )
      .toBeNull();
    // The button's focus lands on the list, never on the body.
    expect(document.activeElement).toBe(viewportOf(screen.container));
  });
}

test("Space on a seek button inside the list is activation, not a scroll: follow stays on", async () => {
  const onFollowChange = vi.fn();
  const screen = await render(
    <Harness
      segments={long}
      currentTime={0}
      onSeek={() => {}}
      onFollowChange={onFollowChange}
    />,
  );
  const button = screen
    .getByRole("button", { name: "Play from 0:12" })
    .element() as HTMLElement;
  button.dispatchEvent(
    new KeyboardEvent("keydown", { key: " ", bubbles: true }),
  );
  expect(onFollowChange).not.toHaveBeenCalled();
});

test("controlled follow={false} never scrolls on time updates", async () => {
  const screen = await render(
    <Harness segments={long} currentTime={0} follow={false} />,
  );
  await frames();
  await screen.rerender(
    <Harness segments={long} currentTime={long[30]!.start} follow={false} />,
  );
  await frames(6);
  expect(viewportOf(screen.container).scrollTop).toBe(0);
  // The button floats only while the reader moves the list.
  viewportOf(screen.container).dispatchEvent(new WheelEvent("wheel"));
  await expect
    .element(screen.getByRole("button", { name: "Back to current line" }))
    .toBeInTheDocument();
});

test("reveal centres the row, washes it in the accent tint and pauses follow", async () => {
  const onFollowChange = vi.fn();
  const screen = await render(
    <Harness
      segments={long}
      currentTime={0}
      batchSize={10}
      onFollowChange={onFollowChange}
      reveal={{ id: "s30", key: 1 }}
    />,
  );
  await expect.poll(() => inView(screen.container, "s30")).toBe(true);
  expect(rowOf(screen.container, "s30").hasAttribute("data-highlighted")).toBe(
    true,
  );
  expect(onFollowChange).toHaveBeenLastCalledWith(false);
});

test("backLabel renames the back button", async () => {
  const screen = await render(
    <Harness
      segments={long}
      currentTime={long[30]!.start}
      defaultFollow={false}
      backLabel="Jump to now"
    />,
  );
  viewportOf(screen.container).dispatchEvent(new WheelEvent("wheel"));
  await expect
    .element(screen.getByRole("button", { name: "Jump to now" }))
    .toBeInTheDocument();
});

// ── search ────────────────────────────────────────────────────────────────────────────────────

test("search wraps matches in <mark>, announces the position, and Enter/Shift+Enter move", async () => {
  const onQueryChange = vi.fn();
  const screen = await render(
    <Harness search segments={long} onQueryChange={onQueryChange} />,
  );
  const input = screen.getByRole("searchbox", { name: "Search transcript" });
  await userEvent.type(input, "budget");
  expect(onQueryChange).toHaveBeenLastCalledWith("budget");
  // "budget" appears in TEXTS[0] and TEXTS[1]; 40 segments cycle 6 texts → 7 + 7 = 14.
  const marks = () => screen.container.querySelectorAll("mark");
  await expect.poll(() => marks().length).toBe(14);
  await expect.poll(announcerText).toBe("1 of 14");
  const current = () =>
    screen.container.querySelector('mark[data-current="true"]');
  expect(current()?.closest('[data-message-id="s0"]')).not.toBeNull();
  await expectNoA11yViolations(screen.container);

  await userEvent.keyboard("{Enter}");
  await expect.poll(announcerText).toBe("2 of 14");
  expect(current()?.closest('[data-message-id="s1"]')).not.toBeNull();

  await userEvent.keyboard("{Enter}{Enter}");
  await expect.poll(announcerText).toBe("4 of 14");
  await expect.poll(() => inView(screen.container, "s7")).toBe(true);

  await userEvent.keyboard("{Shift>}{Enter}{/Shift}");
  await expect.poll(announcerText).toBe("3 of 14");
  // Focus never left the field.
  expect(document.activeElement).toBe(input.element());
});

test("search wraps around both ends", async () => {
  const screen = await render(<Harness search />);
  await userEvent.type(
    screen.getByRole("searchbox", { name: "Search transcript" }),
    "quarter",
  );
  await expect.poll(announcerText).toBe("1 of 2");
  await userEvent.keyboard("{Shift>}{Enter}{/Shift}");
  await expect.poll(announcerText).toBe("2 of 2");
  await userEvent.keyboard("{Enter}");
  await expect.poll(announcerText).toBe("1 of 2");
});

test("the previous and next buttons step through matches", async () => {
  const screen = await render(<Harness search />);
  await userEvent.type(
    screen.getByRole("searchbox", { name: "Search transcript" }),
    "quarter",
  );
  await screen.getByRole("button", { name: "Next match" }).click();
  await expect.poll(announcerText).toBe("2 of 2");
  await screen.getByRole("button", { name: "Previous match" }).click();
  await expect.poll(announcerText).toBe("1 of 2");
});

test("a query with no hits announces 'No matches' and marks nothing", async () => {
  const screen = await render(<Harness search />);
  await userEvent.type(
    screen.getByRole("searchbox", { name: "Search transcript" }),
    "zebra",
  );
  await expect.poll(announcerText).toBe("No matches");
  expect(screen.container.querySelectorAll("mark")).toHaveLength(0);
  await expectNoA11yViolations(screen.container);
});

test("search moves the list and pauses follow so the match stays put", async () => {
  const onFollowChange = vi.fn();
  const screen = await render(
    <Harness
      search
      segments={long}
      currentTime={0}
      onFollowChange={onFollowChange}
    />,
  );
  await userEvent.type(
    screen.getByRole("searchbox", { name: "Search transcript" }),
    "regional",
  );
  expect(onFollowChange).toHaveBeenLastCalledWith(false);
  await userEvent.keyboard("{Enter}{Enter}{Enter}");
  await expect.poll(announcerText).toBe("4 of 6");
  await expect.poll(() => inView(screen.container, "s23")).toBe(true);
});

test("segments that add matches keep the reader's position and say nothing", async () => {
  const screen = await render(<Harness search segments={long.slice(0, 30)} />);
  await userEvent.type(
    screen.getByRole("searchbox", { name: "Search transcript" }),
    "regional",
  );
  await userEvent.keyboard("{Enter}{Enter}");
  await expect.poll(announcerText).toBe("3 of 5");
  await screen.rerender(<Harness search segments={long} />);
  await expect
    .element(screen.getByText("3 of 6", { exact: true }))
    .toBeInTheDocument();
  expect(announcerText()).toBe("3 of 5");
});

test("a controlled query renders its marks without the search field", async () => {
  const screen = await render(<Harness query="travel" />);
  expect(screen.container.querySelectorAll("mark")).toHaveLength(1);
  expect(screen.container.querySelector("mark")?.textContent).toBe("travel");
});

test("a match after a character whose lower case is longer is highlighted exactly", async () => {
  const screen = await render(
    <Harness
      query="meeting"
      segments={[
        { id: "t", start: 0, speaker: "ana", text: "İstanbul meeting notes" },
      ]}
    />,
  );
  expect(screen.container.querySelector("mark")?.textContent).toBe("meeting");
});

test("match labels are overridable", async () => {
  const screen = await render(
    <Transcript aria-label="Transcript" segments={segs}>
      <TranscriptSearch
        label="Find"
        matchLabel={(i, n) => `Match ${i}/${n}`}
        noMatchesLabel="Nothing found"
      />
      <TranscriptList />
    </Transcript>,
  );
  const input = screen.getByRole("searchbox", { name: "Find" });
  await userEvent.type(input, "budget");
  await expect.poll(announcerText).toBe("Match 1/2");
  await userEvent.clear(input);
  await userEvent.type(input, "zebra");
  await expect.poll(announcerText).toBe("Nothing found");
});

// ── notes ─────────────────────────────────────────────────────────────────────────────────

/** Out of order on purpose: one before the first turn, one inside s1, one marked after the last. */
const NOTES: TranscriptNote[] = [
  { id: "n2", time: 110, text: "Send the deck", marked: true },
  { id: "n1", time: 20, text: "Ask about travel costs" },
  { id: "n0", time: -1, text: "Started late" },
];

const noteRows = (root: Element) => [
  ...root.querySelectorAll<HTMLElement>('[data-slot="transcript-note"]'),
];

/** Each listitem's segment id, or `note:<text>` for a note, in DOM order. */
const order = (root: Element) =>
  [...root.querySelectorAll<HTMLElement>('[role="listitem"]')].map((row) =>
    row.dataset.slot === "transcript-note"
      ? `note:${row.querySelector('[data-slot="transcript-note-text"]')!.textContent}`
      : row.dataset.messageId,
  );

test("notes sit among the turns in time order, as named listitems with no speaker", async () => {
  const screen = await render(<Harness notes={NOTES} noteLabel="Your note:" />);
  expect(order(screen.container)).toEqual([
    "note:Started late",
    "s0",
    "s1",
    "note:Ask about travel costs",
    "s2",
    "s3",
    "s4",
    "s5",
    "note:Send the deck",
  ]);
  expect(screen.getByRole("listitem").all()).toHaveLength(
    segs.length + NOTES.length,
  );
  await expect
    .element(
      screen.getByRole("listitem", {
        name: "Your note: Ask about travel costs",
      }),
    )
    .toBeInTheDocument();
  await expect
    .element(
      screen.getByRole("listitem", {
        name: "Marked moment Your note: Send the deck",
      }),
    )
    .toBeInTheDocument();
  for (const row of noteRows(screen.container)) {
    expect(row.hasAttribute("data-message-id")).toBe(false);
    expect(
      row.querySelector('[data-slot="transcript-speaker-dot"]'),
    ).toBeNull();
  }
  await expectNoA11yViolations(screen.container);
});

test("a marked note shows a star in the warning ink instead of the pen", async () => {
  const screen = await render(<Harness notes={NOTES} />);
  const [, , marked] = noteRows(screen.container);
  expect(marked!.hasAttribute("data-marked")).toBe(true);
  const star = marked!.querySelector('[data-slot="transcript-note-mark"]')!;
  expect(star.classList).toContain("text-warning-text");
  expect(star.getAttribute("aria-hidden")).toBe("true");
  const plain = noteRows(screen.container)[1]!;
  expect(plain.hasAttribute("data-marked")).toBe(false);
  expect(plain.querySelector('[data-slot="transcript-note-mark"]')).toBeNull();
  // The default label.
  expect(plain.textContent).toContain("Note: Ask about travel costs");
});

test("a note is never current: the turn around its time keeps aria-current and 'Now playing'", async () => {
  const screen = await render(<Harness notes={NOTES} currentTime={20} />);
  const current = screen.container.querySelectorAll('[aria-current="true"]');
  expect(current).toHaveLength(1);
  expect(current[0]!.getAttribute("data-message-id")).toBe("s1");
  expect(
    screen.container.querySelectorAll('[data-slot="transcript-now-playing"]'),
  ).toHaveLength(1);
  await screen.rerender(<Harness notes={NOTES} currentTime={200} />);
  expect(
    screen.container
      .querySelector('[aria-current="true"]')
      ?.getAttribute("data-message-id"),
  ).toBe("s5");
});

test("a note's time seeks to the note when onSeek is set, and is plain text without it", async () => {
  const onSeek = vi.fn();
  const screen = await render(<Harness notes={NOTES} onSeek={onSeek} />);
  await screen.getByRole("button", { name: "Play from 0:20" }).click();
  expect(onSeek).toHaveBeenCalledWith(20);
  await screen.rerender(<Harness notes={NOTES} />);
  expect(screen.container.querySelector("button")).toBeNull();
  expect(noteRows(screen.container)[1]!.textContent).toContain("0:20");
});

test("search matches speech only, never a note's text", async () => {
  const screen = await render(<Harness notes={NOTES} query="travel" />);
  const marks = screen.container.querySelectorAll("mark");
  expect(marks).toHaveLength(1);
  expect(marks[0]!.closest('[data-slot="transcript-segment"]')).not.toBeNull();
  for (const row of noteRows(screen.container)) {
    expect(row.querySelector("mark")).toBeNull();
  }
});

test("notes follow progressive mounting: each mounts with the turn before it", async () => {
  // No idle callback ever fires, so only the first batch and what currentTime needs are mounted.
  const idle = vi
    .spyOn(window, "requestIdleCallback")
    .mockImplementation(() => 0);
  try {
    const screen = await render(
      <Harness notes={NOTES} batchSize={2} currentTime={0} />,
    );
    await frames();
    expect(order(screen.container)).toEqual([
      "note:Started late",
      "s0",
      "s1",
      "note:Ask about travel costs",
    ]);
    // Mounting the last turn (it becomes current) brings the note after it.
    await screen.rerender(
      <Harness notes={NOTES} batchSize={2} currentTime={200} />,
    );
    expect(order(screen.container)).toHaveLength(segs.length + NOTES.length);
    expect(order(screen.container).at(-1)).toBe("note:Send the deck");
  } finally {
    idle.mockRestore();
  }
});

test("a segment id and a note id that look alike never collide", async () => {
  const segments = segs.map((s, i) => (i === 1 ? { ...s, id: "note:x" } : s));
  const notes = [{ id: "x", time: 13, text: "Same-looking id" }];
  const screen = await render(<Harness segments={segments} notes={notes} />);
  expect(order(screen.container).slice(0, 4)).toEqual([
    "s0",
    "note:x",
    "note:Same-looking id",
    "s2",
  ]);
  await screen.rerender(
    <Harness
      segments={segments}
      notes={[...notes, { ...notes[0]!, id: "y", time: 1 }]}
    />,
  );
  expect(order(screen.container).slice(0, 5)).toEqual([
    "s0",
    "note:Same-looking id",
    "note:x",
    "note:Same-looking id",
    "s2",
  ]);
});

test("no notes, no change: no note rows and one listitem per segment", async () => {
  const screen = await render(<Harness notes={[]} />);
  expect(noteRows(screen.container)).toHaveLength(0);
  expect(screen.getByRole("listitem").all()).toHaveLength(segs.length);
});

test("notes with no segments leave the empty state", async () => {
  const screen = await render(<Harness segments={[]} notes={NOTES} />);
  await expect
    .element(screen.getByText("No transcript yet"))
    .toBeInTheDocument();
  expect(noteRows(screen.container)).toHaveLength(0);
});

test("follow centres the current turn with notes among the rows", async () => {
  const many = makeSegments(40);
  const notes = many.map((s, i) => ({
    id: `n${i}`,
    time: s.start + 1,
    text: `Note ${i}`,
    marked: i % 3 === 0,
  }));
  const screen = await render(
    <Harness segments={many} notes={notes} currentTime={0} />,
  );
  await screen.rerender(
    <Harness segments={many} notes={notes} currentTime={many[30]!.start + 2} />,
  );
  await expect.poll(() => inView(screen.container, "s30")).toBe(true);
  expect(
    screen.container
      .querySelector('[aria-current="true"]')
      ?.getAttribute("data-message-id"),
  ).toBe("s30");
});

// ── empty, loading ────────────────────────────────────────────────────────────────────────────

test("empty: the default copy, then a custom emptyState", async () => {
  const screen = await render(<Harness segments={[]} />);
  await expect
    .element(screen.getByText("No transcript yet"))
    .toBeInTheDocument();
  expect(screen.container.querySelector('[role="list"]')).toBeNull();
  await expectNoA11yViolations(screen.container);
  await screen.rerender(
    <Harness segments={[]} emptyState={<p>Recording has no speech</p>} />,
  );
  await expect
    .element(screen.getByText("Recording has no speech"))
    .toBeInTheDocument();
});

test("loading: skeleton rows, a busy list and one loading line", async () => {
  const screen = await render(<Harness segments={[]} loading />);
  const busy = screen.container.querySelector('[aria-busy="true"]');
  expect(busy).not.toBeNull();
  expect(
    screen.container.querySelectorAll('[data-slot="skeleton"]').length,
  ).toBeGreaterThan(0);
  await expect
    .element(screen.getByText("Loading transcript…"))
    .toBeInTheDocument();
  expect(screen.container.textContent).not.toContain("No transcript yet");
  await expectNoA11yViolations(screen.container);
});

// ── performance ──────────────────────────────────────────────────────────────────────────────

test("2,000 segments: a currentTime update costs under 16 ms", async () => {
  const many = makeSegments(2000);
  const onSeek = () => {};
  const screen = await render(
    <Harness segments={many} currentTime={0} onSeek={onSeek} />,
  );
  await frames();
  const samples: number[] = [];
  // Ticks at 4 Hz, the rate a media element reports `timeupdate`, crossing many segments.
  for (let t = 0.25; t < 200; t += 3.3) {
    const t0 = performance.now();
    await screen.rerender(
      <Harness segments={many} currentTime={t} onSeek={onSeek} />,
    );
    samples.push(performance.now() - t0);
  }
  samples.sort((a, b) => a - b);
  const median = samples[Math.floor(samples.length / 2)]!;
  expect(median, `median ${median.toFixed(2)} ms`).toBeLessThan(16);
});

test("speakerNameMaxLength: a speaker's name is never cut; past the limit it doesn't save", async () => {
  const onSpeakerRename = vi.fn();
  const screen = await render(
    <Harness onSpeakerRename={onSpeakerRename} speakerNameMaxLength={5} />,
  );
  const names = screen.getByRole("button", { name: /Speaker name/ });
  await userEvent.click(names.first());
  const field = screen.getByRole("textbox", { name: "Speaker name" });
  await expect.element(field).not.toHaveAttribute("maxlength");
  await userEvent.clear(field);
  await userEvent.type(field, "Anastasia{Enter}");
  expect(onSpeakerRename).not.toHaveBeenCalled();
  await expect.element(field).toHaveValue("Anastasia");
  await userEvent.clear(field);
  await userEvent.type(field, "Anna{Enter}");
  expect(onSpeakerRename).toHaveBeenCalledWith("ana", "Anna");
});

// ── current word ──────────────────────────────────────────────────────────────────────────────

/** Two segments with word timings: "Thanks for joining." 0–1.5 s, "Good morning everyone." 12–14 s. */
function wordSegments(): TranscriptSegment[] {
  return [
    {
      id: "w0",
      start: 0,
      end: 12,
      speaker: "ana",
      text: "Thanks for joining.",
      words: [
        { start: 0, end: 0.4, text: "Thanks" },
        { start: 0.5, end: 0.7, text: "for" },
        { start: 0.8, end: 1.5, text: "joining." },
      ],
    },
    {
      id: "w1",
      start: 12,
      speaker: "raj",
      text: "Good morning everyone.",
      words: [
        { start: 12, end: 12.3, text: "Good" },
        { start: 12.4, end: 12.9, text: "morning" },
        { start: 13, end: 14, text: "everyone." },
      ],
    },
  ];
}

const currentWord = (root: Element) =>
  root.querySelector<HTMLElement>('[data-slot="transcript-current-word"]');

test("the word playing in the current line is highlighted, and only that one", async () => {
  const screen = await render(
    <Harness
      segments={wordSegments()}
      currentTime={0}
      currentWordTime={0.55}
    />,
  );
  await expect
    .poll(() => currentWord(screen.container)?.textContent)
    .toBe("for");
  expect(screen.container.querySelectorAll("mark")).toHaveLength(1);
  expect(
    currentWord(screen.container)!.closest('[data-message-id="w0"]'),
  ).not.toBeNull();
  // A highlight in the mark ink, never an underline.
  expect(currentWord(screen.container)!.className).toContain("bg-mark");
  expect(
    getComputedStyle(currentWord(screen.container)!).textDecorationLine,
  ).toBe("none");
  // The words read as the line does.
  expect(
    rowOf(screen.container, "w0").querySelector(
      '[data-slot="transcript-text"]',
    )!.textContent,
  ).toBe("Thanks for joining.");

  // Between two words the earlier one stays marked.
  await screen.rerender(
    <Harness
      segments={wordSegments()}
      currentTime={0}
      currentWordTime={0.75}
    />,
  );
  await expect
    .poll(() => currentWord(screen.container)?.textContent)
    .toBe("for");

  // A pause after the line's last word: none is marked, though the line is still current.
  await screen.rerender(
    <Harness segments={wordSegments()} currentTime={0} currentWordTime={10} />,
  );
  await expect.poll(() => currentWord(screen.container)).toBeNull();

  // The next line: its word, and the first line keeps none.
  await screen.rerender(
    <Harness
      segments={wordSegments()}
      currentTime={12}
      currentWordTime={12.5}
    />,
  );
  await expect
    .poll(() => currentWord(screen.container)?.textContent)
    .toBe("morning");
  expect(
    currentWord(screen.container)!.closest('[data-message-id="w1"]'),
  ).not.toBeNull();
  await expectNoA11yViolations(screen.container);
});

test("a search shows the line's text with its matches, not the word highlight", async () => {
  const screen = await render(
    <Harness
      search
      segments={wordSegments()}
      currentTime={0}
      currentWordTime={0.55}
    />,
  );
  await userEvent.type(
    screen.getByRole("searchbox", { name: "Search transcript" }),
    "joining",
  );
  await expect.poll(() => currentWord(screen.container)).toBeNull();
  await expect
    .poll(() => screen.container.querySelector("mark")?.textContent)
    .toBe("joining");
});

test("the words never rewrite the line: its own spacing, punctuation and script stay", async () => {
  const segments: TranscriptSegment[] = [
    {
      id: "z0",
      start: 0,
      end: 5,
      speaker: "ana",
      text: "你好世界。",
      words: [
        { start: 0, end: 1, text: "你好" },
        { start: 1, end: 2, text: "世界" },
        { start: 2, end: 2.2, text: "。" },
      ],
    },
    {
      id: "z1",
      start: 5,
      speaker: "raj",
      text: "Yes — of course.",
      words: [
        { start: 5, end: 5.4, text: "Yes" },
        { start: 5.5, end: 5.8, text: "of" },
        { start: 5.9, end: 6.4, text: "course." },
      ],
    },
  ];
  const textOf = (id: string, root: Element) =>
    rowOf(root, id).querySelector('[data-slot="transcript-text"]')!.textContent;
  const screen = await render(
    <Harness segments={segments} currentTime={0} currentWordTime={1.5} />,
  );
  await expect
    .poll(() => currentWord(screen.container)?.textContent)
    .toBe("世界");
  expect(textOf("z0", screen.container)).toBe("你好世界。");
  await screen.rerender(
    <Harness segments={segments} currentTime={5} currentWordTime={5.6} />,
  );
  await expect
    .poll(() => currentWord(screen.container)?.textContent)
    .toBe("of");
  expect(textOf("z1", screen.container)).toBe("Yes — of course.");
});

test("words that don't match the text leave it unmarked rather than rewritten", async () => {
  const segments: TranscriptSegment[] = [
    {
      id: "m0",
      start: 0,
      speaker: "ana",
      text: "Thanks everyone.",
      words: [{ start: 0, end: 1, text: "Hello" }],
    },
  ];
  const screen = await render(
    <Harness segments={segments} currentTime={0} currentWordTime={0.5} />,
  );
  await expect
    .poll(() => rowOf(screen.container, "m0").textContent)
    .toContain("Thanks everyone.");
  expect(currentWord(screen.container)).toBeNull();
});
