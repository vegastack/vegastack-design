import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { AlertDialog, AlertDialogTrigger } from "./alert-dialog";
import { Button } from "./button";
import { SettingsRow } from "./settings-row";
import "../../test/geometry.css";

test("a row that is the host's own link keeps where it goes and what describes it", async () => {
  const screen = await render(
    <SettingsRow
      label="Devices"
      render={<a href="/settings/devices" aria-describedby="note" />}
    />,
  );
  const link = screen.getByRole("link", { name: "Devices" });
  await expect.element(link).toHaveAttribute("href", "/settings/devices");
  await expect.element(link).toHaveAttribute("aria-describedby", "note");
});

test("on a phone a lone button stays beside its label, and goes under it when both don't fit", async () => {
  const row = (control: React.ReactNode) => (
    <div style={{ width: 340 }}>
      <SettingsRow
        label="GitHub"
        description="Repositories, issues and pull requests"
      >
        {control}
      </SettingsRow>
    </div>
  );
  const screen = await render(row(<Button>Connect</Button>));
  const places = () => ({
    words: document
      .querySelector("[data-slot=settings-row-label]")!
      .getBoundingClientRect(),
    button: screen.getByRole("button").element().getBoundingClientRect(),
  });
  const beside = () => {
    const { words, button } = places();
    expect(button.left).toBeGreaterThanOrEqual(words.right);
    expect(button.top).toBeLessThan(words.bottom);
  };
  beside();
  // One that opens a dialog carries the dialog's name, not the button's.
  await screen.rerender(
    row(
      <AlertDialog>
        <AlertDialogTrigger render={<Button />}>Delete</AlertDialogTrigger>
      </AlertDialog>,
    ),
  );
  beside();
  await screen.rerender(row(<Button>Connect to the whole workspace</Button>));
  const under = places();
  expect(under.button.top).toBeGreaterThanOrEqual(under.words.bottom);
  expect(under.button.left).toBeCloseTo(under.words.left, 0);
});
