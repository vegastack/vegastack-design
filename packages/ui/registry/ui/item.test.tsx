import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { Button } from "./button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { WorkRow } from "./home";
import { Item, ItemContent, ItemTitle, ItemTrailing } from "./item";
import "../../test/geometry.css";

/** A touch held on `target` for `ms`, ending in the mouse events a release may send. */
async function longPress(target: Element, ms = 600) {
  const at = target.getBoundingClientRect();
  const touch = (type: string) =>
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        pointerType: "touch",
        isPrimary: true,
        clientX: at.left + 4,
        clientY: at.top + 4,
      }),
    );
  touch("pointerdown");
  await new Promise((resolve) => setTimeout(resolve, ms));
  touch("pointerup");
  target.dispatchEvent(
    new MouseEvent("mousedown", { bubbles: true, detail: 1 }),
  );
  target.dispatchEvent(
    new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }),
  );
}

// API-66, no audience lost: on touch the ⋯ is not drawn at rest, so the row itself must open it.
test("on touch, a long press on a swap row opens its ⋯ menu, and the release neither follows the row's link nor closes the menu", async () => {
  const followed = vi.fn((event: MouseEvent) => event.preventDefault());
  const screen = await render(
    <Item>
      <ItemContent>
        <ItemTitle>
          <a href="#thread" onClick={(event) => followed(event.nativeEvent)}>
            Quote for Orchid Resorts
          </a>
        </ItemTitle>
      </ItemContent>
      <ItemTrailing
        swap
        action={
          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button size="icon-xs" variant="ghost" />}
            >
              <span className="sr-only">More actions</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Rename</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      >
        2h
      </ItemTrailing>
    </Item>,
  );
  await longPress(screen.getByText("Quote for Orchid Resorts").element());
  await expect
    .element(screen.getByRole("menuitem", { name: "Rename" }))
    .toBeVisible();
  expect(followed).not.toHaveBeenCalled();
});

test("on touch, a long press on a work row opens its ⋯ menu, though its trigger covers the row", async () => {
  const opened = vi.fn();
  const screen = await render(
    <WorkRow
      title="Approve the Halo discount"
      trailing="09:05"
      onOpenChange={opened}
      menu={
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button size="icon-xs" variant="ghost" />}
          >
            <span className="sr-only">More actions</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Snooze</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      }
    >
      The body
    </WorkRow>,
  );
  await longPress(screen.getByText("Approve the Halo discount").element());
  await expect
    .element(screen.getByRole("menuitem", { name: "Snooze" }))
    .toBeVisible();
  expect(opened).not.toHaveBeenCalled();
});

test("a two-line title clamps at two lines", async () => {
  const { container } = await render(
    <div style={{ width: 160 }}>
      <ItemTitle lines={2}>{"A long title that wraps ".repeat(8)}</ItemTitle>
    </div>,
  );
  const title = container.querySelector<HTMLElement>("[data-slot=item-title]")!;
  const line = parseFloat(getComputedStyle(title).lineHeight);
  expect(title.clientHeight).toBeLessThanOrEqual(Math.ceil(line * 2));
  expect(title.scrollHeight).toBeGreaterThan(title.clientHeight);
});
