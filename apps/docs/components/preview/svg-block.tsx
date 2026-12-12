"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { MarkdownView } from "@/components/ui/markdown-view";
import { SvgImage, svgBlockView } from "@/components/ui/svg-block";

const SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 120" width="240" height="120"><title>Lobby lighting zones</title><rect x="4" y="4" width="232" height="112" rx="8" fill="none" stroke="gray" stroke-width="2"/><circle cx="60" cy="60" r="24" fill="gold"/><circle cx="120" cy="60" r="24" fill="gold"/><circle cx="180" cy="60" r="24" fill="gold"/></svg>`;

/** An svg fence in a reply, drawn as a picture with the block's own frame. */
export function svgBlock(): ReactNode {
  return (
    <Wrapper className="items-start">
      <div className="w-full max-w-160">
        <MarkdownView blockViews={{ svg: svgBlockView }}>
          {"The three zones over the lobby:\n\n```svg\n" + SVG + "\n```"}
        </MarkdownView>
      </div>
    </Wrapper>
  );
}

/** An SVG that does not decode says so in place. */
export function svgBlockError(): ReactNode {
  return (
    <Wrapper>
      <SvgImage source="<svg" />
    </Wrapper>
  );
}
