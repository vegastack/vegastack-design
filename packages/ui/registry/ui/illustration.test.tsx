import { expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import "../../test/geometry.css";
import { Illustration } from "./illustration";

const boxOf = (el: HTMLElement) =>
  el.querySelector<HTMLElement>('[data-slot="illustration-motion"]');
const svgOf = (el: HTMLElement) =>
  el.querySelector<SVGSVGElement>('[data-slot="illustration"]')!;

test("a still drawing passes no event handler, so a server component can render it", async () => {
  const { container } = await render(<Illustration name="sketch-tasks" />);
  expect(boxOf(container)).toBe(null);
  const svg = svgOf(container) as unknown as Record<string, unknown>;
  // React keeps the element's props on the node; a still drawing must carry no function prop.
  const key = Object.keys(svg).find((k) => k.startsWith("__reactProps$"))!;
  const props = svg[key] as Record<string, unknown>;
  expect(Object.values(props).some((v) => typeof v === "function")).toBe(false);
});

test("erase after a finished draw reports its end once, stays decorative and keeps its size", async () => {
  const onAnimateEnd = vi.fn();
  const { container, rerender } = await render(
    <Illustration name="sketch-connect" size={64} />,
  );
  const still = svgOf(container).getBoundingClientRect();
  await rerender(
    <Illustration
      name="sketch-connect"
      size={64}
      animate="draw"
      onAnimateEnd={onAnimateEnd}
    />,
  );
  await vi.waitFor(() => expect(onAnimateEnd).toHaveBeenCalledTimes(1), {
    timeout: 3000,
  });
  const drawn = svgOf(container).getBoundingClientRect();
  expect([drawn.width, drawn.height]).toEqual([still.width, still.height]);
  await rerender(
    <Illustration
      name="sketch-connect"
      size={64}
      animate="erase"
      onAnimateEnd={onAnimateEnd}
    />,
  );
  expect(boxOf(container)!.getAttribute("aria-hidden")).toBe("true");
  await vi.waitFor(() => expect(onAnimateEnd).toHaveBeenCalledTimes(2), {
    timeout: 3000,
  });
});
