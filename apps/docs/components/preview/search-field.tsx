"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { SearchField } from "@/components/ui/search-field";

/** The bordered field: instant value, settled query, Escape clears. */
export function searchField(): ReactNode {
  const [query, setQuery] = useState("");
  return (
    <Wrapper className="flex-col items-stretch">
      <SearchField
        value={query}
        onValueChange={setQuery}
        placeholder="Search tasks"
        aria-label="Search tasks"
      />
    </Wrapper>
  );
}

/** Three sizes and three looks: the default field, the tonal capsule, the palette's input. */
export function searchFieldVariants(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <SearchField size="sm" placeholder="Filter" aria-label="Filter" />
      <SearchField variant="capsule" placeholder="Search" aria-label="Search" />
      <SearchField
        variant="capsule"
        size="lg"
        placeholder="Search tasks, recordings, Library and Sales"
        aria-label="Search everything"
      />
      <div className="rounded-card border border-border bg-popover">
        <SearchField
          variant="command"
          size="lg"
          placeholder="Search or ask"
          aria-label="Search or ask"
        />
      </div>
    </Wrapper>
  );
}
