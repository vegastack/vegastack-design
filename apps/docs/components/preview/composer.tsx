"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import {
  AtSign,
  Clock,
  FolderOpen,
  ListChecks,
  Plus,
  SquareCheck,
  Upload,
  X,
} from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/composer` (dogfoods the registry) → auto-scanned.
import { AgentFace } from "@/components/ui/agent-face";
import { Button } from "@/components/ui/button";
import {
  Composer as ChatComposer,
  ComposerActions,
  ComposerActionsEnd,
  ComposerActionsStart,
  ComposerAddButton,
  ComposerAttachments,
  ComposerDock,
  ComposerInput,
  ComposerMeta,
  ComposerMetaButton,
  ComposerNotice,
  ComposerQuote,
  ComposerSubmit,
  ComposerMic,
  type ComposerHandle,
  type ComposerMicProps,
  type ComposerProps,
  type ComposerAttachment,
  type ComposerState,
  type ComposerSteer,
} from "@/components/ui/composer";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ComposerChip } from "@/components/ui/composer-chip";
import { ContextRing } from "@/components/ui/context-usage";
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
import type { Agent as AgentRecord } from "@/components/ui/person-hover-card";
import { MarkdownView } from "@/components/ui/markdown-view";
import { ReplyRow } from "@/components/ui/message-parts";
import {
  MessageScroller,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import { Toggle } from "@/components/ui/toggle";
import {
  ThreadJumpToLatest,
  ThreadMessage,
} from "@/components/ui/thread-message";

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
      { kind: "agent", id: "quote-check", label: "Quote check" },
      { kind: "user", id: "asha", label: "Asha Rao" },
    ].filter((option) =>
      option.label.toLowerCase().includes(query.toLowerCase()),
    ),
};

/** A small drawn scene as a picture's thumbnail, so the preview needs no network. */
const scene = (ground: string, wall: string, light: string): string =>
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="112" height="112"><rect width="112" height="112" fill="${wall}"/><rect y="74" width="112" height="38" fill="${ground}"/><circle cx="56" cy="40" r="22" fill="${light}" opacity="0.55"/><circle cx="56" cy="40" r="7" fill="${light}"/></svg>`,
  );
const THUMB = scene("rgb(154 145 134)", "rgb(234 241 246)", "rgb(255 226 176)");
const PENDANT = scene("rgb(58 46 38)", "rgb(31 31 33)", "rgb(255 241 214)");
const CORRIDOR = scene("rgb(27 23 21)", "rgb(42 36 33)", "rgb(255 224 179)");
const LOBBY = scene("rgb(169 141 111)", "rgb(246 240 231)", "rgb(255 217 160)");

/** The thread's agent: first in the `@` list, named under the card. */
const QUOTE_CHECK: AgentRecord = {
  id: "quote-check",
  name: "Quote check",
  face: null,
  status: "active",
  description: "Checks quotes against the price list",
};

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

function Model({ className }: { className?: string }): ReactNode {
  const [model, setModel] = useState("sonnet");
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
      className={className}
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
      <DropdownMenuItem>
        <Upload aria-hidden />
        Upload files
      </DropdownMenuItem>
      <DropdownMenuItem>
        <FolderOpen aria-hidden />
        From Library
      </DropdownMenuItem>
      <DropdownMenuItem>
        <Clock aria-hidden />
        Recent outputs
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={onMention}>
        <AtSign aria-hidden />
        Mention a page or task
      </DropdownMenuItem>
      {onPlan ? (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuCheckboxItem
            checked={plan ?? false}
            onCheckedChange={(on) => onPlan(on)}
            closeOnClick
          >
            <ListChecks aria-hidden className="self-start mt-0.5" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span>Plan first</span>
              <span className="max-w-64 text-xs text-pretty text-muted-foreground">
                It proposes a plan and waits for your go-ahead · ⇧Tab
              </span>
            </span>
          </DropdownMenuCheckboxItem>
        </>
      ) : null}
    </>
  );
}

const PICKER = [
  { name: "Quote check", role: "Checks quotes against the price list" },
  { name: "Assistant", role: "Your day, your check-ins, anything" },
  { name: "Sales agent", role: "Writes quotes, follow-ups and CRM upkeep" },
  { name: "Meeting notes", role: "Turns recordings into notes and tasks" },
];

