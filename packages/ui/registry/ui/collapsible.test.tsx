import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./collapsible";

const slot = (name: string, root: ParentNode = document) =>
  root.querySelector<HTMLElement>(`[data-slot="${name}"]`);

function Subject(props: React.ComponentProps<typeof Collapsible>) {
  return (
    <Collapsible {...props}>
      <CollapsibleTrigger>Can I use this in my project?</CollapsibleTrigger>
      <CollapsibleContent>
        Yes. Free to use for personal and commercial projects.
      </CollapsibleContent>
    </Collapsible>
  );
}

test("Controlled State: `open` drives the panel and every toggle is reported", async () => {
  const seen: boolean[] = [];
  function Controlled() {
    const [open, setOpen] = React.useState(false);
    return (
      <Collapsible
        open={open}
        onOpenChange={(next) => {
          seen.push(next);
          setOpen(next);
        }}
      >
        <CollapsibleTrigger>Toggle</CollapsibleTrigger>
        <CollapsibleContent>Content</CollapsibleContent>
      </Collapsible>
    );
  }
  const screen = await render(<Controlled />);
  expect(slot("collapsible-content", screen.container)).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Toggle" }));
  await expect
    .poll(() => slot("collapsible-content", screen.container))
    .not.toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Toggle" }));
  await expect
    .poll(() => slot("collapsible-content", screen.container))
    .toBeNull();
  expect(seen).toEqual([true, false]);
});

test("Controlled State: a pinned `open` cannot be toggled from the trigger", async () => {
  const screen = await render(<Subject open={false} />);
  await userEvent.click(screen.getByRole("button"));
  expect(slot("collapsible-content", screen.container)).toBeNull();
});

test("disabled: the root disables the trigger without removing it from the page", async () => {
  const screen = await render(<Subject disabled />);
  const trigger = slot("collapsible-trigger", screen.container) as HTMLElement;
  expect(trigger.getAttribute("data-disabled")).toBe("");
  trigger.click();
  expect(slot("collapsible-content", screen.container)).toBeNull();
});

test("hiddenUntilFound keeps the closed panel in the DOM for find-in-page", async () => {
  const screen = await render(
    <Collapsible>
      <CollapsibleTrigger>Release notes</CollapsibleTrigger>
      <CollapsibleContent hiddenUntilFound>
        Everything that changed.
      </CollapsibleContent>
    </Collapsible>,
  );
  const panel = slot("collapsible-content", screen.container) as HTMLElement;
  expect(panel).not.toBeNull();
  expect(panel.getAttribute("hidden")).toBe("until-found");
});
