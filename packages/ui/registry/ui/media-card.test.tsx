import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { Button } from "./button";
import { MediaCard } from "./media-card";

// This harness loads no CSS, so the swap itself (opacity, one grid cell) is judged in the preview
// pass; what breaks for a person if it regresses is the order and what each control does.
test("a thumbnail's ⋯ follows its title by keyboard, shares the time's box, and never opens the card", async () => {
  const onOpen = vi.fn();
  const onMenu = vi.fn();
  const screen = await render(
    <MediaCard
      variant="thumbnail"
      onOpen={onOpen}
      title="Site visit checklist"
      meta="Page"
      timestamp="Opened 40 min ago"
      badge={<span>Not shown</span>}
      actions={
        <Button size="icon-sm" aria-label="Actions" onClick={onMenu}>
          ⋯
        </Button>
      }
    />,
  );
  const card = screen.container.querySelector<HTMLElement>(
    '[data-slot="media-card"]',
  )!;
  const fact = card.querySelector('[data-slot="media-card-fact"]')!;
  const actions = card.querySelector('[data-slot="media-card-actions"]')!;
  expect(fact.textContent).toBe("Opened 40 min ago");
  // One box holds both, so neither takes room the other gives up.
  expect(fact.parentElement).toBe(actions.parentElement);
  expect(card.textContent).not.toContain("Not shown");
  await userEvent.keyboard("{Tab}");
  await expect
    .element(screen.getByRole("button", { name: "Site visit checklist" }))
    .toHaveFocus();
  await userEvent.keyboard("{Tab}");
  await expect
    .element(screen.getByRole("button", { name: "Actions" }))
    .toHaveFocus();
  await userEvent.keyboard("{Enter}");
  expect(onMenu).toHaveBeenCalledTimes(1);
  expect(onOpen).not.toHaveBeenCalled();
  await screen.getByRole("button", { name: "Site visit checklist" }).click();
  expect(onOpen).toHaveBeenCalledTimes(1);
});
