import { render } from "vitest-browser-react";
import { page } from "vitest/browser";
import { expect, test } from "vitest";
import "../../test/geometry.css";
import { Button } from "./button";
import { NavTree, NavTreeItem } from "./nav-tree";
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

/** How near the check comes to its disc's edge, as a share of the disc's width, read off the picture. */
async function checkMargin(glyph: Element) {
  const shot = new Image();
  shot.src = `data:image/png;base64,${await page.screenshot({ element: glyph, save: false })}`;
  await shot.decode();
  const { width, height } = shot;
  const canvas = Object.assign(document.createElement("canvas"), {
    width,
    height,
  });
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(shot, 0, 0);
  const { data } = context.getImageData(0, 0, width, height);
  const paint = (x: number, y: number) => {
    const at = (Math.round(y) * width + Math.round(x)) * 4;
    return [...data.slice(at, at + 3)];
  };
  const far = (a: number[], b: number[]) =>
    Math.hypot(...a.map((value, i) => value - b[i]!));
  const ground = paint(0, 0);
  const middle = height / 2;
  // The disc is what isn't the ground, from its left edge to its right one.
  const row = Array.from({ length: width }, (_, x) =>
    [-2, 0, 2].some((dy) => far(paint(x, middle + dy), ground) > 60),
  );
  const left = row.indexOf(true);
  const radius = (row.lastIndexOf(true) - left + 1) / 2;
  const centre = left + radius;
  const ink = paint(centre, middle - radius * 0.85);
  let reach = 0;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const from = Math.hypot(x + 0.5 - centre, y + 0.5 - middle);
      if (from > radius * 0.96) continue;
      const here = paint(x, y);
      if (far(here, ground) < far(here, ink)) reach = Math.max(reach, from);
    }
  return reach ? (radius - reach) / (radius * 2) : 0;
}

test("a done check stands clear of its disc's edge at every size, in a row's glyph box and out of it", async () => {
  const margins: Record<string, number> = {};
  for (const mark of [{ state: "done" }, { status: "done" }] as const)
    for (const size of [12, 14, 16])
      for (const boxed of [true, false]) {
        const glyph = <StatusGlyph {...mark} size={size} />;
        const screen = await render(
          <div
            style={{ padding: 8, background: "white", width: "fit-content" }}
          >
            {/* Drawn eight times its size, so the picture has enough to measure. */}
            <div style={{ zoom: 8, lineHeight: 0 }}>
              {boxed ? (
                // The box is its text's size and 2 more.
                <span className="glyph-box" style={{ fontSize: size - 2 }}>
                  {glyph}
                </span>
              ) : (
                glyph
              )}
            </div>
          </div>,
        );
        const drawn = screen.container.querySelector(
          '[data-slot="status-glyph"]',
        )!;
        margins[
          `${Object.keys(mark)[0]} ${size}${boxed ? " in a glyph box" : ""}`
        ] = await checkMargin(drawn);
        await screen.unmount();
      }
  expect(Object.entries(margins).filter(([, margin]) => margin < 0.15)).toEqual(
    [],
  );
});

test("needs you is one drawing, so its dot keeps its share of the ring at every size", async () => {
  for (const size of [12, 14, 16]) {
    const screen = await render(
      <span className="glyph-box" style={{ fontSize: size - 2 }}>
        <StatusGlyph state="needs" size={size} />
      </span>,
    );
    const width = (at: number) =>
      screen.container.querySelectorAll("circle")[at]!.getBoundingClientRect()
        .width;
    expect(width(1) / width(0)).toBeCloseTo(8.4 / 19.2, 1);
    expect(
      screen.container.querySelector("svg")!.getBoundingClientRect().width,
    ).toBe(size);
    await screen.unmount();
  }
});

test("done and needs you keep their colour and their size whatever holds them", async () => {
  const screen = await render(
    <>
      <StatusGlyph state="needs" />
      <StatusGlyph state="done" />
      <Button variant="ghost" aria-expanded>
        <StatusGlyph state="needs" size={18} />
        <StatusGlyph state="done" size={18} />
      </Button>
      <NavTree aria-label="Agents">
        <NavTreeItem label="Waits" icon={<StatusGlyph state="needs" />} />
        <NavTreeItem label="Finished" icon={<StatusGlyph state="done" />} />
      </NavTree>
      <p>
        <StatusGlyph state="queued" /> Reads at its next step
      </p>
    </>,
  );
  for (const state of ["needs", "done"]) {
    const [alone, ...held] = [
      ...screen.container.querySelectorAll(`[data-state="${state}"]`),
    ].map((mark) => getComputedStyle(mark).color);
    expect(held).toEqual([alone, alone]);
  }
  const width = (selector: string) =>
    screen.container.querySelector(selector)!.getBoundingClientRect().width;
  expect(width('button [data-state="needs"]')).toBe(18);
  expect(width('button [data-state="done"]')).toBe(18);
  expect(width('[data-state="queued"]')).toBe(16);
});
