import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import "../../test/geometry.css"; // compiled Tailwind + token theme: real sizes
import { StageDot } from "./stage-dot";

test("an 8px dot filled with its hue; neutral is muted ink; gray is a hue", async () => {
  const screen = await render(
    <>
      <StageDot hue="purple" data-testid="purple" />
      <StageDot hue="gray" data-testid="gray" />
      <StageDot hue="neutral" data-testid="neutral" />
    </>,
  );
  const purple = screen.getByTestId("purple").element() as HTMLElement;
  expect(purple.dataset.slot).toBe("stage-dot");
  expect(purple.dataset.hue).toBe("purple");
  expect(purple.classList.contains("bg-tag-purple")).toBe(true);
  expect(purple.getBoundingClientRect().width).toBe(8);
  expect(purple.getBoundingClientRect().height).toBe(8);
  expect(
    screen.getByTestId("gray").element().classList.contains("bg-tag-gray"),
  ).toBe(true);
  expect(
    screen
      .getByTestId("neutral")
      .element()
      .classList.contains("bg-muted-foreground"),
  ).toBe(true);
});

test("decorative beside a name; an image named by label when alone", async () => {
  const screen = await render(
    <>
      <span>
        <StageDot hue="green" data-testid="deco" />
        Won
      </span>
      <StageDot hue="orange" label="Negotiation" />
    </>,
  );
  await expect
    .element(screen.getByTestId("deco"))
    .toHaveAttribute("aria-hidden", "true");
  await expect
    .element(screen.getByRole("img", { name: "Negotiation" }))
    .toBeInTheDocument();
  await expectNoA11yViolations(screen.container);
});
