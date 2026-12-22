import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import {
  ChangeReview,
  type ChangeReviewRow,
  type ChangeReviewTab,
} from "./change-review";

const ANSWERS = [
  { value: "update", label: "Update" },
  { value: "keep", label: "Keep" },
];

function tab(
  id: string,
  label: string,
  rows: ChangeReviewRow[],
  rest: Partial<ChangeReviewTab> = {},
): ChangeReviewTab {
  return {
    id,
    label,
    count: rows.length,
    groups: [{ id: "g", rows }],
    ...rest,
  };
}

test("an answer names its row and its value; a new row shows none picked; a held review ignores both", async () => {
  const onAnswer = vi.fn();
  const review = (held: boolean) => (
    <ChangeReview
      held={held}
      onAnswer={onAnswer}
      tabs={[
        tab("changing", "Changing", [
          { id: "cri", title: "CRI", answers: ANSWERS, value: "update" },
          { id: "ip", title: "IP", answers: ANSWERS, value: null, isNew: true },
        ]),
      ]}
    />
  );
  const screen = await render(review(false));
  const fresh = screen.getByRole("group", { name: "IP" });
  expect(
    fresh.element().querySelectorAll('[aria-pressed="true"]'),
  ).toHaveLength(0);
  await fresh.getByRole("button", { name: "Keep" }).click();
  expect(onAnswer.mock.calls).toEqual([["ip", "keep"]]);
  await screen.rerender(review(true));
  const update = fresh.getByRole("button", { name: "Update" });
  update.element().focus();
  (update.element() as HTMLElement).click();
  expect(onAnswer).toHaveBeenCalledTimes(1);
  expect(document.activeElement).toBe(update.element());
});

test("a typed value commits once, on blur or Enter; one that isn't a number is sent too, and says so", async () => {
  const onFieldChange = vi.fn();
  function Host() {
    const [value, setValue] = React.useState<string | null>("80");
    return (
      <ChangeReview
        onFieldChange={(id, next) => {
          onFieldChange(id, next);
          setValue(next);
        }}
        tabs={[
          tab("changing", "Changing", [
            {
              id: "cri",
              title: "CRI",
              field: { kind: "number", label: "CRI", value },
            },
          ]),
        ]}
      />
    );
  }
  const screen = await render(<Host />);
  const field = screen.getByRole("textbox", { name: "CRI" });
  await field.fill("90");
  expect(onFieldChange).not.toHaveBeenCalled();
  await userEvent.keyboard("{Enter}");
  (field.element() as HTMLElement).blur();
  expect(onFieldChange.mock.calls).toEqual([["cri", "90"]]);
  await field.fill("ninety");
  await userEvent.keyboard("{Enter}");
  // The host decides what it does with it; the review never shows text the host doesn't have.
  expect(onFieldChange).toHaveBeenLastCalledWith("cri", "ninety");
  await expect.element(screen.getByText("Enter a number")).toBeInTheDocument();
  await expect.element(field).toHaveValue("ninety");
  await field.fill("");
  await userEvent.keyboard("{Enter}");
  expect(onFieldChange).toHaveBeenLastCalledWith("cri", null);
});

test("opens on the first tab with rows, and an answer that empties it moves to the next, keeping focus", async () => {
  function Host() {
    const [kept, setKept] = React.useState(false);
    const row: ChangeReviewRow = {
      id: "cri",
      title: "CRI",
      answers: ANSWERS,
      value: kept ? "keep" : "update",
    };
    return (
      <ChangeReview
        onAnswer={(_, value) => setKept(value === "keep")}
        tabs={[
          tab("new", "New", []),
          tab("changing", "Changing", kept ? [] : [row]),
          tab("outdated", "Outdated", kept ? [row] : []),
        ]}
      />
    );
  }
  const screen = await render(<Host />);
  await expect
    .element(screen.getByRole("tab", { name: "Changing · 1" }))
    .toHaveAttribute("aria-selected", "true");
  await expect
    .element(screen.getByRole("tab", { name: "New · 0" }))
    .toHaveAttribute("aria-disabled", "true");
  await screen.getByRole("button", { name: "Keep" }).click();
  await expect
    .element(screen.getByRole("tab", { name: "Outdated · 1" }))
    .toHaveAttribute("aria-selected", "true");
  await expect
    .element(screen.getByText("Moved to Outdated"))
    .toBeInTheDocument();
  expect(screen.container.contains(document.activeElement)).toBe(true);
});

