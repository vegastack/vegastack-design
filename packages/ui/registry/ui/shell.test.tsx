import * as React from "react";
import { render } from "vitest-browser-react";
import { afterEach, expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { CircleHelp, Home, ListChecks } from "lucide-react";
import { Button } from "./button";
import { TopBar, TopBarCenter, TopBarLeading, TopBarTrailing } from "./top-bar";
import { NavTree, NavTreeItem, NavTreeSection } from "./nav-tree";
import { Rail, RailItem } from "./rail";
import {
  Shell,
  ShellColumn,
  ShellColumnHeader,
  ShellColumnSwitch,
  ShellColumnToggle,
  ShellMain,
  ShellPage,
  ShellTopBar,
  ShellTopBarAccount,
  ShellTopBarActions,
  ShellTopBarStart,
  ShellTopBarTitle,
} from "./shell";
import { ShellStateScript } from "./shell-scripts";
import "../../test/geometry.css";

afterEach(() => {
  const html = document.documentElement;
  html.removeAttribute("data-shell-col");
  html.removeAttribute("data-desktop-titlebar");
  html.style.removeProperty("--shell-column-saved");
  document.cookie = "vs_shell_column=; max-age=0; path=/";
});

function Frame({
  width,
  column = true,
  columnWidth,
  module = "Tasks",
  assistant,
}: {
  width: number;
  columnWidth?: number;
  column?: boolean;
  module?: string;
  assistant?: React.ReactNode;
}) {
  return (
    <div style={{ width, height: 600 }}>
      <Shell
        fill="parent"
        columnWidth={columnWidth}
        assistant={assistant}
        globalBar={
          <TopBar>
            <TopBarLeading>
              <ShellColumnToggle />
            </TopBarLeading>
            <TopBarCenter />
            <TopBarTrailing />
          </TopBar>
        }
        rail={
          <Rail>
            <RailItem icon={<Home />} label="Home" href="#home" />
            <RailItem
              icon={<ListChecks />}
              label="Tasks"
              href="#tasks"
              badge={120}
              active
            />
          </Rail>
        }
        column={
          column ? (
            <ShellColumn label="Tasks">
              <NavTree>
                <NavTreeSection label="Views">
                  <NavTreeItem label="My tasks" count={3} href="#mine" active />
                </NavTreeSection>
              </NavTree>
            </ShellColumn>
          ) : null
        }
      >
        <ShellTopBar>
          <ShellColumnSwitch
            media={<span data-testid="logo" className="size-7" />}
          >
            {module}
          </ShellColumnSwitch>
          <ShellTopBarTitle>My tasks</ShellTopBarTitle>
          <ShellTopBarAccount>
            <Button variant="ghost" size="icon-lg" aria-label="Help">
              <CircleHelp />
            </Button>
            <Button variant="ghost" size="icon-lg" aria-label="Account">
              <Home />
            </Button>
          </ShellTopBarAccount>
        </ShellTopBar>
        <ShellMain>
          <ShellPage>Page</ShellPage>
        </ShellMain>
      </Shell>
    </div>
  );
}

const shell = () => document.querySelector<HTMLElement>('[data-slot="shell"]')!;
const settled = () =>
  expect.poll(() => shell().dataset.tier, { timeout: 2000 }).toBeTruthy();

test("⌘\\ folds and unfolds the column and keeps the choice in the cookie", async () => {
  await render(<Frame width={1440} />);
  await settled();
  expect(shell().dataset.column).toBe("shown");
  await userEvent.keyboard("{Meta>}\\{/Meta}");
  await expect.poll(() => shell().dataset.column).toBe("folded");
  expect(document.documentElement.dataset.shellCol).toBe("closed");
  // No width: nobody chose one, so a later default still reaches this person.
  expect(document.cookie).toMatch(/vs_shell_column=closed(;|$)/);
  await userEvent.keyboard("{Meta>}\\{/Meta}");
  await expect.poll(() => shell().dataset.column).toBe("shown");
});

test("only a drag keeps a width: it outlives folding, a click keeps none, a double-click forgets it", async () => {
  await render(<Frame width={1440} />);
  await settled();
  const edge = document.querySelector<HTMLElement>(
    '[data-slot="shell-resize"]',
  )!;
  edge.setPointerCapture = () => {};
  const point = (type: string, clientX: number) =>
    edge.dispatchEvent(
      new PointerEvent(type, {
        clientX,
        button: 0,
        pointerId: 1,
        bubbles: true,
      }),
    );
  point("pointerdown", 300);
  point("pointerup", 300);
  expect(document.cookie).not.toContain("vs_shell_column=");
  point("pointerdown", 300);
  point("pointermove", 330);
  point("pointerup", 330);
  expect(document.cookie).toMatch(/vs_shell_column=open:294(;|$)/);
  await userEvent.keyboard("{Meta>}\\{/Meta}");
  await expect
    .poll(() => document.cookie)
    .toMatch(/vs_shell_column=closed:294(;|$)/);
  await userEvent.keyboard("{Meta>}\\{/Meta}");
  edge.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
  expect(document.cookie).toMatch(/vs_shell_column=open(;|$)/);
});

test("on a tablet ▤ slides the column over the page, and Escape puts it away", async () => {
  await render(<Frame width={820} />);
  await settled();
  expect(shell().dataset.column).toBe("folded");
  const toggle = [
    ...document.querySelectorAll<HTMLElement>(
      '[data-slot="shell-column-toggle"]',
    ),
  ].find((b) => b.checkVisibility())!;
  toggle.click();
  await expect.poll(() => shell().dataset.column).toBe("over");
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => shell().dataset.column).toBe("folded");
});

