/**
 * MessageScroller — upstream's `@shadcn/react` engine plus
 * `packages/ui/upstream/patches/message-scroller.patch`.
 *
 * COMPILED CSS IS LOAD-BEARING HERE. `../../test/geometry.css` compiles the real token theme, so
 * the `data-pending-scroll:invisible` recovery runs against the cascade a user gets instead of an
 * unstyled realm where `invisible` compiles to nothing.
 */
import "../../test/geometry.css";
import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
  useMessageScroller,
  useMessageScrollerScrollable,
  useMessageScrollerVisibility,
} from "./message-scroller";

function Thread({
  count = 6,
  busy = false,
  label = "Conversation",
}: {
  count?: number;
  busy?: boolean;
  label?: string;
}) {
  return (
    <MessageScrollerProvider autoScroll defaultScrollPosition="end">
      <MessageScroller className="h-48 w-72">
        <MessageScrollerViewport aria-label={label}>
          <MessageScrollerContent aria-busy={busy}>
            {Array.from({ length: count }, (_, i) => (
              <MessageScrollerItem key={i} messageId={`m${i}`}>
                Message {i + 1}
              </MessageScrollerItem>
            ))}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton direction="end" />
      </MessageScroller>
    </MessageScrollerProvider>
  );
}

// ── the engine contracts the patch claims WITHOUT a hunk ───────────────────────────────────────

test("A11Y-3 (NO HUNK): Content is the transcript's polite log, announcing additions only", async () => {
  const screen = await render(<Thread />);
  const content = screen.container.querySelector(
    '[data-slot="message-scroller-content"]',
  )!;
  // The patch header claims the engine already ships these. If a future @shadcn/react drops them,
  // the claim is false and this fails instead of the page quietly lying.
  expect(content.getAttribute("role")).toBe("log");
  expect(content.getAttribute("aria-relevant")).toBe("additions");
  // A11Y-3's other half: nothing in this component is an `alert`.
  expect(screen.container.querySelector('[role="alert"]')).toBeNull();
});

test("A11Y-4 (NO HUNK): the viewport is the one labelled region, and the log is the one live region", async () => {
  const screen = await render(<Thread label="Support thread" />);
  const viewport = screen.container.querySelector(
    '[data-slot="message-scroller-viewport"]',
  )!;
  expect(viewport.getAttribute("role")).toBe("region");
  expect(viewport.getAttribute("aria-label")).toBe("Support thread");
  // Exactly one live region: adding a `useAnnouncer` beside the engine's `log` would announce
  // every message twice, which is why the patch adds none.
  expect(
    screen.container.querySelectorAll(
      '[role="log"], [role="status"], [aria-live]',
    ).length,
  ).toBe(1);
});

// ── the exceptions the patch DOES implement ────────────────────────────────────────────────────

