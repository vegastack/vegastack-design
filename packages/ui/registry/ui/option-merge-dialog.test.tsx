import * as React from "react";
import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import "../../test/geometry.css"; // compiled Tailwind + token theme: the dialog lays out as shipped
import { OptionMergeDialog } from "./option-merge-dialog";

const TARGETS = [
  { id: "qualified", label: "Qualified", hue: "blue" as const },
  { id: "dormant", label: "Dormant", hue: "gray" as const },
];

function Host({
  onMerge = () => {},
  moves = [
    { label: "Deals", count: 12 },
    { label: "Leads", count: 4 },
  ],
  error,
}: {
  onMerge?: (id: string) => void;
  moves?: { label: string; count: number }[];
  error?: string;
}) {
  const [open, setOpen] = React.useState(true);
  return (
    <OptionMergeDialog
      open={open}
      onOpenChange={setOpen}
      option={{ label: "Enquiry", hue: "gray" }}
      targets={TARGETS}
      moves={moves}
      onMerge={onMerge}
      error={error}
    />
  );
}

test("merge waits for a target, then shows the moves and merges into it", async () => {
  // The desktop dialog: at the default phone width it is a sheet still sliding in.
  await page.viewport(1280, 900);
  const onMerge = vi.fn();
  const screen = await render(<Host onMerge={onMerge} />);
  await expect
    .element(screen.getByRole("heading", { name: "Merge Enquiry" }))
    .toBeInTheDocument();
  const submit = screen.getByRole("button", { name: "Merge 16 records" });
  await expect.element(submit).toBeDisabled();
  expect(
    document.querySelector('[data-slot="option-merge-dialog-moves"]'),
  ).toBeNull();
  await screen.getByRole("combobox", { name: "Merge into" }).click();
  await screen.getByRole("option", { name: "Dormant" }).click();
  await expect.element(screen.getByText("Deals · 12")).toBeInTheDocument();
  await expect.element(submit).toBeEnabled();
  await submit.click();
  expect(onMerge).toHaveBeenCalledWith("dormant");
  await expectNoA11yViolations(document.body);
});

test("with nothing to move the button says Merge; an error shows as an alert", async () => {
  const screen = await render(<Host moves={[]} error="Couldn't merge." />);
  await expect
    .element(screen.getByRole("button", { name: "Merge", exact: true }))
    .toBeInTheDocument();
  await expect.element(screen.getByText("Couldn't merge.")).toBeInTheDocument();
});
