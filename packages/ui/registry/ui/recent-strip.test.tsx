import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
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
