import { expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import { renderToStaticMarkup } from "react-dom/server";
import "../../test/geometry.css";
import { Illustration, ILLUSTRATION_NAMES } from "./illustration";
import { illustrationArt } from "./illustration-art";

const svgOf = (el: HTMLElement) =>
  el.querySelector<SVGSVGElement>('[data-slot="illustration"]')!;

test("still by default: decorative, no stroke timeline on the shapes", async () => {
  const { container } = await render(<Illustration name="sketch-inbox" />);
  const svg = svgOf(container);
  expect(svg.getAttribute("aria-hidden")).toBe("true");
  expect(svg.hasAttribute("data-animate")).toBe(false);
  expect(svg.querySelectorAll("[data-stroke]")).toHaveLength(0);
});

test("every drawing's timeline covers each stroke once, in path order, inside the window", () => {
  for (const name of ILLUSTRATION_NAMES) {
    const html = renderToStaticMarkup(
      <Illustration name={name} animate="draw" />,
    );
    const doc = new DOMParser().parseFromString(html, "image/svg+xml");
    const strokes = [...doc.querySelectorAll("[data-stroke]")];
    const { strokes: timeline, family } = illustrationArt(name);
    expect(strokes, name).toHaveLength(timeline.length);
    // Sketch and check-in strokes are the ink; a thread's accent strokes follow its ink.
    if (family !== "thread")
      for (const s of strokes)
        expect(s.parentElement?.getAttribute("data-layer")).toBe("ink");
    let start = 0;
    for (const t of timeline) {
      expect(t.length).toBeGreaterThan(0);
      expect(t.start).toBeGreaterThanOrEqual(start);
      expect(t.start + t.span).toBeLessThanOrEqual(1.0005);
      start = t.start;
    }
  }
});

test("draw marks the root, its strokes and its fill accent; the drawing stays aria-hidden", async () => {
  const { container } = await render(
    <Illustration name="sketch-tasks" animate="draw" />,
  );
  const svg = svgOf(container);
  expect(svg.dataset.animate).toBe("draw");
  expect(svg.classList.contains("illustration-draw")).toBe(true);
  expect(svg.getAttribute("aria-hidden")).toBe("true");
  const first = svg.querySelector<SVGPathElement>('[data-stroke="line"]')!;
  expect(first.style.getPropertyValue("--vs-stroke-length")).toBe(
    String(illustrationArt("sketch-tasks").strokes[0]!.length),
  );
  expect(
    svg.querySelector('[data-layer="accent"]')!.getAttribute("data-accent"),
  ).toBe("fill");
  // The run's clock is the root's own animation: the hold, or the fade under reduced motion.
  expect(["vs-illustration-hold-draw", "vs-illustration-in"]).toContain(
    getComputedStyle(svg).animationName,
  );
});

test("a thread drawing's accent strokes draw after its ink", async () => {
  const { container } = await render(
    <Illustration name="thread-result" animate="draw" />,
  );
  const accent = svgOf(container).querySelector('[data-layer="accent"]')!;
  expect(accent.hasAttribute("data-accent")).toBe(false);
  expect(accent.querySelectorAll("[data-stroke]").length).toBeGreaterThan(0);
});

test("erase runs once and reports its end; the size never changes", async () => {
  const onAnimateEnd = vi.fn();
  const { container, rerender } = await render(
    <Illustration name="checkin-done" size={64} />,
  );
  const before = svgOf(container).getBoundingClientRect();
  await rerender(
    <Illustration
      name="checkin-done"
      size={64}
      animate="erase"
      onAnimateEnd={onAnimateEnd}
    />,
  );
  const svg = svgOf(container);
  expect(svg.classList.contains("illustration-erase")).toBe(true);
  const after = svg.getBoundingClientRect();
  expect([after.width, after.height]).toEqual([before.width, before.height]);
  await vi.waitFor(() => expect(onAnimateEnd).toHaveBeenCalledTimes(1), {
    timeout: 2000,
  });
});

test("erase after a finished draw still reports its end", async () => {
  const onAnimateEnd = vi.fn();
  const { container, rerender } = await render(
    <Illustration name="sketch-connect" animate="draw" />,
  );
  await rerender(
    <Illustration
      name="sketch-connect"
      animate="erase"
      onAnimateEnd={onAnimateEnd}
    />,
  );
  expect(svgOf(container).dataset.animate).toBe("erase");
  await vi.waitFor(() => expect(onAnimateEnd).toHaveBeenCalledTimes(1), {
    timeout: 2000,
  });
});

test("a still drawing passes no event handler, so a server component can render it", async () => {
  const { container } = await render(<Illustration name="sketch-tasks" />);
  const svg = svgOf(container) as unknown as Record<string, unknown>;
  // React keeps the element's props on the node; a still drawing must carry no function prop.
  const key = Object.keys(svg).find((k) => k.startsWith("__reactProps$"))!;
  const props = svg[key] as Record<string, unknown>;
  expect(Object.values(props).some((v) => typeof v === "function")).toBe(false);
});
