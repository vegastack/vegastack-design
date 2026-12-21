"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import type { Brand } from "@/components/ui/brand-logo";
import { Logo } from "@/components/ui/logo";
import { Marquee } from "@/components/ui/marquee";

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
          <Logo key={brand} provider={brand} name={name} size={36} />
        ))}
      </Marquee>
    </Wrapper>
  );
}
