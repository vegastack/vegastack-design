"use client";

/**
 * `preview/feature-intro-01.tsx` — the docs live preview for the `feature-intro-01` registry block.
 * Imports the REAL block source (a cross-package relative import, not a copy).
 */

import type { ReactNode } from "react";
import FeatureIntro01Page from "../../../../packages/ui/registry/blocks/feature-intro-01/page";
import { Wrapper } from "./wrapper";

/** Library's first visit: one centred block. */
export function featureIntro01Demo(): ReactNode {
  return (
    <Wrapper className="block bg-background p-0">
      <FeatureIntro01Page />
    </Wrapper>
  );
}
