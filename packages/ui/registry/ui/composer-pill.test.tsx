import { expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import {
  Composer,
  ComposerActions,
  ComposerActionsEnd,
  ComposerInput,
  ComposerNotice,
  ComposerSubmit,
} from "@/components/ui/composer";
import { ComposerPill } from "@/components/ui/composer-pill";

const Page = ({ offline = false }: { offline?: boolean }) => (
  <main>
    <button type="button">Elsewhere</button>
    <ComposerPill label="Ask Donna">
      <Composer onSubmit={() => {}}>
        {offline ? <ComposerNotice>You're offline.</ComposerNotice> : null}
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

test("a line alone leaves the pill closed, and typed words stay open as the line comes and goes", async () => {
  const screen = await render(<Page />);
  const root = screen.container.querySelector('[data-slot="composer-pill"]');
  // The pill looks at the box a frame after it changed.
  const settled = () =>
    new Promise((done) =>
      requestAnimationFrame(() => requestAnimationFrame(done)),
    );
  await screen.rerender(<Page offline />);
  await settled();
  expect(root).not.toHaveAttribute("data-open");
  await screen.getByRole("button", { name: "Ask Donna" }).click();
  await expect.element(screen.getByText("You're offline.")).toBeVisible();
  await userEvent.keyboard("Which are late?");
  await screen.getByRole("button", { name: "Elsewhere" }).click();
  for (const offline of [false, true, false]) {
    await screen.rerender(<Page offline={offline} />);
    await settled();
    expect(root).toHaveAttribute("data-open");
    await expect.element(screen.getByText("Which are late?")).toBeVisible();
  }
});
