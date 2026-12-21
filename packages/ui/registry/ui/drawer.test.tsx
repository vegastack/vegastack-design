import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, test } from "vitest";
// The real compiled CSS: a swipe hit-tests the popup, which without it sits under Base UI's backdrop.
import "../../test/stacking.css";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";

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

/** A native click on a control inside the portal, by selector. */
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

// ── forms (OVL-33): typed input is never lost silently, and focus comes back ─────────────────────

const question = () =>
  document.querySelector<HTMLElement>('[data-slot="confirm-dialog"]');
const pressInQuestion = (name: string) =>
  Array.from(question()!.querySelectorAll("button"))
    .find((button) => button.textContent === name)!
    .click();
const field = () =>
  document.querySelector<HTMLInputElement>('[data-testid="name"]');

function FormDrawer({
  heard,
  controlled = false,
  children,
}: {
  heard?: (open: boolean) => void;
  controlled?: boolean;
  children?: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  return (
    <Drawer
      swipeDirection="right"
      dirty={name !== ""}
      open={controlled ? open : undefined}
      onOpenChange={(next) => {
        heard?.(next);
        setOpen(next);
        if (!next) setName("");
      }}
    >
      <DrawerTrigger>Open Drawer</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>New company</DrawerTitle>
        </DrawerHeader>
        <DrawerBody>
          <input
            data-testid="name"
            aria-label="Name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          {children}
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose>Cancel</DrawerClose>
          <button
            type="button"
            data-testid="save"
            onClick={() => setOpen(false)}
          >
            Save
          </button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

async function openAndType(screen: Parameters<typeof openDrawer>[0]) {
  await openDrawer(screen);
  await expect.poll(() => document.activeElement).toBe(field());
  await userEvent.keyboard("Acme");
  await expect.poll(() => field()!.value).toBe("Acme");
}

/** A finger flicks the drawer away by its title (a mouse never drags the content: it selects text). */
async function swipeAway() {
  await expect.poll(() => popup()!.getAnimations().length).toBe(0);
  const target = document.querySelector('[data-slot="drawer-title"]')!;
  const box = target.getBoundingClientRect();
  const down = popup()!.dataset.swipeDirection === "down";
  const at = (type: string, distance: number) => {
    const touch = new Touch({
      identifier: 1,
      target,
      clientX: box.left + 4 + (down ? 0 : distance),
      clientY: box.top + 4 + (down ? distance : 0),
    });
    const touches = type === "touchend" ? [] : [touch];
    target.dispatchEvent(
      new TouchEvent(type, {
        bubbles: true,
        cancelable: true,
        touches,
        targetTouches: touches,
        changedTouches: [touch],
      }),
    );
  };
  at("touchstart", 0);
  for (const step of [10, 40, 120, 240, 360]) {
    at("touchmove", step);
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
  at("touchend", 360);
}

const WAYS_OUT: Array<[string, () => Promise<unknown> | void]> = [
  ["Escape", () => userEvent.keyboard("{Escape}")],
  ["the close ×", () => clickInPortal('[data-slot="drawer-dismiss"]')],
  ["Cancel", () => clickInPortal('[data-slot="drawer-close"]')],
  [
    "a press outside",
    () => {
      const backdrop = document.querySelector('[data-slot="drawer-overlay"]')!;
      for (const type of ["pointerdown", "mousedown", "pointerup", "mouseup"])
        backdrop.dispatchEvent(
          new PointerEvent(type, { bubbles: true, cancelable: true }),
        );
      (backdrop as HTMLElement).click();
    },
  ],
  ["a swipe", swipeAway],
];

test.each(WAYS_OUT)(
  "OVL-33: %s on a dirty drawer asks, and Keep editing keeps what was typed",
  async (_way, leave) => {
    const heard: boolean[] = [];
    const screen = await render(<FormDrawer heard={(o) => heard.push(o)} />);
    await openAndType(screen);
    const place = () => {
      const box = popup()!.getBoundingClientRect();
      return [Math.round(box.left), Math.round(box.top)];
    };
    await expect.poll(() => popup()!.getAnimations().length).toBe(0);
    const rest = place();

    await leave();
    await expect.poll(question).not.toBeNull();
    expect(heard).toEqual([true]);

    pressInQuestion("Keep editing");
    await expect.poll(question).toBeNull();
    expect(field()!.value).toBe("Acme");
    await expect.poll(place).toEqual(rest);
    await expect
      .poll(() => popup()!.contains(document.activeElement))
      .toBe(true);
  },
);

test.each(WAYS_OUT)(
  "%s closes a clean drawer without asking",
  async (_way, leave) => {
    const screen = await render(<FormDrawer />);
    await openDrawer(screen);
    await leave();
    await expect.poll(popup).toBeNull();
    expect(question()).toBeNull();
  },
);

test.each([true, false])(
  "OVL-33: Discard closes it once and focus returns to the trigger (controlled: %s)",
  async (controlled) => {
    const heard: boolean[] = [];
    const screen = await render(
      <FormDrawer controlled={controlled} heard={(o) => heard.push(o)} />,
    );
    await openAndType(screen);
    await userEvent.keyboard("{Escape}");
    await expect.poll(question).not.toBeNull();
    pressInQuestion("Discard");
    await expect.poll(popup).toBeNull();
    await expect.poll(question).toBeNull();
    expect(heard).toEqual([true, false]);
    await expect
      .poll(() => document.activeElement)
      .toBe(screen.getByRole("button", { name: "Open Drawer" }).element());
  },
);

test("OVL-33: the host closing a dirty drawer after a save never asks", async () => {
  const screen = await render(<FormDrawer controlled />);
  await openAndType(screen);
  clickInPortal('[data-testid="save"]');
  await expect.poll(popup).toBeNull();
  expect(question()).toBeNull();
});

test("OVL-33: resizing across 640px while open keeps it open and keeps what was typed", async () => {
  await page.viewport(1024, 768);
  try {
    const screen = await render(<FormDrawer />);
    await openAndType(screen);
    const input = field();
    await page.viewport(390, 800);
    await page.viewport(1024, 768);
    await page.viewport(390, 800);
    expect(field()).toBe(input);
    expect(input!.value).toBe("Acme");
    expect(popup()!.dataset.swipeDirection).toBe("right");
  } finally {
    await page.viewport(1024, 768);
  }
});

test("a menu and a nested drawer inside it close on their own, and leave it open", async () => {
  const screen = await render(
    <FormDrawer>
      <DropdownMenu>
        <DropdownMenuTrigger data-testid="menu">More</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Duplicate</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Drawer swipeDirection="right">
        <DrawerTrigger data-testid="nested">Pick</DrawerTrigger>
        <DrawerContent data-testid="nested-popup">
          <DrawerTitle>Pick an owner</DrawerTitle>
          <DrawerBody>
            <button type="button">Priya</button>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </FormDrawer>,
  );
  await openAndType(screen);
  const menuTrigger = document.querySelector<HTMLElement>(
    '[data-testid="menu"]',
  )!;
  menuTrigger.click();
  // Escape goes to the layer that has focus, so wait until the menu has it.
  await expect
    .poll(() =>
      document.querySelector('[role="menu"]')?.contains(document.activeElement),
    )
    .toBe(true);
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => document.querySelector('[role="menu"]')).toBeNull();
  expect(question()).toBeNull();

  const nested = () => document.querySelector('[data-testid="nested-popup"]');
  await screen.getByRole("button", { name: "Pick", exact: true }).click();
  await expect.poll(nested).not.toBeNull();
  await userEvent.keyboard("{Escape}");
  await expect.poll(nested).toBeNull();
  expect(question()).toBeNull();
  expect(field()!.value).toBe("Acme");
  await expect
    .poll(() => document.activeElement)
    .toBe(document.querySelector('[data-testid="nested"]'));
});
