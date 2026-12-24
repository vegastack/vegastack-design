import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { beforeEach, expect, test, vi } from "vitest";
import { SetupCard, SetupCardText, type SetupCardProps } from "./setup-card";

beforeEach(async () => {
  await page.viewport(1280, 800);
});

const card = (props: Partial<SetupCardProps> = {}) => (
  <SetupCard
    agent={{ name: "Quote chaser" }}
    lines={[
      { label: "Automation", value: "Every Monday" },
      {
        label: "Instructions",
        value: <SetupCardText lines={["Line one.", "Line two."]} />,
        rest: true,
      },
    ]}
    onConfirm={() => {}}
    {...props}
  />
);

test("one press creates once and holds; a refused one frees the button and says so", async () => {
  let refuse = (_: Error) => {};
  const onConfirm = vi.fn(
    () => new Promise<void>((_, reject) => (refuse = reject)),
  );
  const screen = await render(card({ onConfirm }));
  const button = screen.getByRole("button", { name: "Create and turn on" });
  const element = button.element() as HTMLButtonElement;
  element.click();
  element.click();
  expect(onConfirm).toHaveBeenCalledOnce();
  await expect.element(button).toBeDisabled();
  refuse(new Error("no"));
  await expect.element(button).toBeEnabled();
  await expect.element(screen.getByRole("alert")).toBeInTheDocument();
});

test("settling keeps focus on the card's row", async () => {
  const screen = await render(card());
  screen.getByRole("button", { name: "Create and turn on" }).element().focus();
  await screen.rerender(card({ settled: { words: "Created" } }));
  await expect
    .poll(() => document.activeElement?.getAttribute("data-setup"))
    .toBe("settled");
});

test("on a phone the rest of the setup waits under Show all, whole", async () => {
  await page.viewport(390, 800);
  const screen = await render(card());
  await screen.getByRole("button", { name: "Show all" }).click();
  const sheet = screen.getByRole("dialog");
  await expect.element(sheet.getByText("Instructions")).toBeVisible();
  await expect.element(sheet.getByText("Line two.")).toBeVisible();
});

test("settling never takes the keyboard from where the person is typing", async () => {
  const both = (props: Partial<SetupCardProps> = {}) => (
    <>
      {card(props)}
      <p>Some words</p>
      <textarea aria-label="Message" />
    </>
  );
  const screen = await render(both());
  await screen.getByRole("button", { name: "Show 2 lines" }).click();
  await screen.getByText("Some words").click();
  await screen.getByRole("textbox", { name: "Message" }).click();
  await screen.rerender(
    both({ settled: { words: "Updated below", replaced: true } }),
  );
  await expect
    .element(screen.getByRole("textbox", { name: "Message" }))
    .toHaveFocus();
});

test("the same refusal twice frees the button both times", async () => {
  const screen = await render(card());
  const button = screen.getByRole("button", { name: "Create and turn on" });
  for (let i = 0; i < 2; i += 1) {
    await button.click();
    await screen.rerender(card({ pending: true, error: i ? "No" : null }));
    await expect.element(button).toBeDisabled();
    await screen.rerender(card({ error: "No" }));
    await expect.element(button).toBeEnabled();
  }
});

test("the main button is last", async () => {
  const screen = await render(card({ onDiscard: () => {}, onEdit: () => {} }));
  const row = [...screen.container.querySelectorAll("button")];
  expect(row.at(-1)).toHaveTextContent("Create and turn on");
});
