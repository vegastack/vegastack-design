// @vegastack link-chip@0.159.0 sha256-yqQZhT+/abISb5SG/bIjrDfWnTg3qZqLSnHK+wVwjj4=

"use client";

import * as React from "react";

import {
  InlineChip,
  InlineChipPreview,
  InlineChipProvider,
  useInlineChipResolver,
  type InlineChipResolver,
} from "@/components/ui/inline-chip";
import { SiteIcon, siteOf } from "@/components/ui/source-list";
import { linkAction, useLinkProvider } from "@/components/ui/link-provider";
import { siteIconPath, siteOfUrl } from "@/lib/site";

/* ------------------------------------------------------------------------------------------------
 * LinkChip — an outside web page in running text: its site's icon and the page's title (the site
 * when there is no title), opening the page in a new tab. It is an `InlineChip`, so it sits on the
 * text's baseline at the text's size like every other reference; hovering shows the title over the
 * full address.
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `LinkChip`. */
export interface LinkChipProps {
  /** The page's address (`http` or `https`). */
  href: string;
  /** The page's title. Absent: the site stands in ("ies.org"). @default undefined */
  title?: string | null;
  /** The site as people read it. @default the address's host, without "www." */
  site?: string | null;
  /**
   * The site's icon. Absent: the host app's favicon route for the address (`/api/favicon`); a
   * globe when it fails to load.
   * @default siteIconPath(href)
   */
  icon?: string | null;
  /** Extra classes on the chip. @default undefined */
  className?: string;
}

/**
 * An outside page in text: the site's icon and the page's title, opening in a new tab.
 *
 * @example
 * <LinkChip href="https://www.ies.org/standards/lm-79" title="IES LM-79-24" />
 */
export function LinkChip({
  href,
  title,
  site,
  icon,
  className,
}: LinkChipProps) {
  const parent = useInlineChipResolver();
  const src = icon === undefined ? siteIconPath(href) : icon;
  const resolver = React.useMemo<InlineChipResolver>(
    () => ({
      ...parent,
      kinds: {
        ...parent?.kinds,
        link: {
          icon: (
            <SiteIcon
              src={src}
              name={site || siteOf({ href })}
              className="inline-flex opacity-100"
            />
          ),
          noun: "Link",
        },
      },
      onOpen: undefined,
      preview: undefined,
      state: undefined,
      linkPreview: undefined,
    }),
    [parent, src, site, href],
  );
  const links = useLinkProvider();
  const label = title?.trim() || siteOf({ href, site });
  // Only a web address is a chip; anything else (`javascript:`, `data:`) is its words alone.
  if (!siteOfUrl(href)) {
    return (
      <span data-slot="link-chip" className={className}>
        {label}
      </span>
    );
  }
  const external = linkAction(href, links).kind === "external";
  return (
    <InlineChipProvider value={resolver}>
      <InlineChip
        kind="link"
        targetId={href}
        label={label}
        href={href}
        preview={<InlineChipPreview title={label} meta={href} />}
        aria-label={external ? `${label} (opens in new tab)` : label}
        data-link-chip=""
        className={className}
      />
    </InlineChipProvider>
  );
}
