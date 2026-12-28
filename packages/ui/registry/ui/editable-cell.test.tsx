import * as React from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { render } from "vitest-browser-react";
import { AnnouncerScope } from "@/components/ui/use-announcer";
const render0 = render;
import { userEvent } from "vitest/browser";
import { expect, onTestFinished, test, vi } from "vitest";
// The compiled lane stylesheet as a STRING, mounted only for the truncation test below: every other
// test here is structural and must not see real CSS.
import geometryCss from "../../test/geometry.css?inline";
import {
  EditableCell,
  EditableCellRest,
  type EditableCellEditorProps,
} from "./editable-cell";
import {
  dropUnsavedValues,
  type EditableCellSaves,
  EditableCellSavesProvider,
} from "./editable-cell-saves";
import { toast } from "./toast";

function deferred() {
  let resolve!: () => void;
  let reject!: (e?: unknown) => void;
  const promise = new Promise<void>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

/** Wait for the opened text field, replace its draft, and commit with Enter. */
async function replaceDraft(text: string) {
  const query = () =>
    document.querySelector<HTMLInputElement>(
      '[data-slot="editable-cell"] input',
    );
  await expect
    .poll(() => query() !== null && document.activeElement === query())
    .toBe(true);
  query()!.select();
  await userEvent.keyboard(`${text}{Enter}`);
}

test("displays the value; clicking opens the text editor; Enter commits", async () => {
  const onCommit = vi.fn();
  const screen = await render(
    <EditableCell value="Acme" label="Account name" onCommit={onCommit} />,
  );
  await screen.getByRole("button", { name: "Edit Account name" }).click();
  const input = screen.getByRole("textbox", { name: "Account name" });
  await expect.element(input).toBeInTheDocument();
  // Opening never selects the whole value: the caret is collapsed (at the click).
  await expect.poll(() => document.activeElement).toBe(input.element());
  const field = input.element() as HTMLInputElement;
  expect(field.selectionStart).toBe(field.selectionEnd);
  await input.fill("Globex");
  await userEvent.keyboard("{Enter}");
  expect(onCommit).toHaveBeenCalledWith("Globex");
});

test("Escape cancels without committing", async () => {
  const onCommit = vi.fn();
  const screen = await render(
    <EditableCell value="Acme" label="Account name" onCommit={onCommit} />,
  );
  await screen.getByRole("button", { name: "Edit Account name" }).click();
  await userEvent.keyboard("edited{Escape}");
  expect(onCommit).not.toHaveBeenCalled();
  await expect
    .element(screen.getByRole("button", { name: "Edit Account name" }))
    .toBeInTheDocument();
});

test("committing an unchanged value never engages the async layer", async () => {
  const onCommit = vi.fn(() => Promise.resolve());
  const screen = await render(
    <EditableCell value="Acme" label="Account name" onCommit={onCommit} />,
  );
  await screen.getByRole("button", { name: "Edit Account name" }).click();
  await userEvent.keyboard("{Enter}");
  expect(onCommit).not.toHaveBeenCalled();
  const root = document.querySelector('[data-slot="editable-cell"]')!;
  expect(root.getAttribute("data-status")).toBe("idle");
});

test("a promise-returning commit shows the optimistic value + saving, then saved", async () => {
  const d = deferred();
  const screen = await render(
    <EditableCell
      value="Acme"
      label="Account name"
      onCommit={() => d.promise}
    />,
  );
  await screen.getByRole("button", { name: "Edit Account name" }).click();
  await replaceDraft("Globex");
  const root = document.querySelector('[data-slot="editable-cell"]')!;
  // Optimistic: the display shows the committed draft while saving.
  await expect
    .element(screen.getByRole("button", { name: "Edit Account name" }))
    .toHaveTextContent("Globex");
  expect(root.getAttribute("data-status")).toBe("saving");
  d.resolve();
  await expect.poll(() => root.getAttribute("data-status")).toBe("saved");
});

const display = () =>
  document.querySelector<HTMLElement>('[data-slot="editable-cell-display"]')!;
const line = () =>
  document.querySelector('[data-slot="editable-cell-unsaved"]')?.textContent ??
  "";

test("a failed save keeps the typed words until they are saved, replaced or dropped", async () => {
  const onSave = vi.fn((next: string) =>
    next === "Refused" || onSave.mock.calls.length < 2
      ? Promise.reject(new Error("The name is too long."))
      : Promise.resolve(),
  );
  const screen = await render(
    <EditableCell
      value="Acme"
      label="Account name"
      saveKey="a:1"
      onSave={onSave}
    />,
  );
  await screen.getByRole("button", { name: "Edit Account name" }).click();
  await replaceDraft("Globex");
  await expect.poll(line).toContain("The name is too long.");
  expect(display().textContent).toBe("Globex");
  await screen.getByRole("button", { name: "Try again, Account name" }).click();
  await expect.poll(line).toBe("");
  expect(onSave.mock.calls).toEqual([["Globex"], ["Globex"]]);

  await screen.getByRole("button", { name: "Edit Account name" }).click();
  await replaceDraft("Refused");
  await expect.poll(line).toContain("too long");
  display().focus();
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => display().textContent).toBe("Acme");
  expect(line()).toBe("");
});

