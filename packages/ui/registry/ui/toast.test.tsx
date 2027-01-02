import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
// The real compiled CSS: where a toast stands beside a sheet is a claim about boxes.
import "../../test/stacking.css";
import { UNDO_MS } from "../lib/undo";
import { ActionBar } from "./action-bar";
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer";
import { Toaster, UndoToast, createToastManager } from "./toast";

/*
 * Every test makes its OWN manager. `toast` is a module-scope singleton, so a shared one would leak
 * a toast from one test into the next test's viewport; an app wants exactly the opposite, which is
 * why it is a singleton there.
 */
const host = () => {
  const manager = createToastManager();
  return { manager, ui: <Toaster toastManager={manager} /> };
};

/** Poll until a mounted toast carrying `text` is in the portal under <body>. */
async function waitForToast(text: string) {
  await expect
    .poll(
      () =>
        [...document.querySelectorAll('[data-slot="toast"]')].some((element) =>
          element.textContent?.includes(text),
        ),
      { timeout: 2000 },
    )
    .toBe(true);
}

const toastEl = (text: string) =>
  [...document.querySelectorAll('[data-slot="toast"]')].find((element) =>
    element.textContent?.includes(text),
  ) as HTMLElement | undefined;

const viewport = () =>
  document.querySelector('[data-slot="toast-viewport"]') as HTMLElement | null;

// --- Usage --------------------------------------------------------------------------------------

test("toast.close removes the toast it names (Usage)", async () => {
  const { manager, ui } = host();
  await render(ui);
  const id = manager.add({ title: "Event created" });
  await waitForToast("Event created");
  manager.close(id);
  await expect.poll(() => toastEl("Event created")).toBeUndefined();
});

// --- Types --------------------------------------------------------------------------------------

// --- Action -------------------------------------------------------------------------------------

test("actionProps render a button that can close its own toast (Action)", async () => {
  const { manager, ui } = host();
  await render(ui);
  const onClick = vi.fn();
  const id = manager.add({
    title: "Event created",
    actionProps: {
      children: "Undo",
      onClick: () => {
        onClick();
        manager.close(id);
      },
    },
  });
  await waitForToast("Event created");
  const action = toastEl("Event created")!.querySelector(
    '[data-slot="toast-action"]',
  ) as HTMLElement;
  expect(action.textContent).toBe("Undo");
  await userEvent.click(action);
  expect(onClick).toHaveBeenCalledTimes(1);
  await expect.poll(() => toastEl("Event created")).toBeUndefined();
});

test("the close button is labelled and dismisses the toast (Action)", async () => {
  const { manager, ui } = host();
  await render(ui);
  manager.add({ title: "Event created" });
  await waitForToast("Event created");
  const close = toastEl("Event created")!.querySelector(
    '[data-slot="toast-close"]',
  ) as HTMLElement;
  expect(close.getAttribute("aria-label")).toBe("Close toast");
  await userEvent.click(close);
  await expect.poll(() => toastEl("Event created")).toBeUndefined();
});

// --- Promise ------------------------------------------------------------------------------------

test("toast.promise drives one toast from loading to success (Promise)", async () => {
  const { manager, ui } = host();
  await render(ui);
  let resolve!: (value: { name: string }) => void;
  const pending = new Promise<{ name: string }>((r) => {
    resolve = r;
  });
  manager.promise(pending, {
    loading: "Creating event…",
    success: (data) => `${data.name} created.`,
    error: "Could not create event.",
  });
  await waitForToast("Creating event…");
  expect(toastEl("Creating event…")!.getAttribute("data-type")).toBe("loading");
  // ONE toast, updated in place — not a second one beside it.
  expect(document.querySelectorAll('[data-slot="toast"]').length).toBe(1);
  resolve({ name: "Event" });
  await waitForToast("Event created.");
  expect(document.querySelectorAll('[data-slot="toast"]').length).toBe(1);
  expect(toastEl("Event created.")!.getAttribute("data-type")).toBe("success");
});

