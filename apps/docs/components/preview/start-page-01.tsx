"use client";

/**
 * `preview/make-01.tsx` — the docs live preview for the `make-01` registry block. Imports the REAL
 * block source (a cross-package relative import, not a copy).
 */

import type { ReactNode } from "react";
import Make01Page from "../../../../packages/ui/registry/blocks/start-page-01/page";
import { Wrapper } from "./wrapper";

/** The Make start page: the hero over "Start from a template". */
export function startPage01Demo(): ReactNode {
  return (
    <Wrapper className="block bg-background p-0">
      <Make01Page />
    </Wrapper>
  );
}
