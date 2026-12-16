import { render } from "vitest-browser-react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { Terminal } from "./terminal";

let writeText: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  writeText = vi
    .spyOn(navigator.clipboard, "writeText")
    .mockResolvedValue(undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

test("the trailing icon CopyButton copies only the command lines, joined by newline", async () => {
  const screen = await render(
    <Terminal lines={["first", { output: "ignored" }, "second"]} />,
  );
  const copyButton = screen.getByRole("button", { name: "Copy command" });
  // Since Batch 2 of the shadcn reset `Button` mirrors no `data-size`; the square tier the
  // icon-only CopyButton resolves to is the assertion.
  await expect.element(copyButton).toHaveClass("size-7");
  expect(copyButton.element().className).toContain("text-foreground");
  expect(
    screen.container.querySelector('[data-slot="copy-button-label"]'),
  ).toBeNull();
  expect(
    screen.container
      .querySelector('[data-slot="terminal-copy"]')
      ?.contains(copyButton.element()),
  ).toBe(true);
  expect(
    screen.container
      .querySelector('[data-slot="terminal-header"]')
      ?.contains(copyButton.element()),
  ).toBe(false);

  await copyButton.click();
  expect(writeText).toHaveBeenCalledWith("first\nsecond");
  const copiedButton = screen.getByRole("button", { name: "Copied command" });
  await expect
    .element(copiedButton)
    .toHaveAttribute("aria-label", "Copied command");
  // The copied tint is `CopyButton`'s own (`text-check hover:text-check`). Terminal used to
  // restate it through `text-foreground data-[copied]:text-check …`, which CANCELLED the
  // component's tint with the unprefixed class and then won it back on attribute specificity —
  // a round trip to the same paint. Batch 7c of the shadcn reset deleted the override; this
  // asserts the component's behaviour reaches the terminal unaided.
  expect(copiedButton.element().className).toContain("text-check");
  expect(copiedButton.element().className).not.toContain("data-[copied]:");
  expect(copiedButton.element().className).not.toContain("text-success-text");
});

test("copyValue overrides the default joined command text", async () => {
  const screen = await render(
    <Terminal lines={["first"]} copyValue="explicit" />,
  );
  await screen.getByRole("button", { name: "Copy command" }).click();
  expect(writeText).toHaveBeenCalledWith("explicit");
});

// ── the pane is a tab stop only while it actually scrolls ──────────────────────────────────────
//
// `TerminalBody` is exercised directly here because the harness compiles no Tailwind: the pane's
// `overflow-x-auto` and its width both have to be real inline layout for `useOverflow` to measure
// anything. Driving it through `Terminal` would measure an unconstrained block that can never
// overflow, and the test would pass for the wrong reason.
