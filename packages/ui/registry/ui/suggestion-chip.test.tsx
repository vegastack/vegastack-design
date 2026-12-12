import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import "../../test/geometry.css";
import { SuggestionChip } from "./suggestion-chip";

test("reads Suggested: {label}; a click accepts and × dismisses", async () => {
  const onClick = vi.fn();
  const onDismiss = vi.fn();
  const screen = await render(
    <SuggestionChip
      label="Retrofit"
      reason="From the title"
      onClick={onClick}
      onDismiss={onDismiss}
    />,
  );
  const accept = screen.getByRole("button", { name: "Suggested: Retrofit" });
  await expect.element(accept).toHaveAttribute("title", "From the title");
  expect(
    screen.container.querySelector("[data-slot=suggestion-chip-reason]")!
      .textContent,
  ).toBe("From the title");
  await accept.click();
  expect(onClick).toHaveBeenCalledOnce();
  await screen.getByRole("button", { name: "Dismiss suggestion" }).click();
  expect(onDismiss).toHaveBeenCalledOnce();
  await expectNoA11yViolations(screen.container);
});

test("with focus, Enter accepts and Backspace dismisses", async () => {
  const onClick = vi.fn();
  const onDismiss = vi.fn();
  const screen = await render(
    <SuggestionChip label="Retrofit" onClick={onClick} onDismiss={onDismiss} />,
  );
  (
    screen
      .getByRole("button", { name: "Suggested: Retrofit" })
      .element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{Enter}");
  expect(onClick).toHaveBeenCalledOnce();
  await userEvent.keyboard("{Backspace}");
  expect(onDismiss).toHaveBeenCalledOnce();
});

test("pending is busy and takes no second accept; disabled takes no action", async () => {
  const onClick = vi.fn();
  const pending = await render(
    <SuggestionChip label="A" pending onClick={onClick} />,
  );
  expect(
    pending.container
      .querySelector('[data-slot="suggestion-chip"]')!
      .getAttribute("aria-busy"),
  ).toBe("true");
  await pending.getByRole("button", { name: "Suggested: A" }).click();
  expect(onClick).not.toHaveBeenCalled();
  const disabled = await render(
    <SuggestionChip label="B" disabled onClick={onClick} onDismiss={onClick} />,
  );
  await expect
    .element(disabled.getByRole("button", { name: "Suggested: B" }))
    .toBeDisabled();
  await expect
    .element(disabled.getByRole("button", { name: "Dismiss suggestion" }))
    .toBeDisabled();
});
