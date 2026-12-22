"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { ConnectionIcon } from "@/components/ui/connection-icon";
import { TruncatedText } from "@/components/ui/truncated-text";

/* The docs site has no favicon route of its own: its previews ask Google's public favicon service
 * for the product's page, so a Google product shows its own icon rather than the company's "G". */
const iconUrl = (_site: string, page: string) =>
  `https://t1.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(page)}&size=64`;

const ROWS: {
  connectionKey: string;
  name: string;
  site?: string;
  mcp?: boolean;
}[] = [
  { connectionKey: "github", name: "GitHub" },
  { connectionKey: "slack", name: "Slack" },
  { connectionKey: "microsoft", name: "Microsoft 365" },
  { connectionKey: "gmail", name: "Gmail" },
  { connectionKey: "google_drive", name: "Google Drive" },
  { connectionKey: "google_calendar", name: "Google Calendar" },
  { connectionKey: "google_sheets", name: "Google Sheets" },
  { connectionKey: "outlook_mail", name: "Outlook" },
  { connectionKey: "outside:linear", name: "Linear", site: "linear.app" },
  { connectionKey: "outside:internal", name: "Internal tools (MCP)" },
  { connectionKey: "outside:webhook", name: "Webhook", mcp: false },
];

export function connectionIcon(): ReactNode {
  return (
    <Wrapper>
      <span className="flex items-center gap-2 text-sm">
        <ConnectionIcon connectionKey="slack" iconUrl={iconUrl} />
        Slack
      </span>
    </Wrapper>
  );
}

/** Official marks, site icons, a custom site, a custom MCP server without one, and a plug. */
export function connectionIconStates(): ReactNode {
  return (
    <Wrapper>
      <ul className="grid w-full grid-cols-2 gap-x-6 gap-y-2 text-sm">
        {ROWS.map((row) => (
          <li
            key={row.connectionKey}
            className="flex min-w-0 items-center gap-2"
          >
            <ConnectionIcon {...row} iconUrl={iconUrl} />
            <TruncatedText className="min-w-0">{row.name}</TruncatedText>
          </li>
        ))}
        <li className="flex min-w-0 items-center gap-2 text-muted-foreground">
          <ConnectionIcon connectionKey="github" iconUrl={iconUrl} disabled />
          <TruncatedText className="min-w-0">GitHub (off)</TruncatedText>
        </li>
      </ul>
    </Wrapper>
  );
}

/** `sm` (16px) in rows and pickers; `default` (20px) in a list's name cell. */
export function connectionIconSizes(): ReactNode {
  return (
    <Wrapper>
      <span className="flex items-center gap-3">
        <ConnectionIcon connectionKey="gmail" iconUrl={iconUrl} size="sm" />
        <ConnectionIcon
          connectionKey="gmail"
          iconUrl={iconUrl}
          size="default"
        />
      </span>
    </Wrapper>
  );
}
