import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { EmailInput } from "./email-input";

function Harness({ onCommit }: { onCommit: () => void }) {
  const [value, setValue] = React.useState("");
  return (
    <EmailInput
      aria-label="Email"
      value={value}
      onChange={setValue}
      onCommit={onCommit}
    />
  );
}

test("an address that isn't one is refused on blur with its words", async () => {
  const onCommit = vi.fn();
  const screen = await render(<Harness onCommit={onCommit} />);
  const input = screen.getByRole("textbox", { name: "Email" });
  await input.click();
  await userEvent.keyboard("a@b.com/x{Enter}");
  expect(onCommit).toHaveBeenLastCalledWith({ ok: false, reason: "invalid" });
  await expect
    .element(screen.getByText("This isn't an email address."))
    .toBeInTheDocument();
  await expect.element(input).toHaveAttribute("aria-invalid", "true");
  await userEvent.clear(input);
  await userEvent.keyboard("Asha@Studio.in{Enter}");
  expect(onCommit).toHaveBeenLastCalledWith({
    ok: true,
    value: "Asha@Studio.in",
    lower: "asha@studio.in",
    domain: "studio.in",
  });
  await expectNoA11yViolations(screen.container, ["color-contrast"]);
});