test("toast.promise moves the same toast to error on rejection (Promise)", async () => {
  const { manager, ui } = host();
  await render(ui);
  let reject!: (reason: unknown) => void;
  const pending = new Promise<{ name: string }>((_, r) => {
    reject = r;
  });
  manager
    .promise(pending, {
      loading: "Creating event…",
      success: "Event created.",
      error: "Could not create event.",
    })
    .catch(() => {});
  await waitForToast("Creating event…");
  reject(new Error("nope"));
  await waitForToast("Could not create event.");
  expect(document.querySelectorAll('[data-slot="toast"]').length).toBe(1);
  expect(toastEl("Could not create event.")!.getAttribute("data-type")).toBe(
    "error",
  );
});

test("toast.update rewrites a toast in place (Promise)", async () => {
  const { manager, ui } = host();
  await render(ui);
  const id = manager.add({ title: "Uploading…", type: "loading" });
  await waitForToast("Uploading…");
  manager.update(id, { title: "Uploaded", type: "success" });
  await waitForToast("Uploaded");
  expect(document.querySelectorAll('[data-slot="toast"]').length).toBe(1);
});

// --- Decision IDs from packages/ui/upstream/patches/toast.patch ---------------------------------

test("A11Y-3/A11Y-4: the viewport is a polite region BEFORE any toast exists", async () => {
  const { manager, ui } = host();
  await render(ui);
  // Nothing added yet: the region has to already be mounted, or the platform never observes it.
  const region = viewport();
  expect(region).not.toBeNull();
  expect(region!.getAttribute("role")).toBe("region");
  expect(region!.getAttribute("aria-live")).toBe("polite");
  expect(region!.getAttribute("aria-label")).toBe("Notifications");
  expect(document.querySelectorAll('[data-slot="toast"]').length).toBe(0);

  // And it is the ONLY live region this component ships — a second one would announce twice.
  manager.add({ title: "Event created" });
  await waitForToast("Event created");
  expect(document.querySelectorAll("[aria-live]").length).toBe(1);
  expect(viewport()).toBe(region);
});

test("A11Y-9: an aria-hidden toast leaves the tab order, and comes back with it", async () => {
  const { manager, ui } = host();
  await render(ui);
  // The engine shape this hunk is written against, pinned so the hunk fails as STALE the day Base
  // UI fixes it rather than lingering unnoticed. For a `priority: "high"` toast,
  // `@base-ui/react@1.8.0` announces a visually hidden `role="alert"` clone in the viewport and
  // marks the VISIBLE root `role="alertdialog" aria-hidden="true"` so the viewport's own polite
  // region does not announce it twice — while leaving `tabIndex={0}` on the root and its buttons.
  // Nothing tabbable may sit inside an `aria-hidden` subtree (axe: SERIOUS `aria-hidden-focus`), so
  // A11Y-9 makes `tabIndex` follow `aria-hidden` on the root and on the parts it owns.
  manager.add({
    title: "Could not create",
    type: "error",
    priority: "high",
    actionProps: { children: "Retry" },
  });
  await waitForToast("Could not create");
  const high = toastEl("Could not create")!;
  expect(high.getAttribute("aria-hidden")).toBe("true");
  expect(high.getAttribute("role")).toBe("alertdialog");
  expect(high.tabIndex).toBe(-1);
  for (const slot of ["toast-action", "toast-close"]) {
    const button = high.querySelector(`[data-slot="${slot}"]`) as HTMLElement;
    expect(button, `no [data-slot="${slot}"]`).not.toBeNull();
    expect(button.getAttribute("tabindex"), slot).toBe("-1");
  }

  // A low-priority toast takes the other path: never aria-hidden, so it is tabbable throughout.
  manager.add({ title: "Event created", actionProps: { children: "Undo" } });
  await waitForToast("Event created");
  const low = toastEl("Event created")!;
  expect(low.getAttribute("aria-hidden")).toBeNull();
  expect(low.tabIndex).toBe(0);
  for (const slot of ["toast-action", "toast-close"]) {
    const button = low.querySelector(`[data-slot="${slot}"]`) as HTMLElement;
    expect(button.getAttribute("tabindex"), slot).toBe("0");
  }

  // …and the high-priority toast comes BACK into the tab order the moment Base UI drops
  // `aria-hidden`, which it does as soon as the viewport takes focus (F6 is the engine's own
  // shortcut). The two attributes move together, which is the whole point of reading one off the
  // other rather than recomputing the condition.
  await userEvent.keyboard("{F6}");
  await vi.waitFor(() => {
    expect(toastEl("Could not create")!.getAttribute("aria-hidden")).toBeNull();
  });
  const focusedHigh = toastEl("Could not create")!;
  expect(focusedHigh.tabIndex).toBe(0);
  for (const slot of ["toast-action", "toast-close"]) {
    const button = focusedHigh.querySelector(
      `[data-slot="${slot}"]`,
    ) as HTMLElement;
    expect(button.getAttribute("tabindex"), slot).toBe("0");
  }
});

