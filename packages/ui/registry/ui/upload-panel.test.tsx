import * as React from "react";
import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import "../../test/stacking.css";
import {
  UploadPanel,
  type UploadEntry,
  type UploadPanelProps,
  type UploadSummary,
} from "./upload-panel";

const MB = 1024 * 1024;

/** The visible header (the sr-only announcer repeats its title). */
const header = () =>
  page.elementLocator(
    document.querySelector('[data-slot="upload-panel-header"]') as HTMLElement,
  );

beforeEach(async () => {
  await page.viewport(1280, 900);
});
afterEach(async () => {
  await page.viewport(414, 896);
  vi.useRealTimers();
});

const uploading: UploadEntry[] = [
  {
    id: "a",
    name: "quarterly-site-survey-final-2026.pdf",
    size: 4 * MB,
    bytesDone: 1 * MB,
    contentType: "application/pdf",
    status: "uploading",
    destination: { label: "Product › Specs", href: "/library/specs" },
  },
  { id: "b", name: "photo.jpg", size: MB, status: "queued" },
  { id: "c", name: "plan.dwg", size: MB, status: "finishing" },
];

const activeSummary: UploadSummary = {
  total: 3,
  done: 0,
  failed: 0,
  cancelled: 0,
  bytesDone: 2 * MB,
  bytesTotal: 6 * MB,
  timeLeftMs: 125_000,
  status: "uploading",
};

function Harness(props: Partial<UploadPanelProps>) {
  const [collapsed, setCollapsed] = React.useState(false);
  return (
    <UploadPanel
      items={uploading}
      summary={activeSummary}
      collapsed={collapsed}
      onCollapsedChange={setCollapsed}
      {...props}
    />
  );
}

test("publishes --upload-panel-inset while on screen and clears it after", async () => {
  const screen = await render(<Harness />);
  const inset = () =>
    document.documentElement.style.getPropertyValue("--upload-panel-inset");
  await expect.poll(() => parseInt(inset(), 10)).toBeGreaterThan(40);
  await screen.unmount();
  expect(inset()).toBe("");
});

test("closing while active asks first; confirming cancels and dismisses", async () => {
  const onCancelAll = vi.fn();
  const onDismiss = vi.fn();
  const screen = await render(
    <Harness onCancelAll={onCancelAll} onDismiss={onDismiss} />,
  );
  await screen.getByRole("button", { name: "Close uploads" }).click();
  const dialog = screen.getByRole("alertdialog", { name: "Cancel 3 uploads?" });
  await expect.element(dialog).toBeVisible();
  (
    dialog
      .getByRole("button", { name: "Cancel uploads" })
      .element() as HTMLElement
  ).click();
  expect(onCancelAll).toHaveBeenCalledOnce();
  expect(onDismiss).toHaveBeenCalledOnce();
});

test("after Cancel all, focus returns to the panel's close button", async () => {
  const screen = await render(<Harness onCancelAll={() => {}} />);
  await screen.getByRole("button", { name: "Cancel all" }).click();
  const dialog = screen.getByRole("alertdialog", { name: "Cancel 3 uploads?" });
  await expect.element(dialog).toBeVisible();
  (
    dialog
      .getByRole("button", { name: "Cancel uploads" })
      .element() as HTMLElement
  ).click();
  await expect
    .element(screen.getByRole("button", { name: "Close uploads" }))
    .toHaveFocus();
});

test("unfinished progress stops at 99%", async () => {
  const screen = await render(
    <UploadPanel
      items={[
        {
          id: "a",
          name: "a.pdf",
          size: 1000,
          bytesDone: 996,
          status: "uploading",
        },
      ]}
      summary={{
        ...activeSummary,
        total: 1,
        bytesDone: 996,
        bytesTotal: 1000,
      }}
      collapsed
    />,
  );
  await expect
    .element(screen.getByRole("progressbar", { name: "Uploading 1 item" }))
    .toHaveAttribute("aria-valuenow", "99");
});

test("the done card dismisses itself after 8 s, paused while hovered", async () => {
  const onDismiss = vi.fn();
  const screen = await render(
    <UploadPanel
      items={[{ id: "a", name: "a.pdf", size: MB, status: "done" }]}
      summary={{ ...activeSummary, total: 1, done: 1, status: "done" }}
      onDismiss={onDismiss}
      autoDismissMs={300}
    />,
  );
  const panel = screen.getByRole("region", { name: "Uploads" });
  await expect.element(panel).toHaveAttribute("data-state", "done");
  await expect.element(header().getByText("1 upload complete")).toBeVisible();
  expect(document.querySelector('[data-slot="upload-panel-list"]')).toBeNull();
  panel
    .element()
    .dispatchEvent(new PointerEvent("pointerover", { bubbles: true }));
  await new Promise((r) => setTimeout(r, 500));
  expect(onDismiss).not.toHaveBeenCalled();
  panel
    .element()
    .dispatchEvent(new PointerEvent("pointerout", { bubbles: true }));
  await expect.poll(() => onDismiss.mock.calls.length).toBe(1);
});

test("announces milestones only", async () => {
  const screen = await render(<Harness />);
  const region = () =>
    document.querySelector('[data-slot="announcer"]')?.textContent;
  await expect.poll(region).toBe("Uploading 3 items");
  await screen.rerender(
    <Harness
      summary={{ ...activeSummary, bytesDone: 3 * MB, timeLeftMs: 60_000 }}
    />,
  );
  expect(region()).toBe("Uploading 3 items");
  await screen.rerender(
    <Harness
      items={[{ id: "a", name: "a.pdf", size: MB, status: "done" }]}
      summary={{ ...activeSummary, done: 3, status: "done" }}
    />,
  );
  await expect.poll(region).toBe("3 uploads complete");
});

test("a failure mid-batch is announced as a failure, and so is the final state", async () => {
  const screen = await render(<Harness />);
  const region = () =>
    document.querySelector('[data-slot="announcer"]')?.textContent;
  await expect.poll(region).toBe("Uploading 3 items");
  await screen.rerender(<Harness summary={{ ...activeSummary, failed: 1 }} />);
  await expect.poll(region).toBe("1 of 3 uploads failed");
  const midBatch = document.querySelector('[data-slot="announcer"] > span');
  await screen.rerender(
    <Harness
      summary={{ ...activeSummary, done: 2, failed: 1, status: "failed" }}
    />,
  );
  // The final state is a new announcement (the region re-keys its text), not the stale one.
  await expect
    .poll(() => document.querySelector('[data-slot="announcer"] > span'))
    .not.toBe(midBatch);
  expect(region()).toBe("1 of 3 uploads failed");
});

test("resizing out of the phone form closes the sheet, so the done card is not held open", async () => {
  await page.viewport(390, 844);
  const onDismiss = vi.fn();
  const done = {
    items: [
      { id: "a", name: "a.pdf", size: MB, status: "done" },
    ] as UploadEntry[],
    summary: {
      ...activeSummary,
      total: 1,
      done: 1,
      status: "done",
    } as UploadSummary,
  };
  const screen = await render(
    <UploadPanel {...done} onDismiss={onDismiss} autoDismissMs={200} />,
  );
  await screen.getByRole("button", { name: /1 upload complete/ }).click();
  await expect.element(screen.getByRole("dialog")).toBeVisible();
  await page.viewport(1280, 900);
  await expect
    .poll(() => document.querySelector('[data-slot="sheet-content"]'))
    .toBeNull();
  (document.activeElement as HTMLElement | null)?.blur();
  await expect.poll(() => onDismiss.mock.calls.length).toBeGreaterThan(0);
});
