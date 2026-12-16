import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { RecordChip } from "./record-chip";

test("a restricted record never renders its name, link or a caller attribute that could name it", async () => {
  const screen = await render(
    <RecordChip
      restricted
      value="Board pay review"
      href="/records/r9"
      linkLabel="Open Board pay review"
      id="board-pay-review"
      title="Board pay review"
      aria-describedby="board-pay-review-hint"
      data-record-name="Board pay review"
    />,
  );
  expect(screen.container.querySelector("a")).toBeNull();
  expect(screen.container.innerHTML).not.toMatch(
    /Board pay review|board-pay-review|records\/r9/,
  );
  expect(screen.container.textContent).toContain("Private item");
});
