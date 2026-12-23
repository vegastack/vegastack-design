import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import {
  ChangeReview,
  type ChangeReviewRow,
  type ChangeReviewTab,
} from "./change-review";
import geometryCss from "../../test/geometry.css?inline";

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

test("the host holds what is typed as it is typed; text that isn't a number is sent too, and says so once left", async () => {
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
  expect(onFieldChange.mock.calls).toEqual([["cri", "90"]]);
  await userEvent.keyboard("{Enter}");
  (field.element() as HTMLElement).blur();
  expect(onFieldChange).toHaveBeenCalledTimes(1);
  await field.fill("ninety");
  // The host decides what it does with it; the review never shows text the host doesn't have.
  expect(onFieldChange).toHaveBeenLastCalledWith("cri", "ninety");
  expect(screen.getByText("Enter a number").query()).toBeNull();
  await userEvent.keyboard("{Enter}");
  await expect.element(screen.getByText("Enter a number")).toBeInTheDocument();
  await expect.element(field).toHaveValue("ninety");
  await field.fill("");
  expect(onFieldChange).toHaveBeenLastCalledWith("cri", null);
});

/** A host that sends what it holds, and can check each new value before it lets Apply go. */
function Applying({
  onApply,
  checks = false,
}: {
  onApply: (value: string | null) => void;
  checks?: boolean;
}) {
  const [value, setValue] = React.useState<string | null>("24");
  const [checked, setChecked] = React.useState(value);
  React.useEffect(() => {
    if (!checks) return;
    const timer = setTimeout(() => setChecked(value), 60);
    return () => clearTimeout(timer);
  }, [checks, value]);
  return (
    <>
      <ChangeReview
        onFieldChange={(_, next) => setValue(next)}
        tabs={[
          tab("changing", "Changing", [
            {
              id: "beam",
              title: "Beam angle",
              field: { kind: "number", label: "Beam angle", value },
            },
          ]),
        ]}
      />
      <button
        type="button"
        disabled={checks && checked !== value}
        onClick={() => onApply(value)}
      >
        Apply
      </button>
    </>
  );
}

test("one press sends the value on screen, a script's too", async () => {
  const onApply = vi.fn();
  const screen = await render(<Applying onApply={onApply} />);
  const field = screen.getByRole("textbox", { name: "Beam angle" });
  const apply = screen.getByRole("button", { name: "Apply" });
  await field.fill("50");
  (apply.element() as HTMLElement).click();
  expect(onApply.mock.calls).toEqual([["50"]]);
});

test("a mouse press is never swallowed by a host that checks first", async () => {
  const onApply = vi.fn();
  const screen = await render(<Applying onApply={onApply} checks />);
  const field = screen.getByRole("textbox", { name: "Beam angle" });
  const apply = screen.getByRole("button", { name: "Apply" });
  await field.fill("36");
  await apply.click();
  expect(onApply.mock.calls).toEqual([["36"]]);
});

test("opens on the first tab that can be used, or `defaultTab`; one with nothing in it can't be", async () => {
  const field = { kind: "number", label: "250 becomes", value: null } as const;
  const tabs = [
    tab("new", "New", []),
    // Nothing counted, and still a value to replace: only lists hold it.
    tab("changing", "Changing", [{ id: "250", title: "250", field }], {
      count: 0,
    }),
    tab("unchanged", "Unchanged", [], { count: 5 }),
  ];
  const screen = await render(<ChangeReview tabs={tabs} />);
  await expect
    .element(screen.getByRole("tab", { name: "Changing · 0" }))
    .toHaveAttribute("aria-selected", "true");
  await expect
    .element(screen.getByRole("textbox", { name: "250 becomes" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("tab", { name: "New · 0" }))
    .toHaveAttribute("aria-disabled", "true");
  await screen.rerender(
    <ChangeReview key="default" tabs={tabs} defaultTab="unchanged" />,
  );
  await expect
    .element(screen.getByRole("tab", { name: "Unchanged · 5" }))
    .toHaveAttribute("aria-selected", "true");
  await screen.rerender(
    <ChangeReview key="unusable" tabs={tabs} defaultTab="new" />,
  );
  await expect
    .element(screen.getByRole("tab", { name: "Changing · 0" }))
    .toHaveAttribute("aria-selected", "true");
});

test("the open tab stays open when a re-check changes the counts, even to nothing", async () => {
  const row = { id: "a", title: "Row a" };
  const review = (changing: number, outdated: number) => (
    <ChangeReview
      tabs={[
        tab("changing", "Changing", changing ? [row] : []),
        tab("outdated", "Outdated", outdated ? [{ ...row, id: "b" }] : []),
      ]}
    />
  );
  const screen = await render(review(0, 1));
  const outdated = screen.getByRole("tab", { name: /^Outdated/ });
  await expect.element(outdated).toHaveAttribute("aria-selected", "true");
  for (const [changing, left] of [
    [1, 1],
    [1, 0],
  ] as const) {
    await screen.rerender(review(changing, left));
    await expect.element(outdated).toHaveTextContent(`Outdated · ${left}`);
    await expect.element(outdated).toHaveAttribute("aria-selected", "true");
  }
  await expect
    .element(screen.getByText("Nothing left here"))
    .toBeInTheDocument();
});

test("an answer that moves its row says where it went, and keeps the tab and the focus", async () => {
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
          tab("changing", "Changing", kept ? [] : [row]),
          tab("outdated", "Outdated", kept ? [row] : []),
        ]}
      />
    );
  }
  const screen = await render(<Host />);
  await screen.getByRole("button", { name: "Keep" }).click();
  await expect
    .element(screen.getByText("Moved to Outdated"))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("tab", { name: "Changing · 0" }))
    .toHaveAttribute("aria-selected", "true");
  expect(screen.container.contains(document.activeElement)).toBe(true);
});