// --- OVL-15: position, anchored parts, custom body --------------------------------------------
//
// This lane runs WITHOUT compiled CSS — semantic utilities resolve to nothing here — so these
// assert the classes the variants emit. The computed halves are measured where real CSS exists:
// the `z-60` band in `test/stacking.browser.test.tsx`, the COL-23 inks in
// `test/contrast.browser.test.tsx`.

/** A bottom stack's edge: 16px, plus the room `JobPanel` publishes while it is on screen. */
const BOTTOM_EDGE =
  "bottom-[calc(var(--spacing)*4+max(var(--job-panel-inset,0px),var(--toaster-offset-bottom,0px))+var(--toast-clear,0px))]";

/** The six logical corners, with the growth sign and block edge each one must emit. */
const POSITIONS = [
  { position: "top-start", dir: "[--toast-dir:1]", edge: "top-4" },
  { position: "top-center", dir: "[--toast-dir:1]", edge: "top-4" },
  { position: "top-end", dir: "[--toast-dir:1]", edge: "top-4" },
  {
    position: "bottom-start",
    dir: "[--toast-dir:-1]",
    edge: BOTTOM_EDGE,
  },
  {
    position: "bottom-center",
    dir: "[--toast-dir:-1]",
    edge: BOTTOM_EDGE,
  },
  {
    position: "bottom-end",
    dir: "[--toast-dir:-1]",
    edge: BOTTOM_EDGE,
  },
] as const;

test.for(POSITIONS)(
  "OVL-15: position $position pins $edge and emits $dir",
  async ({ position, dir, edge }) => {
    const manager = createToastManager();
    await render(<Toaster toastManager={manager} position={position} />);
    manager.add({ title: "Event created" });
    await waitForToast("Event created");

    const classes = viewport()!.className;
    // The growth sign every vertical term in `toastVariants` is multiplied by.
    expect(classes).toContain(dir);
    expect(classes).toContain(edge);
    // OVL-15: one band above the single z-50 overlay band.
    expect(classes).toContain("z-60");
    // The position is published for a consumer styling the viewport from outside.
    expect(viewport()!.dataset.position).toBe(position);
  },
);

// --- COL-23: the first text line carries the default ink ---------------------------------------

// --- Accessibility ------------------------------------------------------------------------------

test("data.actions renders two actions after the text with the type icon kept; each closes once taken", async () => {
  const { manager, ui } = host();
  await render(ui);
  const view = vi.fn();
  const move = vi.fn();
  manager.add({
    type: "success",
    title: "Created in General",
    actionProps: { children: "Ignored" },
    data: {
      actions: [
        { label: "View", onClick: view },
        { label: "Move", onClick: move },
      ],
    },
  });
  await waitForToast("Created in General");
  const el = toastEl("Created in General")!;
  const buttons = Array.from(
    el.querySelectorAll<HTMLElement>('[data-slot="toast-action"]'),
  );
  expect(buttons.map((b) => b.textContent)).toEqual(["View", "Move"]);
  expect(el.querySelector('[data-slot="toast-icon"] svg')).not.toBeNull();
  await userEvent.click(buttons[1]!);
  expect(move).toHaveBeenCalledTimes(1);
  expect(view).not.toHaveBeenCalled();
  await expect.poll(() => toastEl("Created in General")).toBeUndefined();
});

// --- Lasting toasts (API-29) ---------------------------------------------------------------------

/** A toast that stays until it is answered, with Stop. */
const lasting = (title: string, onStop: () => void) => ({
  title,
  timeout: 0,
  data: { actions: [{ label: "Stop", onClick: onStop }] as const },
});

