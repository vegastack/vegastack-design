"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { CheckInMic, type CheckInMicProps } from "@/components/ui/check-in-mic";

const WORDS = [
  "Met Rao at the Pune site,",
  "he wants samples of the 24 watt downlight by Monday.",
  "Shah called,",
  "ABC approved the quote.",
];

/**
 * A check-in, spoken: tap the mic, the words arrive above it (settled, then the unsettled ones in
 * muted italic) with the time under it; tap again to stop and send.
 */
export function checkInMic(): ReactNode {
  const [state, setState] = useState<CheckInMicProps["state"]>("idle");
  const [elapsed, setElapsed] = useState(0);
  const [level, setLevel] = useState(0);
  const [heard, setHeard] = useState(0);
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    if (state !== "listening") return;
    const start = Date.now();
    const id = setInterval(() => {
      const ms = Date.now() - start;
      const t = ms / 1000;
      setElapsed(ms);
      // Two seconds of speech, then a second of silence.
      setLevel(
        t % 3 < 2
          ? 0.35 + 0.65 * Math.abs(Math.sin(t * 5.3) * Math.cos(t * 1.7))
          : 0,
      );
      setHeard(Math.min(WORDS.length, Math.floor(t / 1.5)));
    }, 120);
    return () => clearInterval(id);
  }, [state]);
  const settled = WORDS.slice(0, Math.max(0, heard - 1)).join(" ");
  const interim = heard > 0 ? WORDS[heard - 1] : undefined;
  return (
    <Wrapper>
      <div className="flex w-full max-w-xl flex-col items-center gap-3">
        <CheckInMic
          state={state}
          level={level}
          elapsedMs={elapsed}
          settled={settled}
          interim={interim}
          onToggle={() => {
            if (state === "idle") {
              setTyping(false);
              setHeard(0);
              setElapsed(0);
              setState("connecting");
              setTimeout(() => setState("listening"), 600);
            } else if (state === "listening") {
              setState("stopping");
              setTimeout(() => setState("idle"), 800);
            }
          }}
          onKeyboard={() => setTyping(true)}
        />
        {typing ? (
          <p className="text-xs text-muted-foreground">
            The host opens the text box here.
          </p>
        ) : null}
      </div>
    </Wrapper>
  );
}

/** At rest: the primary mic, "Tap to speak" and the keyboard switch. */
export function checkInMicIdle(): ReactNode {
  return (
    <Wrapper>
      <CheckInMic state="idle" onToggle={() => {}} onKeyboard={() => {}} />
    </Wrapper>
  );
}

/** On its way: the loader in the mic. */
export function checkInMicConnecting(): ReactNode {
  return (
    <Wrapper>
      <CheckInMic
        state="connecting"
        onToggle={() => {}}
        onKeyboard={() => {}}
      />
    </Wrapper>
  );
}

/** Listening, before the first word: "Listening" above the mic. */
export function checkInMicListening(): ReactNode {
  return (
    <Wrapper>
      <CheckInMic
        state="listening"
        level={0.6}
        elapsedMs={2000}
        onToggle={() => {}}
        onKeyboard={() => {}}
      />
    </Wrapper>
  );
}

/** Listening with words: settled in the text colour, then the unsettled ones in muted italic. */
export function checkInMicWords(): ReactNode {
  return (
    <Wrapper>
      <CheckInMic
        state="listening"
        level={0.8}
        elapsedMs={7000}
        settled="Met Rao at the Pune site, he wants samples of the 24 watt downlight by Monday. Shah called,"
        interim="ABC approved the quo"
        onToggle={() => {}}
        onKeyboard={() => {}}
      />
    </Wrapper>
  );
}

/** Stopping: the last words settle, the loader on the same red. */
export function checkInMicStopping(): ReactNode {
  return (
    <Wrapper>
      <CheckInMic
        state="stopping"
        elapsedMs={11000}
        settled="Met Rao at the Pune site, he wants samples by Monday."
        onToggle={() => {}}
        onKeyboard={() => {}}
      />
    </Wrapper>
  );
}

/** Turned off: the mic and the keyboard switch can't be used. */
export function checkInMicDisabled(): ReactNode {
  return (
    <Wrapper>
      <CheckInMic
        state="idle"
        disabled
        onToggle={() => {}}
        onKeyboard={() => {}}
      />
    </Wrapper>
  );
}
