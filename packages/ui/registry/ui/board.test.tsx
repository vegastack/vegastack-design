import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
import geometryCss from "../../test/geometry.css?inline";
import { Board, BoardLane, type BoardColumn, type BoardProps } from "./board";
import { BoardCard } from "./board-card";
import { useTruncationFocusable } from "./truncated-text";

interface Deal {
  id: string;
  name: string;
}

function makeColumns(): BoardColumn<Deal>[] {
  return [
    {
      id: "lead",
      title: "Lead",
      items: [
        { id: "d1", name: "Acme" },
        { id: "d2", name: "Globex" },
      ],
    },
    { id: "won", title: "Won", items: [{ id: "d3", name: "Initech" }] },
    {
      id: "parked",
      title: "Parked",
      items: [],
      droppable: false,
      lockedReason: "Closed deals only move by automation",
    },
  ];
}

function applyMove(
  prev: BoardColumn<Deal>[],
  id: string,
  container: string,
  index: number,
): BoardColumn<Deal>[] {
  const moved = prev.flatMap((c) => c.items).find((d) => d.id === id)!;
  return prev.map((column) => {
    const without = column.items.filter((d) => d.id !== id);
    if (column.id !== container) return { ...column, items: without };
    const next = [...without];
    next.splice(index, 0, moved);
    return { ...column, items: next };
  });
}

function Controlled({
  onMove,
  gate,
  initial,
  ...props
}: {
  onMove?: (id: string, container: string, index: number) => void;
  gate?: () => Promise<void>;
  initial?: BoardColumn<Deal>[];
} & Partial<BoardProps<Deal>>) {
  const [columns, setColumns] = React.useState<BoardColumn<Deal>[]>(
    initial ?? makeColumns(),
  );
  return (
    <Board<Deal>
      aria-label="Deals"
      height="24rem"
      columns={columns}
      getItemId={(deal) => deal.id}
      getItemLabel={(deal) => deal.name}
      renderCard={(deal) => <span>{deal.name}</span>}
      onMove={(move) => {
        onMove?.(move.id, move.to.container, move.to.index);
        if (gate) return gate();
        setColumns((prev) =>
          applyMove(prev, move.id, move.to.container, move.to.index),
        );
      }}
      {...props}
    />
  );
}

function laneCards(columnId: string): string[] {
  return Array.from(
    document.querySelectorAll<HTMLElement>(
      `[data-column="${columnId}"] [data-slot="board-card"]`,
    ),
  ).map((el) => el.dataset.boardCardId ?? "");
}

function surface(id: string): HTMLElement {
  return document.querySelector<HTMLElement>(
    `[data-board-card-id="${id}"] [data-slot="board-card-surface"]`,
  )!;
}

/** Click through the DOM: this suite loads no CSS, so elements have no box to hit. */
async function press(locator: ReturnType<typeof page.getByRole>) {
  await expect.element(locator).toBeInTheDocument();
  (locator.element() as HTMLElement).click();
}

function announcement(): string {
  return Array.from(document.querySelectorAll('[role="status"]'))
    .map((node) => node.textContent ?? "")
    .join(" ");
}

/** A desktop-width board: its lanes stand side by side. The browser lane's default viewport is a
 * phone's, where they are swiped past. */
async function onDesktop() {
  await page.viewport(1280, 800);
  onTestFinished(() => page.viewport(414, 896));
}

test("roving focus: one tab stop, ArrowDown within a lane, ArrowRight across", async () => {
  await render(<Controlled />);
  const tabbable = document.querySelectorAll(
    '[data-slot="board-card-surface"][tabindex="0"]',
  );
  expect(tabbable).toHaveLength(1);
  surface("d1").focus();
  await userEvent.keyboard("{ArrowDown}");
  expect(document.activeElement).toBe(surface("d2"));
  await userEvent.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(surface("d3"));
});

test("Space picks up, arrows move a ghost, Space drops — one onMove on the drop", async () => {
  const onMove = vi.fn();
  await render(<Controlled onMove={onMove} />);
  surface("d1").focus();
  await userEvent.keyboard(" ");
  expect(announcement()).toContain("Picked up Acme");
  await userEvent.keyboard("{ArrowDown}");
  expect(laneCards("lead")).toEqual(["d2", "d1"]);
  expect(onMove).not.toHaveBeenCalled();
  await userEvent.keyboard("{ArrowRight}");
  expect(laneCards("won")).toContain("d1");
  expect(document.activeElement).toBe(surface("d1"));
  await userEvent.keyboard(" ");
  expect(onMove).toHaveBeenCalledTimes(1);
  expect(onMove).toHaveBeenCalledWith("d1", "won", 1);
  expect(laneCards("won")).toEqual(["d3", "d1"]);
  await expect.poll(() => document.activeElement).toBe(surface("d1"));
});

