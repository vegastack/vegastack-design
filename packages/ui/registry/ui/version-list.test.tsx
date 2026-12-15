import "../../test/stacking.css";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
// Real Tailwind + tokens for the hidden header's geometry.
import { VersionList, type VersionItem } from "./version-list";

const asha = { name: "Asha Rao" };
const versions: VersionItem[] = [
  { id: "v3", author: asha, at: "2026-09-29T10:00:00Z", kind: "auto" },
  {
    id: "v2",
    author: asha,
    at: "2026-09-28T10:00:00Z",
    kind: "named",
    name: "Before review",
  },
  { id: "v1", author: asha, at: "2026-09-27T10:00:00Z", kind: "restore" },
];

test('"Named only" toggles onNamedOnlyChange', async () => {
  const onNamedOnlyChange = vi.fn();
  const screen = await render(
    <VersionList
      versions={versions}
      namedOnly={false}
      onNamedOnlyChange={onNamedOnlyChange}
    />,
  );
  // The unstyled harness gives the switch no size, so click it through the DOM.
  (
    screen.getByRole("switch", { name: "Named only" }).element() as HTMLElement
  ).click();
  expect(onNamedOnlyChange).toHaveBeenCalledWith(true);
});

test("arrow keys move the selection through the list", async () => {
  const onSelect = vi.fn();
  const screen = await render(
    <VersionList versions={versions} selectedId="v3" onSelect={onSelect} />,
  );
  await userEvent.click(screen.getByRole("option").nth(0));
  await userEvent.keyboard("{ArrowDown}");
  expect(onSelect).toHaveBeenLastCalledWith("v2");
  await userEvent.keyboard("{End}");
  expect(onSelect).toHaveBeenLastCalledWith("v1");
});

test("paging on scroll, the empty state and the skeleton", async () => {
  const onLoadMore = vi.fn();
  const screen = await render(
    <VersionList
      versions={versions}
      loadMore={{ hasMore: true, onLoadMore }}
    />,
  );
  await expect.poll(() => onLoadMore.mock.calls.length).toBe(1);
  expect(
    screen.container.querySelector('[data-slot="load-more"] button'),
  ).toBeNull();
  const empty = await render(<VersionList versions={[]} />);
  await expect.element(empty.getByText("No versions yet")).toBeVisible();
  const loading = await render(<VersionList versions={[]} loading />);
  expect(
    loading.container.querySelector('[data-slot="version-list-skeleton"]'),
  ).not.toBeNull();
});

test('groupBy="day" puts the rows under a heading per day; an unnamed row shows its time; arrows walk across days', async () => {
  const now = Date.parse("2026-09-29T12:00:00Z");
  const claude = {
    name: "Claude",
    kind: "agent" as const,
    forPerson: asha,
  };
  const rows: VersionItem[] = [
    { id: "d1", author: asha, at: "2026-09-29T10:00:00Z", kind: "auto" },
    {
      id: "d2",
      author: claude,
      at: "2026-09-29T09:00:00Z",
      kind: "agent_checkpoint",
    },
    {
      id: "d3",
      author: asha,
      at: "2026-09-28T10:00:00Z",
      kind: "named",
      name: "Before review",
    },
  ];
  const onSelect = vi.fn();
  const screen = await render(
    <VersionList
      versions={rows}
      groupBy="day"
      now={now}
      selectedId="d1"
      onSelect={onSelect}
    />,
  );
  const groups = screen.container.querySelectorAll(
    "[data-slot=version-list-group]",
  );
  expect(groups).toHaveLength(2);
  await expect
    .element(screen.getByRole("group", { name: "Today" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("group", { name: "Yesterday" }))
    .toBeInTheDocument();
  expect(groups[0]!.querySelectorAll("[role=option]")).toHaveLength(2);
  // The day is the heading: an unnamed row reads its time of day only.
  const first = screen.container.querySelector<HTMLElement>(
    "[data-slot=version-list-item]",
  )!;
  expect(first.querySelector("[data-slot=date-time]")).not.toBeNull();
  expect(first.textContent).not.toMatch(/today/i);
  // An agent's version carries the agent avatar.
  const agentRow = screen.container.querySelectorAll<HTMLElement>(
    "[data-slot=version-list-item]",
  )[1]!;
  expect(agentRow.textContent).toContain("Claude");
  expect(agentRow.querySelector("[data-kind=agent]")).not.toBeNull();
  // One listbox: the arrows cross the day boundary.
  first.focus();
  await userEvent.keyboard("{ArrowDown}{ArrowDown}");
  expect(onSelect).toHaveBeenLastCalledWith("d3");
});