test("F6 moves between the global bar, the rail, the column, the top bar and the page", async () => {
  await render(<Frame width={1440} />);
  await settled();
  const regions: string[] = [];
  for (let i = 0; i < 5; i++) {
    await userEvent.keyboard("{F6}");
    regions.push(
      (document.activeElement as HTMLElement).dataset.shellRegion ?? "",
    );
  }
  expect(regions).toEqual(["global-bar", "rail", "column", "topbar", "main"]);
});

test("the state script's mark wins over the server's column default", async () => {
  document.cookie = "vs_shell_column=closed:300; path=/";
  const script = document.createElement("script");
  const { container } = await render(<ShellStateScript />);
  script.textContent = container.querySelector("script")!.textContent;
  document.head.append(script);
  script.remove();
  expect(document.documentElement.dataset.shellCol).toBe("closed");
  expect(
    document.documentElement.style.getPropertyValue("--shell-column-saved"),
  ).toBe("300px");
  await render(<Frame width={1440} />);
  await settled();
  expect(shell().dataset.column).toBe("folded");
});

const columnSwitch = () =>
  document.querySelector<HTMLElement>('[data-slot="shell-column-switch"]')!;

test("on a phone the places button (logo, module, ⌄) opens the column as a sheet, and focus comes back to it", async () => {
  await render(<Frame width={390} />);
  await settled();
  expect(getComputedStyle(columnSwitch()).display).not.toBe("none");
  expect(columnSwitch().textContent).toBe("Tasks");
  expect(columnSwitch().querySelector('[data-testid="logo"]')).not.toBeNull();
  // A 36px button, a 44px+ target on touch.
  expect(columnSwitch().getBoundingClientRect().height).toBe(36);
  await userEvent.click(columnSwitch());
  await expect.poll(() => shell().dataset.column).toBe("over");
  expect(columnSwitch().getAttribute("aria-expanded")).toBe("true");
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => shell().dataset.column).toBe("none");
  expect(document.activeElement).toBe(columnSwitch());
});

test("on a phone focus comes back to the places button even when a tap never focused it (iOS Safari)", async () => {
  await render(<Frame width={390} />);
  await settled();
  // A tap in Safari doesn't focus a button: a click with nothing focused.
  (document.activeElement as HTMLElement | null)?.blur();
  columnSwitch().click();
  await expect.poll(() => shell().dataset.column).toBe("over");
  // The page behind the sheet went inert; focus dropped to the body.
  (document.activeElement as HTMLElement | null)?.blur();
  expect(document.activeElement).toBe(document.body);
  await userEvent.keyboard("{Escape}");
  await expect.poll(() => shell().dataset.column).toBe("none");
  expect(document.activeElement).toBe(columnSwitch());
});

