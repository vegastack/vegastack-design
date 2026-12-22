import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, onTestFinished, test } from "vitest";
// The compiled lane stylesheet as a STRING, mounted only by the route-list scroll test: the rest of
// this file is structural and gives its scroll boxes inline.
import geometryCss from "../../test/geometry.css?inline";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";
import { DirectionProvider } from "./direction";
import { RouteTabs } from "./route-tabs";

/**
 * Index a collection and prove the element is there. The package runs with
 * `noUncheckedIndexedAccess`, so `list[i]` is `T | undefined`; this narrows it by ASSERTING the
 * element exists rather than by asserting it away, so a missing element fails the test it is in.
 */
function at<T extends Element>(list: ArrayLike<T>, index: number): T {
  const element = list[index];
  expect(element, `element at index ${index} must be present`).toBeDefined();
  return element as T;
}

function Subject(props: React.ComponentProps<typeof Tabs>) {
  return (
    <Tabs defaultValue="account" {...props}>
      <TabsList>
        <TabsTrigger value="account">Account</TabsTrigger>
        <TabsTrigger value="password">Password</TabsTrigger>
      </TabsList>
      <TabsContent value="account">
        Make changes to your account here.
      </TabsContent>
      <TabsContent value="password">Change your password here.</TabsContent>
    </Tabs>
  );
}

test("activating a trigger swaps the panel (Usage)", async () => {
  const screen = await render(<Subject />);
  await userEvent.click(screen.getByRole("tab", { name: "Password" }));
  await expect
    .element(screen.getByText("Change your password here."))
    .toBeInTheDocument();
  expect(
    screen.container.querySelector('[data-slot="tabs-trigger"][data-active]')
      ?.textContent,
  ).toBe("Password");
});

test("vertical tabs announce and move vertically", async () => {
  const screen = await render(
    <Tabs orientation="vertical" defaultValue="a">
      <TabsList>
        <TabsTrigger value="a">A</TabsTrigger>
        <TabsTrigger value="b">B</TabsTrigger>
      </TabsList>
    </Tabs>,
  );
  await expect
    .element(screen.getByRole("tablist"))
    .toHaveAttribute("aria-orientation", "vertical");
  await userEvent.click(screen.getByRole("tab", { name: "A" }));
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(screen.getByRole("tab", { name: "B" })).toHaveFocus();
});

test("A11Y-20: a vertical list ignores the horizontal arrows (Vertical, keyboard)", async () => {
  const screen = await render(<Subject orientation="vertical" />);
  await userEvent.tab();
  const tabs = [...screen.container.querySelectorAll('[role="tab"]')];
  expect(document.activeElement).toBe(tabs[0]);
  await userEvent.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(tabs[0]);
  await userEvent.keyboard("{ArrowDown}");
  expect(document.activeElement).toBe(tabs[1]);
  await userEvent.keyboard("{ArrowUp}");
  expect(document.activeElement).toBe(tabs[0]);
});

test("A11Y-20: the horizontal default is unchanged — no aria-orientation, and ArrowDown does not move (Vertical)", async () => {
  const screen = await render(<Subject />);
  const list = screen.getByRole("tablist").element();
  expect(list.getAttribute("aria-orientation")).toBeNull();
  expect(list.getAttribute("data-orientation")).toBe("horizontal");
  await userEvent.tab();
  const tabs = [...screen.container.querySelectorAll('[role="tab"]')];
  await userEvent.keyboard("{ArrowDown}");
  expect(document.activeElement).toBe(tabs[0]);
  await userEvent.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(tabs[1]);
});

test("a disabled trigger cannot be activated (Disabled)", async () => {
  const screen = await render(
    <Tabs defaultValue="home">
      <TabsList>
        <TabsTrigger value="home">Home</TabsTrigger>
        <TabsTrigger value="settings" disabled>
          Disabled
        </TabsTrigger>
      </TabsList>
      <TabsContent value="home">Home panel</TabsContent>
      <TabsContent value="settings">Settings panel</TabsContent>
    </Tabs>,
  );
  const disabled = at(screen.container.querySelectorAll('[role="tab"]'), 1);
  expect(
    disabled.hasAttribute("disabled") ||
      disabled.getAttribute("aria-disabled") === "true",
  ).toBe(true);
  await userEvent.click(disabled, { force: true });
  await expect.element(screen.getByText("Home panel")).toBeInTheDocument();
  expect(screen.container.textContent).not.toContain("Settings panel");
});

