import { render } from "vitest-browser-react";
import { beforeAll, expect, onTestFinished, test, vi } from "vitest";
import { page } from "vitest/browser";
import { CommentPopover } from "./comment-margin";
import { preloadTextEdit } from "./text-edit";

// The composer's focus cue lives on the real editor, which loads on intent.
beforeAll(() => preloadTextEdit());

test("CommentPopover shows its thread anchored to the highlight and closes on Escape", async () => {
  const onOpenChange = vi.fn();
  const screen = await render(
    <CommentPopover
      open
      onOpenChange={onOpenChange}
      anchorRect={new DOMRect(40, 40, 80, 18)}
    >
      <p>Thread body</p>
    </CommentPopover>,
  );
  await expect.element(screen.getByText("Thread body")).toBeVisible();
  const popup = document.querySelector('[data-slot="comment-popover"]')!;
  expect(popup).not.toBeNull();
  (popup as HTMLElement).dispatchEvent(
    new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
  );
  await vi.waitFor(() =>
    expect(onOpenChange).toHaveBeenCalledWith(
      false,
      expect.objectContaining({ reason: "escape-key" }),
    ),
  );
});

const popup = () =>
  document.querySelector<HTMLElement>('[data-slot="comment-popover"]')!;

test("CommentPopover opens above a live anchor and hands back why it would close", async () => {
  let at = new DOMRect(200, 300, 0, 20);
  const onOpenChange = vi.fn(
    (open: boolean, details: { reason: string; cancel: () => void }) => {
      if (!open && details.reason === "outside-press") details.cancel();
    },
  );
  const screen = await render(
    <CommentPopover
      open
      side="top"
      align="center"
      label="Comment at 1:04"
      onOpenChange={onOpenChange}
      anchorRect={() => at}
    >
      <p>Composer</p>
    </CommentPopover>,
  );
  await expect.element(screen.getByText("Composer")).toBeVisible();
  const box = () => popup().getBoundingClientRect();
  // Above the spot, centred on it.
  await vi.waitFor(() => expect(box().bottom).toBeLessThanOrEqual(300));
  expect(box().left + box().width / 2).toBeCloseTo(200, 0);
  expect(popup().getAttribute("aria-label")).toBe("Comment at 1:04");
  // The anchor is read again when the popover positions: it follows the spot.
  at = new DOMRect(260, 320, 0, 20);
  window.dispatchEvent(new Event("resize"));
  await vi.waitFor(() =>
    expect(box().left + box().width / 2).toBeCloseTo(260, 0),
  );
  // An outside press it was told to keep open (a press on a scrubber) leaves it open.
  document.body.dispatchEvent(
    new PointerEvent("pointerdown", { bubbles: true }),
  );
  document.body.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  await vi.waitFor(() =>
    expect(onOpenChange).toHaveBeenCalledWith(
      false,
      expect.objectContaining({ reason: "outside-press" }),
    ),
  );
  expect(popup()).not.toBeNull();
});

test("CommentPopover beside the words moves up only as far as the window needs, and never lies over them", async () => {
  await page.viewport(1000, 600);
  onTestFinished(() => page.viewport(414, 896));
  await render(
    <CommentPopover
      open
      side="inline-end"
      sideOffset={20}
      onOpenChange={() => {}}
      anchorRect={new DOMRect(40, 400, 400, 20)}
    >
      <div style={{ height: 300, width: 300 }}>Thread</div>
    </CommentPopover>,
  );
  await vi.waitFor(() => {
    const box = popup().getBoundingClientRect();
    expect(box.left).toBeGreaterThanOrEqual(460);
    expect(box.top).toBeGreaterThan(250);
    expect(box.top).toBeLessThan(400);
    expect(box.bottom).toBeLessThanOrEqual(600);
  });
});