test("on a phone a drag down the column sheet moves it, never the page, and closes it", async () => {
  await render(<Frame width={390} />);
  await settled();
  await userEvent.click(columnSwitch());
  await expect.poll(() => shell().dataset.column).toBe("over");
  const sheet = document.querySelector<HTMLElement>(
    '[data-slot="shell-column-area"]',
  )!;
  const top = sheet.getBoundingClientRect().top + 8;
  const touch = (y: number) =>
    new Touch({ identifier: 1, target: sheet, clientX: 100, clientY: y });
  const send = (type: string, y: number) => {
    const event = new TouchEvent(type, {
      bubbles: true,
      cancelable: true,
      touches: type === "touchend" ? [] : [touch(y)],
      changedTouches: [touch(y)],
    });
    sheet.dispatchEvent(event);
    return event;
  };
  send("touchstart", top);
  // A short drag moves the sheet with the finger and keeps the page (and pull-to-refresh) still.
  expect(send("touchmove", top + 40).defaultPrevented).toBe(true);
  expect(sheet.style.translate).toBe("0px 40px");
  // Held, then let go short of the threshold: it settles back open.
  await new Promise((r) => setTimeout(r, 250));
  send("touchend", top + 40);
  expect(shell().dataset.column).toBe("over");
  expect(sheet.style.translate).toBe("");
  // A cancelled touch (the browser took the gesture) puts the sheet back and leaves it open.
  send("touchstart", top);
  send("touchmove", top + 160);
  send("touchcancel", top + 160);
  expect(shell().dataset.column).toBe("over");
  expect(sheet.style.translate).toBe("");
  // Past the threshold it closes.
  send("touchstart", top);
  send("touchmove", top + 60);
  send("touchmove", top + 160);
  send("touchend", top + 160);
  await expect.poll(() => shell().dataset.column).toBe("none");
  expect(sheet.style.translate).toBe("");
});

test("picking a place in a column that slid over closes it; folding a parent does not", async () => {
  await render(
    <div style={{ width: 820, height: 600 }}>
      <Shell
        fill="parent"
        globalBar={
          <TopBar>
            <TopBarLeading>
              <ShellColumnToggle />
            </TopBarLeading>
            <TopBarCenter />
            <TopBarTrailing />
          </TopBar>
        }
        rail={<Rail />}
        column={
          <ShellColumn label="Spaces">
            <NavTree>
              <NavTreeSection>
                <NavTreeItem label="Design">
                  <NavTreeItem label="Board" onClick={() => {}} />
                </NavTreeItem>
              </NavTreeSection>
            </NavTree>
          </ShellColumn>
        }
      >
        <ShellMain>
          <ShellPage>Page</ShellPage>
        </ShellMain>
      </Shell>
    </div>,
  );
  await settled();
  document
    .querySelector<HTMLElement>('[data-slot="shell-column-toggle"]')!
    .click();
  await expect.poll(() => shell().dataset.column).toBe("over");
  const row = (name: string) =>
    [
      ...document.querySelectorAll<HTMLElement>('[data-slot="nav-tree-item"]'),
    ].find((el) => el.textContent === name)!;
  await userEvent.click(row("Design"));
  expect(row("Design").getAttribute("aria-expanded")).toBe("true");
  expect(row("Board").checkVisibility()).toBe(true);
  expect(shell().dataset.column).toBe("over");
  await userEvent.click(row("Board"));
  await expect.poll(() => shell().dataset.column).toBe("folded");
});

