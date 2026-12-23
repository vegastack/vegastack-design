/**
 * A popup opened from a point stands at that point, also with reduced motion: the token base gives
 * every element a 0.01 ms transition there, so a point that moved still measured where it was.
 */
import "../../test/geometry.css"; // compiled Tailwind + @vegastack token theme
import * as React from "react";
import { flushSync } from "react-dom";
import { render } from "vitest-browser-react";
import { cdp, page, userEvent } from "vitest/browser";
import { beforeEach, expect, onTestFinished, test, vi } from "vitest";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "./context-menu";
import { DropdownMenuItem } from "./dropdown-menu";
import { DropdownMenuAtPoint } from "./dropdown-menu-form";
import { Popover, PopoverAnchor, PopoverContent } from "./popover";
import { SuggestionMenu } from "./suggestion-menu";

type At = { x: number; y: number };
const FIRST = { x: 120, y: 90 };
const SECOND = { x: 300, y: 260 };

beforeEach(async () => {
  const media = (value: string) =>
    (
      cdp() as unknown as {
        send(method: string, params: object): Promise<void>;
      }
    ).send("Emulation.setEmulatedMedia", {
      features: [{ name: "prefers-reduced-motion", value }],
    });
  await media("reduce");
  await page.viewport(1024, 768);
  onTestFinished(async () => {
    await media("no-preference");
    await page.viewport(414, 896);
  });
});

/** The open popup's corner: a few pixels from its point at most (its offset). */
const standsAt = (slot: string, at: At) =>
  vi.waitFor(() => {
    const box = document
      .querySelector(`[data-slot="${slot}"][data-open]`)!
      .getBoundingClientRect();
    expect(Math.abs(box.left - at.x)).toBeLessThan(12);
    expect(Math.abs(box.top - at.y)).toBeLessThan(12);
  });

/** Right-click a page at one place, then at another: the popup stands at each, and so does its point. */
async function opensAtEach(
  content: string,
  popup: (at: At | null, close: () => void) => React.ReactNode,
  point?: string,
) {
  function Page() {
    const [at, setAt] = React.useState<At | null>(null);
    return (
      <>
        <div
          data-testid="page"
          style={{ position: "fixed", inset: 0 }}
          onContextMenu={(event) => {
            event.preventDefault();
            // Drawn before anything else happens, so what it reads is what a positioner reads.
            flushSync(() => setAt({ x: event.clientX, y: event.clientY }));
            if (!point) return;
            const box = document
              .querySelector(`[data-slot="${point}"]`)!
              .getBoundingClientRect();
            read.push({ x: box.left, y: box.top });
          }}
        />
        {popup(at, () => setAt(null))}
      </>
    );
  }
  const read: At[] = [];
  const screen = await render(<Page />);
  for (const at of [FIRST, SECOND]) {
    await userEvent.click(screen.getByTestId("page"), {
      button: "right",
      position: at,
    });
    await standsAt(content, at);
    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() =>
      expect(document.querySelector(`[data-slot="${content}"]`)).toBeNull(),
    );
  }
  if (point) expect(read).toEqual([FIRST, SECOND]);
}

test("DropdownMenuAtPoint opens at its point, the first time and after a move", () =>
  opensAtEach(
    "dropdown-menu-content",
    (at, close) => (
      <DropdownMenuAtPoint point={at} onClose={close}>
        <DropdownMenuItem>Rename</DropdownMenuItem>
      </DropdownMenuAtPoint>
    ),
    "dropdown-menu-point",
  ));

test("a popover opens at a PopoverAnchor that was just moved", () =>
  opensAtEach(
    "popover-content",
    (at, close) => (
      <Popover open={at !== null} onOpenChange={(open) => open || close()}>
        <PopoverAnchor
          style={{ position: "fixed", left: at?.x ?? 0, top: at?.y ?? 0 }}
        />
        <PopoverContent align="start">Details</PopoverContent>
      </Popover>
    ),
    "popover-anchor",
  ));

test("a context menu opens where each press was", async () => {
  await render(
    <ContextMenu>
      <ContextMenuTrigger
        data-testid="area"
        style={{ position: "fixed", inset: 0 }}
      />
      <ContextMenuContent>
        <ContextMenuItem>Rename</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>,
  );
  for (const position of [FIRST, SECOND]) {
    await userEvent.click(page.getByTestId("area"), {
      button: "right",
      position,
    });
    await standsAt("context-menu-content", position);
    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() =>
      expect(
        document.querySelector('[data-slot="context-menu-content"]'),
      ).toBeNull(),
    );
  }
});

test("a suggestion menu's submenu stays beside the list when the caret moves", async () => {
  const menu = (at: At) => (
    <SuggestionMenu
      id="menu"
      aria-label="Mention"
      anchor={new DOMRect(at.x, at.y, 0, 18)}
      options={[
        {
          key: "people",
          label: "People",
          options: [{ key: "priya", label: "Priya Nair" }],
        },
      ]}
      activeIndex={0}
      onActiveIndexChange={() => {}}
      activeSubIndex={0}
      onActiveSubIndexChange={() => {}}
      onSelect={() => {}}
    />
  );
  const beside = () =>
    vi.waitFor(() => {
      const list = document
        .querySelector('[data-slot="suggestion-menu"]')!
        .getBoundingClientRect();
      const sub = document
        .querySelector('[data-slot="suggestion-menu-sub"]')!
        .getBoundingClientRect();
      expect(Math.abs(sub.left - list.right)).toBeLessThan(8);
    });
  const screen = await render(menu(FIRST));
  await beside();
  await screen.rerender(menu(SECOND));
  await beside();
});
