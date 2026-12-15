import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import "../../test/geometry.css";
import {
  PermissionTable,
  PermissionTableSkeleton,
  type PermissionTableOption,
  type PermissionTableRow,
} from "./permission-table";

type Level = "edit" | "view" | "none";

const OPTIONS: PermissionTableOption<Level>[] = [
  { value: "edit", label: "Can edit", description: "Change and share." },
  { value: "view", label: "Can view", description: "Read only." },
  { value: "none", label: "No access" },
];

const leaf = (
  id: string,
  label: string,
  overrides: Partial<PermissionTableRow<Level>> = {},
): PermissionTableRow<Level> => ({
  id,
  label,
  value: "view",
  inherited: true,
  inheritedFrom: "the group",
  ...overrides,
});

/** A leaf for every document, then a group with its documents. */
const ROWS: PermissionTableRow<Level>[] = [
  leaf("all", "Every document", { inheritedFrom: "the defaults" }),
  {
    id: "folder:plans",
    label: "Plans · 3",
    hint: "Roadmaps and briefs",
    value: "edit",
    inherited: false,
    children: [
      leaf("doc:roadmap", "Roadmap", {
        defaultFrom: "the group",
        rules: [
          {
            key: "r1",
            value: "edit",
            condition: "Only on weekdays",
            editable: true,
          },
          { key: "r2", value: "view", condition: null, editable: true },
        ],
      }),
      leaf("doc:budget", "Budget", {
        locked: { by: "an admin" },
        value: "none",
      }),
      leaf("doc:brief", "Brief", {
        lockable: true,
        allowedValues: ["view", "none"],
        warning: { value: "edit", text: "Anyone in the group can change it." },
      }),
    ],
  },
];

test("draws groups with their targets, locked, inherited and lockable rows, and rules", async () => {
  const screen = await render(
    <PermissionTable
      title="Documents"
      meta="Shared drive"
      options={OPTIONS}
      rows={ROWS}
      onChange={vi.fn()}
      onAddRule={vi.fn()}
      onEditRule={vi.fn()}
      onRemoveRule={vi.fn()}
      onUseDefault={vi.fn()}
    />,
  );
  await expect
    .element(page.getByRole("region", { name: "Documents" }))
    .toBeVisible();
  const rows = screen.container.querySelectorAll(
    '[data-slot="permission-table-row"]',
  );
  expect(rows).toHaveLength(5);
  expect(rows[0]!.textContent).toContain("From the defaults");
  expect(rows[1]!.hasAttribute("data-group")).toBe(true);
  expect(rows[2]!.hasAttribute("data-inherited")).toBe(true);
  expect(rows[3]!.hasAttribute("data-locked")).toBe(true);
  const rules = screen.container.querySelectorAll(
    '[data-slot="permission-table-rule"]',
  );
  expect(rules).toHaveLength(2);
  // Rule lines use the option labels; an unconditional rule reads its label alone.
  expect(rules[0]!.textContent).toContain("Can edit");
  expect(rules[1]!.textContent).toBe("Can view");
  // Every row keeps the lock column, so the answers line up.
  expect(
    screen.container.querySelectorAll('[data-slot="permission-table-lock"]'),
  ).toHaveLength(5);
  await expectNoA11yViolations(screen.container);
});

test("a menu offers its options narrowed by allowedValues, and a pick reaches onChange with the row id", async () => {
  const onChange = vi.fn();
  await render(
    <PermissionTable
      title="Documents"
      options={OPTIONS}
      rows={ROWS}
      onChange={onChange}
    />,
  );
  await page.getByRole("button", { name: "Every document: Can view" }).click();
  await expect
    .element(page.getByRole("menuitemradio", { name: "Can edit" }))
    .toHaveAccessibleDescription("Change and share.");
  await page.getByRole("menuitemradio", { name: "Can edit" }).click();
  expect(onChange).toHaveBeenCalledWith("all", { value: "edit" });
  await userEvent.keyboard("{Escape}");
  await page.getByRole("button", { name: "Brief: Can view" }).click();
  await expect
    .element(page.getByRole("menuitemradio", { name: "Can edit" }))
    .not.toBeInTheDocument();
  await page.getByRole("menuitemradio", { name: "No access" }).click();
  expect(onChange).toHaveBeenCalledWith("doc:brief", { value: "none" });
  await userEvent.keyboard("{Escape}");
  await page.getByRole("button", { name: "Plans · 3: Can edit" }).click();
  await page.getByRole("menuitemradio", { name: "Can view" }).click();
  expect(onChange).toHaveBeenCalledWith("folder:plans", { value: "view" });
});

