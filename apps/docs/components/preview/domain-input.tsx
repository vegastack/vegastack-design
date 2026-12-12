"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { DomainInput } from "@/components/ui/domain-input";

function Demo(props: { initial?: string; disabled?: boolean; error?: string }) {
  const [value, setValue] = React.useState(props.initial ?? "");
  return (
    <DomainInput
      aria-label="Domain"
      placeholder="company.com"
      value={value}
      onChange={setValue}
      disabled={props.disabled}
      error={props.error}
      className="w-full max-w-sm"
    />
  );
}

export function domainInput(): ReactNode {
  return (
    <Wrapper>
      <Demo />
    </Wrapper>
  );
}

export function domainInputStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <Demo initial="abc.in" disabled />
      <Demo
        initial="gmail.com"
        error="gmail.com is a free mail domain, so it can't identify a company."
      />
    </Wrapper>
  );
}
