import "../../test/geometry.css";
import * as React from "react";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import {
  PropertyLabel,
  PropertyList,
  PropertyRow,
  PropertyValue,
} from "./property-list";
import {
  RecordLayout,
  RecordLayoutMain,
  RecordPanel,
  RecordPanelAction,
  RecordPanelItem,
  RecordPanelList,
  RecordPanelProvider,
  RecordPanelSection,
  RecordPanelToggle,
  useRecordPanel,
} from "./record-layout";

function Reveal() {
  const panel = useRecordPanel();
  return (
    <button type="button" onClick={() => panel?.reveal("files")}>
      Show files
    </button>
  );
}

const slot = (name: string) =>
  document.querySelector<HTMLElement>(`[data-slot='${name}']`);

function Record({
  width,
  dockAt,
  open,
  defaultOpen,
  onOpenChange,
  sections,
  onSectionOpenChange,
}: {
  width: number;
  dockAt?: 68 | 69 | 73 | 74 | 75 | 95;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  sections?: Record<string, boolean>;
  onSectionOpenChange?: (value: string, open: boolean) => void;
}) {
  return (
    <RecordPanelProvider
      dockAt={dockAt}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      sections={sections}
      onSectionOpenChange={onSectionOpenChange}
    >
      <header>
        <RecordPanelToggle />
        <Reveal />
      </header>
      <div style={{ width, height: 600, display: "flex" }}>
        <RecordLayout>
          <RecordLayoutMain>
            <h1>Weekly sync</h1>
            <p>Description</p>
          </RecordLayoutMain>
          <RecordPanel>
            <RecordPanelSection value="details" title="Details">
              <PropertyList variant="panel" aria-label="Details">
                <PropertyRow>
                  <PropertyLabel>Owner</PropertyLabel>
                  <PropertyValue>Asha Rao</PropertyValue>
                </PropertyRow>
              </PropertyList>
            </RecordPanelSection>
            <RecordPanelSection
              value="files"
              title="Files"
              count={1}
              action={<RecordPanelAction label="Add file" />}
            >
              <RecordPanelList>
                <RecordPanelItem detail="1.2 MB">
                  rollout-plan.pdf
                </RecordPanelItem>
              </RecordPanelList>
            </RecordPanelSection>
          </RecordPanel>
        </RecordLayout>
      </div>
    </RecordPanelProvider>
  );
}

test("▥ hides and shows the docked panel, reporting each choice, and ⌘. does the same", async () => {
  await page.viewport(1440, 900);
  const changes: boolean[] = [];
  // The record a 1440px window leaves beside the rail and the 264px sidebar: the panel docks.
  const screen = await render(
    <Record width={1102} onOpenChange={(o) => changes.push(o)} />,
  );
  await screen.getByRole("button", { name: "Hide details" }).click();
  // Docked, the change commits inside a View Transition: a frame after the old snapshot.
  await expect
    .poll(() => getComputedStyle(slot("record-panel")!).display)
    .toBe("none");
  // A person's open animates: in a View Transition where the browser has one (the panel is named
  // `.vs-record-panel` for it), else the CSS motion. Both are brief, so record each value the
  // panel takes instead of reading it once afterwards.
  const motions: (string | null)[] = [];
  const named: string[] = [];
  const watch = new MutationObserver((records) => {
    for (const r of records) {
      const el = r.target as HTMLElement;
      motions.push(el.getAttribute("data-motion"));
      named.push(el.style.getPropertyValue("view-transition-class"));
    }
  });
  watch.observe(slot("record-panel")!, {
    attributes: true,
    attributeFilter: ["data-motion", "style"],
  });
  await screen.getByRole("button", { name: "Show details" }).click();
  const panel = slot("record-panel")!;
  await expect.poll(() => getComputedStyle(panel).display).toBe("flex");
  watch.disconnect();
  if (typeof document.startViewTransition === "function")
    expect(named).toContain("vs-record-panel");
  else expect(motions).toContain("enter");
  await userEvent.keyboard("{Control>}.{/Control}");
  await expect
    .poll(() => getComputedStyle(slot("record-panel")!).display)
    .toBe("none");
  // The name is the transition's only: it is gone once the panel settles.
  await expect
    .poll(() => panel.style.getPropertyValue("view-transition-name"))
    .toBe("");
  expect(changes).toEqual([false, true, false]);
});

