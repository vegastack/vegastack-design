import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer";

/** Snap points: a compact peek, a half sheet, and the full-height point (`1`). */
const SNAP_POINTS = ["10rem", "20rem", 1] as const;

const bySlot = (slot: string) =>
  document.querySelector(`[data-slot="${slot}"]`) as HTMLElement | null;

const popup = () => bySlot("drawer-popup");

function Example({
  contentProps,
  children,
  ...rootProps
}: {
  contentProps?: React.ComponentProps<typeof DrawerContent>;
  // Narrowed from the root's own `children`, which also admits Base UI's payload render function.
  children?: React.ReactNode;
} & Omit<React.ComponentProps<typeof Drawer>, "children">) {
  return (
    <Drawer {...rootProps}>
      <DrawerTrigger>Open Drawer</DrawerTrigger>
      <DrawerContent {...contentProps}>
        <DrawerHeader>
          <DrawerTitle>Pick a delivery time</DrawerTitle>
          <DrawerDescription>
            We&apos;ll prepare your order as soon as possible.
          </DrawerDescription>
        </DrawerHeader>
        {children ?? <div className="p-4">Body</div>}
        <DrawerFooter>
          <DrawerClose>Cancel</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

const openDrawer = async (screen: {
  getByRole: (role: string, options: { name: string }) => { click: () => void };
}) => {
  await userEvent.click(
    screen.getByRole("button", { name: "Open Drawer" }) as never,
  );
  await expect.poll(popup).not.toBeNull();
};

/**
 * Fire a native click on a control that lives INSIDE the portal.
 *
 * A trusted Playwright click cannot reach one in this lane: no CSS is compiled, so Base UI's
 * `data-base-ui-inert` backdrop has no stacking context to sit behind and covers the popup, and
 * Playwright refuses to click through it. The same pattern is what `dialog.test.tsx` uses.
 */
function clickInPortal(selector: string) {
  const element = document.querySelector<HTMLElement>(selector);
  expect(
    element,
    `expected a "${selector}" element in the portal`,
  ).not.toBeNull();
  element!.click();
}

test("Escape closes the drawer and returns focus to the trigger (Usage)", async () => {
  const screen = await render(<Example />);
  const trigger = screen.getByRole("button", { name: "Open Drawer" });
  await openDrawer(screen);

  await userEvent.keyboard("{Escape}");
  // `aria-expanded`/presence race: the popup plays an exit animation, so focus is the stable signal.
  await expect.poll(() => document.activeElement).toBe(trigger.element());
});

test("the root accepts a snapPoints array with a controlled active snap point (Snap Points)", async () => {
  const reported: Array<string | number | null> = [];

  function Controlled() {
    const [snapPoint, setSnapPoint] = React.useState<string | number | null>(
      SNAP_POINTS[0],
    );
    return (
      <Drawer
        defaultOpen
        snapPoints={[...SNAP_POINTS]}
        snapPoint={snapPoint}
        onSnapPointChange={(next) => {
          reported.push(next);
          setSnapPoint(next);
        }}
      >
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Snap points</DrawerTitle>
            <DrawerDescription>Drag or press to snap.</DrawerDescription>
          </DrawerHeader>
          <div className="p-4">
            <button
              type="button"
              data-testid="expand"
              onClick={() => setSnapPoint(1)}
            >
              Expand
            </button>
            <span data-testid="active">{String(snapPoint)}</span>
          </div>
          <DrawerFooter>
            <DrawerClose>Close</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    );
  }

  await render(<Controlled />);
  await expect.poll(popup).not.toBeNull();
  const content = popup() as HTMLElement;

  // The controlled value is what the drawer uses: the compact point is not the expanded one.
  expect(document.querySelector('[data-testid="active"]')?.textContent).toBe(
    "10rem",
  );
  expect(content.hasAttribute("data-expanded")).toBe(false);

  clickInPortal('[data-testid="expand"]');
  await expect
    .poll(() => (popup() as HTMLElement).hasAttribute("data-expanded"))
    .toBe(true);
  expect(document.querySelector('[data-testid="active"]')?.textContent).toBe(
    "1",
  );

  // Closing reports the snap point back through `onSnapPointChange` — the drawer resets to the
  // first point, and the controlled owner is told rather than being silently overruled.
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => reported.at(-1)).toBe(SNAP_POINTS[0]);
});

// ── one assertion per decision ID in the patch header ───────────────────────────────────────────

test("A11Y-9: a modal drawer makes the background natively inert, and restores it on close", async () => {
  const outside = document.createElement("button");
  outside.textContent = "Outside action";
  document.body.prepend(outside);
  try {
    const screen = await render(<Example />);
    await openDrawer(screen);
    await expect.poll(() => outside.inert).toBe(true);

    await userEvent.keyboard("{Escape}");
    await expect.poll(() => outside.inert).toBe(false);
  } finally {
    outside.remove();
  }
});

test.each([false, "trap-focus"] as const)(
  "A11Y-9: modal=%s does NOT make the background inert",
  async (modal) => {
    const outside = document.createElement("button");
    outside.textContent = "Outside action";
    document.body.prepend(outside);
    try {
      const screen = await render(<Example modal={modal} />);
      await openDrawer(screen);
      expect(outside.inert).toBe(false);
    } finally {
      outside.remove();
    }
  },
);