/** The host's own pages, as a "Per version" value loads its versions. */
function usePages(total: number, first: number, size: number) {
  const [count, setCount] = React.useState(first);
  const [loading, setLoading] = React.useState(false);
  return {
    rows: Array.from({ length: count }, (_, n) => ({
      id: `v${n}`,
      title: `Version ${n}`,
    })),
    more: {
      hasMore: count < total,
      loading,
      onLoadMore: async () => {
        setLoading(true);
        await new Promise((resolve) => setTimeout(resolve, 5));
        setCount((n) => Math.min(n + size, total));
        setLoading(false);
      },
    },
  };
}

test.each([
  { total: 320, first: 100, size: 100, nested: false },
  { total: 180, first: 25, size: 50, nested: true },
])(
  "every row arrives when the host pages too: $total, $size at a time",
  async ({ total, first, size, nested }) => {
    function Host() {
      const { rows, more } = usePages(total, first, size);
      return (
        <div style={{ height: 300, overflow: "auto" }}>
          <ChangeReview
            tabs={[
              tab("changing", "Changing", [], {
                count: total,
                groups: [
                  nested
                    ? {
                        id: "g",
                        rows: [{ id: "beam", title: "Beam", rows, more }],
                      }
                    : { id: "g", rows, more },
                ],
              }),
            ]}
          />
        </div>
      );
    }
    const screen = await render(<Host />);
    const scroller = screen.container.firstElementChild as HTMLElement;
    await expect
      .poll(
        () => {
          scroller.scrollTop = scroller.scrollHeight;
          return scroller.querySelectorAll('[data-row^="v"]').length;
        },
        { timeout: 8000, interval: 50 },
      )
      .toBe(total);
  },
);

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

test("typing goes on through a hold, and the last value is sent when it ends", async () => {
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
  await field.fill("9");
  await screen.rerender(review(true));
  await userEvent.keyboard("5");
  (field.element() as HTMLElement).blur();
  await expect.element(field).toHaveValue("95");
  expect(onFieldChange.mock.calls).toEqual([["cri", "9"]]);
  await screen.rerender(review(false));
  expect(onFieldChange.mock.calls).toEqual([
    ["cri", "9"],
    ["cri", "95"],
  ]);
  // Left and sent: the field shows what the host holds again.
  await expect.element(field).toHaveValue("80");
});

test.each([
  ["as its row moves", false],
  ["while the hold still runs", true],
])(
  "a value typed in a hold is sent once, to the host of then, when its field goes %s",
  async (_name, early) => {
    const old = vi.fn();
    const now = vi.fn();
    const row: ChangeReviewRow = {
      id: "cri",
      title: "CRI",
      field: { kind: "number", label: "CRI", value: "80" },
    };
    const review = (
      held: boolean,
      moved: boolean,
      onFieldChange: typeof old,
    ) => (
      <ChangeReview
        held={held}
        onFieldChange={onFieldChange}
        tabs={[
          tab("changing", "Changing", moved ? [] : [row], { keepOpen: true }),
          tab("ready", "Ready", moved ? [row] : []),
        ]}
      />
    );
    const screen = await render(review(false, false, old));
    const field = screen.getByRole("textbox", { name: "CRI" });
    await field.fill("9");
    await screen.rerender(review(true, false, old));
    await userEvent.keyboard("5");
    expect(old.mock.calls).toEqual([["cri", "9"]]);
    if (early) {
      await screen.rerender(review(true, true, old));
      await expect.poll(() => field.query()).toBeNull();
      expect(old).toHaveBeenCalledOnce();
    }
    await screen.rerender(review(false, true, now));
    await expect.poll(() => now.mock.calls).toEqual([["cri", "95"]]);
    await screen.rerender(review(false, true, now));
    expect(now).toHaveBeenCalledOnce();
    expect(old).toHaveBeenCalledOnce();
  },
);

