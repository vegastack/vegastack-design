"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { NotebookText, Table2, Upload } from "lucide-react";
import { Wrapper } from "./wrapper";
import {
  HeroBand,
  HeroBandInput,
  HeroBandSkeleton,
  type HeroBandKind,
} from "@/components/ui/hero-band";

const KINDS: HeroBandKind[] = [
  { value: "page", label: "Page", icon: <NotebookText /> },
  { value: "table", label: "Table", icon: <Table2 />, tone: "cyan" },
  { value: "upload", label: "Upload", icon: <Upload />, tone: "blue" },
];
const EXAMPLES = [
  "Find “Price list v7”",
  "Write the Halo site visit checklist",
  "Draft notes for Friday's Kestrel call",
];

function LibraryBand({ initial = "" }: { initial?: string }) {
  const [query, setQuery] = React.useState(initial);
  const [kind, setKind] = React.useState<string | null>("page");
  return (
    <>
      <HeroBand
        title="What are you working on?"
        searching={query !== ""}
        input={
          <HeroBandInput
            aria-label="Find or make something in the Library"
            value={query}
            onValueChange={setQuery}
            examples={EXAMPLES}
            kinds={KINDS}
            kind={kind}
            onKindChange={setKind}
          />
        }
      />
      <p className="pt-6 text-sm text-muted-foreground">
        {query ? `Results for “${query}” start here.` : "Recent starts here."}
      </p>
    </>
  );
}

/** Library's opening: type in the field and nothing under the band moves. */
export function heroBand(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <LibraryBand />
    </Wrapper>
  );
}

/** While searching: the drawing fades, the ground holds still, the height stays. */
export function heroBandSearching(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <LibraryBand initial="price" />
    </Wrapper>
  );
}

/** Loading. */
export function heroBandLoading(): ReactNode {
  return (
    <Wrapper className="block bg-background p-4 sm:p-6">
      <HeroBandSkeleton />
    </Wrapper>
  );
}