test("Escape cancels a keyboard move and puts the card back", async () => {
  const onMove = vi.fn();
  await render(<Controlled onMove={onMove} />);
  surface("d1").focus();
  await userEvent.keyboard(" ");
  await userEvent.keyboard("{ArrowRight}");
  await userEvent.keyboard("{Escape}");
  expect(onMove).not.toHaveBeenCalled();
  expect(laneCards("lead")).toEqual(["d1", "d2"]);
  expect(announcement()).toContain("Move cancelled");
});

test("a keyboard move skips a lane that refuses cards", async () => {
  const onMove = vi.fn();
  await render(<Controlled onMove={onMove} />);
  surface("d3").focus();
  await userEvent.keyboard(" ");
  await userEvent.keyboard("{ArrowRight}");
  expect(laneCards("parked")).toEqual([]);
  expect(laneCards("won")).toEqual(["d3"]);
});

test("moves are optimistic; a rejection snaps back, announces and stops pending", async () => {
  let reject!: (e?: unknown) => void;
  const gate = () =>
    new Promise<void>((_, rej) => {
      reject = rej;
    });
  await render(<Controlled gate={gate} />);
  surface("d1").focus();
  await userEvent.keyboard(" ");
  await userEvent.keyboard("{ArrowRight}");
  await userEvent.keyboard(" ");
  // Optimistic: the card is in its new lane while the server decides.
  expect(laneCards("won")).toContain("d1");
  const moved = document.querySelector<HTMLElement>(
    '[data-board-card-id="d1"]',
  )!;
  expect(moved.hasAttribute("data-drag-pending")).toBe(true);
  reject(new Error("stage gate"));
  await expect.poll(() => laneCards("lead")).toEqual(["d1", "d2"]);
  expect(announcement()).toContain("Move rejected");
});

test("lane counts move with an optimistic move and snap back with a rejection", async () => {
  await onDesktop();
  let reject!: (e?: unknown) => void;
  const gate = () =>
    new Promise<void>((_, rej) => {
      reject = rej;
    });
  const initial = makeColumns().map((column) =>
    column.id === "lead"
      ? { ...column, count: 14 }
      : column.id === "won"
        ? { ...column, count: 3 }
        : column,
  );
  await render(<Controlled gate={gate} initial={initial} />);
  const counts = () =>
    ["lead", "won", "parked"].map(
      (id) =>
        document.querySelector(
          `[data-column="${id}"] [data-slot="board-column-count"]`,
        )?.textContent,
    );
  expect(counts()).toEqual(["14", "3", "0"]);
  surface("d1").focus();
  await userEvent.keyboard(" ");
  // A position is spoken out of the whole lane, not of the cards loaded so far.
  expect(announcement()).toContain("position 1 of 14");
  await userEvent.keyboard("{ArrowRight}");
  expect(announcement()).toContain("of 4");
  await userEvent.keyboard(" ");
  expect(announcement()).toContain("of 4");
  // The counts travel with the card while the host decides, in the lane's name too.
  expect(counts()).toEqual(["13", "4", "0"]);
  await expect
    .element(page.getByRole("region", { name: "Won, 4 cards" }))
    .toBeInTheDocument();
  reject(new Error("stage gate"));
  await expect.poll(counts).toEqual(["14", "3", "0"]);
});

test("Enter activates a button card", async () => {
  const onCardActivate = vi.fn();
  await render(<Controlled onCardActivate={onCardActivate} />);
  surface("d1").focus();
  await userEvent.keyboard("{Enter}");
  expect(onCardActivate).toHaveBeenCalledWith(
    { id: "d1", name: "Acme" },
    expect.anything(),
  );
});

