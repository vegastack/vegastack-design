import { expect, test } from "vitest";
import { SERIES_ORDER } from "./chart-tones";
import { STAGE_PALETTE, stageColor, type StageInput } from "./stage-color";

// R17: one stage is one colour everywhere, so every part that resolves it must get the same answer.
test("a stage's colour is deterministic: won is check, lost muted, a hue itself, else the palette by place", () => {
  const pipeline: StageInput[] = [
    { id: "lead", name: "Lead" },
    { id: "qual", name: "Qualified", hue: "neutral" },
    { id: "quote", name: "Quote", hue: "purple" },
    { id: "neg", name: "Negotiation" },
    { id: "won", name: "Won", outcome: "won", hue: "green" },
    { id: "lost", name: "Lost", outcome: "lost" },
  ];
  const hues = pipeline.map((s) => stageColor(s, { stages: pipeline }).hue);
  expect(hues).toEqual([
    "chart-1",
    "chart-2",
    "purple",
    "chart-3",
    "won",
    "lost",
  ]);
  // The same stage resolves the same by id, by name, or by an explicit index.
  expect(
    stageColor({ id: "neg", name: "Renamed" }, { stages: pipeline }),
  ).toEqual(stageColor(pipeline[3]!, { stages: pipeline }));
  expect(stageColor("Negotiation", { stages: pipeline })).toEqual(
    stageColor("Negotiation", { index: 3 }),
  );
  // A bare name resolves as the pipeline stores it: its outcome and hue come along.
  expect(stageColor("Won", { stages: pipeline }).hue).toBe("won");
  expect(stageColor("Quote", { stages: pipeline }).hue).toBe("purple");
  // The palette is chart-tones' calm series order, and wraps.
  expect(STAGE_PALETTE).toEqual(SERIES_ORDER.map((n) => `chart-${n}`));
  expect(stageColor("x", { index: STAGE_PALETTE.length }).hue).toBe("chart-1");
});