test("without a `saveKey` a rejected commit goes back to `value` and announces it", async () => {
  const screen = await render(
    <EditableCell
      value="Acme"
      label="Account name"
      onSave={() => Promise.reject(new Error("version_conflict"))}
    />,
  );
  await screen.getByRole("button", { name: "Edit Account name" }).click();
  await replaceDraft("Globex");
  await expect.poll(() => display().textContent).toBe("Acme");
  expect(
    document.querySelector('[data-slot="announcer"]')!.textContent,
  ).toContain("Couldn't save Account name — value restored");
});

test("without a `saveKey` Try again in the message works once the cell is gone", async () => {
  const add = vi.spyOn(toast, "add");
  let reject: (error: Error) => void;
  const onSave = vi.fn(
    (_: string) => new Promise<void>((_, no) => (reject = no)),
  );
  const screen = await render(
    <EditableCell value="Acme" label="Account name" onSave={onSave} />,
  );
  await screen.getByRole("button", { name: "Edit Account name" }).click();
  await replaceDraft("Globex");
  await expect.poll(() => display().textContent).toBe("Globex");
  await screen.unmount();
  reject!(new Error("Busy"));
  await expect.poll(() => add.mock.calls.length).toBe(1);
  (add.mock.calls[0]![0].actionProps!.onClick as () => void)();
  expect(onSave.mock.calls).toEqual([["Globex"], ["Globex"]]);
  add.mockRestore();
});

/** An app whose server is away until `back()`. */
function awaySaves() {
  let attempts: (() => Promise<"done" | "away">)[] = [];
  let holds = 0;
  const saves: EditableCellSaves = {
    failure: (error) => ({
      kind: (error as Error).message === "no answer" ? "away" : "refused",
    }),
    whenBack: (attempt) => {
      attempts.push(attempt);
      return () => (attempts = attempts.filter((a) => a !== attempt));
    },
    hold: () => {
      holds += 1;
      return () => (holds -= 1);
    },
    left: vi.fn(),
  };
  return {
    saves,
    waiting: () => attempts.length,
    attempts: () => attempts,
    holds: () => holds,
    back: () => Promise.all(attempts.map((attempt) => attempt())),
  };
}

test("words without an answer outlive their cell, are sent again once, and never show on another record", async () => {
  const app = awaySaves();
  let away = true;
  const onSave = vi.fn((_: string) =>
    away ? Promise.reject(new Error("no answer")) : Promise.resolve(),
  );
  const cell = (id: number | null) => (
    <EditableCellSavesProvider value={app.saves}>
      {id === null ? null : (
        <EditableCell
          value={`Record ${id}`}
          label="Name"
          saveKey={`r:${id}`}
          onSave={onSave}
        />
      )}
    </EditableCellSavesProvider>
  );
  const screen = await render(cell(1));
  await screen.getByRole("button", { name: "Edit Name" }).click();
  await replaceDraft("Typed");
  await expect.poll(line).toContain("Not saved yet");
  // The same cell shows another record, then none, then the first one again.
  await screen.getByRole("button", { name: "Edit Name" }).click();
  await screen.rerender(cell(2));
  expect(display().textContent).toBe("Record 2");
  expect(line()).toBe("");
  await screen.rerender(cell(null));
  await screen.rerender(cell(1));
  expect(display().textContent).toBe("Typed");
  expect(line()).toContain("Not saved yet");
  // Gone again when the server is back: saved without anybody there.
  await screen.rerender(cell(null));
  away = false;
  await app.back();
  expect(onSave.mock.calls).toEqual([["Typed"], ["Typed"]]);
  expect(app.waiting()).toBe(0);
  expect(app.saves.left).not.toHaveBeenCalled();
  await screen.rerender(cell(1));
  expect(display().textContent).toBe("Record 1");
});