test("below 68rem it starts closed even when remembered open, ▥ floats it over the page, and Escape closes it with focus back on ▥", async () => {
  await page.viewport(1440, 900);
  const changes: boolean[] = [];
  const screen = await render(
    <Record width={1000} open onOpenChange={(o) => changes.push(o)} />,
  );
  await expect
    .poll(() => getComputedStyle(slot("record-panel")!).display)
    .toBe("none");
  const toggle = screen.getByRole("button", { name: "Show details" });
  await toggle.click();
  const panel = slot("record-panel")!;
  // The slide in has played.
  await new Promise((r) => setTimeout(r, 400));
  expect(getComputedStyle(panel).position).toBe("absolute");
  expect(Math.round(panel.getBoundingClientRect().right)).toBe(
    Math.round(slot("record-layout")!.getBoundingClientRect().right),
  );
  // It floats: the main column keeps the whole width.
  expect(
    Math.round(slot("record-layout-main")!.getBoundingClientRect().width),
  ).toBe(1000);
  expect(document.activeElement).toBe(panel);
  await userEvent.keyboard("{Escape}");
  // The mode change (a measured width) and the focus hand-back each land a frame or more later.
  await expect
    .poll(() => getComputedStyle(slot("record-panel")!).display)
    .toBe("none");
  await expect
    .poll(() => document.activeElement?.getAttribute("data-slot"))
    .toBe("record-panel-toggle");
  // A floating panel is never remembered.
  expect(changes).toEqual([]);
});

test("a floating panel closes on a click in the page", async () => {
  await page.viewport(1440, 900);
  const screen = await render(<Record width={1000} defaultOpen={false} />);
  await screen.getByRole("button", { name: "Show details" }).click();
  await screen.getByText("Description").click();
  expect(getComputedStyle(slot("record-panel")!).display).toBe("none");
});

test("docked, Escape leaves the panel open", async () => {
  await page.viewport(1440, 900);
  await render(<Record width={1300} />);
  await userEvent.keyboard("{Escape}");
  expect(getComputedStyle(slot("record-panel")!).display).toBe("flex");
});

test("sections fold on their header and report each fold; an app's fold state wins over defaultOpen", async () => {
  await page.viewport(1440, 900);
  const folds: [string, boolean][] = [];
  function Folding() {
    const [sections, setSections] = React.useState<Record<string, boolean>>({
      files: false,
    });
    return (
      <Record
        width={1300}
        sections={sections}
        onSectionOpenChange={(value, open) => {
          folds.push([value, open]);
          setSections((s) => ({ ...s, [value]: open }));
        }}
      />
    );
  }
  const screen = await render(<Folding />);
  const files = screen.getByRole("button", { name: "Files 1", exact: true });
  // The name first, then the count, then the fold chevron ("Files 1 ⌄").
  expect(files.element().lastElementChild).toHaveAttribute(
    "data-slot",
    "record-panel-section-chevron",
  );
  expect(files.element()).toHaveAttribute("aria-expanded", "false");
  await files.click();
  expect(files.element()).toHaveAttribute("aria-expanded", "true");
  await screen.getByRole("button", { name: "Details", exact: true }).click();
  expect(folds).toEqual([
    ["files", true],
    ["details", false],
  ]);
});

test("on a phone ▥ in the bar opens the sections as a sheet; the remembered choice never pops one", async () => {
  await page.viewport(390, 844);
  const changes: boolean[] = [];
  const screen = await render(
    <Record width={390} open onOpenChange={(o) => changes.push(o)} />,
  );
  expect(slot("peek-sheet")).toBeNull();
  await screen.getByRole("button", { name: "Show details" }).click();
  const sheet = slot("peek-sheet")!;
  expect(sheet.textContent).toContain("Asha Rao");
  await screen.getByText("Asha Rao").click();
  expect(slot("peek-sheet")).not.toBeNull();
  expect(changes).toEqual([]);
  await page.viewport(1440, 900);
});