test("a lane's loadMore auto-loads when its foot scrolls into view, with skeleton cards and no button", async () => {
  const onLoadMore = vi.fn();
  const columns = makeColumns();
  columns[0] = { ...columns[0]!, loadMore: { hasMore: true, onLoadMore } };
  const screen = await render(<Controlled initial={columns} />);
  await expect.poll(() => onLoadMore.mock.calls.length).toBe(1);
  expect(
    screen.container.querySelector('[data-slot="load-more"] button'),
  ).toBeNull();
  const loading = makeColumns();
  loading[0] = {
    ...loading[0]!,
    loadMore: { hasMore: true, loading: true, onLoadMore },
  };
  const next = await render(<Controlled initial={loading} />);
  expect(
    next.container.querySelector('[data-slot="board-column-skeleton"]'),
  ).not.toBeNull();
});

test("readOnly removes every move but keeps a card's own actions", async () => {
  await render(
    <Controlled
      readOnly
      getItemActions={() => [{ label: "Open", onSelect: () => {} }]}
    />,
  );
  surface("d1").focus();
  await userEvent.keyboard(" ");
  expect(announcement()).not.toContain("Picked up");
  await userEvent.keyboard("m");
  await expect
    .element(page.getByRole("menuitem", { name: "Open" }))
    .toBeInTheDocument();
  expect(page.getByRole("menuitem", { name: /Move/ }).elements()).toHaveLength(
    0,
  );
});

test("cards turn the ambient truncation focus off (one tab stop per card)", async () => {
  let focusable: boolean | undefined;
  function Probe() {
    focusable = useTruncationFocusable();
    return null;
  }
  await render(<Controlled renderCard={() => <Probe />} />);
  expect(focusable).toBe(false);
});

test("canMoveItem locks one card: no pointer drag, no Space pick-up, still opens", async () => {
  const onCardActivate = vi.fn();
  const onMove = vi.fn();
  const screen = await render(
    <Controlled
      onMove={onMove}
      onCardActivate={onCardActivate}
      canMoveItem={(deal) => deal.id !== "d1"}
      getItemActions={() => [{ label: "Open", onSelect: () => {} }]}
    />,
  );
  const locked = document.querySelector<HTMLElement>(
    '[data-board-card-id="d1"]',
  )!;
  const free = document.querySelector<HTMLElement>(
    '[data-board-card-id="d2"]',
  )!;
  // Pointer: the default cursor and no drag source; the movable card keeps both.
  expect(locked.hasAttribute("data-move-locked")).toBe(true);
  expect(locked.className).not.toContain("cursor-grab");
  expect(free.className).toContain("cursor-grab");
  expect(free.hasAttribute("data-move-locked")).toBe(false);
  // A11y: no "draggable" role description on the locked card only.
  expect(surface("d1").getAttribute("aria-roledescription")).toBeNull();
  expect(surface("d2").getAttribute("aria-roledescription")).toBe(
    "Draggable card",
  );
  // Keyboard: Space does not lift it, and the arrows only browse.
  surface("d1").focus();
  await userEvent.keyboard(" ");
  expect(announcement()).not.toContain("Picked up");
  expect(surface("d1").getAttribute("aria-pressed")).toBe("false");
  await userEvent.keyboard("{ArrowDown}");
  expect(document.activeElement).toBe(surface("d2"));
  expect(onMove).not.toHaveBeenCalled();
  expect(laneCards("lead")).toEqual(["d1", "d2"]);
  // It still opens and keeps its menu.
  surface("d1").focus();
  await userEvent.keyboard("{Enter}");
  expect(onCardActivate).toHaveBeenCalledWith(
    { id: "d1", name: "Acme" },
    expect.anything(),
  );
  await userEvent.keyboard("m");
  await expect
    .element(page.getByRole("menuitem", { name: "Open" }))
    .toBeInTheDocument();
  await userEvent.keyboard("{Escape}");
  // The other cards still move around it.
  surface("d2").focus();
  await userEvent.keyboard(" {ArrowUp} ");
  expect(onMove).toHaveBeenCalledWith("d2", "lead", 0);
});

test("revoking a lifted card cancels drop and pending moves serialize later lifts", async () => {
  const onMove = vi.fn();
  const screen = await render(
    <Controlled onMove={onMove} canMoveItem={() => true} />,
  );
  surface("d1").focus();
  await userEvent.keyboard(" {ArrowRight}");
  await screen.rerender(
    <Controlled onMove={onMove} canMoveItem={() => false} />,
  );
  await userEvent.keyboard(" ");
  expect(onMove).not.toHaveBeenCalled();
  expect(laneCards("lead")).toEqual(["d1", "d2"]);
  let reject!: (error: Error) => void;
  await screen.rerender(
    <Controlled
      onMove={onMove}
      gate={() =>
        new Promise((_, fail) => {
          reject = fail;
        })
      }
    />,
  );
  surface("d1").focus();
  await userEvent.keyboard(" {ArrowRight} ");
  expect(onMove).toHaveBeenCalledTimes(1);
  surface("d2").focus();
  await userEvent.keyboard(" {ArrowRight} ");
  expect(onMove).toHaveBeenCalledTimes(1);
  reject(new Error("refused"));
  await expect.poll(() => laneCards("lead")).toEqual(["d1", "d2"]);
});

