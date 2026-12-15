import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import {
  ShortcutKeys,
  ShortcutLayer,
  ShortcutProvider,
  shortcutTokens,
  useShortcut,
  useShortcutList,
} from "./shortcuts";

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

// Invariant: only the top layer fires; `global` bindings fire over it.
test("an active layer silences the page's bindings except global ones", async () => {
  const page = vi.fn();
  const sheet = vi.fn();
  const search = vi.fn();
  await render(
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
  await expectNoA11yViolations(document.body);
});
