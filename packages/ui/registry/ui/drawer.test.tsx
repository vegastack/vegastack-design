import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
// The real compiled CSS: a swipe hit-tests the popup, which without it sits under Base UI's backdrop.
import "../../test/stacking.css";
import { Button } from "./button";
import {
  Drawer,
  DrawerAction,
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
import { PersonAvatar } from "./person-avatar";
import { SortableList } from "./sortable-list";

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

test("OVL-33: a side drawer opens on its first field, past controls that are off", async () => {
  await render(
    <Drawer swipeDirection="right" defaultOpen>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Edit connection</DrawerTitle>
        </DrawerHeader>
        <DrawerBody>
          {/* A toggle group switched off keeps its tab stop: `disabled` with `tabindex="0"`. */}
          <button type="button" disabled tabIndex={0}>
            API
          </button>
          <button type="button" aria-disabled="true">
            MCP server
          </button>
          <input aria-label="Name" />
        </DrawerBody>
      </DrawerContent>
    </Drawer>,
  );
  await vi.waitFor(() =>
    expect(document.activeElement?.getAttribute("aria-label")).toBe("Name"),
  );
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

/** One finger on `target`: `at("touchmove", 40)` puts it where `point(40)` says. */
const touchOn =
  (
    target: Element,
    point: (distance: number) => { clientX: number; clientY: number },
  ) =>
  (type: string, distance: number) => {
    const touch = new Touch({ identifier: 1, target, ...point(distance) });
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

/** A finger flicks the drawer away by its title (a mouse never drags the content: it selects text). */
async function swipeAway(from = '[data-slot="drawer-title"]') {
  await expect.poll(() => popup()!.getAnimations().length).toBe(0);
  const target = document.querySelector(from)!;
  const box = target.getBoundingClientRect();
  const down = popup()!.dataset.swipeDirection === "down";
  const at = touchOn(target, (distance) => ({
    clientX: box.left + 4 + (down ? 0 : distance),
    clientY: box.top + 4 + (down ? distance : 0),
  }));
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
  ["a swipe", () => swipeAway()],
];

test("a drawer swiped away takes no presses while it slides out", async () => {
  const slow = document.createElement("style");
  slow.textContent = `@keyframes slow-exit { to { opacity: 0.5 } }
    [role="dialog"][data-closed] { animation: slow-exit 30s !important }`;
  document.head.append(slow);
  onTestFinished(() => slow.remove());
  const run = vi.fn();
  await render(
    <Drawer swipeDirection="right" defaultOpen>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Settings</DrawerTitle>
        </DrawerHeader>
        <DrawerFooter>
          <Button onClick={run}>Save</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>,
  );
  const save = page
    .getByRole("button", { name: "Save" })
    .element() as HTMLElement;
  await swipeAway();
  await expect
    .poll(() => popup()?.hasAttribute("data-closed") ?? false)
    .toBe(true);
  save.click();
  save.focus();
  await userEvent.keyboard("{Enter}");
  expect(run).not.toHaveBeenCalled();
});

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

test("a row dragged down by a finger moves the row, never the drawer around it", async () => {
  const moves: number[] = [];
  const screen = await render(
    <Example>
      <DrawerBody>
        <SortableList
          aria-label="Options"
          items={["Alpha", "Beta", "Gamma"].map((label) => ({
            id: label,
            label,
          }))}
          renderItem={(item) => <span>{item.label}</span>}
          onReorder={(move) => {
            moves.push(move.to.index);
          }}
        />
      </DrawerBody>
    </Example>,
  );
  await openDrawer(screen);
  await expect.poll(() => popup()!.getAnimations().length).toBe(0);
  const row = screen.getByText("Alpha").element() as HTMLElement;
  const box = row.getBoundingClientRect();
  const point = (distance: number) => ({
    clientX: box.left + 4,
    clientY: box.top + 4 + distance,
  });
  const pointer = (type: string, distance: number) =>
    row.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        pointerId: 7,
        pointerType: "touch",
        isPrimary: true,
        ...point(distance),
      }),
    );
  const touch = touchOn(row, point);
  pointer("pointerdown", 0);
  touch("touchstart", 0);
  await expect.poll(() => row.closest("[data-dragging]")).not.toBeNull();
  // The lower half of the last row.
  const last = screen
    .getByText("Gamma")
    .element()
    .closest("[data-drag-item]")!
    .getBoundingClientRect();
  const end = last.bottom - last.height / 4 - point(0).clientY;
  for (const step of [10, end / 3, end / 1.5, end]) {
    pointer("pointermove", step);
    touch("touchmove", step);
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
  pointer("pointerup", end);
  touch("touchend", end);
  await expect.poll(() => moves).toEqual([2]);
  await new Promise((resolve) => setTimeout(resolve, 400));
  expect(popup()).not.toBeNull();
  expect(popup()!.hasAttribute("data-ending-style")).toBe(false);
});

test("a form that never says dirty closes by a swipe from its header, not from its fields", async () => {
  const form = (
    <Example>
      <DrawerBody>
        <p data-testid="hint">What should we call it?</p>
        <input data-testid="name" aria-label="Name" />
      </DrawerBody>
    </Example>
  );
  const screen = await render(form);
  await openDrawer(screen);
  await userEvent.fill(field()!, "Acme");
  await swipeAway('[data-testid="hint"]');
  await new Promise((resolve) => setTimeout(resolve, 400));
  expect(field()?.value).toBe("Acme");
  await swipeAway();
  await expect.poll(popup).toBeNull();
});

test("Android's Back on the discard question keeps the form", async () => {
  const watchers: Array<EventTarget & { live: boolean }> = [];
  class Watcher extends EventTarget {
    live = true;
    constructor() {
      super();
      watchers.push(this);
    }
    destroy() {
      this.live = false;
    }
    requestClose() {}
    close() {}
  }
  vi.stubGlobal("CloseWatcher", Watcher);
  const agent = vi
    .spyOn(navigator, "userAgent", "get")
    .mockReturnValue("Mozilla/5.0 (Linux; Android 16) Chrome/150");
  try {
    const screen = await render(<FormDrawer />);
    await openAndType(screen);
    await userEvent.keyboard("{Escape}");
    await expect.poll(question).not.toBeNull();
    // Back goes to the newest live watcher: with none, it leaves the page.
    const live = await vi.waitFor(() => {
      const last = watchers.filter((watcher) => watcher.live).at(-1);
      expect(last).toBeDefined();
      return last!;
    });
    live.dispatchEvent(new Event("close"));
    await expect.poll(question).toBeNull();
    expect(field()!.value).toBe("Acme");
  } finally {
    agent.mockRestore();
    vi.unstubAllGlobals();
  }
});

const boxOf = (selector: string) =>
  document.querySelector(selector)!.getBoundingClientRect();
const middle = (box: DOMRect) => box.left + box.width / 2;

test("OVL-33: on a phone the × starts the header on its circle, the title is centred on the sheet and the action is last", async () => {
  await page.viewport(390, 844);
  onTestFinished(() => page.viewport(414, 896));
  const screen = await render(
    <Drawer swipeDirection="right">
      <DrawerTrigger>Open Drawer</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>New task</DrawerTitle>
        </DrawerHeader>
        <DrawerBody>
          <input aria-label="Title" />
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose render={<Button variant="secondary" />}>
            Not now
          </DrawerClose>
          <Button data-testid="save">Log</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>,
  );
  await openDrawer(screen);
  await expect.poll(() => popup()!.getAnimations().length).toBe(0);
  const sheet = boxOf('[data-slot="drawer-popup"]');
  const close = boxOf('[data-slot="drawer-dismiss"]');
  const title = boxOf('[data-slot="drawer-title"]');
  // The phone app's 44px glass circle (`--sheet-control`), 12px in from the sheet's side.
  expect([close.width, close.height]).toEqual([44, 44]);
  // From inside the sheet's 1px edge.
  expect(close.left - boxOf('[data-slot="drawer-content"]').left).toBeCloseTo(
    12,
    0,
  );
  expect(getComputedStyle(bySlot("drawer-dismiss")!).borderRadius).not.toBe(
    "0px",
  );
  expect(close.right).toBeLessThanOrEqual(title.left);
  expect(middle(title)).toBeCloseTo(middle(sheet), 0);
  expect(close.top).toBeLessThan(title.bottom);
  expect(close.bottom).toBeGreaterThan(title.top);
  // The quiet choice over the action, both as wide as the footer.
  const notNow = boxOf('[data-slot="drawer-close"]');
  const save = boxOf('[data-testid="save"]');
  expect(notNow.bottom).toBeLessThanOrEqual(save.top);
  expect(save.width).toBe(notNow.width);
  expect(save.width).toBeGreaterThan(sheet.width - 40);
  expect(save.bottom).toBeLessThanOrEqual(sheet.bottom);
});

test("OVL-33: on a phone a wide head action's room is mirrored: the title stays centred on the sheet and wraps", async () => {
  await page.viewport(390, 844);
  onTestFinished(() => page.viewport(414, 896));
  const screen = await render(
    <Drawer swipeDirection="right">
      <DrawerTrigger>Open Drawer</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Type of visit for the site</DrawerTitle>
          <DrawerAction>
            <Button variant="ghost">Reset all</Button>
          </DrawerAction>
        </DrawerHeader>
        <DrawerBody>
          <input aria-label="Title" />
        </DrawerBody>
      </DrawerContent>
    </Drawer>,
  );
  await openDrawer(screen);
  await expect.poll(() => popup()!.getAnimations().length).toBe(0);
  const sheet = boxOf('[data-slot="drawer-popup"]');
  const close = boxOf('[data-slot="drawer-dismiss"]');
  const action = boxOf('[data-slot="drawer-action"]');
  await expect
    .poll(() => middle(boxOf('[data-slot="drawer-title"]')))
    .toBeCloseTo(middle(sheet), 0);
  const title = boxOf('[data-slot="drawer-title"]');
  expect(close.right).toBeLessThanOrEqual(title.left);
  expect(title.right).toBeLessThanOrEqual(action.left);
  // Wrapped, not moved over: more than one line, no more than three.
  const line = parseFloat(getComputedStyle(bySlot("drawer-title")!).lineHeight);
  expect(title.height).toBeGreaterThan(line * 1.5);
  expect(title.height).toBeLessThanOrEqual(line * 3 + 1);
});

test("OVL-33: on a phone a footer Save gives way to the header's ✓, which saves as it would", async () => {
  await page.viewport(390, 844);
  onTestFinished(() => page.viewport(414, 896));
  const saved = vi.fn((event: React.FormEvent) => event.preventDefault());
  const sheet = (
    main: string,
    state: { disabled?: true; loading?: true } = {},
  ) => (
    <Drawer swipeDirection="right">
      <DrawerTrigger>Open Drawer</DrawerTrigger>
      <DrawerContent>
        <form onSubmit={saved}>
          <DrawerHeader>
            <DrawerTitle>Edit field</DrawerTitle>
          </DrawerHeader>
          <DrawerBody>
            <input aria-label="Name" />
          </DrawerBody>
          <DrawerFooter>
            <DrawerClose render={<Button variant="secondary" />}>
              Cancel
            </DrawerClose>
            <Button type="submit" {...state}>
              {main}
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
  const screen = await render(sheet("Save"));
  await openDrawer(screen);
  const check = () =>
    document.querySelector<HTMLButtonElement>('[data-slot="drawer-check"]');
  await expect.poll(check).not.toBeNull();
  // At the header's end, the ×'s size, named by its words; the footer shows nothing of either.
  const title = boxOf('[data-slot="drawer-title"]');
  const done = boxOf('[data-slot="drawer-check"]');
  const close = boxOf('[data-slot="drawer-dismiss"]');
  expect([done.width, done.height]).toEqual([close.width, close.height]);
  expect(done.left).toBeGreaterThanOrEqual(title.right);
  expect(done.top).toBe(close.top);
  expect(check()!.getAttribute("aria-label")).toBe("Save");
  expect(bySlot("drawer-footer")!.getClientRects().length).toBe(0);
  check()!.click();
  expect(saved).toHaveBeenCalledOnce();
  // It follows the footer's button: off while it is (grey, no longer green), busy while it saves.
  const green = getComputedStyle(check()!).backgroundColor;
  await screen.rerender(sheet("Save", { disabled: true }));
  await expect.poll(() => check()!.hasAttribute("data-disabled")).toBe(true);
  expect(getComputedStyle(check()!).backgroundColor).not.toBe(green);
  check()!.click();
  expect(saved).toHaveBeenCalledOnce();
  await screen.rerender(sheet("Save", { loading: true }));
  await expect.poll(() => check()!.getAttribute("aria-busy")).toBe("true");
  // Words that say more stay in the footer, and the header draws no ✓.
  await screen.rerender(sheet("Create"));
  await expect.poll(check).toBeNull();
  // One way to save: beside a full-width button the footer keeps, the Save stays there too.
  await screen.rerender(
    <Drawer swipeDirection="right" defaultOpen>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Edit field</DrawerTitle>
        </DrawerHeader>
        <DrawerFooter>
          <Button>Create</Button>
          <Button>Save</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>,
  );
  await expect
    .poll(() => screen.getByRole("button", { name: "Save" }).element())
    .toBeVisible();
  expect(check()).toBeNull();
  expect(
    screen.getByRole("button", { name: "Create" }).element(),
  ).toBeVisible();
});

test("OVL-33: on a phone the ✓ keeps what its footer did: Enter submits, the focus moves to it, a Done that closes closes, an error shows", async () => {
  await page.viewport(390, 844);
  onTestFinished(() => page.viewport(414, 896));
  const saved = vi.fn((event: React.FormEvent) => event.preventDefault());
  const check = () =>
    document.querySelector<HTMLButtonElement>('[data-slot="drawer-check"]');
  function Sheet({ step }: { step: "form" | "sent" | "failed" }) {
    return (
      <Drawer swipeDirection="right">
        <DrawerTrigger>Open Drawer</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Report a problem</DrawerTitle>
          </DrawerHeader>
          {step === "sent" ? (
            <DrawerFooter>
              <Button autoFocus>Done</Button>
            </DrawerFooter>
          ) : (
            <form onSubmit={saved}>
              <DrawerBody>
                <input aria-label="Name" />
              </DrawerBody>
              <DrawerFooter>
                <p role="alert" hidden={step !== "failed"}>
                  Couldn&apos;t save. Try again.
                </p>
                <DrawerClose render={<Button variant="secondary" />}>
                  Cancel
                </DrawerClose>
                <Button type="submit">Save</Button>
              </DrawerFooter>
            </form>
          )}
        </DrawerContent>
      </Drawer>
    );
  }
  const screen = await render(<Sheet step="form" />);
  await openDrawer(screen);
  await expect.poll(check).not.toBeNull();
  // Enter in a field still submits through the hidden Save, once.
  await userEvent.type(
    screen.getByRole("textbox", { name: "Name" }),
    "Acme{Enter}",
  );
  expect(saved).toHaveBeenCalledOnce();
  // An error that shows in the footer brings the footer back, the Save still the ✓.
  expect(bySlot("drawer-footer")!.getClientRects().length).toBe(0);
  await screen.rerender(<Sheet step="failed" />);
  await expect.poll(() => screen.getByRole("alert").element()).toBeVisible();
  expect(check()).not.toBeNull();
  // A Done that takes the focus as it comes hands it to the ✓.
  await screen.rerender(<Sheet step="sent" />);
  await expect.poll(() => document.activeElement).toBe(check());
  expect(check()!.getAttribute("aria-label")).toBe("Done");
  // A Done drawn as a close is the ✓ too, and closes; a quiet Cancel beside it is still the ×'s.
  await screen.unmount();
  const closing = await render(
    <Drawer swipeDirection="right">
      <DrawerTrigger>Open Drawer</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Import contacts</DrawerTitle>
        </DrawerHeader>
        <DrawerFooter>
          <DrawerClose render={<Button variant="secondary" />}>
            Cancel
          </DrawerClose>
          <DrawerClose render={<Button />}>Done</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>,
  );
  await openDrawer(closing);
  await expect.poll(check).not.toBeNull();
  expect(bySlot("drawer-footer")!.getClientRects().length).toBe(0);
  check()!.click();
  await expect.poll(popup).toBeNull();
});

test.each([
  [
    "a link with no spaces",
    "Notes: https://harbor-supply.example/projects/2026/lobby-and-corridor-downlights/replacement-fittings-and-wiring-schedule-final",
    "Notes: https://",
  ],
  [
    "a CJK title",
    "ロビーと廊下のダウンライトの交換用器具と配線のスケジュールおよび二階階段の照明計画についての最終確認事項",
    "ロビーと廊下",
  ],
])(
  "OVL-33: on a phone a long title with %s is cut to three centred lines, never to a bare ellipsis",
  async (_, words, start) => {
    await page.viewport(390, 844);
    onTestFinished(() => page.viewport(414, 896));
    const screen = await render(
      <Drawer swipeDirection="right">
        <DrawerTrigger>Open Drawer</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>{words}</DrawerTitle>
          </DrawerHeader>
        </DrawerContent>
      </Drawer>,
    );
    await openDrawer(screen);
    const title = () => bySlot("drawer-title")!;
    await expect.poll(() => title().textContent!.endsWith("…")).toBe(true);
    const shown = title().textContent!;
    expect(shown.startsWith(start)).toBe(true);
    expect(shown.length).toBeGreaterThan(start.length + 2);
    const line = parseFloat(getComputedStyle(title()).lineHeight);
    expect(title().getBoundingClientRect().height).toBeLessThanOrEqual(
      3 * line + 1,
    );
    // Named by its whole words, once.
    expect(screen.getByRole("heading", { name: words }).element()).toBe(
      title(),
    );
  },
);

test("OVL-33: on a phone a ✓ that gives way back to its Save hands it the focus", async () => {
  await page.viewport(390, 844);
  onTestFinished(() => page.viewport(414, 896));
  const sheet = (more: boolean) => (
    <Drawer swipeDirection="right">
      <DrawerTrigger>Open Drawer</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Edit field</DrawerTitle>
        </DrawerHeader>
        <DrawerFooter>
          {more ? <Button>Create another</Button> : null}
          <Button>Save</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
  const screen = await render(sheet(false));
  await openDrawer(screen);
  const check = () => bySlot("drawer-check");
  await expect.poll(check).not.toBeNull();
  check()!.focus();
  await screen.rerender(sheet(true));
  await expect.poll(check).toBeNull();
  const save = screen.getByRole("button", { name: "Save" }).element();
  expect(save).toBeVisible();
  expect(document.activeElement).toBe(save);
});

test("OVL-33: on a phone the ×, ✓ and ‹ are one `--sheet-control` size, each with a 44px touch", async () => {
  await page.viewport(390, 844);
  onTestFinished(() => page.viewport(414, 896));
  const screen = await render(
    <Drawer swipeDirection="right">
      <DrawerTrigger>Open Drawer</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Edit field</DrawerTitle>
        </DrawerHeader>
        <DrawerFooter>
          <DrawerClose render={<Button variant="secondary" />}>
            Cancel
          </DrawerClose>
          <Button>Save</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>,
  );
  await openDrawer(screen);
  await expect.poll(() => bySlot("drawer-check")).not.toBeNull();
  const touch = (slot: string) => {
    const after = getComputedStyle(bySlot(slot)!, "::after");
    return [after.width, after.height];
  };
  for (const size of [44, 36]) {
    popup()!.style.setProperty("--sheet-control", `${size}px`);
    const close = boxOf('[data-slot="drawer-dismiss"]');
    const done = boxOf('[data-slot="drawer-check"]');
    const title = boxOf('[data-slot="drawer-title"]');
    expect([close.width, done.width]).toEqual([size, size]);
    // Both centred on the title's first line, clear of it.
    expect(close.top + size / 2).toBeCloseTo(done.top + size / 2, 0);
    expect(close.right).toBeLessThanOrEqual(title.left);
    expect(done.left).toBeGreaterThanOrEqual(title.right);
    expect([touch("drawer-dismiss"), touch("drawer-check")]).toEqual([
      ["44px", "44px"],
      ["44px", "44px"],
    ]);
  }
  // Not side by side in the page, so a coarse pointer's rule for adjacent buttons trims neither.
  const button = (element: Element | null) =>
    element?.matches("button,a[href],[role=button]") ?? false;
  expect(button(bySlot("drawer-dismiss")!.previousElementSibling)).toBe(false);
  expect(button(bySlot("drawer-check")!.nextElementSibling)).toBe(false);
});

const quiet = <Button variant="secondary" />;
test.each<[string, boolean, React.ReactNode, { wide?: true; bare?: true }?]>([
  [
    "Cancel beside the action",
    false,
    <>
      <DrawerClose render={quiet}>Cancel</DrawerClose>
      <Button>Save</Button>
    </>,
  ],
  [
    "Close beside a link drawn as a button",
    false,
    <>
      <DrawerClose render={quiet}>Close</DrawerClose>
      <Button nativeButton={false} render={<a href="#app" />}>
        Get the app
      </Button>
    </>,
  ],
  ["Cancel alone", true, <DrawerClose render={quiet}>Cancel</DrawerClose>],
  [
    "Close beside a line with a link",
    true,
    <>
      <a href="#more">Learn more</a>
      <DrawerClose render={quiet}>Close</DrawerClose>
    </>,
  ],
  [
    "words that say more",
    true,
    <>
      <DrawerClose render={quiet}>Not now</DrawerClose>
      <Button>Turn on</Button>
    </>,
  ],
  [
    "Close as the footer's action",
    true,
    <>
      <Button variant="secondary">Copy</Button>
      <DrawerClose render={<Button />}>Close</DrawerClose>
    </>,
  ],
  [
    "a sheet without a ×",
    true,
    <>
      <DrawerClose render={quiet}>Cancel</DrawerClose>
      <Button>Save</Button>
    </>,
    { bare: true },
  ],
  [
    "a wide window",
    true,
    <>
      <DrawerClose render={quiet}>Cancel</DrawerClose>
      <Button>Save</Button>
    </>,
    { wide: true },
  ],
])(
  "OVL-33: a phone's sheet has one way out, its ×: %s, footer close shown %s",
  async (_name, shown, footer, { wide, bare } = {}) => {
    await page.viewport(wide ? 1280 : 390, 844);
    onTestFinished(() => page.viewport(414, 896));
    const screen = await render(
      <Drawer swipeDirection="right">
        <DrawerTrigger>Open Drawer</DrawerTrigger>
        <DrawerContent showCloseButton={bare ? false : undefined}>
          <DrawerHeader>
            <DrawerTitle>New task</DrawerTitle>
          </DrawerHeader>
          <DrawerFooter>{footer}</DrawerFooter>
        </DrawerContent>
      </Drawer>,
    );
    await openDrawer(screen);
    expect(boxOf('[data-slot="drawer-close"]').height > 0).toBe(shown);
    // It opens on something in sight.
    await expect
      .poll(() => popup()!.contains(document.activeElement))
      .toBe(true);
    expect(document.activeElement!.getClientRects().length).toBeGreaterThan(0);
  },
);

test("OVL-33: a drawer opened from the footer leaves the sheet's × with the guard of its own Cancel", async () => {
  await page.viewport(390, 844);
  onTestFinished(() => page.viewport(414, 896));
  const cancelled = vi.fn();
  const inner = vi.fn();
  const sheet = (more: boolean) => (
    <Drawer swipeDirection="right" defaultOpen>
      <DrawerContent>
        <DrawerTitle>New company</DrawerTitle>
        <DrawerFooter>
          <DrawerClose
            render={<Button variant="secondary" />}
            onClick={cancelled}
          >
            Cancel
          </DrawerClose>
          <Drawer swipeDirection="right" open={more}>
            <DrawerContent>
              <DrawerTitle>More</DrawerTitle>
              <DrawerClose onClick={inner} disabled>
                Close
              </DrawerClose>
            </DrawerContent>
          </Drawer>
          <Button>Save</Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
  const screen = await render(sheet(true));
  const dismiss = () =>
    document.querySelector<HTMLButtonElement>('[data-slot="drawer-dismiss"]')!;
  await expect.poll(dismiss).not.toBeNull();
  await expect.element(screen.getByText("More")).toBeInTheDocument();
  expect(dismiss().ariaDisabled).not.toBe("true");
  await screen.rerender(sheet(false));
  await expect.poll(() => screen.getByText("More").query()).toBeNull();
  dismiss().click();
  expect(cancelled).toHaveBeenCalledOnce();
  expect(inner).not.toHaveBeenCalled();
});

test.each(["the close", "the button it draws"])(
  "OVL-33: a phone's × runs the guard of the Cancel it stands in for, set on %s",
  async (where) => {
    await page.viewport(390, 844);
    onTestFinished(() => page.viewport(414, 896));
    const cancelled = vi.fn();
    const heard = vi.fn();
    function Form({ saving, dirty }: { saving: boolean; dirty: boolean }) {
      const guard = { disabled: saving, onClick: cancelled };
      const own = where === "the close";
      return (
        <Drawer
          swipeDirection="right"
          defaultOpen
          dirty={dirty}
          onOpenChange={heard}
        >
          <DrawerContent>
            <DrawerTitle>New company</DrawerTitle>
            <DrawerFooter>
              <DrawerClose
                render={<Button variant="secondary" {...(own ? {} : guard)} />}
                {...(own ? guard : {})}
              >
                Cancel
              </DrawerClose>
              <Button loading={saving}>Save</Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      );
    }
    const screen = await render(<Form saving dirty />);
    const dismiss = () =>
      document.querySelector<HTMLButtonElement>(
        '[data-slot="drawer-dismiss"]',
      )!;
    const off = () => dismiss().ariaDisabled;
    // A save on its way: Cancel is off, so the × is.
    await expect.poll(off).toBe("true");
    dismiss().click();
    expect(cancelled).not.toHaveBeenCalled();
    expect(question()).toBeNull();
    // It failed: unsaved changes ask, as Cancel's press would.
    await screen.rerender(<Form saving={false} dirty />);
    await expect.poll(off).not.toBe("true");
    dismiss().click();
    await expect.poll(question).not.toBeNull();
    expect(cancelled).toHaveBeenCalledOnce();
    expect(heard).not.toHaveBeenCalled();
    pressInQuestion("Keep editing");
    await expect.poll(question).toBeNull();
    // Nothing to lose: it closes, Cancel's own handler run first.
    await screen.rerender(<Form saving={false} dirty={false} />);
    dismiss().click();
    await expect.poll(popup).toBeNull();
    expect(cancelled).toHaveBeenCalledTimes(2);
    expect(heard).toHaveBeenCalledOnce();
  },
);

test("OVL-33: on a phone an avatar in the header stands beside the name, not over it", async () => {
  await page.viewport(390, 844);
  onTestFinished(() => page.viewport(414, 896));
  const person = { id: "u1", name: "Priya Raman", image: null };
  for (const parts of [
    // As the app writes it, and with the two lines on their own.
    <div key="a" className="grid min-w-0 flex-1 text-start">
      <DrawerTitle className="truncate">Priya Raman</DrawerTitle>
      <DrawerDescription className="truncate">
        priya.raman@northwind-lighting.example
      </DrawerDescription>
    </div>,
    <React.Fragment key="b">
      <DrawerTitle>Priya Raman</DrawerTitle>
      <DrawerDescription>priya@example.com</DrawerDescription>
    </React.Fragment>,
  ]) {
    const screen = await render(
      <Drawer swipeDirection="right">
        <DrawerTrigger>Open Drawer</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader className="flex-row items-center gap-3">
            <PersonAvatar person={person} />
            {parts}
          </DrawerHeader>
        </DrawerContent>
      </Drawer>,
    );
    await openDrawer(screen);
    await expect.poll(() => popup()!.getAnimations().length).toBe(0);
    const sheet = boxOf('[data-slot="drawer-popup"]');
    const face = boxOf('[data-slot="drawer-header"] [data-slot="avatar"]');
    const name = boxOf('[data-slot="drawer-title"]');
    const line = boxOf('[data-slot="drawer-description"]');
    const close = boxOf('[data-slot="drawer-dismiss"]');
    expect(face.right).toBeLessThan(name.left);
    expect(face.left).toBeGreaterThanOrEqual(close.right);
    expect(name.top).toBeLessThan(face.bottom);
    expect(line.bottom).toBeGreaterThan(face.top);
    expect(line.top).toBeGreaterThanOrEqual(name.bottom);
    expect(line.left).toBeCloseTo(name.left, 0);
    expect(line.right).toBeLessThanOrEqual(sheet.right - 16);
    await screen.unmount();
  }
});