/** Who the message goes to, in the quiet row under the card: its name opens the agents, the current one checked. */
function Agent({
  name = "Quote check",
  open,
}: {
  name?: string;
  open?: boolean;
}): ReactNode {
  return (
    <DropdownMenu density="compact" open={open}>
      <DropdownMenuTrigger
        render={<ComposerMetaButton>{name}</ComposerMetaButton>}
      />
      <DropdownMenuContent side="top" align="end" className="w-72">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="font-normal">
            Ask an agent · type @ in the field
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuRadioGroup value={name}>
          {[
            PICKER.find((a) => a.name === name) ?? { name, role: "" },
            ...PICKER.filter((a) => a.name !== name),
          ].map((agent) => (
            <DropdownMenuRadioItem key={agent.name} value={agent.name}>
              <AgentFace name={agent.name} size={20} label="" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="min-w-0 truncate">{agent.name}</span>
                {agent.role ? (
                  <span className="min-w-0 truncate text-xs text-muted-foreground">
                    {agent.role}
                  </span>
                ) : null}
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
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
  placeholder = "Ask Quote check anything…",
  restPlaceholder,
  workingPlaceholder,
  typePlaceholder,
  agent = true,
  agentName,
  pickerOpen,
  notice,
  quote,
  note,
  chips,
  start,
  ring = false,
  mic,
  ...props
}: Omit<ComposerProps, "children"> & {
  placeholder?: string;
  restPlaceholder?: string;
  workingPlaceholder?: string;
  typePlaceholder?: string | { examples: readonly string[] };
  /** The quiet row under the card (agent and model). */
  agent?: boolean;
  agentName?: string;
  pickerOpen?: boolean;
  notice?: ReactNode;
  /** What the message quotes, above the text. */
  quote?: ReactNode;
  /** At the start of the row under the card. */
  note?: ReactNode;
  chips?: ReactNode;
  /** After + in the actions row: a mode that is on (Plan). */
  start?: ReactNode;
  ring?: boolean;
  /** Replaces the idle `ComposerMic` just before Send. */
  mic?: ReactNode;
}): ReactNode {
  return (
    <ChatComposer
      target={agent ? QUOTE_CHECK : undefined}
      onSubmit={() => {}}
      onStop={() => {}}
      {...props}
    >
      {notice}
      {quote}
      <ComposerAttachments>{chips}</ComposerAttachments>
      <ComposerInput
        placeholder={placeholder}
        restPlaceholder={restPlaceholder}
        workingPlaceholder={workingPlaceholder}
        typePlaceholder={typePlaceholder}
        mentions={mentions}
      />
      <ComposerActions>
        <ComposerActionsStart>
          <ComposerAddButton onClick={() => {}} />
          {start}
        </ComposerActionsStart>
        <ComposerActionsEnd>
          {ring ? <Ring /> : null}
          {mic ?? <ComposerMic state="idle" onToggle={() => {}} />}
          <ComposerSubmit />
        </ComposerActionsEnd>
      </ComposerActions>
      {/* A direct part of the root, so it draws under the card. */}
      {agent ? (
        <ComposerMeta
          note={note}
          // With a note the row stays short: the note names the agent.
          agent={note ? null : <Agent name={agentName} open={pickerOpen} />}
          model={<Model className="h-6 px-1.5" />}
        />
      ) : null}
    </ChatComposer>
  );
}

export function composer(): ReactNode {
  function Demo(): ReactNode {
    const [state, setState] = useState<ComposerState>("idle");
    const [plan, setPlan] = useState(false);
    const [steers, setSteers] = useState<ComposerSteer[]>([]);
    const handle = useRef<ComposerHandle>(null);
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
        target={QUOTE_CHECK}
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
          <ComposerNotice tone="progress">Stopping…</ComposerNotice>
        ) : null}
        <ComposerAttachments />
        <ComposerInput
          placeholder={
            state === "running"
              ? "Type to steer, or wait…"
              : plan
                ? "Describe the job. It plans first."
                : "Ask Quote check anything…"
          }
          restPlaceholder={
            state === "running"
              ? "Add to this while it works"
              : "Reply to Quote check"
          }
          mentions={mentions}
        />
        <ComposerActions>
          <ComposerActionsStart>
            <ComposerAddButton
              menu={
                <AddMenu
                  plan={plan}
                  onPlan={setPlan}
                  onMention={() => handle.current?.openMentionMenu()}
                />
              }
            />
            {plan ? <PlanChip onOff={() => setPlan(false)} /> : null}
          </ComposerActionsStart>
          <ComposerActionsEnd>
            <Ring />
            <ComposerMic state="idle" onToggle={() => {}} />
            <ComposerSubmit />
          </ComposerActionsEnd>
        </ComposerActions>
        <ComposerMeta
          agent={<Agent />}
          model={<Model className="h-6 px-1.5" />}
        />
      </ChatComposer>
    );
  }
  return (
    <Column>
      <Demo />
    </Column>
  );
}