test("API-29: a lasting toast keeps its place and its action past the limit of three", async () => {
  const { manager, ui } = host();
  await render(ui);
  const onStop = vi.fn();
  manager.add(lasting("Filling 3 of 14", onStop));
  await waitForToast("Filling 3 of 14");
  manager.add(lasting("Importing 1 of 9", () => {}));
  // Many newer ones: those past the limit are hidden and must leave no gap above the work.
  for (let n = 1; n <= 14; n++)
    manager.add({ title: `Newer ${n}`, timeout: 60_000 });
  await waitForToast("Newer 14");
  // Four newer ones stand; the oldest ordinary one is past the limit, as before.
  await expect
    .poll(() => toastEl("Newer 2")!.hasAttribute("data-limited"))
    .toBe(true);
  // Both pieces of work stay in reach.
  expect(toastEl("Importing 1 of 9")!.hasAttribute("data-limited")).toBe(false);
  const work = toastEl("Filling 3 of 14")!;
  expect(work.hasAttribute("data-limited")).toBe(false);
  expect(work.closest("[inert]")).toBeNull();
  const stop = work.querySelector<HTMLElement>('[data-slot="toast-action"]')!;
  expect(stop.textContent).toBe("Stop");
  // Open the stack and press Stop where it is drawn: it must be on screen and on top.
  await userEvent.hover(toastEl("Newer 14")!);
  await expect.poll(() => work.hasAttribute("data-expanded")).toBe(true);
  await expect
    .poll(() => {
      const box = stop.getBoundingClientRect();
      const hit = document.elementFromPoint(
        box.left + box.width / 2,
        box.top + box.height / 2,
      );
      return (
        box.top >= 0 && box.bottom <= window.innerHeight && stop.contains(hit)
      );
    })
    .toBe(true);
  await userEvent.click(stop);
  expect(onStop).toHaveBeenCalledOnce();
});

test("API-29: an action that changes is a new button, and focus goes to it; one that stays keeps focus", async () => {
  const { manager, ui } = host();
  await render(ui);
  const id = manager.add(lasting("Filling 13 of 14", () => {}));
  await waitForToast("Filling 13 of 14");
  const stop = toastEl("Filling 13 of 14")!.querySelector<HTMLElement>(
    '[data-slot="toast-action"]',
  )!;
  stop.focus();
  manager.update(id, {
    type: "success",
    title: "14 rows filled",
    timeout: 0,
    data: { actions: [{ label: "Undo", onClick() {} }] },
  });
  await waitForToast("14 rows filled");
  const undo = toastEl("14 rows filled")!.querySelector<HTMLElement>(
    '[data-slot="toast-action"]',
  )!;
  // Never Stop's button with Undo's words: a press begun on Stop can't end on Undo.
  expect(undo).not.toBe(stop);
  expect(stop.isConnected).toBe(false);
  await expect.poll(() => document.activeElement).toBe(undo);
  // From one action to two and back, the action that stays keeps its button and focus.
  manager.update(id, {
    data: {
      actions: [
        { label: "Undo", onClick() {} },
        { label: "View", onClick() {} },
      ],
    },
  });
  await expect
    .poll(
      () =>
        toastEl("14 rows filled")!.querySelectorAll(
          '[data-slot="toast-action"]',
        ).length,
    )
    .toBe(2);
  expect(undo.isConnected).toBe(true);
  expect(document.activeElement).toBe(undo);
  manager.update(id, { data: { actions: [{ label: "Undo", onClick() {} }] } });
  await expect
    .poll(
      () =>
        toastEl("14 rows filled")!.querySelectorAll(
          '[data-slot="toast-action"]',
        ).length,
    )
    .toBe(1);
  expect(undo.isConnected).toBe(true);
  expect(document.activeElement).toBe(undo);
  // Its place may change too: second of two, then alone again.
  const count = () =>
    toastEl("14 rows filled")!.querySelectorAll('[data-slot="toast-action"]')
      .length;
  manager.update(id, {
    data: {
      actions: [
        { label: "View", onClick() {} },
        { label: "Undo", onClick() {} },
      ],
    },
  });
  await expect.poll(count).toBe(2);
  expect(undo.isConnected).toBe(true);
  expect(document.activeElement).toBe(undo);
  manager.update(id, { data: { actions: [{ label: "Undo", onClick() {} }] } });
  await expect.poll(count).toBe(1);
  expect(undo.isConnected).toBe(true);
  expect(document.activeElement).toBe(undo);
  // A long action goes under long text, and back, as the same focused button.
  const layout = () =>
    toastEl("14 rows filled")!
      .querySelector<HTMLElement>('[data-slot="toast-actions"]')!
      .getAttribute("data-layout");
  const report = { label: "Open import report", onClick() {} };
  manager.update(id, { data: { actions: [report] } });
  await expect.poll(count).toBe(1);
  const open = toastEl("14 rows filled")!.querySelector<HTMLElement>(
    '[data-slot="toast-action"]',
  )!;
  open.focus();
  expect(layout()).toBe("row");
  manager.update(id, {
    description:
      "Three dates don't fit the Due field. Correct them in the file, then import it again.",
    data: { actions: [report] },
  });
  await expect.poll(layout).toBe("below");
  expect(open.isConnected).toBe(true);
  expect(document.activeElement).toBe(open);
  manager.update(id, { description: undefined, data: { actions: [report] } });
  await expect.poll(layout).toBe("row");
  expect(open.isConnected).toBe(true);
  expect(document.activeElement).toBe(open);
});

