// @vegastack number-format@0.205.4 sha256-qxeSSm7X6RYpG7y5aUg8f7kMv/tx8jrx5h/zUb6BTIk=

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

/** What decides how numbers read: the chosen number style, else (an amount) the currency and the language. */
export interface NumberFormat {
  /** The style the person chose, else the workspace; null when neither chose one. */
  style: NumberStyle | null;
  /** The person's language, for a null `style`. */
  language: string | null;
  /**
   * The person hid every amount on this device: an amount reads as `HIDDEN_AMOUNT`, and a count or a
   * percentage stays. What is typed, saved, copied between cells or exported never passes this.
   * @default false
   */
  hideAmounts?: boolean;
}

/** What a hidden amount reads as, whatever its size: how many digits it has is not shown either. */
export const HIDDEN_AMOUNT = "••••";

/**
 * A line with every amount in `currency` as `HIDDEN_AMOUNT`, for a line that arrives already written
 * ("Proposal · ₹5,60,000"). Only for lines the app wrote: what people write stays as they wrote it.
 *
 * @example
 * maskAmounts("₹1,00,000 → ₹2.5 Cr", "INR") // "•••• → ••••"
 */
export function maskAmounts(text: string, currency: string): string {
  if (!currency) return text;
  const signs = new Set([currency]);
  for (const locale of Object.values(LOCALE_OF))
    for (const currencyDisplay of ["symbol", "narrowSymbol"] as const)
      try {
        const sign = new Intl.NumberFormat(locale, {
          style: "currency",
          currency,
          currencyDisplay,
        })
          .formatToParts(0)
          .find((part) => part.type === "currency")?.value;
        if (sign) signs.add(sign);
      } catch {
        // A code `Intl` refuses is written out after its number.
      }
  // A code or a letter sign is a word of its own; "$" may have its country's letters ("US$").
  const sign = [...signs]
    .sort((a, b) => b.length - a.length)
    .map((s) => {
      const plain = s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      if (/^\p{L}/u.test(s)) return `(?<!\\p{L})${plain}`;
      return s === "$" ? `(?:(?<!\\p{L})[A-Z]{1,2})?${plain}` : plain;
    })
    .join("|");
  // Digits with their grouping marks, so a comma before the next number ends the amount.
  const number =
    "(?:\\d{1,3}(?:[.,'’\\u00a0\\u202f]\\d{2,3}(?!\\d))+(?:[.,]\\d+)?|\\d+(?:[.,]\\d+)?)";
  const space = "[ \\u00a0\\u202f]?";
  // Lakhs and crores stack: a thousand crore is "1KCr", a lakh crore "1LCr".
  const unit = `(?:${space}(?:[KLT]?Cr|L|K|T|M|B|Mio\\.?|Mrd\\.?|Bio\\.?|[Ll]akh|[Cc]rore|[Tt]housand|[Mm]illion|[Bb]illion)(?!\\p{L}))?`;
  const after = `(?<![\\p{L}\\d.,])[-−]?${number}${unit}`;
  return text.replace(
    new RegExp(
      [
        `[-−]?(?:${sign})${space}[-−]?${number}${unit}`,
        // A sign after its number, unless it is the sign of the next one ("3 ₹500").
        `${after}[\\u00a0\\u202f](?:${sign})(?!\\p{L}|\\d)`,
        `${after} ?(?:${sign})(?!\\p{L}|${space}\\d)`,
      ].join("|"),
      "gu",
    ),
    HIDDEN_AMOUNT,
  );
}

/**
 * The number style of an amount: the chosen one, else rupees in lakhs and crores ("₹1,25,000"),
 * else the language's. Pass what was chosen, never a style already derived from the language: that
 * would count as a choice.
 */
export function amountStyle(
  currency: string | null | undefined,
  { style, language }: NumberFormat,
): NumberStyle {
  if (style) return style;
  return currency?.toUpperCase() === "INR"
    ? "indian"
    : numberStyleOfLanguage(language);
}

/** The locale tag a plain number is written and typed in: the chosen style's, else the language's. */
export function numberLocale({ style, language }: NumberFormat): string {
  return LOCALE_OF[style ?? numberStyleOfLanguage(language)];
}

/** The locale tag an amount is written and typed in, for an `Intl` formatter or a number field. */
export function amountLocale(
  currency: string | null | undefined,
  format: NumberFormat,
): string {
  return LOCALE_OF[amountStyle(currency, format)];
}

/**
 * A number in a style; a null style derives from `language`. With `currency` (ISO 4217) it is an
 * amount in that currency, and a null style is `amountStyle`'s.
 */
export function formatNumber(
  value: number,
  {
    style,
    language,
    currency,
    hideAmounts,
  }: NumberFormat & { currency?: string },
): string {
  if (currency && hideAmounts) return HIDDEN_AMOUNT;
  return new Intl.NumberFormat(
    amountLocale(currency, { style, language }),
    currency ? { style: "currency", currency } : undefined,
  ).format(value);
}

/** The decimal mark of `locale`, or of the reader's own: what they type between a number and its decimals. */
export function decimalMark(locale?: string): string {
  return (
    new Intl.NumberFormat(locale)
      .formatToParts(1.1)
      .find((part) => part.type === "decimal")?.value ?? "."
  );
}

/**
 * A whole number, plain or grouped by one separator: in threes, or the Indian way (12,34,567). A
 * group never starts at 0 ("0,250" is no 250), and a tab or a line break separates cells, not groups.
 */
const WHOLE =
  /^(?:\d*|[1-9]\d{0,2}(?:([.,'’ \u00a0\u2009\u202f])\d{3})(?:\1\d{3})*|[1-9]\d?(?:([.,'’ \u00a0\u2009\u202f])\d{2})(?:\2\d{2})*\2\d{3})$/;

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
    .replace(sign ? "" : /^\+\s*/, "")
    .replace(/^\p{Sc}\s*|\s*\p{Sc}$/gu, "")
    .trim();
  let point = mark === "٫" && !typed.includes("٫") ? "." : mark;
  // Where a point only groups, a lone one that groups nothing is the number pad's decimal key.
  if (point === "," && /^(?:0*\.\d*|\d*\.(?:\d{0,2}|\d{4,}))$/.test(typed))
    point = ".";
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
export interface FormatAmountOptions extends NumberFormat {
  /** The currency's ISO 4217 code ("INR"); absent, the number alone with two decimals. */
  currency?: string | null;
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
  { currency, style, language, hideAmounts }: FormatAmountOptions,
): string {
  if (hideAmounts) return HIDDEN_AMOUNT;
  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount)) return String(value);
  const resolved = amountStyle(currency, { style, language });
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
  { currency, style, language, hideAmounts }: FormatAmountOptions,
): string {
  if (hideAmounts) return HIDDEN_AMOUNT;
  const amount = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(amount)) return String(value);
  const resolved = amountStyle(currency, { style, language });
  try {
    // European numbers in an English product keep English short forms ("₹19,3M", not "19,3 Mio. ₹").
    const comma =
      resolved === "european" && numberStyleOfLanguage(language) !== "european";
    const parts = new Intl.NumberFormat(comma ? "en-US" : LOCALE_OF[resolved], {
      notation: "compact",
      maximumFractionDigits: 1,
      ...(currency ? { style: "currency", currency } : {}),
    }).formatToParts(amount);
    return parts.some((part) => part.type === "compact")
      ? parts
          .map((part) => (comma && part.type === "decimal" ? "," : part.value))
          .join("")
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
