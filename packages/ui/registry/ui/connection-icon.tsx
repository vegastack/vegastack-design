// @vegastack connection-icon@0.201.0 sha256-l8+U6fuPU2QRWxkG+GJr4N9Nn44X7P7O1ZJqsPrQKk4=

import * as React from "react";
import { Plug } from "lucide-react";
import { cn } from "@vegastack/design";

import {
  brandIconUrl,
  type Brand,
  type BrandLogoSize,
} from "@/components/ui/brand-logo";
import { IconTile } from "@/components/ui/icon-tile";
import { Logo, type LogoSize } from "@/components/ui/logo";
import { normalizeSite } from "@/lib/site";

/* ------------------------------------------------------------------------------------------------
 * ConnectionIcon — a connected app's logo (Gmail, Slack, GitHub, Microsoft 365, a custom MCP
 * server), the way integrations pages show one (ICO-11). A built-in connection is its provider's
 * `Logo`: its official mark where the kit allows it, loaded only where it is drawn, otherwise the
 * provider's own site icon. A Google or Microsoft suite shows its company's mark; `Logo` names the
 * services that never take a letter. A custom connection (`outside:…`) shows its own site's icon; without
 * one, or when it fails to load, MCP's for a custom MCP server, otherwise a plug.
 * ----------------------------------------------------------------------------------------------*/

/** The built-in connections and the brand each is drawn as. */
const BUILTIN_BRANDS: Readonly<Record<string, Brand>> = {
  google: "google",
  google_workspace: "google",
  gmail: "gmail",
  google_calendar: "google-calendar",
  google_contacts: "google-contacts",
  google_docs: "google-docs",
  google_drive: "google-drive",
  google_sheets: "google-sheets",
  google_slides: "google-slides",
  slack: "slack",
  github: "github",
  microsoft: "microsoft",
  microsoft_365: "microsoft",
  // Mail, calendar and contacts are one Microsoft product, Outlook, under either prefix.
  outlook: "outlook",
  outlook_mail: "outlook",
  outlook_calendar: "outlook",
  outlook_contacts: "outlook",
  microsoft_calendar: "outlook",
  microsoft_contacts: "outlook",
  onedrive: "onedrive",
  microsoft_teams: "microsoft-teams",
  google_meet: "google-meet",
  zoom: "zoom",
  claude: "claude",
  claude_code: "claude-code",
  chatgpt: "chatgpt",
  codex: "codex",
  cursor: "cursor",
  gemini: "gemini",
  perplexity: "perplexity",
};

/** The tile sizes `ConnectionIcon` draws: `BrandLogo`'s, and `lg` (32px). */
export type ConnectionIconSize = BrandLogoSize | "lg";

/** Props accepted by `ConnectionIcon`. */
export interface ConnectionIconProps {
  /**
   * The connection's key: a built-in's (`google`, `google_workspace`, `gmail`, `google_calendar`,
   * `google_contacts`, `google_docs`, `google_drive`, `google_sheets`, `google_slides`,
   * `google_meet`, `slack`, `github`, `microsoft`, `microsoft_365`, `outlook`, `outlook_mail`,
   * `outlook_calendar`, `outlook_contacts`, `microsoft_calendar`, `microsoft_contacts`, `onedrive`,
   * `microsoft_teams`, `zoom`), or an AI app's that connects to VegaStack (`claude`, `claude_code`, `chatgpt`,
   * `codex`, `cursor`, `gemini`, `perplexity`), picks its provider's logo; a custom connection's starts with
   * `outside:`.
   */
  connectionKey: string;
  /** A custom connection's site ("linear.app"); a built-in's comes from its key. @default undefined */
  site?: string | null;
  /**
   * A custom connection reached as an MCP server: without a logo it shows MCP's. Pass `false` for a
   * custom connection that is not one, so it falls back to a plug.
   * @default undefined
   */
  mcp?: boolean;
  /**
   * `sm` is a 16px tile for pickers and rows; `default` is 20px for a list's name cell; `xs` is a
   * 12px badge beside small text (a thread's origin); `lg` is 32px for a settings row or a card. A mark below its kit's minimum shows the
   * provider's site icon instead (see `BrandLogo`).
   * @default "sm"
   */
  size?: ConnectionIconSize;
  /**
   * Where a site's icon is served from, given the site and the product's page. The web app's own
   * route by default; the desktop app and the docs site point elsewhere.
   * @default (site) => `/api/favicon?site=${encodeURIComponent(site)}`
   */
  iconUrl?: (site: string, page: string) => string;
  /** Dims the logo for a connection that is off or unavailable. @default false */
  disabled?: boolean;
  /** Extra classes on the tile. @default undefined */
  className?: string;
}

/** Each ConnectionIcon size as a `Logo` size in px. */
const PX: Record<ConnectionIconSize, Extract<LogoSize, 12 | 16 | 20 | 32>> = {
  xs: 12,
  sm: 16,
  default: 20,
  lg: 32,
};

/**
 * A connected app's logo on a small tile, decorative (`aria-hidden`): name the app in text beside
 * it.
 *
 * @example
 * <ConnectionIcon connectionKey="slack" />
 * <ConnectionIcon connectionKey="outside:linear" site="linear.app" mcp size="default" />
 */
export function ConnectionIcon({
  connectionKey,
  site,
  mcp,
  size = "sm",
  iconUrl = brandIconUrl,
  disabled = false,
  className,
}: ConnectionIconProps) {
  const px = PX[size];
  const shared = {
    "aria-hidden": true,
    "data-slot": "connection-icon",
    "data-size": size,
    "data-disabled": disabled ? "" : undefined,
    className: cn("data-disabled:opacity-50", className),
  } as const;
  const brand = BUILTIN_BRANDS[connectionKey];
  const custom = connectionKey.startsWith("outside:");
  const host = !brand && site ? normalizeSite(site) : null;
  const provider: Brand | undefined =
    brand ?? (custom && !host && mcp !== false ? "mcp" : undefined);
  if (provider || host)
    return (
      <Logo
        {...shared}
        provider={provider}
        domain={host}
        name={host ?? provider ?? connectionKey}
        size={px}
        iconUrl={iconUrl}
      />
    );
  return (
    <IconTile
      {...shared}
      data-fallback=""
      icon={<Plug strokeWidth={1.5} />}
      size={px === 32 ? 32 : px === 20 ? 20 : 18}
      className={cn(
        px === 16 && "size-4",
        px === 12 && "size-3",
        shared.className,
      )}
    />
  );
}
