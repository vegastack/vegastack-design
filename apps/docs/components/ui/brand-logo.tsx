// @vegastack brand-logo@0.182.1 sha256-+AL+43+LN781e8oRRmyJtupw740mPjKx1WjiJ4+ix60=

import * as React from "react";
import { cn } from "@vegastack/design";
import { BrandIcon, type BrandIconModule } from "@vegastack/design/icons";

import { BrandFavicon } from "@/components/ui/brand-logo-client";

/* ------------------------------------------------------------------------------------------------
 * BrandLogo — a provider, a tool or a connected app named by its own logo, the way integrations
 * pages do it (ICO-11): the provider's official mark, unaltered and in its own colours, where its
 * brand kit lets an app show it; otherwise the provider's own site icon, fetched through the host
 * app's favicon route; otherwise the brand's first letter on a muted tile.
 *
 * Every official mark below is the provider's own file, from its own brand kit, with its source and
 * the clause that permits the use beside it. The path data is copied unchanged; only a wrapper that
 * clips nothing the viewBox does not (GitHub's and Slack's `<clipPath>`) and the files' fixed
 * `width`/`height` are dropped, so CSS sizes the mark. A kit's light-surface and dark-surface files
 * swap with the theme (`BrandIcon variant="auto"`). The marks remain their owners' trademarks and
 * are shown only to name the provider; nothing here implies a relationship with any of them.
 *
 * Google's "G" is the official mark too (operator, 17-12-2026: "official logos everywhere"). A brand
 * that publishes no mark file an app can take (Gmail and Google's other products, whose resources
 * sit behind Google's partner hub), whose product icons need a licence (Outlook), or whose terms
 * need consent we don't have (Anthropic, OpenAI's product logos, the MCP logo), or whose kit states
 * no clause that permits an app's use (Cursor), is drawn from its own site icon instead: the
 * provider's own official icon, served by the provider. `brand-logo.mdx` › Provenance has the
 * table.
 * ----------------------------------------------------------------------------------------------*/

/** Every brand `BrandLogo` can draw. */
export type Brand =
  | "anthropic"
  | "openai"
  | "google"
  | "openrouter"
  | "claude"
  | "claude-code"
  | "chatgpt"
  | "codex"
  | "cursor"
  | "copilot"
  | "gemini"
  | "slack"
  | "github"
  | "microsoft"
  | "outlook"
  | "gmail"
  | "google-calendar"
  | "google-contacts"
  | "google-docs"
  | "google-drive"
  | "google-sheets"
  | "google-slides"
  | "mcp";

/** The brand's own name, as it is written. */
const BRAND_NAME: Record<Brand, string> = {
  anthropic: "Anthropic",
  openai: "OpenAI",
  google: "Google",
  openrouter: "OpenRouter",
  claude: "Claude",
  "claude-code": "Claude Code",
  chatgpt: "ChatGPT",
  codex: "Codex",
  cursor: "Cursor",
  copilot: "GitHub Copilot",
  gemini: "Gemini",
  slack: "Slack",
  github: "GitHub",
  microsoft: "Microsoft",
  outlook: "Outlook",
  gmail: "Gmail",
  "google-calendar": "Google Calendar",
  "google-contacts": "Google Contacts",
  "google-docs": "Google Docs",
  "google-drive": "Google Drive",
  "google-sheets": "Google Sheets",
  "google-slides": "Google Slides",
  mcp: "MCP",
};

/** An official mark: its file's viewBox and body, for light surfaces and, where the kit has one, dark. */
function mark(
  slug: string,
  title: string,
  viewBox: string,
  light: string,
  dark: string = light,
): BrandIconModule {
  const svg = (body: string) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" aria-hidden="true" focusable="false">${body}</svg>`;
  const onLight = svg(light);
  return {
    slug,
    title,
    hex: "",
    svg: onLight,
    variants: { default: onLight, light: onLight, dark: svg(dark) },
  };
}

