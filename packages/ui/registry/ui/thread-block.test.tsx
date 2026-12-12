import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { ThreadBlock } from "./thread-block";

const scout = {
  id: null,
  name: "Scout",
  face: null,
  status: "active" as const,
};

test("an open block has its header, kind badge, maker and actions", async () => {
  const screen = await render(
    <ThreadBlock
      title="Weekly summary"
      kindLabel="Email draft"
      meta="Gmail"
      madeBy={scout}
      actions={<button type="button">Send</button>}
    >
      Body
    </ThreadBlock>,
  );
  await expect.element(screen.getByText("Email draft")).toBeInTheDocument();
  await expect
    .element(screen.getByText("Scout", { exact: true }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Send" }))
    .toBeInTheDocument();
  await expectNoA11yViolations(screen.container);
});

test("settled, it folds into one line: no header, body or actions", async () => {
  const screen = await render(
    <ThreadBlock
      state="settled"
      title="Weekly summary"
      settledLine="Sent to Priya · 14:02"
      actions={<button type="button">Send</button>}
    >
      Body
    </ThreadBlock>,
  );
  await expect
    .element(screen.getByText("Sent to Priya · 14:02"))
    .toBeInTheDocument();
  expect(screen.container.textContent).not.toContain("Body");
  expect(screen.container.querySelector("button")).toBeNull();
});