test("API-29: a one-line toast behind a long one keeps its layout, collapsed and open", async () => {
  const { manager, ui } = host();
  await render(ui);
  manager.add({ type: "success", title: "Link copied", timeout: 0 });
  manager.add({
    type: "error",
    title: "Couldn't import “Fixture schedule, level 4”",
    description:
      "Three dates don't fit the Due field. Correct them in the file, then import it again.",
    timeout: 0,
  });
  await waitForToast("Fixture schedule");
  const short = toastEl("Link copied")!;
  const row = () =>
    short.querySelector<HTMLElement>('[data-slot="toast-content"]')!;
  // Where the icon and the close stand inside the short toast's own row.
  const places = () => {
    const top = row().getBoundingClientRect().top;
    return ["toast-icon", "toast-close"].map((slot) =>
      Math.round(
        short.querySelector(`[data-slot="${slot}"]`)!.getBoundingClientRect()
          .top - top,
      ),
    );
  };
  await expect
    .poll(() => toastEl("Fixture schedule")!.querySelector("[data-tall]"))
    .not.toBeNull();
  // Behind the long toast its box is stretched to that toast's height; its text is one line.
  expect(row().hasAttribute("data-tall")).toBe(false);
  const collapsed = places();
  await userEvent.hover(toastEl("Fixture schedule")!);
  await expect.poll(() => short.hasAttribute("data-expanded")).toBe(true);
  expect(row().hasAttribute("data-tall")).toBe(false);
  await expect.poll(places).toEqual(collapsed);
});

// --- Undo (OVL-28) ------------------------------------------------------------------------------

test("OVL-28: UndoToast lasts UNDO_MS and its Undo calls onUndo and closes it", async () => {
  const { manager, ui } = host();
  await render(ui);
  const onUndo = vi.fn();
  const options = UndoToast({ title: "Marked done", onUndo });
  expect(options.timeout).toBe(UNDO_MS);
  manager.add(options);
  await waitForToast("Marked done");
  const undo = toastEl("Marked done")!.querySelector<HTMLElement>(
    '[data-slot="toast-action"]',
  )!;
  expect(undo.textContent).toBe("Undo");
  expect(undo.hasAttribute("aria-keyshortcuts")).toBe(false);
  // A second press while the toast leaves undoes nothing more.
  undo.click();
  undo.click();
  expect(onUndo).toHaveBeenCalledOnce();
  await expect.poll(() => toastEl("Marked done")).toBeUndefined();
});

// --- Over a sheet (OVL-15) ------------------------------------------------------------------------

