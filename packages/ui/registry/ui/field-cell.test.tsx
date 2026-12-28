import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
import geometryCss from "../../test/geometry.css?inline";
import { DataGrid, type DataGridColumn } from "./data-grid";
import { DataList } from "./data-list";
import {
  FloatingCellEditor,
  floatingCellEditorSize,
} from "./floating-cell-editor";
import { InlineChipProvider } from "./inline-chip";
import { TimeZoneProvider } from "./relative-time";
import { PropertyList } from "./property-list";
import {
  FieldCellDisplay,
  FieldCellEditor,
  FieldChoiceBadge,
  FieldInput,
  FieldProperty,
  type FieldCellMark,
  type FieldConfig,
  type FieldPerson,
  type FieldType,
  type FieldValue,
} from "./field-cell";
import { isValidContactText } from "./field-cell-contact";

const OPTIONS: FieldConfig["options"] = [
  { id: "req", label: "Requested", hue: "blue" },
  { id: "sent", label: "Sent", hue: "green" },
  { id: "recv", label: "Received", hue: "orange" },
  { id: "closed", label: "Closed" },
];

test("a calendar day never shifts with the reader's zone; filling and recalculating states show", async () => {
  const screen = await render(
    <>
      <FieldCellDisplay type="date" value="2001-01-01" />
      <FieldCellDisplay type="text" value="x" state="filling" />
      <FieldCellDisplay type="calculated" value={3} state="recalculating" />
    </>,
  );
  expect(screen.container.textContent).toContain("Jan 1, 2001");
  expect(
    screen.container.querySelector('[data-slot="field-cell-filling"]'),
  ).not.toBeNull();
  expect(screen.container.textContent).toContain("Recalculating…");
});

test("a checkbox toggles where it is shown, with no edit mode", async () => {
  const onToggle = vi.fn();
  const screen = await render(
    <FieldCellDisplay type="checkbox" value={false} onToggle={onToggle} />,
  );
  (screen.getByRole("checkbox").element() as HTMLElement).click();
  expect(onToggle).toHaveBeenCalledWith(true);
});

test("email and phone are checked with the shared checks", () => {
  expect(isValidContactText("email", "a@b.co")).toBe(true);
  expect(isValidContactText("email", "nope")).toBe(false);
  expect(isValidContactText("email", "a@b.com/x")).toBe(false);
  expect(isValidContactText("phone", "+44 20 7946 0958")).toBe(true);
  expect(isValidContactText("phone", "+919876543210;ext=12")).toBe(true);
  expect(isValidContactText("phone", "+919876543210;ext=abc")).toBe(false);
  expect(
    isValidContactText("phone", "98765 43210", { defaultCountry: "IN" }),
  ).toBe(true);
  expect(isValidContactText("phone", "98765 43210")).toBe(false);
  expect(isValidContactText("phone", "call me")).toBe(false);
});

test("a URL field refuses what isn't http(s), and shows it as plain text", async () => {
  const screen = await render(
    <>
      <FieldInput
        type="url"
        aria-label="Site"
        value="javascript:alert(1)"
        onChange={() => {}}
      />
      <FieldInput
        type="url"
        aria-label="Home"
        value="example.com"
        onChange={() => {}}
      />
      <FieldCellDisplay type="url" value="javascript:alert(1)" />
    </>,
  );
  const invalid = (name: string) =>
    screen.container
      .querySelector(`[aria-label="${name}"]`)
      ?.getAttribute("aria-invalid");
  expect(invalid("Site")).toBe("true");
  expect(invalid("Home")).toBeNull();
  expect(
    screen.container.querySelector('[data-slot="field-cell-display"] a'),
  ).toBeNull();
});

test("FieldInput: a number reads the reader's locale; an invalid email is marked as typed", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <>
      <FieldInput
        type="number"
        aria-label="Qty"
        value={null}
        onChange={onChange}
      />
      <FieldInput
        type="email"
        aria-label="Email"
        value="nope"
        onChange={() => {}}
      />
    </>,
  );
  await vi.waitFor(() =>
    expect(
      screen.container.querySelector('[aria-label="Email"]'),
    ).not.toBeNull(),
  );
  const qty = screen.getByRole("textbox", { name: "Qty" });
  await qty.click();
  await userEvent.keyboard("1.5{Tab}");
  expect(onChange).toHaveBeenLastCalledWith(1.5);
  expect(
    screen.container
      .querySelector('[aria-label="Email"]')
      ?.getAttribute("aria-invalid"),
  ).toBe("true");
});

test("FieldCellEditor: text commits on Enter, Escape cancels, a choice commits on choosing", async () => {
  const onCommit = vi.fn();
  const onCancel = vi.fn();
  const screen = await render(
    <FieldCellEditor
      type="text"
      label="Name"
      value="Acme"
      onCommit={onCommit}
      onCancel={onCancel}
    />,
  );
  const field = screen.getByRole("textbox", { name: "Name" });
  await expect.element(field).toHaveFocus();
  await userEvent.keyboard(" Ltd{Enter}");
  expect(onCommit).toHaveBeenCalledWith("Acme Ltd", "down");
  await screen.rerender(<span />);
  await screen.rerender(
    <FieldCellEditor
      type="text"
      label="Name"
      value="Acme"
      onCommit={onCommit}
      onCancel={onCancel}
    />,
  );
  await userEvent.keyboard("{Escape}");
  expect(onCancel).toHaveBeenCalledTimes(1);

  const choose = vi.fn();
  await screen.rerender(
    <FieldCellEditor
      key="choice"
      type="single_choice"
      label="Status"
      value={null}
      config={{ options: OPTIONS }}
      onCommit={choose}
      onCancel={() => {}}
    />,
  );
  // The list opens with the editor.
  await screen.getByRole("option", { name: "Sent" }).click();
  expect(choose).toHaveBeenCalledWith("sent", undefined);

  // A chosen single choice clears from its own list (the cell is the trigger, so no control).
  const clear = vi.fn();
  await screen.rerender(
    <FieldCellEditor
      key="choice-clear"
      variant="cell"
      type="single_choice"
      label="Status"
      value="sent"
      config={{ options: OPTIONS }}
      onCommit={clear}
      onCancel={() => {}}
    />,
  );
  await screen.getByRole("option", { name: "Clear selection" }).click();
  expect(clear).toHaveBeenCalledWith(null, undefined);
});

test("FieldCellEditor: an invalid URL never commits; a read-only type cancels at once", async () => {
  const onCommit = vi.fn();
  const onCancel = vi.fn();
  const screen = await render(
    <FieldCellEditor
      type="url"
      label="Site"
      value=""
      onCommit={onCommit}
      onCancel={onCancel}
    />,
  );
  await userEvent.keyboard("javascript:x{Enter}");
  expect(onCommit).not.toHaveBeenCalled();
  expect(
    screen.container
      .querySelector('[aria-label="Site"]')
      ?.getAttribute("aria-invalid"),
  ).toBe("true");
  const cancelled = vi.fn();
  await screen.rerender(
    <FieldCellEditor
      key="auto"
      type="autonumber"
      label="Ref"
      value={3}
      onCommit={onCommit}
      onCancel={cancelled}
    />,
  );
  await expect.poll(() => cancelled.mock.calls.length).toBe(1);
});

test("a multiple choice toggles with its list open and commits on Tab; Escape keeps what was picked", async () => {
  const onCommit = vi.fn();
  const onCancel = vi.fn();
  const editor = (key: string) => (
    <FieldCellEditor
      key={key}
      type="multi_choice"
      label="Stages"
      value={["req"]}
      config={{ options: OPTIONS }}
      onCommit={onCommit}
      onCancel={onCancel}
    />
  );
  const screen = await render(editor("a"));
  await screen.getByRole("option", { name: "Sent" }).click();
  await screen.getByRole("option", { name: "Requested" }).click();
  // Still open: each pick toggled, nothing committed yet.
  await expect.element(screen.getByRole("listbox")).toBeVisible();
  expect(onCommit).not.toHaveBeenCalled();
  await userEvent.keyboard("{Tab}");
  expect(onCommit).toHaveBeenCalledWith(["sent"], "right");

  await screen.rerender(editor("b"));
  await screen.getByRole("option", { name: "Closed" }).click();
  await userEvent.keyboard("{Escape}");
  expect(onCommit).toHaveBeenCalledTimes(2);
  expect(onCommit).toHaveBeenLastCalledWith(["req", "closed"], undefined);
  // Nothing picked, text typed: Escape is a cancel.
  await screen.rerender(editor("nothing"));
  await screen.getByLabelText("Search options").fill("clo");
  await userEvent.keyboard("{Escape}");
  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(onCommit).toHaveBeenCalledTimes(2);

  // An added option stays chosen while the host's options catch up.
  await screen.rerender(
    <FieldCellEditor
      key="add"
      type="multi_choice"
      label="Stages"
      value={["req"]}
      config={{
        options: OPTIONS,
        onCreateOption: async (label) => ({ id: "lost", label }),
      }}
      onCommit={onCommit}
      onCancel={onCancel}
    />,
  );
  await screen.getByLabelText("Search options").fill("Lost");
  await screen.getByRole("option", { name: "Add “Lost”" }).click();
  await expect
    .element(screen.getByRole("option", { name: "Lost" }))
    .toHaveAttribute("aria-selected", "true");
  await screen.getByLabelText("Search options").fill("");
  await screen.getByRole("option", { name: "Sent" }).click();
  await userEvent.keyboard("{Tab}");
  expect(onCommit.mock.calls.at(-1)).toEqual([
    ["req", "lost", "sent"],
    "right",
  ]);

  // A click away commits what is ticked.
  await screen.rerender(editor("c"));
  await screen.getByRole("option", { name: "Closed" }).click();
  // Past the moment in which a second press belongs to the double click that opened it.
  await new Promise((done) => setTimeout(done, 400));
  await userEvent.click(document.body, { position: { x: 1, y: 1 } });
  await expect
    .poll(() => onCommit.mock.calls.at(-1))
    .toEqual([["req", "closed"], undefined]);
});

test("a multiple choice: Escape and Tab wait for an option still being added; Enter beside other options still ends the edit", async () => {
  let resolve: (option: { id: string; label: string }) => void = () => {};
  const onCommit = vi.fn();
  const onCancel = vi.fn();
  const editor = (key: string, seed?: string) => (
    <FieldCellEditor
      key={key}
      type="multi_choice"
      label="Stages"
      value={["req"]}
      seed={seed}
      config={{
        options: OPTIONS,
        onCreateOption: () => new Promise((done) => (resolve = done)),
      }}
      onCommit={onCommit}
      onCancel={onCancel}
    />
  );
  const screen = await render(editor("start"));
  for (const [key, move] of [
    ["{Escape}", undefined],
    ["{Tab}", "right"],
  ] as const) {
    onCommit.mockClear();
    await screen.rerender(editor(key));
    await screen.getByLabelText("Search options").fill("Lost");
    await screen.getByRole("option", { name: "Add “Lost”" }).click();
    await userEvent.keyboard(key);
    await new Promise((done) => setTimeout(done, 50));
    expect(onCommit).not.toHaveBeenCalled();
    resolve({ id: "lost", label: "Lost" });
    await expect
      .poll(() => onCommit.mock.calls)
      .toEqual([[["req", "lost"], move]]);
  }
  onCommit.mockClear();
  await screen.rerender(editor("seeded", "s"));
  await expect
    .element(screen.getByRole("option", { name: "Sent" }))
    .toBeVisible();
  await expect
    .element(screen.getByRole("option", { name: "Add “s”" }))
    .toBeVisible();
  await userEvent.keyboard("{Enter}");
  await expect.poll(() => onCommit.mock.calls).toEqual([[["req"], "down"]]);
  expect(onCancel).not.toHaveBeenCalled();
});

test("a single-choice cell waits for an option still being added, then commits it", async () => {
  let resolve: (option: { id: string; label: string }) => void = () => {};
  const onCommit = vi.fn();
  const onCancel = vi.fn();
  const screen = await render(
    <FieldCellEditor
      type="single_choice"
      label="Status"
      value={null}
      config={{
        options: OPTIONS,
        onCreateOption: () => new Promise((done) => (resolve = done)),
      }}
      onCommit={onCommit}
      onCancel={onCancel}
    />,
  );
  await screen.getByLabelText("Search options").fill("Lost");
  await screen.getByRole("option", { name: "Add “Lost”" }).click();
  await new Promise((done) => setTimeout(done, 50));
  expect(onCancel).not.toHaveBeenCalled();
  resolve({ id: "lost", label: "Lost" });
  await expect.poll(() => onCommit.mock.calls.length).toBe(1);
  expect(onCommit.mock.calls[0]![0]).toBe("lost");
  expect(onCancel).not.toHaveBeenCalled();
});

test("a single-choice cell while an option is being added: Escape cancels, Tab moves on with it", async () => {
  let resolve: (option: { id: string; label: string }) => void = () => {};
  const onCommit = vi.fn();
  const onCancel = vi.fn();
  const editor = (key: string) => (
    <FieldCellEditor
      key={key}
      type="single_choice"
      label="Status"
      value="req"
      config={{
        options: OPTIONS,
        onCreateOption: () => new Promise((done) => (resolve = done)),
      }}
      onCommit={onCommit}
      onCancel={onCancel}
    />
  );
  const screen = await render(editor("escape"));
  await screen.getByLabelText("Search options").fill("Lost");
  await userEvent.keyboard("{Enter}{Enter}{Escape}");
  expect(onCancel).toHaveBeenCalledTimes(1);
  resolve({ id: "lost", label: "Lost" });
  await new Promise((done) => setTimeout(done, 50));
  expect(onCommit).not.toHaveBeenCalled();

  await screen.rerender(editor("tab"));
  await screen.getByLabelText("Search options").fill("Lost");
  await userEvent.keyboard("{Enter}{Enter}{Tab}");
  resolve({ id: "lost", label: "Lost" });
  await expect.poll(() => onCommit.mock.calls).toEqual([["lost", "right"]]);
});

test("a choice editor adds the typed option through onCreateOption", async () => {
  const onCreateOption = vi.fn(async (label: string) => ({ id: "new", label }));
  const onChange = vi.fn();
  const screen = await render(
    <FieldInput
      type="single_choice"
      aria-label="Status"
      value={null}
      config={{ options: OPTIONS, onCreateOption }}
      onChange={onChange}
    />,
  );
  await screen.getByRole("combobox", { name: "Status" }).click();
  await screen.getByLabelText("Search options").fill("Lost");
  await expect
    .element(screen.getByRole("option", { name: "Add “Lost”" }))
    .toBeVisible();
  await userEvent.keyboard("{Enter}{Enter}");
  await expect.poll(() => onChange.mock.calls.at(-1)?.[0]).toBe("new");
});

test("a restricted, unavailable or deleted link shows only that word — never the record's name", async () => {
  const screen = await render(
    <FieldCellDisplay
      type="link"
      value={[
        {
          id: "c1",
          label: "Confidential acquisition",
          kind: "company",
          state: "restricted",
        },
        {
          id: "c2",
          label: "Secret module record",
          kind: "company",
          state: "unavailable",
        },
        { id: "c3", label: "Removed deal", kind: "company", state: "deleted" },
      ]}
    />,
  );
  const html = screen.container.innerHTML;
  expect(html).not.toContain("Confidential");
  expect(html).not.toContain("Secret");
  expect(html).not.toContain("Removed deal");
  expect(screen.container.textContent).toContain("Restricted");
});

