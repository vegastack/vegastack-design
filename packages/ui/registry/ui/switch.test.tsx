import "../../test/geometry.css";
import { userEvent } from "vitest/browser";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { Switch } from "./switch";

test("disabled blocks activation (Disabled)", async () => {
  let changes = 0;
  const screen = await render(
    <Switch
      aria-label="Airplane mode"
      disabled
      onCheckedChange={() => (changes += 1)}
    />,
  );
  const control = screen.getByRole("switch", { name: "Airplane mode" });
  await expect.element(control).toHaveAttribute("data-disabled", "");
  (control.element() as HTMLElement).click();
  expect(changes).toBe(0);
});

for (const theme of ["light", "dark"])
  test(`an off switch with the keyboard's focus never has a fill, as only on has one (${theme})`, async () => {
    const screen = await render(
      <div className={`${theme} bg-background`}>
        <Switch aria-label="Off" />
        <Switch aria-label="On" defaultChecked />
      </div>,
    );
    const look = (name: string) => {
      const control = screen.getByRole("switch", { name }).element();
      return { control, style: getComputedStyle(control) };
    };
    const [off, on] = [look("Off"), look("On")];
    await userEvent.tab();
    await expect.poll(() => off.control.matches(":focus-visible")).toBe(true);
    await expect.poll(() => off.style.backgroundColor).toBe("rgba(0, 0, 0, 0)");
    // The wash every control shows, on its resting edge.
    expect(off.style.backgroundImage).not.toBe("none");
    await userEvent.tab();
    await expect.poll(() => on.control.matches(":focus-visible")).toBe(true);
    expect(on.style.backgroundImage).toBe("none");
    expect(on.style.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  });
