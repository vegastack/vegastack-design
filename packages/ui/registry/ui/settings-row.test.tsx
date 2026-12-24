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
