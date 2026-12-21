import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { UpdateStream, type UpdateStreamItem } from "./update-stream";

const NOW = Date.parse("2026-12-18T10:00:00Z");
const update = (id: string, replies: string[]): UpdateStreamItem => ({
  id,
  author: { name: "Priya Nair" },
  date: NOW,
  health: "on_track",
  body: `Update ${id}`,
  replies: replies.map((reply) => ({
    id: reply,
    author: { name: "Anu George" },
    date: NOW,
    body: `Reply ${reply}`,
  })),
});
const UPDATES = [
  update("u3", ["a"]),
  update("u2", ["b", "c"]),
  update("u1", ["d"]),
];

test("earlier updates fold, and a link into one opens the folds it is in", async () => {
  const screen = await render(
    <UpdateStream now={NOW} updates={UPDATES} initialCount={1} />,
  );
  await expect.element(screen.getByText("Reply a")).toBeInTheDocument();
  expect(screen.container.textContent).not.toContain("Update u2");
  await expect
    .element(screen.getByRole("button", { name: /Earlier updates · 2/ }))
    .toBeInTheDocument();

  await screen.rerender(
    <UpdateStream
      now={NOW}
      updates={UPDATES}
      initialCount={1}
      highlightedId="c"
    />,
  );
  await expect.element(screen.getByText("Reply c")).toBeVisible();
  await expect
    .element(screen.getByRole("button", { name: /Earlier updates · 1/ }))
    .toBeInTheDocument();
});
