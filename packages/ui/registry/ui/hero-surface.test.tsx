import "../../test/geometry.css";

import * as React from "react";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { Card } from "./card";
import { HeroSurface } from "./hero-surface";
import { TemplateCard } from "./template-card";

/*
 * 0.45.2: a hero ground never goes dark or blank. The aurora animated `background-position` under a
 * filter and a blend mode, and half way through each loop its fields had slid off the card, which
 * left the bare surface: black in dark. A moving part is now a layer moved by `transform` alone,
 * over a solid tinted base, and overhangs the card by more than it travels.
 */
function movingLayers(host: Element) {
  // Keyframe animations only: geometry.css gives every element a 0.01ms transition, so an inherited
  // colour settling adds one transition per layer for a frame.
  return host
    .getAnimations({ subtree: true })
    .filter(
      (a) =>
        a instanceof CSSAnimation && (a.effect as KeyframeEffect).pseudoElement,
    );
}

for (const variant of ["aurora", "conic"] as const) {
  test(`${variant}: every moving part moves by transform only, over a solid base`, async () => {
    await render(<HeroSurface variant={variant} style={{ height: 160 }} />);
    const host = document.querySelector('[data-slot="hero-surface-ground"]')!;
    const moving = movingLayers(host);
    expect(moving.length).toBe(variant === "aurora" ? 2 : 1);
    for (const animation of moving) {
      const effect = animation.effect as KeyframeEffect;
      const properties = new Set(
        effect
          .getKeyframes()
          .flatMap((frame) => Object.keys(frame))
          .filter(
            (key) =>
              !["offset", "computedOffset", "easing", "composite"].includes(
                key,
              ),
          ),
      );
      expect([...properties]).toEqual(["transform"]);
      const layer = getComputedStyle(host, effect.pseudoElement);
      expect(layer.filter).toBe("none");
      expect(layer.mixBlendMode).toBe("normal");
      expect(layer.backgroundBlendMode).toMatch(/^normal(, normal)*$/);
    }
    const base = getComputedStyle(host);
    expect(base.filter).toBe("none");
    expect(base.backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
  });

  test(`${variant}: no layer edge shows at any point of the loop`, async () => {
    await render(
      <HeroSurface variant={variant} style={{ width: 300, height: 160 }} />,
    );
    const host = document.querySelector('[data-slot="hero-surface-ground"]')!;
    for (const animation of movingLayers(host)) {
      const effect = animation.effect as KeyframeEffect;
      const duration = effect.getComputedTiming().duration as number;
      animation.pause();
      for (let step = 0; step <= 24; step++) {
        animation.currentTime = (step / 24) * duration;
        const style = getComputedStyle(host, effect.pseudoElement);
        const width = parseFloat(style.width);
        const height = parseFloat(style.height);
        // The layer's centre in the card, then each card corner in the layer's own axes.
        const cx = 150;
        const cy = variant === "aurora" ? 80 : 88;
        const back = new DOMMatrix(style.transform).inverse();
        for (const [x, y] of [
          [0, 0],
          [300, 0],
          [0, 160],
          [300, 160],
        ] as const) {
          const point = back.transformPoint(new DOMPoint(x - cx, y - cy));
          expect(Math.abs(point.x)).toBeLessThanOrEqual(width / 2);
          expect(Math.abs(point.y)).toBeLessThanOrEqual(height / 2);
        }
      }
    }
  });
}

test("moving={false} holds a still frame", async () => {
  await render(<HeroSurface moving={false} />);
  const host = document.querySelector('[data-slot="hero-surface-ground"]')!;
  expect(movingLayers(host)).toHaveLength(0);
  // The host's own pseudo-elements stay the host's.
  expect(getComputedStyle(host.parentElement!, "::before").content).toBe(
    "none",
  );
});

test("a hovered card changes its background and nothing else (MOT-20)", async () => {
  await render(
    <div style={{ padding: 40 }}>
      <Card href="#a">A linked card</Card>
      <TemplateCard href="#b" title="Meeting notes" scene={<span />} />
    </div>,
  );
  for (const slot of ["card", "template-card"]) {
    const card = document.querySelector<HTMLElement>(`[data-slot="${slot}"]`)!;
    const look = () => {
      const s = getComputedStyle(card);
      const { width, height, x, y } = card.getBoundingClientRect();
      const before = getComputedStyle(card, "::before");
      return {
        box: [x, y, width, height],
        shadow: s.boxShadow,
        move: [s.transform, s.translate, s.scale],
        before: [before.inset, before.boxShadow],
      };
    };
    const rest = look();
    const fill = getComputedStyle(card).backgroundImage;
    await page.elementLocator(card).hover();
    await expect
      .poll(() => getComputedStyle(card).backgroundImage)
      .not.toBe(fill);
    expect(look()).toEqual(rest);
  }
});

test("the ground fills the card whatever the host does to its children", async () => {
  // `space-y-*` puts a margin on every child but the last; the ground is the first child.
  await render(
    <HeroSurface className="space-y-4 divide-y p-5">
      <p>One</p>
      <p>Two</p>
    </HeroSurface>,
  );
  const ground = document.querySelector('[data-slot="hero-surface-ground"]')!;
  const host = ground.parentElement!;
  expect(ground.getBoundingClientRect().height).toBe(
    host.getBoundingClientRect().height,
  );
});

test("content passed on the render element keeps the ground", async () => {
  await render(<HeroSurface render={<section>Welcome</section>} />);
  const ground = document.querySelector('[data-slot="hero-surface-ground"]');
  expect(ground?.parentElement?.tagName).toBe("SECTION");
  expect(ground?.parentElement?.textContent).toBe("Welcome");
});
