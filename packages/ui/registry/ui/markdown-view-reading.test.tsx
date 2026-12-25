import "../../test/geometry.css";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { completeStreamingMarkdown, MarkdownView } from "./markdown-view";

test("streaming: the last block's open syntax is closed, half-written links and markers wait", () => {
  const cases: [string, string][] = [
    ["Use **TM-21 for `L70", "Use **TM-21 for `L70`**"],
    ["A *projection ", "A *projection*"],
    ["Struck ~~out", "Struck ~~out~~"],
    ["Read [the standard](https://ies.or", "Read the standard"],
    ["Read [the stand", "Read the stand"],
    ["Projected six times [[2", "Projected six times "],
    ["Projected six times [[2]", "Projected six times "],
    ["Done [[2]] and see [1]", "Done [[2]] and see [1]"],
    ["```ts\nconst a = 1;", "```ts\nconst a = 1;\n```"],
    ["- item one\n- item *two", "- item one\n- item *two*"],
    ["Plain text.", "Plain text."],
    ["Use `array[0", "Use `array[0`"],
    ["~~~\n```\nstill code", "~~~\n```\nstill code\n~~~"],
  ];
  for (const [input, output] of cases)
    expect(completeStreamingMarkdown(input), input).toBe(output);
});

test("streaming keeps reference definitions across blocks", async () => {
  const screen = await render(
    <MarkdownView streaming>
      {"[id]: https://example.com\n\nRead the [docs][id] and"}
    </MarkdownView>,
  );
  expect(screen.container.querySelector("a")?.getAttribute("href")).toBe(
    "https://example.com",
  );
});

test("a group keeps unresolved markers as text, and actionable sources keep a pill each", async () => {
  const half = await render(
    <MarkdownView citation={(n) => (n === 1 ? { label: "Source 1" } : null)}>
      {"Claim [[1]][[2]]."}
    </MarkdownView>,
  );
  expect(
    half.container.querySelectorAll("[data-slot=markdown-citation]"),
  ).toHaveLength(1);
  expect(half.container.textContent).toContain("[[2]]");
  const selected: number[] = [];
  const both = await render(
    <MarkdownView
      citation={(n) => ({
        label: `Clip ${n}`,
        onSelect: () => selected.push(n),
      })}
    >
      {"Said twice [[1]][[2]]."}
    </MarkdownView>,
  );
  await both.getByRole("button", { name: "Clip 2" }).click();
  expect(selected).toEqual([2]);
});

test("a record's long name in a cell wraps whole, and its table stays in the answer's column", async () => {
  const name =
    "Navigation, a very long favourite name written to check ".repeat(3);
  const screen = await render(
    <div style={{ width: 340 }}>
      <MarkdownView typeScale="reading">
        {`| Time | What to do |\n| --- | --- |\n| 3:15 PM | [@${name}](mention://task/t1): check it |`}
      </MarkdownView>
    </div>,
  );
  const box = screen.container.querySelector<HTMLElement>(
    '[data-slot="markdown-table"]',
  )!;
  const chip = box.querySelector('[data-slot="inline-chip"]')!;
  expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
  expect(chip.scrollWidth).toBeLessThanOrEqual(chip.clientWidth);
});
