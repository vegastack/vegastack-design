// @vegastack brand-logo@0.183.0 sha256-8N5MchA8IZQ5gr7OiAWOlprp4I5lqNgfdTXgWYFhT+I=

import * as React from "react";
import { cn } from "@vegastack/design";

import { BrandFavicon } from "@/components/ui/brand-logo-client";
import type { BrandMarkProps } from "@/components/ui/brand-mark-image";

/* ------------------------------------------------------------------------------------------------
 * BrandLogo — a provider, a tool or a connected app named by its own logo, the way integrations
 * pages do it (ICO-11): the provider's official mark, unaltered and in its own colours; otherwise
 * the provider's own site icon, fetched through the host app's favicon route; otherwise the brand's
 * first letter on a muted tile.
 *
 * The marks are bundled with the design system, each in a module of its own
 * (`brand-marks/<brand>.tsx`, generated from the provider's file in `registry/brand-marks/`, whose
 * first comment names its source): a page loads only the marks it draws. On the server they are in
 * the HTML; in the browser one that isn't loaded yet leaves its tile empty until it is, so a logo
 * never flashes a letter first. The brands without a bundled mark
 * (Anthropic, Codex, Copilot, MCP) show their site icon. The marks remain their owners' trademarks
 * and are shown only to name the provider; `brand-logo.mdx` › Provenance has the table.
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
  | "google-meet"
  | "microsoft-teams"
  | "onedrive"
  | "zoom"
  | "perplexity"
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
  "google-meet": "Google Meet",
  "microsoft-teams": "Microsoft Teams",
  onedrive: "OneDrive",
  zoom: "Zoom",
  perplexity: "Perplexity",
  mcp: "MCP",
};

/** Shown when a mark's file can't load (offline, a page older than the release): the fallback. */
function MissingMark({ fallback }: BrandMarkProps) {
  return fallback;
}

/** One mark's loader: its own chunk, loaded the first time the mark is drawn. */
const mark = (
  load: () => Promise<{ default: React.ComponentType<BrandMarkProps> }>,
) => React.lazy(() => load().catch(() => ({ default: MissingMark })));

/** The bundled marks (`tooling/gen-brand-marks.mjs` checks this list against the files). */
const MARKS: Partial<
  Record<Brand, React.LazyExoticComponent<React.ComponentType<BrandMarkProps>>>
> = {
  chatgpt: mark(() => import("@/components/ui/brand-marks/gpt")),
  claude: mark(() => import("@/components/ui/brand-marks/claude")),
  "claude-code": mark(() => import("@/components/ui/brand-marks/claude-code")),
  cursor: mark(() => import("@/components/ui/brand-marks/cursor")),
  gemini: mark(() => import("@/components/ui/brand-marks/gemini")),
  github: mark(() => import("@/components/ui/brand-marks/github")),
  gmail: mark(() => import("@/components/ui/brand-marks/gmail")),
  google: mark(() => import("@/components/ui/brand-marks/google")),
  "google-calendar": mark(
    () => import("@/components/ui/brand-marks/google-calendar"),
  ),
  "google-contacts": mark(
    () => import("@/components/ui/brand-marks/google-contacts"),
  ),
  "google-docs": mark(() => import("@/components/ui/brand-marks/google-docs")),
  "google-drive": mark(
    () => import("@/components/ui/brand-marks/google-drive"),
  ),
  "google-meet": mark(() => import("@/components/ui/brand-marks/google-meet")),
  "google-sheets": mark(
    () => import("@/components/ui/brand-marks/google-sheets"),
  ),
  "google-slides": mark(
    () => import("@/components/ui/brand-marks/google-slides"),
  ),
  microsoft: mark(() => import("@/components/ui/brand-marks/microsoft")),
  "microsoft-teams": mark(
    () => import("@/components/ui/brand-marks/microsoft-teams"),
  ),
  onedrive: mark(() => import("@/components/ui/brand-marks/onedrive")),
  openai: mark(() => import("@/components/ui/brand-marks/openai")),
  openrouter: mark(() => import("@/components/ui/brand-marks/openrouter")),
  outlook: mark(() => import("@/components/ui/brand-marks/outlook")),
  perplexity: mark(() => import("@/components/ui/brand-marks/perplexity")),
  slack: mark(() => import("@/components/ui/brand-marks/slack")),
  zoom: mark(() => import("@/components/ui/brand-marks/zoom")),
};

/**
 * `BrandMark` — a brand's bundled official mark alone, for a tile of its own (`Logo`, `BrandLogo`);
 * nothing for a brand without one. Its module loads the first time it is drawn; the space it takes
 * is the tile's, so nothing moves when it arrives.
 *
 * @example
 * <BrandMark brand="gmail" surface="light" className="size-full" />
 */
export function BrandMark({
  brand,
  ...props
}: BrandMarkProps & { brand: Brand }) {
  const Mark = MARKS[brand];
  return Mark ? (
    <React.Suspense fallback={null}>
      <Mark {...props} />
    </React.Suspense>
  ) : null;
}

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
  "google-meet": { site: "meet.google.com" },
  "microsoft-teams": { site: "teams.microsoft.com" },
  onedrive: { site: "onedrive.live.com" },
  zoom: { site: "zoom.us" },
  perplexity: { site: "perplexity.ai" },
  mcp: { site: "modelcontextprotocol.io" },
};

/** The host app's favicon route for a site: `/api/favicon?site=<host>`. */
export function brandIconUrl(site: string): string {
  return `/api/favicon?site=${encodeURIComponent(site)}`;
}

/**
 * What names a brand, for `Logo`: its name, whether its official mark is drawn at `px` (the mark's
 * drawn size), and the site (and product page) whose icon names it otherwise.
 *
 * @example
 * const { name, hasMark, site } = brandSource("slack", 20);
 */
export function brandSource(
  brand: Brand,
  px: number,
): {
  name: string;
  /** Whether `BrandMark` draws it at this size. */
  hasMark: boolean;
  ownClearSpace: boolean;
  site: string;
  page: string;
} {
  const { site, page = `https://${site}/` } = SITES[brand];
  return {
    name: BRAND_NAME[brand],
    hasMark: brand in MARKS && px >= (MARK_MIN_PX[brand] ?? 0),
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
 * app in a list, a picker or a settings row: its official mark, else its site icon, else its first
 * letter. Server-safe; only the site icon's load check runs on the client.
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
  const official = brand in MARKS && drawn >= (MARK_MIN_PX[brand] ?? 0);
  const named = {
    role: label ? "img" : undefined,
    "aria-label": label || undefined,
    "aria-hidden": label ? undefined : true,
  } as const;

  const glyph = (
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
  );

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
        <BrandMark
          brand={brand}
          fallback={glyph}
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
      {glyph}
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