test("only the last words are sent, refused ones of a closed cell are told, and none after somebody else signed in", async () => {
  const app = awaySaves();
  let answer = "no answer";
  const onSave = vi.fn((_: string) => Promise.reject(new Error(answer)));
  const cell = (shown: boolean) => (
    <EditableCellSavesProvider value={app.saves}>
      {shown ? (
        <EditableCell value="Old" label="Name" saveKey="s:1" onSave={onSave} />
      ) : null}
    </EditableCellSavesProvider>
  );
  const screen = await render(cell(true));
  const type = async (words: string) => {
    await screen.getByRole("button", { name: "Edit Name" }).click();
    await replaceDraft(words);
    await expect.poll(line).toContain("Not saved yet");
  };
  await type("First");
  await type("Second");
  expect(app.waiting()).toBe(1);
  expect(app.holds()).toBe(1);
  await screen.rerender(cell(false));
  answer = "You can't edit this.";
  await app.back();
  expect(onSave.mock.calls.map(([words]) => words)).toEqual([
    "First",
    "Second",
    "Second",
  ]);
  expect(app.saves.left).toHaveBeenCalledExactlyOnceWith(
    "Second",
    "Name",
    expect.objectContaining({ message: answer }),
  );

  answer = "no answer";
  await screen.rerender(cell(true));
  await type("Third");
  await screen.rerender(cell(false));
  dropUnsavedValues();
  expect(app.waiting()).toBe(0);
  expect(app.holds()).toBe(0);
  await screen.rerender(cell(true));
  expect(display().textContent).toBe("Old");
});

test("a field shown twice has one value: both show it, the last one is sent, dropping it clears both", async () => {
  const app = awaySaves();
  const sent: string[] = [];
  const cell = (label: string) => (
    <EditableCell
      value="Old"
      label={label}
      saveKey="t:1"
      onSave={(next) => {
        sent.push(next);
        return Promise.reject(new Error("no answer"));
      }}
    />
  );
  const screen = await render(
    <EditableCellSavesProvider value={app.saves}>
      {cell("Page")}
      {cell("Peek")}
    </EditableCellSavesProvider>,
  );
  const shown = () =>
    [...document.querySelectorAll('[data-slot="editable-cell-display"]')].map(
      (el) => el.textContent,
    );
  await screen.getByRole("button", { name: "Edit Page" }).click();
  await replaceDraft("First");
  await expect.poll(shown).toEqual(["First", "First"]);
  await expect.poll(app.waiting).toBe(1);
  await screen.getByRole("button", { name: "Edit Peek" }).click();
  await replaceDraft("Second");
  await expect.poll(shown).toEqual(["Second", "Second"]);
  await expect.poll(app.waiting).toBe(1);
  await app.back();
  expect(sent).toEqual(["First", "Second", "Second"]);

  const late = app.attempts()[0]!;
  dropUnsavedValues();
  await expect.poll(shown).toEqual(["Old", "Old"]);
  expect(line()).toBe("");
  await late();
  expect(sent).toHaveLength(3);
});

