"use client";

import type { ReactNode } from "react";
import { Mail, MessageCircle, NotebookPen, Phone } from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/round-action` → auto-scanned.
import { RoundAction } from "@/components/ui/round-action";

/** What a person does most with a contact: links open the device's own app, Log opens a form. */
export function roundAction(): ReactNode {
  return (
    <Wrapper>
      <div className="flex gap-1">
        <RoundAction
          icon={<Phone aria-hidden />}
          label="Call"
          href="tel:+919822004410"
        />
        <RoundAction
          icon={<MessageCircle aria-hidden />}
          label="Message"
          href="https://wa.me/919822004410"
        />
        <RoundAction
          icon={<Mail aria-hidden />}
          label="Email"
          href="mailto:rohit@halohotels.in"
        />
        <RoundAction icon={<NotebookPen aria-hidden />} label="Log" />
      </div>
    </Wrapper>
  );
}

/** One that can't be used right now stays in its place. */
export function roundActionDisabled(): ReactNode {
  return (
    <Wrapper>
      <div className="flex gap-1">
        <RoundAction icon={<NotebookPen aria-hidden />} label="Log" />
        <RoundAction icon={<Mail aria-hidden />} label="Email" disabled />
      </div>
    </Wrapper>
  );
}
