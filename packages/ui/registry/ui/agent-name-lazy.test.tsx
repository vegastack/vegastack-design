import "../../test/geometry.css";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import { LazyAgentName } from "./agent-name-lazy";

const scout = {
  id: "a1",
  name: "Scout",
  face: null,
  status: "active" as const,
};

// The card is a lazy module: its first load is a fetch and a compile, seconds on a loaded runner.
const LOAD = { timeout: 10_000 };

const slot = (name: string) =>
  document.querySelector<HTMLElement>(`[data-slot="${name}"]`);

test("a name the pointer is already on still takes Tab while its card loads, and focus moves onto it", async () => {
  // Lower than the next test draws its name, so the pointer this leaves resting does not arm it.
  await render(
    <p style={{ marginTop: 240 }}>
      Made by <LazyAgentName agent={scout} />
    </p>,
  );
  await userEvent.hover(slot("agent-name-lazy")!);
  await userEvent.tab();
  await expect.poll(() => slot("agent-name"), LOAD).not.toBeNull();
  await expect
    .poll(() => slot("agent-name")?.contains(document.activeElement))
    .toBe(true);
});

test("the name is text until focus loads the name card, and focus moves onto it", async () => {
  const screen = await render(
    <p>
      Made by <LazyAgentName agent={scout} />
    </p>,
  );
  expect(slot("agent-name")).toBeNull();
  expect(slot("agent-name-lazy")?.textContent).toBe("Scout, agent");

  await userEvent.tab();
  await expect.poll(() => slot("agent-name"), LOAD).not.toBeNull();
  await expect
    .poll(() => slot("agent-name")?.contains(document.activeElement))
    .toBe(true);
  expect(slot("agent-name-lazy")).toBeNull();
});

test("hovering the name loads the name card", async () => {
  await render(<LazyAgentName agent={scout} />);
  await userEvent.hover(slot("agent-name-lazy")!);
  await expect.poll(() => slot("agent-name"), LOAD).not.toBeNull();
});