test("a target the provider restricts, or a restricted mention, is never named — whatever the cell's own state says", async () => {
  const screen = await render(
    <InlineChipProvider
      value={{
        href: (kind, id) => `/${kind}s/${id}`,
        state: (_kind, id) =>
          id === "c9" || id === "p8" ? { restricted: true } : null,
      }}
    >
      {/* A link target whose state is omitted: the provider's restriction still wins. */}
      <FieldCellDisplay
        type="link"
        value={[
          {
            id: "c9",
            label: "Confidential acquisition",
            kind: "company",
            href: "/companies/c9",
          },
        ]}
      />
      {/* A long text's first line outside a grid: mentions read as words, never stored labels. */}
      <FieldCellDisplay
        type="long_text"
        value="See [@Board plan](mention://page/restricted:p9) and [@Secret memo](mention://page/p8)"
      />
      <FieldCellDisplay
        type="long_text"
        variant="cell"
        value="See [@Board plan](mention://page/restricted:p9) and [@Secret memo](mention://page/p8)"
      />
    </InlineChipProvider>,
  );
  const html = screen.container.innerHTML;
  expect(html).not.toMatch(/Confidential|Board plan|Secret memo|companies\/c9/);
  expect(screen.container.querySelector("a")).toBeNull();
  expect(screen.container.textContent).toContain("Restricted");
});

/** Opens a date-time editor and returns its typed time field. */
async function openTime(field: string) {
  const trigger = Array.from(
    document.querySelectorAll<HTMLElement>(
      '[data-slot="date-time-picker-trigger"]',
    ),
  ).find((el) => el.getAttribute("aria-label") === field)!;
  if (!document.querySelector('[data-slot="date-time-picker-content"]'))
    await userEvent.click(trigger);
  await vi.waitFor(() =>
    expect(
      document.querySelector('[data-slot="date-time-picker-time"] input'),
    ).not.toBeNull(),
  );
  return document.querySelector<HTMLInputElement>(
    '[data-slot="date-time-picker-time"] input',
  )!;
}

/** Types a time into a date-time editor's popup and commits it with Enter. */
async function typeTime(field: string, text: string) {
  await userEvent.fill(await openTime(field), text);
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() =>
    expect(
      document.querySelector('[data-slot="date-time-picker-content"]'),
    ).toBeNull(),
  );
}

test("date-time edits in the reader's zone, not the browser's", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <TimeZoneProvider timeZone="America/New_York">
      <FieldInput
        type="datetime"
        aria-label="Visit"
        value="2026-10-24T13:30:00.000Z"
        onChange={onChange}
      />
    </TimeZoneProvider>,
  );
  // 13:30Z is 09:30 in New York (EDT).
  await expect
    .element(screen.getByRole("button", { name: "Visit" }))
    .toHaveTextContent("Oct 24, 2026, 9:30 AM");
  expect((await openTime("Visit")).value).toBe("9:30 AM");
  await typeTime("Visit", "10:00");
  expect(onChange).toHaveBeenLastCalledWith("2026-10-24T14:00:00.000Z");
});

test("FieldCellEditor: a picker opens its list or calendar with the editor; long text takes the caret", async () => {
  const choose = vi.fn();
  const screen = await render(
    <FieldCellEditor
      type="single_choice"
      label="Status"
      value={null}
      config={{ options: OPTIONS }}
      onCommit={choose}
      onCancel={() => {}}
    />,
  );
  await expect.element(screen.getByRole("listbox")).toBeVisible();
  // Focus goes to the list's search field — never a picker's hidden form input.
  await expect.element(screen.getByLabelText("Search options")).toHaveFocus();
  expect(document.activeElement?.getAttribute("aria-hidden")).not.toBe("true");
  await userEvent.keyboard("{ArrowDown}{Enter}");
  await expect.poll(() => choose.mock.calls.length).toBe(1);

  await screen.rerender(
    <FieldCellEditor
      key="date"
      type="date"
      label="Due"
      value={null}
      onCommit={() => {}}
      onCancel={() => {}}
    />,
  );
  await expect
    .poll(() => document.querySelector('[data-slot="calendar"]'))
    .not.toBeNull();

  await screen.rerender(
    <FieldCellEditor
      key="notes"
      type="long_text"
      label="Notes"
      value="First"
      onCommit={() => {}}
      onCancel={() => {}}
    />,
  );
  await expect
    .poll(() =>
      document.activeElement?.closest('[data-slot="popover-content"]'),
    )
    .not.toBeNull();
});

test("long text opens in a popover from a cell; Escape cancels, closing saves", async () => {
  const onCommit = vi.fn();
  const onCancel = vi.fn();
  const screen = await render(
    <FieldCellEditor
      type="long_text"
      label="Notes"
      value="First\nSecond"
      onCommit={onCommit}
      onCancel={onCancel}
    />,
  );
  await expect
    .poll(() => document.querySelector('[data-slot="popover-content"]'))
    .not.toBeNull();
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => onCancel.mock.calls.length).toBe(1);
  expect(onCommit).not.toHaveBeenCalled();
  void screen;
});

test("date-time across the clock changes: a skipped hour moves forward, a repeated hour keeps its occurrence", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <TimeZoneProvider timeZone="America/New_York">
      {/* 2026-03-08 is the spring change in New York: 02:00–02:59 does not exist. */}
      <FieldInput
        type="datetime"
        aria-label="A"
        value="2026-03-08T06:00:00.000Z"
        onChange={onChange}
      />
    </TimeZoneProvider>,
  );
  await typeTime("A", "02:30");
  expect(onChange).toHaveBeenLastCalledWith("2026-03-08T07:30:00.000Z"); // 03:30 EDT
  const fold = vi.fn();
  await screen.rerender(
    <TimeZoneProvider timeZone="America/New_York">
      {/* 2026-11-01 01:30 happens twice; the value is the second (EST, 06:30Z). */}
      <FieldInput
        type="datetime"
        aria-label="A"
        value="2026-11-01T06:30:00.000Z"
        onChange={fold}
      />
    </TimeZoneProvider>,
  );
  await typeTime("A", "01:45");
  expect(fold).toHaveBeenLastCalledWith("2026-11-01T06:45:00.000Z");
  // Auckland (UTC+12/+13): the changes fall where a half-day sample misses them.
  const gap = vi.fn();
  await screen.rerender(
    <TimeZoneProvider timeZone="Pacific/Auckland">
      <FieldInput
        type="datetime"
        aria-label="A"
        value="2026-09-26T13:00:00.000Z"
        onChange={gap}
      />
    </TimeZoneProvider>,
  );
  await typeTime("A", "02:30");
  expect(gap).toHaveBeenLastCalledWith("2026-09-26T14:30:00.000Z"); // 03:30 NZDT
  const first = vi.fn();
  await screen.rerender(
    <TimeZoneProvider timeZone="Pacific/Auckland">
      {/* 2026-04-05 02:30 happens twice; the value is the first (NZDT, 13:30Z). */}
      <FieldInput
        type="datetime"
        aria-label="A"
        value="2026-04-04T13:30:00.000Z"
        onChange={first}
      />
    </TimeZoneProvider>,
  );
  await typeTime("A", "02:45");
  expect(first).toHaveBeenLastCalledWith("2026-04-04T13:45:00.000Z");
});

test("an empty date-time editor focuses its day picker; a link list names what +N hides", async () => {
  const screen = await render(
    <FieldCellEditor
      type="datetime"
      label="Visit"
      value={null}
      onCommit={() => {}}
      onCancel={() => {}}
    />,
  );
  await expect.poll(() => document.activeElement?.tagName).toBe("BUTTON");
  await screen.rerender(
    <FieldCellDisplay
      type="link"
      value={["A", "B", "C", "D"]
        .map((name) => ({
          id: name,
          label: `Record ${name}`,
          kind: "company",
        }))
        .concat([
          { id: "x", label: "Secret", kind: "company", state: "restricted" },
        ] as never)}
    />,
  );
  const more = document.querySelector('[data-slot="field-cell-more"]')!;
  expect(more.textContent).toContain("2 more: Record D, Restricted");
  expect(document.body.innerHTML).not.toContain("Secret");
  // A chip that opens nothing is not a tab stop itself, so its wrapper is (outside a grid).
  const first = screen
    .getByText("Record A")
    .element()
    .closest("[data-slot=inline-chip]")!;
  expect(first.parentElement!.getAttribute("tabindex")).toBe("0");
  // A link chip is the tab stop itself; a filtered URL renders a plain chip, so its wrapper is.
  await screen.rerender(
    <FieldCellDisplay
      type="link"
      value={[
        { id: "l", label: "Linked", kind: "company", href: "/c/l" },
        {
          id: "j",
          label: "Unsafe",
          kind: "company",
          href: "javascript:void(0)",
        },
      ]}
    />,
  );
  const linked = screen
    .getByText("Linked")
    .element()
    .closest("[data-slot=inline-chip]")!;
  await expect
    .poll(() => linked.parentElement!.hasAttribute("tabindex"))
    .toBe(false);
  const unsafe = screen
    .getByText("Unsafe")
    .element()
    .closest("[data-slot=inline-chip]")!;
  await expect
    .poll(() => unsafe.parentElement!.getAttribute("tabindex"))
    .toBe("0");
  // The host's provider changes what the chip renders; the wrapper follows both ways. One element
  // instance keeps the display itself from re-rendering: only the provider's readers update.
  const stable = (
    <FieldCellDisplay
      type="link"
      value={[{ id: "p", label: "Provided", kind: "company" }]}
    />
  );
  const wrapper = () =>
    screen.getByText("Provided").element().closest("[data-slot=inline-chip]")!
      .parentElement!;
  await screen.rerender(
    <InlineChipProvider value={{}}>{stable}</InlineChipProvider>,
  );
  await expect.poll(() => wrapper().getAttribute("tabindex")).toBe("0");
  await screen.rerender(
    <InlineChipProvider value={{ href: () => "/c/p" }}>
      {stable}
    </InlineChipProvider>,
  );
  await expect.poll(() => wrapper().hasAttribute("tabindex")).toBe(false);
  await screen.rerender(
    <InlineChipProvider value={{}}>{stable}</InlineChipProvider>,
  );
  await expect.poll(() => wrapper().getAttribute("tabindex")).toBe("0");
});

test("a linked name opens one window: its card, or without one its tooltip", async () => {
  const cell = (preview: React.ReactNode) => (
    <InlineChipProvider value={{ href: () => "/c/p", preview: () => preview }}>
      <FieldCellDisplay
        type="link"
        value={[{ kind: "contact", id: "p", label: "Asha Rao" }]}
      />
    </InlineChipProvider>
  );
  const card = () => document.querySelector('[data-slot="hover-card-content"]');
  const tooltip = () => document.querySelector('[data-slot="tooltip-content"]');
  const screen = await render(cell("Buyer, Lobby lights"));
  await userEvent.hover(screen.getByText("Asha Rao"));
  await expect.poll(card).not.toBeNull();
  await new Promise((resolve) => setTimeout(resolve, 700));
  expect(tooltip()).toBeNull();

  await userEvent.unhover(screen.getByText("Asha Rao"));
  await expect.poll(card).toBeNull();
  await screen.rerender(cell(null));
  await userEvent.hover(screen.getByText("Asha Rao"));
  await expect.poll(tooltip).not.toBeNull();
  expect(card()).toBeNull();
});

test("a link editor never names an unreachable target; a numeric editor focuses its field", async () => {
  const screen = await render(
    <FieldInput
      type="link"
      aria-label="Company"
      value={[
        {
          id: "c1",
          label: "Confidential acquisition",
          kind: "company",
          state: "restricted",
        },
      ]}
      onChange={() => {}}
    />,
  );
  expect(document.body.innerHTML).not.toContain("Confidential");
  await screen.rerender(
    <FieldCellEditor
      key="n"
      type="number"
      label="Qty"
      value={2}
      onCommit={() => {}}
      onCancel={() => {}}
    />,
  );
  await expect
    .poll(() => (document.activeElement as HTMLElement | null)?.tagName)
    .toBe("INPUT");
});

test("FieldCellEditor: the spreadsheet keys commit and move; Escape cancels; IME never commits", async () => {
  const onCommit = vi.fn();
  const onCancel = vi.fn();
  const editor = (key: string) => (
    <FieldCellEditor
      key={key}
      type="text"
      label="Name"
      value="Acme"
      onCommit={onCommit}
      onCancel={onCancel}
    />
  );
  const screen = await render(editor("enter"));
  await userEvent.keyboard("{Shift>}{Enter}{/Shift}");
  expect(onCommit).toHaveBeenLastCalledWith("Acme", "up");
  await screen.rerender(editor("tab"));
  await userEvent.keyboard("!{Tab}");
  expect(onCommit).toHaveBeenLastCalledWith("Acme!", "right");
  await screen.rerender(editor("shift-tab"));
  await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
  expect(onCommit).toHaveBeenLastCalledWith("Acme", "left");
  expect(onCommit).toHaveBeenCalledTimes(3);

  // A composing Enter (an IME candidate being chosen) neither commits nor moves.
  await screen.rerender(editor("ime"));
  const field = screen.getByRole("textbox", { name: "Name" }).element();
  field.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
      isComposing: true,
    }),
  );
  field.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Tab", bubbles: true, keyCode: 229 }),
  );
  expect(onCommit).toHaveBeenCalledTimes(3);
  await userEvent.keyboard("{Escape}");
  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(onCommit).toHaveBeenCalledTimes(3);
});

test("FieldCellEditor: a typed seed replaces a text or number value and opens a picker searching for it", async () => {
  const onCommit = vi.fn();
  const screen = await render(
    <FieldCellEditor
      type="text"
      label="Name"
      value="Acme"
      seed="Z"
      onCommit={onCommit}
      onCancel={() => {}}
    />,
  );
  await userEvent.keyboard("ed{Enter}");
  expect(onCommit).toHaveBeenLastCalledWith("Zed", "down");

  // A number's own parser reads the seed, so a leading minus is kept.
  await screen.rerender(
    <FieldCellEditor
      key="number"
      type="number"
      label="Qty"
      value={12}
      seed="-"
      onCommit={onCommit}
      onCancel={() => {}}
    />,
  );
  await userEvent.keyboard("5{Enter}");
  expect(onCommit).toHaveBeenLastCalledWith(-5, "down");

  await screen.rerender(
    <FieldCellEditor
      key="choice"
      type="single_choice"
      label="Status"
      value={null}
      seed="r"
      config={{ options: OPTIONS }}
      onCommit={onCommit}
      onCancel={() => {}}
    />,
  );
  const search = screen.getByRole("combobox", { name: "Search options" });
  await expect.element(search).toHaveValue("r");
  await expect
    .element(screen.getByRole("option", { name: "Requested" }))
    .toBeVisible();
  await expect
    .element(screen.getByRole("option", { name: "Sent" }))
    .not.toBeInTheDocument();
});

test("FieldCellEditor: a date-time opens its popup; Tab moves inside it, and a time entered with Enter commits and moves down", async () => {
  const onCommit = vi.fn();
  const onCancel = vi.fn();
  await render(
    <TimeZoneProvider timeZone="UTC">
      <FieldCellEditor
        type="datetime"
        label="Due"
        value="2026-10-24T09:30:00.000Z"
        onCommit={onCommit}
        onCancel={onCancel}
      />
    </TimeZoneProvider>,
  );
  // Open with the editor, focus on the chosen day.
  await vi.waitFor(() =>
    expect(document.activeElement?.hasAttribute("data-day")).toBe(true),
  );
  await userEvent.keyboard("{Tab}");
  expect(onCommit).not.toHaveBeenCalled();
  await vi.waitFor(() =>
    expect(
      document.activeElement?.closest('[data-slot="date-time-picker-time"]'),
    ).not.toBeNull(),
  );
  await userEvent.fill(document.activeElement as HTMLInputElement, "10:00");
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() =>
    expect(onCommit).toHaveBeenCalledWith("2026-10-24T10:00:00.000Z", "down"),
  );
  expect(onCancel).not.toHaveBeenCalled();
});