export function composerQuickAsk(): ReactNode {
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
export function composerTypedPlaceholder(): ReactNode {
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

export function composerStates(): ReactNode {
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
                <ComposerNotice tone="progress">Stopping…</ComposerNotice>
              ) : undefined
            }
          />
        </div>
      ))}
    </Wrapper>
  );
}

/** The design's row: three pictures, a video, then files as neutral tiles. */
const ROW: ComposerAttachment[] = [
  {
    id: "p1",
    name: "Lobby, east wall.jpg",
    mediaType: "image/jpeg",
    thumbUrl: THUMB,
    size: "2.4 MB",
  },
  {
    id: "p2",
    name: "Pendant sample.jpg",
    mediaType: "image/jpeg",
    thumbUrl: PENDANT,
    size: "1.8 MB",
  },
  {
    id: "v1",
    name: "Site walk-through.mov",
    mediaType: "video/quicktime",
    thumbUrl: LOBBY,
    size: "48 MB",
    duration: "0:48",
  },
  {
    id: "f1",
    name: "Q-212 revised.pdf",
    mediaType: "application/pdf",
    size: "248 KB",
  },
  {
    id: "f2",
    name: "Price list v7.xlsx",
    mediaType:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    size: "96 KB",
  },
  {
    id: "f3",
    name: "Site notes.docx",
    mediaType:
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    size: "44 KB",
  },
];

/** Uploading and didn't upload, beside ready ones. */
const UPLOADING: ComposerAttachment[] = [
  ROW[0]!,
  { ...ROW[1]!, progress: 0.62 },
  {
    id: "p3",
    name: "Corridor at night.jpg",
    mediaType: "image/jpeg",
    thumbUrl: CORRIDOR,
    size: "3.1 MB",
    error: "Didn't upload",
  },
  { ...ROW[4]!, progress: 0.3 },
  ROW[3]!,
];

/** More than the card holds: the row scrolls sideways under a fade. */
const MANY: ComposerAttachment[] = [
  ...ROW.slice(0, 2),
  { ...UPLOADING[2]!, id: "p3", error: undefined },
  ...ROW.slice(2),
  {
    id: "f4",
    name: "Call with Rohit.m4a",
    mediaType: "audio/mp4",
    size: "6.2 MB",
  },
  { id: "f5", name: "fixtures.json", mediaType: "application/json" },
  { id: "f6", name: "Halo snag list.csv", mediaType: "text/csv" },
  {
    id: "f7",
    name: "Lobby concept.pptx",
    mediaType: "application/vnd.ms-powerpoint",
  },
];

const FILES = UPLOADING;

const ATT_TEXT =
  "Compare these with the lobby concept and add anything off to the snag list";

export function composerQuote(): ReactNode {
  const [long, setLong] = useState(true);
  const [short, setShort] = useState(true);
  return (
    <Wrapper className="flex-col items-center gap-8">
      <div className="w-full max-w-xl">
        <Composer
          placeholder="Ask Quote check anything…"
          note="AI can make mistakes"
          quote={
            long ? (
              <ComposerQuote
                author="Quote check"
                text="Yes. After 12% off the margin is 21.4%, above the 18% floor, so Q-212 can go out as it is. Line 2 uses the ₹1,980 Priya agreed on the call, not the ₹2,040 in Price list v7. If Rohit asks for 15% it still clears the floor at 18.6%, but only while the Halo pendants stay at 24; below 20 they lose the volume price and the margin drops to 16.9%."
                onRemove={() => setLong(false)}
              />
            ) : null
          }
        />
      </div>
      <div className="w-full max-w-xl">
        <Composer
          defaultValue="Which call was that?"
          note="AI can make mistakes"
          quote={
            short ? (
              <ComposerQuote
                author="Quote check"
                text="Line 2 uses the ₹1,980 Priya agreed on the call."
                onRemove={() => setShort(false)}
              />
            ) : null
          }
        />
      </div>
    </Wrapper>
  );
}

