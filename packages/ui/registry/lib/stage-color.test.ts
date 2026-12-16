import { tokens } from "@vegastack/design-tokens";
import { expect, test } from "vitest";
import { STAGE_PALETTE, stageColor, type StageInput } from "./stage-color";

// R17: one stage is one colour everywhere, so every part that resolves it must get the same answer.
test("a stage's colour is deterministic: won is green, lost muted, a hue itself, else the stage hues by place", () => {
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
    "stage-1",
    "stage-2",
    "purple",
    "stage-4",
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
  // The stage hues are their own ordered list (not the chart series), and wrap after six.
  expect(STAGE_PALETTE).toEqual([
    "stage-1",
    "stage-2",
    "stage-3",
    "stage-4",
    "stage-5",
    "stage-6",
  ]);
  expect(stageColor("x", { index: STAGE_PALETTE.length }).hue).toBe("stage-1");
  expect(stageColor("x", { index: 1 }).color).toBe("var(--stage-2)");
  // Won is the success green, not the check ink (COL-27's ink stays for check marks).
  expect(stageColor("Won", { stages: pipeline })).toMatchObject({
    fill: "bg-stage-won",
    ink: "text-stage-won",
    color: "var(--stage-won)",
  });
});

/** `oklch(L C h)` → [L, C, h]. */
function oklch(value: string): [number, number, number] {
  const m = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(value);
  if (!m) throw new Error(`not an opaque oklch colour: ${value}`);
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}
const hueGap = (a: number, b: number) => {
  const d = Math.abs(a - b) % 360;
  return Math.min(d, 360 - d);
};
const deltaE = ([l1, c1, h1]: number[], [l2, c2, h2]: number[]) => {
  const r = Math.PI / 180;
  return Math.hypot(
    l1! - l2!,
    c1! * Math.cos(h1! * r) - c2! * Math.cos(h2! * r),
    c1! * Math.sin(h1! * r) - c2! * Math.sin(h2! * r),
  );
};

// R17 and the coordinator's ruling (16-12-2026): no two open stages may look alike, because a deal's
// track takes its current stage's colour. Measured on the built tokens in both themes.
test.each(["light", "dark"] as const)(
  "the %s stage hues are clearly distinct and keep clear of won, lost, destructive and presence",
  (theme) => {
    const t = tokens[theme] as Record<string, string>;
    const hues = STAGE_PALETTE.map((name) => oklch(t[name]!));
    const won = oklch(t["stage-won"]!);
    // Won is the success green family, and clearly apart from every open stage (teal above all).
    expect(hueGap(won[2], oklch(t.success!)[2])).toBeLessThanOrEqual(15);
    for (const open of hues) {
      expect(hueGap(won[2], open[2])).toBeGreaterThanOrEqual(40);
      expect(deltaE(won, open)).toBeGreaterThanOrEqual(0.12);
    }
    // The presence blue-violet is agent presence only (COL-32): the purple stage keeps 35° off it.
    expect(hueGap(hues[3]![2], oklch(t.presence!)[2])).toBeGreaterThanOrEqual(
      35,
    );
    for (let i = 0; i < hues.length; i++) {
      const [, chroma, hue] = hues[i]!;
      // Chromatic (lost is muted), and clear of green (won, `tag-green`) and red (`destructive`).
      expect(chroma).toBeGreaterThan(0.1);
      expect(hueGap(hue, oklch(t["tag-green"]!)[2])).toBeGreaterThanOrEqual(30);
      expect(hueGap(hue, oklch(t.destructive!)[2])).toBeGreaterThanOrEqual(25);
      // Neighbours far apart, the wrap from the last stage back to the first included.
      const next = hues[(i + 1) % hues.length]!;
      expect(hueGap(hue, next[2])).toBeGreaterThanOrEqual(80);
      // Every pair a different family: at least 30° of hue and ΔE_OK 0.11 apart.
      for (let j = i + 1; j < hues.length; j++) {
        expect(hueGap(hue, hues[j]![2])).toBeGreaterThanOrEqual(30);
        expect(deltaE(hues[i]!, hues[j]!)).toBeGreaterThanOrEqual(0.11);
      }
    }
  },
);
