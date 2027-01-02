// @vegastack logo@0.252.0 sha256-j0jcqhL366eLERFbuZ0WfcnXBvrQGWvzC72fHuIJaCc=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  BrandMark,
  brandIconSources,
  brandIconUrl,
  brandSource,
  isServiceSite,
  preloadBrandMark,
  type Brand,
} from "@/components/ui/brand-logo";
import {
  LOGO_PLATE,
  LOGO_PLATE_UNKNOWN,
  useLogoFiles,
} from "@/components/ui/brand-logo-client";
import { IconTile, type TagHue } from "@/components/ui/icon-tile";

/* ---
`Logo` is a company's or a provider's logo on a logo plate (ICO-11): a provider's official mark
where its kit allows (`provider`), else a site's own icon (`src`, else the host app's favicon route
for `domain` or the provider's site), on one soft tile in both themes (P9): the tile's own neutral
ground, never a white square. A mark swaps to its kit's dark-surface file with the theme, and a service known by name
(`brand-logo`'s sites) reads on the tile as it is. A company's own icon, whose ink nobody knows,
keeps a light ground in dark, dimmed. Until the image has loaded, and when there is none or it fails, the
name's monogram shows in a tag hue: a letter first, never a grey box. A Google or Microsoft service
people connect (`OWN_LOGO_ONLY`) is only ever its own logo: until that is there, nothing shows, plate
included, in the space it will take. Beside text on one line (`plate={false}`) the logo stands alone
at the icon's size, as large as a lucide icon of that size beside it.
--- */

/** The logo sizes, in px. */
export type LogoSize =
  12 | 14 | 16 | 18 | 20 | 24 | 28 | 32 | 36 | 40 | 48 | 56;

const SIZE: Record<LogoSize, string> = {
  12: "size-3",
  14: "size-3.5",
  16: "size-4",
  18: "size-4.5",
  20: "size-5",
  24: "size-6",
  28: "size-7",
  32: "size-8",
  36: "size-9",
  40: "size-10",
  48: "size-12",
  56: "size-14",
};

// The monogram's letter, about half the plate.
const LETTER: Record<LogoSize, string> = {
  12: "text-2xs",
  14: "text-2xs",
  16: "text-2xs",
  18: "text-2xs",
  20: "text-2xs",
  24: "text-xs",
  28: "text-xs",
  32: "text-sm",
  36: "text-sm",
  40: "text-base",
  48: "text-lg",
  56: "text-xl",
};

const HUES: TagHue[] = [
  "blue",
  "cyan",
  "green",
  "lime",
  "yellow",
  "orange",
  "red",
  "pink",
  "magenta",
  "purple",
];

/** A stable hue for a name, so a company's monogram keeps its colour everywhere. */
function hueOf(name: string): TagHue {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return HUES[h % HUES.length]!;
}

/**
 * The services drawn as their own logo or not at all: no monogram and no blank plate stands in while
 * the logo loads or when it fails. The space keeps its size and its accessible name.
 */
const OWN_LOGO_ONLY: ReadonlySet<Brand> = new Set<Brand>([
  "google",
  "gmail",
  "google-calendar",
  "google-contacts",
  "google-drive",
  "google-docs",
  "google-sheets",
  "google-slides",
  "google-meet",
  "microsoft-teams",
  "microsoft",
  "outlook",
  "onedrive",
]);

/** Held for the page's life: an image still referenced is drawn at once when a `Logo` asks for it. */
const preloaded = new Map<string, HTMLImageElement>();

/**
 * Fetches providers' logos before a page draws them, so an integrations list opens with every logo
 * in place. Call it once the page is idle.
 *
 * @example
 * requestIdleCallback(() => preloadLogos(["gmail", "slack", "outlook"]));
 */
