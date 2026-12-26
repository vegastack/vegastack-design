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
