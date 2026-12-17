"use client";

/**
 * `preview/get-app-01.tsx` — the docs live preview for the `get-app-01` registry block. Imports the
 * REAL block source; the store marks come in through `icons`, from `@vegastack/design/icons`.
 */

import type { ReactNode } from "react";
import { BrandIcon } from "@vegastack/design/icons";
import apple from "thesvg/apple";
import android from "thesvg/android";
import { GetApp } from "../../../../packages/ui/registry/blocks/get-app-01/components/get-app";
import { Wrapper } from "./wrapper";

/** The download page: Mac and Windows installers, iOS out, Android coming soon, and an install note. */
export function getApp01Demo(): ReactNode {
  return (
    <Wrapper className="block bg-background px-4 py-10">
      <GetApp
        webAddress="vegastack.com"
        qrValue="https://vegastack.com/get"
        links={{
          web: "#web",
          desktop: { mac: "#mac", windows: "#windows" },
          ios: "#ios",
        }}
        icons={{
          ios: <BrandIcon icon={apple} variant="mono" size="sm" />,
          android: <BrandIcon icon={android} variant="mono" size="sm" />,
        }}
      >
        Each installer's SHA-256 checksum is listed on its release page.
      </GetApp>
    </Wrapper>
  );
}
