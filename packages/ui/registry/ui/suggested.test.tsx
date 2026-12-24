import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { SuggestedCard, SuggestedRail } from "./suggested";

function Lane({ onAdd = () => {} }: { onAdd?: () => void }) {
  const [open, setOpen] = React.useState(false);
  return (
    <SuggestedRail count={1} open={open} onOpenChange={setOpen}>
      <SuggestedCard
        by={{ name: "Meeting notes" }}
        title="Send Orchid the drawing comments"
        onAdd={onAdd}
        onDismiss={() => {}}
      />
    </SuggestedRail>
  );
}

test("keyboard focus follows the fold, both ways", async () => {
  await render(<Lane />);
  const rail = page.getByRole("button", { name: "Show 1 suggested" });
  expect(document.activeElement).toBe(document.body);
  (rail.element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");
  const fold = page.getByRole("button", { name: "Collapse Suggested" });
  await expect.element(fold).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect.element(rail).toHaveFocus();
});

test("a press in flight can't run twice, and a faded card takes no input", async () => {
  const add = vi.fn();
  const card = (props: { pending?: "add"; faded?: boolean }) => (
    <SuggestedCard
      by={{ name: "Meeting notes" }}
      title="Send Orchid the drawing comments"
      onAdd={add}
      onDismiss={() => {}}
      {...props}
    />
  );
  const view = await render(card({ pending: "add" }));
  const button = () =>
    view.container.querySelector<HTMLButtonElement>("button")!;
  button().click();
  expect(add).not.toHaveBeenCalled();
  await view.rerender(card({ faded: true }));
  button().focus();
  expect(document.activeElement).not.toBe(button());
});
