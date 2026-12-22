import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { Field, FieldLabel } from "./field";
import { ThemePicker, type ThemeChoice } from "./theme-picker";

test("three named radios: none marked until the theme is known, then one, and the arrows choose", async () => {
  const onValueChange = vi.fn();
  function Example({ known }: { known: boolean }) {
    const [theme, setTheme] = React.useState<ThemeChoice>("system");
    return (
      <Field>
        <FieldLabel>Appearance</FieldLabel>
        <ThemePicker
          value={known ? theme : null}
          onValueChange={(next) => {
            onValueChange(next);
            setTheme(next);
          }}
        />
      </Field>
    );
  }
  const screen = await render(<Example known={false} />);
  const checked = () =>
    screen
      .getByRole("radio")
      .elements()
      .filter((radio) => radio.getAttribute("aria-checked") === "true")
      .map((radio) => radio.getAttribute("aria-label"));
  await expect
    .element(screen.getByRole("radiogroup", { name: "Appearance" }))
    .toBeVisible();
  expect(
    screen
      .getByRole("radio")
      .elements()
      .map((radio) => radio.getAttribute("aria-label")),
  ).toEqual(["System", "Light", "Dark"]);
  expect(checked()).toEqual([]);

  await screen.rerender(<Example known />);
  expect(checked()).toEqual(["System"]);
  await screen.getByRole("radio", { name: "Light", exact: true }).click();
  expect(onValueChange).toHaveBeenLastCalledWith("light");
  await userEvent.keyboard("{ArrowRight}");
  expect(onValueChange).toHaveBeenLastCalledWith("dark");
  expect(checked()).toEqual(["Dark"]);
});
