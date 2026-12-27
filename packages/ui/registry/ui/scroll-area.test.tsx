import * as React from "react";
import { render } from "vitest-browser-react";
import { expect, onTestFinished, test } from "vitest";
import geometryCss from "../../test/geometry.css?inline";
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

/*
 * Reduced motion gives every element a transition of an instant, `scrollbar-color` included. The
 * browser moves it in oklab; in another notation the same colour counts as a new one when the
 * transition ends, so nested elements start each other again and a long list never comes to rest.
 */
test("a new scrollbar colour doesn't start again with every level of nesting", async () => {
  const sheet = document.createElement("style");
  sheet.textContent = geometryCss;
  document.head.append(sheet);
  onTestFinished(() => sheet.remove());
  const box = document.createElement("div");
  box.innerHTML = "<div>".repeat(12) + "a" + "</div>".repeat(12);
  const runs = new Map<EventTarget, number>();
  box.addEventListener("transitionrun", (event) => {
    if (event.propertyName === "scrollbar-color")
      runs.set(event.target!, (runs.get(event.target!) ?? 0) + 1);
  });
  document.body.append(box);
  onTestFinished(() => box.remove());
  const rest = () => new Promise((done) => setTimeout(done, 300));
  await rest();
  runs.clear();
  box.style.setProperty("--scrollbar-thumb", "oklch(0.985 0 0 / 0.2)");
  await expect.poll(() => runs.size).toBe(13);
  await rest();
  // The outermost may move twice; it was once more for nearly every level (9 of 13).
  expect(Math.max(...runs.values())).toBeLessThan(3);
});