/** One path in one fill: the shape every single-colour kit file is. */
const path = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`;

const GITHUB_INVERTOCAT =
  "M56.7937 84.9688C44.4187 83.4688 35.7 74.5625 35.7 63.0313C35.7 58.3438 37.3875 53.2813 40.2 49.9063C38.9812 46.8125 39.1687 40.25 40.575 37.5313C44.325 37.0625 49.3875 39.0313 52.3875 41.75C55.95 40.625 59.7 40.0625 64.2937 40.0625C68.8875 40.0625 72.6375 40.625 76.0125 41.6563C78.9187 39.0313 84.075 37.0625 87.825 37.5313C89.1375 40.0625 89.325 46.625 88.1062 49.8125C91.1062 53.375 92.7 58.1563 92.7 63.0313C92.7 74.5625 83.9812 83.2813 71.4187 84.875C74.6062 86.9375 76.7625 91.4375 76.7625 96.5938L76.7625 106.344C76.7625 109.156 79.1062 110.75 81.9187 109.625C98.8875 103.156 112.2 86.1875 112.2 65.1875C112.2 38.6563 90.6375 17 64.1062 17C37.575 17 16.2 38.6562 16.2 65.1875C16.2 86 29.4187 103.25 47.2312 109.719C49.7625 110.656 52.2 108.969 52.2 106.438L52.2 98.9375C50.8875 99.5 49.2 99.875 47.7 99.875C41.5125 99.875 37.8562 96.5 35.2312 90.2188C34.2 87.6875 33.075 86.1875 30.9187 85.9063C29.7937 85.8125 29.4187 85.3438 29.4187 84.7813C29.4187 83.6563 31.2937 82.8125 33.1687 82.8125C35.8875 82.8125 38.2312 84.5 40.6687 87.9688C42.5437 90.6875 44.5125 91.9063 46.8562 91.9063C49.2 91.9063 50.7 91.0625 52.8562 88.9063C54.45 87.3125 55.6687 85.9063 56.7937 84.9688Z";
const OPENAI_BLOSSOM =
  "M508.749 317.399C516.777 287.314 508.991 253.884 485.389 230.282C461.788 206.681 428.36 198.895 398.273 206.923C376.231 184.928 343.39 174.956 311.148 183.596C278.906 192.234 255.45 217.292 247.36 247.361C217.291 255.451 192.233 278.91 183.595 311.149C174.957 343.391 184.927 376.232 206.924 398.274C198.896 428.359 206.683 461.789 230.284 485.391C253.885 508.992 287.313 516.779 317.401 508.75C339.442 530.745 372.286 540.717 404.525 532.079C436.767 523.441 460.223 498.384 468.313 468.315C498.383 460.224 523.44 436.766 532.078 404.526C540.716 372.285 530.747 339.443 508.749 317.402V317.399ZM470.899 244.776C486.892 260.77 493.488 282.601 490.687 303.412L415.577 260.046C412.411 258.218 408.509 258.218 405.345 260.046L317.401 310.82V277.526C317.401 275.191 318.652 273.005 320.676 271.837L387.644 233.174C414.178 218.353 448.346 222.223 470.901 244.776H470.899ZM357.837 311.144L398.275 334.491V381.185L357.837 404.532L317.398 381.185V334.491L357.837 311.144ZM264.776 269.693C265.207 239.305 285.644 211.649 316.453 203.393C338.3 197.54 360.505 202.744 377.127 215.573L302.014 258.937C298.848 260.764 296.898 264.144 296.898 267.798V369.346L268.065 352.699C266.043 351.531 264.776 349.353 264.776 347.017V269.691V269.693ZM203.391 316.454C209.244 294.608 224.854 277.978 244.276 269.999V356.73C244.276 360.384 246.226 363.763 249.392 365.591L337.337 416.365L308.503 433.013C306.481 434.181 303.961 434.188 301.939 433.02L234.971 394.357C208.868 378.789 195.138 347.261 203.391 316.454ZM244.775 470.9C228.781 454.906 222.186 433.075 224.986 412.264L300.096 455.63C303.263 457.457 307.164 457.457 310.328 455.63L398.273 404.856V438.149C398.273 440.485 397.022 442.671 394.997 443.839L328.029 482.502C301.495 497.322 267.327 493.452 244.772 470.9H244.775ZM450.897 445.982C450.466 476.371 430.029 504.027 399.22 512.283C377.373 518.136 355.168 512.932 338.547 500.102L413.659 456.738C416.826 454.911 418.775 451.532 418.775 447.877V346.329L447.609 362.977C449.631 364.145 450.897 366.323 450.897 368.659V445.985V445.982ZM512.282 399.221C506.429 421.068 490.819 437.697 471.397 445.676V358.946C471.397 355.292 469.448 351.912 466.281 350.085L378.336 299.311L407.17 282.663C409.192 281.495 411.712 281.487 413.734 282.655L480.702 321.318C506.805 336.887 520.536 368.415 512.282 399.221Z";
const OPENROUTER_MARK =
  "M795.893 0C915.776 0 1012.95 97.9963 1012.95 218.88C1012.95 339.764 915.776 437.76 795.893 437.76L1011.2 654.869C1038.55 682.447 1019.18 729.6 980.504 729.6H361.77C161.97 729.6 0 566.273 0 364.8C0 163.327 161.97 0 361.77 0L795.893 0ZM361.77 145.92C241.89 145.92 144.708 243.916 144.708 364.8C144.708 485.684 241.89 583.68 361.77 583.68C481.649 583.68 578.831 485.684 578.831 364.8C578.831 243.916 481.649 145.92 361.77 145.92Z";

/**
 * The official marks. Each entry names its kit file, where it was fetched (16-12-2026) and the
 * clause that lets an app show it to name the provider.
 */
const MARKS: Partial<Record<Brand, BrandIconModule>> = {
  // GitHub — https://brand.github.com/foundations/logo (GitHub_Logos.zip:
  // GitHub_Invertocat_Black_Clearspace.svg / _White_Clearspace.svg; the clear space is in the file).
  // "Show integration: Use a permitted GitHub logo to inform others that your project integrates
  // with GitHub." Black or white only ("should only appear in white, black, …"), never recoloured.
  github: mark(
    "github",
    "GitHub",
    "0 0 128 128",
    path(GITHUB_INVERTOCAT, "black"),
    path(GITHUB_INVERTOCAT, "white"),
  ),
  // Slack — the mark Slack serves on its own media kit page (https://slack.com/media-kit →
  // a.slack-edge.com/…/marketing/img/nav/logo.svg), one full-colour file for both themes.
  // https://slack.com/terms-of-service/slack-brand: "Slack permits its customers, third-party
  // developers, partners and the media ("you") to use its name, trademarks, logos … only in limited
  // circumstances and as specified in these guidelines"; Sign in with Slack: "The Slack logo should
  // always be present" (docs.slack.dev/authentication/sign-in-with-slack).
  slack: mark(
    "slack",
    "Slack",
    "0 0 54 54",
    [
      path(
        "M11.379 33.9993C11.379 37.1358 8.84512 39.6507 5.7276 39.6507C2.61008 39.6507 0.0572205 37.1168 0.0572205 33.9993C0.0572205 30.8817 2.5911 28.3479 5.70862 28.3479H11.36V33.9993H11.379Z",
        "#E3066A",
      ),
      path(
        "M14.1962 33.9997C14.1962 30.8632 16.7301 28.3483 19.8476 28.3483C22.9651 28.3483 25.499 30.8822 25.499 33.9997V48.1353C25.499 51.2718 22.9651 53.7867 19.8476 53.7867C16.7301 53.7867 14.1962 51.2718 14.1962 48.1353V33.9997Z",
        "#E3066A",
      ),
      path(
        "M19.8662 11.2673C16.7296 11.2673 14.2148 8.73347 14.2148 5.61594C14.2148 2.49842 16.7486 -0.0354538 19.8662 -0.0354538C22.9837 -0.0354538 25.5175 2.49842 25.5175 5.61594V11.2673H19.8662Z",
        "#00B3FF",
      ),
      path(
        "M19.8682 14.1334C23.0047 14.1334 25.5196 16.6673 25.5196 19.7848C25.5196 22.9023 22.9857 25.4362 19.8682 25.4362H5.67566C2.53916 25.4362 0.0242615 22.9023 0.0242615 19.7848C0.0242615 16.6673 2.55814 14.1334 5.67566 14.1334H19.8682Z",
        "#00B3FF",
      ),
      path(
        "M42.5323 19.7853C42.5323 16.6488 45.0662 14.1339 48.1837 14.1339C51.3012 14.1339 53.8351 16.6678 53.8351 19.7853C53.8351 22.9028 51.3012 25.4367 48.1837 25.4367H42.5323V19.7853Z",
        "#41B658",
      ),
      path(
        "M39.7126 19.7934C39.7126 22.9299 37.1787 25.4448 34.0612 25.4448C30.9436 25.4448 28.4098 22.911 28.4098 19.7934V5.61986C28.4098 2.48336 30.9436 -0.0315399 34.0612 -0.0315399C37.1787 -0.0315399 39.7126 2.48336 39.7126 5.61986V19.7934Z",
        "#41B658",
      ),
      path(
        "M34.0376 42.482C37.1741 42.482 39.689 45.0158 39.689 48.1334C39.689 51.2509 37.1552 53.7848 34.0376 53.7848C30.9201 53.7848 28.3862 51.2509 28.3862 48.1334V42.482H34.0376Z",
        "#FCC003",
      ),
      path(
        "M34.0381 39.6507C30.9016 39.6507 28.3867 37.1168 28.3867 33.9993C28.3867 30.8818 30.9206 28.3479 34.0381 28.3479H48.2306C51.3671 28.3479 53.882 30.8818 53.882 33.9993C53.882 37.1168 51.3482 39.6507 48.2306 39.6507H34.0381Z",
        "#FCC003",
      ),
    ].join(""),
  ),
  // OpenAI — the Blossom, https://openai.com/brand/ (OpenAI-logos.zip: OAI_OpenAI-Blossom_Black.svg
  // / _White.svg). "The Blossom can be used on its own in contexts that call for a standalone
  // symbol"; "Do use the logo only when it directly relates to OpenAI services"; "The required clear
  // space is built into every logo file. Do not remove or crop it." Black or white, as supplied.
  openai: mark(
    "openai",
    "OpenAI",
    "0 0 716 716",
    path(OPENAI_BLOSSOM, "black"),
    path(OPENAI_BLOSSOM, "white"),
  ),
  // OpenRouter — the glyph, https://openrouter.ai/brand (transparent/glyph/svg/glyph-ink.svg for light
  // backgrounds, glyph-cloud.svg for dark): "Every configuration of the OpenRouter mark, ready to
  // use … The mark alone — avatars, favicons, small sizes. … Please don't stretch, recolor, or remix
  // the marks."
  openrouter: mark(
    "openrouter",
    "OpenRouter",
    "0 0 1024 730",
    path(OPENROUTER_MARK, "#03080A"),
    path(OPENROUTER_MARK, "#FCFCFE"),
  ),
  // Google — the standard colour "G", https://developers.google.com/identity/branding-guidelines
  // (developers.google.com/static/identity/images/g-logo.png, the page's own "Google G icon",
  // 200×204; scaled to 59×60, three times the largest tile's mark, aspect kept). "you can't change
  // the size or color of the Google "G" logo. It must be the standard color version (the standard
  // color gradient super G logo)"; "Put the standard color Google "G" icon on a … light, dark, or
  // neutral" background; "you must preserve the aspect ratio so that the Google logo is not
  // stretched." The kit's SVG draws its gradient with masks and filters by id, which break when a
  // page holds several copies (the first may sit in a hidden subtree), so the page's own PNG is
  // embedded instead: no ids, the same artwork. The page states no minimum size.
  google: mark(
    "google",
    "Google",
    "0 0 59 60",
    '<image width="59" height="60" href="data:image/png;base64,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"/>',
  ),
  // Microsoft — the logo for Microsoft sign-in, https://learn.microsoft.com/en-us/entra/identity-platform/howto-add-branding-in-apps
  // (ms-symbollockup_mssymbol_19.svg): "use the Microsoft logo to convey that Microsoft manages these
  // accounts"; "DON'T alter the Microsoft logo." Only for a Microsoft account sign-in or connection
  // (Microsoft 365); Microsoft's product icons (Outlook) need a licence and use the site icon.
  microsoft: mark(
    "microsoft",
    "Microsoft",
    "0 0 21 21",
    '<rect x="1" y="1" width="9" height="9" fill="#f25022"/><rect x="1" y="11" width="9" height="9" fill="#00a4ef"/><rect x="11" y="1" width="9" height="9" fill="#7fba00"/><rect x="11" y="11" width="9" height="9" fill="#ffb900"/>',
  ),
};

/** The tile sizes `BrandLogo` and `ConnectionIcon` draw. */
export type BrandLogoSize = "xs" | "sm" | "default";

/** Each size's tile, the mark inside it (inset for clear space) and the site icon inside it. */
const TILE: Readonly<Record<BrandLogoSize, string>> = {
  xs: "size-3",
  sm: "size-4",
  default: "size-5",
};
const MARK: Readonly<Record<BrandLogoSize, string>> = {
  xs: "size-2.5",
  sm: "size-3.5",
  default: "size-4.5",
};
/** The mark's drawn size in px at each tile size: inset, or the full tile for `OWN_CLEAR_SPACE`. */
const MARK_PX: Readonly<Record<BrandLogoSize, number>> = {
  xs: 10,
  sm: 14,
  default: 18,
};
const TILE_PX: Readonly<Record<BrandLogoSize, number>> = {
  xs: 12,
  sm: 16,
  default: 20,
};
/** The site icon's image inside its tile (`xs` fills it: a favicon has no clear space to keep). */
export const SITE_ICON: Readonly<Record<BrandLogoSize, string>> = {
  xs: "size-3",
  sm: "size-3.5",
  default: "size-4.5",
};
export const TILE_CLASS = TILE;

/**
 * A kit's stated minimum size for its mark, in px. Below it the provider's site icon names the
 * brand instead (operator, 16-12-2026: "Site icon below minimum (Recommended)"). Slack: "16px
 * minimum" for the logo in its button (api.slack.com, Sign in with Slack). Kits that state none
 * keep their mark at every size.
 */
const MARK_MIN_PX: Partial<Readonly<Record<Brand, number>>> = { slack: 16 };

/** Marks whose kit file carries its own clear space: drawn to the tile's edge, never cropped. */
const OWN_CLEAR_SPACE: ReadonlySet<Brand> = new Set(["github", "openai"]);

/**
 * The site whose icon names a brand with no mark above, and the page that shows the product's own
 * icon where the site's is the company's (Google's products all share google.com's "G" by site).
 */
const SITES: Readonly<Record<Brand, { site: string; page?: string }>> = {
  anthropic: { site: "anthropic.com" },
  openai: { site: "openai.com" },
  google: { site: "google.com" },
  openrouter: { site: "openrouter.ai" },
  claude: { site: "claude.ai" },
  "claude-code": {
    site: "claude.com",
    page: "https://claude.com/product/claude-code",
  },
  chatgpt: { site: "chatgpt.com" },
  codex: { site: "chatgpt.com", page: "https://chatgpt.com/codex" },
  cursor: { site: "cursor.com" },
  copilot: { site: "github.com", page: "https://github.com/features/copilot" },
  gemini: { site: "gemini.google.com" },
  slack: { site: "slack.com" },
  github: { site: "github.com" },
  microsoft: { site: "microsoft.com" },
  outlook: {
    site: "outlook.office.com",
    page: "https://outlook.office.com/mail/",
  },
  gmail: { site: "mail.google.com", page: "https://mail.google.com/mail/" },
  "google-calendar": {
    site: "calendar.google.com",
    page: "https://calendar.google.com/calendar/",
  },
  "google-contacts": { site: "contacts.google.com" },
  "google-docs": {
    site: "docs.google.com",
    page: "https://docs.google.com/document/",
  },
  "google-drive": {
    site: "drive.google.com",
    page: "https://drive.google.com/drive/",
  },
  "google-sheets": {
    site: "sheets.google.com",
    page: "https://docs.google.com/spreadsheets/",
  },
  "google-slides": {
    site: "slides.google.com",
    page: "https://docs.google.com/presentation/",
  },
  mcp: { site: "modelcontextprotocol.io" },
};

/** The host app's favicon route for a site: `/api/favicon?site=<host>`. */
export function brandIconUrl(site: string): string {
  return `/api/favicon?site=${encodeURIComponent(site)}`;
}

/**
 * What names a brand, for `Logo`: its name, its official mark where the kit allows one at `px`
 * (the mark's drawn size), and the site (and product page) whose icon names it otherwise.
 *
 * @example
 * const { name, mark, site } = brandSource("slack", 20);
 */
export function brandSource(
  brand: Brand,
  px: number,
): {
  name: string;
  mark?: BrandIconModule;
  ownClearSpace: boolean;
  site: string;
  page: string;
} {
  const { site, page = `https://${site}/` } = SITES[brand];
  return {
    name: BRAND_NAME[brand],
    mark: px >= (MARK_MIN_PX[brand] ?? 0) ? MARKS[brand] : undefined,
    ownClearSpace: OWN_CLEAR_SPACE.has(brand),
    site,
    page,
  };
}

