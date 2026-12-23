import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { ChoiceChip, ChoiceChipGroup } from "./choice-chip";
import { Field, FieldLabel } from "./field";

test("chips are radios in one tab stop: named by their own words inside a Field, arrows choose, disabled is skipped", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <>
      <button type="button">Before</button>
      <Field>
        <FieldLabel>Category</FieldLabel>
        <ChoiceChipGroup defaultValue="slow" onValueChange={onValueChange}>
          <ChoiceChip value="broken">Something&apos;s broken</ChoiceChip>
          <ChoiceChip value="slow">Slow</ChoiceChip>
          <ChoiceChip value="data" disabled>
            Wrong data
          </ChoiceChip>
          <ChoiceChip value="idea">Idea</ChoiceChip>
        </ChoiceChipGroup>
      </Field>
      <button type="button">After</button>
    </>,
  );
  await expect
    .element(screen.getByRole("radiogroup", { name: "Category" }))
    .toBeVisible();
  const slow = screen.getByRole("radio", { name: "Slow", exact: true });
  await expect.element(slow).toBeChecked();

  (screen.getByText("Before").element() as HTMLElement).focus();
  await userEvent.keyboard("{Tab}");
  expect(document.activeElement).toBe(slow.element());
  await userEvent.keyboard("{ArrowRight}");
  expect(onValueChange).toHaveBeenLastCalledWith("idea", expect.anything());
  await expect
    .element(screen.getByRole("radio", { name: "Idea", exact: true }))
    .toBeChecked();
  await userEvent.keyboard("{Tab}");
  expect(document.activeElement).toBe(screen.getByText("After").element());

  await screen.getByText("Something's broken").click();
  expect(onValueChange).toHaveBeenLastCalledWith("broken", expect.anything());
  await screen.getByText("Wrong data").click({ force: true });
  expect(onValueChange).toHaveBeenCalledTimes(2);
});
