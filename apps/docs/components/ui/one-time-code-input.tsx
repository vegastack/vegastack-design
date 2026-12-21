// @vegastack one-time-code-input@0.183.0 sha256-GoWu3E/1egkiWYixzJbCTlfFnIf4wWMA28zbu2JqwVQ=

"use client";

import * as React from "react";
import { Field as FieldPrimitive } from "@base-ui/react/field";
import { cn } from "@vegastack/design";
import { REGEXP_ONLY_DIGITS } from "input-otp";

import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useServerLabel } from "@/lib/server-label";

/* ---
`OneTimeCodeInput` is the field for a code someone was sent, or reads off their phone: two-factor
sign-in, an email check. It is `InputOTP` set up once: digits only, in threes, one real input under
the boxes. So the phone's keyboard offers the code from the message (`one-time-code`), "123 456" or
"Your code is 123-456" pastes as six digits, Tab passes it in one step, and a screen reader hears one
field with one label. In a `Field` it takes the label, the description and the error; an invalid field
colours every box.

A code with letters in it (a backup code) is an `Input`.
--- */

/** Props accepted by `OneTimeCodeInput`. */
export interface OneTimeCodeInputProps extends Omit<
  React.ComponentPropsWithRef<"input">,
  | "value"
  | "defaultValue"
  | "onChange"
  | "type"
  | "size"
  | "maxLength"
  | "pattern"
  | "children"
> {
  /** How many digits. @default 6 */
  length?: number;
  /** What is typed so far (controlled). @default undefined */
  value?: string;
  /** What it starts with, when it keeps its own value. @default "" */
  defaultValue?: string;
  /** Called on every change with the digits so far. @default undefined */
  onValueChange?: (value: string) => void;
  /** Called once the last digit is in, typed, pasted or filled in: the place to submit. @default undefined */
  onComplete?: (value: string) => void;
}

/** A pasted code, whatever stands around its digits. */
const digitsOf = (text: string) => text.replace(/\D/g, "");

/**
 * `OneTimeCodeInput` — six boxes over one input: paste, autofill and one label, with an error state
 * from its `Field`.
 *
 * @example
 * <Field data-invalid={error ? true : undefined}>
 *   <FieldLabel>Code from your app</FieldLabel>
 *   <OneTimeCodeInput name="code" autoFocus value={code} onValueChange={setCode} onComplete={verify} />
 *   <FieldError>{error}</FieldError>
 * </Field>
 */
export function OneTimeCodeInput({
  length = 6,
  value: controlled,
  defaultValue = "",
  onValueChange,
  onComplete,
  className,
  ref,
  ...props
}: OneTimeCodeInputProps) {
  const [own, setOwn] = React.useState(defaultValue);
  const value = controlled ?? own;
  const named = useServerLabel(props);
  // Six and eight read as two halves, as the message and the app write them.
  const half = length >= 6 && length % 2 === 0 ? length / 2 : length;
  const groups = Array.from({ length: length / half }, (_, g) =>
    Array.from({ length: half }, (_, i) => g * half + i),
  );
  return (
    <FieldPrimitive.Control
      {...named}
      {...props}
      ref={ref}
      value={value}
      // The Field gives the input its id, label, description and error; the code library owns the text.
      render={({ onChange: _onChange, defaultValue: _own, ...control }) => (
        <InputOTP
          {...(control as object)}
          data-slot="one-time-code-input"
          maxLength={length}
          value={value}
          onChange={(next: string) => {
            setOwn(next);
            onValueChange?.(next);
          }}
          onComplete={onComplete}
          pattern={REGEXP_ONLY_DIGITS}
          pasteTransformer={digitsOf}
          containerClassName={cn("w-full gap-3", className)}
        >
          {groups.map((slots) => (
            <InputOTPGroup key={slots[0]} className="min-w-0 flex-1 max-w-36">
              {slots.map((index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  aria-invalid={control["aria-invalid"]}
                  className="size-auto h-11 min-w-0 flex-1 text-base tabular-nums"
                />
              ))}
            </InputOTPGroup>
          ))}
        </InputOTP>
      )}
    />
  );
}
