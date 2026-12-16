import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { InlineChip, InlineChipProvider } from "./inline-chip";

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

test("a restricted or deleted chip never links or names its target, by prop or by the provider's state", async () => {
  const screen = await render(
    <InlineChipProvider
      value={{
        href: (kind, id) => `/${kind}s/${id}`,
        onOpen: () => undefined,
        state: (_kind, id) =>
          id === "p2" || id === "p5"
            ? { restricted: true, label: "Board plan" }
            : id === "p3"
              ? { deleted: true }
              : null,
      }}
    >
      <InlineChip
        kind="page"
        targetId="restricted:p9"
        label="Private"
        href="#p9"
      />
      <InlineChip kind="page" targetId="p2" label="Board plan" />
      <InlineChip kind="page" targetId="p3" label="Old plan" href="#p3" />
      <InlineChip kind="page" targetId="p4" label="Q3" deleted href="#p4" />
      {/* An explicit `restricted={false}` lifts neither the id's prefix nor the provider's answer,
          and a blocked chip drops every attribute the caller put on it that could name it. */}
      <InlineChip
        kind="page"
        targetId="restricted:p7"
        label="Private"
        restricted={false}
        href="#p7"
        title="Private"
        aria-label="Private"
        data-anchor-text="@Private"
      />
      <InlineChip
        kind="page"
        targetId="p5"
        label="Board plan"
        restricted={false}
        href="#p5"
        id="board-plan-chip"
        title="Board plan"
        data-anchor-text="@Board plan"
      />
    </InlineChipProvider>,
  );
  const chips = screen.container.querySelectorAll("[data-slot=inline-chip]");
  expect(chips).toHaveLength(6);
  expect(screen.container.querySelector("a, [role=button]")).toBeNull();
  // Not in the text, and not in any attribute, tooltip or accessible name either.
  expect(screen.container.innerHTML).not.toMatch(/Private|Board|board|Old|Q3/);
  expect(chips[1]).toHaveAttribute("data-restricted", "");
  expect(chips[2]).toHaveAttribute("data-deleted", "");
  expect(chips[4]).toHaveAttribute("data-restricted", "");
  expect(chips[5]).toHaveAttribute("data-restricted", "");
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