test("a leaf beside groups lines its label up with the group labels", async () => {
  const screen = await render(
    <PermissionTable
      title="Documents"
      options={OPTIONS}
      rows={[...ROWS, { ...leaf("folder:empty", "Archive · 0"), children: [] }]}
      onChange={vi.fn()}
    />,
  );
  const rows = screen.container.querySelectorAll(
    '[data-slot="permission-table-row"]',
  );
  const left = (index: number) =>
    rows[index]!.querySelector(
      '[data-slot="permission-table-label"]',
    )!.getBoundingClientRect().left;
  // Every document (a leaf), Plans (a folding group), Archive (an empty group): one label column.
  expect(rows[5]!.textContent).toContain("Archive");
  expect(Math.abs(left(0) - left(1))).toBeLessThan(1);
  expect(Math.abs(left(0) - left(5))).toBeLessThan(1);
  // One fold toggle: the group with targets. An empty group holds the gutter instead.
  expect(
    screen.container.querySelectorAll(
      `button[aria-label^="Hide "], button[aria-label^="Show "]`,
    ),
  ).toHaveLength(1);
});

test("a mixed row reads Mixed and checks nothing; overridden rows say what applies; warnings show on their value", async () => {
  const onChange = vi.fn();
  const screen = await render(
    <PermissionTable
      title="Documents"
      options={OPTIONS}
      rows={[
        { ...ROWS[0]!, mixed: true },
        leaf("doc:a", "A", {
          overriddenBy: { value: "none", reason: "the owner" },
        }),
        leaf("doc:b", "B", {
          value: "edit",
          inherited: false,
          warning: { value: "edit", text: "Anyone can change it." },
        }),
      ]}
      onChange={onChange}
    />,
  );
  const trigger = page.getByRole("button", { name: "Every document: Mixed" });
  await expect.element(trigger).toHaveTextContent("Mixed");
  await trigger.click();
  await expect
    .element(page.getByRole("menuitemradio", { name: /Can view/ }))
    .toHaveAttribute("aria-checked", "false");
  await userEvent.keyboard("{Escape}");
  expect(
    screen.container.querySelector('[data-slot="permission-table-override"]')!
      .textContent,
  ).toBe("Applies as No access: set by the owner");
  expect(
    screen.container.querySelector('[data-slot="permission-table-warning"]')!
      .textContent,
  ).toBe("Anyone can change it.");
});

test("the lock toggle and rule handlers reach the caller; Use the default shows only on a row with its own rules", async () => {
  const onChange = vi.fn();
  const onAddRule = vi.fn();
  const onRemoveRule = vi.fn();
  const onUseDefault = vi.fn();
  const onRuleLockChange = vi.fn();
  await render(
    <PermissionTable
      title="Documents"
      options={OPTIONS}
      rows={ROWS}
      onChange={onChange}
      onAddRule={onAddRule}
      onEditRule={vi.fn()}
      onRemoveRule={onRemoveRule}
      onUseDefault={onUseDefault}
      onRuleLockChange={onRuleLockChange}
    />,
  );
  await page.getByRole("button", { name: "Lock Brief" }).click();
  expect(onChange).toHaveBeenCalledWith("doc:brief", { locked: true });
  await page.getByRole("button", { name: "Roadmap: Can view" }).click();
  const reset = page.getByRole("menuitem", { name: /^Use the default/ });
  await expect.element(reset).toHaveAccessibleDescription("Follows the group.");
  await reset.click();
  expect(onUseDefault).toHaveBeenCalledWith("doc:roadmap");
  await page.getByRole("button", { name: "Brief: Can view" }).click();
  await expect
    .element(page.getByRole("menuitemradio", { name: "No access" }))
    .toBeVisible();
  await expect
    .element(page.getByRole("menuitem", { name: /^Use the default/ }))
    .not.toBeInTheDocument();
  await userEvent.keyboard("{Escape}");
  await page.getByRole("button", { name: "Add a condition: Roadmap" }).click();
  expect(onAddRule).toHaveBeenCalledWith("doc:roadmap");
  await page
    .getByRole("button", { name: "Rule options: Can edit Only on weekdays" })
    .click();
  await page.getByRole("menuitem", { name: "Lock" }).click();
  expect(onRuleLockChange).toHaveBeenCalledWith("doc:roadmap", "r1", true);
  await page
    .getByRole("button", { name: "Rule options: Can edit Only on weekdays" })
    .click();
  await page.getByRole("menuitem", { name: "Remove" }).click();
  expect(onRemoveRule).toHaveBeenCalledWith("doc:roadmap", "r1");
});

test("labels override the words; actions draw in the row", async () => {
  await render(
    <PermissionTable
      title="Documents"
      options={OPTIONS}
      rows={[
        leaf("doc:a", "A", { actions: <span data-testid="pin">pin</span> }),
      ]}
      labels={{
        inheritedFrom: (from) => `Inherited: ${from}`,
        valueLabel: (row, value) => `${row} level: ${value}`,
      }}
      onChange={vi.fn()}
    />,
  );
  await expect.element(page.getByText("Inherited: the group")).toBeVisible();
  await expect
    .element(page.getByRole("button", { name: "A level: Can view" }))
    .toBeVisible();
  await expect.element(page.getByTestId("pin")).toBeVisible();
});

