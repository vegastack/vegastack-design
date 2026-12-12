"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { AddressInput } from "@/components/ui/address-input";
import type { AddressValue } from "@/lib/contact-values";

function Demo(props: {
  initial?: AddressValue;
  disabled?: boolean;
  error?: string;
}) {
  const [value, setValue] = React.useState<AddressValue | undefined>(
    props.initial,
  );
  return (
    <AddressInput
      value={value}
      onChange={setValue}
      defaultCountry="IN"
      disabled={props.disabled}
      error={props.error}
      className="w-full max-w-md"
    />
  );
}

export function addressInput(): ReactNode {
  return (
    <Wrapper>
      <Demo />
    </Wrapper>
  );
}

export function addressInputStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <Demo
        initial={{
          lines: ["500 Congress Ave"],
          city: "Austin",
          state: "TX",
          postalCode: "78701",
          country: "US",
        }}
        disabled
      />
      <Demo
        initial={{ lines: [], city: "Pune", country: "IN" }}
        error="Add the street."
      />
    </Wrapper>
  );
}
