"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AtSign,
  Clock,
  FolderOpen,
  ListChecks,
  SquareCheck,
  Upload,
  X,
} from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/chat-composer` (dogfoods the registry) → auto-scanned.
import { AgentFace } from "@/components/ui/agent-face";
import { Button } from "@/components/ui/button";
import {
  ChatComposer,
  ChatComposerActions,
  ChatComposerActionsEnd,
  ChatComposerActionsStart,
  ChatComposerAddButton,
  ChatComposerAttachments,
  ChatComposerAgent,
  ChatComposerInput,
  ChatComposerNotice,
  ChatComposerSubmit,
  ComposerMic,
  type ChatComposerHandle,
  type ComposerMicProps,
  type ChatComposerProps,
  type ComposerAttachment,
  type ComposerState,
  type ComposerSteer,
} from "@/components/ui/chat-composer";
import {
  ChatMenu,
  ChatMenuItem,
  ChatMenuSeparator,
} from "@/components/ui/chat-menu";
import { ComposerChip } from "@/components/ui/composer-chip";
import { ContextRing } from "@/components/ui/context-ring";
import {
  ModelEffortMenu,
  type EffortLevel,
} from "@/components/ui/model-effort-menu";
import {
  SplitChip,
  SplitChipButton,
  SplitChipSeparator,
  splitChipIconActionClassName,
} from "@/components/ui/record-chip";
import type { TextEditMentions } from "@/components/ui/text-edit";

const mentions: TextEditMentions = {
  kinds: [
    { id: "agent", noun: "Agent", plural: "Agents", order: 0 },
    { id: "user", noun: "Person", plural: "People", order: 1 },
  ],
  sections: ["people", "agents"],
  search: async (query) =>
    [
      { kind: "agent", id: "boq", label: "BOQ processor" },
      { kind: "agent", id: "assistant", label: "Assistant" },
      { kind: "user", id: "asha", label: "Asha Rao" },
    ].filter((option) =>
      option.label.toLowerCase().includes(query.toLowerCase()),
    ),
};

/** A small grey square as an image thumbnail, so the preview needs no network. */
const THUMB =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56"><rect width="56" height="56" fill="gray"/><rect x="8" y="10" width="40" height="4" fill="silver"/><rect x="8" y="20" width="28" height="4" fill="silver"/></svg>',
  );

function ContextChip(): ReactNode {
  return (
    <SplitChip>
      <SplitChipButton>
        <SquareCheck aria-hidden />
        <span className="min-w-0 truncate">SR-12 Fix the IES upload</span>
      </SplitChipButton>
      <SplitChipSeparator />
      <button
        type="button"
        aria-label="Remove page from chat"
        className={splitChipIconActionClassName}
      >
        <X aria-hidden />
      </button>
    </SplitChip>
  );
}

function Column({
  children,
  width = "max-w-xl",
}: {
  children: ReactNode;
  width?: string;
}): ReactNode {
  return (
    <Wrapper className="items-stretch justify-center">
      <div className={`w-full ${width}`}>{children}</div>
    </Wrapper>
  );
}

const MODELS = [
  {
    id: "sonnet",
    label: "Sonnet 5.5",
    description: "Everyday work",
    available: true,
  },
  {
    id: "opus",
    label: "Opus 5.5",
    description: "Hard problems, longer thinking",
    available: true,
  },
  {
    id: "haiku",
    label: "Haiku 5.5",
    description: "Quick answers",
    available: true,
  },
];
const MORE = [
  { id: "gpt", label: "GPT-6", available: false },
  { id: "gemini", label: "Gemini 3 Pro", available: true },
];

function Model(): ReactNode {
  const [model, setModel] = useState("haiku");
  const [effort, setEffort] = useState<EffortLevel>("medium");
  return (
    <ModelEffortMenu
      models={MODELS}
      moreModels={MORE}
      modelId={model}
      onModel={setModel}
      efforts={["low", "medium", "high", "max"]}
      recommended="medium"
      effort={effort}
      onEffort={setEffort}
    />
  );
}

function Ring(): ReactNode {
  return (
    <ContextRing
      used={25_900}
      window={200_000}
      parts={[
        { id: "instructions", label: "Instructions and tools", tokens: 15_700 },
        { id: "memory", label: "Memory", tokens: 2_100 },
        { id: "conversation", label: "Conversation", tokens: 6_900 },
        { id: "tools", label: "Tool results", tokens: 1_200 },
      ]}
      onSummarize={() => {}}
    />
  );
}

function AddMenu({
  onMention,
  plan,
  onPlan,
}: {
  onMention: () => void;
  plan?: boolean;
  onPlan?: (on: boolean) => void;
}): ReactNode {
  return (
    <>
      <ChatMenuItem onSelect={() => {}}>
        <span className="inline-flex items-center gap-2">
          <Upload aria-hidden className="size-4 text-muted-foreground" />
          Upload files
        </span>
      </ChatMenuItem>
      <ChatMenuItem onSelect={() => {}}>
        <span className="inline-flex items-center gap-2">
          <FolderOpen aria-hidden className="size-4 text-muted-foreground" />
          From Library
        </span>
      </ChatMenuItem>
      <ChatMenuItem onSelect={() => {}}>
        <span className="inline-flex items-center gap-2">
          <Clock aria-hidden className="size-4 text-muted-foreground" />
          Recent outputs
        </span>
      </ChatMenuItem>
      <ChatMenuSeparator />
      <ChatMenuItem onSelect={onMention}>
        <span className="inline-flex items-center gap-2">
          <AtSign aria-hidden className="size-4 text-muted-foreground" />
          Mention a page or task
        </span>
      </ChatMenuItem>
      {onPlan ? (
        <>
          <ChatMenuSeparator />
          <ChatMenuItem
            selected={plan}
            hint="It proposes a plan and waits for your go-ahead · ⇧Tab"
            onSelect={() => onPlan(!plan)}
          >
            <span className="inline-flex items-center gap-2">
              <ListChecks
                aria-hidden
                className="size-4 text-muted-foreground"
              />
              Plan first
            </span>
          </ChatMenuItem>
        </>
      ) : null}
    </>
  );
}

/** Who the message goes to: the agent's avatar and name, opening the agents. */
function Agent({ name = "William" }: { name?: string }): ReactNode {
  return (
    <ChatMenu
      trigger={
        <ChatComposerAgent
          media={<AgentFace name={name} size={20} label="" />}
          description="Chief of staff"
        >
          {name}
        </ChatComposerAgent>
      }
    >
      <ChatMenuItem selected onSelect={() => {}}>
        {name}
      </ChatMenuItem>
      <ChatMenuItem onSelect={() => {}}>BOQ processor</ChatMenuItem>
    </ChatMenu>
  );
}

/** Plan while it is on: a pressed chip that turns it off, and keeps a resting card open. */
function PlanChip({ onOff }: { onOff: () => void }): ReactNode {
  return (
    <ComposerChip
      data-composer-hold=""
      pressed
      onPressedChange={onOff}
      tooltip="Plan first, then wait for your go-ahead · click to turn off"
    >
      Plan
    </ComposerChip>
  );
}

/** One composer the way a chat lays it out; the examples vary its root props. */
function Composer({
  placeholder = "Ask William anything…",
  restPlaceholder,
  typePlaceholder,
  agent = true,
  agentName,
  notice,
  chips,
  ring = false,
  mic,
  ...props
}: Omit<ChatComposerProps, "children"> & {
  placeholder?: string;
  restPlaceholder?: string;
  typePlaceholder?: string;
  agent?: boolean;
  agentName?: string;
  notice?: ReactNode;
  chips?: ReactNode;
  ring?: boolean;
  /** A `ComposerMic`, just before Send. */
  mic?: ReactNode;
}): ReactNode {
  return (
    <ChatComposer onSubmit={() => {}} onStop={() => {}} {...props}>
      {notice}
      <ChatComposerAttachments>{chips}</ChatComposerAttachments>
      <ChatComposerInput
        placeholder={placeholder}
        restPlaceholder={restPlaceholder}
        typePlaceholder={typePlaceholder}
        mentions={mentions}
      />
      <ChatComposerActions>
        <ChatComposerActionsStart>
          <ChatComposerAddButton onClick={() => {}} />
          {agent ? <Agent name={agentName} /> : null}
        </ChatComposerActionsStart>
        <ChatComposerActionsEnd>
          {ring ? <Ring /> : null}
          <Model />
          {mic}
          <ChatComposerSubmit />
        </ChatComposerActionsEnd>
      </ChatComposerActions>
    </ChatComposer>
  );
}

export function chatComposer(): ReactNode {
  function Demo(): ReactNode {
    const [state, setState] = useState<ComposerState>("idle");
    const [plan, setPlan] = useState(false);
    const [steers, setSteers] = useState<ComposerSteer[]>([]);
    const handle = useRef<ChatComposerHandle>(null);
    // The host moves sending → running after ~300ms; Stop winds down, then idle.
    useEffect(() => {
      if (state === "sending") {
        const t = setTimeout(() => setState("running"), 300);
        return () => clearTimeout(t);
      }
      if (state === "stopping") {
        const t = setTimeout(() => {
          setState("idle");
          setSteers([]);
        }, 1200);
        return () => clearTimeout(t);
      }
    }, [state]);
    return (
      <ChatComposer
        handleRef={handle}
        state={state}
        queues
        steers={steers}
        onCancelSteer={(id) =>
          setSteers((all) => all.filter((steer) => steer.id !== id))
        }
        onSubmit={(text) => {
          if (state === "running") {
            setSteers((all) => [
              ...all,
              { id: String(Date.now()), text, state: "queued" },
            ]);
            return;
          }
          setState("sending");
        }}
        onStop={() => setState("stopping")}
      >
        {state === "stopping" ? (
          <ChatComposerNotice tone="progress">Stopping…</ChatComposerNotice>
        ) : null}
        <ChatComposerAttachments />
        <ChatComposerInput
          placeholder={
            state === "running"
              ? "Type to steer, or wait…"
              : plan
                ? "Describe the job. It plans first."
                : "Ask William anything…"
          }
          mentions={mentions}
        />
        <ChatComposerActions>
          <ChatComposerActionsStart>
            <ChatComposerAddButton
              menu={
                <AddMenu
                  plan={plan}
                  onPlan={setPlan}
                  onMention={() => handle.current?.openMentionMenu()}
                />
              }
            />
            <Agent />
            {plan ? <PlanChip onOff={() => setPlan(false)} /> : null}
          </ChatComposerActionsStart>
          <ChatComposerActionsEnd>
            <Ring />
            <Model />
            <ChatComposerSubmit />
          </ChatComposerActionsEnd>
        </ChatComposerActions>
      </ChatComposer>
    );
  }
  return (
    <Column>
      <Demo />
    </Column>
  );
}

export function chatComposerQuickAsk(): ReactNode {
  return (
    <Column width="max-w-md">
      <Composer agent={false} placeholder="Ask anything…" autoFocus={false} />
    </Column>
  );
}

/**
 * MOT-18: the hero prompt types its placeholder once, on the surface's first view, then holds it
 * still. "Show it again" mounts the prompt as a new surface, the only way it ever types twice.
 */
export function chatComposerTypedPlaceholder(): ReactNode {
  function Demo() {
    const [view, setView] = useState(0);
    return (
      <div className="flex w-full max-w-180 flex-col items-start gap-3">
        <Composer
          key={view}
          className="w-full"
          variant="hero"
          agent={false}
          autoFocus={false}
          placeholder="What are you working on?"
          typePlaceholder={`docs-typed-placeholder-${view}`}
        />
        <Button
          variant="outline"
          size="sm"
          onClick={() => setView((n) => n + 1)}
        >
          Show it again
        </Button>
      </div>
    );
  }
  return (
    <Wrapper className="items-stretch">
      <Demo />
    </Wrapper>
  );
}

// What a person would see in each state, never the prop value (C18).
const STATE_PLACEHOLDER = {
  idle: "Ask anything…",
  sending: "Sending…",
  running: "Type to steer, or wait…",
  stopping: "Ask a follow-up…",
} as const;

export function chatComposerStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-center justify-start gap-4">
      {(["idle", "sending", "running", "stopping"] as const).map((state) => (
        <div key={state} className="w-full max-w-xl">
          <Composer
            agent={false}
            placeholder={STATE_PLACEHOLDER[state]}
            defaultValue={state === "idle" ? "Plan my day" : undefined}
            state={state}
            notice={
              state === "stopping" ? (
                <ChatComposerNotice tone="progress">
                  Stopping…
                </ChatComposerNotice>
              ) : undefined
            }
          />
        </div>
      ))}
    </Wrapper>
  );
}

const FILES: ComposerAttachment[] = [
  { id: "a", name: "site-photo.png", mediaType: "image/png", thumbUrl: THUMB },
  {
    id: "b",
    name: "panel-closeup.jpg",
    mediaType: "image/jpeg",
    thumbUrl: THUMB,
    progress: 0.6,
  },
  {
    id: "c",
    name: "q3-price-list-for-distributors-final.pdf",
    mediaType: "application/pdf",
  },
  { id: "d", name: "rows.csv", mediaType: "text/csv", progress: 0.42 },
  {
    id: "e",
    name: "drawing.dwg",
    mediaType: "application/acad",
    error: "Too large",
  },
];

export function chatComposerAttachments(): ReactNode {
  function Demo(): ReactNode {
    const [files, setFiles] = useState(FILES);
    return (
      <Composer
        defaultValue="Compare these with last quarter"
        attachments={files}
        chips={<ContextChip />}
        onRemoveAttachment={(id) =>
          setFiles((all) => all.filter((file) => file.id !== id))
        }
        onRetryAttachment={() => {}}
        onFiles={(added) =>
          setFiles((all) => [
            ...all,
            ...added.map((file) => ({
              id: `${file.name}-${Date.now()}`,
              name: file.name,
              mediaType: file.type || "application/octet-stream",
            })),
          ])
        }
      />
    );
  }
  return (
    <Column>
      <Demo />
    </Column>
  );
}

export function chatComposerRunning(): ReactNode {
  return (
    <Column>
      <Composer
        placeholder="Type to steer, or wait…"
        state="running"
        queues
        steers={[
          { id: "1", text: "use the 2025 price list instead", state: "queued" },
        ]}
        onCancelSteer={() => {}}
        notice={
          <ChatComposerNotice
            tone="progress"
            action={
              <Button size="xs" variant="ghost">
                Reload
              </Button>
            }
          >
            Reconnecting — your agent kept working
          </ChatComposerNotice>
        }
      />
    </Column>
  );
}

export function chatComposerNotice(): ReactNode {
  function Demo(): ReactNode {
    const [shown, setShown] = useState(true);
    return (
      <Composer
        agent={false}
        placeholder="Ask a follow-up…"
        notice={
          shown ? (
            <ChatComposerNotice
              action={
                <Button size="xs" variant="ghost">
                  Details
                </Button>
              }
              onDismiss={() => setShown(false)}
            >
              You've used 90% of this month's agent budget.
            </ChatComposerNotice>
          ) : null
        }
      />
    );
  }
  return (
    <Column>
      <Demo />
    </Column>
  );
}

export function chatComposerOffline(): ReactNode {
  return (
    <Column>
      <Composer
        defaultValue="Draft the site visit summary"
        submitDisabled
        notice={
          <ChatComposerNotice tone="warning" live>
            You're offline. What you write stays here and sends once you're
            back.
          </ChatComposerNotice>
        }
      />
    </Column>
  );
}

export function chatComposerError(): ReactNode {
  return (
    <Column>
      <Composer defaultValue="Plan my day" error="Couldn't send. Try again." />
    </Column>
  );
}

export function chatComposerDisabled(): ReactNode {
  return (
    <Column>
      <Composer placeholder="William is paused" disabled />
    </Column>
  );
}

/** Main chat's own placeholder: long, and specific to where the person is. */
export function chatComposerLongPlaceholder(): ReactNode {
  return (
    <Column>
      <Composer
        rest={false}
        placeholder="Message Pune flagship showroom fit-out… type @ to give an agent work"
      />
    </Column>
  );
}

const LONG =
  "Here is the full brief for the site visit on Thursday.\n\n" +
  Array.from(
    { length: 14 },
    (_, i) =>
      `${i + 1}. Check the panel schedule against drawing E-${200 + i} and note any differences.`,
  ).join("\n");

export function chatComposerLongText(): ReactNode {
  return (
    <Column>
      <Composer defaultValue={LONG} ring />
    </Column>
  );
}

export function chatComposerNarrow(): ReactNode {
  return (
    <Wrapper className="items-stretch justify-center">
      <div className="w-full max-w-80">
        <Composer
          defaultValue="Summarise yesterday's site reports"
          attachments={FILES.slice(0, 3)}
        />
      </div>
    </Wrapper>
  );
}

export function chatComposerRtl(): ReactNode {
  return (
    <Column>
      <div dir="rtl">
        <Composer
          placeholder="اسأل ويليام أي شيء…"
          attachments={FILES.slice(2, 4)}
        />
      </div>
    </Column>
  );
}

/**
 * At rest: one line (placeholder · Send) until focused — empty, and while the agent works (Stop).
 * Focus reveals + · agent · model; a draft keeps the card open.
 */
export function chatComposerRest(): ReactNode {
  return (
    <Wrapper className="flex-col items-center justify-start gap-4">
      <div className="w-full max-w-xl">
        <Composer
          rest
          placeholder="Ask a follow-up…"
          restPlaceholder="Reply to William…"
        />
      </div>
      <div className="w-full max-w-xl">
        {/* A draft: never at rest, so the words and the pickers stay in view. */}
        <Composer
          rest
          placeholder="Ask a follow-up…"
          restPlaceholder="Reply to William…"
          defaultValue="Draft the follow-up email to Simran with the revised quote, and attach the spec sheet."
        />
      </div>
      <div className="w-full max-w-xl">
        <Composer
          rest
          state="running"
          queues
          placeholder="Type to steer, or wait…"
          restPlaceholder="Steer or queue a message…"
        />
      </div>
      <div className="w-full max-w-xl">
        <Composer
          rest
          agent={false}
          placeholder="Message BOQ processor…"
          restPlaceholder="Reply to BOQ processor…"
        />
      </div>
    </Wrapper>
  );
}

/** A long agent name truncates in the chip; its whole name is in its label and on hover. */
export function chatComposerAgentName(): ReactNode {
  return (
    <Column width="max-w-sm">
      {/* Open, to show the agent chip (it rests to one line until focused). */}
      <Composer
        rest={false}
        agentName="Regional distributor pricing reconciliation agent"
        placeholder="Ask anything…"
      />
    </Column>
  );
}

/** A made-up voice for the demos: a level that rises and falls, silent every few seconds. */
function useFakeLevel(on: boolean): number {
  const [level, setLevel] = useState(0);
  useEffect(() => {
    if (!on) {
      setLevel(0);
      return;
    }
    const start = Date.now();
    const id = setInterval(() => {
      const t = (Date.now() - start) / 1000;
      // Two seconds of speech, then a second of silence.
      const speaking = t % 3 < 2;
      setLevel(
        speaking
          ? 0.35 + 0.65 * Math.abs(Math.sin(t * 5.3) * Math.cos(t * 1.7))
          : 0,
      );
    }, 120);
    return () => clearInterval(id);
  }, [on]);
  return level;
}

const DICTATED = "Met Rao at the Pune site, he wants samples by Monday";

/**
 * Dictation: the mic starts listening, words not yet settled show at the caret in muted italic,
 * then settle into the text. Send while they show sends only what is settled.
 */
export function chatComposerDictation(): ReactNode {
  function Demo(): ReactNode {
    const box = useRef<ChatComposerHandle>(null);
    const [state, setState] = useState<ComposerMicProps["state"]>("idle");
    const [sent, setSent] = useState<string | null>(null);
    const level = useFakeLevel(state === "listening");
    const toggle = () => {
      if (state === "idle") {
        setState("connecting");
        setTimeout(() => setState("listening"), 600);
      } else if (state === "listening") {
        setState("stopping");
        setTimeout(() => {
          box.current?.clearInterim();
          setState("idle");
        }, 600);
      }
    };
    return (
      <div className="flex w-full flex-col gap-3">
        <Composer
          handleRef={box}
          placeholder="Ask William anything…"
          onSubmit={(value) => setSent(value)}
          mic={<ComposerMic state={state} level={level} onToggle={toggle} />}
        />
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => box.current?.setInterim(DICTATED)}
          >
            Hear a phrase
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => box.current?.commitInterim(DICTATED)}
          >
            Finish dictation
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => box.current?.clearInterim()}
          >
            Discard dictation
          </Button>
        </div>
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {sent === null ? "Nothing sent yet." : `Sent: ${sent || "(empty)"}`}
        </p>
      </div>
    );
  }
  return (
    <Column>
      <Demo />
    </Column>
  );
}

/** The small mic in each state: idle, connecting, listening at a steady level, stopping, turned off. */
export function chatComposerMicStates(): ReactNode {
  const states: {
    caption: string;
    state: ComposerMicProps["state"];
    level?: number;
    disabled?: boolean;
  }[] = [
    { caption: "Ready", state: "idle" },
    { caption: "Connecting", state: "connecting" },
    { caption: "Listening, someone speaking", state: "listening", level: 0.7 },
    { caption: "Listening, silence", state: "listening", level: 0 },
    { caption: "Stopping", state: "stopping" },
    { caption: "Turned off", state: "idle", disabled: true },
  ];
  return (
    <Column>
      <div className="flex flex-col gap-4">
        {states.map(({ caption, state, level, disabled }, index) => (
          <div key={index} className="flex flex-col gap-1.5">
            <p className="text-xs text-muted-foreground">{caption}</p>
            {/* Awake, so the idle, connecting and turned-off mics show too (at rest only a
                listening one stays in reach). */}
            <Composer
              rest={false}
              placeholder="Ask William anything…"
              agent={false}
              mic={
                <ComposerMic
                  state={state}
                  level={level}
                  disabled={disabled}
                  onToggle={() => {}}
                />
              }
            />
          </div>
        ))}
      </div>
    </Column>
  );
}

/** The one composer in its three places: a thread, the point of the screen, a record's comments. */
export function chatComposerVariants(): ReactNode {
  return (
    <Wrapper className="items-stretch">
      <div className="flex w-full max-w-180 flex-col gap-6">
        <Composer
          variant="hero"
          placeholder="Ask William anything…"
          agent={false}
        />
        <Composer variant="chat" placeholder="Ask a follow-up…" />
        <ChatComposer variant="comment" onSubmit={() => {}}>
          <ChatComposerInput placeholder="Add a comment…" mentions={mentions} />
          <ChatComposerActions>
            <ChatComposerActionsStart>
              <ChatComposerAddButton onClick={() => {}} />
            </ChatComposerActionsStart>
            <ChatComposerActionsEnd>
              <ChatComposerSubmit />
            </ChatComposerActionsEnd>
          </ChatComposerActions>
        </ChatComposer>
      </div>
    </Wrapper>
  );
}

/** Send: the message lifts out of the composer into the thread on `motion-send`. */
export function chatComposerSendMotion(): ReactNode {
  function Demo(): ReactNode {
    const [sent, setSent] = useState<{ id: number; text: string }[]>([]);
    return (
      <div className="flex w-full max-w-180 flex-col gap-3">
        <ol className="flex min-h-24 flex-col items-end justify-end gap-2">
          {sent.map((message) => (
            <li
              key={message.id}
              className="max-w-[80%] rounded-bubble bg-muted px-3 py-2 text-sm motion-send"
            >
              {message.text}
            </li>
          ))}
        </ol>
        <Composer
          agent={false}
          placeholder="Type and press Enter"
          onSent={({ text }) =>
            setSent((list) => [...list.slice(-2), { id: Date.now(), text }])
          }
        />
      </div>
    );
  }
  return (
    <Wrapper className="items-stretch">
      <Demo />
    </Wrapper>
  );
}
