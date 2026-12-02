import { expect, test } from "vitest";
import {
  OUTCOME_TONES,
  divergingStep,
  seriesTone,
  sequentialStep,
  specSeriesColors,
} from "./chart-tones";

test("an open list never wears a red, and keeps the calm order", () => {
  const tones = Array.from({ length: 12 }, (_, i) => seriesTone(i));
  expect(tones.slice(0, 6)).toEqual([
    "series-1",
    "series-2",
    "series-7",
    "series-3",
    "series-8",
    "series-4",
  ]);
  for (const t of tones)
    expect(["series-5", "series-6", "danger"]).not.toContain(t);
});

test("only a failure is red; meanings don't shift the categories' hues", () => {
  expect(OUTCOME_TONES.failed).toBe("danger");
  expect(
    Object.values(OUTCOME_TONES).filter((t) => t === "danger"),
  ).toHaveLength(1);
  expect(specSeriesColors([{}, { tone: "danger" }, {}])).toEqual([
    "var(--chart-1)",
    "var(--destructive)",
    "var(--chart-2)",
  ]);
});

test("zero or no value is the empty cell, not the faintest step; change diverges around 4", () => {
  expect(sequentialStep(0, 10)).toBeNull();
  expect(sequentialStep(null, 10)).toBeNull();
  expect(sequentialStep(0.1, 10)).toBe(1);
  expect(sequentialStep(10, 10)).toBe(7);
  expect(divergingStep(0, 5)).toBe(4);
  expect(divergingStep(-5, 5)).toBe(1);
  expect(divergingStep(5, 5)).toBe(7);
  expect(divergingStep(0.1, 5)).toBe(5);
});
