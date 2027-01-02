import * as React from "react";
import { render } from "vitest-browser-react";
import { afterEach, expect, test, vi } from "vitest";
import "../../test/stacking.css";
import { JobPanel, type Job, type JobPanelProps } from "./job-panel";

const running: Job = {
  id: "a",
  state: "running",
  title: "Importing contacts",
  detail: "479 of 480",
  progress: { value: 479.9, max: 480 },
};
const done: Job = {
  id: "a",
  state: "done",
  title: "452 contacts imported",
  detail: "28 were already here",
  actions: [{ label: "View", href: "#contacts" }],
};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const spoken = () =>
  document.querySelector('[data-slot="announcer"]')?.textContent;

function Panel(props: Partial<JobPanelProps>) {
  return <JobPanel jobs={[running]} onClose={() => {}} {...props} />;
}

afterEach(() => vi.restoreAllMocks());

test("closing a running job hides it and never cancels the work", async () => {
  const onClose = vi.fn();
  const onCancel = vi.fn();
  const screen = await render(
    <Panel jobs={[{ ...running, onCancel }]} onClose={onClose} />,
  );
  const press = (name: string) =>
    (screen.getByRole("button", { name }).element() as HTMLElement).click();
  press("Close: Importing contacts");
  expect(onClose).toHaveBeenCalledExactlyOnceWith("a");
  expect(onCancel).not.toHaveBeenCalled();
  press("Cancel");
  expect(onCancel).toHaveBeenCalledOnce();
});

test("what ended well leaves by itself, paused while hovered; what went wrong stays", async () => {
  const onClose = vi.fn();
  const screen = await render(
    <Panel
      jobs={[done, { ...done, id: "b", state: "partial" }]}
      onClose={onClose}
      dismissMs={200}
    />,
  );
  const panel = screen.getByRole("region").element();
  panel.dispatchEvent(new PointerEvent("pointerover", { bubbles: true }));
  await wait(400);
  expect(onClose).not.toHaveBeenCalled();
  panel.dispatchEvent(new PointerEvent("pointerout", { bubbles: true }));
  await expect.poll(() => onClose.mock.calls).toEqual([["a"]]);
  await wait(300);
  expect(onClose).toHaveBeenCalledOnce();
});

test("a panel closed under the pointer forgets it: the next job that ends still leaves", async () => {
  const onClose = vi.fn();
  const props = { onClose, dismissMs: 200 };
  const screen = await render(<Panel {...props} />);
  screen
    .getByRole("region")
    .element()
    .dispatchEvent(new PointerEvent("pointerover", { bubbles: true }));
  await screen.rerender(<Panel {...props} jobs={[]} />);
  await screen.rerender(<Panel {...props} jobs={[done]} />);
  await expect.poll(() => onClose.mock.calls.length).toBe(1);
});

test("nothing leaves while the tab is out of sight", async () => {
  const sight = vi
    .spyOn(document, "visibilityState", "get")
    .mockReturnValue("hidden");
  const onClose = vi.fn();
  await render(<Panel jobs={[done]} onClose={onClose} dismissMs={100} />);
  await wait(300);
  expect(onClose).not.toHaveBeenCalled();
  sight.mockReturnValue("visible");
  document.dispatchEvent(new Event("visibilitychange"));
  await expect.poll(() => onClose.mock.calls.length).toBe(1);
});

test("a job's start and end are read out, its progress is not, and a bar is never full early", async () => {
  const screen = await render(<Panel />);
  await expect.poll(spoken).toBe("Importing contacts");
  await expect
    .element(screen.getByRole("progressbar", { name: "Importing contacts" }))
    .toHaveAttribute("aria-valuenow", "99");
  await screen.rerender(
    <Panel jobs={[{ ...running, detail: "480 of 480" }]} />,
  );
  expect(spoken()).toBe("Importing contacts");
  await screen.rerender(<Panel jobs={[done]} />);
  await expect.poll(spoken).toBe("452 contacts imported. 28 were already here");
  // Tried again and over at once: its new end is read out, though it never ran in between.
  const failed = { ...done, state: "failed" as const, title: "Import stopped" };
  await screen.rerender(<Panel jobs={[{ ...failed, detail: undefined }]} />);
  await expect.poll(spoken).toBe("Import stopped");
  await screen.rerender(<Panel jobs={[done]} />);
  await expect.poll(spoken).toBe("452 contacts imported. 28 were already here");
  // And so is its start.
  await screen.rerender(<Panel jobs={[running]} />);
  await expect.poll(spoken).toBe("Importing contacts");
});

test("a job that ends under focus keeps it, though another arrives above at once", async () => {
  const screen = await render(
    <Panel jobs={[{ ...running, onCancel: () => {} }]} />,
  );
  (
    screen.getByRole("button", { name: "Cancel" }).element() as HTMLElement
  ).focus();
  await screen.rerender(
    <Panel
      jobs={[{ ...running, id: "new", title: "Exporting deals" }, done]}
    />,
  );
  await expect
    .poll(() => document.activeElement?.getAttribute("aria-label"))
    .toBe("Close: 452 contacts imported");
});

test("when a row goes, focus moves to the next one, then back to where it came from", async () => {
  function Host() {
    const [jobs, setJobs] = React.useState([
      running,
      { ...running, id: "b", title: "Exporting deals" },
      { ...running, id: "c", title: "Uploading 6 photos" },
    ]);
    return (
      <>
        <button type="button">Before</button>
        <button
          type="button"
          onClick={() => setJobs([{ ...running, id: "new" }, ...jobs])}
        >
          Start
        </button>
        <JobPanel
          jobs={jobs}
          maxJobs={4}
          onClose={(id) => setJobs(jobs.filter((job) => job.id !== id))}
        />
      </>
    );
  }
  const screen = await render(<Host />);
  const before = screen.getByRole("button", { name: "Before" });
  (before.element() as HTMLElement).focus();
  const closes = () =>
    document.querySelectorAll<HTMLElement>('[data-slot="job-close"]');
  // A job that arrives on top moves the focused row down; the one after it is still next.
  closes()[0]!.focus();
  (
    screen.getByRole("button", { name: "Start" }).element() as HTMLElement
  ).click();
  await expect.poll(() => closes().length).toBe(4);
  closes()[1]!.click();
  await expect.poll(() => closes().length).toBe(3);
  expect(document.activeElement).toBe(closes()[1]);
  closes()[2]!.focus();
  closes()[2]!.click();
  await expect.poll(() => closes().length).toBe(2);
  expect(document.activeElement).toBe(closes()[1]);
  closes()[1]!.click();
  await expect.poll(() => closes().length).toBe(1);
  expect(document.activeElement).toBe(closes()[0]);
  closes()[0]!.click();
  await expect.element(before).toHaveFocus();
});

test("publishes --job-panel-inset while on screen and clears it after", async () => {
  const screen = await render(<Panel />);
  const inset = () =>
    document.documentElement.style.getPropertyValue("--job-panel-inset");
  await expect.poll(() => parseInt(inset(), 10)).toBeGreaterThan(40);
  await screen.rerender(<Panel jobs={[]} />);
  expect(inset()).toBe("");
});

test("two panels on one page settle instead of answering each other's inset for ever", async () => {
  const screen = await render(
    <>
      <Panel />
      <Panel jobs={[done]} className="bottom-40" />
    </>,
  );
  document.documentElement.style.setProperty("--dock-inset-bottom", "40px");
  await wait(50);
  expect(screen.getByRole("region").elements()).toHaveLength(2);
  document.documentElement.style.removeProperty("--dock-inset-bottom");
});
