"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { OneTimeCodeInput } from "@/components/ui/one-time-code-input";

/** In a field: label, help, and an answer once the last digit is in. */
export function oneTimeCodeInput(): ReactNode {
  const [code, setCode] = React.useState("");
  const [done, setDone] = React.useState(false);
  return (
    <Wrapper>
      <Field width="md">
        <FieldLabel>Code from your app</FieldLabel>
        <OneTimeCodeInput
          name="code"
          value={code}
          onValueChange={(next) => {
            setCode(next);
            setDone(false);
          }}
          onComplete={() => setDone(true)}
        />
        <FieldDescription>
          {done ? "Checking…" : "It changes every 30 seconds."}
        </FieldDescription>
      </Field>
    </Wrapper>
  );
}

/** A code that was refused, part of one, and one that can't be changed. */
export function oneTimeCodeInputStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-center gap-8">
      <Field data-invalid width="md">
        <FieldLabel>Code from your app</FieldLabel>
        <OneTimeCodeInput defaultValue="402913" />
        <FieldError>That code isn&apos;t right. Try the newest one.</FieldError>
      </Field>
      <Field width="md">
        <FieldLabel>Code from your email</FieldLabel>
        <OneTimeCodeInput defaultValue="4029" />
      </Field>
      <Field width="md">
        <FieldLabel>Code from your email</FieldLabel>
        <OneTimeCodeInput defaultValue="402913" disabled />
      </Field>
    </Wrapper>
  );
}

/** Four and eight digits. */
export function oneTimeCodeInputLengths(): ReactNode {
  return (
    <Wrapper className="flex-col items-center gap-8">
      <Field width="md">
        <FieldLabel>Four digits</FieldLabel>
        <OneTimeCodeInput length={4} defaultValue="40" />
      </Field>
      <Field width="md">
        <FieldLabel>Eight digits</FieldLabel>
        <OneTimeCodeInput length={8} defaultValue="40291" />
      </Field>
    </Wrapper>
  );
}
