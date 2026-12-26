import { expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import {
  Composer,
  ComposerActions,
  ComposerActionsEnd,
  ComposerInput,
  ComposerSubmit,
} from "@/components/ui/composer";
import { ComposerPill } from "@/components/ui/composer-pill";

const Page = () => (
  <main>
    <button type="button">Elsewhere</button>
    <ComposerPill label="Ask Donna">
      <Composer onSubmit={() => {}}>
        <ComposerInput placeholder="Ask about this page…" />
        <ComposerActions>
          <ComposerActionsEnd>
            <ComposerSubmit />
          </ComposerActionsEnd>
        </ComposerActions>
      </Composer>
    </ComposerPill>
  </main>
);

test("words typed in the opened box stay in view, and an empty box folds back to the pill", async () => {
  const screen = await render(<Page />);
  const pill = screen.getByRole("button", { name: "Ask Donna" });
  await pill.click();
  await expect.element(screen.getByRole("textbox")).toHaveFocus();
  await userEvent.keyboard("Which are late?");
  await screen.getByRole("button", { name: "Elsewhere" }).click();
  await expect.element(screen.getByText("Which are late?")).toBeVisible();
  await screen.getByRole("textbox").clear();
  await userEvent.keyboard("{Escape}");
  await expect.element(pill).toHaveFocus();
  expect(
    screen.container.querySelector('[data-slot="composer-pill"]'),
  ).not.toHaveAttribute("data-open");
});
