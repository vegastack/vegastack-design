import { render } from "vitest-browser-react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { CopyButton } from "./copy-button";

// `navigator.clipboard` is a getter-only property in the browser, so we can't
// reassign it — but its `writeText` method is configurable, so spy on it in place
// and resolve (the headless context has no real clipboard permission).
let writeText: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  writeText = vi
    .spyOn(navigator.clipboard, "writeText")
    .mockResolvedValue(undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

test("click copies value, shows the check, and fires onCopied", async () => {
  const onCopied = vi.fn();
  const screen = await render(
    <CopyButton value="copy-me" onCopied={onCopied} />,
  );
  await screen.getByRole("button", { name: "Copy" }).click();

  expect(writeText).toHaveBeenCalledOnce();
  expect(writeText).toHaveBeenCalledWith("copy-me");
  expect(onCopied).toHaveBeenCalledOnce();
  expect(onCopied).toHaveBeenCalledWith("copy-me");

  // Label flips to "Copied" and the data-copied state attribute is set.
  const copied = screen.getByRole("button", { name: "Copied" });
  await expect.element(copied).toBeInTheDocument();
  await expect.element(copied).toHaveAttribute("data-copied", "");
  expect(copied.element().className).toContain("text-check");
  expect(copied.element().className).not.toContain("text-success-text");
});

test("announces the copy via a visually-hidden live region", async () => {
  const screen = await render(<CopyButton value="copy-me" />);
  // Empty (and effectively silent) before the copy.
  const status = screen.container.querySelector('[role="status"]');
  expect(status?.textContent).toBe("");

  await screen.getByRole("button", { name: "Copy" }).click();
  await expect.element(screen.getByRole("status")).toHaveTextContent("Copied");

  // The button's own label reverts once the "Copied" window times out. The live region
  // does NOT: a region is announced when its content CHANGES, so blanking it would be an
  // extra no-op mutation, and its stale text is never read on its own.
  await expect
    .element(screen.getByRole("button", { name: "Copy" }))
    .toBeInTheDocument();
  expect(screen.container.querySelector('[role="status"]')?.textContent).toBe(
    "Copied",
  );
});

test("copying twice in a row re-announces rather than being swallowed", async () => {
  const screen = await render(<CopyButton value="copy-me" />);
  await screen.getByRole("button", { name: "Copy" }).click();
  const first = screen.container.querySelector(
    '[data-slot="announcer"]',
  )?.firstElementChild;
  await expect
    .element(screen.getByRole("button", { name: "Copy" }))
    .toBeInTheDocument();
  await screen.getByRole("button", { name: "Copy" }).click();
  const second = screen.container.querySelector(
    '[data-slot="announcer"]',
  )?.firstElementChild;
  expect(second?.textContent).toBe("Copied");
  expect(second).not.toBe(first);
});

test('reverts to "Copy" after the timeout elapses', async () => {
  vi.useFakeTimers();
  try {
    const screen = await render(<CopyButton value="x" timeout={1500} />);
    await screen.getByRole("button", { name: "Copy" }).click();
    await expect
      .element(screen.getByRole("button", { name: "Copied" }))
      .toBeInTheDocument();

    await vi.advanceTimersByTimeAsync(1500);
    await expect
      .element(screen.getByRole("button", { name: "Copy" }))
      .toBeInTheDocument();
  } finally {
    vi.useRealTimers();
  }
});

test("calls onPress before copying", async () => {
  const onPress = vi.fn();
  const screen = await render(<CopyButton value="x" onPress={onPress} />);
  await screen.getByRole("button", { name: "Copy" }).click();
  expect(onPress).toHaveBeenCalledOnce();
  expect(writeText).toHaveBeenCalledWith("x");
});

test("onPress can cancel the clipboard write", async () => {
  const screen = await render(
    <CopyButton value="x" onPress={(event) => event.preventDefault()} />,
  );
  await screen.getByRole("button", { name: "Copy" }).click();
  expect(writeText).not.toHaveBeenCalled();
});

test("rapid re-clicks during the reveal window settle on the correct icon without crashing", async () => {
  vi.useFakeTimers();
  try {
    const screen = await render(<CopyButton value="x" timeout={1500} />);
    const btn = screen.container.querySelector(
      '[data-slot="copy-button"]',
    ) as HTMLButtonElement;

    btn.click();
    await vi.advanceTimersByTimeAsync(200);
    btn.click();
    await vi.advanceTimersByTimeAsync(200);
    btn.click();

    await expect
      .element(screen.getByRole("button", { name: "Copied" }))
      .toBeInTheDocument();
    expect(writeText).toHaveBeenCalledTimes(3);

    // The last click's timer wins — it resets the revert timeout each time.
    await vi.advanceTimersByTimeAsync(1500);
    await expect
      .element(screen.getByRole("button", { name: "Copy" }))
      .toBeInTheDocument();
  } finally {
    vi.useRealTimers();
  }
});
