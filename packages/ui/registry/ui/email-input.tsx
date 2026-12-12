// @vegastack email-input@0.164.0 sha256-okzW5FiR91w1lcgYuWrHGt3SzWUS3FBI/7wGr/iEA0M=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Input } from "@/components/ui/input";
import {
  CONTACT_VALUE_MESSAGES,
  normaliseEmail,
  type EmailResult,
} from "@/lib/contact-values";

/* ---
`EmailInput` enters one email address. On blur and Enter it is checked with `normaliseEmail` —
the server's own check, the HTML rule for an email address with a dot in its domain — and a
refusal shows its words under the field. The text stays as entered; the lower-case form is the
host's to store from `onCommit`.
--- */

/** Props accepted by `EmailInput`. */
export interface EmailInputProps extends Omit<
  React.ComponentProps<typeof Input>,
  "value" | "onChange" | "type" | "onBlur"
> {
  /** The text. */
  value: string;
  /** Called with the text on every change. */
  onChange: (text: string) => void;
  /**
   * Called on blur and Enter with the check's result (an empty field is not checked).
   * @default undefined
   */
  onCommit?: (result: EmailResult) => void;
  /**
   * The host's message, which wins over the check's own words. `null` shows no message line; the
   * field is still marked invalid.
   * @default undefined
   */
  error?: string | null;
}

/**
 * `EmailInput` — an email address, checked on blur and Enter.
 *
 * @example
 * <EmailInput aria-label="Email" value={email} onChange={setEmail} onCommit={(r) => r.ok && save(r.value)} />
 */
export function EmailInput({
  value,
  onChange,
  onCommit,
  error,
  className,
  onKeyDown,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: EmailInputProps) {
  const [refusal, setRefusal] = React.useState<string | null>(null);
  const messageId = React.useId();
  const commit = () => {
    if (value.trim() === "") {
      setRefusal(null);
      return;
    }
    const result = normaliseEmail(value);
    setRefusal(result.ok ? null : CONTACT_VALUE_MESSAGES.email.invalid);
    onCommit?.(result);
  };
  const message = error === undefined ? refusal : error;
  const invalid =
    Boolean(ariaInvalid) || Boolean(error) || refusal != null || undefined;
  return (
    <div
      data-slot="email-input"
      className={cn("flex min-w-0 flex-col gap-1", className)}
    >
      <Input
        type="email"
        autoComplete="email"
        {...props}
        value={value}
        aria-invalid={invalid}
        aria-describedby={
          [describedBy, message ? messageId : undefined]
            .filter(Boolean)
            .join(" ") || undefined
        }
        onChange={(event) => {
          setRefusal(null);
          onChange(event.target.value);
        }}
        onBlur={commit}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key === "Enter" && !event.nativeEvent.isComposing) commit();
        }}
      />
      {message ? (
        <p id={messageId} className="text-xs text-destructive-text">
          {message}
        </p>
      ) : null}
    </div>
  );
}
