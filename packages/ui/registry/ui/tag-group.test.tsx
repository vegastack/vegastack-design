import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { Tag, TagGroup } from "./tag-group";

test("max collapses overflow behind a +N button; activating expands inline", async () => {
  const screen = await render(
    <TagGroup max={2} aria-label="Categories">
      <Tag>One</Tag>
      <Tag>Two</Tag>
      <Tag>Three</Tag>
      <Tag>Four</Tag>
    </TagGroup>,
  );
  const overflow = screen.getByRole("button", { name: "Show 2 more tags" });
  await expect.element(overflow).toHaveTextContent("+2");
  await userEvent.click(overflow);
  await expect.element(screen.getByText("Four")).toBeInTheDocument();
  expect(
    (screen.getByRole("list").element() as HTMLElement).querySelectorAll(
      '[data-slot="tag"]',
    ).length,
  ).toBe(4);
});

test("onRemove renders a labelled remove button and fires", async () => {
  const onRemove = vi.fn();
  const screen = await render(
    <TagGroup aria-label="Categories">
      <Tag hue="green" onRemove={onRemove} removeLabel="Remove SaaS">
        SaaS
      </Tag>
    </TagGroup>,
  );
  await userEvent.click(screen.getByRole("button", { name: "Remove SaaS" }));
  expect(onRemove).toHaveBeenCalledTimes(1);
  const remove = screen.getByRole("button", { name: "Remove SaaS" }).element();
  // The shared ChipRemove: a ghost icon Button with the chip's corner (`rounded-chip`, BRD-12 as amended 2026-12-15) whose REAL box is the target. The old
  // `before:-inset-2` hit area was never hit-testable — Chromium clips a nested <button>'s
  // generated content to its own border box (see chip.test.tsx for the elementFromPoint proof).
  expect(remove.dataset.slot).toBe("chip-remove");
  expect(remove.className).toContain("rounded-chip");
  expect(remove.className).not.toContain("before:-inset-2");
});

test("expanding moves focus to the first revealed tag instead of losing it to <body>", async () => {
  const screen = await render(
    <TagGroup max={2} aria-label="Categories">
      <Tag>One</Tag>
      <Tag>Two</Tag>
      <Tag>Three</Tag>
      <Tag>Four</Tag>
    </TagGroup>,
  );
  const overflow = screen.getByRole("button", { name: "Show 2 more tags" });
  await userEvent.click(overflow);
  // The +N button unmounts on expand. Without focus management the active element falls back to
  // <body>, stranding keyboard and screen-reader users with no announcement of what appeared.
  await vi.waitFor(() => {
    const active = document.activeElement as HTMLElement | null;
    expect(active).not.toBe(document.body);
    expect(active?.getAttribute("role")).toBe("listitem");
    expect(active?.textContent).toContain("Three");
  });
});
