"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/work-log` (dogfoods the registry).
import {
  ErrorRow,
  StepError,
  StepRow,
  StreamText,
  WorkLog,
  type ChatPart,
} from "@/components/ui/work-log";
import { FileText } from "lucide-react";
import {
  InlineChip,
  InlineChipProvider,
  type InlineChipResolver,
} from "@/components/ui/inline-chip";

/* The design's run (screens/thread.tsx, s-thread-working): approve the Halo discount. Every word is
   the server's (`providerMetadata.vegastack`); the record is a plain InlineChip. */
const tool = (
  id: string,
  state: string,
  vegastack: Record<string, unknown>,
  extra: Record<string, unknown> = {},
): ChatPart => ({
  type: "dynamic-tool",
  toolName: id,
  toolCallId: id,
  state,
  callProviderMetadata: { vegastack },
  ...extra,
});

const RUN = (live: number, failAt?: number): ChatPart[] =>
  [
    tool("a1", "output-available", {
      kind: "search",
      live: "Searching for",
      verb: "Searched for",
      record: { kind: "quote", label: "Halo quote Q-212", id: "q-212" },
    }),
    tool("a2", "output-available", {
      kind: "read",
      live: "Reading",
      verb: "Read",
      record: { kind: "sheet", label: "Price list v7", id: "price-list-v7" },
    }),
    tool("a3", "output-available", {
      kind: "check",
      live: "Checking the margin",
      verb: "Checked the margin",
      meta: "21% · floor 18%",
    }),
    tool(
      "a4",
      failAt === 3 ? "output-error" : "output-available",
      {
        kind: "update",
        live: "Updating",
        verb: failAt === 3 ? "Couldn't update" : "Updated",
        record: { kind: "quote", label: "Q-212", id: "q-212" },
        meta: "discount 12%",
      },
      failAt === 3
        ? {
            errorText:
              "Q-212 is open in Priya's edit, so it's locked. Try again once she closes it.",
          }
        : {},
    ),
    tool("a5", "output-available", {
      kind: "draft",
      live: "Drafting email to",
      verb: "Drafted email to",
      record: { kind: "user", label: "Priya Nair", id: "priya" },
    }),
  ]
    .slice(0, live)
    .map((part, index) =>
      failAt == null && index === live - 1 && live < 5
        ? { ...part, state: "input-available" }
        : part,
    );

const DRAFT = (
  <div className="rounded-item border border-thread-hairline px-3 py-2 text-small">
    <div className="font-medium">Halo discount approved</div>
    <div className="text-muted-foreground">
      Hi Priya, I approved the 12% on Q-212; margin stays at 21%…
    </div>
  </div>
);

const ANSWER: ReactNode[] = [
  ..."Done. The margin on".split(" "),
  <InlineChip key="q" kind="quote" label="Q-212" targetId="q-212" />,
  ..."stays at 21% after the 12% discount, above the 18% floor, so I approved it. I drafted a note to".split(
    " ",
  ),
  <InlineChip key="p" kind="user" label="Priya Nair" targetId="priya" />,
  ..."with the new total; it's below, ready for you to send.".split(" "),
];

const SUMMARY = "Read 2 records, updated 1 quote, drafted 1 email";
const nine = () => Date.now() - 9_400;

/** The host's kinds: a quote and a sheet read as documents; Priya is a person. */
const RESOLVER: InlineChipResolver = {
  kinds: {
    quote: { icon: <FileText />, noun: "Quote" },
    sheet: { icon: <FileText />, noun: "Sheet" },
  },
  person: (id) => (id === "priya" ? { name: "Priya Nair" } : null),
};

function Frame({ children }: { children: ReactNode }) {
  return (
    <InlineChipProvider value={RESOLVER}>
      <Wrapper className="items-start justify-start bg-background">
        <div className="flex w-full max-w-170 flex-col gap-2 text-chat">
          {children}
        </div>
      </Wrapper>
    </InlineChipProvider>
  );
}

