import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { afterEach, expect, onTestFinished, test, vi } from "vitest";
import geometryCss from "../../test/geometry.css?inline";
import { EditableCell } from "./editable-cell";
import { TooltipProvider } from "./tooltip";
import {
  IconText,
  TruncatedText,
  TruncationFocusProvider,
} from "./truncated-text";

// These tests hover and click: the pointer goes back to a far corner, so the next file starts
// with nothing under it.
afterEach(async () => {
  const corner = document.createElement("div");
  corner.style.cssText =
    "position:fixed;right:0;bottom:0;width:8px;height:8px;";
  document.body.append(corner);
  await userEvent.hover(corner);
  corner.remove();
});

// TruncatedText wraps its content in a Tooltip when the text overflows, and
// Base UI's Tooltip reads its shared delay from a Provider. Even though the
// tooltip stays mounted (disabled until the text is cut), we wrap every subject in TooltipProvider so
// the component is exercised exactly as it ships (and a future overflow case
// would not crash for want of a provider).
function Subject(props: React.ComponentProps<typeof TruncatedText>) {
  return (
    <TooltipProvider>
      <TruncatedText {...props} />
    </TooltipProvider>
  );
}

// Test files import no CSS (see vitest.config.ts), so the `truncate` utility is inert here.
// These overflow tests recreate its effect (nowrap + hidden + constrained width) with real
// inline CSS so `useOverflow`'s scrollWidth/clientWidth measurement genuinely engages.
const SINGLE_LINE_BOX: React.CSSProperties = {
  display: "block",
  overflow: "hidden",
  whiteSpace: "nowrap",
};

const CLIP: React.CSSProperties = {
  ...SINGLE_LINE_BOX,
  width: "48px",
};

const ROOMY: React.CSSProperties = {
  ...SINGLE_LINE_BOX,
  width: "200px",
};

test("overflowing text is keyboard-focusable so the tooltip is reachable (tabIndex 0)", async () => {
  const long =
    "A very long piece of text that will certainly overflow its tiny container";
  const screen = await render(
    <Subject data-testid="subject" style={CLIP}>
      {long}
    </Subject>,
  );
  // By slot, NOT by text: the open tooltip repeats the same string, so a text locator resolves
  // two elements and Playwright's strict mode throws.
  const el = screen.getByTestId("subject");
  // Overflow measurement is async (ResizeObserver) — poll until the trigger upgrade lands (register P0-04).
  await expect.element(el).toHaveAttribute("tabindex", "0");
});

test("non-overflowing text is NOT focusable (no phantom tab stop)", async () => {
  const screen = await render(<Subject style={ROOMY}>ok</Subject>);
  const el = screen.getByText("ok");
  await expect.element(el).not.toHaveAttribute("tabindex");
});

test("overflowing IconText row is keyboard-focusable (tabIndex 0)", async () => {
  const long =
    "An extremely long label that will overflow the constrained row width";
  const screen = await render(
    <TooltipProvider>
      {/* The measured node is the internal label span — style it via a real stylesheet. */}
      <style>{`[data-slot="icon-text-label"] { display: block; overflow: hidden; white-space: nowrap; max-width: 48px; }`}</style>
      <IconText icon={<span>•</span>} text={long} />
    </TooltipProvider>,
  );
  // Re-query inside the poll: the trigger upgrade remounts the row, so a captured
  // node reference would go stale and never receive the attribute.
  await expect
    .poll(() =>
      screen.container
        .querySelector('[data-slot="icon-text"]')
        ?.getAttribute("tabindex"),
    )
    .toBe("0");
});

// --- Touch tap-to-toggle disclosure (audit fix #6: Base UI Tooltip is hover/focus-only, so
// touch devices need a tap-driven fallback) -----------------------------------------------

/**
 * Mock `window.matchMedia` so `(hover: hover)` matches — a mouse or trackpad device — for the
 * duration of the callback, whatever the test browser reports.
 */
async function withHoverDevice(run: () => Promise<void>) {
  const matchMediaSpy = vi
    .spyOn(window, "matchMedia")
    .mockImplementation((query: string) => ({
      matches: query === "(hover: hover)",
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }));
  try {
    await run();
  } finally {
    matchMediaSpy.mockRestore();
  }
}

/**
 * Mock `window.matchMedia` so `(hover: none)` matches — simulating a touch-only device
 * (no mouse/trackpad) for the duration of the callback. Mirrors the house pattern in
 * `message-scroller.test.tsx` (mock + spy, restored in `finally`).
 */