test("closing a cell never loses its words: not while Try again is on its way, nor without a provider", async () => {
  const app = awaySaves();
  let answer: { resolve: () => void; reject: (e: Error) => void };
  const onSave = () =>
    new Promise<void>((resolve, reject) => (answer = { resolve, reject }));
  const cell = (saves: EditableCellSaves | null, shown = true) => {
    const field = shown ? (
      <EditableCell value="Old" label="Name" saveKey="u:1" onSave={onSave} />
    ) : null;
    return saves ? (
      <EditableCellSavesProvider value={saves}>
        {field}
      </EditableCellSavesProvider>
    ) : (
      <div>{field}</div>
    );
  };
  const again: EditableCellSaves = {
    ...app.saves,
    failure: () => ({ kind: "again", message: "Busy" }),
  };
  const gone = () => new Promise((resolve) => setTimeout(resolve, 20));

  const screen = await render(cell(again));
  await screen.getByRole("button", { name: "Edit Name" }).click();
  await replaceDraft("Typed");
  answer!.reject(new Error("busy"));
  await expect.poll(line).toContain("Busy");
  await screen.getByRole("button", { name: "Try again, Name" }).click();
  await screen.rerender(cell(again, false));
  await gone();
  expect(app.saves.left).not.toHaveBeenCalled();
  answer!.reject(new Error("busy"));
  await expect.poll(() => vi.mocked(app.saves.left).mock.calls.length).toBe(1);

  await screen.rerender(cell(null));
  await screen.getByRole("button", { name: "Edit Name" }).click();
  await replaceDraft("Kept");
  await screen.rerender(cell(null, false));
  answer!.reject(new Error("Too long"));
  await gone();
  await screen.rerender(cell(null));
  expect(display().textContent).toBe("Kept");
  expect(line()).toContain("Too long");
  dropUnsavedValues();
});

test("controlled status wins over the internal machine", async () => {
  await render(
    <EditableCell
      value="Acme"
      label="Account name"
      status="saving"
      onCommit={() => {}}
    />,
  );
  const root = document.querySelector('[data-slot="editable-cell"]')!;
  expect(root.getAttribute("data-status")).toBe("saving");
});

test('focusMode="managed" removes the display tab stop; the host opens the editor via `editing`', async () => {
  const onEditingChange = vi.fn();
  const screen = await render(
    <EditableCell
      value="Acme"
      label="Account name"
      focusMode="managed"
      editing={false}
      onEditingChange={onEditingChange}
      onCommit={() => {}}
    />,
  );
  const display = screen
    .getByRole("button", { name: "Edit Account name" })
    .element() as HTMLElement;
  expect(display.tabIndex).toBe(-1);
  // Activation only *requests* edit mode — the host decides.
  display.click();
  expect(onEditingChange).toHaveBeenCalledWith(true);
  expect(
    document.querySelector('[data-slot="editable-cell"] input'),
  ).toBeNull();
  // Host grants it:
  await screen.rerender(
    <EditableCell
      value="Acme"
      label="Account name"
      focusMode="managed"
      editing
      onEditingChange={onEditingChange}
      onCommit={() => {}}
    />,
  );
  await expect
    .element(screen.getByRole("textbox", { name: "Account name" }))
    .toBeInTheDocument();
});

test("select editor commits on selection", async () => {
  const onCommit = vi.fn();
  const screen = await render(
    <EditableCell
      value="open"
      label="Stage"
      editor={{
        type: "select",
        options: [
          { value: "open", label: "Open" },
          { value: "won", label: "Won" },
        ],
      }}
      onCommit={onCommit}
    />,
  );
  await screen.getByRole("combobox", { name: "Stage" }).click();
  await screen.getByRole("option", { name: "Won" }).click();
  await expect.poll(() => onCommit.mock.calls.length).toBe(1);
  expect(onCommit).toHaveBeenCalledWith("won");
});

test("custom editor renders through the open contract and can commit", async () => {
  const onCommit = vi.fn();
  const screen = await render(
    <EditableCell
      value="2026-07-27"
      label="Close date"
      editor={{
        type: "custom",
        render: ({ value, commit, cancel }) => (
          <span data-testid="custom-editor">
            <span>{value}</span>
            <button type="button" onClick={() => commit("2026-08-01")}>
              Set date
            </button>
            <button type="button" onClick={cancel}>
              Cancel
            </button>
          </span>
        ),
      }}
      onCommit={onCommit}
    />,
  );
  await screen.getByRole("button", { name: "Edit Close date" }).click();
  await expect.element(screen.getByTestId("custom-editor")).toBeInTheDocument();
  await screen.getByRole("button", { name: "Set date" }).click();
  expect(onCommit).toHaveBeenCalledWith("2026-08-01");
  // Back to display mode after commit.
  await expect
    .element(screen.getByRole("button", { name: "Edit Close date" }))
    .toBeInTheDocument();
});