test("a row that moves inside its tab keeps the focus, and typing goes on in its new place", async () => {
  function Host() {
    const [value, setValue] = React.useState<string | null>(null);
    const row: ChangeReviewRow = {
      id: "cri",
      title: "CRI",
      field: { kind: "number", label: "CRI", value },
    };
    return (
      <>
        <ChangeReview
          onFieldChange={(_, next) => setValue(next)}
          tabs={[
            {
              id: "changing",
              label: "Changing",
              count: 1,
              groups: [
                { id: "todo", title: "To do", rows: value ? [] : [row] },
                { id: "done", title: "Done", rows: value ? [row] : [] },
              ],
            },
          ]}
        />
        <output>{value}</output>
      </>
    );
  }
  const screen = await render(<Host />);
  const field = screen.getByRole("textbox", { name: "CRI" });
  await field.click();
  await userEvent.keyboard("9");
  await expect.element(screen.getByText("Done")).toBeInTheDocument();
  await expect.element(field).toHaveFocus();
  await userEvent.keyboard("5");
  await expect.element(field).toHaveValue("95");
  // A press on empty ground is the person's own: a later read never brings the focus back.
  (document.activeElement as HTMLElement).blur();
  await screen.rerender(<Host />);
  expect(document.activeElement).toBe(document.body);
});

test("the value sent as a hold ends goes to the host as it is then, not as it was before", async () => {
  const onChange = vi.fn();
  // The host skips a value it already holds, reading it from the render it was called in.
  const review = (value: string, held: boolean) => (
    <ChangeReview
      held={held}
      onFieldChange={(_, next) => {
        if (next !== value) onChange(next);
      }}
      tabs={[
        tab("changing", "Changing", [
          {
            id: "250",
            title: "250",
            field: { kind: "number", label: "250 becomes", value },
          },
        ]),
      ]}
    />
  );
  const screen = await render(review("200", false));
  const field = screen.getByRole("textbox", { name: "250 becomes" });
  await field.fill("2");
  await screen.rerender(review("200", true));
  await field.fill("200");
  await screen.rerender(review("2", false));
  expect(onChange.mock.calls).toEqual([["2"], ["200"]]);
});

