// @vegastack one-time-code-input@0.249.0 sha256-+fNd4irHtV3FL8cx2L+QfXMoJzLC04ob6C2XEyRqIt8=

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
field with one label. Six boxes stand apart, three and three, across the field's width. In a `Field` it
takes the label, the description and the error; an invalid field colours every box, and a code
refused gives the boxes a small shake (none under reduced motion).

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
  /**
   * Called when the last digit is in, typed, pasted or filled in: the place to submit. Again for a
   * corrected code, once each time the code is filled in. @default undefined
   */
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
  onPasteCapture,
  className,
  ref,
  ...props
}: OneTimeCodeInputProps) {
  const [own, setOwn] = React.useState(defaultValue);
  const value = controlled ?? own;
  const named = useServerLabel(props);
  // The library completes only a code that was short before, so one put over a full code never does.
  const completed = React.useRef<string | null>(null);
  const complete = React.useRef(onComplete);
  const shown = React.useRef(value);
  React.useLayoutEffect(() => {
    complete.current = onComplete;
  });
  React.useEffect(() => {
    // What it opens with was not entered.
    if (value === shown.current) return;
    shown.current = value;
    // A shortened code starts over: typed in full again, the same one can be tried again.
    if (value.length < length) completed.current = null;
    if (value.length !== length || value === completed.current) return;
    completed.current = value;
    complete.current?.(value);
  }, [length, value]);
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
        <ShakeOnInvalid
          invalid={
            control["aria-invalid"] != null &&
            String(control["aria-invalid"]) !== "false"
          }
        >
          <InputOTP
            {...(control as object)}
            data-slot="one-time-code-input"
            maxLength={length}
            value={value}
            onChange={(next: string) => {
              setOwn(next);
              onValueChange?.(next);
            }}
            onPasteCapture={(event: React.ClipboardEvent<HTMLInputElement>) => {
              // A whole code replaces what is there, wherever the caret stands.
              const pasted = digitsOf(
                event.clipboardData.getData("text/plain"),
              );
              if (pasted.length >= length) event.currentTarget.select();
              onPasteCapture?.(event);
            }}
            pattern={REGEXP_ONLY_DIGITS}
            pasteTransformer={digitsOf}
            containerClassName={cn("w-full gap-4.5", className)}
          >
            {groups.map((slots) => (
              <InputOTPGroup key={slots[0]} className="min-w-0 flex-1 gap-2">
                {slots.map((index) => (
                  <InputOTPSlot
                    key={index}
                    index={index}
                    aria-invalid={control["aria-invalid"]}
                    className="size-auto h-13.5 min-w-0 flex-1 rounded-control border text-2xl font-medium tabular-nums"
                  />
                ))}
              </InputOTPGroup>
            ))}
          </InputOTP>
        </ShakeOnInvalid>
      )}
    />
  );
}

/** The boxes, given a small shake each time the field turns invalid: a code was refused. */
function ShakeOnInvalid({
  invalid,
  children,
}: {
  invalid: boolean;
  children: React.ReactNode;
}) {
  const [shaking, setShaking] = React.useState(false);
  const was = React.useRef(invalid);
  React.useEffect(() => {
    if (invalid && !was.current) setShaking(true);
    was.current = invalid;
  }, [invalid]);
  return (
    <div
      data-slot="one-time-code-boxes"
      className={cn("w-full", shaking && "motion-shake")}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) setShaking(false);
      }}
    >
      {children}
    </div>
  );
}