test("readOnlyHint: a click leaves the value alone; a double-click, Enter or a press from assistive tech opens the editor", async () => {
  const screen = await render(
    <EditableCell value="Acme" label="Account" readOnlyHint />,
  );
  const field = () => document.querySelector("input");
  const display = screen.getByRole("button", { name: "Edit Account" });
  await userEvent.click(display);
  expect(field()).toBeNull();

  await userEvent.dblClick(display);
  await expect.poll(field).not.toBeNull();
  await expect.poll(() => document.activeElement).toBe(field());
  await userEvent.keyboard("{Escape}");
  await expect.poll(field).toBeNull();

  (display.element() as HTMLElement).focus();
  await userEvent.keyboard("{Enter}");
  await expect.poll(field).not.toBeNull();
  await userEvent.keyboard("{Escape}");
  await expect.poll(field).toBeNull();

  // Native `.click()` carries `detail` 0, as a screen reader's press does.
  (display.element() as HTMLElement).click();
  await expect.poll(field).not.toBeNull();
});

/** A finger's press: `pointerdown` says it was touch, and the click that follows carries `detail` 1. */
function tap(node: Element) {
  node.dispatchEvent(
    new PointerEvent("pointerdown", { bubbles: true, pointerType: "touch" }),
  );
  node.dispatchEvent(new MouseEvent("click", { bubbles: true, detail: 1 }));
}

test("readOnlyHint: a tap opens the editor; a hinted click stops at the cell, as an unhinted one does", async () => {
  const onRowClick = vi.fn();
  const screen = await render(
    <div onClick={onRowClick}>
      <EditableCell value="Acme" label="Account" readOnlyHint />
    </div>,
  );
  const display = screen.getByRole("button", { name: "Edit Account" });
  await userEvent.click(display);
  expect(onRowClick).not.toHaveBeenCalled();
  expect(document.querySelector("input")).toBeNull();
  tap(display.element());
  await expect.poll(() => document.querySelector("input")).not.toBeNull();
  expect(onRowClick).not.toHaveBeenCalled();
});

test("readOnlyHint: EditableCellRest asks to edit on a double-click, not a click", async () => {
  const onStartEditing = vi.fn();
  const screen = await render(
    <EditableCellRest
      value="Acme"
      label="Account"
      readOnlyHint
      onStartEditing={onStartEditing}
    />,
  );
  const display = screen.getByRole("button", { name: "Edit Account" });
  await userEvent.click(display);
  expect(onStartEditing).not.toHaveBeenCalled();
  await userEvent.dblClick(display);
  expect(onStartEditing).toHaveBeenCalledOnce();
  (display.element() as HTMLElement).focus();
  await userEvent.keyboard("{F2}");
  expect(onStartEditing).toHaveBeenCalledTimes(2);
  tap(display.element());
  expect(onStartEditing).toHaveBeenCalledTimes(3);
});

test("disabled keeps the display visible but blocks editing", async () => {
  const screen = await render(
    <EditableCell
      value="Acme"
      label="Account name"
      disabled
      onCommit={() => {}}
    />,
  );
  const display = screen
    .getByRole("button", { name: "Edit Account name" })
    .element() as HTMLElement;
  expect(display.getAttribute("aria-disabled")).toBe("true");
  expect(display.tabIndex).toBe(-1);
});

test("a CONTROLLED status change announces through the live region (the grid recipe)", async () => {
  const screen = await render(
    <EditableCell value="Acme" label="Account name" onCommit={() => {}} />,
  );
  // The live region is the shared `useAnnouncer` node, a SIBLING of the visible status
  // slot: a status slot that were also a live region would announce its own icon swaps.
  const region = () =>
    document.querySelector('[data-slot="announcer"]') as HTMLElement;
  expect(region().textContent).toBe("");
  await screen.rerender(
    <EditableCell
      value="Acme"
      label="Account name"
      status="saving"
      onCommit={() => {}}
    />,
  );
  expect(region().textContent).toBe("Saving…");
  await screen.rerender(
    <EditableCell
      value="Acme"
      label="Account name"
      status="error"
      onCommit={() => {}}
    />,
  );
  expect(region().textContent).toBe("Save failed");
});