test("FieldCellEditor: a date-time's popup closed with nothing picked is a dismissal", async () => {
  const onCommit = vi.fn();
  const onCancel = vi.fn();
  await render(
    <FieldCellEditor
      type="datetime"
      label="Due"
      value="2026-10-24T09:30:00.000Z"
      onCommit={onCommit}
      onCancel={onCancel}
    />,
  );
  await vi.waitFor(() =>
    expect(document.activeElement?.hasAttribute("data-day")).toBe(true),
  );
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(onCancel).toHaveBeenCalledTimes(1));
  expect(onCommit).not.toHaveBeenCalled();
});

test("FieldCellEditor: Escape in a date-time keeps the day that was picked", async () => {
  const onCommit = vi.fn();
  const onCancel = vi.fn();
  await render(
    <TimeZoneProvider timeZone="UTC">
      <FieldCellEditor
        type="datetime"
        label="Due"
        value="2026-10-24T09:30:00.000Z"
        onCommit={onCommit}
        onCancel={onCancel}
      />
    </TimeZoneProvider>,
  );
  await vi.waitFor(() =>
    expect(document.activeElement?.hasAttribute("data-day")).toBe(true),
  );
  await userEvent.keyboard("{ArrowLeft}{Enter}{Escape}");
  await vi.waitFor(() =>
    expect(onCommit).toHaveBeenCalledWith(
      "2026-10-23T09:30:00.000Z",
      undefined,
    ),
  );
  expect(onCancel).not.toHaveBeenCalled();
});

test("FieldCellEditor: a date-time picked back to the same moment is a cancel on Escape", async () => {
  const onCommit = vi.fn();
  const onCancel = vi.fn();
  await render(
    <TimeZoneProvider timeZone="UTC">
      <FieldCellEditor
        type="datetime"
        label="Due"
        value="2026-10-24T09:30:00Z"
        onCommit={onCommit}
        onCancel={onCancel}
      />
    </TimeZoneProvider>,
  );
  await vi.waitFor(() =>
    expect(document.activeElement?.hasAttribute("data-day")).toBe(true),
  );
  await userEvent.keyboard("{ArrowLeft}{Enter}{ArrowRight}{Enter}{Escape}");
  await vi.waitFor(() => expect(onCancel).toHaveBeenCalledTimes(1));
  expect(onCommit).not.toHaveBeenCalled();
});

test("FieldCellEditor: a picker chosen with Enter moves down; IME never chooses; a number's Tab moves right", async () => {
  const onCommit = vi.fn();
  const screen = await render(
    <FieldCellEditor
      type="single_choice"
      label="Status"
      value={null}
      seed="se"
      config={{ options: OPTIONS }}
      onCommit={onCommit}
      onCancel={() => {}}
    />,
  );
  const search = screen.getByRole("combobox", { name: "Search options" });
  await expect.element(search).toHaveValue("se");
  await expect
    .element(screen.getByRole("option", { name: "Sent" }))
    .toBeVisible();
  // Typing goes on in the search field.
  await expect.element(search).toHaveFocus();
  await userEvent.keyboard("{ArrowDown}");
  await expect
    .element(screen.getByRole("option", { name: "Sent" }))
    .toHaveAttribute("data-highlighted");
  // A composing Enter over the highlighted option chooses nothing.
  search.element().dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
      isComposing: true,
    }),
  );
  expect(onCommit).not.toHaveBeenCalled();
  await userEvent.keyboard("{Enter}");
  expect(onCommit).toHaveBeenCalledWith("sent", "down");

  await screen.rerender(
    <FieldCellEditor
      key="percent"
      type="percent"
      label="Share"
      value={null}
      seed="5"
      onCommit={onCommit}
      onCancel={() => {}}
    />,
  );
  await userEvent.keyboard("0{Tab}");
  expect(onCommit).toHaveBeenLastCalledWith(0.5, "right");
});

test("in a grid: a typed key opens a picker searching for it, and one Escape leaves the cell", async () => {
  const rows = [{ id: "r1", status: "req" as string | null }];
  await render(
    <DataGrid
      aria-label="Requests"
      columns={[
        {
          key: "status",
          header: "Status",
          minWidth: 10,
          editable: {
            type: "custom",
            render: ({ row, value, seed, commit, cancel }) => (
              <FieldCellEditor
                type="single_choice"
                label="Status"
                value={row.status}
                seed={seed}
                config={{ options: OPTIONS }}
                onCommit={(_, move) => commit(value, move)}
                onCancel={cancel}
              />
            ),
          },
        },
      ]}
      data={rows}
      getRowId={(row) => row.id}
    />,
  );
  const cell = document.querySelector<HTMLElement>(
    '[data-grid-row="r1"][data-grid-key="status"]',
  )!;
  cell.focus();
  await userEvent.keyboard("c");
  const editor = () =>
    document.querySelector('[data-slot="field-cell-editor"]');
  const search = () =>
    document.querySelector<HTMLInputElement>(
      'input[aria-label="Search options"]',
    );
  await vi.waitFor(() => expect(search()?.value).toBe("c"));
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(editor()).toBeNull());
  expect(search()).toBeNull();
  await vi.waitFor(() =>
    expect(document.activeElement?.closest("[data-grid-row]")).toBe(cell),
  );
});

test("in a grid: Enter and F2 open every picker with its list, and long text with the caret at the end of its value", async () => {
  const rows = [{ id: "r1", status: "req" as string | null, notes: "First" }];
  const editor = (type: FieldType, key: "status" | "notes") => ({
    key,
    header: key,
    minWidth: 10,
    editable: {
      type: "custom" as const,
      render: ({
        row,
        value,
        seed,
        commit,
        cancel,
      }: {
        row: (typeof rows)[number];
        value: string;
        seed?: string;
        commit: (
          value: string,
          move?: "down" | "up" | "left" | "right",
        ) => void;
        cancel: () => void;
      }) => (
        <FieldCellEditor
          type={type}
          label={key}
          value={row[key]}
          seed={seed}
          config={{ options: OPTIONS }}
          onCommit={(_, move) => commit(value, move)}
          onCancel={cancel}
        />
      ),
    },
  });
  await render(
    <DataGrid
      aria-label="Requests"
      columns={[
        editor("single_choice", "status"),
        editor("long_text", "notes"),
      ]}
      selectionMode="cells"
      data={rows}
      getRowId={(row) => row.id}
    />,
  );
  const cell = (key: string) =>
    document.querySelector<HTMLElement>(
      `[data-grid-row="r1"][data-grid-key="${key}"]`,
    )!;
  const editing = () =>
    document.querySelector('[data-slot="field-cell-editor"]');
  for (const key of ["{Enter}", "{F2}"]) {
    cell("status").focus();
    await userEvent.keyboard(key);
    await vi.waitFor(() =>
      expect(document.querySelector('[role="listbox"]')).not.toBeNull(),
    );
    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() => expect(editing()).toBeNull());

    cell("notes").focus();
    await userEvent.keyboard(key);
    await vi.waitFor(() =>
      expect(
        document.activeElement?.closest(
          '[data-slot="popover-content"] [data-slot="text-edit"]',
        ),
      ).not.toBeNull(),
    );
    // The caret sits at the end of the value, nothing selected: typing goes on from it.
    await userEvent.keyboard(" more");
    await vi.waitFor(() =>
      expect(
        document.querySelector<HTMLElement>(
          '[data-slot="popover-content"] [contenteditable="true"]',
        )?.textContent,
      ).toBe("First more"),
    );
    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() => expect(editing()).toBeNull());
  }
});

test("in a grid: typing on a cell of any type opens its editor holding every typed key, in place of the value", async () => {
  const commits: [string, FieldValue][] = [];
  const rows = [
    { id: "r1", name: "Acme", notes: "note 30", due: "2026-10-24" as string },
  ];
  const column = (type: FieldType, key: "name" | "notes" | "due") => ({
    key,
    header: key,
    minWidth: 10,
    editable: {
      type: "custom" as const,
      render: ({
        row,
        seed,
        cancel,
      }: {
        row: (typeof rows)[number];
        seed?: string;
        cancel: () => void;
      }) => (
        <FieldCellEditor
          type={type}
          label={key}
          value={row[key]}
          seed={seed}
          onCommit={(next) => {
            commits.push([key, next]);
            cancel();
          }}
          onCancel={cancel}
        />
      ),
    },
  });
  await render(
    <DataGrid
      aria-label="Requests"
      columns={[
        column("text", "name"),
        column("long_text", "notes"),
        column("date", "due"),
      ]}
      data={rows}
      getRowId={(row) => row.id}
    />,
  );
  const cell = (key: string) =>
    document.querySelector<HTMLElement>(
      `[data-grid-row="r1"][data-grid-key="${key}"]`,
    )!;
  const editing = () =>
    document.querySelector('[data-slot="field-cell-editor"]');

  cell("name").focus();
  await userEvent.keyboard("xyz{Enter}");
  await vi.waitFor(() => expect(commits.at(-1)).toEqual(["name", "xyz"]));
  // Each committed editor closes, and hands focus back to its cell, after the commit: wait for
  // that before the next cell takes keys, or the late hand-back pulls focus from the next editor.
  await vi.waitFor(() => expect(editing()).toBeNull());
  await expect.element(cell("name")).toHaveFocus();

  // Long text: the first key is the document, and the next keys follow it (not before it).
  cell("notes").focus();
  await userEvent.keyboard("xyz");
  const text = () =>
    document.querySelector<HTMLElement>(
      '[data-slot="popover-content"] [contenteditable="true"]',
    )?.textContent;
  await vi.waitFor(() => expect(text()).toBe("xyz"));
  await userEvent.keyboard("{Control>}{Enter}{/Control}");
  await vi.waitFor(() => expect(commits.at(-1)).toEqual(["notes", "xyz"]));
  await vi.waitFor(() => expect(editing()).toBeNull());

  // A key Markdown reads as structure is the character typed: "#" is not a heading.
  cell("notes").focus();
  await userEvent.keyboard("#");
  await vi.waitFor(() => expect(text()).toBe("#"));
  expect(
    document.querySelector(
      '[data-slot="popover-content"] [contenteditable="true"] h1',
    ),
  ).toBeNull();
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(editing()).toBeNull());

  // A date opens a field that takes the typed date, starting from the key.
  cell("due").focus();
  await userEvent.keyboard("1");
  const dateField = () =>
    document.querySelector<HTMLInputElement>(
      '[data-slot="field-cell-editor"] input[aria-label="due"]',
    );
  await vi.waitFor(() => expect(dateField()?.value).toBe("1"));
  await expect.element(dateField()!).toHaveFocus();
  // The test browser's locale (en-US) writes the month first.
  await userEvent.keyboard("2/5/2026{Enter}");
  await vi.waitFor(() => expect(commits.at(-1)).toEqual(["due", "2026-12-05"]));
  await vi.waitFor(() => expect(editing()).toBeNull());
  await expect.element(cell("due")).toHaveFocus();

  // A date that isn't one stays open, marked invalid; Escape leaves the value as it was.
  cell("due").focus();
  await userEvent.keyboard("q");
  await vi.waitFor(() => expect(dateField()?.value).toBe("q"));
  await expect.element(dateField()!).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() =>
    expect(dateField()?.getAttribute("aria-invalid")).toBe("true"),
  );
  await userEvent.keyboard("{Escape}");
  await vi.waitFor(() => expect(editing()).toBeNull());
  expect(commits).toHaveLength(3);

  // Month names, with or without a year.
  cell("due").focus();
  await userEvent.keyboard("mar 12, 2027{Enter}");
  await vi.waitFor(() => expect(commits.at(-1)).toEqual(["due", "2027-03-12"]));
});

test("in a grid: Tab leaves from a cell holding link chips, and the chips are reached from the cell", async () => {
  const targets = [
    {
      id: "c1",
      kind: "company",
      label: "Greenfield Campus Authority",
      href: "/c/1",
    },
    { id: "c2", kind: "company", label: "Lumen Build", href: "/c/2" },
  ];
  const rows = [
    { id: "r1", links: targets },
    { id: "r2", links: targets },
  ];
  const screen = await render(
    <>
      <DataGrid
        aria-label="Requests"
        columns={[
          {
            key: "links",
            header: "Company",
            minWidth: 10,
            render: (row) => <FieldCellDisplay type="link" value={row.links} />,
          },
        ]}
        data={rows}
        getRowId={(row) => row.id}
      />
      <button type="button">After the grid</button>
    </>,
  );
  const cell = document.querySelector<HTMLElement>(
    '[data-grid-row="r1"][data-grid-key="links"]',
  )!;
  // Every chip is out of the tab order: the grid is one tab stop.
  await vi.waitFor(() => {
    const chips = document.querySelectorAll<HTMLElement>(
      '[data-slot="data-grid-cell"] a[href]',
    );
    expect(chips.length).toBe(4);
    for (const chip of chips) expect(chip.tabIndex).toBe(-1);
  });
  cell.focus();
  await userEvent.keyboard("{Tab}");
  await expect
    .element(screen.getByRole("button", { name: "After the grid" }))
    .toHaveFocus();
  await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
  await vi.waitFor(() => expect(document.activeElement).toBe(cell));

  // Enter moves into the cell's first chip (its name shows as it takes focus), arrows step
  // through the chips, Escape returns to the cell.
  await userEvent.keyboard("{Enter}");
  await vi.waitFor(() =>
    expect(document.activeElement?.textContent).toContain(
      "Greenfield Campus Authority",
    ),
  );
  await userEvent.keyboard("{ArrowRight}");
  expect(document.activeElement?.textContent).toContain("Lumen Build");
  await userEvent.keyboard("{Escape}");
  expect(document.activeElement).toBe(cell);
});

test("in a grid: Alt+Enter reaches an editable cell's link chips, and Enter on one follows it", async () => {
  const targets = [
    { id: "c1", kind: "company", label: "Greenfield", href: "/c/1" },
    { id: "c2", kind: "company", label: "Lumen", href: "/c/2" },
  ];
  const followed: string[] = [];
  const follow = (event: MouseEvent) => {
    const link = (event.target as Element).closest("a[href]");
    if (!link) return;
    event.preventDefault();
    followed.push(link.getAttribute("href")!);
  };
  document.addEventListener("click", follow, true);
  try {
    await render(
      <DataGrid
        aria-label="Requests"
        columns={[
          { key: "name", header: "Name", minWidth: 10 },
          {
            key: "links",
            header: "Company",
            minWidth: 10,
            render: (row) => <FieldCellDisplay type="link" value={row.links} />,
            editable: {
              type: "custom",
              render: ({ cancel }) => (
                <input aria-label="Company editor" onBlur={cancel} />
              ),
            },
          },
        ]}
        data={[{ id: "r1", name: "One", links: targets }]}
        getRowId={(row) => row.id}
      />,
    );
    const cell = document.querySelector<HTMLElement>(
      '[data-grid-row="r1"][data-grid-key="links"]',
    )!;
    await vi.waitFor(() =>
      expect(cell.querySelector<HTMLElement>("a[href]")?.tabIndex).toBe(-1),
    );
    cell.focus();
    await userEvent.keyboard("{Alt>}{Enter}{/Alt}");
    await vi.waitFor(() =>
      expect(document.activeElement?.textContent).toContain("Greenfield"),
    );
    await userEvent.keyboard("{ArrowRight}");
    expect(document.activeElement?.textContent).toContain("Lumen");
    await userEvent.keyboard("{Enter}");
    await vi.waitFor(() => expect(followed).toEqual(["/c/2"]));
    expect(
      document.querySelector('input[aria-label="Company editor"]'),
    ).toBeNull();
    await userEvent.keyboard("{Escape}");
    expect(document.activeElement).toBe(cell);
  } finally {
    document.removeEventListener("click", follow, true);
  }
});