test('laneOrder="sorted" with `placeFor`: a card moved to another lane stands where the sort puts it', async () => {
  const onMove = vi.fn();
  await render(
    <Controlled onMove={onMove} laneOrder="sorted" placeFor={() => 1} />,
  );
  // First in its own lane: without `placeFor` it would arrive first here too.
  surface("d1").focus();
  await userEvent.keyboard(" {ArrowRight} ");
  await expect.poll(() => onMove.mock.calls).toEqual([["d1", "won", 1]]);
  expect(laneCards("won")).toEqual(["d3", "d1"]);
});

test('laneOrder="sorted": a card keeps its place in its own lane, by keyboard and by pointer, and still moves to another', async () => {
  const onMove = vi.fn();
  const screen = await render(
    <Controlled
      onMove={onMove}
      laneOrder="sorted"
      initial={makeColumns().map((column) =>
        column.id === "won" ? { ...column, items: [] } : column,
      )}
    />,
  );
  surface("d1").focus();
  await userEvent.keyboard(" {ArrowDown} ");
  expect(laneCards("lead")).toEqual(["d1", "d2"]);
  expect(onMove).not.toHaveBeenCalled();

  // Dragged below the lane's last card: the gap stays where the card came from.
  const lane = screen.container.querySelector('[data-board-lane="lead"]')!;
  const hit = vi.spyOn(document, "elementFromPoint").mockReturnValue(lane);
  const pointer = (type: string, target: EventTarget, y: number) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        pointerId: 78,
        pointerType: "mouse",
        button: 0,
        clientX: 10,
        clientY: y,
      }),
    );
  try {
    pointer("pointerdown", surface("d1"), 10);
    pointer("pointermove", window, 5000);
    // The gap follows the pointer from the next frame on.
    await new Promise((done) =>
      requestAnimationFrame(() => requestAnimationFrame(done)),
    );
    await expect
      .poll(
        () =>
          lane.querySelector('[data-slot="board-card-placeholder"]')
            ?.nextElementSibling?.textContent ?? "",
      )
      .toContain(surface("d2").textContent);
    pointer("pointerup", window, 5000);
    await expect
      .poll(() =>
        screen.container.querySelector('[data-slot="board-drag-overlay"]'),
      )
      .toBeNull();
    expect(onMove).not.toHaveBeenCalled();
    expect(announcement()).toMatch(/stays in/);
  } finally {
    hit.mockRestore();
  }

  // There and back again: through an empty lane, the second card is the second card still.
  surface("d2").focus();
  await userEvent.keyboard(" {ArrowRight}{ArrowRight}{ArrowLeft}{ArrowLeft}");
  expect(laneCards("lead")).toEqual(["d1", "d2"]);
  await userEvent.keyboard(" ");
  await expect.poll(announcement).toMatch(/stays in/);
  expect(laneCards("lead")).toEqual(["d1", "d2"]);
  expect(onMove).not.toHaveBeenCalled();
  surface("d1").focus();
  await userEvent.keyboard(" {ArrowRight} ");
  expect(onMove).toHaveBeenCalledTimes(1);
  // The sort places it, so no position is promised.
  await expect.poll(announcement).toMatch(/^(?!.*position).*Moved/);
});