/** Props accepted by `BrandLogo`. */
export interface BrandLogoProps extends Omit<
  React.ComponentPropsWithRef<"span">,
  "children"
> {
  /** Which brand to draw. */
  brand: Brand;
  /**
   * The tile's size: `default` is 20px (`size-5`), `sm` is 16px (`size-4`) for a dense row, `xs`
   * is 12px (`size-3`) for a badge beside small text. Where the official mark would draw below its
   * kit's minimum at this size (`MARK_MIN_PX`), the provider's site icon shows instead.
   * @default "default"
   */
  size?: BrandLogoSize;
  /**
   * The accessible name — usually the brand's name ("Anthropic"). Omit it when the brand is
   * already named in text beside the tile: the tile is then decorative (`aria-hidden`).
   * @default undefined
   */
  label?: string;
  /**
   * Where a brand without an official mark gets its site icon: given the site (`claude.ai`) and
   * the product's page, returns the image URL. The web app's own route by default; the desktop app
   * and the docs site point elsewhere.
   * @default (site) => `/api/favicon?site=${encodeURIComponent(site)}`
   */
  iconUrl?: (site: string, page: string) => string;
}

/**
 * `BrandLogo` — a brand's own logo in a small tile, for naming a provider, a tool or a connected
 * app in a list, a picker or a settings row: its official mark where its kit allows, else its site
 * icon, else its first letter. Server-safe; only the site icon's load check runs on the client.
 *
 * @example
 * <BrandLogo brand="github" />                          // decorative, beside "GitHub"
 * <BrandLogo brand="slack" size="sm" label="Slack" />   // stands alone, so it is named
 * <BrandLogo brand="gmail" iconUrl={(site) => `/icons/${site}`} />
 */
