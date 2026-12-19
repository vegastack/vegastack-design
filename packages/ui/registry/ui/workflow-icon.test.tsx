import { expect, test } from "vitest";
import { statusFillFraction } from "./workflow-icon";

test("an ordered status fills by its place: i of n fills (i + 1) / n, the last short of full", () => {
  expect([0, 1, 2].map((i) => statusFillFraction(i, 3))).toEqual([
    1 / 3,
    2 / 3,
    5 / 6,
  ]);
  // A fourth status recomputes every fill, still rising and never full.
  const four = [0, 1, 2, 3].map((i) => statusFillFraction(i, 4));
  expect(four).toEqual([1 / 4, 2 / 4, 3 / 4, 7 / 8]);
  for (const n of [1, 2, 5, 12]) {
    const fills = Array.from({ length: n }, (_, i) => statusFillFraction(i, n));
    fills.forEach((f, i) => {
      expect(f).toBeGreaterThan(0);
      expect(f).toBeLessThan(1);
      if (i > 0) expect(f).toBeGreaterThan(fills[i - 1]!);
    });
  }
  expect(statusFillFraction(0, 1)).toBe(1 / 2);
});