test("the bar's height is `--shell-topbar-height` at every width, the column's first row too", async () => {
  for (const [width, height] of [
    [390, 56],
    [900, 48],
  ] as const) {
    const screen = await render(
      <div style={{ width, height: 600 }}>
        <Shell
          fill="parent"
          rail={null}
          column={
            <ShellColumn label="Tasks">
              <ShellColumnHeader title="Tasks" />
            </ShellColumn>
          }
        >
          <ShellTopBar>
            <ShellTopBarTitle>My tasks</ShellTopBarTitle>
          </ShellTopBar>
          <ShellMain>
            <div
              data-testid="under"
              style={{ height: "calc(600px - var(--shell-topbar-height))" }}
            />
          </ShellMain>
        </Shell>
      </div>,
    );
    await settled();
    const heightOf = (selector: string) =>
      document.querySelector<HTMLElement>(selector)!.offsetHeight;
    expect(heightOf('[data-slot="shell-topbar"]')).toBe(height);
    expect(heightOf('[data-slot="shell-column-header"]')).toBe(height);
    // On a phone, where the page has no card around it, what it sizes by the token fills the rest.
    if (width < 640) {
      expect(heightOf('[data-testid="under"]')).toBe(600 - height);
      const content = document.querySelector('[data-slot="shell-content"]')!;
      expect(content.scrollHeight).toBe(content.clientHeight);
    }
    await screen.unmount();
  }
});

test("on a phone the top bar's way back and actions stand at its ends in glass, with the title centred between them", async () => {
  await render(
    <div style={{ width: 390, height: 600 }}>
      <Shell fill="parent" rail={null}>
        <ShellTopBar phone="pushed">
          <ShellTopBarStart>
            <Button variant="ghost" size="icon" aria-label="Back to Tasks">
              <Home />
            </Button>
          </ShellTopBarStart>
          <ShellTopBarTitle>Samples</ShellTopBarTitle>
          <ShellTopBarActions>
            <Button variant="ghost" size="icon-sm" aria-label="Share">
              <ListChecks />
            </Button>
            <Button variant="ghost" size="icon-sm" aria-label="More">
              <CircleHelp />
            </Button>
          </ShellTopBarActions>
        </ShellTopBar>
        <ShellMain>
          <h1 data-slot="page-header-title" className="text-page-title">
            Samples
          </h1>
        </ShellMain>
      </Shell>
    </div>,
  );
  await settled();
  const box = (slot: string) =>
    document.querySelector(`[data-slot="${slot}"]`)!.getBoundingClientRect();
  const bar = box("shell-topbar");
  const start = box("shell-topbar-start");
  const actions = box("shell-topbar-actions");
  const title = document
    .querySelector('[data-slot="shell-topbar-title"] h1')!
    .getBoundingClientRect();
  expect([start.width, start.height, actions.height]).toEqual([44, 44, 44]);
  // Its wash is solid to its own edge: no row shows between it and what a page sticks under it.
  const wash = getComputedStyle(
    document.querySelector('[data-slot="shell-topbar"]')!,
    "::before",
  );
  expect(parseFloat(wash.height)).toBe(bar.height + 16);
  expect(wash.maskImage).toMatch(/^linear-gradient\(to top.* 16px\)$/);
  expect(start.left - bar.left).toBe(16);
  expect(bar.right - actions.right).toBe(16);
  expect(title.left + title.width / 2).toBeCloseTo(bar.left + bar.width / 2, 0);
  // The page's name is said once: the bar has it.
  expect(box("page-header-title").height).toBe(0);
});

test("on a phone nothing covers the page's first line until it has scrolled under the top bar", async () => {
  await render(
    <div style={{ width: 390, height: 600 }}>
      <Shell fill="parent" rail={null}>
        <ShellTopBar phone="pushed">
          <ShellTopBarTitle>Samples</ShellTopBarTitle>
        </ShellTopBar>
        <ShellMain>
          <div style={{ minHeight: 2000 }} />
        </ShellMain>
      </Shell>
    </div>,
  );
  await settled();
  const wash = () =>
    getComputedStyle(
      document.querySelector('[data-slot="shell-topbar"]')!,
      "::before",
    ).opacity;
  await expect.poll(wash).toBe("0");
  document.querySelector('[data-slot="shell-content"]')!.scrollTop = 40;
  await expect.poll(wash).toBe("1");
});
