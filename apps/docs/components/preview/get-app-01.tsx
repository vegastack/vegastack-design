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

/** The download page, with the App Store and Play marks on the phone buttons. */
export function getApp01Demo(): ReactNode {
  return (
    <Wrapper className="block bg-background px-4 py-10">
      <GetApp
        webAddress="app.vegastack.com"
        qrValue="https://vegastack.com/get"
        links={{ web: "#web", mac: "#mac", ios: "#ios", android: "#android" }}
        icons={{
          ios: <BrandIcon icon={apple} variant="mono" size="sm" />,
          android: <BrandIcon icon={android} variant="mono" size="sm" />,
        }}
      />
    </Wrapper>
  );
}
