"use client";

import type { ReactNode } from "react";
import { Mail } from "lucide-react";
import { Wrapper } from "./wrapper";
import { ConnectionIcon } from "@/components/ui/connection-icon";
import { TruncatedText } from "@/components/ui/truncated-text";

import { productIconUrl as iconUrl } from "@/lib/product-icon-url";

const ROWS: {
  connectionKey: string;
  name: string;
  site?: string;
  mcp?: boolean;
}[] = [
  { connectionKey: "github", name: "GitHub" },
  { connectionKey: "slack", name: "Slack" },
  { connectionKey: "google_workspace", name: "Google Workspace" },
  { connectionKey: "gmail", name: "Gmail" },
  { connectionKey: "google_drive", name: "Google Drive" },
  { connectionKey: "google_calendar", name: "Google Calendar" },
  { connectionKey: "google_contacts", name: "Google Contacts" },
  { connectionKey: "microsoft_365", name: "Microsoft 365" },
  { connectionKey: "outlook", name: "Outlook" },
  { connectionKey: "onedrive", name: "OneDrive" },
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

/** `sm` (16px) in rows and pickers; `default` (20px) in a list's name cell; `lg` (32px) in settings. */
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
        <ConnectionIcon connectionKey="gmail" iconUrl={iconUrl} size="lg" />
        <ConnectionIcon connectionKey="github" iconUrl={iconUrl} size="lg" />
        <ConnectionIcon
          connectionKey="outside:tally"
          mcp={false}
          iconUrl={iconUrl}
          size="lg"
        />
      </span>
    </Wrapper>
  );
}

const EMAILS: { mailbox: string | null; subject: string; from: string }[] = [
  {
    mailbox: "gmail",
    subject: "Quote for the lobby lights",
    from: "Priya Nair",
  },
  { mailbox: "outlook", subject: "Site visit on Friday", from: "Tom Becker" },
  { mailbox: null, subject: "Signed order form", from: "Halo Hotels" },
];

/**
 * Beside text on one line (`plate={false}`): Gmail, Outlook and the `Mail` fallback read at one
 * size, the size of a lucide icon in the same place: 16px in a row, 20px in a card's header.
 */
export function connectionIconInline(): ReactNode {
  return (
    <Wrapper>
      <div className="flex w-full flex-col gap-4">
        {(["sm", "default"] as const).map((size) => (
          <ul
            key={size}
            className={
              size === "sm"
                ? "flex flex-col gap-1 text-sm"
                : "flex flex-col gap-2 text-base font-medium"
            }
          >
            {EMAILS.map((email) => (
              <li
                key={email.subject}
                className="flex min-w-0 items-center gap-2"
              >
                <ConnectionIcon
                  connectionKey={email.mailbox}
                  plate={false}
                  fallback={<Mail aria-hidden />}
                  size={size}
                  iconUrl={iconUrl}
                />
                <TruncatedText className="min-w-0">
                  {email.subject}
                  <span className="text-muted-foreground">
                    {" · "}
                    {email.from}
                  </span>
                </TruncatedText>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </Wrapper>
  );
}
