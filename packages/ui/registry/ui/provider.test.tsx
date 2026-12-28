import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import {
  VegaStackProvider,
  VegaStackToasts,
  VegaStackTooltips,
  useVegaStackTheme,
} from "./provider";
import * as React from "react";
import { Toaster, toast, useToastManager } from "./toast";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

/** Poll until a mounted toast carrying `text` is in the portal under <body>. */
async function waitForToast(text: string) {
  await expect
    .poll(() => {
      const t = document.querySelector('[data-slot="toast"]');
      return t?.textContent?.includes(text) ?? false;
    })
    .toBe(true);
}

/**
 * The toast manager is a MODULE SINGLETON, so a toast fired by one test outlives that test's React
 * tree for its full auto-dismiss timeout and keeps rendering — action and close button and all —
 * into whatever the next test mounts. Draining it explicitly is the only way a later test in this
 * file can assert on "the button it rendered" without racing that timer. (Carried over from the
 * sonner-era helper D1 added; the leak is the store's, not the renderer's, so it survived the
 * migration.)
 */
async function drainToasts() {
  toast.close();
  await expect
    .poll(() => document.querySelectorAll('[data-slot="toast"]').length)
    .toBe(0);
}

test("mounts exactly one toast viewport by default, and toast() reaches it", async () => {
  await render(
    <VegaStackProvider>
      <div>app</div>
    </VegaStackProvider>,
  );
  // The viewport mounts with the provider; fire a toast, then assert exactly ONE
  // viewport exists and the toast reached it.
  toast.add({ title: "Provider toast works" });
  await waitForToast("Provider toast works");
  expect(document.querySelectorAll('[data-slot="toast-viewport"]').length).toBe(
    1,
  );
  await drainToasts();
});

test("toaster={false} suppresses the bundled viewport (double-mount escape hatch)", async () => {
  await render(
    <VegaStackProvider toaster={false}>
      <div>app</div>
    </VegaStackProvider>,
  );
  expect(document.querySelectorAll('[data-slot="toast-viewport"]').length).toBe(
    0,
  );
});

test("useVegaStackTheme exposes resolvedTheme + setTheme below the provider", async () => {
  function ThemeProbe() {
    const { resolvedTheme, setTheme } = useVegaStackTheme();
    return (
      <button type="button" onClick={() => setTheme("light")}>
        theme:{resolvedTheme ?? "pending"}
      </button>
    );
  }
  const screen = await render(
    <VegaStackProvider defaultTheme="dark" enableSystem={false}>
      <ThemeProbe />
    </VegaStackProvider>,
  );
  // Name-scoped: an unqualified getByRole("button") is a strict-mode violation the moment any
  // other test in this file leaves a button behind in the page (see drainToasts above).
  const probe = screen.getByRole("button", { name: /^theme:/ });
  await expect.element(probe).toHaveTextContent("theme:dark");
  (probe.element() as HTMLButtonElement).click();
  await expect.element(probe).toHaveTextContent("theme:light");
  await expect
    .poll(() => document.documentElement.classList.contains("light"))
    .toBe(true);
});

test("toasts and tooltips placed per layout: the root leaves them out, a layout mounts them", async () => {
  const screen = await render(
    <VegaStackProvider toasts={false} tooltips={false}>
      <VegaStackTooltips>
        <VegaStackToasts>
          <Tooltip>
            <TooltipTrigger render={<button type="button">Save</button>} />
            <TooltipContent>Save the draft</TooltipContent>
          </Tooltip>
        </VegaStackToasts>
      </VegaStackTooltips>
    </VegaStackProvider>,
  );
  // One viewport, the layout's, and toast() reaches it.
  toast.add({ title: "Layout toast" });
  await waitForToast("Layout toast");
  expect(document.querySelectorAll('[data-slot="toast-viewport"]').length).toBe(
    1,
  );
  await drainToasts();
  await userEvent.hover(screen.getByRole("button", { name: "Save" }));
  await expect
    .poll(() =>
      document
        .querySelector('[data-slot="tooltip-content"]')
        ?.textContent?.includes("Save the draft"),
    )
    .toBe(true);
});

test("toasts={false} mounts no toast viewport at the root", async () => {
  await render(
    <VegaStackProvider toasts={false}>
      <div>app</div>
    </VegaStackProvider>,
  );
  expect(document.querySelectorAll('[data-slot="toast-viewport"]').length).toBe(
    0,
  );
});

/* DS-64 / OVL-17 — one toast store for toast() and useToastManager() */

test("OVL-17: useToastManager().add() under the provider renders in the Toaster", async () => {
  function Fire() {
    const manager = useToastManager();
    const fired = React.useRef(false);
    React.useEffect(() => {
      // Fire once: the hook's value changes with every toast it holds.
      if (fired.current) return;
      fired.current = true;
      manager.add({ title: "Saved from the hook" });
    }, [manager]);
    return null;
  }
  await render(
    <VegaStackProvider>
      <Fire />
    </VegaStackProvider>,
  );
  await waitForToast("Saved from the hook");
  expect(document.querySelectorAll('[data-slot="toast-viewport"]').length).toBe(
    1,
  );
  await drainToasts();
});

test("OVL-17: toast() and the hook share one queue under the provider", async () => {
  let hookManager: ReturnType<typeof useToastManager> | undefined;
  function Capture() {
    hookManager = useToastManager();
    return null;
  }
  await render(
    <VegaStackProvider>
      <Capture />
    </VegaStackProvider>,
  );
  toast.add({ title: "From toast()", timeout: 0 });
  await waitForToast("From toast()");
  // The hook sees the toast the module manager added — one store, not two.
  await expect
    .poll(() => hookManager?.toasts.some((t) => t.title === "From toast()"))
    .toBe(true);
  await drainToasts();
});

test("OVL-17: a host Toaster below the provider reuses it — still one viewport", async () => {
  await render(
    <VegaStackProvider toaster={false}>
      <Toaster position="top-center" />
    </VegaStackProvider>,
  );
  toast.add({ title: "Host toaster" });
  await waitForToast("Host toaster");
  expect(document.querySelectorAll('[data-slot="toast-viewport"]').length).toBe(
    1,
  );
  await drainToasts();
});

test("OVL-17: a custom toaster element's limit reaches the provider's queue", async () => {
  await render(
    <VegaStackProvider toaster={<Toaster limit={1} />}>
      {null}
    </VegaStackProvider>,
  );
  // Not `timeout: 0`: a toast that stays until it is closed is shown past the limit too.
  toast.add({ title: "First", timeout: 60_000 });
  toast.add({ title: "Second", timeout: 60_000 });
  await waitForToast("Second");
  // Base UI keeps the toasts over the limit mounted but marks them `data-limited`.
  await expect
    .poll(
      () =>
        document.querySelectorAll('[data-slot="toast"]:not([data-limited])')
          .length,
    )
    .toBe(1);
  await drainToasts();
});
