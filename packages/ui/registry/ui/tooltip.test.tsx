import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "./tooltip";

/**
 * Base UI's Tooltip reads its shared delay from a Provider. The app mounts one in the VegaStack
 * provider; tests mount their own so hover and focus open without waiting.
 *
 * The padding matters: the positioner flips away from a viewport edge, so a trigger rendered at the
 * very top of the document reports `data-side="bottom"` no matter what `side` asked for.
 */
function Subject({
  side,
  defaultOpen,
}: {
  side?: React.ComponentProps<typeof TooltipContent>["side"];
  defaultOpen?: boolean;
} = {}) {
  return (
    <TooltipProvider>
      <div style={{ padding: 150 }}>
        <Tooltip defaultOpen={defaultOpen}>
          <TooltipTrigger aria-label="Settings">Open settings</TooltipTrigger>
          <TooltipContent side={side}>Settings</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}

/** The portaled popup, wherever in the document Base UI mounted it. */
function popupOf(container: Element): HTMLElement | null {
  return container.ownerDocument.querySelector<HTMLElement>(
    '[data-slot="tooltip-content"]',
  );
}

test("the popup appears on hover (Usage)", async () => {
  const screen = await render(<Subject />);
  await userEvent.hover(screen.getByRole("button", { name: "Settings" }));
  await expect
    .element(screen.getByRole("button", { name: "Settings" }))
    .toHaveAttribute("data-popup-open", "");
  const popup = popupOf(screen.container);
  expect(popup).not.toBeNull();
  expect(popup!.textContent).toContain("Settings");
});

test("the popup appears on keyboard focus (Usage)", async () => {
  const screen = await render(<Subject />);
  await userEvent.tab();
  const trigger = screen.getByRole("button", { name: "Settings" });
  await expect.element(trigger).toHaveFocus();
  await expect.element(trigger).toHaveAttribute("data-popup-open", "");
  expect(popupOf(screen.container)?.textContent).toContain("Settings");
});

test("Escape closes an open tooltip", async () => {
  const screen = await render(<Subject />);
  await userEvent.tab();
  const trigger = screen.getByRole("button", { name: "Settings" });
  await expect.element(trigger).toHaveAttribute("data-popup-open", "");
  await userEvent.keyboard("{Escape}");
  await expect.element(trigger).not.toHaveAttribute("data-popup-open");
});
