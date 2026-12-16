import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { FileText, Table2 } from "lucide-react";
import { RecentStrip, type RecentStripItem } from "./recent-strip";

const ITEMS: RecentStripItem[] = Array.from({ length: 8 }, (_, i) => ({
  href: `/pages/${i}`,
  icon: i % 2 ? <Table2 /> : <FileText />,
  title: `Record ${i}`,
  meta: `Page · ${i + 1}h ago`,
}));

test("is one Tab stop; arrows, Home and End rove between the cards", async () => {
  const screen = await render(<RecentStrip items={ITEMS.slice(0, 4)} />);
  const links = [
    ...screen.container.querySelectorAll<HTMLElement>(
      '[data-slot="recent-strip-link"]',
    ),
  ];
  expect(links.map((l) => l.tabIndex)).toEqual([0, -1, -1, -1]);
  links[0]!.focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(links[1]);
  await userEvent.keyboard("{End}");
  expect(document.activeElement).toBe(links[3]);
  await userEvent.keyboard("{Home}");
  expect(document.activeElement).toBe(links[0]);
  await userEvent.keyboard("{ArrowLeft}");
  expect(document.activeElement).toBe(links[0]);
  // Up and Down are the page's: the strip leaves them alone.
  const event = new KeyboardEvent("keydown", {
    key: "ArrowDown",
    bubbles: true,
    cancelable: true,
  });
  links[0]!.dispatchEvent(event);
  expect(event.defaultPrevented).toBe(false);
});

test("collapsible: the heading is a toggle that folds the strip and reports it", async () => {
  const onOpenChange = vi.fn();
  const screen = await render(
    <RecentStrip items={ITEMS} collapsible onOpenChange={onOpenChange} />,
  );
  const toggle = screen.getByRole("button", { name: "Recent" });
  await expect.element(toggle).toHaveAttribute("aria-expanded", "true");
  await expect
    .element(screen.getByRole("region", { name: "Recent" }))
    .toBeInTheDocument();
  await toggle.click();
  await expect.element(toggle).toHaveAttribute("aria-expanded", "false");
  expect(onOpenChange).toHaveBeenCalledWith(false);
  await expect
    .poll(
      () =>
        screen.container.querySelectorAll('[data-slot="recent-strip-link"]')
          .length,
    )
    .toBe(0);
  expect(
    screen.container
      .querySelector('[data-slot="recent-strip"]')!
      .getAttribute("data-state"),
  ).toBe("closed");
});

test("collapsible honours a controlled closed state", async () => {
  const screen = await render(
    <RecentStrip items={ITEMS} collapsible open={false} />,
  );
  await expect
    .element(screen.getByRole("button", { name: "Recent" }))
    .toHaveAttribute("aria-expanded", "false");
  expect(
    screen.container.querySelectorAll('[data-slot="recent-strip-link"]'),
  ).toHaveLength(0);
});
