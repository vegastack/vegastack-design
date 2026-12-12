"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { PhoneInput, type PhoneInputValue } from "@/components/ui/phone-input";
import { Skeleton } from "@/components/ui/skeleton";

function Demo({
  initial = { text: "" },
  ...props
}: {
  initial?: PhoneInputValue;
  disabled?: boolean;
  error?: string;
}) {
  const [value, setValue] = React.useState<PhoneInputValue>(initial);
  return (
    <PhoneInput
      value={value}
      onChange={setValue}
      defaultCountry="IN"
      recentCountries={["AE", "GB"]}
      className="w-full max-w-sm"
      {...props}
    />
  );
}

export function phoneInput(): ReactNode {
  return (
    <Wrapper>
      <Demo />
    </Wrapper>
  );
}

export function phoneInputStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <Demo initial={{ text: "098220 41234", country: "IN" }} disabled />
      <Demo
        initial={{ text: "12", country: "IN" }}
        error="This number is too short for India."
      />
      <Skeleton className="h-8 w-full max-w-sm" />
    </Wrapper>
  );
}
