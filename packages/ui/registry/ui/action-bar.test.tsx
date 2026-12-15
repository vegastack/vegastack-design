import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import { ActionBar, ActionBarButton, ActionBarSeparator } from "./action-bar";

function bar(): HTMLElement {
  return document.querySelector('[data-slot="action-bar"]') as HTMLElement;
}

test("toolbar keyboard: one tab stop in, arrows move between actions, Shift+Tab leaves", async () => {
  const screen = await render(
    <div>
      <button type="button">before</button>
      <ActionBar status="3 selected" aria-label="Bulk actions">
        <ActionBarButton>Tag</ActionBarButton>
        <ActionBarSeparator />
        <ActionBarButton>Archive</ActionBarButton>
      </ActionBar>
      <button type="button">after</button>
    </div>,
  );
  const before = screen.getByRole("button", { name: "before" }).element();
  const tag = screen.getByRole("button", { name: "Tag" }).element();
  const archive = screen.getByRole("button", { name: "Archive" }).element();

  // ONE tab stop: exactly one action is tabbable, the rest are roving.
  expect(tag.getAttribute("tabindex")).toBe("0");
  expect(archive.getAttribute("tabindex")).toBe("-1");

  (before as HTMLElement).focus();
  await userEvent.tab();
  expect(document.activeElement).toBe(tag);

  await userEvent.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(archive);
  await userEvent.keyboard("{ArrowLeft}");
  expect(document.activeElement).toBe(tag);

  // Shift+Tab leaves the whole bar rather than stepping back through its actions.
  await userEvent.tab({ shift: true });
  expect(document.activeElement).toBe(before);
});

test("announcement overrides composite status for the live region", async () => {
  await render(
    <ActionBar
      status={<strong>340 / 1,000</strong>}
      announcement="Importing 340 of 1,000…"
    >
      <ActionBarButton>Cancel</ActionBarButton>
    </ActionBar>,
  );
  const region = bar().querySelector('[role="status"]') as HTMLElement;
  expect(region.textContent).toBe("Importing 340 of 1,000…");
});

test("pending inerts the actions but keeps the status readable", async () => {
  await render(
    <ActionBar status="Importing…" pending>
      <ActionBarButton>Cancel</ActionBarButton>
    </ActionBar>,
  );
  const actions = bar().querySelector(
    '[data-slot="action-bar-actions"]',
  ) as HTMLElement;
  expect(actions.getAttribute("aria-busy")).toBe("true");
  // Truly inert — a bulk operation in flight is not keyboard-retriggerable.
  expect(actions.hasAttribute("inert")).toBe(true);
  expect(bar().hasAttribute("data-pending")).toBe(true);
});
