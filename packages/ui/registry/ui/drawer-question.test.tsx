import * as React from "react";
import { render } from "vitest-browser-react";
import { cdp, server, userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./drawer";

/*
 * The unsaved-changes question loads on demand: every page has a drawer in its frame, so it must
 * cost the first load nothing. The tests run in order in a page of their own: nothing here may import
 * `confirm-dialog`, and once it has loaded it stays loaded.
 */

const question = () => document.querySelector('[data-slot="confirm-dialog"]');
const popup = () => document.querySelector('[data-slot="drawer-popup"]');
const requested = () =>
  performance
    .getEntriesByType("resource")
    .filter((entry) => /\/confirm-dialog\.tsx/u.test(entry.name)).length;

function Form() {
  const [name, setName] = React.useState("");
  return (
    <Drawer dirty={name !== ""}>
      <DrawerTrigger>Open</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>New company</DrawerTitle>
        </DrawerHeader>
        <input
          aria-label="Name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </DrawerContent>
    </Drawer>
  );
}

test("a clean drawer opens and closes without loading the question", async () => {
  const screen = await render(<Form />);
  await screen.getByRole("button", { name: "Open" }).click();
  await expect.poll(popup).not.toBeNull();
  await userEvent.keyboard("{Escape}");
  await expect.poll(popup).toBeNull();
  expect(requested()).toBe(0);
});

// Only Chromium lets a test cut the network for one file.
test.skipIf(server.browser !== "chromium")(
  "a question that can't load is asked by the browser: No keeps the text, Yes closes",
  async () => {
    const session = cdp() as unknown as {
      send: (method: string, params?: object) => Promise<unknown>;
    };
    await session.send("Network.enable");
    await session.send("Network.setBlockedURLs", {
      urls: ["*confirm-dialog.tsx*"],
    });
    const asked = vi.spyOn(window, "confirm").mockReturnValue(false);
    const screen = await render(<Form />);
    await screen.getByRole("button", { name: "Open" }).click();
    const name = screen.getByRole("textbox", { name: "Name" });
    try {
      await name.fill("Acme");
      await userEvent.keyboard("{Escape}");
      await vi.waitFor(() =>
        expect(asked.mock.calls).toEqual([["Discard changes?"]]),
      );
      expect(question()).toBeNull();
      await expect.element(name).toHaveValue("Acme");
      expect(popup()!.hasAttribute("data-ending-style")).toBe(false);
      asked.mockReturnValue(true);
      await userEvent.keyboard("{Escape}");
      await expect.poll(popup).toBeNull();
    } finally {
      asked.mockRestore();
      await session.send("Network.setBlockedURLs", { urls: [] });
    }
  },
);