test("arrow keys move the selection along the list (Usage, keyboard)", async () => {
  const screen = await render(<Subject />);
  await userEvent.tab();
  const tabs = [...screen.container.querySelectorAll('[role="tab"]')];
  expect(document.activeElement).toBe(tabs[0]);
  await userEvent.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(tabs[1]);
  // Base UI activates manually, not on focus: the arrow moves the roving stop, Enter commits it.
  expect(at(tabs, 1).getAttribute("aria-selected")).toBe("false");
  await userEvent.keyboard("{Enter}");
  await expect
    .element(screen.getByText("Change your password here."))
    .toBeInTheDocument();
});

test("RTL: the arrow keys follow the reading direction (RTL)", async () => {
  const screen = await render(
    <DirectionProvider direction="rtl">
      <div dir="rtl">
        <Subject />
      </div>
    </DirectionProvider>,
  );
  const tabs = [...screen.container.querySelectorAll('[role="tab"]')];
  await userEvent.tab();
  expect(document.activeElement).toBe(tabs[0]);
  // Under RTL the NEXT tab is to the LEFT, so ArrowLeft advances and ArrowRight goes back.
  await userEvent.keyboard("{ArrowLeft}");
  expect(document.activeElement).toBe(tabs[1]);
  await userEvent.keyboard("{ArrowRight}");
  expect(document.activeElement).toBe(tabs[0]);
});

const MANY = [
  "Overview",
  "Activity",
  "Members",
  "Billing",
  "Integrations",
  "Security",
  "Notifications",
  "Advanced",
] as const;

/**
 * Eight line tabs in a 200px box. This lane compiles no Tailwind, so the list's scroll box is
 * given inline — the declarations `overflow="scroll"` compiles to, `relative` included, which makes
 * the list the triggers' offset parent that Base UI's own keyboard scroll measures against — and
 * what is under test is the reveal logic, not the utilities.
 */
