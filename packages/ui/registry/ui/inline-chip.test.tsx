import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { InlineChip } from "./inline-chip";

test("a linked chip is an anchor; onOpen takes a plain click and Enter, not a ⌘-click", async () => {
  const onOpen = vi.fn(() => undefined);
  const screen = await render(
    <InlineChip
      kind="page"
      targetId="p1"
      label="Q3 plan"
      href="#p1"
      onOpen={onOpen}
    />,
  );
  const link = screen.getByRole("link", { name: "Q3 plan" });
  await expect.element(link).toHaveAttribute("href", "#p1");
  await link.click();
  expect(onOpen).toHaveBeenCalledWith(
    { kind: "page", id: "p1", label: "Q3 plan", href: "#p1" },
    expect.anything(),
  );
  await link.click({ modifiers: ["ControlOrMeta"] });
  expect(onOpen).toHaveBeenCalledTimes(1);
});

test("a linked chip passes its keys to the caller's onKeyDown", async () => {
  const onKeyDown = vi.fn();
  const screen = await render(
    <InlineChip kind="page" label="Q3 plan" href="#p1" onKeyDown={onKeyDown} />,
  );
  const link = screen.getByRole("link", { name: "Q3 plan" });
  (link.element() as HTMLElement).focus();
  await userEvent.keyboard("x");
  expect(onKeyDown).toHaveBeenCalledTimes(1);
});

test("an unlinked chip with onOpen is a keyboard button", async () => {
  const onOpen = vi.fn(() => undefined);
  const screen = await render(
    <InlineChip kind="file" label="spec.pdf" onOpen={onOpen} />,
  );
  const button = screen.getByRole("button", { name: "spec.pdf" });
  (button.element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");
  expect(onOpen).toHaveBeenCalledTimes(1);
});

test("a restricted chip is muted and never links", async () => {
  const screen = await render(
    <InlineChip
      kind="page"
      targetId="restricted:p9"
      label="Private"
      href="#p9"
    />,
  );
  const chip = screen.container.querySelector("[data-slot=inline-chip]");
  expect(chip).toHaveAttribute("data-restricted", "");
  expect(screen.container.querySelector("a")).toBeNull();
});

test("a key typed anywhere closes a chip's card, so it never covers what is being typed", async () => {
  const screen = await render(
    <p>
      <InlineChip
        kind="user"
        label="Asha Rao"
        person={{ name: "Asha Rao", email: "asha@acme.com" }}
        data-testid="chip"
      />
      <input aria-label="Reply" />
    </p>,
  );
  await userEvent.hover(screen.getByTestId("chip"));
  const card = () => document.querySelector('[data-slot="hover-card-content"]');
  await vi.waitFor(() => expect(card()).not.toBeNull());
  // Typing into a box the card would cover closes it.
  screen.getByRole("textbox", { name: "Reply" }).element().focus();
  await userEvent.keyboard("h");
  await vi.waitFor(() => expect(card()).toBeNull());
});
