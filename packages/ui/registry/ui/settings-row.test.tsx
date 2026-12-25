import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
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
  const row = (label: string) => (
    <div style={{ width: 340 }}>
      <SettingsRow
        label="GitHub"
        description="Repositories, issues and pull requests"
      >
        <Button>{label}</Button>
      </SettingsRow>
    </div>
  );
  const screen = await render(row("Connect"));
  const places = () => ({
    words: document
      .querySelector("[data-slot=settings-row-label]")!
      .getBoundingClientRect(),
    button: screen.getByRole("button").element().getBoundingClientRect(),
  });
  const beside = places();
  expect(beside.button.left).toBeGreaterThanOrEqual(beside.words.right);
  expect(beside.button.top).toBeLessThan(beside.words.bottom);
  await screen.rerender(row("Connect to the whole workspace"));
  const under = places();
  expect(under.button.top).toBeGreaterThanOrEqual(under.words.bottom);
  expect(under.button.left).toBeCloseTo(under.words.left, 0);
});