function Many(props: Omit<React.ComponentProps<typeof Tabs>, "children">) {
  return (
    <div style={{ width: 200 }}>
      <Tabs {...props}>
        <TabsList
          variant="line"
          style={{
            display: "flex",
            position: "relative",
            maxWidth: "100%",
            overflowX: "auto",
          }}
        >
          {MANY.map((label) => (
            <TabsTrigger
              key={label}
              value={label.toLowerCase()}
              style={{ flex: "none", padding: "0 16px" }}
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  );
}

function inView(list: HTMLElement, name: string) {
  const tab = [...list.querySelectorAll('[role="tab"]')].find(
    (element) => element.textContent === name,
  )!;
  const box = list.getBoundingClientRect();
  const rect = tab.getBoundingClientRect();
  // 1px absorbs sub-pixel text widths: `scrollWidth` is an integer, so the last fraction of a
  // pixel of the final trigger can never be scrolled to.
  return rect.left >= box.left - 1 && rect.right <= box.right + 1;
}

test("LAY-14: the active trigger is scrolled into view on mount", async () => {
  const screen = await render(<Many defaultValue="advanced" />);
  const list = screen.getByRole("tablist").element() as HTMLElement;
  expect(list.scrollWidth).toBeGreaterThan(list.clientWidth);
  await expect.poll(() => inView(list, "Advanced")).toBe(true);
  expect(list.scrollLeft).toBeGreaterThan(0);
  // Only the list moved: the page did not.
  expect(document.scrollingElement!.scrollLeft).toBe(0);
});

test("LAY-14: a controlled value from outside scrolls its trigger into view", async () => {
  function Controlled() {
    const [value, setValue] = React.useState("overview");
    return (
      <>
        <button type="button" onClick={() => setValue("advanced")}>
          Jump to the end
        </button>
        <button type="button" onClick={() => setValue("overview")}>
          Jump to the start
        </button>
        <Many value={value} onValueChange={setValue} />
      </>
    );
  }
  const screen = await render(<Controlled />);
  const list = screen.getByRole("tablist").element() as HTMLElement;
  expect(inView(list, "Advanced")).toBe(false);
  await userEvent.click(
    screen.getByRole("button", { name: "Jump to the end" }),
  );
  await expect.poll(() => inView(list, "Advanced")).toBe(true);
  await userEvent.click(
    screen.getByRole("button", { name: "Jump to the start" }),
  );
  await expect.poll(() => inView(list, "Overview")).toBe(true);
  expect(list.scrollLeft).toBe(0);
});

test("LAY-14: arrowing to an off-screen tab scrolls it into view", async () => {
  const screen = await render(<Many defaultValue="overview" />);
  const list = screen.getByRole("tablist").element() as HTMLElement;
  await userEvent.tab();
  // End jumps the roving stop to the last tab; the focus move is what brings it into view.
  await userEvent.keyboard("{End}");
  expect(document.activeElement?.textContent).toBe("Advanced");
  await expect.poll(() => inView(list, "Advanced")).toBe(true);
  await userEvent.keyboard("{Home}");
  await expect.poll(() => inView(list, "Overview")).toBe(true);
});

test("LAY-14 menu: a list that does not fit folds into one dropdown, and the menu picks a tab", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  function Harness({ width }: { width: number }) {
    return (
      <div style={{ width }}>
        <Tabs defaultValue="mine">
          <TabsList size="sm" overflow="menu" aria-label="Scope">
            <TabsTrigger value="mine">My tasks</TabsTrigger>
            <>
              <TabsTrigger value="created">Created by me</TabsTrigger>
              <TabsTrigger value="shared">Shared with me</TabsTrigger>
            </>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>
          <TabsContent value="all">Everything</TabsContent>
        </Tabs>
      </div>
    );
  }
  const screen = await render(<Harness width={800} />);
  expect(
    document
      .querySelector('[data-slot="tabs-fold"]')!
      .hasAttribute("data-folded"),
  ).toBe(false);
  await expect
    .element(screen.getByRole("tab", { name: "My tasks" }))
    .toBeVisible();
  await screen.rerender(<Harness width={140} />);
  await expect
    .poll(() =>
      document
        .querySelector('[data-slot="tabs-fold"]')!
        .hasAttribute("data-folded"),
    )
    .toBe(true);
  // Folded, the hidden list leaves the tab order and the accessibility tree.
  await expect
    .element(screen.getByRole("tab", { name: "My tasks" }))
    .not.toBeInTheDocument();
  await screen.getByRole("button", { name: "Scope: My tasks" }).click();
  // Tabs inside a fragment are listed too.
  await expect
    .element(screen.getByRole("menuitemradio", { name: "Shared with me" }))
    .toBeVisible();
  await screen.getByRole("menuitemradio", { name: "All" }).click();
  await expect.element(screen.getByText("Everything")).toBeVisible();
});

test("line tabs stand at the start, as wide as their words, over a full-width baseline", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const triggers = (
    <>
      <TabsTrigger value="a">Notes</TabsTrigger>
      <TabsTrigger value="b">Transcript</TabsTrigger>
    </>
  );
  const screen = await render(
    <div style={{ width: 600 }}>
      <Tabs defaultValue="a" data-testid="tabs">
        <TabsList variant="line">{triggers}</TabsList>
      </Tabs>
      <RouteTabs
        data-testid="route"
        label="Connections"
        variant="line"
        currentHref="/a"
        tabs={[
          { href: "/a", label: "Notes" },
          { href: "/b", label: "Transcript" },
        ]}
      />
      <Tabs defaultValue="a" orientation="vertical" data-testid="vertical">
        <TabsList variant="line">{triggers}</TabsList>
      </Tabs>
    </div>,
  );
  const boxes = (id: string) => {
    const root = screen.getByTestId(id).element();
    return {
      list: root
        .querySelector("[data-slot=tabs-list]")!
        .getBoundingClientRect(),
      tabs: [...root.querySelectorAll("[data-slot=tabs-trigger]")].map((tab) =>
        tab.getBoundingClientRect(),
      ),
    };
  };
  for (const id of ["tabs", "route"]) {
    const { list, tabs } = boxes(id);
    expect(list.width).toBeCloseTo(600, 0);
    expect(tabs[0]!.left - list.left).toBeLessThan(8);
    expect(tabs[1]!.right - list.left).toBeLessThan(220);
  }
  // A vertical list's tabs still share its width.
  const { tabs } = boxes("vertical");
  expect(tabs[0]!.width).toBeCloseTo(tabs[1]!.width, 0);
});