test("MOT-5: prefers-reduced-motion overrides the engine's smooth default to an instant scroll", async () => {
  // The vendored `@shadcn/react/message-scroller` engine's Button defaults its click-triggered
  // scroll to `behavior: "smooth"` with no reduced-motion awareness, and `base.css`'s global reset
  // cannot reach it — a `scrollTo` that asks for `smooth` explicitly outranks the
  // `scroll-behavior` property. The wrapper is the only place the preference can be honoured.
  // Exercise the real click → scroll path: force genuine scrollable geometry with explicit inline
  // `style`, scroll away from the "start" edge so the button becomes active, then assert the actual
  // `viewport.scrollTo` call used `behavior: "auto"` once `prefers-reduced-motion: reduce` matches.
  const matchMediaMock = vi.fn((query: string) => ({
    matches: query === "(prefers-reduced-motion: reduce)",
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }));
  const matchMediaSpy = vi
    .spyOn(window, "matchMedia")
    .mockImplementation(matchMediaMock);

  try {
    const screen = await render(
      <MessageScrollerProvider defaultScrollPosition="start">
        <MessageScroller style={{ height: "80px", width: "200px" }}>
          <MessageScrollerViewport
            aria-label="Conversation"
            style={{ height: "80px", overflowY: "auto", display: "block" }}
          >
            <MessageScrollerContent style={{ display: "block" }}>
              {Array.from({ length: 30 }, (_, i) => (
                <MessageScrollerItem
                  key={i}
                  messageId={`m${i}`}
                  style={{ height: "20px", display: "block" }}
                >
                  Message {i + 1}
                </MessageScrollerItem>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton direction="end" />
        </MessageScroller>
      </MessageScrollerProvider>,
    );

    const viewport = document.querySelector<HTMLElement>(
      '[data-slot="message-scroller-viewport"]',
    )!;
    const scrollToSpy = vi
      .spyOn(viewport, "scrollTo")
      .mockImplementation(function scrollToMock(
        this: HTMLElement,
        options?: ScrollToOptions | number,
      ) {
        if (
          options &&
          typeof options === "object" &&
          typeof options.top === "number"
        ) {
          this.scrollTop = options.top;
        }
      } as typeof viewport.scrollTo);

    const button = screen.getByRole("button", { name: "Scroll to end" });
    // Wait for the "end" edge to become reachable (real layout: 30 * 20px content vs an 80px
    // viewport is well past the engine's scroll-edge threshold).
    await expect
      .poll(() => button.element().getAttribute("data-active"), {
        timeout: 2000,
      })
      .toBe("true");

    scrollToSpy.mockClear();
    await button.click();

    expect(scrollToSpy).toHaveBeenCalled();
    const options = scrollToSpy.mock.calls.at(-1)?.[0] as ScrollToOptions;
    expect(options.behavior).toBe("auto");
  } finally {
    matchMediaSpy.mockRestore();
  }
});

// `@shadcn/react` 0.3.1 sets `data-pending-scroll` on the root and the viewport until
// `defaultScrollPosition` is applied, and the recipe answers it with `invisible` so a
// server-rendered transcript never flashes the top of the thread. The failure mode that would
// matter is the attribute STICKING — a permanently invisible viewport. Assert it is gone once
// mounted, for a populated thread and for an empty one (the engine clears it down two paths).
test("data-pending-scroll is cleared after mount so the viewport is never stranded invisible", async () => {
  for (const count of [6, 0]) {
    const screen = await render(<Thread count={count} />);
    const root = screen.container.querySelector(
      '[data-slot="message-scroller"]',
    );
    const viewport = screen.container.querySelector(
      '[data-slot="message-scroller-viewport"]',
    );
    expect(root).not.toBeNull();
    expect(viewport).not.toBeNull();
    // Poll the RENDERED FACT, not one reading of the attribute. Measured 2026-09-18: on an EMPTY
    // transcript the engine clears `data-pending-scroll`, re-applies it once as the content
    // resizes, and clears it again — so a `waitFor` on the attribute alone resolves on the first
    // clear and then reads a viewport that is invisible again. What must be true is that the
    // viewport ENDS UP visible; assert that, then the attribute that drives it.
    await expect
      .poll(() => getComputedStyle(viewport!).visibility, { timeout: 2000 })
      .toBe("visible");
    expect(root!.hasAttribute("data-pending-scroll")).toBe(false);
    expect(viewport!.hasAttribute("data-pending-scroll")).toBe(false);
  }
});

// ── the re-exported hooks ──────────────────────────────────────────────────────────────────────

function HookHarness() {
  const { scrollToEnd, scrollToMessage } = useMessageScroller();
  const { start, end } = useMessageScrollerScrollable();
  const { currentAnchorId, visibleMessageIds } = useMessageScrollerVisibility();
  return (
    <div>
      <p data-testid="scrollable">
        {String(start)}/{String(end)}
      </p>
      <p data-testid="visibility">
        {currentAnchorId ?? "none"}:{visibleMessageIds.length}
      </p>
      <button type="button" onClick={() => scrollToEnd({ behavior: "auto" })}>
        To end
      </button>
      <button
        type="button"
        onClick={() =>
          scrollToMessage("m0", { align: "start", behavior: "auto" })
        }
      >
        To first
      </button>
    </div>
  );
}

test("the re-exported hooks drive and report the viewport", async () => {
  const screen = await render(
    <MessageScrollerProvider defaultScrollPosition="start">
      <MessageScroller style={{ height: "80px", width: "200px" }}>
        <MessageScrollerViewport
          aria-label="Conversation"
          style={{ height: "80px", overflowY: "auto", display: "block" }}
        >
          <MessageScrollerContent style={{ display: "block" }}>
            {Array.from({ length: 30 }, (_, i) => (
              <MessageScrollerItem
                key={i}
                messageId={`m${i}`}
                scrollAnchor={i % 5 === 0}
                style={{ height: "20px", display: "block" }}
              >
                Message {i + 1}
              </MessageScrollerItem>
            ))}
          </MessageScrollerContent>
        </MessageScrollerViewport>
      </MessageScroller>
      <HookHarness />
    </MessageScrollerProvider>,
  );

  const viewport = screen.container.querySelector<HTMLElement>(
    '[data-slot="message-scroller-viewport"]',
  )!;
  // useMessageScrollerScrollable: at the start edge, only the end direction can scroll.
  await expect
    .poll(
      () =>
        screen.container.querySelector('[data-testid="scrollable"]')
          ?.textContent,
    )
    .toBe("false/true");

  await screen.getByRole("button", { name: "To end" }).click();
  await expect.poll(() => viewport.scrollTop).toBeGreaterThan(0);

  await screen.getByRole("button", { name: "To first" }).click();
  await expect.poll(() => viewport.scrollTop).toBe(0);

  // useMessageScrollerVisibility: something is in view and an anchor is current.
  await expect
    .poll(() =>
      Number(
        screen.container
          .querySelector('[data-testid="visibility"]')
          ?.textContent?.split(":")[1] ?? 0,
      ),
    )
    .toBeGreaterThan(0);
});

// ── stick to bottom (the chat redesign's streaming contract, 10-11-2026) ──────────────────────────

test("follows new content only while at the bottom, lets go when the reader scrolls up, and offers Jump to latest", async () => {
  function Growing() {
    const [count, setCount] = React.useState(12);
    return (
      <>
        <button type="button" onClick={() => setCount((n) => n + 3)}>
          More
        </button>
        <Thread count={count} />
      </>
    );
  }
  const screen = await render(<Growing />);
  const viewport = screen.container.querySelector<HTMLElement>(
    '[data-slot="message-scroller-viewport"]',
  )!;
  const atBottom = () =>
    viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight < 4;
  await expect.poll(atBottom).toBe(true);
  // At the bottom: new messages are followed.
  await screen.getByRole("button", { name: "More" }).click();
  await expect.poll(atBottom).toBe(true);
  // The reader scrolls up: the view holds still as more arrive, and the jump button shows.
  await userEvent.hover(viewport);
  for (let step = 0; step < 6; step++) {
    viewport.dispatchEvent(
      new WheelEvent("wheel", { deltaY: -200, bubbles: true }),
    );
    viewport.scrollTop = Math.max(0, viewport.scrollTop - 200);
    viewport.dispatchEvent(new Event("scroll"));
    await new Promise((resolve) => setTimeout(resolve, 30));
  }
  await expect.poll(() => viewport.scrollTop).toBe(0);
  await screen.getByRole("button", { name: "More" }).click();
  await new Promise((resolve) => setTimeout(resolve, 300));
  expect(viewport.scrollTop).toBe(0);
  const jump = screen.container.querySelector<HTMLElement>(
    '[data-slot="message-scroller-button"]',
  )!;
  await expect.poll(() => jump.dataset.active).toBe("true");
});
