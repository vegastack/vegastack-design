"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { VegaStackMark } from "@/components/ui/vegastack-mark";

/** The V, in the ink around it, at each size. */
export function vegastackMark(): ReactNode {
  return (
    <Wrapper className="gap-6">
      <VegaStackMark size="sm" />
      <VegaStackMark />
      <VegaStackMark size="lg" />
      <VegaStackMark size="xl" label="VegaStack" />
    </Wrapper>
  );
}

/** The wordmark: the V with "VegaStack". */
export function vegastackMarkWordmark(): ReactNode {
  return (
    <Wrapper className="flex-col gap-6">
      <VegaStackMark variant="wordmark" label="VegaStack" />
      <VegaStackMark variant="wordmark" size="lg" label="VegaStack" />
      <span className="text-muted-foreground">
        <VegaStackMark variant="wordmark" size="sm" label="VegaStack" />
      </span>
    </Wrapper>
  );
}

/** A quiet arrival, once (a splash, sign-in). Replay to see it again. */
export function vegastackMarkAnimated(): ReactNode {
  const [key, setKey] = useState(0);
  return (
    <Wrapper className="flex-col gap-4">
      <VegaStackMark key={key} size="xl" label="VegaStack" animated />
      <Button variant="ghost" size="sm" onClick={() => setKey((k) => k + 1)}>
        Replay
      </Button>
    </Wrapper>
  );
}
