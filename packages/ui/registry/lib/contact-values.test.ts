import { expect, test } from "vitest";
import {
  FREE_MAIL_DOMAINS,
  formatAddress,
  formatPhone,
  normaliseDomain,
  normaliseEmail,
  parsePhone,
  typedCountry,
} from "./contact-values";

test("a national number reads in the default country; a + number brings its own", () => {
  expect(parsePhone("98765 43210", "IN")).toEqual({
    ok: true,
    e164: "+919876543210",
    country: "IN",
  });
  expect(parsePhone("+971 50 123 4567")).toMatchObject({
    ok: true,
    country: "AE",
  });
  expect(parsePhone("12", "IN")).toEqual({ ok: false, reason: "too_short" });
  expect(parsePhone("98765 43210")).toEqual({
    ok: false,
    reason: "invalid_country",
  });
});

test("text around a number is refused; an extension is kept", () => {
  expect(parsePhone("Call 98765 43210", "IN")).toEqual({
    ok: false,
    reason: "not_a_number",
  });
  expect(parsePhone("98765 43210 ext. 12", "IN")).toMatchObject({
    ok: true,
    e164: "+919876543210",
    ext: "12",
  });
});

test("a domain is reduced to its bare host; an international name is punycode", () => {
  expect(normaliseDomain("https://www.ABC.in/about/")).toEqual({
    ok: true,
    domain: "abc.in",
  });
  expect(normaliseDomain("münchen.de")).toEqual({
    ok: true,
    domain: "xn--mnchen-3ya.de",
  });
  expect(normaliseDomain("localhost")).toEqual({
    ok: false,
    reason: "invalid",
  });
  expect(normaliseDomain("https://example.com/about us")).toEqual({
    ok: true,
    domain: "example.com",
  });
});

test("a free mail domain is never accepted as a company's domain", () => {
  for (const domain of FREE_MAIL_DOMAINS) {
    expect(normaliseDomain(domain, { company: true })).toEqual({
      ok: false,
      reason: "free_mail",
    });
    expect(
      normaliseDomain(`https://www.${domain.toUpperCase()}/`, {
        company: true,
      }),
    ).toEqual({ ok: false, reason: "free_mail" });
  }
  expect(normaliseDomain("gmail.com")).toEqual({
    ok: true,
    domain: "gmail.com",
  });
});

test("an email keeps its case, adds its lower-case form and refuses URL syntax", () => {
  expect(normaliseEmail(" Asha@Studio.IN ")).toEqual({
    ok: true,
    value: "Asha@Studio.IN",
    lower: "asha@studio.in",
    domain: "studio.in",
  });
  expect(normaliseEmail("a@b.com/x")).toEqual({ ok: false, reason: "invalid" });
  expect(normaliseEmail("a@b")).toEqual({ ok: false, reason: "invalid" });
});

test("an address follows its country's order", () => {
  expect(
    formatAddress(
      {
        lines: ["12 MG Road", ""],
        city: "Pune",
        state: "Maharashtra",
        postalCode: "411001",
        country: "IN",
      },
      "en",
    ),
  ).toEqual(["12 MG Road", "Pune 411001", "Maharashtra", "India"]);
  expect(
    formatAddress(
      {
        lines: ["500 Congress Ave"],
        city: "Austin",
        state: "TX",
        postalCode: "78701",
        country: "US",
      },
      "en",
    ),
  ).toEqual(["500 Congress Ave", "Austin, TX 78701", "United States"]);
  expect(
    formatAddress(
      {
        lines: ["500 Congress Ave"],
        city: "Austin",
        postalCode: "78701",
        country: "US",
      },
      "en",
    ),
  ).toEqual(["500 Congress Ave", "Austin 78701", "United States"]);
  // Côte d'Ivoire writes the street on the city's line: the lines are kept, not dropped.
  expect(
    formatAddress(
      { lines: ["01 BP 1234", "Rue 12"], city: "Abidjan", country: "CI" },
      "en",
    ),
  ).toEqual(["01 BP 1234, Rue 12 Abidjan", "Côte d’Ivoire"]);
});

test("a typed dial code names its country", () => {
  expect(typedCountry("+971 50")).toBe("AE");
  expect(typedCountry("+1 415")).toBe("US");
  expect(typedCountry("98765")).toBeUndefined();
});

test("a home-country number reads nationally; an Indian mobile has no trunk 0", () => {
  expect(formatPhone("+919822041234", { homeCountry: "IN" })).toBe(
    "98220 41234",
  );
  expect(formatPhone("+912026123456", { homeCountry: "IN" })).toBe(
    "020 2612 3456",
  );
  expect(formatPhone("+14155550123", { homeCountry: "US" })).toBe(
    "(415) 555-0123",
  );
  expect(formatPhone("+442079460018", { homeCountry: "GB" })).toBe(
    "020 7946 0018",
  );
  expect(formatPhone("+919822041234", { homeCountry: "US" })).toBe(
    "+91 98220 41234",
  );
});
