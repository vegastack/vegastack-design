import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "./resizable";

const slot = (name: string, root: ParentNode = document) =>
  root.querySelector<HTMLElement>(`[data-slot="${name}"]`);

const slots = (name: string, root: ParentNode = document) => [
  ...root.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`),
];

/**
 * The nth match, with its presence asserted rather than assumed. The package runs with
 * `noUncheckedIndexedAccess`, so an index into a NodeList is `HTMLElement | undefined`; silently
 * asserting through that would turn a missing element into a confusing geometry failure instead of
 * the plain "there is no nth panel" this reports.
 */
const nth = (name: string, index: number, root: ParentNode = document) => {
  const found = slots(name, root)[index];
  expect(found, `no "${name}" at index ${index}`).toBeDefined();
  return found as HTMLElement;
};

/*
 * The group fills its parent at 100%/100%, and this lane compiles no Tailwind, so every fixture
 * gets a real box from an inline style on that parent. Without it the engine measures zero and no
 * layout assertion below would mean anything.
 */
function Box({ children, ...props }: React.ComponentProps<"div">) {
  return (
    <div style={{ width: 400, height: 240 }} {...props}>
      {children}
    </div>
  );
}

function Subject({
  handleProps,
  ...groupProps
}: {
  handleProps?: React.ComponentProps<typeof ResizableHandle>;
} & React.ComponentProps<typeof ResizablePanelGroup>) {
  return (
    <Box>
      <ResizablePanelGroup orientation="horizontal" {...groupProps}>
        <ResizablePanel defaultSize="50%">One</ResizablePanel>
        <ResizableHandle aria-label="Resize panels" {...handleProps} />
        <ResizablePanel defaultSize="50%">Two</ResizablePanel>
      </ResizablePanelGroup>
    </Box>
  );
}

test("About: the engine lays the panels out and the arrow keys resize them", async () => {
  const screen = await render(<Subject />);
  const handle = slot("resizable-handle", screen.container) as HTMLElement;
  const first = nth("resizable-panel", 0, screen.container);
  const before = first.getBoundingClientRect().width;
  expect(before).toBeGreaterThan(0);
  const valueBefore = Number(handle.getAttribute("aria-valuenow"));
  handle.focus();
  expect(document.activeElement).toBe(handle);
  await userEvent.keyboard("{ArrowRight}");
  // The keyboard path is the engine's, and it is the reason the focus affordance matters.
  await expect
    .poll(() => Number(handle.getAttribute("aria-valuenow")))
    .toBeGreaterThan(valueBefore);
  await expect
    .poll(() => first.getBoundingClientRect().width)
    .toBeGreaterThan(before);
});

test("About: Home and End jump the split to its bounds", async () => {
  const screen = await render(<Subject />);
  const handle = slot("resizable-handle", screen.container) as HTMLElement;
  handle.focus();
  await userEvent.keyboard("{End}");
  const atEnd = Number(handle.getAttribute("aria-valuenow"));
  await userEvent.keyboard("{Home}");
  await expect
    .poll(() => Number(handle.getAttribute("aria-valuenow")))
    .toBeLessThan(atEnd);
});

test("disabled: the handle leaves the tab order and reports aria-disabled", async () => {
  const screen = await render(<Subject handleProps={{ disabled: true }} />);
  const handle = slot("resizable-handle", screen.container) as HTMLElement;
  expect(handle.getAttribute("aria-disabled")).toBe("true");
  expect(handle.hasAttribute("tabindex")).toBe(false);
  expect(handle.getAttribute("data-separator")).toBe("disabled");
});
