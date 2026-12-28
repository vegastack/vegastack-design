import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
// Real layout: the toolbar and its tools measure and size themselves from the compiled classes.
import geometryCss from "../../test/geometry.css?inline";
import * as React from "react";
import { expect, test, vi } from "vitest";
import {
  AddFilterMenu,
  FilterValueInput,
  FilterValueList,
} from "./add-filter-menu";

const sheet = document.createElement("style");
sheet.textContent = geometryCss;
document.head.append(sheet);

const FIELDS = [
  { key: "status", label: "Status" },
  {
    key: "priority",
    label: "Priority",
    editor: <div>High · Medium · Low</div>,
  },
  { key: "assignee", label: "Assignee", keywords: ["owner"] },
];

test("without AI: one input narrows the fields; Enter picks; no ✦ anywhere", async () => {
  const onPick = vi.fn();
  const screen = await render(
    <AddFilterMenu fields={FIELDS} onPick={onPick} />,
  );
  await screen.getByRole("button", { name: "Filter" }).click();
  const input = screen.getByRole("combobox", { name: "Filter" });
  await expect.element(input).toHaveAttribute("placeholder", "Search fields");
  await userEvent.type(input, "own");
  await expect
    .element(screen.getByRole("option", { name: "Assignee" }))
    .toBeVisible();
  await userEvent.keyboard("{Enter}");
  expect(onPick).toHaveBeenCalledWith("assignee");
});

test("with AI: the first item sends the text; success closes, a failure keeps the fields", async () => {
  const onSubmit = vi
    .fn()
    .mockResolvedValueOnce({ added: 2, unmatched: [] })
    .mockRejectedValueOnce(new Error());
  const screen = await render(
    <AddFilterMenu fields={FIELDS} ai={{ onSubmit }} />,
  );
  await screen.getByRole("button", { name: "Filter" }).click();
  const input = screen.getByRole("combobox", { name: "Filter" });
  await userEvent.type(input, "high priority due friday");
  await expect
    .element(
      screen.getByRole("option", {
        name: "Filter with AI: “high priority due friday”",
      }),
    )
    .toBeVisible();
  await userEvent.keyboard("{Enter}");
  expect(onSubmit).toHaveBeenCalledWith("high priority due friday");
  await expect
    .poll(() => document.querySelector('[data-slot="add-filter-menu-content"]'))
    .toBeNull();
  await screen.getByRole("button", { name: "Filter" }).click();
  await userEvent.type(
    screen.getByRole("combobox", { name: "Filter" }),
    "warehouse",
  );
  await userEvent.keyboard("{Enter}");
  await expect
    .element(
      screen.getByText(
        "AI filters aren't available right now; pick a field instead.",
      ),
    )
    .toBeVisible();
});

test("with AI: a field name never offers AI; a phrase or an unmatched word does, first", async () => {
  const screen = await render(
    <AddFilterMenu fields={FIELDS} ai={{ onSubmit: () => ({ added: 1 }) }} />,
  );
  await screen.getByRole("button", { name: "Filter" }).click();
  const input = screen.getByRole("combobox", { name: "Filter" });
  // The one input reads "Filter by…" with AI on too.
  await expect.element(input).toHaveAttribute("placeholder", "Filter by…");
  await userEvent.type(input, "prio");
  await expect
    .element(screen.getByRole("option", { name: "Priority" }))
    .toBeVisible();
  expect(document.querySelector('[data-slot="add-filter-menu-ai"]')).toBeNull();
  await userEvent.clear(input);
  await userEvent.type(input, "overdue");
  await expect
    .poll(() => document.querySelector('[data-slot="add-filter-menu-ai"]'))
    .not.toBeNull();
  await userEvent.clear(input);
  await userEvent.type(input, "status open");
  const options = document.querySelectorAll('[role="option"]');
  expect(options[0]?.getAttribute("data-slot")).toBe("add-filter-menu-ai");
  expect(options[0]?.getAttribute("aria-selected")).toBe("true");
});

test("ai.onApplied fires after a run that added filters, once the popover has closed", async () => {
  const onApplied = vi.fn();
  const screen = await render(
    <AddFilterMenu
      fields={FIELDS}
      ai={{
        onSubmit: async () => ({ added: 2, unmatched: ["warehouse"] }),
        onApplied,
      }}
    />,
  );
  await screen.getByRole("button", { name: "Filter" }).click();
  await userEvent.type(
    screen.getByRole("combobox", { name: "Filter" }),
    "high priority warehouse",
  );
  await userEvent.keyboard("{Enter}");
  await expect.poll(() => onApplied.mock.calls.length).toBe(1);
  expect(onApplied).toHaveBeenCalledWith(
    { added: 2, unmatched: ["warehouse"] },
    "high priority warehouse",
  );
});

test("ai.maxLength: nothing is cut; past it the AI waits with the host's message; a thrown error's message and a returned error show", async () => {
  const onSubmit = vi
    .fn()
    .mockRejectedValueOnce(new Error("AI filters are over today's limit."))
    .mockResolvedValueOnce({ added: 0, error: "That request was refused." });
  const screen = await render(
    <AddFilterMenu
      fields={FIELDS}
      ai={{
        onSubmit,
        maxLength: 12,
        maxLengthMessage: (n) =>
          `A filter request can be up to 12 characters. Remove ${n} to send.`,
      }}
    />,
  );
  await screen.getByRole("button", { name: "Filter" }).click();
  const input = screen.getByRole("combobox", { name: "Filter" });
  await expect.element(input).not.toHaveAttribute("maxlength");
  await userEvent.type(input, "high priority due");
  await expect.element(input).toHaveValue("high priority due");
  const message = () =>
    document.querySelector('[data-slot="add-filter-menu-message"]');
  await expect
    .poll(() => message()?.textContent)
    .toBe("A filter request can be up to 12 characters. Remove 5 to send.");
  expect(document.querySelector('[data-slot="add-filter-menu-ai"]')).toBeNull();
  await userEvent.clear(input);
  await userEvent.type(input, "high prio");
  await userEvent.keyboard("{Enter}");
  await expect
    .poll(() => message()?.textContent)
    .toBe("AI filters are over today's limit.");
  expect(message()?.getAttribute("data-state")).toBe("error");
  await expect
    .element(input)
    .toHaveAttribute("aria-describedby", message()!.id);
  await userEvent.keyboard("{Enter}");
  await expect
    .poll(() => message()?.textContent)
    .toBe("That request was refused.");
});

