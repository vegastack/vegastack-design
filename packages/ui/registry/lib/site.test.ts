import { expect, test } from "vitest";
import { normalizeSite, siteIconPath, siteOfUrl } from "./site";

/* The favicon route trusts `normalizeSite`: anything it lets through is fetched by the server, so
   the invariant is that only a bare public host name passes. */

test("a typed site becomes its bare host, lower-cased, without www.", () => {
  expect(normalizeSite(" WWW.Example.COM. ")).toBe("example.com");
  expect(normalizeSite("mail.google.com")).toBe("mail.google.com");
});

test("anything that is not a bare host name is refused", () => {
  for (const raw of [
    "",
    "example.com/path",
    "example.com:8080",
    "user@example.com",
    "https://example.com",
    "localhost",
    "www.localhost",
    "127.0.0.1",
    "www.127.0.0.1",
    "[::1]",
    "exa mple.com",
    "*.example.com",
    "example.com?x",
  ]) {
    expect(normalizeSite(raw), raw).toBeNull();
  }
});

test("only http and https addresses name a site", () => {
  expect(siteOfUrl("https://www.ies.org/standards")).toBe("ies.org");
  expect(siteOfUrl("http://ies.org")).toBe("ies.org");
  expect(siteOfUrl("javascript:alert(1)")).toBeNull();
  expect(siteOfUrl("ftp://ies.org")).toBeNull();
  expect(siteOfUrl("not a url")).toBeNull();
});

test("the icon path names the site, encoded, or nothing", () => {
  expect(siteIconPath("https://ies.org/a")).toBe("/api/favicon?site=ies.org");
  expect(siteIconPath(null)).toBeNull();
  expect(siteIconPath("mailto:a@b.co")).toBeNull();
});
