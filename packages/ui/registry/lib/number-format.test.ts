import { expect, test } from "vitest";
import {
  formatAmount,
  formatNumber,
  formatShortAmount,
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

test("a compact total respects the number style and currency, with exact fallback for invalid codes", () => {
  expect(
    formatShortAmount("3800000", {
      currency: "INR",
      style: null,
      language: "hi-IN",
    }),
  ).toBe("₹38L");
  expect(
    formatShortAmount(1240000, {
      currency: "USD",
      style: "intl",
      language: null,
    }),
  ).toBe("$1.2M");
  const options = {
    currency: "oops",
    style: "european",
    language: null,
  } as const;
  expect(formatShortAmount(1234.5, options)).toBe(
    formatAmount(1234.5, options),
  );
  expect(formatShortAmount("unknown", options)).toBe("unknown");
});

test("a total without a suffix keeps both cents, and a chosen style wins over language", () => {
  const usd = { currency: "USD", style: "intl", language: null } as const;
  expect(formatShortAmount(0.04, usd)).toBe("$0.04");
  expect(formatShortAmount(-0.04, usd)).toBe("-$0.04");
  expect(
    formatShortAmount(1230000, {
      currency: "EUR",
      style: "european",
      language: "hi-IN",
    }).replace(/\s/g, " "),
  ).toBe("1,2 Mio. €");
});
