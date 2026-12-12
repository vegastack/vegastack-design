import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { beforeEach, expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { AnswerPair, RespondMenu, type RequestAnswer } from "./respond";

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

test("Respond opens the list: every answer has its line", async () => {
  const screen = await menu();
  await screen.getByRole("button", { name: "Respond" }).click();
  const rows = screen.getByRole("menuitem");
  await expect
    .element(rows.first())
    .toHaveTextContent("ApproveThe discount applies to the quote");
  expect(rows.all()).toHaveLength(3);
  await expectNoA11yViolations(document.body, ["color-contrast"]);
});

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

test("an answer pair is one filled and one outline button; an optional note step starts enabled", async () => {
  const onAnswer = vi.fn(() => Promise.resolve());
  const screen = await render(
    <AnswerPair
      onAnswer={onAnswer}
      answers={[
        {
          id: "done",
          label: "Done",
          line: "Ravi can carry on",
          kind: "primary",
          needs: "fields",
          fields: [
            {
              key: "note",
              label: "Note for Ravi",
              type: "text",
              required: false,
            },
          ],
        },
        { ...DECLINE, id: "cant_help", label: "Can’t help", needs: "none" },
      ]}
    />,
  );
  const [done, cantHelp] = screen.getByRole("button").all();
  await expect.element(done!).toHaveAttribute("data-variant", "default");
  await expect.element(cantHelp!).toHaveAttribute("data-variant", "outline");
  await done!.click();
  const apply = screen.getByRole("button", { name: "Done" }).last();
  await expect.element(apply).toBeEnabled();
  await apply.click();
  expect(onAnswer).toHaveBeenCalledWith("done", { fields: {} });
});
