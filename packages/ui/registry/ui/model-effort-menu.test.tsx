import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import {
  ModelEffortMenu,
  type EffortLevel,
  type ModelEffortMenuProps,
  type ModelOption,
} from "./model-effort-menu";
import "../../test/geometry.css";

const MODELS: ModelOption[] = [
  {
    id: "sonnet",
    name: "Sonnet 5.6",
    line: "Balanced",
    provider: "anthropic",
    isDefault: true,
  },
  { id: "opus", name: "Opus 5.6", provider: "anthropic" },
];
const MORE: ModelOption[] = [
  { id: "sol", name: "GPT-6.2 Sol", provider: "openai" },
];

function Menu(props: Partial<ModelEffortMenuProps>) {
  const [model, setModel] = React.useState("sonnet");
  const [effort, setEffort] = React.useState<EffortLevel>("high");
  return (
    <ModelEffortMenu
      models={MODELS}
      moreModels={MORE}
      modelId={model}
      onModel={setModel}
      efforts={["low", "medium", "high", "max"]}
      effort={effort}
      onEffort={setEffort}
      {...props}
    />
  );
}

const trigger = () => page.getByRole("button", { name: /^Model:/ });

test("picking a model closes the menu; picking a level keeps it open", async () => {
  await render(<Menu />);
  await trigger().click();
  await page.getByRole("menuitemradio", { name: "Low" }).click();
  await expect
    .element(page.getByRole("menuitemradio", { name: "Low" }))
    .toHaveAttribute("aria-checked", "true");
  await page.getByRole("menuitemradio", { name: /Opus 5\.6/ }).click();
  await expect
    .element(trigger())
    .toHaveAccessibleName("Model: Opus 5.6, effort Low");
  await vi.waitFor(() =>
    expect(
      document.querySelector("[data-slot=dropdown-menu-content]"),
    ).toBeNull(),
  );
});

test("someone who can't choose reads the model as plain text", async () => {
  const screen = await render(<Menu readOnly />);
  expect(screen.container.textContent).toContain("Sonnet 5.6");
  expect(page.getByRole("button").query()).toBeNull();
});

test("Escape closes the menu", async () => {
  await render(<Menu />);
  await trigger().click();
  await vi.waitFor(() =>
    expect(
      document.querySelector("[data-slot=dropdown-menu-content]"),
    ).not.toBeNull(),
  );
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() =>
    expect(
      document.querySelector("[data-slot=dropdown-menu-content]"),
    ).toBeNull(),
  );
});

test("with shortcuts, ⌘⇧E opens the menu with focus on the chat's level, and ← → step between levels", async () => {
  await render(<Menu shortcuts />);
  const mod = /Mac|iPhone|iPad/.test(navigator.platform) ? "Meta" : "Control";
  await userEvent.keyboard(`{${mod}>}{Shift>}E{/Shift}{/${mod}}`);
  await vi.waitFor(() =>
    expect(document.activeElement?.textContent).toContain("High"),
  );
  await userEvent.keyboard("{ArrowRight}");
  expect(document.activeElement?.textContent).toContain("Max");
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() =>
    expect(
      document.querySelector("[data-slot=dropdown-menu-content]"),
    ).toBeNull(),
  );
  await userEvent.keyboard(`{${mod}>}{Shift>}I{/Shift}{/${mod}}`);
  await vi.waitFor(() =>
    expect(
      document.querySelector("[data-slot=dropdown-menu-content]"),
    ).not.toBeNull(),
  );
});
