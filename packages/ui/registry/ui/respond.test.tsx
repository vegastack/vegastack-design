import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { beforeEach, expect, test, vi } from "vitest";
import { RespondMenu, type RequestAnswer } from "./respond";

// The web forms; phone width (below 640px) shows the sheets.
beforeEach(async () => {
  await page.viewport(1280, 800);
});

const APPROVE: RequestAnswer = {
  id: "approve",
  label: "Approve",
  line: "The discount applies to the quote",
  kind: "primary",
  needs: "none",
};
const DECLINE: RequestAnswer = {
  id: "decline",
  label: "Decline",
  line: "Priya hears why",
  kind: "decline",
  needs: "note",
};
const ASK: RequestAnswer = {
  id: "ask_question",
  label: "Ask a question",
  line: "Nothing changes until Priya answers",
  kind: "neutral",
  needs: "note",
};

const menu = (onAnswer = vi.fn(() => Promise.resolve())) =>
  render(
    <div style={{ padding: 40 }}>
      <RespondMenu answers={[APPROVE, DECLINE, ASK]} onAnswer={onAnswer} />
    </div>,
  );

test("an answer that needs nothing applies when chosen", async () => {
  const onAnswer = vi.fn(() => Promise.resolve());
  const screen = await menu(onAnswer);
  await screen.getByRole("button", { name: "Respond" }).click();
  await screen.getByRole("menuitem", { name: /Approve/ }).click();
  expect(onAnswer).toHaveBeenCalledWith("approve", {});
});

test("a note step waits for the note and applies on the named button; Esc goes back", async () => {
  const onAnswer = vi.fn(() => Promise.resolve());
  const screen = await menu(onAnswer);
  await screen.getByRole("button", { name: "Respond" }).click();
  await screen.getByRole("menuitem", { name: /Decline/ }).click();
  const send = screen.getByRole("button", { name: "Decline" });
  await expect.element(send).toBeDisabled();
  await userEvent.keyboard("Too steep this quarter");
  await expect.element(send).toBeEnabled();
  await userEvent.keyboard("{Escape}");
  await expect
    .element(screen.getByRole("menuitem", { name: /Ask a question/ }))
    .toBeInTheDocument();
  expect(onAnswer).not.toHaveBeenCalled();
});

test("R opens one list, the newest Respond's; no key answers", async () => {
  const onAnswer = vi.fn(() => Promise.resolve());
  const screen = await render(
    <div style={{ padding: 40 }}>
      <RespondMenu answers={[APPROVE, DECLINE, ASK]} onAnswer={onAnswer} />
      <RespondMenu answers={[APPROVE, DECLINE, ASK]} onAnswer={onAnswer} />
    </div>,
  );
  await userEvent.keyboard("r");
  await expect
    .element(screen.getByRole("menuitem", { name: /Approve/ }))
    .toBeInTheDocument();
  expect(screen.getByRole("menuitem").all()).toHaveLength(3);
  expect(onAnswer).not.toHaveBeenCalled();
});
