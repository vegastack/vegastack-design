import { cloneElement } from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import "../../test/geometry.css";
import { Alert, AlertAction, AlertDismiss, AlertTitle } from "./alert";
import { Button } from "./button";

test("plain buttons come before the action, then the dismiss, on screen and by keyboard", async () => {
  const screen = await render(
    <Alert variant="destructive">
      <AlertTitle>Not saved</AlertTitle>
      <AlertAction>
        <>
          <Button variant="outline">Try again</Button>
          <Button variant="ghost">Details</Button>
        </>
      </AlertAction>
      <AlertDismiss />
    </Alert>,
  );
  const order = [...screen.container.querySelectorAll("button")].map(
    (node) => node.textContent || node.getAttribute("aria-label"),
  );
  expect(order).toEqual(["Details", "Try again", "Dismiss"]);
  await userEvent.keyboard("{Tab}");
  expect(document.activeElement?.textContent).toBe("Details");
  await userEvent.keyboard("{Tab}");
  expect(document.activeElement?.textContent).toBe("Try again");
});

const Trigger = ({
  render: button,
  children,
}: {
  render: React.ReactElement<{ children?: React.ReactNode }>;
  children: React.ReactNode;
}) => cloneElement(button, {}, children);

test("a trigger drawn as a plain button comes first too", async () => {
  const screen = await render(
    <Alert>
      <AlertTitle>Read only</AlertTitle>
      <AlertAction>
        <Button variant="outline">Try again</Button>
        <Trigger render={<Button variant="ghost" />}>Details</Trigger>
      </AlertAction>
    </Alert>,
  );
  expect(screen.container.querySelector("button")?.textContent).toBe("Details");
});

test("the buttons stand beside the words only where the words keep room", async () => {
  const words = "Edited by Assistant, for Tom Lee · 1 change · now";
  const placed = async (labels: string[], width: number) => {
    const screen = await render(
      <div style={{ width }}>
        <Alert>
          <AlertTitle>{words}</AlertTitle>
          <AlertAction>
            {labels.map((label) => (
              <Button key={label} variant="ghost">
                {label}
              </Button>
            ))}
          </AlertAction>
          <AlertDismiss />
        </Alert>
      </div>,
    );
    const at = (slot: string) =>
      screen.container
        .querySelector(`[data-slot=${slot}]`)!
        .getBoundingClientRect();
    const title = at("alert-title");
    const below = at("alert-action").top >= title.bottom;
    await screen.unmount();
    return { below, room: title.width };
  };
  const three = ["View changes", "Approve", "Undo this agent's changes"];
  const panel = await placed(three, 550);
  expect(panel.below).toBe(true);
  expect(panel.room).toBeGreaterThan(400);
  const wide = await placed(three, 720);
  expect(wide.below).toBe(false);
  expect(wide.room).toBeGreaterThan(180);
  expect((await placed(["Approve", "Undo"], 500)).below).toBe(true);
  expect((await placed(["Approve", "Undo"], 560)).below).toBe(false);
  expect((await placed(["Undo"], 490)).below).toBe(false);
});
