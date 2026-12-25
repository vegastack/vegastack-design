// @vegastack number-format@0.183.0 sha256-9/YE7yEPKE9VSYyWa3UVciOq3E8+Wtl5GQk9fNF7xgk=

/**
 * How numbers are grouped and separated (P2.5 W1.1b; R2-16): International 1,234,567.89, Indian
 * 12,34,567.89 or European 1.234.567,89. A workspace (`organization.number_style`) and a person
 * (`user_preferences.number_style`) may pick one; null derives it from the language.
 * Client- and worker-safe.
 */
export const NUMBER_STYLES = ["intl", "indian", "european"] as const;
export type NumberStyle = (typeof NUMBER_STYLES)[number];

const LOCALE_OF: Record<NumberStyle, string> = {
  intl: "en-US",
  indian: "en-IN",
  european: "de-DE",
};

const INDIAN_LANGUAGES = new Set([
  "hi",
  "bn",
  "ta",
  "te",
  "kn",
  "ml",
  "mr",
  "gu",
]);
const EUROPEAN_LANGUAGES = new Set(["de", "es", "fr", "it", "nl", "pt"]);

function isNumberStyle(v: string | null | undefined): v is NumberStyle {
  return v === "intl" || v === "indian" || v === "european";
}

/** The style a language writes numbers in, when none is chosen. */
export function numberStyleOfLanguage(
  language: string | null | undefined,
): NumberStyle {
  const base = (language ?? "").split("-")[0]!;
  if (INDIAN_LANGUAGES.has(base)) return "indian";
  if (EUROPEAN_LANGUAGES.has(base)) return "european";
  return "intl";
}

/** The first chosen style of `levels` (person, then workspace), else the language's. */
export function resolveNumberStyle(
  levels: (string | null | undefined)[],
  language: string | null | undefined,
): NumberStyle {
  for (const v of levels) if (isNumberStyle(v)) return v;
  return numberStyleOfLanguage(language);
}

/**
 * A number in a style; a null style derives from `language`. With `currency` (ISO 4217) it is an
 * amount in that currency.
 */
export function formatNumber(
  value: number,
  {
    style,
    language,
    currency,
  }: { style: NumberStyle | null; language: string | null; currency?: string },
): string {
  const resolved = style ?? numberStyleOfLanguage(language);
  return new Intl.NumberFormat(
    LOCALE_OF[resolved],
    currency ? { style: "currency", currency } : undefined,
  ).format(value);
}

/** The decimal mark of the reader's own locale: what they type between a number and its decimals. */
export function decimalMark(): string {
  return (
    new Intl.NumberFormat()
      .formatToParts(1.1)
      .find((part) => part.type === "decimal")?.value ?? "."
  );
}

/** A whole number, plain or grouped by one separator: in threes, or the Indian way (12,34,567). */
const WHOLE =
  /^(?:\d*|\d{1,3}(?:([.,'’\s])\d{3})(?:\1\d{3})*|\d{1,2}(?:([.,'’\s])\d{2})(?:\2\d{2})*\2\d{3})$/;

/**
 * The number a person typed or pasted, in their decimal `mark`: `null` for nothing, `undefined`
 * when it can't be read for certain. It is read once, whole, and never repaired: a comma where the
 * mark is a point only groups, and only in well-formed groups ("1,25,000"), so an amount is refused
 * ("99,50", "12.500,75") rather than saved as another one. A currency sign around it is ignored.
 *
 * @example
 * readNumber("₹1,25,000.50", ".") // 125000.5
 * readNumber("1.250,5", ",") // 1250.5
 * readNumber("99,50", ".") // undefined
 */
