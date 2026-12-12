"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { ContactValue } from "@/components/ui/contact-value";

export function contactValue(): ReactNode {
  return (
    <Wrapper className="flex-col items-start">
      <ContactValue
        kind="phone"
        value={{ e164: "+919822041234" }}
        homeCountry="IN"
        label="Mobile"
        primary
      />
      <ContactValue
        kind="phone"
        value={{ e164: "+912067452200", ext: "14" }}
        homeCountry="IN"
        label="Work"
      />
      <ContactValue
        kind="phone"
        value={{ e164: "+971501234567" }}
        homeCountry="IN"
      />
      <ContactValue kind="email" value="rao.vikram@studiox.in" primary />
      <ContactValue kind="domain" value="abc.in" />
      <ContactValue kind="url" value="https://abc.in/projects/hotel-pune" />
      <ContactValue
        kind="address"
        value={{
          lines: ["12 MG Road", "Camp"],
          city: "Pune",
          state: "Maharashtra",
          postalCode: "411001",
          country: "IN",
        }}
      />
    </Wrapper>
  );
}

export function contactValueStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-start">
      <ContactValue
        kind="phone"
        value={{ e164: "+919822041234" }}
        homeCountry="IN"
        label="Mobile"
        doNotContact
      />
      <ContactValue
        kind="phone"
        value={{ e164: "020-6745-22" }}
        needsRepair={{ text: "020-6745-22", onRepair: () => {} }}
      />
    </Wrapper>
  );
}
