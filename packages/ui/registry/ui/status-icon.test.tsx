import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { StatusIcon, type StatusGroup } from "./status-icon";

const GROUPS: [StatusGroup, string, string][] = [
  ["triage", "text-tag-orange-text", "Triage"],
  ["backlog", "text-muted-foreground", "Backlog"],
  ["unstarted", "text-foreground", "Unstarted"],
  ["planned", "text-foreground", "Planned"],
  ["started", "text-warning-text", "Started"],
  ["completed", "text-check", "Completed"],
  ["canceled", "text-muted-foreground", "Canceled"],
  ["open", "text-foreground", "Open"],
  ["won", "text-check", "Won"],
  ["lost", "text-muted-foreground", "Lost"],
  ["new", "text-foreground", "New"],
  ["working", "text-warning-text", "Working"],
  ["qualified", "text-check", "Qualified"],
  ["disqualified", "text-muted-foreground", "Disqualified"],
  ["active", "text-check", "Active"],
  ["inactive", "text-muted-foreground", "Inactive"],
];

test("each group draws a glyph in its default ink and names itself", async () => {
  const screen = await render(
    <>
      {GROUPS.map(([group]) => (
        <StatusIcon key={group} group={group} />
      ))}
    </>,
  );
  for (const [group, ink, name] of GROUPS) {
    const icon = screen.container.querySelector(`[data-group="${group}"]`);
    expect(icon?.classList.contains(ink), `${group} → ${ink}`).toBe(true);
    expect(icon?.getAttribute("aria-label")).toBe(name);
    expect(icon?.getAttribute("viewBox")).toBe("0 0 16 16");
    expect(icon?.childElementCount).toBeGreaterThan(0);
  }
});

test("groups that share a meaning share a glyph; a custom status takes its group's", async () => {
  const screen = await render(
    <>
      <StatusIcon group="completed" data-testid="a" />
      <StatusIcon group="won" data-testid="b" />
      <StatusIcon group="started" data-testid="c" />
      <StatusIcon group="working" data-testid="d" />
      <StatusIcon group="canceled" data-testid="e" />
      <StatusIcon group="inactive" data-testid="f" />
      <StatusIcon group="unstarted" data-testid="g" />
      <StatusIcon group="started" semanticKey="other" data-testid="h" />
    </>,
  );
  const glyph = (id: string) => screen.getByTestId(id).element().innerHTML;
  expect(glyph("a")).toBe(glyph("b"));
  expect(glyph("c")).toBe(glyph("d"));
  expect(glyph("e")).toBe(glyph("f"));
  expect(glyph("c")).not.toBe(glyph("g"));
  expect(glyph("h")).toBe(glyph("c"));
});

test("a semantic key refines the glyph, its default ink and its name", async () => {
  const screen = await render(
    <>
      <StatusIcon
        group="started"
        semanticKey="in_review"
        data-testid="review"
      />
      <StatusIcon group="started" data-testid="started" />
      <StatusIcon group="planned" semanticKey="paused" data-testid="paused" />
      <StatusIcon group="canceled" semanticKey="duplicate" data-testid="dup" />
    </>,
  );
  const review = screen.getByTestId("review").element();
  expect(review.innerHTML).not.toBe(
    screen.getByTestId("started").element().innerHTML,
  );
  expect(review.classList.contains("text-info-text")).toBe(true);
  expect(review.getAttribute("aria-label")).toBe("In review");
  const paused = screen.getByTestId("paused").element();
  expect(paused.classList.contains("text-muted-foreground")).toBe(true);
  expect(paused.getAttribute("aria-label")).toBe("Paused");
  expect(screen.getByTestId("dup").element().getAttribute("aria-label")).toBe(
    "Duplicate",
  );
});

test("a hue replaces the default ink with the tag ink; neutral is muted; gray is a hue", async () => {
  const screen = await render(
    <>
      <StatusIcon
        group="started"
        semanticKey="in_review"
        hue="purple"
        data-testid="purple"
      />
      <StatusIcon group="completed" hue="neutral" data-testid="neutral" />
      <StatusIcon group="open" hue="gray" data-testid="gray" />
    </>,
  );
  const purple = screen.getByTestId("purple").element();
  expect(purple.classList.contains("text-tag-purple-text")).toBe(true);
  expect(purple.classList.contains("text-info-text")).toBe(false);
  expect(purple.getAttribute("data-hue")).toBe("purple");
  expect(
    screen
      .getByTestId("neutral")
      .element()
      .classList.contains("text-muted-foreground"),
  ).toBe(true);
  expect(
    screen
      .getByTestId("gray")
      .element()
      .classList.contains("text-tag-gray-text"),
  ).toBe(true);
});

test("applies the size data attribute", async () => {
  const screen = await render(<StatusIcon group="completed" size="lg" />);
  await expect
    .element(screen.getByRole("img"))
    .toHaveAttribute("data-size", "lg");
});

test("uses the status's own name as the accessible name", async () => {
  const screen = await render(
    <StatusIcon group="started" label="Waiting on client" />,
  );
  await expect
    .element(screen.getByRole("img"))
    .toHaveAttribute("aria-label", "Waiting on client");
});

test("is decorative (aria-hidden, no img role) when label is empty", async () => {
  const screen = await render(
    <StatusIcon group="completed" label="" data-testid="deco" />,
  );
  const icon = screen.getByTestId("deco");
  await expect.element(icon).toHaveAttribute("aria-hidden", "true");
  expect(icon.element().getAttribute("role")).toBeNull();
});

test("spins only a started or working glyph, and only when animated", async () => {
  const screen = await render(
    <>
      <StatusIcon group="started" animated data-testid="a" />
      <StatusIcon group="completed" animated data-testid="b" />
      <StatusIcon group="started" data-testid="c" />
    </>,
  );
  expect(
    screen.getByTestId("a").element().classList.contains("animate-spin"),
  ).toBe(true);
  expect(
    screen.getByTestId("b").element().classList.contains("animate-spin"),
  ).toBe(false);
  expect(
    screen.getByTestId("c").element().classList.contains("animate-spin"),
  ).toBe(false);
});

test("no a11y violations", async () => {
  const screen = await render(
    <>
      <StatusIcon group="started" label="In progress" />
      <StatusIcon group="won" hue="green" label="Won" />
    </>,
  );
  await expectNoA11yViolations(screen.container);
});

test("forwards ref to the underlying svg element", async () => {
  const ref = React.createRef<SVGSVGElement>();
  await render(<StatusIcon ref={ref} group="unstarted" />);
  expect(ref.current).toBeInstanceOf(SVGSVGElement);
  expect(ref.current?.dataset.slot).toBe("status-icon");
});

test("keeps caller children such as a <title> after the glyph", async () => {
  const screen = await render(
    <StatusIcon group="completed" data-testid="titled">
      <title>Shipped</title>
    </StatusIcon>,
  );
  expect(
    screen.getByTestId("titled").element().querySelector("title")?.textContent,
  ).toBe("Shipped");
});
