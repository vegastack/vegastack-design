// @vegastack domain-input@0.205.10 sha256-SCSVMRP1L39hfTKoqxgqckaIHh/b+w0TqUwgMyu+Xh4=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import {
  CONTACT_VALUE_MESSAGES,
  contactValueMessage,
  normaliseDomain,
  type DomainResult,
} from "@/lib/contact-values";

/* ---
`DomainInput` enters one domain. On blur and Enter it is checked with `normaliseDomain` — the
server's own check: a full URL is reduced in place to its bare host, without a message, and a
company's domain refuses free mail domains. A refusal shows its words under the field.
--- */

/** Props accepted by `DomainInput`. */
export interface DomainInputProps extends Omit<
  React.ComponentProps<typeof Input>,
  "value" | "onChange" | "type" | "onBlur"
> {
  /** The text. */
  value: string;
  /** Called with the text on every change, and with the bare domain when a URL is reduced. */
  onChange: (text: string) => void;
  /**
   * Called on blur and Enter with the check's result (an empty field is not checked).
   * @default undefined
   */
  onCommit?: (result: DomainResult) => void;
  /** A company's domain: free mail domains (gmail.com…) are refused. @default true */
  company?: boolean;
  /**
   * The host's message, which wins over the check's own words. `null` shows no message line; the
   * field is still marked invalid.
   * @default undefined
   */
  error?: string | null;
  /**
   * Content inside the field at its end, as an `InputGroupAddon align="inline-end"` (a
   * `MultiValueField` row's kind and primary state). @default undefined
   */
  end?: React.ReactNode;
}

/**
 * `DomainInput` — a domain; a pasted URL becomes its bare host, and a company's refuses free mail.
 *
 * @example
 * <DomainInput aria-label="Domain" value={domain} onChange={setDomain} onCommit={(r) => r.ok && save(r.domain)} />
 */
export function DomainInput({
  value,
  onChange,
  onCommit,
  company = true,
  error,
  end,
  className,
  onKeyDown,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: DomainInputProps) {
  const [refusal, setRefusal] = React.useState<string | null>(null);
  const messageId = React.useId();
  const commit = () => {
    if (value.trim() === "") {
      setRefusal(null);
      return;
    }
    const result = normaliseDomain(value, { company });
    if (result.ok) {
      setRefusal(null);
      if (result.domain !== value) onChange(result.domain);
    } else {
      const bare = normaliseDomain(value);
      setRefusal(
        contactValueMessage(CONTACT_VALUE_MESSAGES.domain[result.reason], {
          domain: bare.ok ? bare.domain : value.trim(),
        }),
      );
    }
    onCommit?.(result);
  };
  const message = error === undefined ? refusal : error;
  const Control = end ? InputGroupInput : Input;
  const wrap = (control: React.ReactNode) =>
    end ? (
      <InputGroup>
        {control}
        {end}
      </InputGroup>
    ) : (
      control
    );
  const invalid =
    Boolean(ariaInvalid) || Boolean(error) || refusal != null || undefined;
  return (
    <div
      data-slot="domain-input"
      className={cn("flex min-w-0 flex-col gap-1", className)}
    >
      {/* With `end` (a MultiValueField row's kind, R11) the field is an InputGroup with it inside. */}
      {wrap(
        <Control
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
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
            if (event.key === "Enter" && !event.nativeEvent.isComposing)
              commit();
          }}
        />,
      )}
      {message ? (
        <p id={messageId} className="text-xs text-destructive-text">
          {message}
        </p>
      ) : null}
    </div>
  );
}