export function preloadLogos(
  providers: readonly Brand[],
  {
    size = 32,
    iconUrl = brandIconUrl,
  }: Pick<LogoProps, "size" | "iconUrl"> = {},
): void {
  for (const provider of providers) {
    if (brandSource(provider, Math.round(size * 0.68)).hasMark) {
      preloadBrandMark(provider);
      continue;
    }
    for (const src of Object.values(brandIconSources(provider, iconUrl))) {
      if (preloaded.has(src)) continue;
      const image = new Image();
      image.referrerPolicy = "no-referrer";
      image.fetchPriority = "low";
      // Offline or refused: the next page that draws it asks again.
      image.onerror = () => preloaded.delete(src);
      image.src = src;
      preloaded.set(src, image);
    }
  }
}

/** The same plate, only once a bundled mark's image is in it (its module loads when first drawn). */
const PLATE_WITH_MARK = cn(
  "has-[>img]:bg-linear-to-b has-[>img]:from-[color-mix(in_oklch,var(--foreground)_3%,var(--background))] has-[>img]:to-[color-mix(in_oklch,var(--foreground)_6%,var(--background))]",
  "has-[>img]:shadow-[inset_0_0_0_0.5px_color-mix(in_oklch,var(--foreground)_13%,transparent),inset_0_1px_0_var(--background),0_1px_2px_rgb(0_0_0/0.07)]",
  "dark:has-[>img]:from-[color-mix(in_oklch,var(--foreground)_17%,var(--background))] dark:has-[>img]:to-[color-mix(in_oklch,var(--foreground)_13%,var(--background))]",
  "dark:has-[>img]:shadow-[inset_0_0_0_0.5px_color-mix(in_oklch,var(--foreground)_12%,transparent),inset_0_1px_0_color-mix(in_oklch,var(--foreground)_8%,transparent),0_1px_2px_rgb(0_0_0/0.4)]",
);

/**
 * How much of the box the image takes. On the plate, 68%: the plate keeps the clear space. Alone
 * beside text, a Google or Microsoft product's artwork (the site icon of an `OWN_LOGO_ONLY` service)
 * fills the box: its file carries its own margin, so it reads as large as a lucide icon of the same
 * size. A bundled mark or any other image takes 7/8, as `BrandLogo` draws it.
 */
const INSET = {
  plate: "size-[68%]",
  alone: "size-[87.5%]",
  own: "size-full",
} as const;

/**
 * Product artwork that leaves more of its canvas empty than its peers, drawn larger so it reads at
 * their size: Outlook's icon takes 79% of its width where Gmail's takes 92%. Scaled, never cropped.
 */
const OPTICAL: Partial<Record<Brand, string>> = { outlook: "scale-112" };

/** "halohotels.in", "https://www.halohotels.in/x" → "halohotels.in". */
function hostOf(domain: string): string | null {
  const raw = domain.trim().toLowerCase();
  if (!raw) return null;
  try {
    const host = new URL(raw.includes("://") ? raw : `https://${raw}`).hostname;
    return host.replace(/^www\./, "") || null;
  } catch {
    return null;
  }
}

/** Props accepted by `Logo`. */
export interface LogoProps extends Omit<
  React.ComponentProps<"span">,
  "children"
> {
  /** A provider (`slack`, `github`, `google-drive`…): its official mark, else its site icon. @default undefined */
  provider?: Brand;
  /** A company's site ("halohotels.in"): its icon through the host app's favicon route. @default undefined */
  domain?: string | null;
  /** The company's or provider's name: the accessible name and the monogram's letter. */
  name: string;
  /** A stored logo URL, which wins over `domain`. @default undefined */
  src?: string | null;
  /** `tile` is the rounded logo plate; `circle` for a person-like row. @default "tile" */
  shape?: "tile" | "circle";
  /** The plate's size in px (12 is a badge beside small text). @default 24 */
  size?: LogoSize;
  /**
   * The soft tile under the logo. `false` beside text on one line (an email's mailbox beside its
   * subject, an automation's send line): the logo stands alone at the icon's size, so a Gmail or
   * Outlook logo reads as large as the lucide `Mail` it stands beside or in for.
   * @default true
   */
  plate?: boolean;
  /**
   * Where a site's icon is served from, given the site and its page. The web app's own route by
   * default; the desktop app and the docs site point elsewhere.
   * @default (site) => `/api/favicon?site=${encodeURIComponent(site)}`
   */
  iconUrl?: (site: string, page: string) => string;
}

