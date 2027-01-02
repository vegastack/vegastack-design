import { expect, it } from "vitest";
import { chartChange, formatCurrency } from "./chart-format";
import {
  formatAmount,
  formatNumber,
  formatShortAmount,
  maskAmounts,
  readNumber,
  type NumberStyle,
} from "./number-format";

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
    ["+5", 5],
    ["0,250", undefined],
    ["100\t200", undefined],
    ["5L", undefined],
    ["1.5e6", undefined],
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
    ["0.125", 0.125],
    ["1,250.50", undefined],
    ["1,250,000", undefined],
  ]);
  read("٫", [
    ["١٬٢٥٠٫٥", 1250.5],
    ["1.5", 1.5],
  ]);
});

it("European numbers in an English product keep English short forms", () => {
  const short = (language: string) =>
    formatShortAmount(19_300_000, {
      currency: "INR",
      style: "european",
      language,
    });
  expect(short("en")).toBe("₹19,3M");
  expect(short("de")).toContain("Mio.");
});

it("an amount takes the chosen style, else rupees in lakhs, else the language's", () => {
  const read = (
    style: NumberStyle | null,
    language: string,
    currency: string,
  ) => formatAmount(125_000, { style, language, currency }).replace(/\s/g, " ");
  expect(read("intl", "hi", "INR")).toBe("₹125,000.00");
  expect(read("european", "en", "INR")).toBe("125.000,00 ₹");
  expect(read(null, "en", "INR")).toBe("₹1,25,000.00");
  expect(read(null, "de", "INR")).toBe("₹1,25,000.00");
  expect(read(null, "en", "USD")).toBe("$125,000.00");
  expect(read(null, "de", "EUR")).toBe("125.000,00 €");
  const short = (style: NumberStyle | null) =>
    formatShortAmount(4_260_000, { style, language: "en", currency: "INR" });
  expect([short(null), short("intl")]).toEqual(["₹42.6L", "₹4.3M"]);
  // A chart's amounts too.
  const chart = (style: NumberStyle | null) =>
    formatCurrency(125_000, "INR", { amountFormat: { style, language: "en" } });
  expect([chart(null), chart("intl")]).toEqual(["₹1,25,000", "₹125,000"]);
});

it("a hidden amount is never written, whatever formats it", () => {
  const hidden = { style: null, language: "en", hideAmounts: true };
  const inr = { ...hidden, currency: "INR" };
  expect([
    formatAmount(125_000, inr),
    formatShortAmount(125_000, inr),
    formatNumber(125_000, inr),
    formatCurrency(125_000, "INR", { amountFormat: hidden, compact: true }),
  ]).toEqual(["••••", "••••", "••••", "••••"]);
  // A count is no amount, and a change still says which way it went.
  expect(formatNumber(1250, hidden)).toBe("1,250");
  const money = { kind: "currency", currency: "INR" } as const;
  const change = (from: number) =>
    chartChange(1200, from, money, "up", { amountFormat: hidden }).text;
  expect([change(1000), change(1200)]).toEqual(["↑ ••••", "No change"]);
});

it("amounts in a written line are hidden, and nothing else in it", () => {
  const read = (text: string, currency = "INR") => maskAmounts(text, currency);
  expect(read("Proposal · ₹5,60,000 · Created 12 Jan 2027")).toBe(
    "Proposal · •••• · Created 12 Jan 2027",
  );
  expect(read("₹1,00,000.50 → ₹2.5 Cr, 3 deals")).toBe("•••• → ••••, 3 deals");
  expect(read("₹19,3M and -₹40K won by 2 people")).toBe(
    "•••• and •••• won by 2 people",
  );
  expect(read("125.000,00 € in 2027, 40 %", "EUR")).toBe("•••• in 2027, 40 %");
  expect(read("CHF 1,200.00 for 12 doors", "CHF")).toBe("•••• for 12 doors");
  expect(read("US$ 1,200 and $5 Million", "USD")).toBe("•••• and ••••");
  expect(read("3 ₹500, 3 deals, ₹500, 40%")).toBe("3 ••••, 3 deals, ••••, 40%");
  expect(read("3\u00a0₹500 and ₹1KCr")).toBe("3\u00a0•••• and ••••");
  expect(read("₹18.9 crore of ₹1 lakh")).toBe("•••• of ••••");
  expect(read("125,00\u00a0€ 3 deals", "EUR")).toBe("•••• 3 deals");
  expect(read("BUSD 12 seats, 40%", "USD")).toBe("BUSD 12 seats, 40%");
  expect(read("Room 12, 40%", "")).toBe("Room 12, 40%");
  expect(read("Room 12, level 4")).toBe("Room 12, level 4");
  // Whatever a formatter here writes is masked whole.
  for (const currency of ["INR", "USD", "EUR", "AUD", "CHF", "JPY"])
    for (const style of ["indian", "intl", "european"] as const)
      for (const value of [
        0, 12, 1200.5, 1234567.89, 45600000, 1e10, 2.5e12, 3e14,
      ]) {
        const format = { currency, style, language: null };
        for (const amount of [
          formatAmount(value, format),
          formatShortAmount(value, format),
        ])
          expect([amount, read(`3 open, ${amount}, 4`, currency)]).toEqual([
            amount,
            "3 open, ••••, 4",
          ]);
      }
});
