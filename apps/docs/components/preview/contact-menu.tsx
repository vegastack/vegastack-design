"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { ContactMenu } from "@/components/ui/contact-menu";

/** One number and one address: Call, WhatsApp, Email, then Copy for each. */
export function contactMenu(): ReactNode {
  return (
    <Wrapper>
      <ContactMenu
        phones={[{ e164: "+919876543210", homeCountry: "IN" }]}
        emails={[{ address: "vikram@abclighting.in" }]}
      />
    </Wrapper>
  );
}

/** Several numbers and addresses: a group per number, an Email per address. */
export function contactMenuSeveral(): ReactNode {
  return (
    <Wrapper>
      <ContactMenu
        phones={[
          { e164: "+919876543210", label: "Mobile", homeCountry: "IN" },
          {
            e164: "+912067452200",
            ext: "12",
            label: "Office",
            homeCountry: "IN",
          },
        ]}
        emails={[
          { address: "vikram@abclighting.in" },
          { address: "purchase@abclighting.in" },
        ]}
      />
    </Wrapper>
  );
}

/** Do not contact: only the Copy items; and off. */
export function contactMenuStates(): ReactNode {
  return (
    <Wrapper>
      <ContactMenu
        phones={[{ e164: "+919876543210", homeCountry: "IN" }]}
        emails={[{ address: "vikram@abclighting.in" }]}
        doNotContact
      />
      <ContactMenu emails={[{ address: "vikram@abclighting.in" }]} disabled />
    </Wrapper>
  );
}
