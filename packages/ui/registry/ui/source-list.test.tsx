import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { MarkdownView } from "./markdown-view";
import { sourceCitations, type WebSource } from "./source-list";

const SOURCES: WebSource[] = [
  {
    href: "https://www.ies.org/standards/tm-21",
    title: "TM-21-21",
    icon: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16'/>",
  },
  { href: "https://cibse.org/lg7" },
];

test("sourceCitations: [[n]] is page n, named by its title; past the list stays text", async () => {
  const screen = await render(
    <MarkdownView citation={sourceCitations(SOURCES)}>
      {"Drift needs 6,000 h [[1]], glare UGR 19 [[3]]."}
    </MarkdownView>,
  );
  await expect
    .element(screen.getByRole("button", { name: "Source 1: TM-21-21" }))
    .toBeVisible();
  expect(screen.container.textContent).toContain("[[3]]");
});
