import "../../test/geometry.css";
import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { HeroBand, HeroBandInput, HeroBandSkeleton } from "./hero-band";

function Band({ onSubmit }: { onSubmit: () => void }) {
  const [query, setQuery] = React.useState("");
  return (
    <HeroBand
      title="What are you working on?"
      searching={query !== ""}
      input={
        <HeroBandInput
          aria-label="Find or make"
          value={query}
          onValueChange={setQuery}
          kinds={[{ value: "page", label: "Page" }]}
          kind="page"
          onSubmit={onSubmit}
        />
      }
    />
  );
}

test("searching never changes the band's height, and Enter reports the text and its kind", async () => {
  const onSubmit = vi.fn();
  const screen = await render(<Band onSubmit={onSubmit} />);
  const band = screen.container.querySelector<HTMLElement>(
    "[data-slot=hero-band]",
  )!;
  const before = band.getBoundingClientRect().height;
  await screen.getByRole("textbox", { name: "Find or make" }).fill("price");
  expect(band.hasAttribute("data-searching")).toBe(true);
  expect(band.getBoundingClientRect().height).toBe(before);
  await userEvent.keyboard("{Enter}");
  expect(onSubmit).toHaveBeenLastCalledWith({
    value: "price",
    kind: "page",
    create: false,
  });
});

test("Clear empties the field and returns the caret to it", async () => {
  const screen = await render(<Band onSubmit={() => {}} />);
  const field = screen.getByRole("textbox", { name: "Find or make" });
  await field.fill("lux");
  await screen.getByRole("button", { name: "Clear" }).click();
  await expect.element(field).toHaveValue("");
  await expect.element(field).toHaveFocus();
});

test("the skeleton is the band's own height, on a phone where the line wraps too", async () => {
  const screen = await render(
    <>
      <Band onSubmit={() => {}} />
      <HeroBandSkeleton />
    </>,
  );
  // An inline box has no height of its own, so the band would jump when the words arrive.
  for (const bone of screen.container.querySelectorAll(".skeleton-breathe"))
    expect(getComputedStyle(bone).display).not.toBe("inline");
  const height = (slot: string) =>
    screen.container
      .querySelector(`[data-slot=${slot}]`)!
      .getBoundingClientRect().height;
  for (const width of [1280, 390, 320]) {
    await page.viewport(width, 800);
    await vi.waitFor(() =>
      expect(height("hero-band-skeleton")).toBeCloseTo(height("hero-band"), 0),
    );
  }
});