test("TBH-4: a field's page takes the keys at once; Back returns to the search on that field", async () => {
  const onOwners = vi.fn();
  const onAmount = vi.fn();
  function Harness() {
    const [owners, setOwners] = React.useState<string[]>([]);
    const [amount, setAmount] = React.useState("");
    return (
      <AddFilterMenu
        fields={[
          {
            key: "owner",
            label: "Owner",
            editor: (
              <FilterValueList
                options={[
                  { value: "a", label: "Ana" },
                  { value: "b", label: "Ben" },
                ]}
                value={owners}
                onValueChange={(next) => {
                  setOwners(next);
                  onOwners(next);
                }}
              />
            ),
          },
          {
            key: "amount",
            label: "Amount",
            editor: (
              <FilterValueInput
                type="number"
                aria-label="Amount"
                value={amount}
                onValueChange={(next) => {
                  setAmount(next);
                  onAmount(next);
                }}
              />
            ),
          },
        ]}
      />
    );
  }
  const screen = await render(<Harness />);
  await screen.getByRole("button", { name: "Filter" }).click();
  // By keyboard: the field list, Enter on Owner, then the arrows and Space pick at once.
  await userEvent.keyboard("{ArrowDown}{ArrowUp}{Enter}");
  await userEvent.keyboard("{ArrowDown} ");
  await expect.poll(() => onOwners.mock.lastCall?.[0]).toEqual(["b"]);
  // Back by its button: focus in the search, Owner still highlighted.
  await screen.getByRole("button", { name: "Back" }).click();
  const search = screen.getByRole("combobox", { name: "Filter" });
  await expect.poll(() => document.activeElement).toBe(search.element());
  const activeId = search.element().getAttribute("aria-activedescendant");
  expect(document.getElementById(activeId ?? "")?.textContent).toContain(
    "Owner",
  );
  // By pointer: Amount's input takes the typing straight away.
  await screen.getByRole("option", { name: /Amount/ }).click();
  await userEvent.keyboard("12");
  await expect.poll(() => onAmount.mock.lastCall?.[0]).toBe("12");
});

test("Enter while the list is loading chooses nothing it is not showing", async () => {
  const onValueChange = vi.fn();
  const screen = await render(
    <FilterValueList
      loading
      options={[
        { value: "a", label: "Ana" },
        { value: "b", label: "Ben" },
      ]}
      value={[]}
      onValueChange={onValueChange}
    />,
  );
  await screen.getByRole("combobox", { name: "Search" }).click();
  await userEvent.keyboard("{ArrowDown}{Enter}");
  await new Promise((done) => setTimeout(done, 100));
  expect(onValueChange).not.toHaveBeenCalled();
});

test("a search typed while loading stays in view when the answer is short", async () => {
  function Harness({ loading }: { loading: boolean }) {
    return (
      <FilterValueList
        loading={loading}
        options={
          loading
            ? []
            : [
                { value: "a", label: "Ana" },
                { value: "b", label: "Ben" },
                { value: "c", label: "Cal" },
              ]
        }
        value={[]}
        onValueChange={() => {}}
      />
    );
  }
  const screen = await render(<Harness loading />);
  await screen.getByRole("combobox", { name: "Search" }).click();
  await userEvent.keyboard("zzz");
  await screen.rerender(<Harness loading={false} />);
  const search = screen.getByRole("combobox", { name: "Search" });
  await expect.element(search).toBeVisible();
  await expect.element(search).toHaveValue("zzz");
});

test("a value list searched on the server asks for the words typed and picks only their answers", async () => {
  const onValueChange = vi.fn();
  const answers: ((page: {
    items: { value: string; label: string }[];
  }) => void)[] = [];
  const search = vi.fn(
    () =>
      new Promise<{ items: { value: string; label: string }[] }>((done) => {
        answers.push(done);
      }),
  );
  const screen = await render(
    <FilterValueList
      search={search}
      value={[]}
      onValueChange={onValueChange}
    />,
  );
  await vi.waitFor(() => expect(answers).toHaveLength(1));
  answers[0]!({ items: [{ value: "a", label: "Ana" }] });
  await expect
    .element(screen.getByRole("option", { name: "Ana" }))
    .toBeVisible();
  await screen.getByRole("combobox", { name: "Search" }).click();
  await userEvent.keyboard("be{Enter}");
  // Ana still stands there, but answers no words: she isn't picked.
  expect(onValueChange).not.toHaveBeenCalled();
  await vi.waitFor(() => expect(answers).toHaveLength(2));
  expect(search).toHaveBeenLastCalledWith("be", expect.anything());
  answers[1]!({ items: [{ value: "b", label: "Ben" }] });
  await expect
    .element(screen.getByRole("option", { name: "Ben" }))
    .toBeVisible();
  await userEvent.keyboard("{Enter}");
  expect(onValueChange).toHaveBeenCalledWith(["b"]);
});