test('FieldCellEditor: a typed "today" is the day in the reader\'s time zone', async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-10-26T01:00:00Z") });
  try {
    const onCommit = vi.fn();
    await render(
      <TimeZoneProvider timeZone="America/Los_Angeles">
        <FieldCellEditor
          type="date"
          label="Due"
          value={null}
          seed="t"
          onCommit={onCommit}
          onCancel={() => {}}
        />
      </TimeZoneProvider>,
    );
    await userEvent.keyboard("oday{Enter}");
    expect(onCommit).toHaveBeenLastCalledWith("2026-10-25", "down");
  } finally {
    vi.useRealTimers();
  }
});

test("in a grid: @ in a long-text cell opens the mention menu, and choosing a person inserts the chip with the popover still open", async () => {
  const commits: FieldValue[] = [];
  const config: FieldConfig = {
    mentions: {
      kinds: [{ id: "user", noun: "Person", plural: "People", order: 0 }],
      search: async () => [{ kind: "user", id: "u1", label: "Asha Rao" }],
    },
  };
  await render(
    <DataGrid
      aria-label="Requests"
      columns={[
        {
          key: "notes",
          header: "Notes",
          minWidth: 10,
          editable: {
            type: "custom",
            render: ({ row, seed, cancel }) => (
              <FieldCellEditor
                type="long_text"
                label="Notes"
                value={row.notes}
                seed={seed}
                config={config}
                onCommit={(next) => {
                  commits.push(next);
                  cancel();
                }}
                onCancel={cancel}
              />
            ),
          },
        },
      ]}
      data={[{ id: "r1", notes: "" }]}
      getRowId={(row) => row.id}
    />,
  );
  const cell = document.querySelector<HTMLElement>(
    '[data-grid-row="r1"][data-grid-key="notes"]',
  )!;
  cell.focus();
  await userEvent.keyboard("{Enter}");
  const editor = () =>
    document.querySelector<HTMLElement>(
      '[data-slot="popover-content"] [contenteditable="true"]',
    );
  await vi.waitFor(() =>
    expect(
      document.activeElement?.closest('[data-slot="popover-content"]'),
    ).not.toBeNull(),
  );
  await userEvent.keyboard("Hi @");
  const menu = () =>
    document.querySelector<HTMLElement>(
      '[data-slot="suggestion-menu"][data-menu="text-edit-mention"]',
    );
  await vi.waitFor(() => expect(menu()?.textContent).toContain("Asha Rao"));
  // The menu is portalled outside the cell's popover: choosing in it is not an outside press.
  await userEvent.click(
    [...menu()!.querySelectorAll<HTMLElement>('[role="option"]')].find((o) =>
      o.textContent?.includes("Asha Rao"),
    )!,
  );
  await vi.waitFor(() =>
    expect(
      editor()?.querySelector('[data-slot="inline-chip"]')?.textContent,
    ).toContain("Asha Rao"),
  );
  expect(commits).toHaveLength(0);
  expect(editor()).not.toBeNull();
  await userEvent.keyboard("{Control>}{Enter}{/Control}");
  await vi.waitFor(() => expect(commits).toHaveLength(1));
  expect(String(commits[0])).toContain("mention://user/u1");
});

/* ---- FieldProperty (Regent POL-30) ---------------------------------------------------------- */

function Property(props: Partial<React.ComponentProps<typeof FieldProperty>>) {
  return (
    <PropertyList variant="inline" aria-label="Fields">
      <FieldProperty label="Stage" type="text" value="Open" {...props} />
    </PropertyList>
  );
}

test("FieldProperty: the grid's value in a property row; a click opens the cell editor, Enter saves", async () => {
  const onSave = vi.fn(() => Promise.resolve());
  const screen = await render(<Property onSave={onSave} />);
  const row = screen.container.querySelector('[data-slot="field-property"]')!;
  expect(row.querySelector('[data-slot="property-label"]')?.textContent).toBe(
    "Stage",
  );
  await userEvent.click(screen.getByText("Open"));
  const field = screen.getByRole("textbox", { name: "Stage" });
  await expect.element(field).toHaveFocus();
  await userEvent.keyboard("{End} won{Enter}");
  expect(onSave).toHaveBeenCalledWith("Open won");
});

test("FieldProperty: a typed character opens the editor from it (type-to-edit)", async () => {
  const onSave = vi.fn(() => Promise.resolve());
  const screen = await render(<Property onSave={onSave} />);
  const display = screen.container.querySelector<HTMLElement>(
    '[data-slot="editable-cell-display"]',
  )!;
  display.focus();
  await userEvent.keyboard("W");
  const field = screen.getByRole("textbox", { name: "Stage" });
  await expect.element(field).toHaveValue("W");
});

test("FieldProperty: readOnlyHint opens on a double-click or Enter, never on a click", async () => {
  const onSave = vi.fn(() => Promise.resolve());
  const screen = await render(<Property onSave={onSave} readOnlyHint />);
  const field = screen.getByRole("textbox", { name: "Stage" });
  await userEvent.click(screen.getByText("Open"));
  await expect.element(field).not.toBeInTheDocument();
  await userEvent.dblClick(screen.getByText("Open"));
  await expect.element(field).toHaveFocus();
  await userEvent.keyboard("{Escape}");
  await expect.element(field).not.toBeInTheDocument();
  screen.container
    .querySelector<HTMLElement>('[data-slot="editable-cell-display"]')!
    .focus();
  await userEvent.keyboard("{Enter}");
  await expect.element(field).toHaveFocus();
});

const MARK = { label: "Filled by Asha Rao", content: <span>A</span> };

const markNode = () =>
  document.querySelector<HTMLElement>('[data-slot="field-cell-mark"]');

const tooltipText = () =>
  document.querySelector('[data-slot="tooltip-content"]')?.textContent;

/** Whether a point `dx`,`dy` from the mark's centre lands on the mark. */
function hitsMark(dx: number, dy: number) {
  const box = markNode()!.getBoundingClientRect();
  const at = document.elementFromPoint(
    box.left + box.width / 2 + dx,
    box.top + box.height / 2 + dy,
  );
  return at === markNode();
}

function MarkedGrid({ onOpen }: { onOpen?: () => void }) {
  const editor = {
    type: "custom" as const,
    render: () => <input aria-label="Quantity" autoFocus />,
  };
  return (
    <DataGrid
      aria-label="Lines"
      columns={[
        {
          key: "qty",
          header: "Quantity",
          minWidth: 10,
          editable: editor,
          render: (row: MarkedRow) => (
            <FieldCellDisplay type="number" value={row.qty} mark={MARK} />
          ),
        },
        {
          key: "site",
          header: "Site",
          minWidth: 10,
          render: (row: MarkedRow) => (
            <FieldCellDisplay
              type="url"
              value={row.site}
              mark={{ ...MARK, side: "start" }}
            />
          ),
        },
        { key: "unit", header: "Unit", minWidth: 10 },
      ]}
      data={[{ id: "r1", qty: 184, site: "https://example.com", unit: "m" }]}
      getRowId={(row) => row.id}
      onCellCommit={onOpen}
    />
  );
}

interface MarkedRow {
  id: string;
  qty: number;
  site: string;
  unit: string;
}

const gridCell = (key: string) =>
  document.querySelector<HTMLElement>(
    `[data-slot="data-grid-cell"][data-grid-key="${key}"]`,
  )!;

test("a mark in a grid is no tab stop: on an editable cell Alt+Enter reaches it, and Escape and the arrows carry on", async () => {
  await render(<MarkedGrid />);
  const cell = gridCell("qty");
  const mark = cell.querySelector<HTMLElement>(
    '[data-slot="field-cell-mark"]',
  )!;
  expect(mark.tabIndex).toBe(-1);
  cell.focus();
  await userEvent.keyboard("{Alt>}{Enter}{/Alt}");
  await expect.poll(() => document.activeElement).toBe(mark);
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => document.activeElement).toBe(cell);
  await userEvent.keyboard("{ArrowRight}");
  await expect.poll(() => document.activeElement).toBe(gridCell("site"));
});

test("a press on a mark in an editable cell shows its name and never opens the editor", async () => {
  await render(<MarkedGrid />);
  const mark = gridCell("qty").querySelector<HTMLElement>(
    '[data-slot="field-cell-mark"]',
  )!;
  await userEvent.click(mark);
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(document.querySelector('input[aria-label="Quantity"]')).toBeNull();
  mark.dispatchEvent(
    new PointerEvent("pointerdown", { bubbles: true, pointerType: "touch" }),
  );
  mark.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(document.querySelector('input[aria-label="Quantity"]')).toBeNull();
});

test("FieldProperty: a mark on an editable value sits beside the edit button: a tab stop, its whole target, its own press", async () => {
  injectCompiledCss();
  const onSave = vi.fn();
  // Rows above and below, as in a panel: the target is whole there, and no neighbour covers it.
  const property = (value: string | null) => (
    <PropertyList variant="panel" aria-label="Fields">
      <FieldProperty label="Name" type="text" value="Lobby" onSave={onSave} />
      <FieldProperty
        label="Stage"
        type="text"
        value={value}
        mark={MARK}
        onSave={onSave}
      />
      <FieldProperty label="Place" type="text" value="Hall" onSave={onSave} />
    </PropertyList>
  );
  const screen = await render(property("Open"));
  const display = [
    ...screen.container.querySelectorAll<HTMLElement>(
      '[data-slot="editable-cell-display"]',
    ),
  ][1]!;
  expect(display.contains(markNode())).toBe(false);
  expect(display.nextElementSibling).toBe(markNode());
  // Before the tooltip opens over it. The value's clipped line no longer cuts the target.
  for (const [dx, dy] of [
    [-11, -11],
    [11, -11],
    [-11, 11],
    [11, 11],
  ] as const)
    expect(hitsMark(dx, dy)).toBe(true);
  display.focus();
  await userEvent.tab();
  expect(document.activeElement).toBe(markNode());
  await expect.poll(tooltipText).toBe("Filled by Asha Rao");
  await userEvent.click(markNode()!);
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(document.querySelector("input")).toBeNull();

  // Gone while the value edits; none on an empty value.
  await userEvent.click(screen.getByText("Open"));
  await expect.poll(markNode).toBeNull();
  await userEvent.keyboard("{Escape}");
  await screen.rerender(property(null));
  await expect.poll(() => document.querySelector("input")).toBeNull();
  expect(markNode()).toBeNull();
});

test("FieldProperty: a rejected save rolls back the value", async () => {
  const onSave = vi.fn(() => Promise.reject(new Error("no")));
  const screen = await render(
    <Property onSave={onSave} saveErrorToast={false} />,
  );
  await userEvent.click(screen.getByText("Open"));
  await userEvent.keyboard("{End}!{Enter}");
  await vi.waitFor(() =>
    expect(
      screen.container.querySelector('[data-slot="field-property"] dd')
        ?.textContent,
    ).toContain("Open"),
  );
  expect(
    screen.container.querySelector('[data-slot="field-property"] dd')
      ?.textContent,
  ).not.toContain("Open!");
});

test("FieldProperty: read-only types and readOnly never edit; empty reads Empty; conflict says so", async () => {
  const screen = await render(
    <PropertyList aria-label="Fields">
      <FieldProperty
        label="Created"
        type="created_at"
        value="2026-10-01T10:00:00Z"
        onSave={() => {}}
      />
      <FieldProperty label="Notes" type="text" value={null} readOnly />
      <FieldProperty
        label="Site"
        type="url"
        value="https://example.com"
        onSave={() => {}}
        conflict
      />
    </PropertyList>,
  );
  const rows = screen.container.querySelectorAll<HTMLElement>(
    '[data-slot="field-property"]',
  );
  expect(rows[0]!.hasAttribute("data-read-only")).toBe(true);
  expect(rows[0]!.querySelector('[data-slot="editable-cell"]')).toBeNull();
  expect(rows[1]!.textContent).toContain("Empty");
  expect(rows[1]!.querySelector('[data-slot="editable-cell"]')).toBeNull();
  expect(
    rows[2]!.querySelector('[data-slot="field-property-conflict"]')
      ?.textContent,
  ).toBe("Someone changed this field.");
});

test("FieldProperty: a checkbox toggles in place, named by its field, and rolls back on a failed save", async () => {
  let fail = false;
  const onSave = vi.fn(() =>
    fail ? Promise.reject(new Error("no")) : Promise.resolve(),
  );
  function Box() {
    const [value, setValue] = React.useState<FieldValue>(false);
    return (
      <PropertyList aria-label="Fields">
        <FieldProperty
          label="Paid"
          type="checkbox"
          value={value}
          saveErrorToast={false}
          onSave={async (next) => {
            await onSave();
            setValue(next);
          }}
        />
      </PropertyList>
    );
  }
  const screen = await render(<Box />);
  const box = screen.getByRole("checkbox", { name: "Paid" });
  // This lane compiles no CSS (the 16px box has no size here): click the element itself.
  (box.element() as HTMLElement).click();
  await expect.element(box).toHaveAttribute("aria-checked", "true");
  expect(
    screen.container.querySelector('[data-slot="editable-cell"]'),
  ).toBeNull();
  fail = true;
  (box.element() as HTMLElement).click();
  await vi.waitFor(() =>
    expect(box.element().getAttribute("aria-checked")).toBe("true"),
  );
});

test("FieldProperty: a linked value (a URL) stays a link; the Edit pencil beside it opens the editor", async () => {
  const onSave = vi.fn(() => Promise.resolve());
  const screen = await render(
    <PropertyList aria-label="Fields">
      <FieldProperty
        label="Site"
        type="url"
        value="https://example.com"
        onSave={onSave}
      />
    </PropertyList>,
  );
  const link = screen.getByRole("link", { name: "example.com" });
  await expect.element(link).toBeInTheDocument();
  expect(link.element().closest('[role="button"]')).toBeNull();
  (
    screen.getByRole("button", { name: "Edit Site" }).element() as HTMLElement
  ).click();
  const field = screen.getByRole("textbox", { name: "Site" });
  await expect.element(field).toHaveFocus();
  await userEvent.fill(field, "https://vegastack.com");
  await userEvent.keyboard("{Enter}");
  expect(onSave).toHaveBeenCalledWith("https://vegastack.com");
});

test("FieldProperty: the same person picked again (keys in another order) saves nothing", async () => {
  const onSave = vi.fn(() => Promise.resolve());
  const screen = await render(
    <PropertyList aria-label="Fields">
      <FieldProperty
        label="Owner"
        type="person"
        value={{ name: "Asha", id: "u1" } as unknown as FieldValue}
        config={{ people: [{ id: "u1", name: "Asha" }] }}
        onSave={onSave}
      />
    </PropertyList>,
  );
  await userEvent.click(screen.getByText("Asha"));
  const option = await vi.waitFor(() => {
    const el = document.querySelector<HTMLElement>('[role="option"]');
    if (!el) throw new Error("no option");
    return el;
  });
  option.click();
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(onSave).not.toHaveBeenCalled();
});

test("FieldProperty: a file field shows its files and never edits", async () => {
  const screen = await render(
    <PropertyList aria-label="Fields">
      <FieldProperty
        label="Drawings"
        type="file"
        value={[{ id: "f1", name: "plan.pdf" }]}
        onSave={() => {}}
      />
    </PropertyList>,
  );
  const row = screen.container.querySelector('[data-slot="field-property"]')!;
  expect(row.hasAttribute("data-read-only")).toBe(true);
  expect(row.querySelector('[data-slot="field-property-edit"]')).toBeNull();
});

