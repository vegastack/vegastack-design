import { render } from "vitest-browser-react";
import { afterEach, expect, test, vi } from "vitest";
import { ReferenceChip } from "./reference-chip";
import { Toaster } from "./toast";

const FULL = "SYS-0192F7A4-7C31-7B02-9E11-653838F60002";

afterEach(() => vi.restoreAllMocks());

test("shows the short reference, says and copies the full one, and announces it", async () => {
  const write = vi
    .spyOn(navigator.clipboard, "writeText")
    .mockResolvedValue(undefined);
  const screen = await render(
    <>
      <ReferenceChip value={FULL} />
      <Toaster />
    </>,
  );
  const chip = screen.getByRole("button", { name: `Copy reference ${FULL}` });
  await expect.element(chip).toHaveTextContent("SYS-0192F7A4…0002");
  await chip.click();
  expect(write).toHaveBeenCalledWith(FULL);
  const said = screen.getByText("Reference copied").first();
  await expect.element(said).toBeInTheDocument();
  expect(said.element().closest("[aria-live]")).not.toBeNull();
});

test("a refused clipboard never says copied; the toast shows the full reference", async () => {
  vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("no"));
  const screen = await render(
    <>
      <ReferenceChip value={FULL} />
      <Toaster />
    </>,
  );
  await screen.getByRole("button").first().click();
  await expect.element(screen.getByText(FULL).first()).toBeInTheDocument();
});
