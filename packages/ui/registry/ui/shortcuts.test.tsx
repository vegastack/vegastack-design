import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import * as React from "react";
import { expect, test, vi } from "vitest";
import { ConfirmDialog } from "./confirm-dialog";
import { Dialog, DialogContent, DialogTitle } from "./dialog";
import { Drawer, DrawerContent, DrawerTitle } from "./drawer";
import { ShortcutKeys, shortcutTokens, useShortcutList } from "./shortcut-keys";
import { ShortcutLayer, ShortcutProvider, useShortcut } from "./shortcuts";

function Binding(props: Parameters<typeof useShortcut>[0]) {
  useShortcut(props);
  return null;
}

function Listed() {
  const list = useShortcutList();
  return <output>{list.map((s) => s.label).join(",")}</output>;
}

// Invariant: typing is never a shortcut — a plain key in a field types; a ⌘/Ctrl chord fires.
test("plain keys never fire while typing; chords do", async () => {
  const next = vi.fn();
  const send = vi.fn();
  const screen = await render(
    <ShortcutProvider>
      <Binding keys="j" label="Next" handler={next} />
      <Binding
        keys={["meta+enter", "ctrl+enter"]}
        label="Send"
        handler={send}
      />
      <input aria-label="Message" />
    </ShortcutProvider>,
  );
  await userEvent.click(screen.getByRole("textbox"));
  await userEvent.keyboard("j");
  expect(next).not.toHaveBeenCalled();
  expect(
    (screen.getByRole("textbox").element() as HTMLInputElement).value,
  ).toBe("j");
  await userEvent.keyboard("{Control>}{Enter}{/Control}");
  await userEvent.keyboard("{Meta>}{Enter}{/Meta}");
  expect(send).toHaveBeenCalled();
  (document.activeElement as HTMLElement).blur();
  await userEvent.keyboard("j");
  expect(next).toHaveBeenCalledTimes(1);
});

// Invariant: only the top layer fires — the most recently opened, a child above the parent it
// mounts with, and a later unrelated layer above both; `global` bindings fire over it.
test("an active layer silences the page's bindings except global ones", async () => {
  const page = vi.fn();
  const sheet = vi.fn();
  const search = vi.fn();
  const screen = await render(
    <ShortcutProvider>
      <Binding keys="e" label="Edit" handler={page} />
      <Binding keys="/" label="Search" handler={search} global />
      <ShortcutLayer>
        <Binding keys="e" label="Edit in sheet" handler={sheet} />
      </ShortcutLayer>
      <Listed />
    </ShortcutProvider>,
  );
  await userEvent.keyboard("e/");
  expect(sheet).toHaveBeenCalledTimes(1);
  expect(page).not.toHaveBeenCalled();
  expect(search).toHaveBeenCalledTimes(1);
  expect(document.querySelector("output")?.textContent).toBe(
    "Edit,Search,Edit in sheet",
  );
  await screen.unmount();
  const inner = vi.fn();
  sheet.mockClear();
  const nested = await render(
    <ShortcutProvider>
      <ShortcutLayer>
        <Binding keys="e" label="Edit in sheet" handler={sheet} />
        <ShortcutLayer>
          <Binding keys="e" label="Edit in dialog" handler={inner} />
        </ShortcutLayer>
      </ShortcutLayer>
    </ShortcutProvider>,
  );
  await userEvent.keyboard("e");
  expect(inner).toHaveBeenCalledTimes(1);
  expect(sheet).not.toHaveBeenCalled();
  // …and an unrelated, shallower layer opened LATER takes the keyboard from that nested one.
  await nested.unmount();
  const confirm = vi.fn();
  const tree = (open: boolean) => (
    <ShortcutProvider>
      <ShortcutLayer>
        <ShortcutLayer>
          <Binding keys="x" label="Inner" handler={inner} />
        </ShortcutLayer>
      </ShortcutLayer>
      <ShortcutLayer active={open}>
        <Binding keys="x" label="Confirm" handler={confirm} />
      </ShortcutLayer>
    </ShortcutProvider>
  );
  inner.mockClear();
  const later = await render(tree(false));
  await userEvent.keyboard("x");
  expect(inner).toHaveBeenCalledTimes(1);
  await later.rerender(tree(true));
  await userEvent.keyboard("x");
  expect(confirm).toHaveBeenCalledTimes(1);
  expect(inner).toHaveBeenCalledTimes(1);
});

test("sequences and display tokens", async () => {
  const go = vi.fn();
  await render(
    <ShortcutProvider>
      <Binding keys="g d" label="Go to deals" handler={go} />
      <ShortcutKeys keys="mod+shift+k" />
    </ShortcutProvider>,
  );
  await userEvent.keyboard("gd");
  expect(go).toHaveBeenCalledTimes(1);
  expect(shortcutTokens("mod+enter", "mac")).toEqual(["⌘", "↵"]);
  expect(shortcutTokens("g d", "other")).toEqual(["G", "D"]);
});

// Invariant: a page's bindings stand down behind any open modal, with no ShortcutLayer — Dialog,
// Drawer and a ConfirmDialog nested over them.
test("root bindings stand down behind an open Dialog, Drawer or nested ConfirmDialog", async () => {
  const page = vi.fn();
  function Page({ modal }: { modal: "none" | "dialog" | "drawer" | "nested" }) {
    return (
      <ShortcutProvider>
        <Binding keys="e" label="Edit" handler={page} />
        <Dialog open={modal === "dialog" || modal === "nested"}>
          <DialogContent>
            <DialogTitle>Details</DialogTitle>
          </DialogContent>
        </Dialog>
        <Drawer open={modal === "drawer"} swipeDirection="right">
          <DrawerContent>
            <DrawerTitle>Panel</DrawerTitle>
          </DrawerContent>
        </Drawer>
        <ConfirmDialog open={modal === "nested"} verb="Delete" name="Plan" />
      </ShortcutProvider>
    );
  }
  const screen = await render(<Page modal="none" />);
  await userEvent.keyboard("e");
  expect(page).toHaveBeenCalledTimes(1);
  for (const modal of ["dialog", "drawer", "nested"] as const) {
    await screen.rerender(<Page modal={modal} />);
    await expect
      .poll(() => document.querySelector('[aria-modal="true"]'))
      .not.toBeNull();
    await userEvent.keyboard("e");
    expect(page).toHaveBeenCalledTimes(1);
  }
  await screen.rerender(<Page modal="none" />);
  await expect
    .poll(() => document.querySelector('[aria-modal="true"]'))
    .toBeNull();
  (document.activeElement as HTMLElement | null)?.blur();
  await userEvent.keyboard("e");
  expect(page).toHaveBeenCalledTimes(2);
});

// Invariant: a binding that changes mid-sequence never advances (or crashes) on the old one.
test("a sequence begun under old keys is dropped when the binding changes", async () => {
  const handler = vi.fn();
  function Changing({ keys }: { keys: string }) {
    useShortcut({ keys, label: "Go", handler });
    return null;
  }
  const screen = await render(
    <ShortcutProvider>
      <Changing keys="g d" />
    </ShortcutProvider>,
  );
  await userEvent.keyboard("g");
  await screen.rerender(
    <ShortcutProvider>
      <Changing keys="j" />
    </ShortcutProvider>,
  );
  await userEvent.keyboard("d");
  expect(handler).not.toHaveBeenCalled();
  await userEvent.keyboard("j");
  expect(handler).toHaveBeenCalledTimes(1);
});