test("FieldProperty: managed focus — no tab stops of its own; a host opens the editor through `editing`", async () => {
  function Host() {
    const [editing, setEditing] = React.useState(false);
    return (
      <>
        <button type="button" onClick={() => setEditing(true)}>
          Open
        </button>
        <PropertyList aria-label="Fields">
          <FieldProperty
            label="Site"
            type="url"
            value="https://example.com"
            onSave={() => {}}
            focusMode="managed"
            editing={editing}
            onEditingChange={setEditing}
          />
          <FieldProperty
            label="Paid"
            type="checkbox"
            value={false}
            onSave={() => {}}
            focusMode="managed"
          />
        </PropertyList>
      </>
    );
  }
  const screen = await render(<Host />);
  const link = screen.getByRole("link", { name: "example.com" });
  expect(link.element().getAttribute("tabindex")).toBe("-1");
  expect(
    screen
      .getByRole("button", { name: "Edit Site" })
      .element()
      .getAttribute("tabindex"),
  ).toBe("-1");
  expect(
    screen
      .getByRole("checkbox", { name: "Paid" })
      .element()
      .getAttribute("tabindex"),
  ).toBe("-1");
  (
    screen.getByRole("button", { name: "Open" }).element() as HTMLElement
  ).click();
  await expect
    .element(screen.getByRole("textbox", { name: "Site" }))
    .toHaveFocus();
});

test("FieldProperty: long text edits in place (no popover) and commits when focus leaves", async () => {
  const onSave = vi.fn((_next: FieldValue) => Promise.resolve());
  const screen = await render(
    <>
      <PropertyList aria-label="Fields">
        <FieldProperty
          label="Notes"
          type="long_text"
          value="First line"
          onSave={onSave}
        />
      </PropertyList>
      <button type="button">Elsewhere</button>
    </>,
  );
  await userEvent.click(screen.getByText("First line"));
  const editor = await vi.waitFor(() => {
    const el = screen.container.querySelector<HTMLElement>(
      '[data-slot="field-property-long-text"] .ProseMirror',
    );
    if (!el) throw new Error("no editor");
    return el;
  });
  expect(document.querySelector('[data-slot="popover-content"]')).toBeNull();
  editor.focus();
  await userEvent.keyboard("{Control>}{End}{/Control} more");
  await userEvent.click(screen.getByRole("button", { name: "Elsewhere" }));
  await vi.waitFor(() => expect(onSave).toHaveBeenCalled());
  expect(onSave.mock.calls[0]![0]).toContain("more");
});

test("FieldProperty: Enter commits and keeps focus on the value; Tab commits and moves to the next row", async () => {
  const onSave = vi.fn((_next: FieldValue) => Promise.resolve());
  const screen = await render(
    <PropertyList aria-label="Fields">
      <FieldProperty label="Name" type="text" value="Alpha" onSave={onSave} />
      <FieldProperty label="Code" type="text" value="B-2" onSave={onSave} />
    </PropertyList>,
  );
  const displays = () =>
    screen.container.querySelectorAll<HTMLElement>(
      '[data-slot="editable-cell-display"]',
    );
  await userEvent.click(screen.getByText("Alpha"));
  await userEvent.keyboard("{End}!{Enter}");
  await vi.waitFor(() => expect(document.activeElement).toBe(displays()[0]));
  await userEvent.keyboard("{Enter}");
  await expect
    .element(screen.getByRole("textbox", { name: "Name" }))
    .toHaveFocus();
  await userEvent.keyboard("{Tab}");
  await vi.waitFor(() => expect(document.activeElement).toBe(displays()[1]));
});

test("FieldProperty: long text — Escape reverts; a typed character's edit is saved when focus leaves", async () => {
  const onSave = vi.fn((_next: FieldValue) => Promise.resolve());
  const screen = await render(
    <>
      <PropertyList aria-label="Fields">
        <FieldProperty
          label="Notes"
          type="long_text"
          value="First line"
          onSave={onSave}
        />
      </PropertyList>
      <button type="button">Elsewhere</button>
    </>,
  );
  const editor = async () =>
    vi.waitFor(() => {
      const el = screen.container.querySelector<HTMLElement>(
        '[data-slot="field-property-long-text"] .ProseMirror',
      );
      if (!el) throw new Error("no editor");
      return el;
    });
  await userEvent.click(screen.getByText("First line"));
  (await editor()).focus();
  await userEvent.keyboard(" changed{Escape}");
  await vi.waitFor(() =>
    expect(
      screen.container.querySelector('[data-slot="field-property-long-text"]'),
    ).toBeNull(),
  );
  expect(onSave).not.toHaveBeenCalled();
  // Type-to-edit: "W" replaces the value, and leaving saves it.
  const display = screen.container.querySelector<HTMLElement>(
    '[data-slot="editable-cell-display"]',
  )!;
  display.focus();
  await userEvent.keyboard("W");
  await editor();
  await userEvent.click(screen.getByRole("button", { name: "Elsewhere" }));
  await vi.waitFor(() => expect(onSave).toHaveBeenCalled());
  expect(String(onSave.mock.calls[0]![0])).toContain("W");
});

test("FieldProperty: Tab out of a linked value's editor goes on to the next control", async () => {
  const screen = await render(
    <>
      <PropertyList aria-label="Fields">
        <FieldProperty
          label="Site"
          type="url"
          value="https://example.com"
          onSave={() => Promise.resolve()}
        />
      </PropertyList>
      <button type="button">After</button>
    </>,
  );
  (
    screen.getByRole("button", { name: "Edit Site" }).element() as HTMLElement
  ).click();
  await expect
    .element(screen.getByRole("textbox", { name: "Site" }))
    .toHaveFocus();
  await userEvent.keyboard("{Tab}");
  await expect
    .element(screen.getByRole("button", { name: "After" }))
    .toHaveFocus();
});

test("FieldProperty: an older save settling late never overrides a newer one", async () => {
  const resolvers: (() => void)[] = [];
  const onSave = vi.fn(
    () => new Promise<void>((resolve) => resolvers.push(resolve)),
  );
  const screen = await render(
    <PropertyList aria-label="Fields">
      <FieldProperty
        label="Paid"
        type="checkbox"
        value={false}
        onSave={onSave}
      />
    </PropertyList>,
  );
  const box = screen.getByRole("checkbox", { name: "Paid" });
  (box.element() as HTMLElement).click(); // → true (pending)
  await expect.element(box).toHaveAttribute("aria-checked", "true");
  (box.element() as HTMLElement).click(); // → false (pending, newer)
  await expect.element(box).toHaveAttribute("aria-checked", "false");
  resolvers[0]!(); // the older save settles: the newer pending value stays shown
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(box.element().getAttribute("aria-checked")).toBe("false");
  expect(onSave).toHaveBeenCalledTimes(2);
});

test("FieldProperty: a synchronous save after a pending one supersedes it", async () => {
  let rejectFirst!: (error: unknown) => void;
  let calls = 0;
  const onSave = vi.fn(() => {
    calls++;
    if (calls === 1)
      return new Promise<void>((_resolve, reject) => {
        rejectFirst = reject;
      });
    return undefined;
  });
  const screen = await render(
    <PropertyList aria-label="Fields">
      <FieldProperty
        label="Paid"
        type="checkbox"
        value={false}
        onSave={onSave}
        saveErrorToast={false}
      />
    </PropertyList>,
  );
  const box = screen.getByRole("checkbox", { name: "Paid" });
  (box.element() as HTMLElement).click(); // async → true (pending)
  await expect.element(box).toHaveAttribute("aria-checked", "true");
  (box.element() as HTMLElement).click(); // sync: no pending value; shows the persisted value
  await expect.element(box).toHaveAttribute("aria-checked", "false");
  rejectFirst(new Error("late"));
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(box.element().getAttribute("aria-checked")).toBe("false");
  expect(document.body.textContent).not.toContain("Couldn't save Paid");
});

test("FieldProperty: an editable long text at rest reads as the grid's display — escapes undone, mentions by name", async () => {
  const markdown = "\\# 2 for [@Asha Rao](mention://user/u1)\nCall first.";
  const screen = await render(
    <PropertyList aria-label="Fields">
      <FieldProperty
        label="Notes"
        type="long_text"
        value={markdown}
        onSave={() => {}}
      />
      <FieldProperty label="Brief" type="long_text" value={markdown} readOnly />
    </PropertyList>,
  );
  const grid = await render(
    <FieldCellDisplay type="long_text" value={markdown} />,
  );
  const shown = grid.container.textContent;
  expect(shown).toBe("# 2 for Asha Rao");
  const values = screen.container.querySelectorAll(
    '[data-slot="property-value"]',
  );
  for (const value of values) {
    expect(value.textContent).toBe(shown);
    expect(value.textContent).not.toContain("mention://");
  }
  // Only the editor shows the source.
  await userEvent.click(screen.getByText("# 2 for Asha Rao").first());
  await vi.waitFor(() =>
    expect(
      screen.container.querySelector('[data-slot="field-property-long-text"]'),
    ).not.toBeNull(),
  );
});

test('FieldCellEditor variant="cell": text is one wrapping paragraph that commits null when emptied', async () => {
  const onCommit = vi.fn();
  const screen = await render(
    <FieldCellEditor
      type="text"
      label="Name"
      value="Acme"
      variant="cell"
      onCommit={onCommit}
      onCancel={() => {}}
    />,
  );
  const field = screen.getByRole("textbox", { name: "Name" });
  expect(field.element().tagName).toBe("TEXTAREA");
  await expect.element(field).toHaveFocus();
  // The caret is after the value; a typed Enter commits and moves down (never a second line).
  // Newlines (a paste) become spaces; Shift+Enter commits and moves up, never a second line.
  await field.fill("Acme and\nSons");
  expect((field.element() as HTMLTextAreaElement).value).toBe("Acme and Sons");
  await userEvent.keyboard("{Shift>}{Enter}{/Shift}");
  expect(onCommit).toHaveBeenCalledWith("Acme and Sons", "up");

  const emptied = vi.fn();
  await screen.rerender(
    <FieldCellEditor
      key="empty"
      type="text"
      label="Name"
      value="Acme"
      variant="cell"
      onCommit={emptied}
      onCancel={() => {}}
    />,
  );
  await userEvent.keyboard("{Backspace>4/}{Tab}");
  expect(emptied).toHaveBeenCalledWith(null, "right");

  // Type-to-edit: the key that opened the editor replaces the value.
  const seeded = vi.fn();
  await screen.rerender(
    <FieldCellEditor
      key="seed"
      type="text"
      label="Name"
      value="Acme"
      seed="Z"
      variant="cell"
      onCommit={seeded}
      onCancel={() => {}}
    />,
  );
  await userEvent.keyboard("ed{Enter}");
  expect(seeded).toHaveBeenCalledWith("Zed", "down");
});

test('FieldCellEditor variant="cell": a number is typed as written, steps by 1, and cancels on an unreadable draft', async () => {
  const onCommit = vi.fn();
  const onCancel = vi.fn();
  const screen = await render(
    <FieldCellEditor
      type="number"
      label="Qty"
      value={2026}
      variant="cell"
      onCommit={onCommit}
      onCancel={onCancel}
    />,
  );
  const field = screen.getByRole("textbox", { name: "Qty" });
  await expect.element(field).toHaveFocus();
  // No digit grouping, no steppers.
  expect((field.element() as HTMLInputElement).value).toBe("2026");
  expect(screen.container.querySelector('[data-slot^="number-field-"]')).toBe(
    null,
  );
  await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowDown}");
  expect((field.element() as HTMLInputElement).value).toBe("2027");
  // Letters stay as typed and are never dropped from an amount; "1." is a step on the way to a
  // number and commits as 1.
  await field.fill("");
  await userEvent.keyboard("5L{Enter}");
  expect((field.element() as HTMLInputElement).value).toBe("5L");
  expect(onCommit).not.toHaveBeenCalled();
  await field.fill("");
  await userEvent.keyboard("1.");
  expect((field.element() as HTMLInputElement).value).toBe("1.");
  await userEvent.keyboard("{Enter}");
  expect(onCommit).toHaveBeenCalledWith(1, "down");

  // "-" never becomes a number: Enter commits nothing, leaving cancels.
  const stuck = vi.fn();
  const left = vi.fn();
  await screen.rerender(
    <FieldCellEditor
      key="dash"
      type="number"
      label="Qty"
      value={null}
      seed="-"
      variant="cell"
      onCommit={stuck}
      onCancel={left}
    />,
  );
  await userEvent.keyboard("{Enter}");
  expect(stuck).not.toHaveBeenCalled();
  expect(
    screen.container
      .querySelector('[aria-label="Qty"]')
      ?.getAttribute("aria-invalid"),
  ).toBe("true");
  await userEvent.click(document.body);
  expect(left).toHaveBeenCalledTimes(1);
  expect(stuck).not.toHaveBeenCalled();
});

test('FieldCellEditor variant="cell": currency and percent are Number\'s plain editor — no border, steppers or symbol; a percent is typed as points', async () => {
  const onCommit = vi.fn();
  const screen = await render(
    <FieldCellEditor
      type="currency"
      label="Price"
      value={1250.5}
      config={{ currency: "EUR" }}
      variant="cell"
      onCommit={onCommit}
      onCancel={() => {}}
    />,
  );
  const field = screen.getByRole("textbox", { name: "Price" });
  await expect.element(field).toHaveFocus();
  // The value as it is (not "€1,250.50"), with no group box and no steppers around it.
  expect((field.element() as HTMLInputElement).value).toBe("1250.5");
  expect(
    screen.container.querySelector(
      '[data-slot="number-field"], [data-slot="input-group"], [data-slot^="number-field-"]',
    ),
  ).toBeNull();
  // An amount that can't be read for certain is not saved as another one.
  await field.fill("");
  await userEvent.keyboard("12.500,75{Enter}");
  expect((field.element() as HTMLInputElement).value).toBe("12.500,75");
  expect(onCommit).not.toHaveBeenCalled();
  // Commas group: an amount typed with them is that amount, not its first digits.
  await field.fill("");
  await userEvent.keyboard("1,25,000.50{Enter}");
  expect(onCommit).toHaveBeenCalledWith(125000.5, "down");

  // A percent is stored as a fraction and typed as the points the cell shows.
  const committed = vi.fn();
  await screen.rerender(
    <FieldCellEditor
      key="percent"
      type="percent"
      label="Progress"
      value={0.42}
      variant="cell"
      onCommit={committed}
      onCancel={() => {}}
    />,
  );
  const points = screen.getByRole("textbox", { name: "Progress" });
  await expect.element(points).toHaveFocus();
  expect((points.element() as HTMLInputElement).value).toBe("42");
  await userEvent.keyboard("{ArrowUp}{Enter}");
  expect(committed).toHaveBeenCalledWith(0.43, "down");

  // An emptied one commits null; "-" is an unreadable draft: invalid, never committed.
  const emptied = vi.fn();
  await screen.rerender(
    <FieldCellEditor
      key="empty"
      type="percent"
      label="Progress"
      value={0.5}
      variant="cell"
      onCommit={emptied}
      onCancel={() => {}}
    />,
  );
  await screen.getByRole("textbox", { name: "Progress" }).fill("");
  await userEvent.keyboard("{Enter}");
  expect(emptied).toHaveBeenCalledWith(null, "down");
  const stuck = vi.fn();
  await screen.rerender(
    <FieldCellEditor
      key="dash"
      type="currency"
      label="Price"
      value={null}
      seed="-"
      variant="cell"
      onCommit={stuck}
      onCancel={() => {}}
    />,
  );
  await userEvent.keyboard("{Enter}");
  expect(stuck).not.toHaveBeenCalled();
  expect(
    screen.container
      .querySelector('[aria-label="Price"]')
      ?.getAttribute("aria-invalid"),
  ).toBe("true");
});

