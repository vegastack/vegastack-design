import * as React from "react";
import { PreviewCard } from "@base-ui/react/preview-card";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, onTestFinished, test } from "vitest";
import motionCss from "../../test/stacking.css?inline";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";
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

test("MOT-16: moving between triggers that share one popup never replays its entrance", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = motionCss;
  document.head.append(sheet);
  const entered: string[] = [];
  const onStart = (event: AnimationEvent) => {
    if (event.animationName === "enter")
      entered.push((event.target as HTMLElement).dataset.slot ?? "");
  };
  document.addEventListener("animationstart", onStart);
  onTestFinished(() => {
    document.removeEventListener("animationstart", onStart);
    sheet.remove();
  });
  const tip = TooltipPrimitive.createHandle<string>();
  const card = PreviewCard.createHandle<string>();
  const screen = await render(
    <TooltipProvider>
      <div style={{ padding: 150, display: "flex", gap: 24 }}>
        <Tooltip>
          <TooltipTrigger>X</TooltipTrigger>
          <TooltipContent>Tip X</TooltipContent>
        </Tooltip>
        {["A", "B"].map((name) => (
          <TooltipTrigger key={name} handle={tip} payload={`Tip ${name}`}>
            {name}
          </TooltipTrigger>
        ))}
        <Tooltip handle={tip}>
          {({ payload }) => (
            <TooltipContent>{payload as string | undefined}</TooltipContent>
          )}
        </Tooltip>
        {["C", "D"].map((name) => (
          <HoverCardTrigger
            key={name}
            handle={card}
            payload={`Card ${name}`}
            delay={0}
            href="#"
          >
            {name}
          </HoverCardTrigger>
        ))}
        <HoverCard handle={card}>
          {({ payload }) => (
            <HoverCardContent>{payload as string | undefined}</HoverCardContent>
          )}
        </HoverCard>
      </div>
    </TooltipProvider>,
  );
  const popup = (text: string) =>
    [
      ...document.querySelectorAll<HTMLElement>(
        '[data-slot="tooltip-content"], [data-slot="hover-card-content"]',
      ),
    ].find((el) => el.textContent === text);
  // The marked popup is the one that shows at once; the move clears the mark on the same popup.
  const moves = async (from: string, to: string, go: () => Promise<void>) => {
    await expect.poll(() => popup(from)?.dataset.instant).toBeTruthy();
    // Past the entrance's own 200ms, so only a replay could still be running.
    await new Promise((resolve) => setTimeout(resolve, 300));
    const shared = popup(from)!;
    entered.length = 0;
    await go();
    await expect.poll(() => popup(to)?.dataset.instant).toBeUndefined();
    expect(popup(to)).toBe(shared);
    await new Promise((resolve) => requestAnimationFrame(resolve));
    expect(entered).toEqual([]);
    expect(getComputedStyle(shared).opacity).toBe("1");
  };

  await userEvent.hover(screen.getByRole("button", { name: "X" }));
  await expect.poll(() => popup("Tip X")).toBeTruthy();
  await userEvent.hover(screen.getByRole("button", { name: "A" }));
  await moves("Tip A", "Tip B", () =>
    userEvent.hover(screen.getByRole("button", { name: "B" })),
  );

  screen.getByRole("link", { name: "C" }).element().focus();
  await moves("Card C", "Card D", () =>
    userEvent.hover(screen.getByRole("link", { name: "D" })),
  );
});