test("a refused value says so once it is left, and stays refused; not while it is typed", async () => {
  // A host that takes 100 and up, and answers after a check that holds the review.
  function Host() {
    const [value, setValue] = React.useState("120");
    const [held, setHeld] = React.useState(false);
    const refused = Number(value) < 100;
    return (
      <ChangeReview
        held={held}
        onFieldChange={(_, next) => {
          setHeld(true);
          setTimeout(() => {
            setValue(next ?? "");
            setHeld(false);
          }, 40);
        }}
        tabs={[
          tab("changing", "Changing", [
            {
              id: "250",
              title: "250",
              missing: refused,
              field: {
                kind: "number",
                label: "250 becomes",
                value,
                invalid: refused ? "At least 100" : undefined,
              },
            },
          ]),
        ]}
      />
    );
  }
  const screen = await render(<Host />);
  const review = screen.container.querySelector('[data-slot="change-review"]')!;
  const field = screen.getByRole("textbox", { name: "250 becomes" });
  const message = screen.getByText("At least 100");
  const answered = () =>
    expect.poll(() => review.getAttribute("data-held")).toBeNull();

  await field.fill("15");
  await answered();
  expect(message.query()).toBeNull();
  await expect.element(field).not.toHaveAttribute("aria-invalid");

  (field.element() as HTMLElement).blur();
  await expect.element(message).toBeInTheDocument();
  await expect.element(field).toHaveAttribute("aria-invalid", "true");
  await expect.element(field).toHaveAccessibleDescription("At least 100");
  await expect.element(field).toHaveValue("15");

  // Left while the next value is being checked: the refusal of the last one isn't shown for it.
  await field.fill("150");
  (field.element() as HTMLElement).blur();
  expect(review.hasAttribute("data-held")).toBe(true);
  expect(message.query()).toBeNull();
  await answered();
  expect(message.query()).toBeNull();
  await expect.element(field).toHaveValue("150");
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

/** Real utilities, for the tests that read where things land. */
function styled(node: HTMLElement | null) {
  if (!node) return;
  const style = document.createElement("style");
  style.textContent = geometryCss;
  document.head.append(style);
  return () => style.remove();
}

test("a long choice ends in an ellipsis, closed and in its list, with the whole of it on hover", async () => {
  const label = "Aluminium, powder coated, textured, traffic white RAL 9016";
  const options = [
    { value: "a", label },
    { value: "b", label: "Steel" },
  ];
  const screen = await render(
    <ChangeReview
      ref={styled}
      tabs={[
        tab("changing", "Changing", [
          {
            id: "finish",
            title: "Finish",
            field: { kind: "choice", label: "Finish", value: "a", options },
          },
          {
            id: "body",
            title: "Body",
            answers: [
              ...options,
              { value: "c", label: "Brass" },
              { value: "d", label: "Zinc" },
            ],
            value: "a",
          },
        ]),
      ]}
    />,
  );
  /** The text is cut by an ellipsis inside the box, and the box or the text says all of it. */
  const cut = (box: Element) => {
    const text = [box, ...box.querySelectorAll("*")].find(
      (el) =>
        el.scrollWidth > el.clientWidth &&
        getComputedStyle(el).textOverflow === "ellipsis",
    );
    return (
      !!text &&
      text.getBoundingClientRect().right <= box.getBoundingClientRect().right &&
      !!text.closest(`[title="${label}"]`)
    );
  };
  for (const name of ["Finish", "Body"]) {
    const trigger = screen.getByRole("combobox", { name });
    expect(cut(trigger.element())).toBe(true);
    await trigger.click();
    const option = screen.getByRole("option", { name: label });
    await expect.element(option).toBeVisible();
    expect(cut(option.element())).toBe(true);
    await userEvent.keyboard("{Escape}");
    await expect.element(option).not.toBeInTheDocument();
  }
});

test("with `maxHeight` the rows scroll under the tabs, and still arrive a page at a time", async () => {
  const rows = Array.from({ length: 120 }, (_, n) => ({
    id: `v${n}`,
    title: `Version ${n}`,
  }));
  const screen = await render(
    <ChangeReview
      ref={styled}
      maxHeight="12rem"
      tabs={[tab("new", "New", rows), tab("same", "Unchanged", rows)]}
    />,
  );
  const region = screen.getByRole("region", { name: "New" }).element();
  expect(region.clientHeight).toBeLessThanOrEqual(192);
  expect(region.querySelector('[role="tab"]')).toBeNull();
  await expect
    .poll(() => {
      region.scrollTop = region.scrollHeight;
      return region.querySelectorAll('[data-slot="change-review-row"]').length;
    })
    .toBe(120);
});

test.each([0, 1, 2, 3, 4, 5])("probe %s", async (run) => {
  const rows = Array.from({ length: 120 }, (_, n) => ({
    id: `v${n}`,
    title: `Version ${n}`,
  }));
  const screen = await render(
    <ChangeReview
      ref={styled}
      maxHeight="12rem"
      tabs={[tab("new", "New", rows), tab("same", "Unchanged", rows)]}
    />,
  );
  const region = screen.getByRole("region", { name: "New" }).element();
  const t0 = performance.now();
  const at = () => Math.round(performance.now() - t0);
  const log: string[] = [];
  let frames = 0;
  let live = true;
  const tick = () => {
    frames++;
    if (live) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  const tail = region.querySelector('[data-slot="load-more"]');
  log.push(
    `tail=${tail?.outerHTML.slice(0, 200)} overflow=${getComputedStyle(region).overflowY} client=${region.clientHeight} scroll=${region.scrollHeight} hidden=${document.hidden} win=${innerWidth}x${innerHeight}`,
  );
  const watch = (name: string, root: Element | null, rootMargin: string) => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) =>
          log.push(
            `${name}@${at()}:${e.isIntersecting} top=${Math.round(e.boundingClientRect.top)} root=${Math.round(e.rootBounds?.top ?? -1)}-${Math.round(e.rootBounds?.bottom ?? -1)}`,
          ),
        ),
      { root, rootMargin },
    );
    if (tail) io.observe(tail);
    return io;
  };
  const all = [
    watch("own", region, "0px 0px 320px 0px"),
    watch("plain", region, "0px"),
    watch("view", null, "0px"),
  ];
  let last = 0;
  const once = run % 2 === 1;
  let scrolled = false;
  while (at() < 6000) {
    if (!once || !scrolled) region.scrollTop = region.scrollHeight;
    scrolled = true;
    const n = region.querySelectorAll('[data-slot="change-review-row"]').length;
    if (n !== last) {
      last = n;
      log.push(`rows=${n}@${at()} frames=${frames} top=${region.scrollTop}`);
      scrolled = false;
    }
    if (n === 120) break;
    await new Promise((done) => setTimeout(done, 50));
  }
  live = false;
  all.forEach((io) => io.disconnect());
  console.log(
    `PROBE ${run} end=${at()} frames=${frames} rows=${last}\n  ` +
      log.join("\n  "),
  );
});
