"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { ProjectRing } from "@/components/ui/project-ring";

/** Progress in the project's hue: empty, under way, paused, done. */
export function projectRing(): ReactNode {
  return (
    <Wrapper>
      <ProjectRing done={0} total={0} hue="blue" size={24} />
      <ProjectRing done={4} total={12} hue="purple" size={24} />
      <ProjectRing done={7} total={10} hue="orange" size={24} />
      <ProjectRing done={0} total={6} hue="pink" size={24} paused />
      <ProjectRing done={12} total={12} hue="green" size={24} />
    </Wrapper>
  );
}

/** 16 in running text, 20 in a row, 36 on a phone row. */
export function projectRingSizes(): ReactNode {
  return (
    <Wrapper className="items-end">
      {[14, 16, 20, 24, 36].map((size) => (
        <ProjectRing key={size} done={7} total={10} hue="orange" size={size} />
      ))}
    </Wrapper>
  );
}
