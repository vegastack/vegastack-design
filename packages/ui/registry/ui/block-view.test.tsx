import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import {
  StaticBlockView,
  initialBlockViewMode,
  type BlockView,
} from "./block-view";

const view: BlockView = {
  label: "Diagram",
  render: (source, ctx) => (
    <p data-testid="preview">
      {ctx.theme} preview of {source}
    </p>
  ),
  actions: [{ label: "Copy SVG", onSelect: () => "SVG copied" }],
};

test("Preview and Code switch with the buttons, ⌘Enter and Escape", async () => {
  const screen = await render(
    <StaticBlockView view={view} language="mermaid" source="a --> b" />,
  );
  const previewButton = screen.getByRole("button", { name: "Preview" });
  const codeButton = screen.getByRole("button", { name: "Code" });
  await expect.element(previewButton).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByTestId("preview").element().textContent).toBe(
    "light preview of a --> b",
  );

  await userEvent.click(codeButton);
  await expect.element(codeButton).toHaveAttribute("aria-pressed", "true");
  expect(
    screen.container.querySelector("[data-slot=block-view-preview]"),
  ).toBeNull();
  await expect.element(screen.getByText("a --> b")).toBeVisible();

  await userEvent.keyboard("{Escape}");
  await expect.element(previewButton).toHaveAttribute("aria-pressed", "true");
  (codeButton.element() as HTMLElement).focus();
  await userEvent.keyboard("{Control>}{Enter}{/Control}");
  await expect.element(codeButton).toHaveAttribute("aria-pressed", "true");
});

test("a new block holding the starter opens in Code, with or without its trailing newline", () => {
  const view: BlockView = {
    label: "Diagram",
    render: () => null,
    starter: "flowchart LR\n  a --> b\n",
  };
  expect(initialBlockViewMode(view, "flowchart LR\n  a --> b", true)).toBe(
    "code",
  );
  expect(initialBlockViewMode(view, "flowchart LR\n  a --> b\n", true)).toBe(
    "code",
  );
  expect(initialBlockViewMode(view, "flowchart LR\n  a --> c", true)).toBe(
    "preview",
  );
  expect(initialBlockViewMode(view, "flowchart LR\n  a --> b", false)).toBe(
    "preview",
  );
});
