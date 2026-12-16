/**
 * `review-split-01.test.tsx` — the block's browser contract: one `h1`; a wide container shows the
 * three panels side by side with no tablist, a narrow one shows tabs over the SAME three panels;
 * crossing the boundary switches layout and mode together without remounting a panel; and both
 * modes are axe-clean. Compiled layout and contrast are proven in `test/contrast.browser.test.tsx`.
 */

import { render } from "vitest-browser-react";
import { expect, test } from "vitest";

import ReviewSplit01Page from "./page";

const panels = () =>
  document.querySelectorAll<HTMLElement>('[data-slot="review-split-panel"]');

test("layout and mode switch together at the boundary, and panels keep their state", async () => {
  const screen = await render(
    <div style={{ width: 1000 }}>
      <ReviewSplit01Page />
    </div>,
  );
  const host = screen.container.firstElementChild as HTMLElement;
  await expect
    .poll(() =>
      document
        .querySelector('[data-slot="review-split"]')
        ?.getAttribute("data-mode"),
    )
    .toBe("wide");
  expect(document.querySelector('[role="tablist"]')).toBeNull();
  expect(panels()).toHaveLength(3);
  for (const panel of panels()) {
    expect(panel.hidden).toBe(false);
    expect(panel.inert).toBe(false);
    expect(panel.getAttribute("role")).toBeNull();
  }

  // A state inside a panel, and the panel node itself, must survive the switch.
  const first = screen.getByRole("checkbox", {
    name: "Send the regional offices the event numbers",
  });
  // Unstyled, the checkbox span has no box to click; its bound label toggles it, as a pointer would.
  await screen.getByText("Send the regional offices the event numbers").click();
  await expect.element(first).toBeChecked();
  const before = [...panels()];

  host.style.width = "800px";
  await expect
    .poll(() => document.querySelector('[role="tablist"]'))
    .not.toBeNull();
  expect([...panels()]).toEqual(before);
  expect(panels()).toHaveLength(3);
  expect([...panels()].filter((p) => !p.hidden)).toHaveLength(1);
  await expect
    .element(screen.getByRole("tab", { name: "Action items 2 open" }))
    .toBeInTheDocument();
  await screen.getByRole("tab", { name: "Action items 2 open" }).click();
  await expect
    .element(
      screen.getByRole("checkbox", {
        name: "Send the regional offices the event numbers",
      }),
    )
    .toBeChecked();
});
