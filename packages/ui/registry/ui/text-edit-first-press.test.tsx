import { expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";

import { TextEdit } from "./text-edit";

// Its own file: the editor's module must not be loaded when these fields mount.
test("the first press keeps focus in each field, once another has loaded the editor", async () => {
  const screen = await render(
    <div>
      <TextEdit aria-label="First" format="markdown" />
      <TextEdit aria-label="Second" format="markdown" />
    </div>,
  );
  for (const name of ["First", "Second"]) {
    await userEvent.click(screen.getByRole("textbox", { name }));
    await vi.waitFor(() =>
      expect(screen.container.querySelector(".ProseMirror")).not.toBeNull(),
    );
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(document.activeElement?.getAttribute("aria-label")).toBe(name);
  }
});