export function readNumber(
  text: string,
  mark: string = decimalMark(),
): number | null | undefined {
  let typed = text
    // Arabic and Persian digits and marks, to ours.
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x6f0))
    .replaceAll("٬", "’")
    .replace(/−/g, "-")
    .trim();
  if (typed === "") return null;
  const sign = /^(?:-\s*\p{Sc}?|\p{Sc}?\s*-)/u.exec(typed)?.[0] ?? "";
  typed = typed
    .slice(sign.length)
    .replace(/^\+?\s*\p{Sc}\s*|\s*\p{Sc}$/gu, "")
    .trim();
  let point = mark === "٫" && !typed.includes("٫") ? "." : mark;
  // Where a point only groups, a lone one that groups nothing is the number pad's decimal key.
  if (point === "," && /^\d*\.(?:\d{0,2}|\d{4,})$/.test(typed)) point = ".";
  const parts = typed.split(point);
  const [whole = "", decimals = ""] = parts;
  if (parts.length > 2 || !WHOLE.test(whole) || !/^\d*$/.test(decimals))
    return undefined;
  if (whole === "" && decimals === "") return undefined;
  const number = Number(
    `${whole.replace(/\D/g, "") || "0"}.${decimals || "0"}`,
  );
  if (!Number.isFinite(number)) return undefined;
  return sign ? -number : number;
}

/** Options for `formatAmount`: the workspace's currency and number style. */
export interface FormatAmountOptions {
  /** The currency's ISO 4217 code ("INR"); absent, the number alone with two decimals. */
  currency?: string | null;
  /** The number style; null derives it from `language`. */
  style: NumberStyle | null;
  /** The person's language, for a null `style`. */
  language: string | null;
}

/**
 * An amount of the workspace's money in its currency and number style: "₹1,20,000.00". A currency
 * code `Intl` refuses reads as the number followed by the code ("1,200.00 XYZ"). The one amount
 * formatter: never add an `Intl.NumberFormat({ style: "currency" })` of your own. Show it with
 * `whitespace-nowrap` so an amount is never cut in the middle.
 *
 * @example
 * formatAmount(120000, { currency: "INR", style: "indian", language: null }) // "₹1,20,000.00"
 */
export function formatAmount(
  value: number | string,
  { currency, style, language }: FormatAmountOptions,
): string {
  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount)) return String(value);
  const resolved = style ?? numberStyleOfLanguage(language);
  const plain = () =>
    new Intl.NumberFormat(LOCALE_OF[resolved], {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  if (!currency) return plain();
  try {
    return formatNumber(amount, { style: resolved, language, currency });
  } catch {
    return `${plain()} ${currency}`;
  }
}

/**
 * An amount in short form for a total beside a heading ("₹38L", "$1.2M"): the workspace's currency
 * and number style, compact notation. Never for a value someone reads exactly (`formatAmount`).
 */
export function formatShortAmount(
  value: number | string,
  { currency, style, language }: FormatAmountOptions,
): string {
  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount)) return String(value);
  const resolved = style ?? numberStyleOfLanguage(language);
  try {
    const parts = new Intl.NumberFormat(LOCALE_OF[resolved], {
      notation: "compact",
      maximumFractionDigits: 1,
      ...(currency ? { style: "currency", currency } : {}),
    }).formatToParts(amount);
    return parts.some((part) => part.type === "compact")
      ? parts.map((part) => part.value).join("")
      : formatAmount(amount, { currency, style, language });
  } catch {
    return formatAmount(amount, { currency, style, language });
  }
}

/** Which way a metric is better: up (people, tasks done), down (failures, cost), or neither. */
export type StatGoodDirection = "up" | "down" | "none";

/** How a change reads: good, bad, or neither. */
export type StatDeltaTone = "positive" | "negative" | "neutral";

/**
 * The tone of a change, from which way it went and which way the metric is better. No change is
 * neutral, and so is any move of a metric with no better direction: direction alone is never a
 * judgement (polish micro-craft 11).
 *
 * @example deltaTone("down", "down") // "positive": fewer failures
 */
export function deltaTone(
  direction: "up" | "down" | "flat",
  goodDirection: StatGoodDirection = "none",
): StatDeltaTone {
  if (direction === "flat" || goodDirection === "none") return "neutral";
  return direction === goodDirection ? "positive" : "negative";
}
