import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { RecordCard } from "./record-card";

const card = () =>
  document.querySelector<HTMLElement>('[data-slot="record-card"]')!;

test("a restricted record never shows its title, key, meta, status, link or the caller's identifying attributes", async () => {
  await render(
    <RecordCard
      state="restricted"
      verb="updated"
      kind="Task"
      title="Board pay review"
      meta="#61 · Due Fri"
      status={{ group: "unstarted", label: "Todo" }}
      href="/tasks/61"
      onOpen={() => {}}
      id="task-61"
      aria-label="Board pay review"
      data-record-id="61"
    />,
  );
  const root = card();
  const html = root.outerHTML;
  expect(root.textContent).toContain("Restricted task");
  expect(root.textContent).toContain("Updated");
  for (const secret of [
    "Board pay review",
    "#61",
    "Due Fri",
    "Todo",
    "/tasks/61",
    "task-61",
  ])
    expect(html).not.toContain(secret);
  expect(root.querySelector("a, button")).toBeNull();
  expect(root.dataset.recordId).toBeUndefined();
});

test("a deleted record reads Deleted <kind> for everyone and opens nothing", async () => {
  await render(
    <RecordCard
      state="deleted"
      kind="Task"
      title="Old fixture list"
      href="/tasks/9"
    />,
  );
  expect(card().textContent).toContain("Deleted task");
  expect(card().outerHTML).not.toContain("Old fixture list");
  expect(card().querySelector("a, button")).toBeNull();
});