test("pointer drop rechecks permission after its settling animation", async () => {
  const onMove = vi.fn();
  const screen = await render(
    <Controlled onMove={onMove} canMoveItem={() => true} />,
  );
  const destination = screen.container.querySelector(
    '[data-board-lane="won"]',
  )!;
  const hit = vi
    .spyOn(document, "elementFromPoint")
    .mockReturnValue(destination);
  const pointer = (type: string, target: EventTarget, x: number) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        pointerId: 77,
        pointerType: "mouse",
        button: 0,
        clientX: x,
        clientY: 10,
      }),
    );
  try {
    pointer("pointerdown", surface("d1"), 10);
    pointer("pointermove", window, 40);
    await expect
      .poll(() =>
        screen.container.querySelector('[data-slot="board-drag-overlay"]'),
      )
      .not.toBeNull();
    await expect
      .poll(() =>
        destination.querySelector('[data-slot="board-card-placeholder"]'),
      )
      .not.toBeNull();
    pointer("pointerup", window, 40);
    await screen.rerender(
      <Controlled onMove={onMove} canMoveItem={() => false} />,
    );
    // The drop is decided when the lifted card has settled, however long that takes here.
    await expect
      .poll(() =>
        screen.container.querySelector('[data-slot="board-drag-overlay"]'),
      )
      .toBeNull();
    expect(onMove).not.toHaveBeenCalled();
    expect(laneCards("lead")).toEqual(["d1", "d2"]);
  } finally {
    hit.mockRestore();
  }
});

test("a card in a droppable:false lane can be lifted, reordered and moved out by keyboard", async () => {
  const onMove = vi.fn();
  const initial = makeColumns().map((column) =>
    column.id === "parked"
      ? {
          ...column,
          items: [
            { id: "p1", name: "Umbrella" },
            { id: "p2", name: "Hooli" },
          ],
        }
      : column,
  );
  await render(<Controlled onMove={onMove} initial={initial} />);
  surface("p2").focus();
  await userEvent.keyboard(" ");
  expect(announcement()).not.toContain("Move cancelled");
  await userEvent.keyboard("{ArrowUp} ");
  expect(onMove).toHaveBeenLastCalledWith("p2", "parked", 0);
  await expect.poll(() => laneCards("parked")).toEqual(["p2", "p1"]);
  surface("p1").focus();
  await userEvent.keyboard(" {ArrowLeft} ");
  expect(onMove).toHaveBeenLastCalledWith("p1", "won", 1);
  await expect.poll(() => laneCards("won")).toEqual(["d3", "p1"]);
});

test("onCardOpen opens a link card in place on a plain click; a modified click and onCardActivate leave the link alone", async () => {
  const onCardOpen = vi.fn();
  const screen = await render(
    <Controlled
      getItemHref={(deal) => `#deal-${deal.id}`}
      onCardOpen={onCardOpen}
    />,
  );
  const link = surface("d1");
  expect(link.tagName).toBe("A");
  const plain = new MouseEvent("click", { bubbles: true, cancelable: true });
  link.dispatchEvent(plain);
  expect(plain.defaultPrevented).toBe(true);
  expect(onCardOpen).toHaveBeenCalledWith(
    { id: "d1", name: "Acme" },
    expect.anything(),
  );
  onCardOpen.mockClear();
  // Keep the test page where it is: the browser's own handling of the link is not under test.
  const keep = (event: Event) => event.preventDefault();
  document.addEventListener("click", keep);
  try {
    const modified = new MouseEvent("click", {
      bubbles: true,
      cancelable: true,
      metaKey: true,
    });
    link.dispatchEvent(modified);
    expect(onCardOpen).not.toHaveBeenCalled();
    // `onCardActivate` alone never takes a link card's click: the link navigates as before.
    const onCardActivate = vi.fn();
    await screen.rerender(
      <Controlled
        getItemHref={(deal) => `#deal-${deal.id}`}
        onCardActivate={onCardActivate}
      />,
    );
    const again = new MouseEvent("click", { bubbles: true, cancelable: true });
    let prevented: boolean | null = null;
    const read = (event: Event) => {
      prevented = event.defaultPrevented;
    };
    // Read before the page is kept in place (listeners run in the order they were added).
    document.removeEventListener("click", keep);
    document.addEventListener("click", read);
    document.addEventListener("click", keep);
    surface("d1").dispatchEvent(again);
    document.removeEventListener("click", read);
    expect(onCardActivate).not.toHaveBeenCalled();
    expect(prevented).toBe(false);
  } finally {
    document.removeEventListener("click", keep);
  }
});

test("a card's ⋯ menu mounts on demand and opens on the first press", async () => {
  const onOpen = vi.fn();
  const screen = await render(
    <Controlled getItemActions={() => [{ label: "Open", onSelect: onOpen }]} />,
  );
  const trigger = screen.getByRole("button", { name: "Actions for Acme" });
  await expect.element(trigger).toHaveAttribute("aria-haspopup", "menu");
  await press(trigger);
  await press(screen.getByRole("menuitem", { name: "Open" }));
  expect(onOpen).toHaveBeenCalled();
});