async function withNoHoverDevice(run: () => Promise<void>) {
  const matchMediaSpy = vi
    .spyOn(window, "matchMedia")
    .mockImplementation((query: string) => ({
      matches: query === "(hover: none)",
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }));
  try {
    await run();
  } finally {
    matchMediaSpy.mockRestore();
  }
}

test("on a no-hover device, overflowing text becomes a tap-to-toggle disclosure (aria-expanded)", async () => {
  await withNoHoverDevice(async () => {
    const long =
      "A very long piece of text that will certainly overflow its tiny container";
    const screen = await render(
      <Subject data-testid="subject" style={CLIP}>
        {long}
      </Subject>,
    );
    // By slot, NOT by text: the trigger's own tooltip popup repeats the string, so a text locator
    // matches two elements the moment a leftover pointer leaves the tooltip open — which is what
    // made this test flake once Batch 2 put Tooltip back on upstream's portal.
    const el = screen.getByTestId("subject");

    // Truncated + no-hover device → the element becomes an ARIA disclosure.
    await expect.element(el).toHaveAttribute("tabindex", "0");
    await expect.element(el).toHaveAttribute("role", "button");
    await expect.element(el).toHaveAttribute("aria-expanded", "false");
    await expect.element(el).toHaveClass("truncate");

    // Tap (click) expands: full text wraps in place instead of clamping.
    await el.click();
    await expect.element(el).toHaveAttribute("aria-expanded", "true");
    await expect.element(el).not.toHaveClass("truncate");
    await expect.element(el).toHaveClass("whitespace-normal");

    // Second tap re-clamps.
    await el.click();
    await expect.element(el).toHaveAttribute("aria-expanded", "false");
    await expect.element(el).toHaveClass("truncate");
  });
});

test("on a no-hover device, Escape re-clamps an expanded disclosure", async () => {
  await withNoHoverDevice(async () => {
    const long =
      "A very long piece of text that will certainly overflow its tiny container";
    const screen = await render(
      <Subject data-testid="subject" style={CLIP}>
        {long}
      </Subject>,
    );
    // By slot, NOT by text: the open tooltip repeats the same string.
    const el = screen.getByTestId("subject");
    await expect.element(el).toHaveAttribute("role", "button");

    await el.click();
    await expect.element(el).toHaveAttribute("aria-expanded", "true");

    await el.element().focus();
    await userEvent.keyboard("{Escape}");
    await expect.element(el).toHaveAttribute("aria-expanded", "false");
  });
});

test("on a no-hover device, blur re-clamps an expanded disclosure", async () => {
  await withNoHoverDevice(async () => {
    const long =
      "A very long piece of text that will certainly overflow its tiny container";
    const screen = await render(
      <>
        <Subject data-testid="subject" style={CLIP}>
          {long}
        </Subject>
        <button type="button">elsewhere</button>
      </>,
    );
    // By slot, NOT by text: the open tooltip repeats the same string.
    const el = screen.getByTestId("subject");
    await expect.element(el).toHaveAttribute("role", "button");

    await el.click();
    await expect.element(el).toHaveAttribute("aria-expanded", "true");

    await screen.getByText("elsewhere").click();
    await expect.element(el).toHaveAttribute("aria-expanded", "false");
  });
});

test("on a hover-capable device, overflowing text keeps the Tooltip-only behavior (no touch disclosure attributes)", async () => {
  // Pinned, not assumed: the nightly suite's container Chromium reports `(hover: none)`, so the
  // real environment cannot stand in for a hover-capable device.
  await withHoverDevice(async () => {
    const long =
      "A very long piece of text that will certainly overflow its tiny container";
    const screen = await render(
      <Subject data-testid="subject" style={CLIP}>
        {long}
      </Subject>,
    );
    // By slot, NOT by text: the open tooltip repeats the same string, so a text locator resolves
    // two elements and Playwright's strict mode throws.
    const el = screen.getByTestId("subject");
    await expect.element(el).toHaveAttribute("tabindex", "0");
    await expect.element(el).not.toHaveAttribute("role");
    await expect.element(el).not.toHaveAttribute("aria-expanded");
  });
});

