import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import "../../test/geometry.css";
import { Button } from "./button";
import { StatusGlyph } from "./status-glyph";
import { TextSpinner } from "./text-spinner";

test("an agent at work is the one bolt, and anything else that loads is the loader", async () => {
  const screen = await render(
    <>
      <Button>
        <StatusGlyph state="working" size={14} />
      </Button>
      <StatusGlyph state="thinking" size={16} />
      <StatusGlyph state="loading" size={14} />
      <TextSpinner label="" className="text-base" />
    </>,
  );
  const glyph = (state: string) =>
    screen.container.querySelector<SVGElement>(`[data-state="${state}"]`)!;
  const box = (svg: Element) => {
    const { width, height } = svg.getBoundingClientRect();
    return [width, height];
  };
  const dots = (svg: Element) => svg.querySelectorAll("circle").length;
  const text = screen.container.querySelector(
    '[data-slot="text-spinner-bolt"]',
  )!;

  // One drawing, in its own square whatever holds it.
  for (const bolt of [glyph("working"), glyph("thinking"), text])
    expect(dots(bolt)).toBe(13);
  expect(dots(glyph("loading"))).toBe(0);
  expect(box(glyph("working"))).toEqual([14, 14]);
  expect(box(glyph("thinking"))).toEqual([16, 16]);
  expect(box(text)).toEqual([16, 16]);

  // It fills while it works and fades before; under reduced motion it stands still and full.
  const dot = getComputedStyle(glyph("working").querySelector("circle")!);
  const whole = getComputedStyle(glyph("thinking"));
  if (matchMedia("(prefers-reduced-motion: reduce)").matches)
    expect([dot.opacity, whole.opacity]).toEqual(["1", "1"]);
  else {
    expect(dot.animationName).toBe("vs-strike");
    expect(whole.animationName).toBe("vs-pulse");
  }
});