test("a page's reveal shows a hidden panel and opens a folded section, remembering both", async () => {
  await page.viewport(1440, 900);
  const opens: boolean[] = [];
  const folds: [string, boolean][] = [];
  const screen = await render(
    <Record
      width={1300}
      defaultOpen={false}
      sections={{ files: false }}
      onOpenChange={(o) => opens.push(o)}
      onSectionOpenChange={(v, o) => folds.push([v, o])}
    />,
  );
  expect(getComputedStyle(slot("record-panel")!).display).toBe("none");
  await screen.getByRole("button", { name: "Show files" }).click();
  await expect
    .poll(() => getComputedStyle(slot("record-panel")!).display)
    .toBe("flex");
  expect(opens).toEqual([true]);
  expect(folds).toEqual([["files", true]]);
});

test("focus in a floating panel goes back to ▥ when the record grows wide enough to dock", async () => {
  await page.viewport(1440, 900);
  const screen = await render(<Record width={1000} defaultOpen={false} />);
  await screen.getByRole("button", { name: "Show details" }).click();
  expect(document.activeElement?.getAttribute("data-slot")).toBe(
    "record-panel",
  );
  await screen.rerender(<Record width={1300} defaultOpen={false} />);
  // The mode change (a measured width) and the focus hand-back each land a frame or more later.
  await expect
    .poll(() => getComputedStyle(slot("record-panel")!).display)
    .toBe("none");
  await expect
    .poll(() => document.activeElement?.getAttribute("data-slot"))
    .toBe("record-panel-toggle");
});

test("a reveal asked before the record is measured opens where it ends up: floating on a narrow record", async () => {
  await page.viewport(1440, 900);
  function Early() {
    const panel = useRecordPanel();
    const asked = React.useRef(false);
    React.useEffect(() => {
      if (asked.current || !panel) return;
      asked.current = true;
      panel.reveal("files");
    }, [panel]);
    return null;
  }
  const screen = await render(
    <RecordPanelProvider defaultOpen={false}>
      <Early />
      <RecordPanelToggle />
      <div style={{ width: 1000, height: 600, display: "flex" }}>
        <RecordLayout>
          <RecordLayoutMain>Body</RecordLayoutMain>
          <RecordPanel>
            <RecordPanelSection value="files" title="Files" defaultOpen={false}>
              <p>rollout-plan.pdf</p>
            </RecordPanelSection>
          </RecordPanel>
        </RecordLayout>
      </div>
    </RecordPanelProvider>,
  );
  const panel = slot("record-panel")!;
  await expect.poll(() => getComputedStyle(panel).display).toBe("flex");
  expect(panel.getAttribute("data-surface")).toBe("overlay");
  expect(screen.getByText("rollout-plan.pdf").element()).toBeVisible();
});

test("a reopen during the close keeps the panel's transition name until the reopen finishes", async () => {
  await page.viewport(1440, 900);
  // A controllable View Transition: each one's finish waits for the test.
  const finishes: (() => void)[] = [];
  const doc = document as unknown as {
    startViewTransition?: (update: () => void) => unknown;
  };
  const original = doc.startViewTransition;
  doc.startViewTransition = (update: () => void) => {
    const done = Promise.resolve().then(update);
    let finish!: () => void;
    const finished = new Promise<void>((resolve) => (finish = resolve));
    finishes.push(finish);
    return {
      finished,
      ready: done,
      updateCallbackDone: done,
      skipTransition: () => {},
    };
  };
  try {
    const screen = await render(<Record width={1300} />);
    const panel = slot("record-panel")!;
    const name = () => panel.style.getPropertyValue("view-transition-name");
    await screen.getByRole("button", { name: "Hide details" }).click();
    await expect.poll(() => getComputedStyle(panel).display).toBe("none");
    await screen.getByRole("button", { name: "Show details" }).click();
    expect(finishes).toHaveLength(2);
    // The close finishes while the reopen still runs: the name stays.
    finishes[0]!();
    await Promise.resolve();
    await Promise.resolve();
    expect(name()).not.toBe("");
    finishes[1]!();
    await expect.poll(name).toBe("");
  } finally {
    doc.startViewTransition = original;
  }
});
