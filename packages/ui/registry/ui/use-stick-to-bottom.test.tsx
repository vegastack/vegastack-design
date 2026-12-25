/**
 * useStickToBottom — the chat thread's follow-the-newest behaviour over `MessageScroller` with the
 * engine's `autoScroll` off. Real Chromium geometry: every assertion measures the viewport.
 */
import "../../test/geometry.css";
import * as React from "react";
import { flushSync } from "react-dom";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "./message-scroller";
import { ComposerDock } from "./composer";
import { ThreadJumpToLatest } from "./thread-message";
import { isAtScrollBottom, useStickToBottom } from "./use-stick-to-bottom";

type Controls = {
  stream: (words: string) => void;
  send: () => void;
  shrink: () => void;
};

function Thread({ controls }: { controls: { current: Controls | null } }) {
  const [messages, setMessages] = React.useState(() =>
    Array.from({ length: 8 }, (_, i) => `Message ${i} ${"word ".repeat(30)}`),
  );
  const [live, setLive] = React.useState("");
  const [tall, setTall] = React.useState(true);
  controls.current = {
    stream: (words) => setLive((text) => text + words),
    send: () => setMessages((all) => [...all, `Sent ${all.length}`]),
    shrink: () => setTall(false),
  };
  const stick = useStickToBottom({ follow: messages.length });
  return (
    <MessageScrollerProvider defaultScrollPosition="end">
      <MessageScroller className="h-64 w-72">
        <MessageScrollerViewport ref={stick.attachViewport}>
          <MessageScrollerContent ref={stick.attachContent} className="p-3">
            {messages.map((text, i) => (
              <MessageScrollerItem key={i} messageId={`m${i}`}>
                {text}
              </MessageScrollerItem>
            ))}
            <MessageScrollerItem messageId="live">
              {tall ? <div className="h-24" /> : null}
              <p>{live}</p>
            </MessageScrollerItem>
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton
          direction="end"
          onClick={(event) => {
            event.preventDefault();
            stick.scrollToBottom({ behavior: "smooth" });
          }}
        />
      </MessageScroller>
    </MessageScrollerProvider>
  );
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function setup() {
  const controls: { current: Controls | null } = { current: null };
  const screen = await render(<Thread controls={controls} />);
  const viewport = screen.container.querySelector<HTMLElement>(
    '[data-slot="message-scroller-viewport"]',
  )!;
  const atBottom = () => isAtScrollBottom(viewport, 4);
  await expect.poll(atBottom).toBe(true);
  // Items lay out at an estimated height until first seen (`content-visibility: auto`): read the
  // thread once, top to bottom, so a later scroll measures real heights, as a reader's would.
  const jump = screen.container.querySelector<HTMLElement>(
    '[data-slot="message-scroller-button"]',
  )!;
  viewport.scrollTop = 0;
  await expect.poll(() => jump.dataset.active).toBe("true");
  jump.click();
  await expect.poll(atBottom).toBe(true);
  await wait(100);
  return { controls: controls.current!, viewport, atBottom, screen, jump };
}

async function streamFor(controls: Controls, steps: number) {
  for (let step = 0; step < steps; step++) {
    controls.stream("token token token ");
    await wait(20);
  }
  await wait(100);
}

function scrollUp(viewport: HTMLElement, by: number) {
  viewport.dispatchEvent(
    new WheelEvent("wheel", { deltaY: -by, bubbles: true }),
  );
  viewport.scrollTop = Math.max(0, viewport.scrollTop - by);
  viewport.dispatchEvent(new Event("scroll"));
}

test("streamed words keep a reader at the bottom on the newest line", async () => {
  const { controls, atBottom } = await setup();
  await streamFor(controls, 30);
  expect(atBottom()).toBe(true);
});

test("a wheel or key at the bottom that moves nothing never lets go (the engine's autoScroll does)", async () => {
  const { controls, viewport, atBottom } = await setup();
  viewport.dispatchEvent(
    new WheelEvent("wheel", { deltaY: 40, bubbles: true }),
  );
  viewport.dispatchEvent(
    new KeyboardEvent("keydown", { key: " ", bubbles: true }),
  );
  await streamFor(controls, 20);
  expect(atBottom()).toBe(true);
});

test("scrolling up holds the view still as words arrive, and Jump to latest shows", async () => {
  const { controls, viewport, screen } = await setup();
  scrollUp(viewport, 300);
  await wait(50);
  const held = viewport.scrollTop;
  await streamFor(controls, 20);
  expect(viewport.scrollTop).toBe(held);
  const jump = screen.container.querySelector<HTMLElement>(
    '[data-slot="message-scroller-button"]',
  )!;
  await expect.poll(() => jump.dataset.active).toBe("true");
});

test("Jump to latest pins again: the words that follow are followed", async () => {
  const { controls, viewport, atBottom, screen } = await setup();
  scrollUp(viewport, 300);
  await wait(50);
  const jump = screen.container.querySelector<HTMLElement>(
    '[data-slot="message-scroller-button"]',
  )!;
  await expect.poll(() => jump.dataset.active).toBe("true");
  jump.click();
  await expect.poll(atBottom).toBe(true);
  await streamFor(controls, 20);
  expect(atBottom()).toBe(true);
});

test("sending always shows the newest line, even when the reader had scrolled up", async () => {
  const { controls, viewport, atBottom } = await setup();
  scrollUp(viewport, 600);
  await wait(50);
  expect(atBottom()).toBe(false);
  controls.send();
  await expect.poll(atBottom).toBe(true);
  await streamFor(controls, 10);
  expect(atBottom()).toBe(true);
});

test("content that shrinks (an activity block closing) leaves a pinned reader pinned", async () => {
  const { controls, atBottom } = await setup();
  controls.shrink();
  await wait(100);
  expect(atBottom()).toBe(true);
  await streamFor(controls, 20);
  expect(atBottom()).toBe(true);
});

test("isAtScrollBottom measures the gap against the threshold", () => {
  expect(
    isAtScrollBottom({ scrollHeight: 500, scrollTop: 292, clientHeight: 200 }),
  ).toBe(true);
  expect(
    isAtScrollBottom({ scrollHeight: 500, scrollTop: 290, clientHeight: 200 }),
  ).toBe(false);
  expect(
    isAtScrollBottom(
      { scrollHeight: 500, scrollTop: 270, clientHeight: 200 },
      30,
    ),
  ).toBe(true);
});

function Opener() {
  const [open, setOpen] = React.useState(false);
  return (
    <div>
      <div style={{ height: open ? 600 : 40 }}>Folded answer</div>
      <button type="button" aria-expanded={open} onClick={() => setOpen(true)}>
        Show more
      </button>
    </div>
  );
}

function OpenerThread() {
  const stick = useStickToBottom({ follow: 0 });
  return (
    <MessageScrollerProvider defaultScrollPosition="end">
      <MessageScroller className="h-64 w-72">
        <MessageScrollerViewport ref={stick.attachViewport}>
          <MessageScrollerContent ref={stick.attachContent} className="p-3">
            <MessageScrollerItem messageId="a">
              <div className="h-40" />
            </MessageScrollerItem>
            <MessageScrollerItem messageId="b">
              <Opener />
            </MessageScrollerItem>
          </MessageScrollerContent>
        </MessageScrollerViewport>
      </MessageScroller>
    </MessageScrollerProvider>
  );
}

test("opening something the reader is reading (Show more) never moves the view", async () => {
  const screen = await render(<OpenerThread />);
  const viewport = screen.container.querySelector<HTMLElement>(
    '[data-slot="message-scroller-viewport"]',
  )!;
  await expect.poll(() => isAtScrollBottom(viewport, 4)).toBe(true);
  await wait(100);
  const before = viewport.scrollTop;
  screen.container.querySelector<HTMLButtonElement>("button")!.click();
  await wait(200);
  expect(viewport.scrollTop).toBe(before);
  expect(isAtScrollBottom(viewport, 4)).toBe(false);
});

function PageThread({ controls }: { controls: { current: Controls | null } }) {
  const [messages, setMessages] = React.useState(() =>
    Array.from({ length: 8 }, (_, i) => `Message ${i} ${"word ".repeat(30)}`),
  );
  const [live, setLive] = React.useState("");
  const [tall, setTall] = React.useState(true);
  controls.current = {
    stream: (words) => setLive((text) => text + words),
    send: () => setMessages((all) => [...all, `Sent ${all.length}`]),
    shrink: () => setTall(false),
  };
  const stick = useStickToBottom({ follow: messages.length, scroller: "page" });
  return (
    <div data-testid="page" className="h-64 w-72 overflow-y-auto">
      <header className="h-10">Title</header>
      <div ref={stick.attachContent} className="flex flex-col gap-3 p-3">
        {messages.map((text, i) => (
          <p key={i}>{text}</p>
        ))}
        {tall ? <div className="h-24 shrink-0" /> : null}
        <p>{live}</p>
      </div>
      <div className="sticky bottom-0 h-12 bg-background">
        <span data-testid="at-bottom">{String(stick.atBottom)}</span>
        <span data-testid="scrolls">{stick.scrollElement?.dataset.testid}</span>
      </div>
    </div>
  );
}

test("page mode: the page's own scroller follows, lets go on scroll up, and atBottom says so", async () => {
  const controls: { current: Controls | null } = { current: null };
  const screen = await render(<PageThread controls={controls} />);
  const pageEl = screen.container.querySelector<HTMLElement>(
    '[data-testid="page"]',
  )!;
  const flag = () =>
    screen.container.querySelector('[data-testid="at-bottom"]')!.textContent;
  await expect.poll(() => isAtScrollBottom(pageEl, 4)).toBe(true);
  expect(
    screen.container.querySelector('[data-testid="scrolls"]')!.textContent,
  ).toBe("page");
  await streamFor(controls.current!, 20);
  // It slides there, and says it is at the end all the way.
  expect(flag()).toBe("true");
  await expect.poll(() => isAtScrollBottom(pageEl, 1)).toBe(true);
  scrollUp(pageEl, 300);
  await wait(50);
  const held = pageEl.scrollTop;
  await streamFor(controls.current!, 10);
  expect(pageEl.scrollTop).toBe(held);
  await expect.poll(flag).toBe("false");
  controls.current!.send();
  await expect.poll(() => isAtScrollBottom(pageEl, 4)).toBe(true);
  await expect.poll(flag).toBe("true");
});

test("page mode: a row that gives way to a taller one a frame later leaves a pinned reader pinned", async () => {
  const controls: { current: Controls | null } = { current: null };
  const screen = await render(<PageThread controls={controls} />);
  const pageEl = screen.container.querySelector<HTMLElement>(
    '[data-testid="page"]',
  )!;
  await expect.poll(() => isAtScrollBottom(pageEl, 1)).toBe(true);
  await wait(100);
  const before = pageEl.scrollTop;
  // "Starting" goes and the browser moves the view up with the end. The answer is there before that
  // move is told.
  await new Promise<void>((grown) =>
    requestAnimationFrame(() => {
      flushSync(() => controls.current!.shrink());
      setTimeout(() => {
        expect(pageEl.scrollTop).toBeLessThan(before);
        flushSync(() => controls.current!.stream("word ".repeat(200)));
        grown();
      });
    }),
  );
  await wait(600);
  expect(isAtScrollBottom(pageEl, 1)).toBe(true);
});

test("with useStickToBottom, Jump to latest shows away from the end, goes there, and stands over the dock at any depth", async () => {
  function Page() {
    const { attachViewport, attachContent, atBottom, scrollToBottom } =
      useStickToBottom<HTMLDivElement, HTMLDivElement>();
    return (
      <div
        ref={attachViewport}
        data-testid="page"
        style={{ height: 300, width: 390, overflowY: "auto" }}
      >
        <div ref={attachContent}>
          <div style={{ height: 1200, paddingBottom: "var(--composer-dock)" }}>
            Messages
          </div>
        </div>
        <ComposerDock>
          <div className="contents">
            <ThreadJumpToLatest
              count={3}
              atBottom={atBottom}
              scrollToBottom={scrollToBottom}
            />
          </div>
          <div style={{ height: 60 }} />
        </ComposerDock>
      </div>
    );
  }
  const screen = await render(<Page />);
  const scroller = screen.getByTestId("page").element() as HTMLElement;
  const jump = screen.container.querySelector<HTMLButtonElement>(
    '[data-slot="message-scroller-button"]',
  )!;
  const left = () =>
    scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop;
  scroller.scrollTop = scroller.scrollHeight;
  await expect.poll(() => jump.dataset.active).toBe("false");
  expect(jump.inert).toBe(true);

  scroller.dispatchEvent(new WheelEvent("wheel", { deltaY: -500 }));
  scroller.scrollTop = 200;
  await expect.poll(() => jump.dataset.active).toBe("true");
  expect(jump.inert).toBe(false);
  await expect.poll(() => jump.getAnimations().length).toBe(0);
  const dock = scroller.querySelector('[data-slot="composer-dock"]')!;
  expect(
    dock.getBoundingClientRect().top - jump.getBoundingClientRect().bottom,
  ).toBe(8);
  await screen.getByRole("button", { name: "Jump to latest, 3 new" }).click();
  await expect.poll(left, { timeout: 3000 }).toBeLessThanOrEqual(1);
  await expect.poll(() => jump.dataset.active).toBe("false");
});

test("a composer that gets shorter just before the thread grows leaves a pinned reader pinned", async () => {
  function Panel() {
    const { attachViewport, attachContent } = useStickToBottom<
      HTMLDivElement,
      HTMLDivElement
    >();
    return (
      <div
        ref={attachViewport}
        data-testid="panel"
        style={{ height: 300, width: 390, overflowY: "auto" }}
      >
        <div
          ref={attachContent}
          className="transition-none"
          style={{ paddingBottom: "var(--composer-dock)" }}
        >
          <div
            data-testid="messages"
            className="transition-none"
            style={{ height: 1200 }}
          />
        </div>
        <ComposerDock>
          <div
            data-testid="box"
            className="transition-none"
            style={{ height: 120 }}
          />
        </ComposerDock>
      </div>
    );
  }
  const screen = await render(<Panel />);
  const at = (id: string) => screen.getByTestId(id).element() as HTMLElement;
  const panel = at("panel");
  panel.scrollTop = panel.scrollHeight;
  await wait(100);
  expect(isAtScrollBottom(panel, 1)).toBe(true);
  const before = panel.scrollTop;
  // Heights change at once here (reduced motion makes a frame's transition of every change).
  // A draft of several lines is sent. The browser moves the view up with the end, and the answer is
  // there before that move is told.
  await new Promise<void>((grown) =>
    requestAnimationFrame(() => {
      at("box").style.height = "40px";
      setTimeout(() => {
        expect(panel.scrollTop).toBeLessThan(before);
        at("messages").style.height = "1700px";
        grown();
      });
    }),
  );
  await wait(600);
  expect(isAtScrollBottom(panel, 1)).toBe(true);
});

test("a slow finger dragging up through the last pixels is never pulled back while words arrive", async () => {
  const controls: { current: Controls | null } = { current: null };
  const screen = await render(<PageThread controls={controls} />);
  const pageEl = screen.container.querySelector<HTMLElement>(
    '[data-testid="page"]',
  )!;
  await expect.poll(() => isAtScrollBottom(pageEl, 1)).toBe(true);
  await wait(100);
  const touch = (type: string, clientY: number) =>
    pageEl.dispatchEvent(
      new TouchEvent(type, {
        bubbles: true,
        touches: [
          new Touch({ identifier: 1, target: pageEl, clientX: 40, clientY }),
        ],
      }),
    );
  const from = pageEl.scrollTop;
  touch("touchstart", 100);
  for (let moved = 1; moved <= 12; moved++) {
    touch("touchmove", 100 + moved);
    pageEl.scrollTop = from - moved;
    // The scroll is told in one frame, a new line of words comes in a later one.
    await wait(40);
    controls.current!.stream("token ".repeat(12));
    await wait(40);
    expect(pageEl.scrollTop).toBe(from - moved);
  }
  // Back down to the end, by hand: it follows again.
  pageEl.scrollTop = pageEl.scrollHeight;
  await wait(60);
  await streamFor(controls.current!, 10);
  await expect.poll(() => isAtScrollBottom(pageEl, 1)).toBe(true);
});

test("moving up with the keyboard or the scrollbar, no wheel and no touch, lets go while words arrive", async () => {
  const controls: { current: Controls | null } = { current: null };
  const screen = await render(<PageThread controls={controls} />);
  const pageEl = screen.container.querySelector<HTMLElement>(
    '[data-testid="page"]',
  )!;
  await expect.poll(() => isAtScrollBottom(pageEl, 1)).toBe(true);
  await wait(100);
  const words = setInterval(
    () => controls.current!.stream("token ".repeat(12)),
    60,
  );
  await wait(400);
  await new Promise<void>((done) => {
    let frames = 0;
    const up = () => {
      pageEl.scrollTop -= 2;
      if (++frames < 40) requestAnimationFrame(up);
      else done();
    };
    up();
  });
  const held = pageEl.scrollTop;
  await wait(400);
  clearInterval(words);
  expect(pageEl.scrollTop).toBe(held);
});

test.each(["viewport", "page"] as const)(
  "the browser's own scroll anchoring is off only while a %s thread follows its end",
  async (kind) => {
    const controls: { current: Controls | null } = { current: null };
    const screen = await render(
      kind === "page" ? (
        <PageThread controls={controls} />
      ) : (
        <Thread controls={controls} />
      ),
    );
    const scroller = screen.container.querySelector<HTMLElement>(
      kind === "page"
        ? '[data-testid="page"]'
        : '[data-slot="message-scroller-viewport"]',
    )!;
    const anchor = () => scroller.style.overflowAnchor;
    await expect.poll(() => isAtScrollBottom(scroller, 1)).toBe(true);
    await expect.poll(anchor).toBe("none");
    scrollUp(scroller, 300);
    expect(anchor()).toBe("");
    // Past the gesture's settling, so what follows is the return and not a provisional release.
    await wait(100);
    expect(anchor()).toBe("");
    scroller.scrollTop = scroller.scrollHeight;
    await expect.poll(anchor).toBe("none");
    await screen.unmount();
    expect(anchor()).toBe("");
  },
);

/** A thread with a card that asks, over the composer's dock: words can arrive above and below it. */
function AskingThread({ scroller }: { scroller: "viewport" | "page" }) {
  const [asks, setAsks] = React.useState(true);
  const [sent, setSent] = React.useState(0);
  const { attachViewport, attachContent } = useStickToBottom({
    scroller,
    follow: sent,
  });
  return (
    <div
      ref={attachViewport}
      data-testid="scroller"
      className="h-64 w-72 overflow-y-auto"
    >
      <div ref={attachContent}>
        <div
          data-testid="above"
          className="transition-none"
          style={{ height: 600 }}
        />
        {asks ? (
          <div data-testid="card" data-keeps-place="">
            <div
              data-testid="words"
              className="transition-none"
              style={{ height: 60 }}
            />
            <button type="button" onClick={() => setAsks(false)}>
              Allow once
            </button>
          </div>
        ) : null}
        <div
          data-testid="below"
          className="transition-none"
          style={{ height: 20 }}
        />
      </div>
      <ComposerDock>
        <div
          data-testid="box"
          tabIndex={0}
          onKeyDown={() => setSent((n) => n + 1)}
          className="transition-none"
          style={{ height: 40 }}
        />
      </ComposerDock>
    </div>
  );
}

test.each(["viewport", "page"] as const)(
  "a card that asks stays under the pointer while the %s thread grows, and the end comes back after it",
  async (scroller) => {
    const screen = await render(<AskingThread scroller={scroller} />);
    const at = (id: string) => screen.getByTestId(id).element() as HTMLElement;
    const grow = async (id: string, height: number) => {
      at(id).style.height = `${height}px`;
      await wait(200);
    };
    const top = () => button.element().getBoundingClientRect().top;
    const atEnd = () => isAtScrollBottom(at("scroller"), 1);
    const button = screen.getByRole("button", { name: "Allow once" });
    await expect.poll(atEnd).toBe(true);
    await userEvent.hover(button);
    const held = top();
    await grow("above", 700);
    expect(top()).toBeCloseTo(held, 0);
    await grow("below", 80);
    expect(top()).toBeCloseTo(held, 0);
    await grow("words", 90);
    expect(top()).toBeCloseTo(held, 0);
    // Still clear of the pointer.
    await grow("box", 46);
    expect(top()).toBeCloseTo(held, 0);
    expect(atEnd()).toBe(false);
    // The pointer leaves: the newest line again.
    await userEvent.unhover(button);
    await expect.poll(atEnd).toBe(true);
    // A send with the pointer at rest on the card: the answer is followed all the same.
    await userEvent.hover(button);
    at("box").focus();
    await userEvent.keyboard("{Enter}");
    await grow("below", 110);
    await expect.poll(atEnd).toBe(true);
    // Back on it, and answered: the card is gone and the thread follows its end.
    await grow("below", 20);
    await grow("box", 40);
    await userEvent.hover(button);
    await grow("below", 60);
    expect(atEnd()).toBe(false);
    await userEvent.click(button);
    await expect.poll(atEnd).toBe(true);
  },
);

test("a tap on a card that asks holds it until its click, which comes after the finger is up", async () => {
  const screen = await render(<AskingThread scroller="page" />);
  const at = (id: string) => screen.getByTestId(id).element() as HTMLElement;
  const atEnd = () => isAtScrollBottom(at("scroller"), 1);
  await expect.poll(atEnd).toBe(true);
  const button = screen
    .getByRole("button", { name: "Allow once" })
    .element() as HTMLElement;
  // The mouse of the test before is not on it.
  await userEvent.unhover(button);
  const touch = (type: string) =>
    button.dispatchEvent(
      new PointerEvent(type, { bubbles: true, pointerType: "touch" }),
    );
  const held = button.getBoundingClientRect().top;
  touch("pointerdown");
  touch("pointerup");
  touch("pointerout");
  at("above").style.height = "700px";
  await wait(60);
  expect(button.getBoundingClientRect().top).toBeCloseTo(held, 0);
  at("below").style.height = "60px";
  await expect.poll(atEnd).toBe(true);
});
