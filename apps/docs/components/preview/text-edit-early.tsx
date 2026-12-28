"use client";

import { useState, type ReactNode } from "react";
import { TextEdit } from "@/components/ui/text-edit";
import { Wrapper } from "./wrapper";

/**
 * Rendered on the server: the text shows before its code is here. Until the part is live the
 * pointer shows progress and a press greys the words; once live, the caret stands where it was
 * pressed. Nothing typed before that goes into the page.
 */
export function textEditFromServer(): ReactNode {
  const [value, setValue] = useState(
    "The amber lamps hang above the desk near the violet wall and stay there.",
  );
  return (
    <Wrapper className="flex-col items-stretch gap-2">
      <TextEdit
        format="markdown"
        aria-label="Description"
        value={value}
        onValueChange={setValue}
      />
      <p className="text-xs text-muted-foreground" data-testid="saved-value">
        {value}
      </p>
    </Wrapper>
  );
}
