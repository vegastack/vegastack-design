import { expect, test } from "vitest";
import { render } from "vitest-browser-react";
import { MicButton } from "@/components/ui/mic-button";

test("a mic that comes in already listening or working says so, in the host's words", async () => {
  const screen = await render(<MicButton state="listening" />);
  await expect
    .element(screen.getByRole("status"))
    .toHaveTextContent("Listening");
  await screen.unmount();
  const own = await render(
    <MicButton state="listening" labels={{ started: "Ich höre zu" }} />,
  );
  await expect
    .element(own.getByRole("status"))
    .toHaveTextContent("Ich höre zu");
  await own.rerender(
    <MicButton state="working" labels={{ working: "Moment" }} />,
  );
  await expect.element(own.getByRole("status")).toHaveTextContent("Moment");
});

test("a mic that comes in blocked says nothing, and one that becomes blocked does", async () => {
  const screen = await render(<MicButton state="refused" />);
  // The announcer writes a moment after the effect.
  await new Promise((done) => setTimeout(done, 300));
  expect(screen.getByRole("status").element().textContent).toBe("");
  await screen.rerender(<MicButton state="idle" />);
  await screen.rerender(<MicButton state="refused" />);
  await expect.element(screen.getByRole("status")).toHaveTextContent(/blocked/);
});
