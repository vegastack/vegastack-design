import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { SettingsRow } from "./settings-row";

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

test("on a phone a row's button goes under its words and its switch stays beside its name", async () => {
  const row = (width: number) => (
    <div style={{ width }}>
      <SettingsRow
        lead={<span className="size-8" />}
        label="Microsoft 365"
        description="Needs setup · Outlook, Calendar, OneDrive and Contacts"
        action={<button type="button">Set up</button>}
      >
        <button type="button" role="switch" aria-checked="true">
          On
        </button>
      </SettingsRow>
    </div>
  );
  const screen = await render(row(340));
  const box = (el: { element(): Element }) =>
    el.element().getBoundingClientRect();
  const words = screen.getByText("Needs setup", { exact: false });
  const action = screen.getByRole("button", { name: "Set up" });
  const control = screen.getByRole("switch");
  expect(box(action).top).toBeGreaterThan(box(words).bottom);
  expect(box(action).left).toBe(box(words).left);
  expect(box(control).top).toBeLessThan(box(words).bottom);

  await screen.rerender(row(700));
  expect(box(action).right).toBeLessThan(box(control).left);
  expect(box(action).top).toBeLessThan(box(words).bottom);
});
