"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import {
  FileText,
  FolderOpen,
  History,
  Plus,
  SquareCheck,
  Upload,
  X,
} from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/composer` (dogfoods the registry) → auto-scanned.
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
  ComposerMentionItem,
  ComposerMic,
  ComposerNotice,
  ComposerQuote,
  ComposerSubmit,
  type ComposerAttachment,
  type ComposerHandle,
  type ComposerMicProps,
  type ComposerProps,
  type ComposerState,
  type ComposerSteer,
} from "@/components/ui/composer";
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
} from "@/components/ui/dropdown-menu";
import { ContextRing } from "@/components/ui/context-usage";
import { FileTile } from "@/components/ui/file-tile";
import { MarkdownView } from "@/components/ui/markdown-view";
import { ReplyRow } from "@/components/ui/message-parts";
import {
  MessageScroller,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller";
import {
  ModelEffortMenu,
  type EffortLevel,
  type ModelOption,
} from "@/components/ui/model-effort-menu";
import {
  SplitChip,
  SplitChipButton,
  SplitChipSeparator,
  splitChipIconActionClassName,
} from "@/components/ui/record-chip";
import type { TextEditMentions } from "@/components/ui/text-edit";
import {
  ThreadJumpToLatest,
  ThreadMessage,
} from "@/components/ui/thread-message";
import { Toggle } from "@/components/ui/toggle";

const mentions: TextEditMentions = {
  kinds: [
    { id: "page", noun: "Page", plural: "Pages", order: 0, icon: <FileText /> },
    {
      id: "task",
      noun: "Task",
      plural: "Tasks",
      order: 1,
      icon: <SquareCheck />,
    },
    { id: "file", noun: "File", plural: "Files", order: 2 },
    { id: "user", noun: "Person", plural: "People", order: 3 },
    { id: "agent", noun: "Agent", plural: "Agents", order: 4 },
  ],
  order: "answer",
  search: async (query) =>
    [
      {
        kind: "page",
        id: "lobby",
        label: "Lobby lighting brief",
        description: "Page in Pune flagship",
      },
      {
        kind: "task",
        id: "sr-12",
        label: "Fix the IES upload",
        description: "Task SR-12, in review",
      },
      {
        kind: "file",
        id: "prices",
        label: "Price list v7.xlsx",
        description: "File in Library",
        icon: (
          <FileTile
            name="Price list v7.xlsx"
            contentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            size={28}
          />
        ),
      },
      { kind: "user", id: "asha", label: "Asha Rao", description: "Projects" },
      {
        kind: "agent",
        id: "quote-check",
        label: "Quote check",
        description: "Checks quotes against the price list",
      },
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

const MODELS: ModelOption[] = [
  {
    id: "haiku",
    name: "Haiku 5.5",
    line: "Fast. Quick answers and sorting",
    provider: "anthropic",
  },
  {
    id: "sonnet",
    name: "Sonnet 5.6",
    line: "Balanced. Everyday work and writing",
    provider: "anthropic",
    isDefault: true,
  },
  {
    id: "opus",
    name: "Opus 5.6",
    line: "Most capable. The hardest problems",
    provider: "anthropic",
  },
];
const MORE: ModelOption[] = [
  { id: "luna", name: "GPT-6 Luna", line: "Fast", provider: "openai" },
  { id: "sol", name: "GPT-6.2 Sol", line: "Balanced", provider: "openai" },
  {
    id: "carbon",
    name: "Gemini 4 Carbon",
    line: "Most capable",
    provider: "google",
  },
];

function Model(): ReactNode {
  const [model, setModel] = useState("sonnet");
  const [effort, setEffort] = useState<EffortLevel>("medium");
  return (
    <ModelEffortMenu
      models={MODELS}
      moreModels={MORE}
      modelId={model}
      onModel={setModel}
      efforts={
        model === "haiku"
          ? ["low", "medium", "high"]
          : ["low", "medium", "high", "max"]
      }
      effort={effort}
      onEffort={setEffort}
      maxNote="Max thinks longest and uses more of your limit."
    />
  );
}

/** The + menu: files first, then the mention list beside it. */
const ADD = (
  <>
    <DropdownMenuItem>
      <Upload aria-hidden />
      Upload files
      <DropdownMenuShortcut>⌘U</DropdownMenuShortcut>
    </DropdownMenuItem>
    <DropdownMenuItem>
      <FolderOpen aria-hidden />
      From Library
    </DropdownMenuItem>
    <DropdownMenuItem>
      <History aria-hidden />
      Files from this chat
    </DropdownMenuItem>
    <DropdownMenuSeparator />
    <ComposerMentionItem />
  </>
);

/** One composer the way a chat lays it out; the examples vary its root props. */
function Composer({
  placeholder = "Reply to Assistant",
  notice,
  quote,
  chips,
  ring = false,
  mic,
  ...props
}: Omit<ComposerProps, "children"> & {
  placeholder?: string;
  notice?: ReactNode;
  /** What the message quotes, above the text. */
  quote?: ReactNode;
  chips?: ReactNode;
  ring?: boolean;
  /** Replaces the idle `ComposerMic` just before Send. */
  mic?: ReactNode;
}): ReactNode {
  return (
    <ChatComposer onSubmit={() => {}} onStop={() => {}} {...props}>
      {notice}
      {quote}
      <ComposerAttachments>{chips}</ComposerAttachments>
      <ComposerInput placeholder={placeholder} mentions={mentions} />
      <ComposerActions>
        <ComposerActionsStart>
          <ComposerAddButton menu={ADD} />
          <Model />
        </ComposerActionsStart>
        <ComposerActionsEnd>
          {ring ? <Ring /> : null}
          {mic ?? <ComposerMic state="idle" onToggle={() => {}} />}
          <ComposerSubmit />
        </ComposerActionsEnd>
      </ComposerActions>
    </ChatComposer>
  );
}

/** The whole box: open it, change the model, speak, and send to it while it works. */
export function composer(): ReactNode {
  function Demo(): ReactNode {
    const [state, setState] = useState<ComposerState>("idle");
    const [steers, setSteers] = useState<ComposerSteer[]>([]);
    const handle = useRef<ComposerHandle>(null);
    const mic = usePlayedVoice(handle);
    // The host moves sending → running after ~300ms; Stop winds down, then idle.
    useEffect(() => {
      if (state !== "sending" && state !== "stopping") return;
      const t = setTimeout(
        () => {
          if (state === "stopping") setSteers([]);
          setState(state === "sending" ? "running" : "idle");
        },
        state === "sending" ? 300 : 1200,
      );
      return () => clearTimeout(t);
    }, [state]);
    return (
      <Composer
        handleRef={handle}
        state={state}
        queues
        steers={steers}
        onTakeBack={(id) => {
          const back = steers.find((steer) => steer.id === id);
          setSteers((all) => all.filter((steer) => steer.id !== id));
          if (back) handle.current?.prepend(back.text);
        }}
        onSubmit={(text) => {
          if (state === "running")
            setSteers((all) => [...all, { id: String(Date.now()), text }]);
          else setState("sending");
        }}
        onStop={() => setState("stopping")}
        placeholder={
          state === "running"
            ? "Add to this while it works"
            : "Reply to Assistant"
        }
        mic={<ComposerMic {...mic} />}
      />
    );
  }
  return (
    <Wrapper className="min-h-96 items-end justify-center">
      <div className="w-full max-w-xl">
        <Demo />
      </div>
    </Wrapper>
  );
}

/** At rest: empty, while the agent works, and with a draft, which keeps it open. */
export function composerRest(): ReactNode {
  return (
    <Wrapper className="flex-col items-center justify-start gap-4">
      <div className="w-full max-w-xl">
        <Composer />
      </div>
      <div className="w-full max-w-xl">
        <Composer
          state="running"
          queues
          placeholder="Add to this while it works"
        />
      </div>
      <div className="w-full max-w-xl">
        <Composer defaultValue="Draft the follow-up email to Simran with the revised quote, and attach the spec sheet." />
      </div>
    </Wrapper>
  );
}

/** Over a record: the same box. */
export function composerContext(): ReactNode {
  return (
    <Column width="max-w-md">
      <Composer placeholder="Ask about this page" />
    </Column>
  );
}

// What a person would see in each state, never the prop value (C18).
const STATE_PLACEHOLDER = {
  idle: "Reply to Assistant",
  sending: "Reply to Assistant",
  running: "Add to this while it works",
  stopping: "Reply to Assistant",
} as const;

export function composerStates(): ReactNode {
  return (
    <Wrapper className="flex-col items-center justify-start gap-4">
      {(["idle", "sending", "running", "stopping"] as const).map((state) => (
        <div key={state} className="w-full max-w-xl">
          <Composer
            placeholder={STATE_PLACEHOLDER[state]}
            defaultValue={state === "idle" ? "Plan my day" : undefined}
            state={state}
          />
        </div>
      ))}
    </Wrapper>
  );
}

/** The design's row: three pictures, a video, then files as cards. */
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

/** One ready, one on its way and one that didn't upload, beside a picture. */
const UPLOADING: ComposerAttachment[] = [
  ROW[0]!,
  ROW[3]!,
  { ...ROW[4]!, progress: 0.62 },
  { ...ROW[5]!, error: "It is over 50 MB" },
];

/** More than the card holds: the row scrolls sideways under a fade. */
const MANY: ComposerAttachment[] = [
  ...ROW.slice(0, 2),
  {
    id: "p3",
    name: "Corridor at night.jpg",
    mediaType: "image/jpeg",
    thumbUrl: CORRIDOR,
    size: "3.1 MB",
  },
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

const ATT_TEXT =
  "Compare these with the lobby concept and add anything off to the snag list";

export function composerQuote(): ReactNode {
  const [long, setLong] = useState(true);
  const [short, setShort] = useState(true);
  return (
    <Wrapper className="flex-col items-center gap-8">
      <div className="w-full max-w-xl">
        <Composer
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

/** Uploading (Send waits) and didn't upload (Try again), for a picture and a file. */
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
          size: file.size,
        }))}
        onOpenFile={() => {}}
      />
    </Column>
  );
}

/** Messages that go next, behind the top of the box: one, and two stacked. */
export function composerRunning(): ReactNode {
  function Demo({ count }: { count: number }): ReactNode {
    const [steers, setSteers] = useState<ComposerSteer[]>(
      [
        { id: "1", text: "Use the 2025 price list instead" },
        { id: "2", text: "And leave out the freight" },
      ].slice(0, count),
    );
    const box = useRef<ComposerHandle>(null);
    return (
      <Composer
        handleRef={box}
        placeholder="Add to this while it works"
        state="running"
        queues
        steers={steers}
        onTakeBack={(id) => {
          const back = steers.find((steer) => steer.id === id);
          setSteers((all) => all.filter((steer) => steer.id !== id));
          if (back) box.current?.prepend(back.text);
        }}
      />
    );
  }
  return (
    <Wrapper className="flex-col items-center gap-10">
      <div className="w-full max-w-xl">
        <Demo count={1} />
      </div>
      <div className="w-full max-w-xl">
        <Demo count={2} />
      </div>
    </Wrapper>
  );
}

export function composerNotice(): ReactNode {
  function Demo(): ReactNode {
    const [shown, setShown] = useState(true);
    return (
      <Composer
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
      <Composer placeholder="Assistant is paused" disabled />
    </Column>
  );
}

/** One line, however long: the end is cut with an ellipsis. */
export function composerLongPlaceholder(): ReactNode {
  return (
    <Column width="max-w-sm">
      <Composer
        holdOpen
        placeholder="Message Pune flagship showroom fit-out, or type @ to name a page"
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
          attachments={UPLOADING.slice(0, 3)}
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
          placeholder="الرد على المساعد"
          attachments={UPLOADING.slice(0, 2)}
        />
      </div>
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

const DICTATED = "Met Rao at the Pune site, he wants samples by Monday";

/**
 * Dictation: the mic starts listening, words not yet settled show at the caret in grey,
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

/** The mic in each state: idle, connecting, listening at a steady level, stopping, turned off. */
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
            <Composer
              holdOpen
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

const ASKS = [
  "Check Q-219 for Orchid against Price list v7",
  "Why did Halo's margin drop in November?",
  "Is the 12% discount on Q-212 safe?",
];

/** Home's Ask: the box types the person's own asks, with Create beside it, so it has no + at rest. */
export function composerAsk(): ReactNode {
  return (
    <Wrapper className="items-center justify-center">
      <div className="flex w-full max-w-160 items-end gap-2">
        <Button
          aria-label="Create"
          variant="outline"
          shape="pill"
          size="icon-lg"
          className="size-12.5 shrink-0"
        >
          <Plus aria-hidden />
        </Button>
        <ChatComposer className="min-w-0 flex-1" onSubmit={() => {}}>
          <ComposerAttachments />
          <ComposerInput
            placeholder="Ask anything"
            typePlaceholder={{ examples: ASKS }}
            mentions={mentions}
          />
          <ComposerActions>
            <ComposerActionsStart>
              <ComposerAddButton menu={ADD} rest="hide" />
              <Model />
            </ComposerActionsStart>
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

/**
 * A start page's one big ask: larger words (`textSize="lg"`), a flat box in a row with other
 * controls (`flat`), the +'s hint below it (`tooltipSide="bottom"`), and the black button beside
 * outlined ones, all one height.
 */
export function composerStart(): ReactNode {
  return (
    <Wrapper className="flex-col items-center justify-center gap-4">
      <ChatComposer
        flat
        holdOpen
        className="w-full max-w-140"
        onSubmit={() => {}}
      >
        <ComposerInput
          textSize="lg"
          placeholder="A handover note for the clinic, one page"
        />
        <ComposerActions>
          <ComposerActionsStart>
            <ComposerAddButton
              aria-label="Import a file"
              tooltipSide="bottom"
              onClick={() => {}}
            />
          </ComposerActionsStart>
          <ComposerActionsEnd>
            <ComposerMic state="idle" onToggle={() => {}} />
            <ComposerSubmit />
          </ComposerActionsEnd>
        </ComposerActions>
      </ChatComposer>
      <div className="flex w-full flex-wrap items-center justify-center gap-2">
        <Button>Start blank</Button>
        <Button variant="outline">From a recording</Button>
        <Button variant="outline">Import a file</Button>
      </div>
    </Wrapper>
  );
}

/** A flat box at rest in a row with a button, its words at 16px (`textSize="base"`). */
export function composerFlatRow(): ReactNode {
  return (
    <Wrapper className="items-center justify-center gap-2">
      <ChatComposer flat className="w-full max-w-120" onSubmit={() => {}}>
        <ComposerInput textSize="base" placeholder="Ask about this record" />
        <ComposerActions>
          <ComposerActionsStart>
            <ComposerAddButton
              aria-label="Import a file"
              tooltipSide="bottom"
              onClick={() => {}}
            />
          </ComposerActionsStart>
          <ComposerActionsEnd>
            <ComposerSubmit />
          </ComposerActionsEnd>
        </ComposerActions>
      </ChatComposer>
      <Button variant="outline">Create</Button>
    </Wrapper>
  );
}

/**
 * A host's own box in a thread (a record's log box): `variant="comment"` makes it the comment box,
 * 44px with + and a plain mic, the edge alone, one line while it is empty even with the caret in it.
 */
export function composerComment(): ReactNode {
  function Demo(): ReactNode {
    const [words, setWords] = useState("");
    return (
      <ChatComposer
        variant="comment"
        line={!words.trim()}
        className="w-full max-w-120"
        onValueChange={setWords}
        onSubmit={() => {}}
      >
        <ComposerInput placeholder="Log a call, a visit or a note…" />
        <ComposerActions>
          <ComposerActionsStart>
            <ComposerAddButton aria-label="Attach a file" onClick={() => {}} />
          </ComposerActionsStart>
          <ComposerActionsEnd>
            {words.trim() ? null : (
              <ComposerMic state="idle" onToggle={() => {}} />
            )}
            <ComposerSubmit>Log</ComposerSubmit>
          </ComposerActionsEnd>
        </ComposerActions>
      </ChatComposer>
    );
  }
  return (
    <Wrapper className="items-center justify-center">
      <Demo />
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

/**
 * The composer over its thread, as a page lays it out: docked at the scroller's foot, the messages
 * fading out behind it, ↓ 8px above it. Turn on what it holds; the mic plays a phrase.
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
                  placeholder={
                    on.Answering
                      ? "Add to this while it works"
                      : "Reply to Quote check"
                  }
                  state={on.Answering ? "running" : "idle"}
                  onStop={() => setOn((was) => ({ ...was, Answering: false }))}
                  attachments={on.Files ? UPLOADING : undefined}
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
