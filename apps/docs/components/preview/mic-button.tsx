"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowUp,
  AtSign,
  Image as ImageIcon,
  List,
  ListTodo,
  Plus,
  Type,
  X,
} from "lucide-react";
import { Wrapper } from "@/components/preview/wrapper";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  MicButton,
  MicWave,
  type MicButtonProps,
  type MicButtonState,
} from "@/components/ui/mic-button";

const STATES: { state: MicButtonState; level?: number; name: string }[] = [
  { state: "idle", name: "At rest" },
  { state: "listening", level: 0.6, name: "Listening" },
  { state: "working", name: "Working" },
  { state: "refused", name: "Not allowed" },
];

function Row(props: Omit<MicButtonProps, "state">) {
  return (
    <div className="flex flex-wrap items-end gap-8">
      {STATES.map(({ name, ...each }) => (
        <div key={name} className="flex w-20 flex-col items-center gap-3">
          <MicButton {...props} {...each} />
          <span className="text-xs text-muted-foreground">{name}</span>
        </div>
      ))}
    </div>
  );
}

/** A mic that writes down what is said: neutral, red while it listens. */
export function micButton(): ReactNode {
  return (
    <Wrapper>
      <Row />
    </Wrapper>
  );
}

/** One round button: the mic while the box is empty, the box's own Send as soon as there is text. */
export function micButtonBox(): ReactNode {
  const [text, setText] = useState("");
  const [state, setState] = useState<MicButtonState>("idle");
  const send = useRef<HTMLButtonElement>(null);
  const mic = useRef<HTMLButtonElement>(null);
  const spoke = useRef(false);
  const field = useRef<HTMLInputElement>(null);
  const sends = text.trim() !== "" && state === "idle";
  useEffect(() => {
    if (state !== "working") return;
    const done = setTimeout(() => {
      spoke.current = document.activeElement === mic.current;
      // What was typed meanwhile stays.
      setText((before) => `${before} The ceiling opens on Monday`.trim());
      setState("idle");
    }, 900);
    return () => clearTimeout(done);
  }, [state]);
  // The mic had the focus and is gone: it goes on to what stands in its place.
  useEffect(() => {
    if (sends && spoke.current) send.current?.focus();
    if (sends) spoke.current = false;
  }, [sends]);
  return (
    <Wrapper className="justify-center">
      <form
        className="flex w-full max-w-sm items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!sends) return;
          setText("");
          field.current?.focus();
        }}
      >
        <Input
          ref={field}
          aria-label="Message"
          placeholder="Write or speak"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        {sends ? (
          <Button
            ref={send}
            type="submit"
            size="icon"
            shape="pill"
            aria-label="Send"
          >
            <ArrowUp aria-hidden />
          </Button>
        ) : (
          <MicButton
            ref={mic}
            state={state}
            level={state === "listening" ? 0.5 : 0}
            onClick={() => setState(state === "idle" ? "listening" : "working")}
          />
        )}
      </form>
    </Wrapper>
  );
}

/** `tone="ai"`, for a page whose design draws it purple. Soft among other tools, solid in a box. */
export function micButtonAi(): ReactNode {
  return (
    <Wrapper className="flex-col items-start gap-8">
      <Row tone="ai" />
      <Row tone="ai" look="solid" />
    </Wrapper>
  );
}

/** Three sizes: a toolbar's, a box's and the one for a phone's bar. */
export function micButtonSizes(): ReactNode {
  return (
    <Wrapper className="items-center gap-6">
      <MicButton size="sm" />
      <MicButton />
      <MicButton size="lg" />
      <MicButton tone="ai" look="solid" size="sm" />
      <MicButton tone="ai" look="solid" />
      <MicButton tone="ai" look="solid" size="lg" />
    </Wrapper>
  );
}

const SAID = "Move the visit to Thursday, and say that reception comes last.";

/** In use: press it in the toolbar, speak, send. The levels are made up here; a host records. */
export function micButtonInUse(): ReactNode {
  const [state, setState] = useState<MicButtonState>("idle");
  const [levels, setLevels] = useState<number[]>([]);
  // The box takes the bar's place and gives it back: the focus goes along each time.
  const pressed = useRef(false);
  const focusAlong = useCallback((mic: HTMLButtonElement | null) => {
    if (pressed.current) mic?.focus();
  }, []);
  useEffect(() => {
    if (state === "listening") {
      const timer = setInterval(
        () =>
          setLevels((before) => [
            ...before.slice(-399),
            0.15 + 0.7 * Math.abs(Math.sin(before.length * 1.7)),
          ]),
        90,
      );
      return () => clearInterval(timer);
    }
    setLevels([]);
    if (state !== "working") return;
    const done = setTimeout(() => setState("idle"), 1600);
    return () => clearTimeout(done);
  }, [state]);
  const words = SAID.split(" ").slice(0, Math.floor(levels.length / 4));
  return (
    <Wrapper className="justify-center">
      {state === "listening" ? (
        <div className="flex w-full max-w-sm flex-col gap-3 rounded-card border border-tag-purple-text bg-card p-4">
          <p className="min-h-12 text-base">
            {words.join(" ") || (
              <span className="text-muted-foreground">Listening</span>
            )}
          </p>
          <div className="flex items-center gap-2">
            <MicWave tone="ai" levels={levels} className="flex-1" />
            <Button
              variant="secondary"
              size="icon"
              shape="pill"
              aria-label="Cancel"
              onClick={() => setState("idle")}
            >
              <X aria-hidden />
            </Button>
            <MicButton
              ref={focusAlong}
              tone="ai"
              state="listening"
              finish="send"
              level={levels.at(-1)}
              onClick={() => setState("working")}
            />
          </div>
        </div>
      ) : (
        <div
          role="toolbar"
          aria-label="Writing"
          className="flex items-center gap-1 rounded-full border border-border bg-card p-1"
        >
          {[
            { icon: Plus, name: "Add" },
            { icon: Type, name: "Text" },
            { icon: List, name: "List" },
            { icon: ListTodo, name: "Checklist" },
            { icon: AtSign, name: "Mention" },
            { icon: ImageIcon, name: "Picture" },
          ].map(({ icon: Icon, name }) => (
            <Button
              key={name}
              variant="ghost"
              size="icon-sm"
              shape="pill"
              aria-label={name}
            >
              <Icon aria-hidden />
            </Button>
          ))}
          <MicButton
            ref={focusAlong}
            tone="ai"
            size="sm"
            state={state}
            labels={{ idle: "Say what should change" }}
            onClick={() => {
              pressed.current = true;
              setState("listening");
            }}
          />
        </div>
      )}
    </Wrapper>
  );
}