/**
 * `Logo` — a company's or a provider's logo on a logo plate, with its monogram while it loads and
 * when there is none (a service in `OWN_LOGO_ONLY`, such as Gmail, shows nothing, at the same size).
 * An image named by `name`; pass `aria-hidden` when the name sits beside it.
 *
 * @example
 * <Logo domain="halohotels.in" name="Halo Hotels" size={32} />
 *
 * @example
 * <Logo provider="slack" name="Slack" size={28} aria-hidden />
 */
export function Logo({
  provider,
  domain,
  name,
  src,
  shape = "tile",
  size = 24,
  plate: onPlate = true,
  iconUrl = brandIconUrl,
  className,
  ...props
}: LogoProps) {
  const brand = provider
    ? brandSource(provider, Math.round(size * (onPlate ? 0.68 : 0.875)))
    : null;
  const host = domain ? hostOf(domain) : null;
  const own =
    !src && !host && provider && !brand?.hasMark
      ? brandIconSources(provider, iconUrl)
      : null;
  const imageSrc =
    src || (host ? iconUrl(host, `https://${host}/`) : own?.src) || null;

  const { loaded, failed, file } = useLogoFiles(imageSrc, own?.darkSrc);
  const showMark = !!brand?.hasMark;
  const ownLogoOnly = !!provider && OWN_LOGO_ONLY.has(provider);
  // A company's own icon may be black on nothing; a service known by name never is.
  const known = !src && (host ? isServiceSite(host) : !!provider);
  const plate = !onPlate
    ? null
    : showMark
      ? ownLogoOnly
        ? PLATE_WITH_MARK
        : LOGO_PLATE
      : imageSrc && loaded && (known ? LOGO_PLATE : LOGO_PLATE_UNKNOWN);
  const inset = onPlate ? INSET.plate : ownLogoOnly ? INSET.own : INSET.alone;
  const monogram = ownLogoOnly ? null : (
    <IconTile
      aria-hidden
      icon={(brand?.name ?? name).trim().charAt(0).toUpperCase()}
      tone={hueOf(brand?.name ?? name)}
      className={cn(
        "absolute inset-0 size-full",
        LETTER[size],
        shape === "circle" && "rounded-full",
      )}
    />
  );

  return (
    <span
      data-slot="logo"
      data-shape={shape}
      data-brand={provider}
      data-size={size}
      data-plate={onPlate ? undefined : "false"}
      data-state={
        showMark
          ? "mark"
          : loaded
            ? "image"
            : ownLogoOnly
              ? "empty"
              : "monogram"
      }
      role="img"
      aria-label={name}
      {...props}
      className={cn(
        "relative inline-grid shrink-0 place-items-center leading-none select-none",
        // Alone, nothing clips the artwork's own corners.
        onPlate && "overflow-hidden",
        shape === "circle" ? "rounded-full" : "rounded-tile",
        SIZE[size],
        plate,
        className,
      )}
    >
      {showMark ? (
        <BrandMark
          brand={provider!}
          fallback={monogram}
          className={
            brand!.ownClearSpace
              ? "size-full"
              : onPlate
                ? INSET.plate
                : INSET.alone
          }
        />
      ) : (
        <>
          {!loaded && monogram}
          {imageSrc && !failed && (
            <img
              {...file(imageSrc)}
              alt=""
              decoding="async"
              // A list of companies loads as it scrolls; a provider's logo is small and always kept.
              loading={known ? "eager" : "lazy"}
              referrerPolicy="no-referrer"
              className={cn(
                "relative object-contain",
                inset,
                own && provider && OPTICAL[provider],
                !loaded && "invisible",
                own?.darkSrc && "dark:hidden",
              )}
            />
          )}
          {own?.darkSrc && !failed && (
            <img
              {...file(own.darkSrc)}
              alt=""
              decoding="async"
              referrerPolicy="no-referrer"
              className={cn(
                "relative hidden object-contain dark:block",
                inset,
                provider && OPTICAL[provider],
                !loaded && "invisible",
              )}
            />
          )}
        </>
      )}
    </span>
  );
}
