"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { ListError } from "@/components/ui/list-error";

function useRetry() {
  const [retrying, setRetrying] = useState(false);
  return {
    retrying,
    onRetry: () => {
      setRetrying(true);
      setTimeout(() => setRetrying(false), 1500);
    },
  };
}

/** Where a list's rows would be: what did not load, and Try again. */
export function listError(): ReactNode {
  const retry = useRetry();
  return (
    <Wrapper>
      <ListError things="the Inbox" {...retry} />
    </Wrapper>
  );
}

/** The three sizes: one line in a section, where the rows would be, the whole view. */
export function listErrorSizes(): ReactNode {
  const retry = useRetry();
  return (
    <Wrapper className="flex-col items-stretch gap-8">
      <div className="rounded-card bg-surface p-4">
        <ListError size="inline" things="members" {...retry} />
      </div>
      <ListError size="section" things="tasks" {...retry} />
      <ListError
        size="page"
        things="this project"
        description="Check your connection, then try again."
        {...retry}
      />
    </Wrapper>
  );
}

/** While it loads again: Try again shows a spinner in place. */
export function listErrorRetrying(): ReactNode {
  return (
    <Wrapper>
      <ListError things="the customers" retrying onRetry={() => {}} />
    </Wrapper>
  );
}