test("committing back to the persisted value DURING a slow save supersedes it (no wedge)", async () => {
  const d1 = deferred();
  const d2 = deferred();
  const promises = [d1.promise, d2.promise];
  let call = 0;
  const screen = await render(
    <EditableCell
      value="Acme"
      label="Account name"
      onCommit={() => promises[call++]}
    />,
  );
  const openAndType = async (text: string) => {
    await screen.getByRole("button", { name: "Edit Account name" }).click();
    await replaceDraft(text);
  };
  await openAndType("Globex");
  const root = document.querySelector('[data-slot="editable-cell"]')!;
  expect(root.getAttribute("data-status")).toBe("saving");
  // While saving, edit again and type the ORIGINAL persisted value back —
  // a real edit (it differs from the optimistic display) that must supersede.
  await openAndType("Acme");
  await expect
    .element(screen.getByRole("button", { name: "Edit Account name" }))
    .toHaveTextContent("Acme");
  // The FIRST promise settling is stale and must be ignored.
  d1.resolve();
  await new Promise((r) => setTimeout(r, 10));
  expect(root.getAttribute("data-status")).toBe("saving");
  await expect
    .element(screen.getByRole("button", { name: "Edit Account name" }))
    .toHaveTextContent("Acme");
  // The second (current) commit resolves → saved, showing the reverted value.
  d2.resolve();
  await expect.poll(() => root.getAttribute("data-status")).toBe("saved");
});

test("DS-18: a text cell still edits the raw value and commits it", async () => {
  const onCommit = vi.fn();
  const screen = await render(
    <EditableCell
      value="acme"
      onCommit={onCommit}
      label="Company"
      renderValue={(value) => value.toUpperCase()}
    />,
  );
  await screen.getByText("ACME").click();
  const input = screen.getByRole("textbox", { name: "Company" });
  await expect.element(input).toHaveValue("acme");
  await userEvent.fill(input, "globex");
  await userEvent.keyboard("{Enter}");
  expect(onCommit).toHaveBeenCalledWith("globex");
});

test("DS-18: Escape reverts to the rendered display", async () => {
  const screen = await render(
    <EditableCell
      value="acme"
      onCommit={() => {}}
      label="Company"
      renderValue={(value) => value.toUpperCase()}
    />,
  );
  await screen.getByText("ACME").click();
  await userEvent.fill(
    screen.getByRole("textbox", { name: "Company" }),
    "draft",
  );
  await userEvent.keyboard("{Escape}");
  await expect.element(screen.getByText("ACME")).toBeInTheDocument();
});

/** A paste of `text` into `field`, as the browser fires it (its default action is the browser's). */
function paste(field: Element, text: string) {
  // A plain event with a stubbed `clipboardData` (see chip-input.test.tsx: Firefox drops the
  // DataTransfer of an untrusted ClipboardEvent).
  const event = new Event("paste", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "clipboardData", {
    value: { getData: () => text },
  });
  field.dispatchEvent(event);
}

const count = () =>
  document.querySelector('[data-slot="editable-cell-count"]')?.textContent ??
  "";

test("text maxLength: typing stops at the limit and a quiet count shows from 90% of it", async () => {
  const onCommit = vi.fn();
  const screen = await render(
    <EditableCell
      value="Plan"
      label="Page title"
      editor={{ type: "text", maxLength: 10 }}
      onCommit={onCommit}
    />,
  );
  await screen.getByRole("button", { name: "Edit Page title" }).click();
  const field = screen.getByRole("textbox", { name: "Page title" });
  await expect.element(field).toHaveAttribute("maxlength", "10");
  expect(count()).toBe("");
  await userEvent.keyboard("{End} to Q3 and beyond");
  await expect.element(field).toHaveValue("Plan to Q3");
  await expect.poll(count).toBe("10/10");
  await expect.element(field).toHaveAccessibleDescription("10/10");
  await userEvent.keyboard("{Enter}");
  expect(onCommit).toHaveBeenCalledWith("Plan to Q3");
});

