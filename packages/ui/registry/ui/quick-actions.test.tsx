import "../../test/geometry.css";
import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { Mic, ScanLine, SquarePen, UserPlus, Video } from "lucide-react";
import { expectNoA11yViolations } from "../../test/a11y";
import {
  QuickActionRow,
  QuickActionsEditor,
  type QuickActionOption,
} from "./quick-actions";

test("the row keeps the given order, Edit last; arrows move between cards; Enter chooses", async () => {
  const onLog = vi.fn();
  const onEdit = vi.fn();
  const screen = await render(
    <QuickActionRow
      actions={[
        {
          key: "log",
          icon: <SquarePen />,
          label: "Log site visit",
          sublabel: "Hotel Pune",
          onSelect: onLog,
        },
        { key: "clip", icon: <Video />, label: "Clip", onSelect: vi.fn() },
      ]}
      onEdit={onEdit}
    />,
  );
  const row = screen.getByRole("group", { name: "Quick actions" }).element();
  const cards = [...row.querySelectorAll<HTMLElement>("button")];
  expect(cards.map((card) => card.textContent)).toEqual([
    "Log site visitHotel Pune",
    "Clip",
    "Edit",
  ]);
  expect(getComputedStyle(row).scrollSnapType).toContain("x");
  expect(cards.map((card) => card.tabIndex)).toEqual([0, -1, -1]);
  cards[0]!.focus();
  await userEvent.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(cards[1]);
  await userEvent.keyboard("{End}");
  expect(document.activeElement).toBe(cards[2]);
  await userEvent.keyboard("{Enter}");
  expect(onEdit).toHaveBeenCalledOnce();
  await userEvent.keyboard("{Home}");
  await userEvent.keyboard("{Enter}");
  expect(onLog).toHaveBeenCalledOnce();
  await expectNoA11yViolations(screen.container);
});

test("an empty row is the Edit card alone; loading shows three skeletons and Edit", async () => {
  const screen = await render(
    <QuickActionRow actions={[]} onEdit={() => undefined} />,
  );
  const row = screen.getByRole("group", { name: "Quick actions" }).element();
  expect(
    [...row.querySelectorAll("button")].map((card) => card.textContent),
  ).toEqual(["Edit"]);
  await screen.rerender(
    <QuickActionRow actions={[]} onEdit={() => undefined} loading />,
  );
  expect(
    row.querySelectorAll('[data-slot="quick-action-card-skeleton"]'),
  ).toHaveLength(3);
  expect(row.querySelectorAll("button")).toHaveLength(1);
  await expectNoA11yViolations(screen.container);
});

const OPTIONS: QuickActionOption[] = [
  { key: "log", icon: <SquarePen />, label: "Log activity" },
  { key: "scan", icon: <ScanLine />, label: "Scan card" },
  { key: "record", icon: <Mic />, label: "Record" },
  { key: "contact", icon: <UserPlus />, label: "New contact" },
  { key: "clip", icon: <Video />, label: "Clip" },
];

function Editor({
  onDone,
  error,
  value = ["record", "log"],
}: {
  onDone: (keys: string[]) => Promise<void>;
  error?: string;
  value?: string[];
}) {
  const [open, setOpen] = React.useState(true);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Reopen
      </button>
      <QuickActionsEditor
        open={open}
        onOpenChange={setOpen}
        actions={OPTIONS}
        value={value}
        onDone={onDone}
        error={error}
      />
    </>
  );
}

function rowsOf(group: "on-home" | "more") {
  return [
    ...document.querySelectorAll<HTMLElement>(
      `[data-slot="quick-actions-editor-${group}"] [data-slot="quick-actions-editor-switch"]`,
    ),
  ].map((node) => node.getAttribute("aria-label"));
}

test("the editor lists On Home in order and More alphabetically; Done saves the draft once and closes", async () => {
  const onDone = vi.fn(() => Promise.resolve());
  const screen = await render(<Editor onDone={onDone} />);
  await expect
    .element(screen.getByRole("heading", { name: "Quick actions" }))
    .toBeInTheDocument();
  expect(rowsOf("on-home")).toEqual(["Record", "Log activity"]);
  expect(rowsOf("more")).toEqual(["Clip", "New contact", "Scan card"]);

  await screen.getByRole("switch", { name: "Clip" }).click();
  await screen.getByRole("switch", { name: "Record" }).click();
  expect(rowsOf("on-home")).toEqual(["Log activity", "Clip"]);
  expect(rowsOf("more")).toEqual(["New contact", "Record", "Scan card"]);
  expect(document.activeElement?.getAttribute("aria-label")).toBe("Record");

  await expectNoA11yViolations(document.body, ["color-contrast"]);
  await screen.getByRole("button", { name: "Done" }).click();
  expect(onDone).toHaveBeenCalledExactlyOnceWith(["log", "clip"]);
  await expect
    .element(screen.getByRole("heading", { name: "Quick actions" }))
    .not.toBeInTheDocument();
});

test("a failed save keeps the sheet and the draft with the host's message; closing drops the draft", async () => {
  const onDone = vi.fn(() => Promise.reject(new Error("offline")));
  const screen = await render(
    <Editor onDone={onDone} error="Couldn't save. Try again." />,
  );
  await screen.getByRole("switch", { name: "Scan card" }).click();
  await screen.getByRole("button", { name: "Done" }).click();
  await expect
    .element(screen.getByRole("alert"))
    .toHaveTextContent("Couldn't save. Try again.");
  await expect
    .element(screen.getByRole("heading", { name: "Quick actions" }))
    .toBeInTheDocument();
  expect(rowsOf("on-home")).toEqual(["Record", "Log activity", "Scan card"]);

  await userEvent.keyboard("{Escape}");
  await expect
    .element(screen.getByRole("heading", { name: "Quick actions" }))
    .not.toBeInTheDocument();
  await screen.getByRole("button", { name: "Reopen" }).click();
  await expect
    .element(screen.getByRole("heading", { name: "Quick actions" }))
    .toBeInTheDocument();
  expect(rowsOf("on-home")).toEqual(["Record", "Log activity"]);
});
