import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import "../../test/geometry.css";
import { LinkChip } from "./link-chip";

test("an outside page opens in a new tab with its title and its site's icon", async () => {
  const screen = await render(
    <p>
      See{" "}
      <LinkChip
        href="https://www.ies.org/standards/lm-79"
        title="IES LM-79-24"
      />
    </p>,
  );
  const link = screen.getByRole("link", {
    name: "IES LM-79-24 (opens in new tab)",
  });
  await expect.element(link).toHaveAttribute("target", "_blank");
  await expect.element(link).toHaveAttribute("rel", "noopener noreferrer");
  const img = screen.container.querySelector("img")!;
  expect(img.getAttribute("src")).toBe("/api/favicon?site=ies.org");
  await expectNoA11yViolations(screen.container);
});

test("without a title the site names it; an icon that fails shows a globe", async () => {
  const screen = await render(<LinkChip href="https://www.ies.org/a" />);
  await expect
    .element(screen.getByRole("link", { name: "ies.org (opens in new tab)" }))
    .toBeInTheDocument();
  screen.container.querySelector("img")!.dispatchEvent(new Event("error"));
  await expect.poll(() => screen.container.querySelector("img")).toBeNull();
  expect(
    screen.container
      .querySelector('[data-slot="site-icon"]')!
      .hasAttribute("data-fallback"),
  ).toBe(true);
});