test("text maxLength: a paste the limit cut short says so until the next change; one that fit says nothing", async () => {
  const screen = await render(
    <EditableCell
      value="Plan to Q3"
      label="Page title"
      wrap
      editor={{ type: "text", maxLength: 10 }}
    />,
  );
  await screen.getByRole("button", { name: "Edit Page title" }).click();
  const field = screen.getByRole("textbox", { name: "Page title" });
  await expect.element(field).toHaveAttribute("maxlength", "10");
  // A full field takes nothing of a paste: the notice says so, in a live region.
  paste(field.element(), "and beyond");
  await expect.poll(count).toBe("10/10 · Only the first 10 characters fit");
  await expect
    .poll(() => document.querySelector('[data-slot="announcer"]')?.textContent)
    .toContain("Only the first 10 characters fit");
  // The next change clears it; the count stays while near the limit.
  await userEvent.keyboard("{Backspace}");
  await expect.poll(count).toBe("9/10");
  // With room left, a paste that changed nothing isn't reported (it may have fit, or been empty).
  await userEvent.keyboard("{Backspace}{Backspace}{Backspace}");
  paste(field.element(), "Q\r\n");
  await new Promise((resolve) => setTimeout(resolve, 20));
  expect(count()).toBe("");
});

test("editSeed starts a host-opened text edit from the typed key; onNavigate says which key moved", async () => {
  const onNavigate = vi.fn();
  const onSave = vi.fn();
  function Harness({ editing }: { editing: boolean }) {
    return (
      <EditableCell
        value="Acme"
        label="Name"
        focusMode="managed"
        editing={editing}
        editSeed="G"
        onEditingChange={() => {}}
        onNavigate={onNavigate}
        onSave={onSave}
      />
    );
  }
  const screen = await render(<Harness editing={false} />);
  await screen.rerender(<Harness editing />);
  const field = screen.getByRole("textbox", { name: "Name" });
  await expect.element(field).toHaveValue("G");
  await userEvent.keyboard("lobex{Tab}");
  expect(onSave).toHaveBeenCalledWith("Globex");
  expect(onNavigate).toHaveBeenCalledWith("next", "tab");
  await screen.rerender(<Harness editing={false} />);
  await screen.rerender(<Harness editing />);
  await userEvent.keyboard("{Shift>}{Enter}{/Shift}");
  expect(onNavigate).toHaveBeenLastCalledWith("previous", "enter");
});

test("a custom editor receives the seed and hands a commit's move to onNavigate", async () => {
  const onNavigate = vi.fn();
  const onSave = vi.fn();
  let props: EditableCellEditorProps | undefined;
  const screen = await render(
    <EditableCell
      value="Open"
      label="Stage"
      editing
      editSeed="W"
      focusMode="managed"
      onSave={onSave}
      onNavigate={onNavigate}
      editor={{
        type: "custom",
        render: (editorProps) => {
          props = editorProps;
          return <span>editor</span>;
        },
      }}
    />,
  );
  await expect.element(screen.getByText("editor")).toBeInTheDocument();
  expect(props?.seed).toBe("W");
  const moves = [
    ["down", "next", "enter"],
    ["up", "previous", "enter"],
    ["right", "next", "tab"],
    ["left", "previous", "tab"],
  ] as const;
  for (const [move, direction, via] of moves) {
    props!.commit("Open", move);
    expect(onNavigate).toHaveBeenLastCalledWith(direction, via);
  }
  expect(onSave).not.toHaveBeenCalled();
});

