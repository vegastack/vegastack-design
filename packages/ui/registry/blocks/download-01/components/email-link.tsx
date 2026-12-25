// @vegastack download-01@0.205.10 sha256-jVpJ1j7nax/TxoU3ZgGR2ryhABKCMLpl6GgvcTU0zF8=

"use client";

import * as React from "react";
import { Check, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TruncatedText } from "@/components/ui/truncated-text";

/** Props accepted by `EmailLink`. */
export interface EmailLinkProps {
  /** The signed-in person's own address: the only one it sends to. */
  email: string;
  /** Sends the download links to that address. */
  onSend: () => void | Promise<void>;
  /** Where the send is. @default "idle" */
  state?: "idle" | "sending" | "sent" | "error";
  /** Where to open the mail, after "Sent to …". @default "check your phone" */
  hint?: string;
}

/**
 * `EmailLink` — email yourself the download links, to open on the other device. The address is
 * the person's own and can't be changed here; it is for signed-in people only.
 *
 * @example
 * <EmailLink email="mk@aster.in" state={state} onSend={send} />
 */
export function EmailLink({
  email,
  onSend,
  state = "idle",
  hint = "check your phone",
}: EmailLinkProps) {
  const sent = state === "sent";
  return (
    <div
      data-slot="email-link"
      data-state={state}
      className="@container w-full"
    >
      {/* Narrow, the button drops under the address, so the address keeps the line. */}
      <div className="flex min-h-8 min-w-0 flex-wrap items-center gap-x-2.5 gap-y-2 text-sm">
        {sent ? (
          <span className="flex size-6 shrink-0 motion-pop-in items-center justify-center rounded-capsule bg-success text-success-foreground">
            <Check aria-hidden className="size-3.5" strokeWidth={3} />
          </span>
        ) : (
          <Mail aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        )}
        <span
          className="flex min-w-0 flex-1 basis-[calc(100%-2.125rem)] flex-wrap items-baseline gap-x-1 @sm:basis-0"
          role="status"
        >
          {sent ? (
            <>
              <span className="flex max-w-full min-w-0 items-baseline gap-1">
                <span className="shrink-0">Sent to</span>
                <TruncatedText className="min-w-0 font-medium">
                  {email}
                </TruncatedText>
              </span>
              <span className="text-muted-foreground">· {hint}</span>
            </>
          ) : (
            <TruncatedText className="min-w-0">{email}</TruncatedText>
          )}
        </span>
        <Button
          size="sm"
          shape="pill"
          variant={sent ? "ghost" : "default"}
          loading={state === "sending"}
          onClick={() => void onSend()}
        >
          {sent ? "Send again" : "Email me the link"}
        </Button>
      </div>
      {state === "error" ? (
        <p role="alert" className="mt-1.5 text-small text-destructive-text">
          The email didn&apos;t send. Try again.
        </p>
      ) : null}
    </div>
  );
}
