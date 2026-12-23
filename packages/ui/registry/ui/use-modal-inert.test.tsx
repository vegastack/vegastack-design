import * as React from "react";
import { createPortal } from "react-dom";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { useModalInert } from "./use-modal-inert";

function Harness({
  enabled = true,
  closed,
  ref,
}: {
  enabled?: boolean;
  closed?: boolean;
  ref?: React.Ref<HTMLDivElement>;
}) {
  const popupRef = useModalInert<HTMLDivElement>({ enabled, ref });
  return createPortal(
    <div data-base-ui-portal="">
      <div ref={popupRef} data-closed={closed ? "" : undefined}>
        Popup
      </div>
    </div>,
    document.body,
  );
}

function outsideRoot(originallyInert = false) {
  const element = document.createElement("button");
  element.textContent = "Outside";
  element.inert = originallyInert;
  element.setAttribute("data-base-ui-inert", "");
  document.body.prepend(element);
  return element;
}

test("mirrors live Base UI markers and restores the original inert value", async () => {
  const outside = outsideRoot();
  try {
    const screen = await render(<Harness />);
    await expect.poll(() => outside.inert).toBe(true);

    outside.removeAttribute("data-base-ui-inert");
    await expect.poll(() => outside.inert).toBe(false);

    outside.setAttribute("data-base-ui-inert", "");
    await expect.poll(() => outside.inert).toBe(true);
    await screen.unmount();
    expect(outside.inert).toBe(false);
  } finally {
    outside.remove();
  }
});

test("keeps an originally inert outside root inert after release", async () => {
  const outside = outsideRoot(true);
  try {
    const screen = await render(<Harness />);
    await expect.poll(() => outside.inert).toBe(true);
    await screen.unmount();
    expect(outside.inert).toBe(true);
  } finally {
    outside.remove();
  }
});

test("preserves Base UI's live-region exception as notifications mount and unmount", async () => {
  const outside = document.createElement("div");
  const backgroundButton = document.createElement("button");
  const liveRegion = document.createElement("div");
  outside.setAttribute("data-base-ui-inert", "");
  backgroundButton.textContent = "Background action";
  liveRegion.setAttribute("aria-live", "polite");
  liveRegion.setAttribute("role", "status");
  outside.append(backgroundButton);
  document.body.prepend(outside);
  try {
    const screen = await render(<Harness />);
    await expect.poll(() => outside.inert).toBe(true);

    outside.append(liveRegion);
    expect(outside.inert).toBe(true);

    liveRegion.setAttribute("role", "region");
    await expect.poll(() => outside.inert).toBe(false);
    expect(backgroundButton.inert).toBe(true);
    expect(liveRegion.inert).toBe(false);

    liveRegion.setAttribute("role", "status");
    await expect.poll(() => outside.inert).toBe(true);
    expect(backgroundButton.inert).toBe(false);

    liveRegion.setAttribute("role", "region");
    await expect.poll(() => outside.inert).toBe(false);
    expect(backgroundButton.inert).toBe(true);

    liveRegion.remove();
    await expect.poll(() => outside.inert).toBe(true);
    expect(backgroundButton.inert).toBe(false);
    await screen.unmount();
    expect(outside.inert).toBe(false);
  } finally {
    outside.remove();
  }
});

test("does not let a control-local status announcer punch through the modal boundary", async () => {
  const outside = outsideRoot();
  const announcer = document.createElement("span");
  announcer.setAttribute("aria-live", "polite");
  announcer.setAttribute("role", "status");
  outside.append(announcer);
  try {
    const screen = await render(<Harness />);
    await expect.poll(() => outside.inert).toBe(true);
    await screen.unmount();
    expect(outside.inert).toBe(false);
  } finally {
    outside.remove();
  }
});

test("reference-counts overlapping modal owners", async () => {
  const outside = outsideRoot();
  try {
    const first = await render(<Harness />);
    const second = await render(<Harness />);
    await expect.poll(() => outside.inert).toBe(true);

    await first.unmount();
    expect(outside.inert).toBe(true);
    await second.unmount();
    expect(outside.inert).toBe(false);
  } finally {
    outside.remove();
  }
});

test("enabled=false preserves outside interaction", async () => {
  const outside = outsideRoot();
  try {
    const screen = await render(<Harness enabled={false} />);
    expect(outside.inert).toBe(false);
    await screen.unmount();
  } finally {
    outside.remove();
  }
});

/** A closed popup of its own portal, marked as outside, inert the way Base UI draws a closed one. */
function closedPopup() {
  const layer = document.createElement("div");
  layer.setAttribute("data-base-ui-portal", "");
  const popup = document.createElement("div");
  popup.setAttribute("data-closed", "");
  popup.setAttribute("data-base-ui-inert", "");
  popup.inert = true;
  layer.append(popup);
  document.body.append(layer);
  return { layer, popup };
}
const setOpen = (popup: HTMLElement, open: boolean) => {
  popup.toggleAttribute("data-open", open);
  popup.toggleAttribute("data-closed", !open);
};

test("a popup that was closing when the modal opened is behind it until it opens again", async () => {
  const { layer, popup } = closedPopup();
  try {
    const screen = await render(<Harness />);
    expect(popup.inert).toBe(true);
    setOpen(popup, true);
    await expect.poll(() => popup.inert).toBe(false);
    await screen.unmount();
    expect(popup.inert).toBe(false);
  } finally {
    layer.remove();
  }
});

test("a modal kept mounted while closed makes nothing inert, and orders by when it opens", async () => {
  const outside = outsideRoot();
  const { layer, popup } = closedPopup();
  popup.inert = false;
  setOpen(popup, true);
  const modal = React.createRef<HTMLDivElement>();
  try {
    const screen = await render(<Harness ref={modal} closed />);
    expect(outside.inert).toBe(false);
    setOpen(modal.current!, true);
    await expect.poll(() => outside.inert).toBe(true);
    // It was open first, however late the modal's own element came.
    expect(popup.inert).toBe(true);
    setOpen(modal.current!, false);
    await expect.poll(() => outside.inert).toBe(false);
    expect(popup.inert).toBe(false);
    await screen.unmount();
  } finally {
    outside.remove();
    layer.remove();
  }
});

test("what is added to the page after the modal opened is on top of it, with or without a portal", async () => {
  const outside = outsideRoot();
  const added = document.createElement("div");
  try {
    const screen = await render(<Harness />);
    await expect.poll(() => outside.inert).toBe(true);
    added.setAttribute("data-base-ui-inert", "");
    document.body.append(added);
    const inside = document.createElement("div");
    inside.setAttribute("data-base-ui-portal", "");
    outside.append(inside, document.createElement("p"));
    await expect.poll(() => outside.inert).toBe(false);
    expect(inside.inert).toBe(false);
    expect((outside.lastElementChild as HTMLElement).inert).toBe(true);
    expect(added.inert).toBe(false);
    await screen.unmount();
  } finally {
    outside.remove();
    added.remove();
  }
});
