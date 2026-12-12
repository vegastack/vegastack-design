import "../../test/geometry.css";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { LazyAgentName } from "./agent-name-lazy";
import { FileCard } from "./file-card";

const scout = {
  id: "a1",
  name: "Scout",
  face: null,
  status: "active" as const,
};

const slot = (name: string) =>
  document.querySelector<HTMLElement>(`[data-slot="${name}"]`);

test("the name is text until focus loads the name card, and focus moves onto it", async () => {
  const screen = await render(
    <p>
      Made by <LazyAgentName agent={scout} />
    </p>,
  );
  expect(slot("agent-name")).toBeNull();
  expect(slot("agent-name-lazy")?.textContent).toBe("Scout, agent");
  await expectNoA11yViolations(screen.container);

  await userEvent.tab();
  await expect.poll(() => slot("agent-name")).not.toBeNull();
  await expect
    .poll(() => slot("agent-name")?.contains(document.activeElement))
    .toBe(true);
  expect(slot("agent-name-lazy")).toBeNull();
});

test("hovering the name loads the name card", async () => {
  await render(<LazyAgentName agent={scout} />);
  await userEvent.hover(slot("agent-name-lazy")!);
  await expect.poll(() => slot("agent-name")).not.toBeNull();
});

test("a file card that is a link names the agent as text, with no card to load", async () => {
  const screen = await render(
    <div role="list">
      <FileCard
        name="notes.md"
        contentType="text/markdown"
        href="/files/notes.md"
        madeBy={scout}
      />
    </div>,
  );
  await expect.element(screen.getByText("Made by Scout")).toBeInTheDocument();
  expect(slot("agent-name-lazy")).toBeNull();
  expect(slot("agent-name")).toBeNull();
});
