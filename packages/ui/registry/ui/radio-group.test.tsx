import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { RadioGroup, RadioGroupItem } from "./radio-group";
import { Label } from "./label";

function Basic({ defaultValue = "one" }: { defaultValue?: string }) {
  return (
    <RadioGroup defaultValue={defaultValue} aria-label="Options">
      <div className="flex items-center gap-3">
        <RadioGroupItem value="one" id="one" />
        <Label htmlFor="one">Option One</Label>
      </div>
      <div className="flex items-center gap-3">
        <RadioGroupItem value="two" id="two" />
        <Label htmlFor="two">Option Two</Label>
      </div>
    </RadioGroup>
  );
}

/*
 * Base UI renders this control as a `<span role="…">`, and this lane compiles no Tailwind, so the
 * element has a zero-size box and Playwright refuses to click it ("element is not visible"). A
 * NATIVE `.click()` exercises the same handler without a hit test — the convention this repository
 * has used for every span-rendered control since the Base UI migration. The RENDERED pointer target
 * is proven separately, on compiled CSS, by `test/geometry.browser.test.tsx`.
 */
test("clicking moves the selection (Usage)", async () => {
  const screen = await render(<Basic />);
  (
    screen.getByRole("radio", { name: "Option Two" }).element() as HTMLElement
  ).click();
  await expect
    .element(screen.getByRole("radio", { name: "Option Two" }))
    .toHaveAttribute("aria-checked", "true");
  await expect
    .element(screen.getByRole("radio", { name: "Option One" }))
    .toHaveAttribute("aria-checked", "false");
});

test("a disabled item blocks activation (Disabled)", async () => {
  const screen = await render(
    <RadioGroup defaultValue="two" aria-label="Options">
      <RadioGroupItem value="one" id="d1" disabled aria-label="One" />
      <RadioGroupItem value="two" id="d2" aria-label="Two" />
    </RadioGroup>,
  );
  const disabled = screen.getByRole("radio", { name: "One" });
  await expect.element(disabled).toBeDisabled();
  (disabled.element() as HTMLElement).click();
  await expect
    .element(screen.getByRole("radio", { name: "Two" }))
    .toHaveAttribute("aria-checked", "true");
});
