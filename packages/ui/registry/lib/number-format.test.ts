import { expect, it } from "vitest";
import { readNumber } from "./number-format";

it("a typed amount is read whole or refused, never saved as another one", () => {
  const read = (mark: string, cases: [string, number | null | undefined][]) =>
    expect(cases.map(([text]) => [text, readNumber(text, mark)])).toEqual(
      cases,
    );
  read(".", [
    ["1,25,000", 125000],
    ["₹12,34,567.89", 1234567.89],
    ["1,234,567", 1234567],
    ["-$1,250.5", -1250.5],
    ["100 200", 100200],
    ["1.250", 1.25],
    ["1.", 1],
    [".5", 0.5],
    ["", null],
    ["99,50", undefined],
    ["12.500,75", undefined],
    ["1,25", undefined],
    ["(1,250)", undefined],
    ["1.2.3", undefined],
    ["-", undefined],
  ]);
  read(",", [
    ["1.250.000", 1250000],
    ["12.500,75", 12500.75],
    ["1.250", 1250],
    ["1 250,5", 1250.5],
    // The number pad's decimal key.
    ["1.5", 1.5],
    ["1,250.50", undefined],
    ["1,250,000", undefined],
  ]);
  read("٫", [
    ["١٬٢٥٠٫٥", 1250.5],
    ["1.5", 1.5],
  ]);
});
