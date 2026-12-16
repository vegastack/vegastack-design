// @vegastack connection-icon@0.176.0 sha256-+o/fy+068E4a6srDAqrRv/GPuo+fSG0suID/TkivgoQ=

import * as React from "react";
import { Plug } from "lucide-react";
import { cn } from "@vegastack/design";

import {
  BrandLogo,
  brandIconUrl,
  SITE_ICON,
  TILE_CLASS,
  type Brand,
  type BrandLogoSize,
} from "@/components/ui/brand-logo";
import { BrandFavicon } from "@/components/ui/brand-logo-client";
import { normalizeSite } from "@/lib/site";

/* ------------------------------------------------------------------------------------------------
 * ConnectionIcon — a connected app's logo (Gmail, Slack, GitHub, Microsoft 365, a custom MCP
 * server), the way integrations pages show one (ICO-11). A built-in connection is its provider's
 * `BrandLogo`: the official mark where the provider's kit allows it, else the provider's own site
 * icon through the host app's favicon route. A custom connection (`outside:…`) shows its own site's
 * icon; without one, or when it fails to load, MCP's for a custom MCP server, otherwise a plug.
 * ----------------------------------------------------------------------------------------------*/

/** The built-in connections and the brand each is drawn as. */
const BUILTIN_BRANDS: Readonly<Record<string, Brand>> = {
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
  outlook_mail: "outlook",
  outlook_calendar: "outlook",
};

/** Props accepted by `ConnectionIcon`. */
export interface ConnectionIconProps {
  /**
   * The connection's key: a built-in's (`gmail`, `google_calendar`, `google_contacts`,
   * `google_docs`, `google_drive`, `google_sheets`, `google_slides`, `slack`, `github`,
   * `microsoft`, `outlook_mail`, `outlook_calendar`) picks its provider's logo; a custom
   * connection's starts with `outside:`.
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
   * 12px badge beside small text (a thread's origin). A mark below its kit's minimum shows the
   * provider's site icon instead (see `BrandLogo`).
   * @default "sm"
   */
  size?: BrandLogoSize;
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
  const shared = {
    "data-disabled": disabled ? "" : undefined,
    className: cn("data-disabled:opacity-50", className),
  };

  const brand = BUILTIN_BRANDS[connectionKey];
  if (brand) {
    return (
      <BrandLogo brand={brand} size={size} iconUrl={iconUrl} {...shared} />
    );
  }

  const custom = connectionKey.startsWith("outside:");
  const fallback =
    custom && mcp !== false ? (
      <BrandLogo brand="mcp" size={size} iconUrl={iconUrl} {...shared} />
    ) : (
      <span
        aria-hidden="true"
        data-slot="connection-icon"
        data-size={size}
        data-fallback=""
        {...shared}
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-tile bg-muted text-muted-foreground",
          TILE_CLASS[size],
          shared.className,
        )}
      >
        <Plug
          strokeWidth={1.5}
          className={
            size === "xs" ? "size-2.5" : size === "sm" ? "size-3" : "size-3.5"
          }
        />
      </span>
    );

  const host = site ? normalizeSite(site) : null;
  if (!host) return fallback;
  return (
    <BrandFavicon
      key={host}
      src={iconUrl(host, `https://${host}/`)}
      fallback={fallback}
      aria-hidden="true"
      data-slot="connection-icon"
      data-size={size}
      {...shared}
      className={cn(TILE_CLASS[size], shared.className)}
      imageClassName={SITE_ICON[size]}
    />
  );
}
