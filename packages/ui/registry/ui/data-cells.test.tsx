import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { chartChange } from "@/lib/chart-format";
import { DeltaText, InlineBar } from "./data-cells";

test("a change says its direction in words; cost up reads as bad", async () => {
  const screen = await render(
    <div>
      <InlineBar value={24} max={30} text="24" />
      <DeltaText change={chartChange(31, 22, "number")} suffix="vs previous" />
      <DeltaText change={chartChange(6_200_000, 5_000_000, "usd", "down")} />
      <DeltaText change={chartChange(3, 3, "number")} />
    </div>,
  );
  await expect.element(screen.getByText("24")).toBeInTheDocument();
  const up = screen.container.querySelector(
    '[data-direction="up"][data-tone="positive"]',
  )!;
  expect(up.textContent).toBe("Up 9vs previous");
  const cost = screen.container.querySelector('[data-tone="negative"]')!;
  expect(cost.textContent).toBe("Up $1.20");
  await expect.element(screen.getByText("–")).toBeInTheDocument();
  await expectNoA11yViolations(screen.container, ["color-contrast"]);
});
