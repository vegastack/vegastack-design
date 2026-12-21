// @vegastack download-01@0.183.0 sha256-SBXFBmrvwDW2h53K9PNNGgTrYpy6dyk//UslX/cZMsw=

"use client";

import * as React from "react";
import { Check, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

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
    <div data-slot="email-link" data-state={state}>
      <div className="flex min-h-8 min-w-0 items-center gap-2.5 text-sm">
        {sent ? (
          <span className="flex size-6 shrink-0 motion-pop-in items-center justify-center rounded-capsule bg-success text-success-foreground">
            <Check aria-hidden className="size-3.5" strokeWidth={3} />
          </span>
        ) : (
          <Mail aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        )}
        <span className="min-w-0 flex-1 wrap-anywhere" role="status">
          {sent ? (
            <>
              Sent to <span className="font-medium">{email}</span>
              <span className="text-muted-foreground"> · {hint}</span>
            </>
          ) : (
            email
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