test.for([
  ["a short sheet", 80, false, true],
  ["a tall sheet", 700, false, true],
  ["the discard question", 80, true, true],
  // `base.css` under reduced motion: every property of every element moves, for an instant.
  ["the discard question under reduced motion", 80, true, false],
] as const)(
  "OVL-15: on a phone a toast never covers the buttons of %s",
  async ([, body, dirty, motion]) => {
    if (!motion) {
      const still = document.createElement("style");
      still.textContent = "* { transition-duration: 0.01ms !important }";
      document.head.append(still);
      onTestFinished(() => still.remove());
    }
    await page.viewport(390, 844);
    onTestFinished(() => page.viewport(414, 896));
    const { manager, ui } = host();
    const screen = await render(
      <>
        {ui}
        <Drawer dirty={dirty}>
          <DrawerTrigger>Open</DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>New task</DrawerTitle>
            </DrawerHeader>
            <DrawerBody>
              <input aria-label="Title" />
              <div style={{ height: body }} />
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose>Cancel</DrawerClose>
              <button type="button">Save</button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </>,
    );
    manager.add({ title: "Couldn't save the task.", timeout: 0 });
    await waitForToast("Couldn't save the task.");
    const toast = () => toastEl("Couldn't save the task.")!;
    const rest = () => Math.round(toast().getBoundingClientRect().bottom);
    await expect.poll(rest).toBe(844 - 16);

    await screen.getByRole("button", { name: "Open" }).click();
    const last = (selector: string) =>
      [...document.querySelectorAll<HTMLElement>(selector)].at(-1);
    if (dirty) {
      await expect.poll(() => last('[data-slot="drawer-close"]')).toBeTruthy();
      last('[data-slot="drawer-close"]')!.click();
      await expect
        .poll(() => last('[data-slot="confirm-dialog-footer"]'))
        .toBeTruthy();
    }
    const footer = () =>
      last(
        dirty
          ? '[data-slot="confirm-dialog-footer"]'
          : '[data-slot="drawer-footer"]',
      );
    // Once the sheet has come to rest: clear of its buttons, and on the screen, for good.
    const moving = () =>
      footer()?.closest('[role="dialog"],[role="alertdialog"]')?.getAnimations()
        .length;
    await expect.poll(moving).toBe(0);
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(moving()).toBe(0);
    const sheet = footer()!.closest('[role="dialog"],[role="alertdialog"]')!;
    const room = sheet.getBoundingClientRect().top - 16;
    const box = toast().getBoundingClientRect();
    const over = box.height <= room ? sheet : footer()!;
    expect(over.getBoundingClientRect().top - box.bottom).toBeCloseTo(8, 0);
    expect(box.top).toBeGreaterThanOrEqual(0);
    // And it stays: moving the stack never makes it measure itself again.
    const styles: string[] = [];
    const watch = new MutationObserver(() =>
      styles.push(viewport()!.style.cssText),
    );
    watch.observe(viewport()!, { attributeFilter: ["style"] });
    await new Promise((resolve) => setTimeout(resolve, 100));
    watch.disconnect();
    expect(styles).toEqual([]);
    if (dirty) return;
    // The phone's keyboard opens under the sheet, then closes: `VirtualKeyboardProvider` writes how
    // far to rise on the drawer's viewport, with no resize and no transition to hear.
    const drawer = last('[data-slot="drawer-viewport"]')!;
    const apart = () =>
      footer()!.getBoundingClientRect().top -
      toast().getBoundingClientRect().bottom;
    for (const inset of ["300px", "0px"]) {
      drawer.style.setProperty("--drawer-keyboard-inset", inset);
      await expect.poll(apart).toBeGreaterThanOrEqual(7);
      expect(toast().getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
    }
    last('[data-slot="drawer-close"]')!.click();
    await expect.poll(() => last('[data-slot="drawer-popup"]')).toBeUndefined();
    await expect.poll(rest).toBe(844 - 16);
  },
);

test("OVL-15: a bottom stack stands above the bar for selected rows, and comes down with it", async () => {
  await page.viewport(390, 844);
  onTestFinished(() => page.viewport(414, 896));
  const { manager, ui } = host();
  const bar = (open: boolean) => (
    <>
      {ui}
      {/* A list names its own bar (`SelectionActionBar`'s `slot`). */}
      <ActionBar
        data-slot="data-list-selection-bar"
        open={open}
        status="2 selected"
      >
        <button type="button">Move to Trash</button>
      </ActionBar>
    </>
  );
  const screen = await render(bar(true));
  manager.add({ title: "Saved", timeout: 0 });
  await waitForToast("Saved");
  const end = () =>
    Math.round(toastEl("Saved")!.getBoundingClientRect().bottom);
  const top = () =>
    document
      .querySelector<HTMLElement>('[data-slot="data-list-selection-bar"]')!
      .getBoundingClientRect().top;
  await expect.poll(() => Math.round(top() - end())).toBe(8);
  await screen.rerender(bar(false));
  await expect.poll(end).toBe(844 - 16);
});
