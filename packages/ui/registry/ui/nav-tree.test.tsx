import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { Hexagon, ListChecks, MoreHorizontal } from "lucide-react";
import { Button } from "./button";
import { NavTree, NavTreeItem, NavTreeSection } from "./nav-tree";
import "../../test/geometry.css";

function Tree({ size }: { size?: "default" | "touch" }) {
  return (
    <nav aria-label="Spaces" style={{ width: 240 }}>
      <NavTree size={size}>
        <NavTreeSection>
          <NavTreeItem
            icon={<ListChecks />}
            label="My tasks"
            count={12}
            href="#mine"
            active
          />
        </NavTreeSection>
        <NavTreeSection label="Spaces">
          <NavTreeItem
            icon={<Hexagon />}
            label="General"
            href="#general"
            defaultOpen
            action={
              <Button variant="ghost" size="icon-xs" aria-label="General menu">
                <MoreHorizontal />
              </Button>
            }
          >
            <NavTreeItem label="Launch plan" href="#launch" />
            <NavTreeItem label="Pricing review" count={0} href="#pricing" />
          </NavTreeItem>
          <NavTreeItem icon={<Hexagon />} label="Design">
            <NavTreeItem label="Shell layout" href="#shell" />
          </NavTreeItem>
        </NavTreeSection>
      </NavTree>
    </nav>
  );
}

const row = (name: string) =>
  [
    ...document.querySelectorAll<HTMLElement>('[data-slot="nav-tree-item"]'),
  ].find((el) => el.textContent?.startsWith(name))!;

test("a parent with no link folds on a click; the fold control says whether it is open", async () => {
  await render(<Tree />);
  const design = row("Design");
  const group = () =>
    design.closest("li")!.querySelector('[data-slot="nav-tree-group"]')!;
  expect(group().hasAttribute("hidden")).toBe(true);
  expect(design.getAttribute("aria-expanded")).toBe("false");
  await userEvent.click(design);
  expect(group().hasAttribute("hidden")).toBe(false);
  expect(design.getAttribute("aria-expanded")).toBe("true");
});

test("arrow keys move between visible rows, → opens and enters a parent, ← folds and returns", async () => {
  await render(<Tree />);
  row("My tasks").focus();
  await userEvent.keyboard("{ArrowDown}");
  expect(document.activeElement).toBe(row("General"));
  await userEvent.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(row("Launch plan"));
  await userEvent.keyboard("{ArrowLeft}");
  expect(document.activeElement).toBe(row("General"));
  await userEvent.keyboard("{ArrowLeft}");
  const generalFold = row("General")
    .closest("li")!
    .querySelector('[data-slot="nav-tree-fold"]')!;
  expect(generalFold.getAttribute("aria-expanded")).toBe("false");
  // Folded children are skipped.
  await userEvent.keyboard("{ArrowDown}");
  expect(document.activeElement).toBe(row("Design"));
  await userEvent.keyboard("{ArrowRight}");
  expect(row("Design").getAttribute("aria-expanded")).toBe("true");
  await userEvent.keyboard("{End}");
  expect(document.activeElement).toBe(row("Shell layout"));
  await userEvent.keyboard("{Home}");
  expect(document.activeElement).toBe(row("My tasks"));
});

test("the arrow keys skip a disabled row, and → enters a parent at its first enabled child", async () => {
  await render(
    <nav aria-label="Views">
      <NavTree>
        <NavTreeSection>
          <NavTreeItem label="One" href="#one" />
          <NavTreeItem label="Two" render={<button type="button" disabled />} />
          <NavTreeItem label="Three" href="#three" defaultOpen>
            <NavTreeItem
              label="Locked"
              render={<button type="button" disabled />}
            />
            <NavTreeItem label="Open" href="#open" />
          </NavTreeItem>
        </NavTreeSection>
      </NavTree>
    </nav>,
  );
  row("One").focus();
  await userEvent.keyboard("{ArrowDown}");
  expect(document.activeElement).toBe(row("Three"));
  await userEvent.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(row("Open"));
  await userEvent.keyboard("{Home}");
  expect(document.activeElement).toBe(row("One"));
});
