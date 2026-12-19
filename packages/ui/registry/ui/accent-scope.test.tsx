import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { renderToStaticMarkup } from "react-dom/server";
import { useState } from "react";
import type { AccentId } from "@vegastack/design-tokens/accents";
import "../../test/geometry.css";
import {
  AccentScope,
  restoreAccent,
  setAccent,
  useAccent,
} from "./accent-scope";
import { AccentPicker } from "./accent-picker";
import { AccentScript } from "./accent-script";

const root = document.documentElement;

beforeEach(() => setAccent(null));
afterEach(() => {
  setAccent(null);
  root.classList.remove("dark");
});

/** Runs the script's own source, as the browser would from the server's HTML. */
function runScript(skip?: string[]) {
  const html = renderToStaticMarkup(<AccentScript skip={skip} />);
  const source = new DOMParser().parseFromString(html, "text/html");
  new Function(source.querySelector("script")!.textContent!)();
}

test("setAccent marks the page and keeps the cookie; Black and unknown ids are no mark", () => {
  setAccent("violet");
  expect(root.dataset.accent).toBe("violet");
  expect(document.cookie).toContain("vs_accent=violet");
  setAccent("ultraviolet");
  expect(root.dataset.accent).toBeUndefined();
  expect(document.cookie).toContain("vs_accent=black");
  setAccent(null);
  expect(document.cookie).not.toContain("vs_accent");
});

test("useAccent follows the page, and restoreAccent re-reads the cookie", async () => {
  function Shown() {
    return <output>{useAccent()}</output>;
  }
  const screen = await render(<Shown />);
  await expect.element(screen.getByText("black")).toBeVisible();
  setAccent("pink");
  await expect.element(screen.getByText("pink")).toBeVisible();
  // Another tab moved the cookie while this page was in the back/forward cache.
  document.cookie = "vs_accent=green;path=/";
  restoreAccent();
  await expect.element(screen.getByText("green")).toBeVisible();
});

test("a scope covers the person's accent while mounted and gives it back", async () => {
  setAccent("violet");
  const screen = await render(<AccentScope accent="orange">page</AccentScope>);
  expect(root.dataset.accent).toBe("orange");
  setAccent("pink");
  expect(root.dataset.accent).toBe("orange");
  await screen.rerender(<AccentScope accent="black">page</AccentScope>);
  expect(root.dataset.accent).toBeUndefined();
  await screen.unmount();
  expect(root.dataset.accent).toBe("pink");
});

test("the scope's script is in the server's HTML and carries only a known id", () => {
  expect(
    renderToStaticMarkup(<AccentScope accent="teal">x</AccentScope>),
  ).toContain('setAttribute("data-accent","teal")');
  const hostile = renderToStaticMarkup(
    <AccentScope accent={'"</script><b>'}>x</AccentScope>,
  );
  expect(hostile).toContain("removeAttribute");
  expect(hostile).not.toContain("<b>");
});

test("the before-paint script takes a known id, and nothing else or on a skipped path", () => {
  document.cookie = "vs_accent=blue;path=/";
  runScript();
  expect(root.dataset.accent).toBe("blue");
  root.removeAttribute("data-accent");
  runScript([location.pathname]);
  expect(root.dataset.accent).toBeUndefined();
  document.cookie = 'vs_accent="><script>;path=/';
  runScript();
  expect(root.dataset.accent).toBeUndefined();
});

test("the picker is a radio group: named options, one check on its colour, arrow keys, the workspace's", async () => {
  const onValueChange = vi.fn();
  function Example() {
    const [value, setValue] = useState<AccentId | null>(null);
    return (
      <AccentPicker
        workspaceAccent="teal"
        value={value}
        onValueChange={(next) => {
          onValueChange(next);
          setValue(next);
        }}
      />
    );
  }
  const screen = await render(<Example />);
  await expect
    .element(screen.getByRole("radiogroup", { name: "Colour" }))
    .toBeVisible();
  const follow = screen.getByRole("radio", { name: "Workspace theme, Teal" });
  await expect.element(follow).toBeChecked();
  expect(screen.getByRole("radio").elements()).toHaveLength(8);
  await userEvent.click(
    screen.getByRole("radio", { name: "Violet", exact: true }),
  );
  expect(onValueChange).toHaveBeenLastCalledWith("violet");
  await userEvent.keyboard("{ArrowRight}");
  expect(onValueChange).toHaveBeenLastCalledWith("pink");
  const checks = [
    ...screen.container.querySelectorAll('[data-slot="accent-picker-check"]'),
  ].filter((check) => getComputedStyle(check).display !== "none");
  expect(checks).toHaveLength(1);
  expect(checks[0]!.closest("[data-accent]")).toHaveAttribute(
    "data-accent",
    "pink",
  );
  await userEvent.click(follow);
  expect(onValueChange).toHaveBeenLastCalledWith(null);
});

test("disabled options do not change the choice", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <AccentPicker disabled value="blue" onValueChange={onValueChange} />,
  );
  await userEvent.click(screen.getByRole("radio", { name: "Pink" }), {
    force: true,
  });
  expect(onValueChange).not.toHaveBeenCalled();
});