/** Working: the ring, the live step, the timer and the steps, open. */
export function workLog(): ReactNode {
  return (
    <Frame>
      <WorkLog parts={RUN(4)} startedAt={nine()} agentName="Quote check" />
    </Frame>
  );
}

/** Starting: no step yet and under 5 s, so no timer. */
export function workLogStarting(): ReactNode {
  return (
    <Frame>
      <WorkLog parts={[]} live startedAt={Date.now()} />
    </Frame>
  );
}

/** Needs you: the amber ring, the timer held. */
export function workLogWaiting(): ReactNode {
  return (
    <Frame>
      <WorkLog
        parts={[
          ...RUN(3, -1),
          tool("a4", "approval-requested", {
            kind: "update",
            live: "Updating",
            verb: "Updated",
            record: { kind: "quote", label: "Q-212", id: "q-212" },
          }),
        ]}
        startedAt={nine()}
      />
    </Frame>
  );
}

/** 45 seconds with no news: a line says who waits on what, with Stop and Keep waiting. */
export function workLogStuck(): ReactNode {
  return (
    <Frame>
      <WorkLog
        parts={RUN(3)}
        startedAt={Date.now() - 95_000}
        lastEventAt={new Date(Date.now() - 52_000).toISOString()}
        waitingOn="Xero"
        agentName="Scout"
        onStop={() => {}}
        onKeepWaiting={() => {}}
      />
    </Frame>
  );
}

/** A step didn't finish: the red dot, its error unfolded with Try again. */
export function workLogFailed(): ReactNode {
  return (
    <Frame>
      <WorkLog
        parts={RUN(4, 3)}
        live={false}
        open
        summary="Read 2 records, couldn't update Q-212"
        workedMs={9_000}
        onRetryStep={() => {}}
      />
      <p>
        Q-212 is locked while Priya edits it, so I haven&apos;t approved the
        discount yet. Try again once she&apos;s done, or tell me to wait for
        her.
      </p>
    </Frame>
  );
}

/** The answer streaming: the header settled, the last words still soft. */
export function workLogStreaming(): ReactNode {
  return (
    <Frame>
      <WorkLog
        parts={RUN(5)}
        live={false}
        summary={SUMMARY}
        workedMs={14_000}
      />
      <StreamText streaming>{ANSWER.slice(0, 24)}</StreamText>
    </Frame>
  );
}

function Finished({ initial }: { initial: boolean }) {
  const [open, setOpen] = useState(initial);
  return (
    <Frame>
      <WorkLog
        parts={RUN(5)}
        live={false}
        summary={SUMMARY}
        workedMs={14_000}
        open={open}
        onOpenChange={setOpen}
        renderResult={(part) => (part.toolCallId === "a5" ? DRAFT : null)}
      />
      <StreamText>{ANSWER}</StreamText>
    </Frame>
  );
}

/** Finished and folded: the past-tense summary and the answer. */
export function workLogFolded(): ReactNode {
  return <Finished initial={false} />;
}

/** Finished and unfolded: every step past tense, the draft's step with its ⌄. */
export function workLogUnfolded(): ReactNode {
  return <Finished initial />;
}

/** The parts on their own: a step row and a step's error. */
export function workLogParts(): ReactNode {
  return (
    <Frame>
      <StepRow
        step={{
          id: "a3",
          kind: "check",
          text: { live: "Checking the margin", past: "Checked the margin" },
          status: "done",
          result: "21% · floor 18%",
        }}
      />
      <StepError onRetry={() => {}}>
        Q-212 is open in Priya&apos;s edit, so it&apos;s locked.
      </StepError>
      <ErrorRow
        words="Couldn't finish: Google refused the slide update."
        changed="Nothing else was changed."
        action={{ label: "Try this step again", onClick: () => {} }}
      />
    </Frame>
  );
}