export function composerAttachments(): ReactNode {
  function Demo(): ReactNode {
    const [files, setFiles] = useState(ROW);
    return (
      <Composer
        defaultValue={ATT_TEXT}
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

export function composerRunning(): ReactNode {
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
          <ComposerNotice
            tone="progress"
            action={
              <Button size="xs" variant="ghost">
                Reload
              </Button>
            }
          >
            Reconnecting — your agent kept working
          </ComposerNotice>
        }
      />
    </Column>
  );
}

export function composerNotice(): ReactNode {
  function Demo(): ReactNode {
    const [shown, setShown] = useState(true);
    return (
      <Composer
        agent={false}
        placeholder="Ask a follow-up…"
        notice={
          shown ? (
            <ComposerNotice
              action={
                <Button size="xs" variant="ghost">
                  Details
                </Button>
              }
              onDismiss={() => setShown(false)}
            >
              You've used 90% of this month's agent budget.
            </ComposerNotice>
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

export function composerOffline(): ReactNode {
  return (
    <Column>
      <Composer
        defaultValue="Draft the site visit summary"
        submitDisabled
        notice={
          <ComposerNotice tone="warning" live>
            You're offline. What you write stays here and sends once you're
            back.
          </ComposerNotice>
        }
      />
    </Column>
  );
}

export function composerError(): ReactNode {
  return (
    <Column>
      <Composer defaultValue="Plan my day" error="Couldn't send. Try again." />
    </Column>
  );
}

export function composerDisabled(): ReactNode {
  return (
    <Column>
      <Composer placeholder="Quote check is paused" disabled />
    </Column>
  );
}

/** Main chat's own placeholder: long, and specific to where the person is. */
export function composerLongPlaceholder(): ReactNode {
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

export function composerLongText(): ReactNode {
  return (
    <Column>
      <Composer defaultValue={LONG} ring />
    </Column>
  );
}

export function composerNarrow(): ReactNode {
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

export function composerRtl(): ReactNode {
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
export function composerRest(): ReactNode {
  return (
    <Wrapper className="flex-col items-center justify-start gap-4">
      <div className="w-full max-w-xl">
        <Composer
          rest
          placeholder="Ask a follow-up…"
          restPlaceholder="Reply to Quote check"
        />
      </div>
      <div className="w-full max-w-xl">
        {/* A draft: never at rest, so the words and the pickers stay in view. */}
        <Composer
          rest
          placeholder="Ask a follow-up…"
          restPlaceholder="Reply to Quote check"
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

/** A long agent name truncates in the row under the card; its menu shows it whole. */
export function composerAgentName(): ReactNode {
  return (
    <Column width="max-w-sm">
      {/* Open; the name under the card truncates, its menu says it whole. */}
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
 * then settle into the text. Send while it listens stops it, and sends once they have settled.
 */
export function composerDictation(): ReactNode {
  function Demo(): ReactNode {
    const box = useRef<ComposerHandle>(null);
    const [state, setState] = useState<ComposerMicProps["state"]>("idle");
    const [sent, setSent] = useState<string | null>(null);
    const heard = useRef("");
    const level = useFakeLevel(state === "listening");
    const toggle = () => {
      if (state === "idle") {
        setState("connecting");
        setTimeout(() => setState("listening"), 600);
      } else if (state === "listening") {
        setState("stopping");
        setTimeout(() => {
          if (heard.current) box.current?.commitInterim(heard.current);
          heard.current = "";
          box.current?.clearInterim({ finished: true });
          setState("idle");
        }, 600);
      }
    };
    return (
      <div className="flex w-full flex-col gap-3">
        <Composer
          handleRef={box}
          placeholder="Ask Quote check anything…"
          onSubmit={(value) => setSent(value)}
          mic={<ComposerMic state={state} level={level} onToggle={toggle} />}
        />
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              heard.current = DICTATED;
              box.current?.setInterim(DICTATED);
            }}
          >
            Hear a phrase
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              heard.current = "";
              box.current?.commitInterim(DICTATED);
            }}
          >
            Finish dictation
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              heard.current = "";
              box.current?.clearInterim();
            }}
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
export function composerMicStates(): ReactNode {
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
              placeholder="Ask Quote check anything…"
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
export function composerVariants(): ReactNode {
  return (
    <Wrapper className="items-stretch">
      <div className="flex w-full max-w-180 flex-col gap-6">
        <Composer
          variant="hero"
          placeholder="Ask Quote check anything…"
          agent={false}
        />
        <Composer variant="chat" placeholder="Ask a follow-up…" />
        <ChatComposer variant="comment" onSubmit={() => {}}>
          <ComposerInput placeholder="Add a comment…" mentions={mentions} />
          <ComposerActions>
            <ComposerActionsStart>
              <ComposerAddButton onClick={() => {}} />
            </ComposerActionsStart>
            <ComposerActionsEnd>
              <ComposerSubmit />
            </ComposerActionsEnd>
          </ComposerActions>
        </ChatComposer>
      </div>
    </Wrapper>
  );
}

/** Send: the message lifts out of the composer into the thread on `motion-send`. */
export function composerSendMotion(): ReactNode {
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

/* ------------------------------------------------------------------------------------------------
 * The thread composer's states (design: Thread › Composer, Attachments; style › Composer; Home's Ask)
 * ----------------------------------------------------------------------------------------------*/

/** Resting: a 48px capsule — +, the hint, the mic, Send — with agent and model quietly under it. */
export function composerThreadRest(): ReactNode {
  return (
    <Column>
      <Composer
        rest
        placeholder="Ask Quote check anything…"
        restPlaceholder="Reply to Quote check"
      />
    </Column>
  );
}

/** Focused, with something in it: the capsule has grown into the card; chips nest in its corner. */
export function composerThreadFocus(): ReactNode {
  return (
    <Column>
      <Composer
        rest
        attachments={[ROW[3]!]}
        defaultValue="Draft the follow-up to Rohit and attach the revised quote"
        start={<PlanChip onOff={() => {}} />}
      />
    </Column>
  );
}

/** The agent's name under the card opens the picker with the current agent checked. */
export function composerThreadPicker(): ReactNode {
  return (
    <Wrapper className="min-h-96 items-end justify-center">
      <div className="w-full max-w-xl">
        <Composer
          rest
          placeholder="Ask Quote check anything…"
          restPlaceholder="Reply to Quote check"
          pickerOpen
        />
      </div>
    </Wrapper>
  );
}

/** Working: Send is Stop; the hint invites adding to the work. No strip. */
export function composerThreadWorking(): ReactNode {
  return (
    <Column>
      <Composer
        rest
        state="running"
        queues
        placeholder="Add to this while it works"
        restPlaceholder="Add to this while it works"
      />
    </Column>
  );
}

/** Attachments: one row, one height — pictures, a video, neutral file tiles. */
export function composerAttachmentRow(): ReactNode {
  return (
    <Column>
      <Composer
        attachments={ROW}
        defaultValue={ATT_TEXT}
        onRemoveAttachment={() => {}}
      />
    </Column>
  );
}

/** Uploading (a ring fills, Send waits) and didn't upload (Try again in the tile). */
export function composerAttachmentStates(): ReactNode {
  return (
    <Column>
      <Composer
        attachments={UPLOADING}
        defaultValue={ATT_TEXT}
        submitDisabled
        onRemoveAttachment={() => {}}
        onRetryAttachment={() => {}}
      />
    </Column>
  );
}

/** Many: the row scrolls sideways and fades at the edge that has more. */
export function composerAttachmentsMany(): ReactNode {
  return (
    <Column>
      <Composer
        attachments={MANY}
        defaultValue={ATT_TEXT}
        onRemoveAttachment={() => {}}
      />
    </Column>
  );
}

/** Sent: the same tiles above your bubble, on its side; each opens the viewer. */
export function composerSent(): ReactNode {
  return (
    <Column>
      <ThreadMessage
        typeScale="chat"
        text={ATT_TEXT}
        files={ROW.map((file) => ({
          url: file.thumbUrl ?? `/files/${file.id}`,
          mediaType: file.mediaType.startsWith("video/")
            ? "video/quicktime"
            : file.mediaType,
          filename: file.name,
        }))}
        onOpenFile={() => {}}
      />
    </Column>
  );
}

const ASKS = [
  "Check Q-219 for Orchid against Price list v7",
  "Why did Halo's margin drop in November?",
  "Is the 12% discount on Q-212 safe?",
];

/** Home's Ask: the capsule types the person's own asks, with + beside it opening Create. */
export function composerAsk(): ReactNode {
  return (
    <Wrapper className="items-center justify-center">
      <div className="flex w-full max-w-160 items-center gap-2">
        <Button
          aria-label="Create"
          variant="outline"
          shape="pill"
          size="icon-lg"
          className="size-12 shrink-0"
        >
          <Plus aria-hidden />
        </Button>
        <ChatComposer className="min-w-0 flex-1" rest onSubmit={() => {}}>
          <ComposerInput
            placeholder="Ask anything…"
            typePlaceholder={{ examples: ASKS }}
            mentions={mentions}
          />
          <ComposerActions>
            <ComposerActionsEnd>
              <ComposerMic state="idle" onToggle={() => {}} />
              <ComposerSubmit />
            </ComposerActionsEnd>
          </ComposerActions>
        </ChatComposer>
      </div>
    </Wrapper>
  );
}

/** An invented thread, long enough to run behind the composer at every size. */
const TALK: readonly { from: "you" | "agent"; text: string; time: string }[] = [
  {
    from: "you",
    text: "Is the 12% discount on Q-212 safe?",
    time: "09:12",
  },
  {
    from: "agent",
    text: "Yes. After 12% off the margin is **21.4%**, above the 18% floor, so the quote can go out as it is.\n\n- Line 2 uses the ₹1,980 Priya agreed on the call, not the ₹2,040 in Price list v7.\n- The 24 Halo pendants keep their volume price.\n- Line 7 has no driver on it yet.",
    time: "09:13",
  },
  { from: "you", text: "What if Rohit asks for 15%?", time: "09:20" },
  {
    from: "agent",
    text: "It still clears the floor, at **18.6%**, but only while the pendants stay at 24. Below 20 they lose the volume price and the margin drops to 16.9%.\n\nIf he pushes, offer free delivery to the Pune site instead: it costs ₹4,200 and keeps the margin where it is.",
    time: "09:21",
  },
  {
    from: "you",
    text: "Add the driver to line 7 and compare it with the lobby schedule.",
    time: "09:34",
  },
  {
    from: "agent",
    text: "Done. Line 7 now carries the dimmable driver at ₹640 each. Three things differ from the lobby schedule:\n\n1. The schedule lists 26 pendants, the quote 24. The two extra are over the reception desk.\n2. The corridor downlights are 3000 K in the schedule and 4000 K here.\n3. The east wall has no wall washers in the quote.\n\nI left the counts alone. Tell me which of the three to change and I'll revise the quote and note it in the history.",
    time: "09:36",
  },
];

/** The host's side of dictation, played: words arrive, settle, and stop takes a moment. */
function usePlayedVoice(box: RefObject<ComposerHandle | null>) {
  const [state, setState] = useState<ComposerMicProps["state"]>("idle");
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const partial = useRef("");
  const hear = (text: string) => {
    partial.current = text;
    box.current?.setInterim(text);
  };
  const settle = (text: string) => {
    partial.current = "";
    if (text) box.current?.commitInterim(text);
  };
  const at = (ms: number, run: () => void) =>
    timers.current.push(setTimeout(run, ms));
  const quiet = () => timers.current.splice(0).forEach(clearTimeout);
  useEffect(() => quiet, []);
  return {
    state,
    level: useFakeLevel(state === "listening"),
    onToggle: () => {
      quiet();
      if (state !== "idle") {
        setState("stopping");
        at(500, () => {
          settle(partial.current);
          box.current?.clearInterim({ finished: true });
          setState("idle");
        });
        return;
      }
      setState("connecting");
      at(400, () => setState("listening"));
      at(4400, () => hear("Change the corridor to"));
      at(5600, () => settle("Change the corridor to 3000 K"));
      at(6800, () => hear("and add the two"));
    },
    onCancel: () => {
      quiet();
      partial.current = "";
      setState("idle");
    },
  };
}

/**
 * The composer over its thread, as a page lays it out: docked at the scroller's foot, the messages
 * fading out behind it, ↓ 8px above it. Under 640px, and in a narrow panel, it is glass. Turn on what
 * it holds; the mic plays a phrase.
 */
export function composerThread(): ReactNode {
  function Demo(): ReactNode {
    const box = useRef<ComposerHandle>(null);
    const mic = usePlayedVoice(box);
    const [on, setOn] = useState<Record<string, boolean>>({});
    const [sent, setSent] = useState<{ id: number; text: string }[]>([]);
    const turn = (key: string) => (
      <Toggle
        key={key}
        size="sm"
        variant="outline"
        pressed={on[key] ?? false}
        onPressedChange={(next) => setOn((was) => ({ ...was, [key]: next }))}
      >
        {key}
      </Toggle>
    );
    return (
      <div className="flex w-full flex-col gap-3">
        <div className="flex flex-wrap gap-2">
          {["Quote", "Files", "Answering", "New messages"].map(turn)}
        </div>
        <MessageScrollerProvider defaultScrollPosition="end" autoScroll>
          <MessageScroller
            data-demo="composer-thread"
            className="h-160 rounded-block border border-border bg-background"
          >
            <MessageScrollerViewport
              aria-label="Thread with Quote check"
              className="scroll-fade-none"
            >
              <MessageScrollerContent className="mx-auto w-full max-w-180 gap-0 px-4 pt-4">
                {TALK.map((turn, index) => (
                  <MessageScrollerItem
                    key={turn.time}
                    messageId={turn.time}
                    className={`-mx-1.5 mt-10 px-1.5 first:mt-0 ${
                      turn.from === "agent" && index < TALK.length - 1
                        ? "-mb-7.5 pointer-coarse:-mb-10"
                        : ""
                    }`}
                  >
                    {turn.from === "you" ? (
                      <ThreadMessage text={turn.text} time={turn.time} />
                    ) : (
                      <div className="group/thread-reply">
                        <MarkdownView className="text-[length:var(--text-chat,0.9375rem)] leading-[var(--text-chat--line-height,1.5rem)] [&_p]:my-3 [&>:first-child]:mt-0">
                          {turn.text}
                        </MarkdownView>
                        <ReplyRow
                          reveal={index < TALK.length - 1 ? "hover" : "always"}
                          text={turn.text}
                          onRetry={() => {}}
                          onRate={() => {}}
                          time={turn.time}
                        />
                        {index === TALK.length - 1 ? (
                          // In a phone's window the composer is the card alone: its note stands here.
                          <p className="mt-2 text-xs text-muted-foreground sm:hidden">
                            AI can make mistakes
                          </p>
                        ) : null}
                      </div>
                    )}
                  </MessageScrollerItem>
                ))}
                {sent.map((message) => (
                  <MessageScrollerItem
                    key={message.id}
                    messageId={String(message.id)}
                    className="-mx-1.5 mt-10 px-1.5"
                  >
                    <ThreadMessage text={message.text} time="09:41" />
                  </MessageScrollerItem>
                ))}
              </MessageScrollerContent>
              <ComposerDock className="mx-auto w-full max-w-184">
                <ThreadJumpToLatest count={on["New messages"] ? 2 : 0} />
                <Composer
                  handleRef={box}
                  restPlaceholder="Reply to Quote check"
                  placeholder="Reply to Quote check"
                  note="AI can make mistakes"
                  state={on.Answering ? "running" : "idle"}
                  onStop={() => setOn((was) => ({ ...was, Answering: false }))}
                  attachments={on.Files ? FILES : undefined}
                  onRemoveAttachment={() =>
                    setOn((was) => ({ ...was, Files: false }))
                  }
                  onSubmit={(text) =>
                    setSent((list) => [...list, { id: Date.now(), text }])
                  }
                  quote={
                    on.Quote ? (
                      <ComposerQuote
                        author="Quote check"
                        text="The schedule lists 26 pendants, the quote 24. The two extra are over the reception desk. The corridor downlights are 3000 K in the schedule and 4000 K here. The east wall has no wall washers in the quote."
                        onRemove={() =>
                          setOn((was) => ({ ...was, Quote: false }))
                        }
                      />
                    ) : null
                  }
                  mic={<ComposerMic {...mic} />}
                />
              </ComposerDock>
            </MessageScrollerViewport>
          </MessageScroller>
        </MessageScrollerProvider>
      </div>
    );
  }
  return (
    <Wrapper className="items-stretch">
      <Demo />
    </Wrapper>
  );
}
