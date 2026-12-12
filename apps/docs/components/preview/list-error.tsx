"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { ListError } from "@/components/ui/list-error";

/** What did not load, and Retry; Retry shows its progress while the list loads again. */
export function listError(): ReactNode {
  const [retrying, setRetrying] = useState(false);
  return (
    <Wrapper>
      <ListError
        title="Couldn’t load the Inbox."
        retrying={retrying}
        onRetry={() => {
          setRetrying(true);
          setTimeout(() => setRetrying(false), 1500);
        }}
      />
    </Wrapper>
  );
}

/** With a line under the title, when there is something to add. */
export function listErrorDescription(): ReactNode {
  return (
    <Wrapper>
      <ListError
        title="Couldn’t load the customers."
        description="Check your connection, then try again."
        onRetry={() => {}}
      />
    </Wrapper>
  );
}

/** While the list loads again: Retry shows a spinner in place. */
export function listErrorRetrying(): ReactNode {
  return (
    <Wrapper>
      <ListError title="Couldn’t load the tasks." retrying onRetry={() => {}} />
    </Wrapper>
  );
}