test("EditableCellRest is the resting cell: same button, name, description, text and box, and it starts the edit on click and Enter", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const read = (root: Element) => {
    const display = root.querySelector<HTMLElement>(
      '[data-slot="editable-cell-display"]',
    )!;
    const described = display.getAttribute("aria-describedby");
    const box = display.getBoundingClientRect();
    return {
      role: display.getAttribute("role"),
      tabIndex: display.tabIndex,
      name: display.getAttribute("aria-label"),
      description: described
        ? document.getElementById(described)?.textContent
        : null,
      text: display.textContent,
      muted: !!root.querySelector(".text-muted-foreground"),
      width: Math.round(box.width),
      height: Math.round(box.height),
    };
  };
  for (const [value, show] of [
    ["Qualified", undefined],
    ["", undefined],
    ["Won", (v: string) => <b>{v}!</b>],
    [
      "A stage name long enough to be clipped by its column",
      (v: string) => (
        <span className="flex min-w-0 items-center gap-1">
          <span className="truncate">{v}</span>
        </span>
      ),
    ],
    ["A stage name long enough to be clipped by its column", undefined],
  ] as const) {
    const start = vi.fn();
    // Inside a grid, a cell speaks through the grid's region (AnnouncerScope) and renders none.
    const screen = await render0(
      <div className="text-sm">
        <div data-testid="full" style={{ width: 120 }}>
          <AnnouncerScope announce={() => {}}>
            <EditableCell
              value={value}
              label="Stage"
              focusMode="managed"
              editing={false}
              onEditingChange={() => {}}
              renderValue={show}
              editor={{ type: "custom", render: () => null }}
            />
          </AnnouncerScope>
        </div>
        <div data-testid="rest" style={{ width: 120 }}>
          <EditableCellRest
            value={value}
            label="Stage"
            renderValue={show}
            onStartEditing={start}
          />
        </div>
      </div>,
    );
    const full = screen.getByTestId("full").element();
    const rest = screen.getByTestId("rest").element();
    expect(read(rest)).toEqual(read(full));
    const display = rest.querySelector<HTMLElement>(
      '[data-slot="editable-cell-display"]',
    )!;
    display.click();
    display.focus();
    await userEvent.keyboard("{Enter}");
    expect(start).toHaveBeenCalledTimes(2);
    await screen.unmount();
  }
});

test("text maxLength: a value already past the limit never commits; the field stays open and invalid", async () => {
  const onCommit = vi.fn();
  const screen = await render(
    <EditableCell
      value="Far too long a title"
      label="Page title"
      editor={{ type: "text", maxLength: 10 }}
      onCommit={onCommit}
    />,
  );
  await screen.getByRole("button", { name: "Edit Page title" }).click();
  const field = screen.getByRole("textbox", { name: "Page title" });
  await userEvent.keyboard("{End}!{Enter}");
  expect(onCommit).not.toHaveBeenCalled();
  await expect.element(field).toHaveAttribute("aria-invalid", "true");
  await userEvent.clear(field);
  await userEvent.type(field, "Short{Enter}");
  expect(onCommit).toHaveBeenCalledWith("Short");
});

test("a press on the server's HTML before the value is live opens the field there once live; it shows it is waiting meanwhile", async () => {
  const element = (
    <EditableCell label="Title" value="Acme Corporation" onCommit={() => {}} />
  );
  const container = document.createElement("div");
  document.body.append(container);
  let root: ReturnType<typeof hydrateRoot> | undefined;
  onTestFinished(async () => {
    await React.act(async () => root?.unmount());
    container.remove();
  });
  container.innerHTML = renderToString(element);
  const display = container.querySelector<HTMLElement>(
    "[data-slot=editable-cell-display]",
  )!;
  expect(display.getAttribute("aria-busy")).toBe("true");
  expect(display.className).toContain("cursor-progress");
  // Nothing listens yet: a press between "Acme " and "Corporation".
  const text = container.querySelector("[data-slot=editable-cell-text]")!;
  const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
  const node = walker.nextNode()!;
  const range = document.createRange();
  range.setStart(node, 5);
  const caret = range.getClientRects()[0]!;
  const box = display.getBoundingClientRect();
  await userEvent.click(display, {
    position: {
      x: caret.left - box.left,
      y: caret.top - box.top + caret.height / 2,
    },
  });
  const errors: unknown[] = [];
  await React.act(async () => {
    root = hydrateRoot(container, element, {
      onRecoverableError: (error) => errors.push(error),
    });
  });
  expect(errors).toEqual([]);
  const input = await vi.waitFor(() => {
    const field = container.querySelector<HTMLInputElement>(
      "[data-slot=editable-cell-input]",
    );
    expect(field).not.toBeNull();
    return field!;
  });
  await vi.waitFor(() => expect(document.activeElement).toBe(input));
  expect(input.selectionStart).toBe(5);
  expect(
    container
      .querySelector("[data-slot=editable-cell-display]")!
      .getAttribute("aria-busy"),
  ).toBeNull();
});
