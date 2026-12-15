// @vegastack contact-values@0.164.0 sha256-G11VgR7QodN2dYiJem0WaB6yROyRVEwwmGW5urS/cG8=

import {
  AsYouType,
  ParseError,
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberWithError,
  validatePhoneNumberLength,
  type CountryCode,
} from "libphonenumber-js/min";
import metadata from "libphonenumber-js/min/metadata";
import { ADDRESS_FORMAT_DEFAULT, ADDRESS_FORMATS } from "@/lib/address-formats";

/* ---
`contact-values` is the one set of checks behind every phone, email, domain and address a person
enters, in the browser and on the server alike: the web server imports this same file, so both
refuse the same texts with the same reasons (`CONTACT_VALUE_MESSAGES`). It is the only file that
imports `libphonenumber-js` (min metadata: lengths, not number ranges).
--- */

export type { CountryCode };

/** Why a phone text was refused. */
export type PhoneRefusal =
  | "empty"
  | "not_a_number"
  | "too_short"
  | "too_long"
  | "invalid_length"
  | "invalid_country"
  | "invalid";

/** A parsed phone: E.164, its extension, its country. */
export interface ParsedPhone {
  ok: true;
  /** `+919876543210`. */
  e164: string;
  /** The extension's digits ("12"). */
  ext?: string;
  /** The number's country, when one country owns its code. */
  country?: CountryCode;
}

/** The result of `parsePhone`. */
export type PhoneResult = ParsedPhone | { ok: false; reason: PhoneRefusal };

const PARSE_REASONS: Record<string, PhoneRefusal> = {
  NOT_A_NUMBER: "not_a_number",
  INVALID_COUNTRY: "invalid_country",
  TOO_SHORT: "too_short",
  TOO_LONG: "too_long",
  INVALID_LENGTH: "invalid_length",
};

/**
 * A typed phone number as E.164 plus its extension. The whole text must be the number (text around
 * it is refused, never mined for one); a national number is read in `defaultCountry`.
 *
 * @example
 * parsePhone("98765 43210", "IN"); // { ok: true, e164: "+919876543210", country: "IN" }
 */
export function parsePhone(
  text: string,
  defaultCountry?: CountryCode,
): PhoneResult {
  if (text.trim() === "") return { ok: false, reason: "empty" };
  let parsed;
  try {
    parsed = parsePhoneNumberWithError(text, {
      defaultCountry,
      extract: false,
    });
  } catch (error) {
    if (error instanceof ParseError)
      return { ok: false, reason: PARSE_REASONS[error.message] ?? "invalid" };
    throw error;
  }
  const length = validatePhoneNumberLength(text, { defaultCountry });
  if (length) return { ok: false, reason: PARSE_REASONS[length] ?? "invalid" };
  if (!parsed.isValid()) return { ok: false, reason: "invalid" };
  return {
    ok: true,
    e164: parsed.number,
    ...(parsed.ext ? { ext: parsed.ext } : {}),
    ...(parsed.country ? { country: parsed.country } : {}),
  };
}

/** The country an E.164 number belongs to, or undefined. */
export function phoneCountry(e164: string): CountryCode | undefined {
  try {
    return parsePhoneNumberWithError(e164).country;
  } catch {
    return undefined;
  }
}

/**
 * An E.164 number for reading: national format in `homeCountry`, international elsewhere, with
 * " ext. 12" when it has an extension. Text that isn't E.164 comes back as it is.
 *
 * @example
 * formatPhone("+919876543210", { homeCountry: "IN" }); // "98765 43210"
 */
/** An Indian mobile's national number: ten digits from 6 to 9. */
const IN_MOBILE = /^[6-9]\d{9}$/u;

export function formatPhone(
  e164: string,
  opts: { homeCountry?: CountryCode; ext?: string } = {},
): string {
  let parsed;
  try {
    parsed = parsePhoneNumberWithError(e164);
  } catch {
    return e164;
  }
  const base =
    opts.homeCountry && parsed.country === opts.homeCountry
      ? // India writes a mobile without the trunk 0 (98220 41234); a landline keeps its STD
        // code's 0 (020 2612 3456), as do other countries' numbers (020 7946 0018).
        parsed.country === "IN" && IN_MOBILE.test(parsed.nationalNumber)
        ? parsed.formatNational({ nationalPrefix: false })
        : parsed.formatNational()
      : parsed.formatInternational();
  return opts.ext ? `${base} ext. ${opts.ext}` : base;
}

/**
 * A believable mobile number per country, for a phone field's placeholder. Our own examples (the
 * min metadata carries no example numbers); a country not listed gets no placeholder.
 */
