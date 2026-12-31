"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { DayLine, NewLine } from "@/components/ui/day-line";
import { ThreadMessage } from "@/components/ui/thread-message";

const DAY = 86_400_000;

/** One day line per day, at the day's first message: Today, Yesterday, then the date. */
export function dayLine(): ReactNode {
  return (
    <Wrapper className="items-start bg-background">
      <div className="thread-rhythm w-full max-w-180">
        <DayLine date={Date.now() - 3 * DAY} />
        <ThreadMessage text="Send me the Halo snag list." />
        <DayLine date={Date.now() - DAY} />
        <ThreadMessage text="Any news from Rohit?" />
        <DayLine date={Date.now()} time="09:18" />
        <ThreadMessage text="Draft the follow-up." />
      </div>
    </Wrapper>
  );
}

/** `rule`: a record's Activity names its days in the middle of a hairline. */
export function dayLineRule(): ReactNode {
  return (
    <Wrapper className="items-start bg-background">
      <div className="flex w-full max-w-180 flex-col gap-7">
        <DayLine rule date={Date.now() - 2 * DAY} />
        <DayLine rule date={Date.now() - DAY} />
        <NewLine date={Date.now()} />
      </div>
    </Wrapper>
  );
}

/** New since you left: on its own, and replacing the day line it lands on ("New · Today"). */
export function dayLineNew(): ReactNode {
  return (
    <Wrapper className="items-start bg-background">
      <div className="thread-rhythm w-full max-w-180">
        <ThreadMessage text="Is the 12% discount safe?" />
        <NewLine />
        <ThreadMessage text="Also check line 7." />
        <NewLine date={Date.now()} />
        <ThreadMessage text="And post it in #sales-quotes." />
      </div>
    </Wrapper>
  );
}