test("FieldCellEditor: a date's calendar is open at once; closing it without a day cancels the edit, a day commits, the × clears", async () => {
  const onCommit = vi.fn();
  const onCancel = vi.fn();
  const editor = (key: string) => (
    <div>
      <FieldCellEditor
        key={key}
        variant="cell"
        type="date"
        label="Due"
        value="2026-10-24"
        onCommit={onCommit}
        onCancel={onCancel}
      />
    </div>
  );
  const calendarOpen = () => document.querySelector("[data-day]") !== null;
  const screen = await render(editor("outside"));
  await expect.poll(calendarOpen).toBe(true);
  // A press outside the calendar, with no day chosen: the edit is cancelled (the host's floating
  // editor and the page lock behind it go with it), and nothing is committed.
  const pressOutside = () => {
    for (const type of ["pointerdown", "mousedown", "mouseup", "click"])
      document.body.dispatchEvent(
        new (type.startsWith("pointer") ? PointerEvent : MouseEvent)(type, {
          bubbles: true,
        }),
      );
  };
  pressOutside();
  await expect.poll(() => onCancel.mock.calls.length).toBe(1);
  expect(onCommit).not.toHaveBeenCalled();

  // Escape in the open calendar cancels too.
  await screen.rerender(editor("escape"));
  await expect.poll(calendarOpen).toBe(true);
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => onCancel.mock.calls.length).toBe(2);
  expect(onCommit).not.toHaveBeenCalled();

  // A day is the commit; the calendar closing after it is not a second, cancelling event.
  await screen.rerender(editor("pick"));
  await expect.poll(calendarOpen).toBe(true);
  await screen.getByRole("button", { name: /October 25th, 2026/ }).click();
  await expect.poll(() => onCommit.mock.calls.length).toBe(1);
  expect(onCommit.mock.calls[0]![0]).toBe("2026-10-25");
  expect(onCancel).toHaveBeenCalledTimes(2);

  // The same day pressed again keeps it (Enter on the chosen day must not clear the cell).
  await screen.rerender(editor("again"));
  await expect.poll(calendarOpen).toBe(true);
  await screen.getByRole("button", { name: /October 24th, 2026/ }).click();
  await expect.poll(() => onCommit.mock.calls.length).toBe(2);
  expect(onCommit.mock.calls[1]![0]).toBe("2026-10-24");

  // The × beside the day clears: it is not a press outside.
  await screen.rerender(editor("clear"));
  await expect.poll(calendarOpen).toBe(true);
  await screen.getByRole("button", { name: "Clear date" }).click();
  await expect.poll(() => onCommit.mock.calls.length).toBe(3);
  expect(onCommit.mock.calls[2]![0]).toBeNull();
  expect(onCancel).toHaveBeenCalledTimes(2);
});

test("FieldCellEditor variant=cell: long text edits in place — no popover — and Escape cancels", async () => {
  const onCommit = vi.fn();
  const onCancel = vi.fn();
  const screen = await render(
    <FieldCellEditor
      variant="cell"
      type="long_text"
      label="Notes"
      value="First line"
      onCommit={onCommit}
      onCancel={onCancel}
    />,
  );
  await expect
    .element(screen.getByRole("textbox", { name: "Notes" }))
    .toBeInTheDocument();
  expect(document.querySelector('[data-slot="popover-content"]')).toBeNull();
  await userEvent.keyboard("{Escape}");
  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(onCommit).not.toHaveBeenCalled();
});

const PEOPLE: FieldPerson[] = [
  { id: "p1", name: "Mav Sales" },
  { id: "p2", name: "Ananya Rao" },
  { id: "p3", name: "Farhan Qureshi" },
];

test("FieldCellEditor variant=cell: people are chips over a list that leaves them out; a pick is the commit, a chip taken off is saved with the editor open", async () => {
  const onCommit = vi.fn();
  const onSave = vi.fn();
  const onCancel = vi.fn();
  const screen = await render(
    <div>
      <FieldCellEditor
        variant="cell"
        type="person"
        label="Owners"
        value={[PEOPLE[0]!]}
        config={{ multiple: true, people: PEOPLE }}
        onCommit={onCommit}
        onSave={onSave}
        onCancel={onCancel}
      />
      <button type="button">Elsewhere</button>
    </div>,
  );
  const chosen = screen.getByRole("list", { name: "Owners, chosen" });
  await expect.element(chosen).toBeInTheDocument();
  // The chosen person is a chip, not a row of the list.
  await expect
    .element(screen.getByRole("option", { name: /Mav Sales/ }))
    .not.toBeInTheDocument();
  await screen.getByRole("option", { name: /Ananya Rao/ }).click();
  const ids = (call: unknown[]) =>
    (call[0] as FieldPerson[]).map((person) => person.id);
  expect(onCommit.mock.calls.map(ids)).toEqual([["p1", "p2"]]);
  // The key that ends the edit adds nobody.
  await userEvent.keyboard("{Enter}");
  expect(onCommit).toHaveBeenCalledTimes(1);
  expect(onSave).not.toHaveBeenCalled();
});

/** A cell's host: it holds the value, takes each save and closes on the commit. */
function PeopleCell({
  live,
  log,
  value: start = PEOPLE.slice(0, 2),
}: {
  live: boolean;
  log: string[];
  value?: FieldPerson[];
}) {
  const [value, setValue] = React.useState<FieldValue>(start);
  const [open, setOpen] = React.useState(true);
  const said = (kind: string, next: FieldValue) =>
    log.push(
      `${kind} ${(next as FieldPerson[]).map((person) => person.id).join("+")}`,
    );
  return (
    <div>
      {open ? (
        <FieldCellEditor
          variant="cell"
          type="person"
          label="Owners"
          value={value}
          config={{ multiple: true, people: PEOPLE }}
          onCommit={(next) => {
            said("commit", next);
            setOpen(false);
          }}
          onSave={
            live
              ? (next) => {
                  said("save", next);
                  setValue(next);
                }
              : undefined
          }
          onCancel={() => {
            log.push("cancel");
            setOpen(false);
          }}
        />
      ) : null}
      <button type="button">Elsewhere</button>
      <button type="button" onClick={() => setValue([PEOPLE[2]!])}>
        Someone else
      </button>
    </div>
  );
}

for (const live of [true, false])
  test(`FieldCellEditor variant=cell: a person taken off stays off, however the edit ends (${live ? "with" : "without"} onSave)`, async () => {
    const ways: Record<string, () => Promise<unknown>> = {
      Enter: () => userEvent.keyboard("{Enter}"),
      Escape: () => userEvent.keyboard("{Escape}"),
      Tab: () => userEvent.keyboard("{Tab}"),
      "Shift+Tab": () => userEvent.keyboard("{Shift>}{Tab}{/Shift}"),
      "a press outside": () =>
        userEvent.click(
          [...document.querySelectorAll("button")].find(
            (button) => button.textContent === "Elsewhere",
          )!,
        ),
    };
    for (const [way, end] of Object.entries(ways)) {
      const log: string[] = [];
      const screen = await render(<PeopleCell live={live} log={log} />);
      await screen.getByRole("button", { name: "Remove Mav Sales" }).click();
      await expect
        .element(screen.getByRole("option", { name: /Mav Sales/ }))
        .toBeInTheDocument();
      expect(log, way).toEqual(live ? ["save p2"] : []);
      await end();
      await expect
        .poll(() => document.querySelector('[data-slot="field-person-editor"]'))
        .toBeNull();
      const last = live
        ? way.includes("Tab")
          ? ["save p2", "commit p2"]
          : ["save p2", "cancel"]
        : ["commit p2"];
      expect(log, way).toEqual(last);
      await screen.unmount();
    }
  });

test("FieldCellEditor variant=cell with onSave: a pick adds to the people the cell holds now, and a refused removal shows the person again", async () => {
  const log: string[] = [];
  const screen = await render(<PeopleCell live log={log} />);
  // Changed under the open editor: by someone else, or an undo.
  await screen.getByRole("button", { name: "Remove Mav Sales" }).click();
  (
    [...document.querySelectorAll("button")].find(
      (button) => button.textContent === "Someone else",
    ) as HTMLElement
  ).click();
  await expect
    .element(screen.getByRole("button", { name: "Remove Farhan Qureshi" }))
    .toBeInTheDocument();
  await screen.getByRole("option", { name: /Ananya Rao/ }).click();
  expect(log).toEqual(["save p2", "commit p3+p2"]);
  await screen.unmount();

  // The host never takes the removal over: the person is there still.
  const refused = await render(
    <FieldCellEditor
      variant="cell"
      type="person"
      label="Owners"
      value={[PEOPLE[0]!]}
      config={{ multiple: true, people: PEOPLE }}
      onCommit={() => {}}
      onSave={() => {}}
      onCancel={() => {}}
    />,
  );
  await refused.getByRole("button", { name: "Remove Mav Sales" }).click();
  await expect
    .element(refused.getByRole("button", { name: "Remove Mav Sales" }))
    .toBeInTheDocument();
});

test("FieldCellEditor: another browser tab saves nothing that wasn't changed here, or is still being made", async () => {
  const hide = () => {
    const visibility = vi
      .spyOn(document, "visibilityState", "get")
      .mockReturnValue("hidden");
    document.dispatchEvent(new Event("visibilitychange"));
    visibility.mockRestore();
  };
  const onCommit = vi.fn();
  const visit = (value: string) => (
    <FieldCellEditor
      variant="cell"
      type="datetime"
      label="Visit"
      value={value}
      onCommit={onCommit}
      onCancel={() => {}}
    />
  );
  const screen = await render(visit("2026-10-30T09:00:00.000Z"));
  await screen.rerender(visit("2026-11-02T09:00:00.000Z"));
  hide();
  await screen.unmount();
  expect(onCommit).not.toHaveBeenCalled();

  let made!: (option: { id: string; label: string }) => void;
  const tags = await render(
    <FieldCellEditor
      variant="cell"
      type="multi_choice"
      label="Tags"
      value={[]}
      config={{
        options: [{ id: "a", label: "Alpha" }],
        onCreateOption: () => new Promise((resolve) => (made = resolve)),
      }}
      onCommit={onCommit}
      onCancel={() => {}}
    />,
  );
  await tags.getByRole("option", { name: "Alpha" }).click();
  await userEvent.keyboard("New one");
  await tags.getByRole("option", { name: /New one/ }).click();
  hide();
  expect(onCommit).not.toHaveBeenCalled();
  made({ id: "n", label: "New one" });
  await userEvent.keyboard("{Escape}");
  await expect
    .poll(() => onCommit.mock.calls.map(([value]) => value))
    .toEqual([["a", "n"]]);
});

test("FieldCellEditor: what was ticked is saved when Enter follows a mouse pick, and when the editor goes any other way", async () => {
  const onCommit = vi.fn();
  const editor = (key: string) => (
    <FieldCellEditor
      key={key}
      variant="cell"
      type="multi_choice"
      label="Tags"
      value={[]}
      config={{
        options: [
          { id: "a", label: "Alpha" },
          { id: "b", label: "Beta" },
        ],
      }}
      onCommit={onCommit}
      onCancel={() => {}}
    />
  );
  const screen = await render(editor("enter"));
  await screen.getByRole("option", { name: "Beta" }).click();
  await userEvent.keyboard("{Enter}");
  expect(onCommit.mock.calls).toEqual([[["b"], "down"]]);
  onCommit.mockClear();
  // Its row went out of the list, or the page was left.
  await screen.rerender(editor("gone"));
  await screen.getByRole("option", { name: "Alpha" }).click();
  await screen.unmount();
  expect(onCommit.mock.calls.map(([value]) => value)).toEqual([["a"]]);
});

test("FieldCellEditor variant=cell: Escape keeps the people as they stand; with only text typed it cancels", async () => {
  const onCommit = vi.fn();
  const onCancel = vi.fn();
  const editor = (key: string) => (
    <FieldCellEditor
      key={key}
      variant="cell"
      type="person"
      label="Owners"
      value={[PEOPLE[0]!]}
      config={{ multiple: true, people: PEOPLE }}
      onCommit={onCommit}
      onCancel={onCancel}
    />
  );
  const screen = await render(editor("taken off"));
  await screen.getByRole("button", { name: "Remove Mav Sales" }).click();
  await userEvent.keyboard("{Escape}");
  expect(onCommit.mock.calls.map(([value]) => value)).toEqual([[]]);

  await screen.rerender(editor("typed"));
  await expect
    .element(screen.getByRole("option", { name: /Farhan Qureshi/ }))
    .toBeVisible();
  await userEvent.keyboard("far{Escape}");
  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(onCommit).toHaveBeenCalledTimes(1);
});

test("FieldCellEditor variant=cell: a single person's pick commits at once; a date takes the inline picker", async () => {
  const onCommit = vi.fn();
  const screen = await render(
    <FieldCellEditor
      variant="cell"
      type="person"
      label="Owner"
      value={null}
      config={{ people: PEOPLE }}
      onCommit={onCommit}
      onCancel={() => {}}
    />,
  );
  await screen.getByRole("option", { name: /Farhan Qureshi/ }).click();
  expect(onCommit).toHaveBeenCalledTimes(1);
  expect((onCommit.mock.calls[0]![0] as FieldPerson).id).toBe("p3");
  await screen.rerender(
    <FieldCellEditor
      key="datetime"
      variant="cell"
      type="datetime"
      label="Due"
      value="2026-10-30T09:00:00.000Z"
      onCommit={() => {}}
      onCancel={() => {}}
    />,
  );
  expect(
    screen.container.querySelector(
      '[data-slot="date-time-picker-trigger"][data-variant="ghost"]',
    ),
  ).not.toBeNull();
});

test("long text maxLength: a form input past it shows the host's message and turns invalid; under it, a count", async () => {
  const screen = await render(
    <FieldInput
      type="long_text"
      aria-label="Notes"
      value="abcdefghijkl"
      config={{
        maxLength: 10,
        maxLengthMessage: (n) =>
          `Notes can be up to 10 characters. Remove ${n} to save.`,
      }}
      onChange={() => {}}
    />,
  );
  await expect
    .element(
      screen.getByText("Notes can be up to 10 characters. Remove 2 to save."),
    )
    .toBeVisible();
  expect(
    screen.container.querySelector('[data-slot="field-counter"]')?.textContent,
  ).toContain("12/10");
  await expect
    .element(screen.getByRole("textbox", { name: "Notes" }))
    .toHaveAttribute("aria-invalid", "true");
});

test("long text maxLength: a cell's editor over the limit does not commit; it stays open with the message", async () => {
  const onCommit = vi.fn();
  const screen = await render(
    <FieldCellEditor
      type="long_text"
      label="Notes"
      value="abcdefghijkl"
      config={{ maxLength: 10, maxLengthMessage: () => "Too long." }}
      onCommit={onCommit}
      onCancel={() => {}}
    />,
  );
  await expect
    .poll(() => document.querySelector('[data-slot="popover-content"]'))
    .not.toBeNull();
  await expect.element(screen.getByText("Too long.")).toBeVisible();
  await userEvent.keyboard("{Control>}{Enter}{/Control}");
  await userEvent.keyboard("{Meta>}{Enter}{/Meta}");
  expect(onCommit).not.toHaveBeenCalled();
  expect(
    document.querySelector('[data-slot="popover-content"]'),
  ).not.toBeNull();
});

