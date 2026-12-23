import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import "../../test/geometry.css";
import { RecordList, RecordListItem } from "./record-list";

test("`titleLines` lets names that differ only at the end be read, the link still beside them", async () => {
  const names = ["White", "Black"].map(
    (colour) => `Nova Recessed Downlight 10W 3000K ${colour}`,
  );
  const screen = await render(
    <div style={{ width: 280 }}>
      <RecordList aria-label="Products">
        {names.map((name) => (
          <RecordListItem key={name} title={name} titleLines={2} href="#p" />
        ))}
      </RecordList>
    </div>,
  );
  const titles = screen.container.querySelectorAll(
    '[data-slot="record-list-title"]',
  );
  expect([...titles].map((title) => title.textContent)).toEqual(names);
  for (const title of titles) {
    expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth);
    expect(title.scrollHeight).toBeLessThanOrEqual(title.clientHeight + 1);
    const text = title.getBoundingClientRect();
    const link = title.parentElement!.querySelector("a")!;
    expect(link.getBoundingClientRect().left).toBeGreaterThanOrEqual(
      text.right,
    );
    expect(link.getBoundingClientRect().top).toBeLessThan(text.top + 20);
  }
});