const PHONE_EXAMPLES: Partial<Record<CountryCode, string>> = {
  IN: "9876543210",
  US: "2015550123",
  CA: "5065550123",
  GB: "7400123456",
  IE: "850123456",
  AU: "412345678",
  NZ: "211234567",
  SG: "81234567",
  AE: "501234567",
  SA: "512345678",
  DE: "15123456789",
  FR: "612345678",
  ES: "612345678",
  IT: "3123456789",
  NL: "612345678",
  JP: "9012345678",
  ZA: "711234567",
};

/**
 * The example number for a country as it is typed after its dial code ("98765 43210" for IN), for
 * the placeholder of a field that shows the code beside it. `undefined` for a country with no
 * example.
 */
export function phoneExample(
  country: CountryCode | undefined,
): string | undefined {
  const digits = country ? PHONE_EXAMPLES[country] : undefined;
  if (!country || !digits) return undefined;
  try {
    const parsed = parsePhoneNumberWithError(digits, country);
    return parsed
      .formatInternational()
      .replace(`+${parsed.countryCallingCode}`, "")
      .trim();
  } catch {
    return undefined;
  }
}

/**
 * The country a number typed with `+` and a dial code names: the one country of that code once the
 * digits tell, else the code's main country (+1 → US, +44 → GB). `undefined` until a code is typed.
 */
export function typedCountry(text: string): CountryCode | undefined {
  if (!text.trimStart().startsWith("+")) return undefined;
  const typing = new AsYouType();
  typing.input(text);
  const country = typing.getCountry();
  if (country) return country;
  const code = typing.getCallingCode();
  return code
    ? (metadata.country_calling_codes[code]?.[0] as CountryCode | undefined)
    : undefined;
}

/** The digits of an E.164 number, without the `+`: what search matches. */
export function phoneDigits(e164: string): string {
  return e164.replace(/\D/g, "");
}

/**
 * The HTML Living Standard's "valid email address" — the rule `input type="email"` applies.
 * https://html.spec.whatwg.org/multipage/input.html#valid-e-mail-address
 */
const EMAIL =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

/** The result of `normaliseEmail`. */
export type EmailResult =
  | { ok: true; value: string; lower: string; domain: string }
  | { ok: false; reason: "invalid" };

/**
 * An email address as entered (trimmed), its lower-case form and its domain. Valid when it is an
 * HTML "valid email address" whose domain has a dot.
 *
 * @example
 * normaliseEmail(" Asha@Studio.in "); // { ok: true, value: "Asha@Studio.in", lower: "asha@studio.in", domain: "studio.in" }
 */
export function normaliseEmail(text: string): EmailResult {
  const value = text.trim();
  if (!EMAIL.test(value)) return { ok: false, reason: "invalid" };
  const domain = value.slice(value.lastIndexOf("@") + 1).toLowerCase();
  if (!domain.includes(".")) return { ok: false, reason: "invalid" };
  return { ok: true, value, lower: value.toLowerCase(), domain };
}

/** Consumer mail domains: never a company's domain. */
export const FREE_MAIL_DOMAINS: ReadonlySet<string> = new Set([
  "gmail.com",
  "googlemail.com",
  "yahoo.com",
  "yahoo.co.in",
  "ymail.com",
  "rediffmail.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "msn.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "aol.com",
  "proton.me",
  "protonmail.com",
  "gmx.com",
  "mail.com",
  "zohomail.in",
  "yandex.com",
]);

/** The result of `normaliseDomain`. */
export type DomainResult =
  { ok: true; domain: string } | { ok: false; reason: "invalid" | "free_mail" };

/**
 * A bare, lower-case domain from a host or a full URL: no scheme, `www.`, path or trailing dot;
 * an international name in punycode. With `company: true`, a free mail domain is refused.
 *
 * @example
 * normaliseDomain("https://www.ABC.in/about/"); // { ok: true, domain: "abc.in" }
 */
export function normaliseDomain(
  text: string,
  opts: { company?: boolean } = {},
): DomainResult {
  const t = text.trim();
  if (t === "") return { ok: false, reason: "invalid" };
  let host: string;
  try {
    host = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(t) ? t : `https://${t}`)
      .hostname;
  } catch {
    return { ok: false, reason: "invalid" };
  }
  const domain = host
    .toLowerCase()
    .replace(/^www\./, "")
    .replace(/\.$/, "");
  if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain) || /^[\d.]+$/.test(domain))
    return { ok: false, reason: "invalid" };
  if (opts.company && FREE_MAIL_DOMAINS.has(domain))
    return { ok: false, reason: "free_mail" };
  return { ok: true, domain };
}

