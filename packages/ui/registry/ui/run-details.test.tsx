import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { RunDetails } from "./run-details";

test("is closed until asked, and leaves out what it wasn't given", async () => {
  const screen = await render(<RunDetails model="Sonnet 5.6" runId="run_1" />);
  await expect.element(screen.getByText("Sonnet 5.6")).not.toBeInTheDocument();
  await screen.getByRole("button", { name: "Details" }).click();
  await expect.element(screen.getByText("Sonnet 5.6")).toBeInTheDocument();
  await expect.element(screen.getByText("Cost")).not.toBeInTheDocument();
  await expect
    .element(screen.getByRole("button", { name: "Copy run ID" }))
    .toBeInTheDocument();
});
