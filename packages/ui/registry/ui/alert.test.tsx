import { cloneElement } from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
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
