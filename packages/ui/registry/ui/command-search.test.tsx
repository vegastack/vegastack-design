import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { CommandItem, CommandGroup } from "./command";
import {
  CommandSearch,
  CommandSearchInput,
  CommandSearchResults,
  CommandSearchScopes,
  type CommandSearchScope,
} from "./command-search";

const SCOPES: CommandSearchScope[] = [
  { value: "all", label: "All" },
  { value: "pages", label: "Pages" },
  { value: "tables", label: "Tables" },
  { value: "rows", label: "Rows" },
  { value: "files", label: "Files" },
  { value: "tasks", label: "Tasks" },
  { value: "meetings", label: "Meetings" },
  { value: "customers", label: "Customers" },
  { value: "products", label: "Products" },
];

function Palette({
  pending = false,
  preview,
  scope: initialScope = "all",
  maxVisible,
  onScope,
  onArchived,
  children,
}: {
  pending?: boolean;
  preview?: React.ReactNode;
  scope?: string;
  maxVisible?: number;
  onScope?: (value: string) => void;
  onArchived?: (value: boolean) => void;
  children?: React.ReactNode;
}) {
  const [scope, setScope] = React.useState(initialScope);
  const [archived, setArchived] = React.useState(false);
  return (
    <CommandSearch open pending={pending} preview={preview}>
      <CommandSearchInput />
      <CommandSearchScopes
        scopes={SCOPES}
        value={scope}
        maxVisible={maxVisible}
        onValueChange={(value) => {
          setScope(value);
          onScope?.(value);
        }}
        includeArchived={archived}
        onIncludeArchivedChange={(value) => {
          setArchived(value);
          onArchived?.(value);
        }}
      />
      <CommandSearchResults>
        {children ?? (
          <CommandGroup heading="Pages">
            <CommandItem value="spec">Spec v2</CommandItem>
            <CommandItem value="notes">Meeting notes</CommandItem>
          </CommandGroup>
        )}
      </CommandSearchResults>
    </CommandSearch>
  );
}

const q = (slot: string) =>
  document.querySelector<HTMLElement>(`[data-slot="${slot}"]`);

/** The dialog mounts its popup after the first commit: wait for the results list. */
const opened = () => expect.poll(() => q("command-list")).not.toBeNull();

test("More lists the overflow scopes and Include archived; a picked scope names and presses the trigger", async () => {
  const onScope = vi.fn();
  const onArchived = vi.fn();
  const screen = await render(
    <Palette maxVisible={7} onScope={onScope} onArchived={onArchived} />,
  );
  q("command-search-more")!.click();
  await expect
    .element(screen.getByRole("menuitemradio", { name: "Customers" }))
    .toBeInTheDocument();
  await expect
    .element(screen.getByRole("menuitemcheckbox", { name: "Include archived" }))
    .not.toBeChecked();
  (
    screen
      .getByRole("menuitemradio", { name: "Products" })
      .element() as HTMLElement
  ).click();
  expect(onScope).toHaveBeenCalledWith("products");
  await expect
    .poll(() => q("command-search-more")?.textContent)
    .toBe("Products");
  // The pick closes More and hands the keyboard back to the field: the next key types.
  await expect.poll(() => q("command-search-more-content")).toBeNull();
  await expect
    .poll(() => document.activeElement?.hasAttribute("cmdk-input"))
    .toBe(true);
  await userEvent.keyboard("a");
  expect((document.activeElement as HTMLInputElement).value).toBe("a");
  expect(q("command-search-more")?.getAttribute("data-state")).toBe("on");
  // No visible chip is pressed while the scope sits in More.
  expect(
    q("command-search-scopes")!.querySelector('[aria-pressed="true"]'),
  ).toBeNull();

  q("command-search-more")!.click();
  const archived = screen.getByRole("menuitemcheckbox", {
    name: "Include archived",
  });
  await expect.element(archived).toBeInTheDocument();
  (archived.element() as HTMLElement).click();
  expect(onArchived).toHaveBeenCalledWith(true);
  await expect.poll(() => q("command-search-archived-dot")).not.toBeNull();
});

test("a visible chip picks its scope", async () => {
  const onScope = vi.fn();
  const screen = await render(<Palette maxVisible={7} onScope={onScope} />);
  (
    screen.getByRole("button", { name: "Tables" }).element() as HTMLElement
  ).click();
  expect(onScope).toHaveBeenCalledWith("tables");
  await expect
    .element(screen.getByRole("button", { name: "Tables" }))
    .toHaveAttribute("aria-pressed", "true");
});

test("over the bar's box, the Ask chip sits in the field and Enter presses it", async () => {
  const onAsk = vi.fn();
  const screen = await render(
    <CommandSearch open placement="bar">
      <CommandSearchInput
        placeholder="Search or ask anything…"
        trailing={
          <button type="button" onClick={onAsk}>
            Ask William
          </button>
        }
      />
      <CommandSearchResults>
        <CommandGroup heading="Pages">
          <CommandItem value="spec">Spec v2</CommandItem>
        </CommandGroup>
      </CommandSearchResults>
    </CommandSearch>,
  );
  await opened();
  // The chip sits inside the field's wrapper, so it reads as part of the box.
  expect(
    q("command-search-input")!.contains(q("command-search-trailing")),
  ).toBe(true);
  // The test page has no stylesheet, so the dialog's backdrop covers it: click the element.
  (
    screen.getByRole("button", { name: "Ask William" }).element() as HTMLElement
  ).click();
  expect(onAsk).toHaveBeenCalledOnce();
  // Enter on the chip presses it, not the highlighted result.
  (
    screen.getByRole("button", { name: "Ask William" }).element() as HTMLElement
  ).focus();
  await userEvent.keyboard("{Enter}");
  expect(onAsk).toHaveBeenCalledTimes(2);
});
