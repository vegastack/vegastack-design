import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import {
  ModelEffortMenu,
  type EffortLevel,
  type ModelEffortMenuProps,
} from "./model-effort-menu";
import "../../test/geometry.css";

const MODELS = [
  {
    id: "sonnet",
    label: "Sonnet 5.5",
    description: "Everyday work",
    available: true,
  },
  { id: "opus", label: "Opus 5.5", available: true },
  { id: "haiku", label: "Haiku 5.5", available: true },
];
const MORE = [
  { id: "gemini", label: "Gemini 3 Pro", available: true },
  { id: "gpt", label: "GPT-6", available: false },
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
      recommended="high"
      effort={effort}
      onEffort={setEffort}
      {...props}
    />
  );
}

const trigger = () => page.getByRole("button", { name: /^Model:/ });

test("a number key picks a model and closes the menu", async () => {
  await render(<Menu />);
  await trigger().click();
  await vi.waitFor(() =>
    expect(
      document
        .querySelector("[data-slot=dropdown-menu-content]")
        ?.contains(document.activeElement),
    ).toBe(true),
  );
  await userEvent.keyboard("3");
  await expect
    .element(trigger())
    .toHaveAccessibleName("Model: Haiku 5.5, effort High");
  await vi.waitFor(() =>
    expect(
      document.querySelector("[data-slot=dropdown-menu-content]"),
    ).toBeNull(),
  );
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

test("with shortcuts, ⌘⇧E opens the menu at Effort with focus on the chat's level", async () => {
  await render(<Menu shortcuts />);
  const mod = /Mac|iPhone|iPad/.test(navigator.platform) ? "Meta" : "Control";
  await userEvent.keyboard(`{${mod}>}{Shift>}E{/Shift}{/${mod}}`);
  await vi.waitFor(() =>
    expect(document.activeElement?.textContent).toContain("High"),
  );
  await userEvent.keyboard("{Escape}{Escape}");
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
