import "../../test/geometry.css"; // compiled Tailwind + token theme: the frame lays out as shipped
import * as React from "react";
import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { beforeEach, expect, test } from "vitest";
import {
  ForYouTodayCard,
  HomeFrame,
  WorkCard,
  WorkList,
  type WorkCardAnswers,
  type WorkCardBaseProps,
} from "./home";
import type { RequestAnswer } from "./respond";

beforeEach(async () => {
  await page.viewport(1280, 800);
});

const answer = (id: string, label: string): RequestAnswer => ({
  id,
  label,
  line: `${label} it`,
  kind: "neutral",
  needs: "none",
});

/** A card that holds its own open state, as the app does. */
function Card(props: Partial<WorkCardBaseProps> & WorkCardAnswers) {
  const [open, setOpen] = React.useState(props.open ?? false);
  return (
    <WorkList>
      <WorkCard
        id="card-1"
        kind="decide"
        label="Decide"
        title="Discount for Acme"
        meta="Due today"
        line="Above the 10% limit"
        source={{ label: "Acme quote", href: "/quotes/12" }}
        {...(props as WorkCardAnswers)}
        {...props}
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          props.onOpenChange?.(next);
        }}
      />
    </WorkList>
  );
}

test("the frame's DOM is the narrow reading order; For you today shows once at each width; the composer floats last", async () => {
  const slots = {
    opening: <p>Opening</p>,
    composer: <button type="button">Composer</button>,
    quickActions: <button type="button">Quick action</button>,
    checkIn: <button type="button">Check in</button>,
    today: <button type="button">Today row</button>,
    reports: <button type="button">Reports row</button>,
    work: <button type="button">Work card</button>,
    forYouToday: <button type="button">For you today card</button>,
  };
  const screen = await render(
    <div style={{ width: 400 }}>
      <HomeFrame {...slots} />
    </div>,
  );
  const names = [...screen.container.querySelectorAll("button")]
    .filter((el) => el.checkVisibility())
    .map((el) => el.textContent);
  expect(names).toEqual([
    "Check in",
    "Today row",
    "Work card",
    "Reports row",
    "For you today card",
    "Quick action",
    "Composer",
  ]);

  await page.viewport(1440, 800);
  screen.rerender(
    <div style={{ width: 1200 }}>
      <HomeFrame {...slots} />
    </div>,
  );
  await expect
    .poll(() =>
      [...screen.container.querySelectorAll("button")]
        .filter((el) => el.checkVisibility())
        .map((el) => el.textContent),
    )
    .toEqual([
      "Check in",
      "Today row",
      "For you today card",
      "Work card",
      "Reports row",
      "Quick action",
      "Composer",
    ]);
  const dock = screen.container.querySelector("[data-slot=home-frame-dock]")!;
  expect(getComputedStyle(dock).position).toBe("sticky");
  // Wide, the dock sits in the left column: it never covers the right one.
  const aside = screen.container
    .querySelector("[data-slot=home-frame-aside]")!
    .getBoundingClientRect();
  expect(dock.getBoundingClientRect().right).toBeLessThanOrEqual(aside.left);
});

test("a pending card holds its actions; a leaving card leaves the tab order", async () => {
  const screen = await render(
    <Card
      open
      pending
      answers={[answer("approve", "Approve")]}
      onAnswer={() => Promise.resolve()}
      onNotUseful={() => {}}
      snooze={{ choices: [], maxUntil: "2099-02-01", onSnooze: () => {} }}
    />,
  );
  const card = screen.container.querySelector("[data-slot=work-card]")!;
  expect(card.getAttribute("aria-busy")).toBe("true");
  await expect
    .element(screen.getByRole("button", { name: "More actions" }))
    .toBeDisabled();
  // Snooze lives in the ⋯ menu now: no separate clock button.
  expect(
    screen.container.querySelector("button[aria-label=Snooze]"),
  ).toBeNull();
  expect(
    screen.container
      .querySelector("[data-slot=work-card-answers]")!
      .hasAttribute("inert"),
  ).toBe(true);

  const leaving = await render(
    <>
      <Card leaving />
      <ForYouTodayCard kind="tip" title="A tip" leaving />
    </>,
  );
  for (const el of leaving.container.querySelectorAll(
    "[data-slot=work-card], [data-slot=for-you-today-card]",
  ))
    expect(el.hasAttribute("inert")).toBe(true);
});