test("read-only shows answers as text; a group folds with aria-expanded", async () => {
  const screen = await render(
    <PermissionTable
      title="Documents"
      options={OPTIONS}
      rows={ROWS}
      readOnly
      onChange={vi.fn()}
    />,
  );
  expect(
    screen.container.querySelectorAll('button[aria-haspopup="menu"]'),
  ).toHaveLength(0);
  expect(screen.container.querySelector("[aria-pressed]")).toBeNull();
  const toggle = page.getByRole("button", { name: "Hide Plans · 3" });
  await expect.element(toggle).toHaveAttribute("aria-expanded", "true");
  await toggle.click();
  await expect
    .element(page.getByRole("button", { name: "Show Plans · 3" }))
    .toHaveAttribute("aria-expanded", "false");
  await expectNoA11yViolations(screen.container);
});

test("past 50 targets: search appears, a group shows 50 then Show all, and a miss says so", async () => {
  const many: PermissionTableRow<Level>[] = [
    {
      ...leaf("folder:all", "Files · 60"),
      children: Array.from({ length: 60 }, (_, index) =>
        leaf(`doc:${index}`, `File ${index + 1}`),
      ),
    },
  ];
  const screen = await render(
    <PermissionTable
      title="Drive"
      options={OPTIONS}
      rows={many}
      defaultExpanded
      onChange={vi.fn()}
    />,
  );
  const rowCount = () =>
    screen.container.querySelectorAll('[data-slot="permission-table-row"]')
      .length;
  expect(rowCount()).toBe(51);
  await page.getByRole("button", { name: "Show all 60" }).click();
  expect(rowCount()).toBe(61);
  const search = page.getByRole("searchbox", { name: "Search Drive" });
  await search.fill("File 42");
  expect(rowCount()).toBe(2);
  await search.fill("nothing here");
  await expect
    .element(page.getByText("No matches for “nothing here”"))
    .toBeVisible();
});

test("empty and loading", async () => {
  const screen = await render(
    <>
      <PermissionTableSkeleton rows={3} />
      <PermissionTable
        title="Slack"
        options={OPTIONS}
        rows={[]}
        onChange={vi.fn()}
      />
    </>,
  );
  expect(
    screen.container.querySelector('[data-slot="permission-table-skeleton"]'),
  ).not.toBeNull();
  await expect.element(page.getByText("Nothing to set")).toBeVisible();
  await expectNoA11yViolations(screen.container);
});

test("a locked row's rules can't be edited or removed", async () => {
  await render(
    <PermissionTable
      title="Documents"
      options={OPTIONS}
      rows={[
        leaf("doc:a", "A", {
          locked: { by: "an admin" },
          rules: [
            { key: "r", value: "none", condition: "Always", editable: true },
          ],
        }),
      ]}
      onChange={vi.fn()}
      onEditRule={vi.fn()}
      onRemoveRule={vi.fn()}
    />,
  );
  await expect
    .element(page.getByRole("button", { name: /Rule options/ }))
    .not.toBeInTheDocument();
  await expect
    .element(page.getByRole("button", { name: "Remove" }))
    .not.toBeInTheDocument();
});

test("groups nest at any depth, and a search keeps a matching group's targets or the matching descendants", async () => {
  const screen = await render(
    <PermissionTable
      title="Drive"
      options={OPTIONS}
      searchable
      rows={[
        {
          ...leaf("folder:a", "Group"),
          children: [
            {
              ...leaf("folder:b", "Plans"),
              children: [leaf("doc:deep", "Deep roadmap")],
            },
            leaf("doc:notes", "Notes"),
          ],
        },
      ]}
      onChange={vi.fn()}
    />,
  );
  await expect.element(page.getByText("Deep roadmap")).toBeVisible();
  const search = page.getByRole("searchbox", { name: "Search Drive" });
  await search.fill("deep");
  await expect.element(page.getByText("Deep roadmap")).toBeVisible();
  await expect.element(page.getByText("Notes")).not.toBeInTheDocument();
  await search.fill("plans");
  await expect.element(page.getByText("Deep roadmap")).toBeVisible();
  // Folding works during a search; a new query opens it again.
  await page.getByRole("button", { name: "Hide Plans" }).click();
  await expect.element(page.getByText("Deep roadmap")).not.toBeInTheDocument();
  await search.fill("plan");
  await expect.element(page.getByText("Deep roadmap")).toBeVisible();
  await search.fill("plans");
  await expect.element(page.getByText("Deep roadmap")).toBeVisible();
  // A fold toggle points at its panel only while the panel is there.
  await search.fill("");
  for (const toggle of screen.container.querySelectorAll(
    "button[aria-controls]",
  )) {
    expect(
      document.getElementById(toggle.getAttribute("aria-controls")!),
    ).not.toBeNull();
  }
  await page.getByRole("button", { name: "Hide Group" }).click();
  expect(
    page
      .getByRole("button", { name: "Show Group" })
      .element()
      .hasAttribute("aria-controls"),
  ).toBe(false);
});
