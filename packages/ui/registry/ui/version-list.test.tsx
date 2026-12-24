import "../../test/stacking.css";
import { renderToString } from "react-dom/server";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
// Real Tailwind + tokens for the hidden header's geometry.
import { expectNoA11yViolations } from "../../test/a11y";
import { TimeZoneProvider } from "./relative-time";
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

test("Restore offers only a previewed version that is not the current one", async () => {
  const onRestore = vi.fn();
  const screen = await render(
    <VersionList
      versions={versions}
      currentId="v3"
      selectedId="v3"
      onRestore={onRestore}
    />,
  );
  expect(
    screen.container.querySelector("[data-slot='version-list-restore']"),
  ).toBeNull();
  await screen.rerender(
    <VersionList
      versions={versions}
      currentId="v3"
      selectedId="v2"
      onRestore={onRestore}
    />,
  );
  await screen.getByRole("button", { name: "Restore this version" }).click();
  expect(onRestore).toHaveBeenCalledWith("v2");
});

test("the server-rendered list is axe-clean before it hydrates", async () => {
  // The web app server-renders: its first paint is this markup, with no effects run.
  const host = document.createElement("div");
  host.innerHTML = renderToString(
    <VersionList
      versions={versions}
      currentId="v3"
      selectedId="v2"
      onSelect={() => {}}
      onNamedOnlyChange={() => {}}
      onRestore={() => {}}
      groupBy="day"
    />,
  );
  document.body.append(host);
  try {
    await expectNoA11yViolations(host);
  } finally {
    host.remove();
  }
});

test("Tab leaves the list straight for Restore, without previewing another version", async () => {
  const onSelect = vi.fn();
  const screen = await render(
    <VersionList
      versions={versions}
      currentId="v3"
      selectedId="v2"
      onSelect={onSelect}
      onRestore={() => {}}
    />,
  );
  (
    screen.getByRole("option", { selected: true }).element() as HTMLElement
  ).focus();
  await userEvent.tab();
  expect(document.activeElement?.textContent).toBe("Restore this version");
  expect(onSelect).not.toHaveBeenCalled();
});

test("two versions from the same earlier day never read the same, named or not", async () => {
  const rows: VersionItem[] = [
    { id: "a", author: asha, at: "2026-09-28T14:00:00Z", kind: "auto" },
    { id: "b", author: asha, at: "2026-09-28T09:30:00Z", kind: "auto" },
    {
      id: "c",
      author: asha,
      at: "2026-09-28T08:00:00Z",
      kind: "named",
      name: "Before review",
    },
    {
      id: "d",
      author: asha,
      at: "2026-09-28T07:15:00Z",
      kind: "named",
      name: "Before review",
    },
  ];
  const screen = await render(
    <TimeZoneProvider
      timeZone="UTC"
      dateFormat={{ dateStyle: "dmy", hourCycle: "h23" }}
    >
      <VersionList versions={rows} now={Date.parse("2026-09-29T12:00:00Z")} />
    </TimeZoneProvider>,
  );
  const times = [
    ...screen.container.querySelectorAll("[data-slot=relative-time]"),
  ];
  expect(
    times.map((time) => time.querySelector("[aria-hidden]")?.textContent),
  ).toEqual([
    "Yesterday, 14:00",
    "Yesterday, 09:30",
    "Yesterday, 08:00",
    "Yesterday, 07:15",
  ]);
  // Spoken in full.
  await expect
    .element(screen.getByRole("option", { name: /28 Sep 2026 · 09:30/ }))
    .toBeVisible();
});

test("a version opens in its place with its own Restore, and the current one doesn't open", async () => {
  const onRestore = vi.fn();
  const screen = await render(
    <VersionList
      versions={[
        { id: "b", n: 2, author: null, at: 2, kind: "auto", summary: "Second" },
        { id: "a", n: 1, author: null, at: 1, kind: "auto", summary: "First" },
      ]}
      currentId="b"
      onRestore={onRestore}
      renderVersion={(version) => <p>Goes back to {version.summary}</p>}
    />,
  );
  await expect
    .element(screen.getByRole("button", { name: /Second/ }))
    .not.toBeInTheDocument();
  const row = screen.getByRole("button", { name: /First/ });
  await expect.element(row).toHaveAttribute("aria-expanded", "false");
  await row.click();
  await expect.element(row).toHaveAttribute("aria-expanded", "true");
  await expect
    .element(screen.getByText("Goes back to First"))
    .toBeInTheDocument();
  await screen.getByRole("button", { name: "Restore version 1" }).click();
  expect(onRestore).toHaveBeenCalledWith("a");
});

test("a restored version keeps focus on its row, says its kind, and stays folded once another is current", async () => {
  const list = (currentId: string) => (
    <VersionList
      versions={[
        { id: "b", author: asha, at: "2026-09-29T10:00:00Z", kind: "auto" },
        { id: "a", author: asha, at: "2026-09-28T10:00:00Z", kind: "restore" },
      ]}
      currentId={currentId}
      onRestore={() => {}}
      renderVersion={() => <p>What changes</p>}
    />
  );
  const screen = await render(list("b"));
  await screen.getByRole("button", { name: /Before a restore/ }).click();
  const restore = screen.getByRole("button", { name: "Restore this version" });
  (restore.element() as HTMLElement).focus();
  await screen.rerender(list("a"));
  await expect
    .poll(() => document.activeElement?.getAttribute("data-slot"))
    .toBe("version-list-item");
  await screen.rerender(list("b"));
  await expect
    .element(screen.getByText("What changes"))
    .not.toBeInTheDocument();
});
