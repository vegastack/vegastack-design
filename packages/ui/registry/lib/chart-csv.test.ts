import { expect, test } from "vitest";
import type { ChartPayload } from "./chart-spec";
import {
  shiftDecimal,
  chartCsv,
  chartCsvFilename,
  csvCell,
  microUsdDecimal,
} from "./chart-csv";

test("a formula in a text cell is made inert; numbers stay numbers", () => {
  expect(csvCell("=HYPERLINK(1)", { text: true })).toBe(`"'=HYPERLINK(1)"`);
  expect(csvCell("@sum", { text: true })).toBe(`"'@sum"`);
  expect(csvCell("-3", { text: false })).toBe(`"-3"`);
  expect(csvCell('a "b"', { text: true })).toBe(`"a ""b"""`);
});

test("money is exact dollars from micro-USD, with the unit in the header", () => {
  expect(microUsdDecimal(45_820_000)).toBe("45.82");
  expect(microUsdDecimal(4_200)).toBe("0.0042");
  expect(microUsdDecimal(-1)).toBe("-0.000001");
  expect(microUsdDecimal(9_007_199_254_740_991)).toBe("9007199254.740991");
  const payload: ChartPayload = {
    spec: {
      version: 1,
      kind: "table",
      title: "Cost by person",
      summary: "Two people.",
    },
    columns: [
      { field: "person", label: "Person", type: "string" },
      { field: "cost", label: "Provider cost", type: "number", format: "usd" },
      { field: "share", label: "Share", type: "number", format: "percent" },
    ],
    rows: [
      { person: "=cmd()", cost: 6_120_000, share: 0.256 },
      { person: "Arjun Mehta", cost: null, share: 0.1 },
    ],
    meta: { basis: "estimated" },
  };
  expect(chartCsv(payload)).toBe(
    [
      `"Person","Provider cost (USD)","Share (%)"`,
      `"'=cmd()","6.12","25.6"`,
      `"Arjun Mehta",,"10"`,
      "",
    ].join("\r\n"),
  );
  expect(chartCsvFilename('Cost: "by person"')).toBe("Cost by person.csv");
});

test("percentages keep every digit; a stat card's unit is written even when its row left it out", () => {
  const pct: ChartPayload = {
    spec: { version: 1, kind: "table", title: "Share", summary: "One." },
    columns: [
      { field: "share", label: "Share", type: "number", format: "percent" },
    ],
    rows: [{ share: 0.123456789012345 }],
    meta: { basis: "measured" },
  };
  expect(chartCsv(pct).split("\r\n")[1]).toBe(`"12.3456789012345"`);
  const stats: ChartPayload = {
    spec: {
      version: 1,
      kind: "stats",
      title: "Cost",
      summary: "One.",
      x: "label",
      y: "value",
      unit: "unit",
    },
    columns: [
      { field: "label", label: "Measure", type: "string" },
      { field: "value", label: "Value", type: "number", format: "usd" },
      { field: "unit", label: "Unit", type: "string" },
    ],
    rows: [{ label: "Provider cost", value: 4_200, unit: null }],
    meta: { basis: "estimated" },
  };
  expect(chartCsv(stats).split("\r\n")[1]).toBe(
    `"Provider cost","0.0042","usd"`,
  );
});

test("moving the decimal point is exact, exponents included", () => {
  expect(shiftDecimal(1e-7, 2)).toBe("0.00001");
  expect(shiftDecimal(0.256, 2)).toBe("25.6");
  expect(shiftDecimal(-0.5, 2)).toBe("-50");
  expect(shiftDecimal(1.5e21, 2)).toBe("150000000000000000000000");
  expect(shiftDecimal(0, 2)).toBe("0");
});