test("600 rows mount a page at a time, and an answer re-renders its own row only", async () => {
  // Rebuilt on every render, as a host that re-reads the impact does.
  const rowsOf = (answers: Record<string, string>): ChangeReviewRow[] =>
    Array.from({ length: 600 }, (_, n) => ({
      id: `v${n}`,
      title: `Version ${n}`,
      answers: ANSWERS.map((answer) => ({ ...answer })),
      value: answers[`v${n}`] ?? null,
    }));
  function Host() {
    const [answers, setAnswers] = React.useState<Record<string, string>>({});
    return (
      <div style={{ height: 300, overflow: "auto" }}>
        <ChangeReview
          tabs={[tab("changing", "Changing", rowsOf(answers))]}
          onAnswer={(id, value) =>
            setAnswers((prev) => ({ ...prev, [id]: value }))
          }
        />
      </div>
    );
  }
  const screen = await render(<Host />);
  const rows = () => [
    ...screen.container.querySelectorAll<HTMLElement>(
      '[data-slot="change-review-row"]',
    ),
  ];
  const mounted = rows().length;
  expect(mounted).toBeLessThanOrEqual(100);

  // Which rows an answer touches: React writes only what changed, so a row that re-rendered with
  // the same props shows nothing here; the props object on its fiber does.
  const propsOf = (el: HTMLElement) =>
    Object.entries(el).find(([key]) => key.startsWith("__reactProps$"))?.[1];
  const before = rows().map(propsOf);
  await screen
    .getByRole("group", { name: "Version 1", exact: true })
    .getByRole("button", { name: "Keep" })
    .click();
  await expect
    .poll(
      () => screen.container.querySelectorAll('[aria-pressed="true"]').length,
    )
    .toBe(1);
  const changed = rows()
    .slice(0, before.length)
    .flatMap((el, n) => (propsOf(el) === before[n] ? [] : [el.dataset.row]));
  expect(changed).toEqual(["v1"]);

  const scroller = screen.container.firstElementChild as HTMLElement;
  scroller.scrollTop = scroller.scrollHeight;
  await expect.poll(() => rows().length).toBeGreaterThan(mounted);
});

test("a value typed and left while the review is held is sent when the hold ends", async () => {
  const onFieldChange = vi.fn();
  const review = (held: boolean) => (
    <>
      <ChangeReview
        held={held}
        onFieldChange={onFieldChange}
        tabs={[
          tab("changing", "Changing", [
            {
              id: "cri",
              title: "CRI",
              field: { kind: "number", label: "CRI", value: "80" },
            },
          ]),
        ]}
      />
      <button type="button">Elsewhere</button>
    </>
  );
  const screen = await render(review(false));
  const field = screen.getByRole("textbox", { name: "CRI" });
  await field.fill("95");
  await screen.rerender(review(true));
  (field.element() as HTMLElement).blur();
  expect(onFieldChange).not.toHaveBeenCalled();
  await screen.rerender(review(false));
  await vi.waitFor(() =>
    expect(onFieldChange.mock.calls).toEqual([["cri", "95"]]),
  );
});

test("text that isn't a number is sent once, however many checks follow", async () => {
  const onFieldChange = vi.fn();
  const review = (held: boolean) => (
    <ChangeReview
      held={held}
      onFieldChange={onFieldChange}
      tabs={[
        tab("changing", "Changing", [
          {
            id: "cri",
            title: "CRI",
            field: { kind: "number", label: "CRI", value: "80" },
          },
        ]),
      ]}
    />
  );
  const screen = await render(review(false));
  const field = screen.getByRole("textbox", { name: "CRI" });
  await field.fill("95 lm");
  (field.element() as HTMLElement).blur();
  await vi.waitFor(() => expect(onFieldChange).toHaveBeenCalledTimes(1));
  for (const held of [true, false, true, false])
    await screen.rerender(review(held));
  expect(onFieldChange).toHaveBeenCalledTimes(1);
  await expect.element(field).toHaveValue("95 lm");
});

test("answering in a tab keeps it: a row landing in an earlier tab doesn't take the review there", async () => {
  function Host() {
    const [moved, setMoved] = React.useState(false);
    const rows = (ids: string[]): ChangeReviewRow[] =>
      ids.map((id) => ({
        id,
        title: `Row ${id}`,
        answers: ANSWERS,
        value: null,
      }));
    return (
      <ChangeReview
        onAnswer={() => setMoved(true)}
        tabs={[
          tab("changing", "Changing", rows(moved ? ["a"] : [])),
          tab("outdated", "Outdated", rows(moved ? ["b"] : ["a", "b"])),
        ]}
      />
    );
  }
  const screen = await render(<Host />);
  await screen
    .getByRole("group", { name: "Row a" })
    .getByRole("button", { name: "Update" })
    .click();
  await expect
    .element(screen.getByRole("tab", { name: "Changing · 1" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("tab", { name: "Outdated · 1" }))
    .toHaveAttribute("aria-selected", "true");
});
