import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { beforeAll, expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { loadGeist } from "../../test/geist";
import "../../test/geometry.css";
import {
  KpiCard,
  KpiGrid,
  kpiGridColumns,
  kpiGridCompactColumns,
  sparkPaths,
} from "./kpi-card";

// What fits on a tile line is measured in the product face.
beforeAll(loadGeist);

test("names the tile 'label: value, delta' and renders the Stat parts", async () => {
  const ref = React.createRef<HTMLDivElement>();
  const screen = await render(
    <KpiCard
      ref={ref}
      label="Runs"
      value="1,284"
      delta={{ text: "+12% vs last week", direction: "up", tone: "positive" }}
    />,
  );
  const tile = screen.getByRole("group", {
    name: "Runs: 1,284, +12% vs last week",
  });
  await expect.element(tile).toHaveAttribute("data-slot", "kpi-card");
  expect(ref.current).toBe(tile.element());
  const value = screen
    .getByText("1,284")
    .element()
    .closest('[data-slot="stat-value"]') as HTMLElement;
  expect(value.className).toContain("text-3xl");
  const delta = screen.getByText("+12% vs last week");
  await expect.element(delta).toHaveAttribute("data-intent", "up");
  await expect.element(delta).toHaveAttribute("data-tone", "positive");
  await expectNoA11yViolations(screen.container);
});

test("the unit sits muted after the value; only the change takes the tone; Measured is no badge", async () => {
  const screen = await render(
    <KpiCard
      label="Hours recorded"
      value="9.6"
      unit="h"
      delta={{
        text: "↑ 2.1 h",
        vs: "vs previous",
        direction: "up",
        tone: "warning",
      }}
      basis="measured"
      note="As of 02:10"
    />,
  );
  await expect
    .element(
      screen.getByRole("group", {
        name: "Hours recorded: 9.6 h, ↑ 2.1 h vs previous, As of 02:10",
      }),
    )
    .toBeInTheDocument();
  const unit = screen.getByText("h", { exact: true }).element() as HTMLElement;
  expect(unit.dataset.slot).toBe("kpi-card-unit");
  expect(unit.className).toContain("text-muted-foreground");
  const change = screen.getByText("↑ 2.1 h").element() as HTMLElement;
  expect(change.className).toContain("text-warning-text");
  expect(
    (screen.getByText("vs previous").element() as HTMLElement).className,
  ).toContain("text-muted-foreground");
  expect(
    screen.container.querySelector('[data-slot="basis-badge"]'),
  ).toBeNull();
  await expectNoA11yViolations(screen.container);
});

test("a notice chip stands in for a change", async () => {
  const screen = await render(
    <KpiCard
      label="Active spaces"
      value="15"
      unit="of 22"
      notice="Since 2 Dec"
    />,
  );
  const chip = screen.getByText("Since 2 Dec").element().closest("[data-slot]");
  expect(chip?.getAttribute("data-slot")).toBe("kpi-card-notice");
});

test("omits the delta from the name when absent; a number value reads as text", async () => {
  const screen = await render(<KpiCard label="Agents" value={7} />);
  await expect
    .element(screen.getByRole("group", { name: "Agents: 7" }))
    .toBeInTheDocument();
});

test("a non-text value is named from the rendered label, value and delta", async () => {
  const screen = await render(
    <KpiCard
      label="Cost"
      value={<span>$12.40</span>}
      delta={{ text: "No change", direction: "flat", tone: "neutral" }}
    />,
  );
  await expect
    .element(screen.getByRole("group", { name: "Cost $12.40 No change" }))
    .toBeInTheDocument();
});

test("a non-text value's name keeps the whole change line, its comparison included", async () => {
  const screen = await render(
    <KpiCard
      label="Cost"
      value={<span>$12.40</span>}
      delta={{
        text: "↑ 4%",
        vs: "vs previous",
        direction: "up",
        tone: "negative",
      }}
    />,
  );
  await expect
    .element(
      screen.getByRole("group", { name: "Cost $12.40 ↑ 4% vs previous" }),
    )
    .toBeInTheDocument();
});

test("a linked tile with a non-text value still names its link with the value", async () => {
  const screen = await render(
    <KpiCard
      label="Cost"
      value={<span>$12.40</span>}
      linkRender={<a href="/cost" />}
    />,
  );
  await expect
    .element(screen.getByRole("link", { name: "Cost $12.40" }))
    .toHaveAttribute("href", "/cost");
  await expectNoA11yViolations(screen.container);
});

test("delta tone sets the ink, independent of direction", async () => {
  const screen = await render(
    <div>
      <KpiCard
        label="Errors"
        value="31"
        delta={{ text: "+4", direction: "up", tone: "negative" }}
      />
      <KpiCard
        label="Latency"
        value="1.2 s"
        delta={{ text: "−0.3 s", direction: "down", tone: "positive" }}
      />
      <KpiCard
        label="Seats"
        value="40"
        delta={{ text: "No change", direction: "flat", tone: "neutral" }}
      />
    </div>,
  );
  const cls = (text: string) =>
    (screen.getByText(text).element() as HTMLElement).className;
  expect(cls("+4")).toContain("text-destructive-text");
  expect(cls("+4")).not.toContain("text-success-text");
  expect(cls("−0.3 s")).toContain("text-success-text");
  expect(cls("−0.3 s")).not.toContain("text-destructive-text");
  expect(cls("No change")).toContain("text-muted-foreground");
});

test("no value: a muted dash at the value's size with the reason as a chip, one rule", async () => {
  const screen = await render(
    <KpiCard
      label="Helpful"
      value={null}
      empty="Needs 5 ratings"
      tone="success"
    />,
  );
  const value = document.querySelector<HTMLElement>(
    '[data-slot="stat-value"]',
  )!;
  expect(value.dataset.empty).toBe("");
  expect(value.className).toContain("text-muted-foreground");
  expect(value.className).not.toContain("text-success-text");
  expect(value.textContent).toContain("—");
  await expect.element(screen.getByText("Needs 5 ratings")).toBeVisible();
  await expect
    .element(
      screen.getByRole("group", { name: "Helpful: No value, Needs 5 ratings" }),
    )
    .toBeInTheDocument();
  await expectNoA11yViolations(screen.container);
});

test("tone inks the value with the family's text ink", async () => {
  await render(<KpiCard label="Success" value="62%" tone="danger" />);
  const value = document.querySelector<HTMLElement>(
    '[data-slot="stat-value"]',
  )!;
  expect(value.dataset.tone).toBe("danger");
  expect(value.className).toContain("text-destructive-text");
});

test("loading shows the large StatSkeleton plus a change-line bar, busy", async () => {
  const screen = await render(<KpiCard label="Runs" value="12" loading />);
  const tile = screen.getByRole("group", { name: "Runs" });
  await expect.element(tile).toHaveAttribute("aria-busy", "true");
  const skeleton = document.querySelector('[data-slot="stat-skeleton"]');
  expect(skeleton?.getAttribute("data-size")).toBe("lg");
  expect(document.querySelector('[data-slot="stat-value"]')).toBeNull();
  expect(
    tile.element().querySelector('[data-slot="skeleton"].h-3.w-24'),
  ).not.toBeNull();
  await expectNoA11yViolations(screen.container);
});

test("spark draws a line over a soft area in the tile's ink, last 120 points", async () => {
  const many = Array.from({ length: 150 }, (_, i) => (i % 7) + 1);
  const screen = await render(
    <KpiCard label="Tokens" value="12K" spark={many} series={3} />,
  );
  const svg = screen.container.querySelector('[data-slot="kpi-card-spark"]');
  expect(svg).not.toBeNull();
  expect(svg?.getAttribute("aria-hidden")).toBe("true");
  expect(svg?.getAttribute("class")).toContain("text-chart-3");
  expect(svg?.querySelectorAll("path")).toHaveLength(2);
  expect(sparkPaths(many)?.count).toBe(120);
});

test("a spark draws only with at least three points of data: no flat line and a cliff", async () => {
  const screen = await render(
    <KpiCard label="Runs" value="12" spark={[0, 0, 0, 0, 0, 0, 9, 4]} />,
  );
  expect(
    screen.container.querySelector('[data-slot="kpi-card-spark"]'),
  ).toBeNull();
  expect(sparkPaths([0, 2, 0, 3, 5])).not.toBeNull();
  expect(sparkPaths([4])).toBeNull();
});

test("a tone wins over a series for the spark", async () => {
  const screen = await render(
    <KpiCard
      label="Success"
      value="98%"
      tone="success"
      series={2}
      spark={[1, 2, 3]}
    />,
  );
  expect(
    screen.container
      .querySelector('[data-slot="kpi-card-spark"]')
      ?.getAttribute("class"),
  ).toContain("text-success");
});

test("hint renders an InfoHint beside the label", async () => {
  const screen = await render(
    <KpiCard label="Runs" value="12" hint="Every run that started." />,
  );
  const hint = screen.getByRole("button", { name: "About Runs" });
  await expect.element(hint).toHaveAttribute("data-slot", "info-hint");
  await userEvent.click(hint);
  await expect
    .element(screen.getByText("Every run that started."))
    .toBeVisible();
  await userEvent.keyboard("{Escape}");
});

test("linkRender makes the whole tile one link named like the tile; the hint stays outside it", async () => {
  const screen = await render(
    <KpiCard
      label="Runs"
      value="1,284"
      hint="Every run that started."
      delta={{ text: "+12%", direction: "up", tone: "positive" }}
      linkRender={<a href="/agents/runs" className="custom" />}
    />,
  );
  const link = screen.getByRole("link", { name: "Runs: 1,284, +12%" });
  await expect.element(link).toHaveAttribute("href", "/agents/runs");
  await expect.element(link).toHaveAttribute("data-slot", "kpi-card-link");
  const el = link.element() as HTMLElement;
  expect(el.className).toContain("absolute");
  expect(el.className).toContain("inset-0");
  expect(el.className).toContain("custom");
  // No nested interactive content: the hint is a sibling of the link, not inside it.
  const hint = screen.getByRole("button", { name: "About Runs" }).element();
  expect(el.contains(hint)).toBe(false);
  // A linked tile is named by its link, not by a second group with the same name.
  expect(screen.container.querySelector('[role="group"]')).toBeNull();
  el.focus();
  expect(document.activeElement).toBe(el);
  await expectNoA11yViolations(screen.container);
});

test("KpiGrid sizes tiles to its container; neither a label nor a value truncates", async () => {
  const ref = React.createRef<HTMLDivElement>();
  const screen = await render(
    <KpiGrid ref={ref} data-testid="grid">
      <KpiCard label="Runs" value="1" />
      <KpiCard label="Failures" value="0" />
    </KpiGrid>,
  );
  const grid = screen.getByTestId("grid");
  await expect.element(grid).toHaveAttribute("data-slot", "kpi-grid");
  expect(ref.current).toBe(grid.element());
  // Container-sized, balanced tracks, never viewport breakpoints.
  const tiles = grid.element();
  expect(tiles.className).toContain("@min-[18rem]/kpi-grid:grid-cols-2");
  for (const cls of ["sm:grid-cols-3", "lg:grid-cols-4", "xl:grid-cols-7"])
    expect(tiles.classList.contains(cls)).toBe(false);
  // Neither the label nor the value is ever cut.
  const label = grid.element().querySelector('[data-slot="stat-label"]')!;
  expect(label.parentElement!.className).not.toContain("line-clamp");
  expect(
    grid
      .element()
      .querySelector('[data-slot="stat-value"]')!
      .classList.contains("truncate"),
  ).toBe(false);
});

test("kpiGridColumns: only counts that fill every row", () => {
  expect(kpiGridColumns(4)).toEqual([
    "@min-[18rem]/kpi-grid:grid-cols-2",
    "@min-[37rem]/kpi-grid:grid-cols-4",
  ]);
  expect(kpiGridColumns(3)).toEqual(["@min-[27.5rem]/kpi-grid:grid-cols-3"]);
  expect(kpiGridColumns(1)).toEqual([]);
  expect(kpiGridColumns(5)).toEqual(["@min-[46.5rem]/kpi-grid:grid-cols-5"]);
  expect(kpiGridColumns(6)).toEqual([
    "@min-[18rem]/kpi-grid:grid-cols-2",
    "@min-[27.5rem]/kpi-grid:grid-cols-3",
    "@min-[56rem]/kpi-grid:grid-cols-6",
  ]);
  expect(kpiGridColumns(9)).toBeNull();
});

test("four tiles in a 560px container sit two by two, never three and one", async () => {
  const screen = await render(
    <div style={{ width: 560 }}>
      <KpiGrid>
        <>
          {["A", "B", "C", "D"].map((l) => (
            <KpiCard key={l} label={l} value="1" />
          ))}
        </>
      </KpiGrid>
    </div>,
  );
  const tops = [
    ...screen.container.querySelectorAll('[data-slot="kpi-card"]'),
  ].map((t) => Math.round(t.getBoundingClientRect().top));
  expect(new Set(tops).size).toBe(2);
  expect(tops[0]).toBe(tops[1]);
  expect(tops[2]).toBe(tops[3]);
});

test("a narrowed grid measures its own width: four tiles at 280px stack", async () => {
  const screen = await render(
    <div style={{ width: 800 }}>
      <KpiGrid style={{ width: 280 }}>
        {["A", "B", "C", "D"].map((l) => (
          <KpiCard key={l} label={l} value="1" />
        ))}
      </KpiGrid>
    </div>,
  );
  const tops = [
    ...screen.container.querySelectorAll('[data-slot="kpi-card"]'),
  ].map((t) => Math.round(t.getBoundingClientRect().top));
  // Under 18rem one a row, never the parent's four columns.
  expect(new Set(tops).size).toBe(4);
});

test("values sit on one line across a row, whichever lines a neighbour leaves out", async () => {
  const screen = await render(
    <div style={{ width: 720 }}>
      <KpiGrid>
        <KpiCard label="Total provider cost" value="$4.10" />
        <KpiCard label="Transcription and other services" value="$0.20" />
        <KpiCard
          label="Web search"
          value="$0.03"
          delta={{ text: "+2%", direction: "up", tone: "neutral" }}
        />
        <KpiCard label="Model" value="$3.87" spark={[1, 2, 3, 4]} />
      </KpiGrid>
    </div>,
  );
  const values = [
    ...screen.container.querySelectorAll<HTMLElement>(
      '[data-slot="stat-value"]',
    ),
  ];
  const tops = values.map((v) => Math.round(v.getBoundingClientRect().top));
  expect(new Set(tops).size).toBe(1);
  // The long label did wrap to its second line: the alignment is the shared rows', not luck.
  const label = screen.container.querySelectorAll<HTMLElement>(
    '[data-slot="stat-label"]',
  )[1]!;
  expect(label.getBoundingClientRect().height).toBeGreaterThan(
    parseFloat(getComputedStyle(label).lineHeight) * 1.5,
  );
});

test("a long change and comparison wrap inside a narrow tile, never past it", async () => {
  const screen = await render(
    <div style={{ width: 150 }}>
      <KpiCard
        label="Cost"
        value="$4"
        delta={{
          text: "↑ $1,204,551,234.55 more than the period before",
          vs: "vs previous billing period",
          direction: "up",
          tone: "negative",
        }}
      />
    </div>,
  );
  const tile = screen.container
    .querySelector<HTMLElement>('[data-slot="kpi-card"]')!
    .getBoundingClientRect();
  for (const el of screen.container.querySelectorAll<HTMLElement>(
    '[data-slot="kpi-card-change"] > *',
  ))
    expect(el.getBoundingClientRect().right).toBeLessThanOrEqual(tile.right);
});

test("the freshness is never cut: it wraps under the badge in a narrow tile", async () => {
  const screen = await render(
    <div style={{ width: 150 }}>
      <KpiCard
        label="Connected-app users"
        value="4"
        basis="estimated"
        note="As of 4:10 AM · files found up to 3 Dec"
      />
    </div>,
  );
  const note = screen.container.querySelector<HTMLElement>(
    '[data-slot="kpi-card-note"]',
  )!;
  expect(getComputedStyle(note).textOverflow).not.toBe("ellipsis");
  expect(note.scrollWidth).toBeLessThanOrEqual(note.clientWidth);
  const tile = screen.container.querySelector<HTMLElement>(
    '[data-slot="kpi-card"]',
  )!;
  expect(note.getBoundingClientRect().right).toBeLessThanOrEqual(
    tile.getBoundingClientRect().right,
  );
});

/** Whether any "·" in `el` sits at the start of a rendered line (left of the text before it). */
function dotStartsALine(el: HTMLElement): boolean {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const chars: { node: Text; i: number }[] = [];
  for (
    let n = walker.nextNode() as Text | null;
    n;
    n = walker.nextNode() as Text | null
  )
    for (let i = 0; i < n.data.length; i++)
      if (n.data[i]!.trim()) chars.push({ node: n, i });
  const rect = (c: { node: Text; i: number }) => {
    const r = document.createRange();
    r.setStart(c.node, c.i);
    r.setEnd(c.node, c.i + 1);
    return r.getBoundingClientRect();
  };
  return chars.some((c, k) => {
    if (c.node.data[c.i] !== "·" || k === 0) return false;
    return rect(c).top > rect(chars[k - 1]!).top + 1;
  });
}

test.each([
  { notice: "Since 3 Dec", note: "As of 3:35 AM · files found up to 3 Dec" },
  { notice: "Since 3 Dec ", note: "As of 3:35 AM" },
  { notice: undefined, note: "As of 3:35 AM · files found up to 3 Dec" },
])("no meta line starts with a separator (%o)", async ({ notice, note }) => {
  for (const width of [110, 130, 150, 170, 200]) {
    const screen = await render(
      <div style={{ width }}>
        <KpiCard
          label="Overdue"
          value="3"
          basis="estimated"
          notice={notice}
          note={note}
        />
      </div>,
    );
    const meta = screen.container.querySelector<HTMLElement>(
      '[data-slot="kpi-card-meta"]',
    )!;
    expect(dotStartsALine(meta)).toBe(false);
    await screen.unmount();
  }
});

test("a loading tile's placeholders take the loaded tiles' lines: values line up in a mixed row", async () => {
  const screen = await render(
    <div style={{ width: 720 }}>
      <KpiGrid>
        <KpiCard label="Runs" value="12" />
        <KpiCard label="Waiting on you" value="3" loading />
        <KpiCard label="Helpful" value="98%" />
        <KpiCard label="Median run" value="4 s" />
      </KpiGrid>
    </div>,
  );
  const value = screen.container.querySelector<HTMLElement>(
    '[data-slot="stat-value"]',
  )!;
  const bar = screen.container.querySelector<HTMLElement>(
    '[data-slot="stat-skeleton-value"]',
  )!;
  expect(Math.round(bar.getBoundingClientRect().top)).toBe(
    Math.round(value.getBoundingClientRect().top),
  );
});

test("kpiGridCompactColumns: pairs from 17rem, an odd last tile spans until a full row fits", () => {
  expect(kpiGridCompactColumns(1)).toEqual([]);
  expect(kpiGridCompactColumns(4)).toEqual([
    "@min-[17rem]/kpi-grid:grid-cols-2",
    "@min-[37rem]/kpi-grid:grid-cols-4",
  ]);
  expect(kpiGridCompactColumns(3)).toEqual([
    "@min-[17rem]/kpi-grid:grid-cols-2",
    "@min-[17rem]/kpi-grid:[&>:last-child:nth-child(odd)]:col-span-2",
    "@min-[27.5rem]/kpi-grid:[&>:last-child:nth-child(odd)]:col-span-1",
    "@min-[27.5rem]/kpi-grid:grid-cols-3",
  ]);
  expect(kpiGridCompactColumns(7)).toBeNull();
});

test("the hint follows the label's last word: a label that fits keeps one line", async () => {
  const screen = await render(
    <div style={{ width: 164 }}>
      <KpiCard
        label="Tasks completed"
        value="3"
        hint="Tasks closed in the range."
      />
    </div>,
  );
  const label = screen.container.querySelector<HTMLElement>(
    '[data-slot="stat-label"]',
  )!;
  const hint = screen.getByRole("button", { name: "About Tasks completed" });
  const lines = label.parentElement!.getBoundingClientRect().height;
  expect(lines).toBeLessThan(
    parseFloat(getComputedStyle(label).lineHeight) * 1.5,
  );
  // Beside the text, not pushed to the tile's far edge.
  expect(
    (hint.element() as HTMLElement).getBoundingClientRect().left -
      label.getBoundingClientRect().right,
  ).toBeLessThan(8);
});

test("a notice sits on the badge's line where it fits and wraps at its words, never cut", async () => {
  // In Geist, "Estimated" and "Since 3 Dec" fit a 180px tile's line; a narrower one puts the
  // notice under the badge, whole.
  const screen = await render(
    <div style={{ width: 180 }}>
      <KpiCard
        label="Active people"
        value="6"
        basis="estimated"
        notice="Since 3 Dec"
      />
      <KpiCard
        label="Growth"
        value="+40.3"
        unit="MB a day"
        basis="estimated"
        notice="Comparison partly counted"
      />
    </div>,
  );
  const [first, second] = [
    ...screen.container.querySelectorAll<HTMLElement>(
      '[data-slot="kpi-card-notice"]',
    ),
  ];
  const badge = screen.container.querySelector<HTMLElement>(
    '[data-slot="basis-badge"]',
  )!;
  expect(first!.parentElement!.dataset.slot).toBe("kpi-card-meta");
  expect(
    Math.abs(
      first!.getBoundingClientRect().top - badge.getBoundingClientRect().top,
    ),
  ).toBeLessThan(4);
  expect(getComputedStyle(second!).textOverflow).not.toBe("ellipsis");
  expect(second!.scrollWidth).toBeLessThanOrEqual(second!.clientWidth);
  await expect
    .element(screen.getByText("Comparison partly counted"))
    .toBeVisible();
});