test("an untouched card menu opens from ↓ on its first item, and Enter picks it", async () => {
  const onOpen = vi.fn();
  const screen = await render(
    <Controlled
      getItemActions={() => [
        { label: "Open", onSelect: onOpen },
        { label: "Archive", onSelect: () => {} },
      ]}
    />,
  );
  const trigger = screen
    .getByRole("button", { name: "Actions for Acme" })
    .element() as HTMLElement;
  trigger.focus();
  await userEvent.keyboard("{ArrowDown}");
  await expect
    .poll(() => document.activeElement?.textContent)
    .toContain("Open");
  await userEvent.keyboard("{Enter}");
  expect(onOpen).toHaveBeenCalledOnce();
});

test("M on a card opens its untouched menu on the first item, and Enter picks it", async () => {
  const onOpen = vi.fn();
  await render(
    <Controlled
      getItemActions={() => [
        { label: "Open", onSelect: onOpen },
        { label: "Archive", onSelect: () => {} },
      ]}
    />,
  );
  await new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  );
  surface("d1").focus();
  await userEvent.keyboard("m");
  await expect
    .poll(() => document.activeElement?.textContent)
    .toContain("Open");
  await userEvent.keyboard("{Enter}");
  expect(onOpen).toHaveBeenCalledOnce();
});

function laneOrder(): string[] {
  return Array.from(
    document.querySelectorAll<HTMLElement>(
      '[data-slot="board-scroller"] > [data-slot="board-column"], [data-slot="board-scroller"] > [data-slot="board-column-collapsed"]',
    ),
  ).map((el) => el.dataset.boardLane ?? "");
}

const withEmpty = (): BoardColumn<Deal>[] => [
  { id: "none", title: "No stage", items: [], noValue: true },
  ...makeColumns().map((column) =>
    column.id === "parked"
      ? { ...column, droppable: true, lockedReason: undefined }
      : column,
  ),
  { id: "lost", title: "Lost", items: [] },
];

test('emptyLane="collapse": a lane a move empties stays on the board; a keyboard move reaches a waiting lane', async () => {
  const onMove = vi.fn();
  await render(
    <Controlled initial={withEmpty()} emptyLane="collapse" onMove={onMove} />,
  );
  // Won holds one card: move it right — into Parked, which waits in the hidden list.
  surface("d3").focus();
  await userEvent.keyboard(" ");
  await userEvent.keyboard("{ArrowRight}");
  // The ghost brings Parked onto the board while it is the target.
  await expect.poll(() => laneOrder()).toContain("parked");
  await userEvent.keyboard(" ");
  expect(onMove).toHaveBeenLastCalledWith("d3", "parked", 0);
  // Won is empty now, and stays (compact) rather than vanishing under the reader.
  await expect.poll(() => laneOrder()).toEqual(["lead", "won", "parked"]);
  expect(
    document.querySelector('[data-column="won"]')!.hasAttribute("data-compact"),
  ).toBe(true);
});

test('emptyLane="collapse": bringing a lane back moves focus into it', async () => {
  const screen = await render(
    <Controlled initial={withEmpty()} emptyLane="collapse" />,
  );
  const waiting = screen.getByRole("button", { name: /Lost/ });
  (waiting.element() as HTMLElement).focus();
  (waiting.element() as HTMLElement).click();
  await vi.waitFor(() =>
    expect(
      document.activeElement?.closest('[data-column="lost"]'),
    ).not.toBeNull(),
  );
});

test('emptyLane="collapse": bringing back a collapsed lane focuses its expand strip', async () => {
  const columns = withEmpty().map((column) =>
    column.id === "lost" ? { ...column, defaultCollapsed: true } : column,
  );
  const screen = await render(
    <Controlled initial={columns} emptyLane="collapse" />,
  );
  const waiting = screen.getByRole("button", { name: /Lost/ });
  (waiting.element() as HTMLElement).focus();
  (waiting.element() as HTMLElement).click();
  await vi.waitFor(() =>
    expect((document.activeElement as HTMLElement | null)?.dataset.slot).toBe(
      "board-column-collapsed",
    ),
  );
});

