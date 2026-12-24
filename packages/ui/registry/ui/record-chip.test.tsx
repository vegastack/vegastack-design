import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import "../../test/geometry.css";
import {
  PropertyLabel,
  PropertyList,
  PropertyRow,
  PropertyValue,
} from "./property-list";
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

test("a borderless chip starts on its property's value edge, inside an app's `contents` wrapper too", async () => {
  const chip = <RecordChip variant="ghost" value="Acme" />;
  const screen = await render(
    <PropertyList>
      <PropertyRow>
        <PropertyLabel>Client</PropertyLabel>
        <PropertyValue>{chip}</PropertyValue>
      </PropertyRow>
      <PropertyRow>
        <PropertyLabel>Contact</PropertyLabel>
        <PropertyValue>
          <span className="contents">{chip}</span>
        </PropertyValue>
      </PropertyRow>
    </PropertyList>,
  );
  const [direct, wrapped] = Array.from(
    screen.container.querySelectorAll("[data-slot=record-chip]"),
    (el) => el.getBoundingClientRect(),
  );
  expect(wrapped!.left).toBe(direct!.left);
  expect(wrapped!.height).toBe(direct!.height);
});
