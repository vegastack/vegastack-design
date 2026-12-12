import { expect, test } from "vitest";
import {
  formatAmount,
  formatNumber,
  resolveNumberStyle,
} from "./number-format";

test("an amount reads in the workspace's currency and number style", () => {
  expect(
    formatAmount(120000, { currency: "INR", style: "indian", language: null }),
  ).toBe("₹1,20,000.00");
  expect(
    formatAmount("1234.5", { currency: "USD", style: "intl", language: null }),
  ).toBe("$1,234.50");
  expect(
    formatAmount(1234.5, {
      currency: "EUR",
      style: "european",
      language: null,
    }),
  ).toMatch(/^1\.234,50\s€$/u);
});

test("a currency Intl refuses reads as the number and the code; no currency, the number", () => {
  expect(
    formatAmount(1200, {
      currency: "NOT-A-CODE",
      style: "intl",
      language: null,
    }),
  ).toBe("1,200.00 NOT-A-CODE");
  expect(
    formatAmount(1200, { currency: null, style: null, language: "hi" }),
  ).toBe("1,200.00");
  expect(
    formatAmount("n/a", { currency: "INR", style: null, language: null }),
  ).toBe("n/a");
});

test("the style comes from the first chosen level, else the language", () => {
  expect(resolveNumberStyle([null, "european"], "en")).toBe("european");
  expect(resolveNumberStyle([undefined], "ta-IN")).toBe("indian");
  expect(formatNumber(1234567.89, { style: "indian", language: null })).toBe(
    "12,34,567.89",
  );
});
