// @vegastack connection-icon@0.159.0 sha256-VIjBuiAZ4VZBEgyW3Yi34ci24D7Vvm53QfPrXPIqLLg=

"use client";

import * as React from "react";
import { Plug } from "lucide-react";
import { cn } from "@vegastack/design";

import { BrandLogo } from "@/components/ui/brand-logo";
import { normalizeSite } from "@/lib/site";

/* ------------------------------------------------------------------------------------------------
 * ConnectionIcon — a connected app's logo (Gmail, Slack, GitHub, a custom MCP server). The logo is
 * the app's site icon, fetched through the host app (`/api/favicon` by default, so the browser
 * never calls the outside site): a built-in connection's from its service's site, a custom one's
 * from its own site. Without one, or when it fails to load: MCP's mark for a custom MCP server,
 * otherwise a plug. The tile is light in dark mode so a dark mark stays readable.
 * ----------------------------------------------------------------------------------------------*/

/** The built-in connections' sites, whose own icons are their logos (Gmail's, Drive's, …). */
const BUILTIN_SITES: Readonly<Record<string, string>> = {
  gmail: "mail.google.com",
  google_drive: "drive.google.com",
  google_calendar: "calendar.google.com",
  google_contacts: "contacts.google.com",
  slack: "slack.com",
  github: "github.com",
};

/** The host app's favicon route for a site: `/api/favicon?site=<host>`. */
function faviconRoute(host: string): string {
  return `/api/favicon?site=${encodeURIComponent(host)}`;
}

/** Props accepted by `ConnectionIcon`. */
export interface ConnectionIconProps {
  /**
   * The connection's key: a built-in's (`gmail`, `google_drive`, `google_calendar`,
   * `google_contacts`, `slack`, `github`) picks its service's logo; a custom connection's starts
   * with `outside:`.
   */
  connectionKey: string;
  /** A custom connection's site ("linear.app"); a built-in's comes from its key. @default undefined */
  site?: string | null;
  /**
   * A custom connection reached as an MCP server: without a logo it shows MCP's mark. Pass `false`
   * for a custom connection that is not one, so it falls back to a plug.
   * @default undefined
   */
  mcp?: boolean;
  /** `sm` is a 16px tile for pickers and rows; `default` is 20px for a list's name cell. @default "sm" */
  size?: "sm" | "default";
  /**
   * Where a site's icon is served from. The web app's own route by default; the desktop app and the
   * docs site point elsewhere.
   * @default (host) => `/api/favicon?site=${encodeURIComponent(host)}`
   */
  iconUrl?: (host: string) => string;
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
  iconUrl = faviconRoute,
  disabled = false,
  className,
}: ConnectionIconProps) {
  const host =
    BUILTIN_SITES[connectionKey] ?? (site ? normalizeSite(site) : null);
  const src = host ? iconUrl(host) : null;
  const [failed, setFailed] = React.useState<string | null>(null);
  const small = size === "sm";

  if (!src || failed === src) {
    const custom = connectionKey.startsWith("outside:");
    if (custom && mcp !== false) {
      return (
        <BrandLogo
          brand="mcp"
          size={size}
          data-disabled={disabled ? "" : undefined}
          className={cn("data-disabled:opacity-50", className)}
        />
      );
    }
    return (
      <span
        aria-hidden="true"
        data-slot="connection-icon"
        data-size={size}
        data-fallback=""
        data-disabled={disabled ? "" : undefined}
        className={cn(
          "inline-flex shrink-0 items-center justify-center rounded-tile bg-muted text-muted-foreground data-disabled:opacity-50",
          small ? "size-4" : "size-5",
          className,
        )}
      >
        <Plug strokeWidth={1.5} className={small ? "size-3" : "size-3.5"} />
      </span>
    );
  }

  return (
    <span
      aria-hidden="true"
      data-slot="connection-icon"
      data-size={size}
      data-disabled={disabled ? "" : undefined}
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-tile dark:bg-foreground data-disabled:opacity-50",
        small ? "size-4" : "size-5",
        className,
      )}
    >
      <img
        src={src}
        alt=""
        width={small ? 14 : 18}
        height={small ? 14 : 18}
        decoding="async"
        loading="lazy"
        referrerPolicy="no-referrer"
        className={cn("object-contain", small ? "size-3.5" : "size-4.5")}
        // An image that failed before hydration never fires `error` for React: check on mount.
        ref={(node) => {
          if (node?.complete && node.naturalWidth === 0) setFailed(src);
        }}
        onError={() => setFailed(src)}
      />
    </span>
  );
}
