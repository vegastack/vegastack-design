"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { EmailInput } from "@/components/ui/email-input";

function Demo(props: { initial?: string; disabled?: boolean; error?: string }) {
  const [value, setValue] = React.useState(props.initial ?? "");
  return (
    <EmailInput
      aria-label="Email"
      placeholder="name@company.com"
      value={value}
      onChange={setValue}
      disabled={props.disabled}
      error={props.error}
      className="w-full max-w-sm"
    />
  );
}

export function emailInput(): ReactNode {
  return (
    <Wrapper>
      <Demo />
    </Wrapper>
  );
}

export function emailInputStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <Demo initial="rao.vikram@studiox.in" disabled />
      <Demo initial="rao.vikram@" error="This isn't an email address." />
    </Wrapper>
  );
}