export function BrandLogo({
  brand,
  size = "default",
  label,
  iconUrl = brandIconUrl,
  className,
  ...props
}: BrandLogoProps): React.ReactElement {
  // The tiles are sized in rem; this px check (a kit's minimum, Slack's 16px) assumes the 16px
  // root every VegaStack app uses. No runtime measuring: the root is fixed by the design system.
  const drawn = OWN_CLEAR_SPACE.has(brand) ? TILE_PX[size] : MARK_PX[size];
  const official =
    drawn >= (MARK_MIN_PX[brand] ?? 0) ? MARKS[brand] : undefined;
  const named = {
    role: label ? "img" : undefined,
    "aria-label": label || undefined,
    "aria-hidden": label ? undefined : true,
  } as const;

  if (official) {
    return (
      <span
        data-slot="brand-logo"
        data-brand={brand}
        data-size={size}
        data-mark="official"
        {...named}
        className={cn(
          "inline-flex shrink-0 items-center justify-center",
          TILE[size],
          className,
        )}
        {...props}
      >
        <BrandIcon
          icon={official}
          variant="auto"
          aria-label=""
          className={OWN_CLEAR_SPACE.has(brand) ? "size-full" : MARK[size]}
        />
      </span>
    );
  }

  const { site, page = `https://${site}/` } = SITES[brand];
  const tile = cn(TILE[size], className);
  const letter = (
    <span
      data-slot="brand-logo"
      data-brand={brand}
      data-size={size}
      data-mark="letter"
      {...named}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-tile bg-muted text-foreground",
        tile,
      )}
      {...props}
    >
      <span
        aria-hidden
        className={cn(
          "leading-none font-semibold select-none",
          // In the 12px badge, three quarters of the small text beside it; 12px otherwise.
          size === "xs" ? "text-[75%]" : "text-xs",
        )}
      >
        {BRAND_NAME[brand].charAt(0)}
      </span>
    </span>
  );
  return (
    <BrandFavicon
      key={brand}
      src={iconUrl(site, page)}
      fallback={letter}
      data-slot="brand-logo"
      data-brand={brand}
      data-size={size}
      {...named}
      className={tile}
      imageClassName={SITE_ICON[size]}
      {...props}
    />
  );
}
