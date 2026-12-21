"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import type { Brand } from "@/components/ui/brand-logo";
import { Logo } from "@/components/ui/logo";
import { Marquee } from "@/components/ui/marquee";

/* The docs site has no favicon route of its own: its previews ask Google's public favicon service,
   as BrandLogo's do. */
const DOCS_ICON = (_site: string, page: string) =>
  `https://t1.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(page)}&size=64`;

const APPS: { brand: Brand; name: string }[] = [
  { brand: "gmail", name: "Gmail" },
  { brand: "slack", name: "Slack" },
  { brand: "google-calendar", name: "Google Calendar" },
  { brand: "outlook", name: "Outlook" },
  { brand: "github", name: "GitHub" },
  { brand: "google-drive", name: "Google Drive" },
  { brand: "microsoft-teams", name: "Microsoft Teams" },
  { brand: "zoom", name: "Zoom" },
  { brand: "onedrive", name: "OneDrive" },
  { brand: "claude", name: "Claude" },
];

export function marquee(): ReactNode {
  return (
    <Wrapper className="bg-background">
      <Marquee
        role="group"
        aria-label="Apps you can connect"
        className="w-full max-w-md"
      >
        {APPS.map(({ brand, name }) => (
          <Logo
            key={brand}
            provider={brand}
            name={name}
            size={36}
            iconUrl={DOCS_ICON}
          />
        ))}
      </Marquee>
    </Wrapper>
  );
}
