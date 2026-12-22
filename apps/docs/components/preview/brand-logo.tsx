"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { BrandLogo, type Brand } from "@/components/ui/brand-logo";

/* The docs site has no favicon route of its own: its previews ask Google's public favicon service
 * for the product's page, so a Google product shows its own icon rather than the company's "G". */
const iconUrl = (_site: string, page: string) =>
  `https://t1.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(page)}&size=64`;

/** Brands drawn from their official kit. */
const OFFICIAL: { brand: Brand; name: string }[] = [
  { brand: "github", name: "GitHub" },
  { brand: "google", name: "Google" },
  { brand: "slack", name: "Slack" },
  { brand: "microsoft", name: "Microsoft 365" },
  { brand: "openai", name: "OpenAI" },
  { brand: "openrouter", name: "OpenRouter" },
];

/** Brands drawn from their own site icon: no mark file an app can take, or terms that need consent. */
const SITE_ICON: { brand: Brand; name: string }[] = [
  { brand: "gmail", name: "Gmail" },
  { brand: "google-calendar", name: "Google Calendar" },
  { brand: "google-contacts", name: "Google Contacts" },
  { brand: "google-docs", name: "Google Docs" },
  { brand: "google-drive", name: "Google Drive" },
  { brand: "google-meet", name: "Google Meet" },
  { brand: "google-sheets", name: "Google Sheets" },
  { brand: "google-slides", name: "Google Slides" },
  { brand: "outlook", name: "Outlook" },
  { brand: "microsoft-teams", name: "Microsoft Teams" },
  { brand: "onedrive", name: "OneDrive" },
  { brand: "zoom", name: "Zoom" },
  { brand: "gemini", name: "Gemini" },
  { brand: "anthropic", name: "Anthropic" },
  { brand: "claude", name: "Claude" },
  { brand: "claude-code", name: "Claude Code" },
  { brand: "chatgpt", name: "ChatGPT" },
  { brand: "codex", name: "Codex" },
  { brand: "copilot", name: "GitHub Copilot" },
  { brand: "cursor", name: "Cursor" },
  { brand: "perplexity", name: "Perplexity" },
  { brand: "mcp", name: "MCP" },
];

function BrandList({ brands }: { brands: { brand: Brand; name: string }[] }) {
  return (
    <ul className="grid w-full grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
      {brands.map(({ brand, name }) => (
        <li key={brand} className="flex min-w-0 items-center gap-2">
          <BrandLogo brand={brand} iconUrl={iconUrl} />
          <span className="truncate">{name}</span>
        </li>
      ))}
    </ul>
  );
}

export function brandLogo(): ReactNode {
  return (
    <Wrapper>
      <span className="flex items-center gap-2 text-sm">
        <BrandLogo brand="github" />
        GitHub
      </span>
    </Wrapper>
  );
}

/** The official marks, unaltered, each kit's light or dark file by the theme. */
export function brandLogoBrands(): ReactNode {
  return (
    <Wrapper>
      <BrandList brands={OFFICIAL} />
    </Wrapper>
  );
}

/** The provider's own site icon, where its terms need consent for the mark. */
export function brandLogoSiteIcons(): ReactNode {
  return (
    <Wrapper>
      <BrandList brands={SITE_ICON} />
    </Wrapper>
  );
}

/** A site icon that fails to load falls back to the brand's first letter. */
export function brandLogoFallback(): ReactNode {
  return (
    <Wrapper>
      <span className="flex items-center gap-2 text-sm">
        <BrandLogo brand="anthropic" iconUrl={() => "/no-such-icon.png"} />
        Anthropic (icon unavailable)
      </span>
    </Wrapper>
  );
}

/** `default` is a 20px tile; `sm` a 16px one for dense rows. */
export function brandLogoSizes(): ReactNode {
  return (
    <Wrapper>
      <BrandLogo brand="slack" size="sm" label="Slack" iconUrl={iconUrl} />
      <BrandLogo brand="slack" label="Slack" />
      <BrandLogo brand="github" size="sm" label="GitHub" />
      <BrandLogo brand="github" label="GitHub" />
      <BrandLogo brand="gmail" size="sm" label="Gmail" iconUrl={iconUrl} />
      <BrandLogo brand="gmail" label="Gmail" iconUrl={iconUrl} />
    </Wrapper>
  );
}
