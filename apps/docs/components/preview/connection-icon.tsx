"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { ConnectionIcon } from "@/components/ui/connection-icon";

/* The docs site has no favicon route of its own: its previews ask a public favicon service. */
const iconUrl = (host: string) =>
  `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;

const ROWS: {
  connectionKey: string;
  name: string;
  site?: string;
  mcp?: boolean;
}[] = [
  { connectionKey: "gmail", name: "Gmail" },
  { connectionKey: "google_drive", name: "Google Drive" },
  { connectionKey: "google_calendar", name: "Google Calendar" },
  { connectionKey: "slack", name: "Slack" },
  { connectionKey: "github", name: "GitHub" },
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

/** Built-in apps, a custom site, a custom MCP server without one, and a plug. */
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
            <span className="truncate">{row.name}</span>
          </li>
        ))}
        <li className="flex min-w-0 items-center gap-2 text-muted-foreground">
          <ConnectionIcon connectionKey="github" iconUrl={iconUrl} disabled />
          <span className="truncate">GitHub (off)</span>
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
