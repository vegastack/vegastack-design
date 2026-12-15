import "../../test/geometry.css";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import { Heatmap } from "./heatmap";

const DAYS = ["Mon", "Tue", "Wed"];
const HOURS = ["00", "01", "02", "03"];

function label(r: number, c: number, v: number) {
  return `${DAYS[r]} ${HOURS[c]}:00 — ${v} runs`;
}

function cell(r: number, c: number): HTMLElement {
  const el = document.querySelector<HTMLElement>(
    `[data-slot="heatmap-cell"][data-row="${r}"][data-col="${c}"]`,
  );
  if (!el) throw new Error(`no cell ${r},${c}`);
  return el;
}

test("roving tabindex: one tabbable cell; arrows, Home and End move focus", async () => {
  await render(
    <Heatmap
      label="Runs"
      rows={DAYS}
      columns={HOURS}
      values={[
        [1, 1, 1, 1],
        [1, 1, 1, 1],
        [1, 1, 1, 1],
      ]}
      cellLabel={label}
    />,
  );
  const tabbable = () =>
    document.querySelectorAll('[data-slot="heatmap-cell"][tabindex="0"]');
  expect(tabbable()).toHaveLength(1);
  expect(cell(0, 0).tabIndex).toBe(0);

  await userEvent.tab();
  expect(document.activeElement).toBe(cell(0, 0));

  await userEvent.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(cell(0, 1));
  await userEvent.keyboard("{ArrowDown}");
  expect(document.activeElement).toBe(cell(1, 1));
  await userEvent.keyboard("{End}");
  expect(document.activeElement).toBe(cell(1, 3));
  await userEvent.keyboard("{ArrowRight}"); // clamps at the row's end
  expect(document.activeElement).toBe(cell(1, 3));
  await userEvent.keyboard("{Home}");
  expect(document.activeElement).toBe(cell(1, 0));
  await userEvent.keyboard("{ArrowUp}");
  expect(document.activeElement).toBe(cell(0, 0));
  await userEvent.keyboard("{Control>}{End}{/Control}");
  expect(document.activeElement).toBe(cell(2, 3));

  expect(tabbable()).toHaveLength(1);
  expect(cell(2, 3).tabIndex).toBe(0);
  expect(cell(0, 0).tabIndex).toBe(-1);
});

test("right-to-left: the arrows follow the visual direction", async () => {
  await render(
    <div dir="rtl">
      <Heatmap
        label="Runs"
        rows={["a"]}
        columns={HOURS}
        values={[[1, 1, 1, 1]]}
        cellLabel={(_r, c) => `cell ${c}`}
      />
    </div>,
  );
  await userEvent.tab();
  expect(document.activeElement).toBe(cell(0, 0));
  await userEvent.keyboard("{ArrowLeft}");
  expect(document.activeElement).toBe(cell(0, 1));
  await userEvent.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(cell(0, 0));
});
