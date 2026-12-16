import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { ScrollArea } from "./scroll-area";

const slot = (name: string, root: ParentNode = document) =>
  root.querySelector<HTMLElement>(`[data-slot="${name}"]`);

/*
 * This lane compiles no Tailwind, and this component's overflow depends on one compiled class: the
 * viewport's `size-full`. Without it the viewport grows to its content, nothing ever overflows, and
 * every geometry assertion below would pass vacuously. `VIEWPORT_SIZING` restates exactly that one
 * class — nothing else — so the measurements are real. Sizes that must be real are inline styles.
 */
const VIEWPORT_SIZING = `[data-slot="scroll-area-viewport"] { height: 100%; width: 100%; }`;

function Sized({ children }: { children: React.ReactNode }) {
  return (
    <>
      <style>{VIEWPORT_SIZING}</style>
      {children}
    </>
  );
}

const BOX = { height: 120, width: 160 } as const;

/** Overflows on y only. */
function Tall(props: React.ComponentProps<typeof ScrollArea>) {
  return (
    <Sized>
      <ScrollArea style={BOX} aria-label="Tags" {...props}>
        <div style={{ height: 600 }}>
          {Array.from({ length: 30 }, (_, index) => (
            <div key={index}>v1.2.0-beta.{index}</div>
          ))}
        </div>
      </ScrollArea>
    </Sized>
  );
}

/** Overflows on neither axis. */
function Fits(props: React.ComponentProps<typeof ScrollArea>) {
  return (
    <Sized>
      <ScrollArea style={BOX} aria-label="Tags" {...props}>
        <div style={{ height: 20, width: 40 }}>Short</div>
      </ScrollArea>
    </Sized>
  );
}

test("A11Y-6: a viewport with overflowing content is a tab stop", async () => {
  const screen = await render(<Tall />);
  const viewport = slot(
    "scroll-area-viewport",
    screen.container,
  ) as HTMLElement;
  await expect.poll(() => viewport.getAttribute("tabindex")).toBe("0");
  viewport.focus();
  expect(document.activeElement).toBe(viewport);
});

test("A11Y-6: a viewport whose content fits is NOT a tab stop", async () => {
  const screen = await render(<Fits />);
  const viewport = slot(
    "scroll-area-viewport",
    screen.container,
  ) as HTMLElement;
  // The other half of the row. Base UI computes `tabIndex: hidden.x && hidden.y ? -1 : 0`; if it
  // ever made the viewport unconditionally tabbable, A11Y-6 would stop being satisfied with NO
  // HUNK in our patch — and this assertion is the only thing in the repository that would notice.
  await expect.poll(() => viewport.getAttribute("tabindex")).toBe("-1");
  // Proven against the geometry, not just the attribute: nothing here overflows.
  expect(viewport.scrollHeight).toBeLessThanOrEqual(viewport.clientHeight);
  expect(viewport.scrollWidth).toBeLessThanOrEqual(viewport.clientWidth);
});
