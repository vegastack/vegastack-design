"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Logo, type LogoSize } from "@/components/ui/logo";

/* The docs site has no favicon route of its own: its previews ask Google's public favicon service,
   as BrandLogo's do. */
const DOCS_ICON = (_site: string, page: string) =>
  `https://t1.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(page)}&size=64`;

/** Providers by their official mark or site icon, and companies by their site's icon. */
export function logo(): ReactNode {
  return (
    <Wrapper>
      <Logo provider="slack" name="Slack" size={32} iconUrl={DOCS_ICON} />
      <Logo provider="github" name="GitHub" size={32} iconUrl={DOCS_ICON} />
      <Logo provider="google" name="Google" size={32} iconUrl={DOCS_ICON} />
      <Logo provider="gmail" name="Gmail" size={32} iconUrl={DOCS_ICON} />
      <Logo domain="linear.app" name="Linear" size={32} iconUrl={DOCS_ICON} />
      <Logo domain="stripe.com" name="Stripe" size={32} iconUrl={DOCS_ICON} />
    </Wrapper>
  );
}

/** No logo: the name's monogram, in a hue that stays the same for the name. */
export function logoMonogram(): ReactNode {
  return (
    <Wrapper>
      <Logo name="Halo Hotels" size={32} />
      <Logo name="Orchid Resorts" size={32} />
      <Logo name="Northwind Builders" size={32} />
      <Logo name="Kestrel Malls" size={32} shape="circle" />
    </Wrapper>
  );
}

const SIZES: LogoSize[] = [14, 16, 18, 20, 24, 28, 32, 36, 40, 56];

/** Every size, tile and circle. */
export function logoSizes(): ReactNode {
  return (
    <Wrapper className="items-end">
      {SIZES.map((size) => (
        <Logo
          key={size}
          provider="slack"
          name="Slack"
          size={size}
          iconUrl={DOCS_ICON}
        />
      ))}
      {SIZES.map((size) => (
        <Logo
          key={`c${size}`}
          name="Banyan Realty"
          size={size}
          shape="circle"
        />
      ))}
    </Wrapper>
  );
}