test("percent and currency cell editors keep every significant digit: an untouched edit writes the value back exactly", async () => {
  const onCommit = vi.fn();
  const screen = await render(
    <FieldCellEditor
      key="percent"
      type="percent"
      variant="cell"
      label="Share"
      value={1234567.890123}
      onCommit={onCommit}
      onCancel={() => {}}
    />,
  );
  const field = screen.getByRole("textbox", { name: "Share" });
  // ×100 on the digits: 1234567.890123 is 123456789.0123 points, not 123456789.012.
  await expect
    .element(field)
    .toHaveValue(`123456789${(1.5).toLocaleString().charAt(1)}0123`);
  await userEvent.keyboard("{Enter}");
  expect(onCommit).toHaveBeenLastCalledWith(1234567.890123, "down");

  await screen.rerender(
    <FieldCellEditor
      key="percent-edit"
      type="percent"
      variant="cell"
      label="Share"
      value={0.07}
      onCommit={onCommit}
      onCancel={() => {}}
    />,
  );
  await userEvent.keyboard("{End}5{Enter}");
  // 75 points is 0.75 exactly (no 0.7500000000000001).
  expect(onCommit).toHaveBeenLastCalledWith(0.75, "down");

  await screen.rerender(
    <FieldCellEditor
      key="currency"
      type="currency"
      variant="cell"
      label="Budget"
      value={123456789.012345}
      onCommit={onCommit}
      onCancel={() => {}}
    />,
  );
  await userEvent.keyboard("{Enter}");
  expect(onCommit).toHaveBeenLastCalledWith(123456789.012345, "down");
});

test('FieldCellDisplay variant="cell": a file chip and an image thumbnail open the file through the provider, never the record link', async () => {
  const onOpen = vi.fn(() => undefined);
  const files = [
    {
      id: "f1",
      name: "spec.pdf",
      contentType: "application/pdf",
      href: "/api/files/a1",
    },
    {
      id: "f2",
      name: "pole.jpg",
      contentType: "image/jpeg",
      href: "/api/files/a2",
      thumbnailUrl:
        "data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==",
    },
  ];
  const screen = await render(
    <InlineChipProvider
      value={{ href: (kind, id) => `/${kind}s/${id}`, onOpen }}
    >
      <FieldCellDisplay type="file" value={files} variant="cell" />
    </InlineChipProvider>,
  );
  const chip = screen.container.querySelector<HTMLAnchorElement>(
    '[data-slot="field-cell-file-chip"] a',
  )!;
  // The file's own link, not the provider's record link (`/files/f1`).
  expect(chip.getAttribute("href")).toBe("/api/files/a1");
  chip.click();
  expect(onOpen).toHaveBeenLastCalledWith(
    expect.objectContaining({
      kind: "file",
      href: "/api/files/a1",
      label: "spec.pdf",
    }),
    expect.anything(),
  );
  const thumbnail = screen.container.querySelector<HTMLButtonElement>(
    '[data-slot="field-cell-file-thumbnail"]',
  )!;
  expect(thumbnail.tagName).toBe("BUTTON");
  thumbnail.click();
  expect(onOpen).toHaveBeenLastCalledWith(
    expect.objectContaining({
      kind: "file",
      href: "/api/files/a2",
      label: "pole.jpg",
      contentType: "image/jpeg",
    }),
    expect.anything(),
  );
});

test('FieldCellDisplay variant="cell": a thumbnail with no link, or an unsafe one, is a picture, not a button', async () => {
  const image =
    "data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==";
  const screen = await render(
    <InlineChipProvider value={{ onOpen: () => undefined }}>
      <FieldCellDisplay
        type="file"
        value={[
          {
            id: "f1",
            name: "a.jpg",
            contentType: "image/jpeg",
            thumbnailUrl: image,
          },
          {
            id: "f2",
            name: "b.jpg",
            contentType: "image/jpeg",
            thumbnailUrl: image,
            href: "javascript:alert(1)",
          },
        ]}
        variant="cell"
      />
    </InlineChipProvider>,
  );
  const thumbnails = screen.container.querySelectorAll(
    '[data-slot="field-cell-file-thumbnail"]',
  );
  expect([...thumbnails].map((el) => el.tagName)).toEqual(["SPAN", "SPAN"]);
});

test('FieldCellDisplay variant="cell": one long name ends in an ellipsis; several people never shrink', async () => {
  injectCompiledCss();
  const diego = { id: "u1", name: "Diego Hernández" };
  const cell = (id: string, width: number, value: FieldPerson[]) => (
    <div data-testid={id} style={{ width }}>
      <FieldCellDisplay type="person" value={value} variant="cell" />
    </div>
  );
  const several = [diego, { id: "u2", name: "Grace Hopper" }];
  const screen = await render(
    <>
      {cell("one", 90, [diego])}
      {cell("wide", 800, several)}
      {cell("narrow", 90, several)}
    </>,
  );
  await document.fonts.ready;
  const people = (id: string) => [
    ...screen
      .getByTestId(id)
      .element()
      .querySelectorAll<HTMLElement>('[data-slot="field-cell-person"]'),
  ];
  const [one] = people("one");
  const name = one!.lastElementChild as HTMLElement;
  expect(one!.getBoundingClientRect().width).toBeLessThanOrEqual(90);
  expect(getComputedStyle(name).textOverflow).toBe("ellipsis");
  expect(name.scrollWidth).toBeGreaterThan(name.clientWidth);
  const widths = (id: string) =>
    people(id).map((el) => el.getBoundingClientRect().width);
  expect(widths("narrow")).toEqual(widths("wide"));
});

/** The compiled token theme and utilities, so a test can read real computed styles. */
function injectCompiledCss() {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
}

test("the second press of the double-click that opened an address leaves its form open", async () => {
  const onCancel = vi.fn();
  const screen = await render(
    <FieldCellEditor
      type="address"
      label="Address"
      value={{ lines: [], country: "IN" }}
      onCommit={() => {}}
      onCancel={onCancel}
    />,
  );
  const face = document.querySelector<HTMLElement>(
    '[data-slot="field-cell-editor"]',
  )!;
  for (const type of ["pointerdown", "mousedown", "pointerup", "click"])
    face.dispatchEvent(
      new MouseEvent(type, { bubbles: true, cancelable: true }),
    );
  await expect.element(screen.getByLabelText("City")).toBeVisible();
  expect(onCancel).not.toHaveBeenCalled();
});

test("a date typed on its open calendar is saved as typed, never the day in focus", async () => {
  const onCommit = vi.fn();
  await render(
    <FieldCellEditor
      type="date"
      label="Due"
      value={null}
      onCommit={onCommit}
      onCancel={() => {}}
    />,
  );
  await expect
    .poll(() => document.activeElement?.closest('[data-slot="calendar"]'))
    .not.toBeFalsy();
  await userEvent.keyboard("15 January 2027{Enter}");
  await expect.poll(() => onCommit.mock.calls.length).toBe(1);
  expect(onCommit.mock.calls[0]![0]).toBe("2027-01-15");
});

test("typing on an address starts its first line from the first key and keeps the rest", async () => {
  const onCommit = vi.fn();
  const screen = await render(
    <FieldCellEditor
      type="address"
      label="Address"
      seed="1"
      value={{ lines: ["Old Mill", "Block B"], city: "Pune", country: "IN" }}
      onCommit={onCommit}
      onCancel={() => {}}
    />,
  );
  // At once, before the form is there: no key is lost.
  await userEvent.keyboard("2 Hill");
  await expect
    .poll(() => document.activeElement)
    .toBe(screen.getByLabelText("Address line 1").element());
  await userEvent.keyboard("{Enter}");
  await expect.poll(() => onCommit.mock.calls.length).toBe(1);
  expect(onCommit.mock.calls[0]![0]).toEqual({
    lines: ["12 Hill", "Block B"],
    city: "Pune",
    country: "IN",
  });
});

test("an address in a popover commits on Enter, and when a press outside closes it", async () => {
  const onCommit = vi.fn();
  const onCancel = vi.fn();
  const screen = await render(
    <div>
      <button type="button">outside</button>
      <FieldCellEditor
        type="address"
        label="Address"
        value={{ lines: [], country: "IN" }}
        onCommit={onCommit}
        onCancel={onCancel}
      />
    </div>,
  );
  // The contact part loads on demand.
  const city = screen.getByLabelText("City");
  await expect.element(city).toBeInTheDocument();
  await city.click();
  await userEvent.keyboard("Pune");
  // An Enter that belongs to an IME composition never commits.
  city.element().dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Enter",
      keyCode: 229,
      bubbles: true,
      cancelable: true,
    }),
  );
  expect(onCommit).not.toHaveBeenCalled();
  await userEvent.keyboard("{Enter}");
  await expect.poll(() => onCommit.mock.calls.length).toBe(1);
  expect(onCommit.mock.calls[0]![0]).toEqual({
    lines: [],
    country: "IN",
    city: "Pune",
  });
  expect(onCancel).not.toHaveBeenCalled();

  const outside = vi.fn();
  await screen.rerender(
    <div>
      <button type="button">outside</button>
      <FieldCellEditor
        key="second"
        type="address"
        label="Address"
        value={{ lines: [], country: "IN" }}
        onCommit={outside}
        onCancel={() => {}}
      />
    </div>,
  );
  const city2 = screen.getByLabelText("City");
  await expect.element(city2).toBeInTheDocument();
  await city2.click();
  await userEvent.keyboard("Delhi");
  await screen.getByRole("button", { name: "outside" }).click();
  await expect.poll(() => outside.mock.calls.length).toBe(1);
  expect(outside.mock.calls[0]![0]).toMatchObject({ city: "Delhi" });
});

test("in an editable grid cell and on a phone a choice's tag is never cut by the line it stands on", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const rows = [{ id: "r1", name: "Lumo", status: "req" }];
  const face = (row: (typeof rows)[number]) => (
    <FieldCellDisplay
      type="single_choice"
      variant="cell"
      value={row.status}
      config={{ options: OPTIONS }}
    />
  );
  const grid = (width: number, phoneLayout: "rows" | "cards") => (
    <div key={phoneLayout + width} style={{ width }}>
      <DataGrid
        aria-label={`Requests ${phoneLayout} ${width}`}
        phoneLayout={phoneLayout}
        columns={[
          { key: "name", header: "Name" },
          {
            key: "status",
            header: "Status",
            render: face,
            editable: {
              type: "custom" as const,
              render: () => null,
            },
          },
          { key: "again", header: "Again", render: face },
        ]}
        data={rows}
        getRowId={(row) => row.id}
      />
    </div>
  );
  const list = (width: number) => (
    <div style={{ width }}>
      <DataList
        aria-label={`List ${width}`}
        mergedLayout="line"
        columns={[
          { key: "name", header: "Name" },
          { key: "id", header: "Id" },
          { key: "status", header: "Status", minWidth: 300, render: face },
          {
            key: "tag",
            header: "Tag",
            minWidth: 300,
            render: () => (
              <FieldChoiceBadge hue="blue">Requested</FieldChoiceBadge>
            ),
          },
        ]}
        data={rows}
        getRowId={(row) => row.id}
      />
    </div>
  );
  await render(
    <>
      {grid(700, "rows")}
      {grid(358, "rows")}
      {grid(358, "cards")}
      {list(358)}
      {list(500)}
    </>,
  );
  await expect
    .poll(
      () => document.querySelectorAll('[data-slot="data-grid-card"]').length,
    )
    .toBe(2);
  await expect
    .poll(
      () =>
        document.querySelectorAll(
          '[data-slot="data-list-merged"] [data-slot="badge"]',
        ).length,
    )
    .toBe(4);
  const tags = [...document.querySelectorAll('[data-slot="badge"]')];
  expect(tags).toHaveLength(10);
  const cut = tags.filter((tag) => {
    const box = tag.getBoundingClientRect();
    for (let at = tag.parentElement; at; at = at.parentElement) {
      if (at.matches('[role="gridcell"], li, td')) return false;
      const { display, overflowY } = getComputedStyle(at);
      if (display === "inline" || overflowY === "visible") continue;
      const line = at.getBoundingClientRect();
      if (box.top < line.top - 0.1 || box.bottom > line.bottom + 0.1)
        return true;
    }
    return false;
  });
  expect(cut.map((tag) => tag.parentElement!.outerHTML.slice(0, 120))).toEqual(
    [],
  );
});

test("a form reads a number typed, pasted or stepped as a cell does, and never guesses", async () => {
  const saved: Record<string, FieldValue> = {};
  function Field({
    name,
    type = "number",
  }: {
    name: string;
    type?: "number" | "currency" | "percent";
  }) {
    const [value, setValue] = React.useState<FieldValue>(7);
    saved[name] = value;
    return (
      <FieldInput
        type={type}
        aria-label={name}
        value={value}
        config={{ currency: "INR" }}
        onChange={setValue}
      />
    );
  }
  const screen = await render(
    <>
      <input aria-label="source" />
      <TimeZoneProvider
        timeZone="UTC"
        numberFormat={{ style: "intl", language: "en" }}
      >
        <Field name="pasted" />
        <Field name="lakhs" />
        <Field name="stepped" />
        <Field name="pressed" />
        <Field name="unclear" />
        <Field name="cleared" />
        <Field name="only a sign" />
        <Field name="unclear percent" type="percent" />
      </TimeZoneProvider>
      <TimeZoneProvider
        timeZone="UTC"
        numberFormat={{ style: "european", language: "en" }}
      >
        <Field name="grouped" />
        <Field name="amount" type="currency" />
        <Field name="amount stepped" type="currency" />
        <Field name="negative" type="currency" />
        <Field name="percent" type="percent" />
      </TimeZoneProvider>
    </>,
  );
  const box = (name: string) =>
    screen.getByRole("textbox", { name, exact: true });
  const type = async (name: string, text: string) => {
    await userEvent.click(box(name));
    await userEvent.keyboard(`{ControlOrMeta>}a{/ControlOrMeta}${text}`);
  };
  const paste = async (name: string, text: string) => {
    await box("source").fill(text);
    await userEvent.click(box("source"));
    await userEvent.keyboard(
      "{ControlOrMeta>}a{/ControlOrMeta}{ControlOrMeta>}c{/ControlOrMeta}",
    );
    await type(name, "{ControlOrMeta>}v{/ControlOrMeta}{Tab}");
  };
  await paste("pasted", "1,250");
  await paste("lakhs", "₹1,25,000");
  await type("stepped", "1,250{ArrowUp}{Tab}");
  await type("pressed", "1,250");
  await userEvent.click(
    screen.getByRole("button", { name: "Increase" }).nth(3),
  );
  await type("unclear", "99,50");
  await expect.element(box("unclear")).toHaveAttribute("aria-invalid", "true");
  await userEvent.keyboard("{Tab}");
  await expect.element(box("unclear")).toHaveValue("7");
  await type("cleared", "{Backspace}{Tab}");
  await type("only a sign", "-{Tab}");
  await expect.element(box("only a sign")).toHaveValue("7");
  await type("unclear percent", "12,5{Tab}");
  await paste("grouped", "1.250");
  await paste("amount", "1250.50");
  await type("amount stepped", "1250.50{ArrowUp}{Tab}");
  await type("negative", "-1250,50{Tab}");
  await paste("percent", "12.5");
  expect(saved).toEqual({
    pasted: 1250,
    lakhs: 125000,
    stepped: 1251,
    pressed: 1251,
    unclear: 7,
    cleared: null,
    "only a sign": 7,
    "unclear percent": 7,
    grouped: 1250,
    amount: 1250.5,
    "amount stepped": 1251.5,
    negative: -1250.5,
    percent: 0.125,
  });
});