test("on a no-hover device, overflowing IconText row becomes a tap-to-toggle disclosure", async () => {
  await withNoHoverDevice(async () => {
    const long =
      "An extremely long label that will overflow the constrained row width";
    const screen = await render(
      <TooltipProvider>
        <style>{`[data-slot="icon-text-label"] { display: block; overflow: hidden; white-space: nowrap; max-width: 48px; }`}</style>
        <IconText icon={<span>•</span>} text={long} />
      </TooltipProvider>,
    );
    const row = () =>
      screen.container.querySelector('[data-slot="icon-text"]')!;
    await expect.poll(() => row().getAttribute("role")).toBe("button");
    await expect.poll(() => row().getAttribute("aria-expanded")).toBe("false");

    row().dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await expect.poll(() => row().getAttribute("aria-expanded")).toBe("true");
    const label = () =>
      screen.container.querySelector('[data-slot="icon-text-label"]')!;
    await expect.poll(() => label().className).not.toContain("truncate");
  });
});

test("DS-68: under TruncationFocusProvider focusable={false} a clipped value is not a tab stop", async () => {
  const screen = await render(
    <TruncationFocusProvider focusable={false}>
      <div style={{ width: 40 }}>
        <TruncatedText>
          A value long enough to clip in forty pixels
        </TruncatedText>
      </div>
    </TruncationFocusProvider>,
  );
  const text = screen.container.querySelector('[data-slot="truncated-text"]')!;
  expect(text.getAttribute("tabindex")).not.toBe("0");
});

// A title being renamed in place lives inside TruncatedText. Turning into a Tooltip trigger (or
// back) must not remount it: a remount drops the editor, its draft and its focus.
test("an editor inside keeps its draft and focus when the text turns clipped and back, with no tooltip while it is edited", async () => {
  function Host({ width }: { width: string }) {
    return (
      <Subject
        focusable
        data-testid="subject"
        style={{ ...SINGLE_LINE_BOX, width }}
      >
        <input aria-label="Name" style={{ width: "120px" }} />
      </Subject>
    );
  }
  const screen = await render(<Host width="200px" />);
  const subject = screen.getByTestId("subject");
  const input = screen.getByRole("textbox", { name: "Name" });
  await userEvent.click(input);
  await userEvent.type(input, "draft");
  const node = input.element() as HTMLInputElement;
  await expect.element(subject).not.toHaveAttribute("tabindex");

  await screen.rerender(<Host width="48px" />);
  await expect.element(subject).toHaveAttribute("tabindex", "0");
  expect(screen.getByRole("textbox", { name: "Name" }).element()).toBe(node);
  expect(node.value).toBe("draft");
  expect(document.activeElement).toBe(node);
  await userEvent.hover(subject);
  await new Promise((r) => setTimeout(r, 800));
  expect(document.querySelector('[data-slot="tooltip-content"]')).toBeNull();

  await screen.rerender(<Host width="200px" />);
  await expect.element(subject).not.toHaveAttribute("tabindex");
  expect(screen.getByRole("textbox", { name: "Name" }).element()).toBe(node);
  expect(node.value).toBe("draft");
  expect(document.activeElement).toBe(node);
});

test("a focused editor removed inside (Enter closing it) gives the clipped text its tooltip back", async () => {
  // The editor closes itself, as a title renamed in place does: TruncatedText isn't rendered again.
  function Title() {
    const [open, setOpen] = React.useState(true);
    return open ? (
      <input
        aria-label="Name"
        style={{ width: "120px" }}
        onKeyDown={(e) => e.key === "Enter" && setOpen(false)}
      />
    ) : (
      <span>A long name that is certainly cut in this box</span>
    );
  }
  const screen = await render(
    <Subject focusable data-testid="subject" style={CLIP}>
      <Title />
    </Subject>,
  );
  await userEvent.click(screen.getByRole("textbox", { name: "Name" }));
  await userEvent.keyboard("{Enter}");
  const subject = screen.getByTestId("subject");
  await expect.element(subject).toHaveAttribute("tabindex", "0");
  // The pointer is still on it from the click: it leaves and comes back.
  await userEvent.unhover(subject);
  await userEvent.hover(subject);
  await expect
    .poll(() => document.querySelector('[data-slot="tooltip-content"]'))
    .not.toBeNull();
});

test("an editable title is as tall as a plain one, with no empty line under it", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const height = (id: string) =>
    document.getElementById(id)!.getBoundingClientRect().height;
  await render(
    <>
      <h1 id="plain">
        <TruncatedText lines={2}>Title</TruncatedText>
      </h1>
      <h1 id="editable">
        <TruncatedText lines={2}>
          <EditableCell
            variant="heading"
            label="Title"
            value="Title"
            onCommit={() => {}}
          />
        </TruncatedText>
      </h1>
    </>,
  );
  await expect
    .poll(() => [height("editable"), height("plain") > 20])
    .toEqual([height("plain"), true]);
});
