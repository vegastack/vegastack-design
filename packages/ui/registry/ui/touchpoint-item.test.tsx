import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { ActivityFeedItem, ActivityFeedList } from "./activity-feed";
import {
  TouchpointItem,
  TouchpointItemSkeleton,
  TouchpointName,
} from "./touchpoint-item";

const NOW = Date.parse("2026-12-12T10:00:00Z");

test("a row is the tile, the title, one line and the time; it holds no buttons", async () => {
  const screen = await render(
    <ActivityFeedList>
      <ActivityFeedItem>
        <TouchpointItem
          kind="call"
          title={
            <>
              Call · with <TouchpointName>Vikram Rao</TouchpointName>
            </>
          }
          secondary="Wants samples of the 24 W downlight by Monday"
          at="2026-12-12T08:00:00Z"
          via={{ label: "Vikram Rao" }}
          now={NOW}
        />
      </ActivityFeedItem>
    </ActivityFeedList>,
  );
  const row = screen.container.querySelector('[data-slot="touchpoint-item"]')!;
  expect(row.getAttribute("data-kind")).toBe("call");
  expect(
    row.querySelector('[data-slot="touchpoint-item-tile"] svg'),
  ).not.toBeNull();
  expect(row.querySelector('[data-slot="touchpoint-item-via"]')).not.toBeNull();
  expect(row.querySelectorAll("button, [role=button]")).toHaveLength(0);
  await expect.element(screen.getByText("2h ago")).toBeInTheDocument();
  await expectNoA11yViolations(screen.container);
});

test("onOpen makes the row itself the button; a deleted counterpart is muted", async () => {
  const onOpen = vi.fn();
  const screen = await render(
    <TouchpointItem
      kind="site-visit"
      title={
        <>
          Site visit · <TouchpointName deleted>Hotel Pune</TouchpointName>
        </>
      }
      at="2026-12-11T08:00:00Z"
      onOpen={onOpen}
      now={NOW}
    />,
  );
  const row = screen.getByRole("button");
  await row.click();
  expect(onOpen).toHaveBeenCalledOnce();
  expect(
    screen.container.querySelector('[data-slot="touchpoint-name"]')!.className,
  ).toContain("text-muted-foreground");
  // No second tab stop inside the row.
  expect(screen.container.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
  await expectNoA11yViolations(screen.container);
  await screen.rerender(<TouchpointItemSkeleton />);
  expect(
    screen.container.querySelector('[data-slot="touchpoint-item-skeleton"]'),
  ).not.toBeNull();
});