test("a number is typed as the chosen number style writes it, in a cell and in a form", async () => {
  const committed = vi.fn();
  const saved: Record<string, unknown> = {};
  function Amount({ typed }: { typed: string }) {
    const [value, setValue] = React.useState<FieldValue>(null);
    saved[typed] = value;
    return (
      <FieldInput
        type="currency"
        aria-label={typed}
        value={value}
        config={{ currency: "INR" }}
        onChange={setValue}
      />
    );
  }
  const forms = { "1250.50": 1250.5, "1250,50": 1250.5, "1.250": 1250 };
  const screen = await render(
    <TimeZoneProvider
      timeZone="UTC"
      numberFormat={{ style: "european", language: "en" }}
    >
      <FieldCellDisplay
        type="currency"
        value={125000}
        config={{ currency: "INR" }}
      />
      <FieldCellDisplay type="number" value={2026.5} variant="cell" />
      <FieldCellDisplay type="percent" value={0.125} />
      {Object.keys(forms).map((typed) => (
        <Amount key={typed} typed={typed} />
      ))}
      <FieldCellEditor
        type="currency"
        label="Price"
        value={null}
        config={{ currency: "INR" }}
        variant="cell"
        onCommit={committed}
        onCancel={() => {}}
      />
    </TimeZoneProvider>,
  );
  await expect.element(screen.getByText(/125\.000,00/)).toBeVisible();
  // A plain number and a percentage follow it too; a grid's number stays ungrouped (a year).
  await expect.element(screen.getByText("2026,5")).toBeVisible();
  await expect.element(screen.getByText(/^12,5\s%$/)).toBeVisible();
  // "1.250" on show is typed back as 1250, never as 1.25.
  await screen.getByRole("textbox", { name: "Price" }).fill("1.250");
  await userEvent.keyboard("{Enter}");
  expect(committed).toHaveBeenCalledWith(1250, "down");
  for (const typed of Object.keys(forms)) {
    await userEvent.click(
      screen.getByRole("textbox", { name: typed, exact: true }),
    );
    await userEvent.keyboard(`${typed}{Tab}`);
  }
  expect(saved).toEqual(forms);
});

test("a cell shows every choice that fits whole, counts the rest, and follows its column's width", async () => {
  injectCompiledCss();
  const cell = (value: string[]) => (
    <div data-testid="cell" style={{ width: 600 }}>
      <FieldCellDisplay
        type="multi_choice"
        value={value}
        config={{ options: OPTIONS }}
        variant="cell"
      />
    </div>
  );
  const screen = await render(cell(["req", "sent", "recv", "closed"]));
  const box = screen.getByTestId("cell").element() as HTMLElement;
  const shown = () =>
    [...box.querySelectorAll<HTMLElement>("[data-choice]")].filter(
      (badge) => getComputedStyle(badge).visibility === "visible",
    );
  const count = () =>
    box.querySelector('[data-slot="field-cell-more"] [aria-hidden]')
      ?.textContent ?? null;
  await expect.poll(() => shown().length).toBe(4);
  expect(count()).toBeNull();
  const widths = shown().map((badge) => badge.getBoundingClientRect().width);

  // A pixel short of all four: the last goes into the count, and none is cut.
  box.style.width = `${widths.reduce((a, b) => a + b + 4, -4) - 1}px`;
  await expect.poll(count).toBe("+1");
  expect(shown().map((b) => b.getBoundingClientRect().width)).toEqual(
    widths.slice(0, 3),
  );
  const more = box.querySelector('[data-slot="field-cell-more"]')!;
  expect(more.getBoundingClientRect().right).toBeLessThanOrEqual(
    box.getBoundingClientRect().right,
  );

  // Not even one fits: it alone is cut, beside the count.
  box.style.width = "80px";
  await expect.poll(count).toBe("+3");
  expect(shown()).toHaveLength(1);
  expect(shown()[0]!.getBoundingClientRect().width).toBeLessThan(widths[0]!);
  // No room for a letter of it: the count alone.
  box.style.width = "50px";
  await expect.poll(count).toBe("+4");
  expect(shown()).toHaveLength(0);
  box.style.width = "80px";
  await expect.poll(count).toBe("+3");

  // A value taken off in the same column is counted anew; a wider one shows them again.
  await screen.rerender(cell(["req", "sent"]));
  await expect.poll(count).toBe("+1");
  box.style.width = "600px";
  await expect.poll(() => shown().length).toBe(2);
  expect(count()).toBeNull();
});

test("the first date opened on a page takes the keys at once, though its calendar is still loading", async () => {
  injectCompiledCss();
  const onCommit = vi.fn();
  await render(
    <FieldCellEditor
      variant="cell"
      type="date"
      label="Due"
      value="2027-01-05"
      onCommit={onCommit}
      onCancel={() => {}}
    />,
  );
  await expect
    .poll(() => document.activeElement?.getAttribute("data-day"))
    .toBeTruthy();
  await userEvent.keyboard("{ArrowRight}{Enter}");
  await expect.poll(() => onCommit.mock.calls[0]?.[0]).toBe("2027-01-06");
});

test("a calendar's focus goes back to its own cell, never to one edited before", async () => {
  injectCompiledCss();
  const CELLS = [
    ["first", "date", "2027-01-05"],
    ["second", "datetime", "2027-01-05T09:00:00.000Z"],
    ["third", "date", "2027-01-05"],
    ["fourth", "datetime", "2027-01-05T09:00:00.000Z"],
  ] as const;
  function Cells() {
    const [open, setOpen] = React.useState<string | null>(null);
    const close = (id: string) => {
      setOpen(null);
      // As a grid does: the cell takes the focus nothing else holds.
      requestAnimationFrame(() => {
        if (document.activeElement === document.body)
          document.querySelector<HTMLElement>(`[data-testid=${id}]`)?.focus();
      });
    };
    return CELLS.map(([id, type, value]) => (
      <div
        key={id}
        role="gridcell"
        data-testid={id}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key !== "Enter" || open) return;
          event.preventDefault();
          setOpen(id);
        }}
      >
        {open === id ? (
          <FloatingCellEditor face={null} size="wide">
            <FieldCellEditor
              variant="cell"
              type={type}
              label={id}
              value={value}
              onCommit={() => close(id)}
              onCancel={() => close(id)}
            />
          </FloatingCellEditor>
        ) : null}
      </div>
    ));
  }
  const screen = await render(<Cells />);
  for (const [id] of CELLS) {
    const cell = screen.getByTestId(id).element() as HTMLElement;
    cell.focus();
    await userEvent.keyboard("{Enter}");
    await expect
      .poll(() => document.activeElement?.getAttribute("data-day"))
      .toBeTruthy();
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => document.activeElement).toBe(cell);
  }
});

test("the ×: a draft picked before it is not saved after it", async () => {
  const saved: unknown[] = [];
  function Cell() {
    const [open, setOpen] = React.useState(true);
    return (
      <table>
        <tbody>
          <tr>
            <td data-slot="data-grid-cell" style={{ width: 240, height: 36 }}>
              {open ? (
                <FloatingCellEditor
                  face="Requested"
                  size="picker"
                  onClear={() => {
                    saved.push("cleared");
                    setOpen(false);
                  }}
                >
                  <FieldCellEditor
                    variant="cell"
                    type="multi_choice"
                    label="Status"
                    value={["req"]}
                    config={{ options: OPTIONS }}
                    onCommit={(value) => saved.push(value)}
                    onCancel={() => setOpen(false)}
                  />
                </FloatingCellEditor>
              ) : null}
            </td>
          </tr>
        </tbody>
      </table>
    );
  }
  const screen = await render(<Cell />);
  await userEvent.click(screen.getByRole("option").nth(1));
  document
    .querySelector<HTMLElement>('[data-slot="floating-cell-editor-clear"]')!
    .click();
  await new Promise((done) => setTimeout(done, 100));
  expect(saved).toEqual(["cleared"]);
});

test("hovering a grid's cell never changes a value that fits: Copy gives way first, then the ×", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const values: [FieldType, FieldValue][] = [
    ["phone", "+919822041234"],
    ["address", { lines: ["Hall 4"], country: "IN" }],
    ["multi_choice", ["req", "sent"]],
  ];
  const row = Object.fromEntries([["id", "r1"], ...values]) as Record<
    string,
    unknown
  > & { id: string };
  const seen: Record<string, [clear: boolean, copy: boolean]> = {};
  // Tables' own width for a new column, a narrow one, and one with room for everything.
  for (const width of [160, 120, 200]) {
    const columns: DataGridColumn<typeof row>[] = [
      { key: "id", header: "Name", width: 80 },
      ...values.map(([type, value]) => ({
        key: type,
        header: type,
        width,
        editable: { type: "custom" as const, floating: {}, render: () => null },
        render: () => (
          <FieldCellDisplay
            type={type}
            value={value}
            variant="cell"
            config={{ options: OPTIONS, defaultCountry: "IN" }}
          />
        ),
      })),
    ];
    const screen = await render(
      <DataGrid
        aria-label="Rooms"
        columns={columns}
        data={[row]}
        getRowId={(r) => r.id}
        selectionMode="cells"
        rowHeight="short"
        onCellsCommit={async () => []}
      />,
    );
    await expect
      .poll(
        () => document.querySelectorAll('[data-slot="contact-value"]').length,
      )
      .toBe(2);
    for (const [type] of values) {
      const cell = document.querySelector<HTMLElement>(
        `td[data-grid-key="${type}"]`,
      )!;
      const drawn = () =>
        [...cell.querySelectorAll<HTMLElement>("*")]
          .filter((part) => part.clientWidth > 1 && !part.closest("button"))
          .map((part) => [
            part.dataset.slot,
            part.scrollWidth > part.clientWidth + 1,
            part.childElementCount === 0 ? part.textContent : "",
          ]);
      await userEvent.unhover(document.body);
      const rest = drawn();
      await userEvent.hover(cell);
      await new Promise((done) => setTimeout(done, 250));
      expect(drawn(), `${type} at ${width}`).toEqual(rest);
      const copy = cell.querySelector('[data-slot="contact-value-actions"]');
      const shown = copy != null && getComputedStyle(copy).opacity === "1";
      const clear = cell.querySelector('[data-slot="data-grid-cell-clear"]');
      seen[`${type} ${width}`] = [clear != null, shown];
      if (shown && clear) {
        const [a, b] = [copy, clear].map((x) => x.getBoundingClientRect());
        expect([a!.height, b!.height, b!.left - a!.right]).toEqual([20, 20, 4]);
      }
    }
    await screen.unmount();
  }
  expect(seen).toEqual({
    "phone 160": [true, false],
    "address 160": [true, false],
    "multi_choice 160": [true, false],
    // Cut already: it gives the × its room.
    "phone 120": [true, false],
    "address 120": [false, false],
    "multi_choice 120": [true, false],
    "phone 200": [true, true],
    "address 200": [true, true],
    "multi_choice 200": [true, false],
  });
});

test("the tools a cell shows follow its value: a longer address under a resting pointer takes them away; a mark and an end-aligned column count", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  type Row = { id: string; address: FieldValue; email: string };
  const address = (line: string): FieldValue => ({
    lines: [line],
    country: "IN",
  });
  const grid = (line: string, mark?: FieldCellMark) => (
    <DataGrid<Row>
      aria-label="Rooms"
      columns={[
        { key: "id", header: "Name", width: 80 },
        ...(["address", "email"] as const).map((key) => ({
          key,
          header: key,
          width: key === "email" ? 196 : 200,
          align: key === "email" ? ("end" as const) : undefined,
          editable: {
            type: "custom" as const,
            floating: {},
            render: () => null,
          },
          render: (row: Row) => (
            <FieldCellDisplay
              type={key}
              value={row[key]}
              variant="cell"
              mark={key === "email" ? mark : undefined}
            />
          ),
        })),
      ]}
      data={[{ id: "r1", address: address(line), email: "asha@example.com" }]}
      getRowId={(row) => row.id}
      selectionMode="cells"
      rowHeight="short"
      onCellsCommit={async () => []}
    />
  );
  const cell = (key: string) =>
    document.querySelector<HTMLElement>(`td[data-grid-key="${key}"]`)!;
  const tools = (key: string) => [
    cell(key).querySelector('[data-slot="data-grid-cell-clear"]') != null,
    cell(key).hasAttribute("data-copy"),
  ];
  const screen = await render(grid("Hall 4"));
  await expect
    .poll(() => document.querySelectorAll('[data-slot="contact-value"]').length)
    .toBe(2);
  await userEvent.hover(cell("email"));
  await expect.poll(() => tools("email")).toEqual([true, true]);
  await userEvent.hover(cell("address"));
  await expect.poll(() => tools("address")).toEqual([true, true]);
  await screen.rerender(
    grid("Hall 4, Station Road 12", { label: "By Asha", content: "A" }),
  );
  await expect.poll(() => tools("address")).toEqual([false, false]);
  await userEvent.hover(cell("email"));
  await expect.poll(() => tools("email")).toEqual([true, false]);
});

test("on a phone no cell's editor makes the page wider than the window, and its × empties the cell", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  const { innerWidth, innerHeight } = window;
  await page.viewport(390, 760);
  onTestFinished(async () => {
    sheet.remove();
    await page.viewport(innerWidth, innerHeight);
  });
  const cells: [FieldType, FieldValue][] = [
    ["text", "Four spares in the box"],
    ["long_text", "Photos sent to the supplier, who will bring new ones"],
    ["number", 75],
    ["single_choice", "req"],
    ["multi_choice", ["req", "sent"]],
    ["person", [{ id: "p1", name: "Mav Sales" }]],
    ["date", "2027-01-02"],
    ["datetime", "2027-01-02T07:00:00.000Z"],
    ["address", { lines: ["12 MG Road"], city: "Pune", country: "IN" }],
  ];
  // Every state of the page counts, one a frame long too: a phone stays zoomed out after it.
  let widest = 0;
  const measure = () => {
    widest = Math.max(widest, document.documentElement.scrollWidth);
  };
  const seen = new MutationObserver(measure);
  seen.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
  });
  onTestFinished(() => seen.disconnect());
  const wrong: string[] = [];
  for (const [type, value] of cells) {
    widest = 0;
    const onClear = vi.fn();
    const onCancel = vi.fn();
    const screen = await render(
      <table style={{ position: "fixed", top: 40, right: 8 }}>
        <tbody>
          <tr>
            <td style={{ width: 130, height: 36, padding: 0 }}>
              <FloatingCellEditor
                face={null}
                size={floatingCellEditorSize(type)}
                onClear={onClear}
              >
                <FieldCellEditor
                  variant="cell"
                  type={type}
                  label="Value"
                  value={value}
                  config={{ options: OPTIONS, people: PEOPLE }}
                  onCommit={() => {}}
                  onCancel={onCancel}
                />
              </FloatingCellEditor>
            </td>
          </tr>
        </tbody>
      </table>,
    );
    const clear = screen.getByRole("button", { name: "Clear", exact: true });
    await expect.element(clear).toBeInTheDocument();
    await new Promise((done) => setTimeout(done, 400));
    measure();
    if (widest > 390) wrong.push(`${type}: ${widest} wide`);
    if (document.querySelectorAll('[data-slot$="-clear"]').length !== 1)
      wrong.push(`${type}: more than one ×`);
    await clear.click();
    // Closed by its own press, the editor would take the × away before it is clicked.
    if (onCancel.mock.calls.length > 0) wrong.push(`${type}: closed first`);
    if (onClear.mock.calls.length !== 1) wrong.push(`${type}: not cleared`);
    await screen.unmount();
  }
  expect(wrong).toEqual([]);
});