/** A country: its code, its name in the reader's language and its dial code ("91"). */
export interface Country {
  code: CountryCode;
  name: string;
  dial: string;
}

/** A country's name in `locale` ("India"), or its code when the platform has none. */
export function countryName(code: string, locale = "en"): string {
  try {
    return new Intl.DisplayNames([locale], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

const countryLists = new Map<string, Country[]>();

/** Every country a phone can belong to, sorted by name in `locale`. */
export function countries(locale = "en"): Country[] {
  const cached = countryLists.get(locale);
  if (cached) return cached;
  const names = new Intl.DisplayNames([locale], { type: "region" });
  const list = getCountries()
    .map((code) => ({
      code,
      name: names.of(code) ?? code,
      dial: getCountryCallingCode(code),
    }))
    .sort((a, b) => a.name.localeCompare(b.name, locale));
  countryLists.set(locale, list);
  return list;
}

/** The labels a phone number takes, in order. */
export const PHONE_LABELS = ["mobile", "work", "home", "whatsapp"] as const;

/** A phone number's label. */
export type PhoneLabel = (typeof PHONE_LABELS)[number];

/** Each phone label's word. */
export const PHONE_LABEL_WORDS: Readonly<Record<PhoneLabel, string>> = {
  mobile: "Mobile",
  work: "Work",
  home: "Home",
  whatsapp: "WhatsApp",
};

/** An address in parts; the country is an ISO 3166-1 alpha-2 code. */
export interface AddressValue {
  lines: string[];
  city?: string;
  state?: string;
  postalCode?: string;
  country: CountryCode;
}

/**
 * An address as lines in its country's order (Google's address metadata), the country's name
 * last. Empty parts and the separators beside them are left out.
 *
 * @example
 * formatAddress({ lines: ["5 Main St"], city: "Austin", state: "TX", postalCode: "78701", country: "US" }, "en");
 * // ["5 Main St", "Austin, TX 78701", "United States"]
 */
export function formatAddress(a: AddressValue, locale = "en"): string[] {
  const format = ADDRESS_FORMATS[a.country] ?? ADDRESS_FORMAT_DEFAULT;
  const parts: Record<string, string> = {
    C: a.city?.trim() ?? "",
    S: a.state?.trim() ?? "",
    Z: a.postalCode?.trim() ?? "",
    // Where %A shares a line with other fields (CI, GN), its lines run together there.
    A: a.lines
      .map((l) => l.trim())
      .filter(Boolean)
      .join(", "),
  };
  const out: string[] = [];
  for (const line of format.split("%n")) {
    if (line === "%A") {
      out.push(...a.lines.map((l) => l.trim()).filter(Boolean));
      continue;
    }
    // A line is literals between fields: a field kept carries the literal just before it (or,
    // first on the line, the line's own prefix); the suffix stays when the last field is kept.
    const pieces = line.split(/(%[A-Za-z])/);
    let text = "";
    let pending = "";
    let seenField = false;
    let lastKept = false;
    for (const piece of pieces) {
      if (/^%[A-Za-z]$/.test(piece)) {
        const value = parts[piece[1]!] ?? "";
        if (value) {
          text += (text || !seenField ? pending : "") + value;
          lastKept = true;
        } else lastKept = false;
        seenField = true;
        pending = "";
      } else pending += piece;
    }
    if (lastKept) text += pending;
    if (text.trim()) out.push(text.trim());
  }
  out.push(countryName(a.country, locale));
  return out;
}

/** The words for each refusal, shared by every input and the server's answers. */
export const CONTACT_VALUE_MESSAGES = {
  phone: {
    empty: "Enter a number.",
    not_a_number: "This isn't a phone number.",
    too_short: "This number is too short for {country}.",
    too_long: "This number is too long for {country}.",
    invalid_length: "This isn't a valid {country} number.",
    invalid: "This isn't a valid {country} number.",
    invalid_country: "Choose the number's country.",
  },
  email: { invalid: "This isn't an email address." },
  domain: {
    invalid: "This isn't a domain.",
    free_mail:
      "{domain} is a free mail domain, so it can't identify a company.",
  },
} as const;

/**
 * A refusal's words with `{country}` (the country's name) and `{domain}` filled in. With no
 * country, the phone words say it without one ("This number is too short.").
 */
export function contactValueMessage(
  message: string,
  vars: { country?: CountryCode; domain?: string; locale?: string } = {},
): string {
  let out = message;
  if (vars.country)
    out = out.replace("{country}", countryName(vars.country, vars.locale));
  else
    out = out
      .replace(" for {country}", "")
      .replace(" valid {country} number", " valid number");
  return out.replace("{domain}", vars.domain ?? "");
}