test("answering a card's ask never opens the card; a faded card still opens but takes no answer", async () => {
  await onDesktop();
  const onAnswer = vi.fn();
  const onCardActivate = vi.fn();
  await render(
    <Controlled
      onCardActivate={onCardActivate}
      renderCard={(deal: Deal) => (
        <BoardCard
          surface={false}
          title={deal.name}
          faded={deal.id === "d2"}
          ask={{
            text: `Approve ${deal.name}`,
            onOpen: () => onAnswer(deal.id),
          }}
        />
      )}
    />,
  );
  const answer = page.getByRole("button", { name: "Answer" }).first();
  await expect.element(answer).toHaveAccessibleDescription("Approve Acme");
  await press(answer);
  expect(onAnswer).toHaveBeenCalledExactlyOnceWith("d1");
  expect(onCardActivate).not.toHaveBeenCalled();
  const faded = document.querySelector<HTMLElement>(
    '[data-board-card-id="d2"] [data-slot="board-card-content"]',
  )!;
  expect(faded.inert).toBe(true);
  surface("d2").click();
  expect(onCardActivate).toHaveBeenCalledTimes(1);
});

test("a leading lane is never a place a card can move to", async () => {
  await onDesktop();
  const onMove = vi.fn();
  await render(
    <Controlled
      onMove={onMove}
      leading={
        <BoardLane name="Suggested" count={1} quiet>
          <BoardCard title="From a site walk" />
        </BoardLane>
      }
    />,
  );
  surface("d1").focus();
  await userEvent.keyboard(" {ArrowLeft} ");
  expect(onMove.mock.calls.every(([, lane]) => lane === "lead")).toBe(true);
  expect(laneCards("lead")).toContain("d1");
});

test("on a phone every lane keeps its name, count and controls in its own header", async () => {
  await render(
    <Controlled
      collapsible
      leading={
        <BoardLane name="Suggested" count={1} quiet>
          <BoardCard title="From a site walk" />
        </BoardLane>
      }
    />,
  );
  const lanes = [
    ...document.querySelectorAll<HTMLElement>("[data-board-lane]"),
  ];
  expect(lanes.length).toBeGreaterThan(1);
  for (const lane of lanes) {
    const head = lane.querySelector("[data-slot=board-column-header]")!;
    expect(
      head.querySelector("[data-slot=board-column-title]")!.textContent,
    ).toBeTruthy();
    expect(head.querySelector("button")).not.toBeNull();
  }
});

test("a phone's dots follow the lanes as they expand, collapse and finish loading; a folded lane's name says the summary it shows", async () => {
  const style = document.createElement("style");
  style.textContent = geometryCss;
  document.head.append(style);
  onTestFinished(() => style.remove());
  const board = (loading: boolean) => (
    <Controlled
      collapsible
      loading={loading}
      loadingLanes={4}
      initial={makeColumns()
        .slice(0, 2)
        .map((column) => ({
          ...column,
          defaultCollapsed: true,
          collapsedSummary: column.id === "won" ? "7 in January" : undefined,
        }))}
    />
  );
  const screen = await render(board(true));
  const dots = () =>
    document.querySelectorAll("[data-slot=board-dots] > *").length;
  await expect.poll(dots).toBe(4);
  // Two collapsed lanes fit: nothing to swipe past.
  await screen.rerender(board(false));
  await expect.poll(dots).toBe(0);
  const lanes = () =>
    document.querySelectorAll<HTMLElement>(
      "[data-slot=board-column-collapsed]",
    );
  // It reads what it shows ("Won, 7 in January"), not a count of the cards it has loaded.
  await expect
    .element(
      screen.getByRole("button", {
        name: /^Won, 7 in January\. Expand column/,
      }),
    )
    .toBeInTheDocument();
  lanes()[0]!.click();
  await expect.poll(() => lanes().length).toBe(1);
  lanes()[0]!.click();
  await expect.poll(dots).toBe(2);
});

test.each(["three", "five"])(
  "`openOnFirstCard` goes past the empty lanes to the first with cards, the whole of it in view: lane %s of five",
  async (full) => {
    const style = document.createElement("style");
    style.textContent = geometryCss;
    document.head.append(style);
    onTestFinished(() => style.remove());
    await render(
      <Board<Deal>
        openOnFirstCard
        height="24rem"
        onMove={() => {}}
        columns={["one", "two", "three", "four", "five"].map((id) => ({
          id,
          title: id,
          items: id === full ? [{ id: "acme", name: "Acme" }] : [],
        }))}
        getItemId={(deal) => deal.id}
        renderCard={(deal) => <span>{deal.name}</span>}
      />,
    );
    const area = document
      .querySelector("[data-slot=board-scroller]")!
      .getBoundingClientRect();
    const lane = document
      .querySelector(`[data-board-lane="${full}"]`)!
      .getBoundingClientRect();
    expect(lane.left).toBeGreaterThanOrEqual(area.left - 1);
    expect(lane.right).toBeLessThanOrEqual(area.right + 1);
  },
);

