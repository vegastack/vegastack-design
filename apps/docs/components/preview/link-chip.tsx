"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { LinkChip } from "@/components/ui/link-chip";

/* The docs site has no favicon route of its own: its previews ask a public favicon service. */
const icon = (host: string) =>
  `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;

export function linkChip(): ReactNode {
  return (
    <Wrapper>
      <p className="max-w-prose text-sm">
        The test method is in{" "}
        <LinkChip
          href="https://www.ies.org/standards/lm-79"
          title="IES LM-79-24"
          icon={icon("ies.org")}
        />
        , and the label rules in{" "}
        <LinkChip
          href="https://www.energystar.gov/products/light_bulbs"
          icon={icon("energystar.gov")}
        />
        .
      </p>
    </Wrapper>
  );
}

/** With a title, without one (the site stands in), and an icon that fails (a globe). */
export function linkChipStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-start gap-2 text-sm">
      <LinkChip
        href="https://github.com/vegastack"
        title="VegaStack on GitHub"
        icon={icon("github.com")}
      />
      <LinkChip href="https://linear.app/changelog" icon={icon("linear.app")} />
      <LinkChip
        href="https://example.invalid/page"
        title="A page with no icon"
        icon="https://example.invalid/favicon.ico"
      />
    </Wrapper>
  );
}