test("`openOnFirstCard` opens a phone's board on the first lane with cards, once, without taking focus", async () => {
  const style = document.createElement("style");
  style.textContent = geometryCss;
  document.head.append(style);
  onTestFinished(() => style.remove());
  const lanes = (full: string | null, loading = false) =>
    ["one", "two", "three"].map((id) => ({
      id,
      title: id,
      loading,
      items: id === full ? [{ id: `card-${id}`, name: "Acme" }] : [],
    }));
  const board = (columns: BoardColumn<Deal>[]) => (
    <>
      <input aria-label="Search" />
      <Board<Deal>
        openOnFirstCard
        height="24rem"
        onMove={() => {}}
        columns={columns}
        getItemId={(deal) => deal.id}
        renderCard={(deal) => <span>{deal.name}</span>}
      />
    </>
  );
  const screen = await render(board(lanes(null, true)));
  const search = screen.getByRole("textbox", { name: "Search" });
  (search.element() as HTMLElement).focus();
  const scroller = () =>
    document.querySelector<HTMLElement>("[data-slot=board-scroller]")!;
  const start = (id: string) =>
    Math.round(
      document
        .querySelector(`[data-board-lane="${id}"]`)!
        .getBoundingClientRect().left - scroller().getBoundingClientRect().left,
    );
  expect(scroller().scrollLeft).toBe(0);
  await screen.rerender(board(lanes("two")));
  expect(start("two")).toBe(0);
  await expect.element(search).toHaveFocus();
  // Once: where the person goes next is theirs, whatever the lanes hold then.
  scroller().scrollTo({ left: 0, behavior: "instant" });
  await screen.rerender(board(lanes("three")));
  expect(scroller().scrollLeft).toBe(0);
});

test("`openOnFirstCard` stops a wide screen's lane clear of the faded edge", async () => {
  const style = document.createElement("style");
  style.textContent = geometryCss;
  document.head.append(style);
  await page.viewport(1024, 768);
  onTestFinished(async () => {
    style.remove();
    await page.viewport(414, 896);
  });
  await render(
    <div style={{ width: 660 }}>
      <Board<Deal>
        openOnFirstCard
        height="24rem"
        onMove={() => {}}
        columns={["one", "two", "three", "four", "five", "six"].map((id) => ({
          id,
          title: id,
          items: id === "three" ? [{ id: "acme", name: "Acme" }] : [],
        }))}
        getItemId={(deal) => deal.id}
        renderCard={(deal) => <span>{deal.name}</span>}
      />
    </div>,
  );
  const left = (selector: string) =>
    document.querySelector(selector)!.getBoundingClientRect().left;
  expect(
    Math.round(
      left('[data-board-lane="three"]') - left("[data-slot=board-scroller]"),
    ),
  ).toBe(40);
});

test("an optimistic move ends at the host's first change: lists that come back to before the move (an undo) show as they are", async () => {
  const before = makeColumns();
  const after = applyMove(before, "d1", "won", 0);
  let resolve!: () => void;
  const board = (columns: BoardColumn<Deal>[]) => (
    <Board<Deal>
      aria-label="Deals"
      height="24rem"
      columns={columns}
      getItemId={(deal) => deal.id}
      getItemLabel={(deal) => deal.name}
      renderCard={(deal) => <span>{deal.name}</span>}
      onMove={() =>
        new Promise<void>((done) => {
          resolve = done;
        })
      }
    />
  );
  const screen = await render(board(before));
  surface("d1").focus();
  await userEvent.keyboard(" {ArrowRight} ");
  expect(laneCards("won")).toEqual(["d1", "d3"]);
  // The host applies the move, the save lands, then an undo puts the lists back.
  await screen.rerender(board(after));
  resolve();
  await expect.poll(() => laneCards("won")).toEqual(["d1", "d3"]);
  await screen.rerender(board(makeColumns()));
  await expect.poll(() => laneCards("lead")).toEqual(["d1", "d2"]);
  expect(laneCards("won")).toEqual(["d3"]);
  await expect
    .element(page.getByRole("region", { name: "Lead, 2 cards" }))
    .toBeInTheDocument();
});
