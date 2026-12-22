"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { AudioPlayer } from "@/components/ui/audio-player";
import { MessageSquarePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PersonAvatar } from "@/components/ui/person-avatar";
// Copied INTO apps/docs via `shadcn add @vegastack/transcript` → auto-scanned.
import {
  Transcript,
  TranscriptList,
  TranscriptSearch,
  type TranscriptNote,
  type TranscriptSegment,
} from "@/components/ui/transcript";

const SAMPLE_AUDIO = "/preview/media-player-demo.wav";

const PEOPLE: Record<string, string> = {
  ana: "Ana Ruiz",
  raj: "Raj Patel",
  mei: "Mei Chen",
};
const speakerName = (id: string) => PEOPLE[id] ?? id;

const LINES: Array<[string, string]> = [
  ["ana", "Thanks for joining. Let's start with the quarterly budget review."],
  [
    "raj",
    "Marketing came in under plan, mostly because two events moved online.",
  ],
  ["mei", "Did the online events reach the same number of people?"],
  ["raj", "More, actually. Registrations were up by about a third."],
  ["ana", "Then we should keep one of them online next quarter as well."],
  ["mei", "Agreed. I'd like the regional teams to weigh in before we decide."],
  ["raj", "I can send them the numbers today and collect answers by Friday."],
  ["ana", "Good. Next item: the hiring plan for the support team."],
  ["mei", "We have two open roles, and the first interviews are next week."],
  ["ana", "Let's make sure the budget covers both before we make offers."],
  ["raj", "It does, with the savings from events. I'll confirm with finance."],
  ["ana", "Great. That's everything on the list. Thanks, everyone."],
];

/** Twelve lines over the 90-second sample, about seven seconds apart. */
const SEGMENTS: TranscriptSegment[] = LINES.map(([speaker, text], index) => ({
  id: `line-${index + 1}`,
  start: index * 7.5,
  speaker,
  text,
}));

function TranscriptDemo(): ReactNode {
  const [time, setTime] = useState(16);
  return (
    <Transcript
      aria-label="Budget review transcript"
      segments={SEGMENTS}
      speakerName={speakerName}
      currentTime={time}
      onSeek={setTime}
      className="h-80 w-full max-w-lg rounded-card border border-border"
    >
      <TranscriptList />
    </Transcript>
  );
}

export function transcript(): ReactNode {
  return (
    <Wrapper>
      <TranscriptDemo />
    </Wrapper>
  );
}

function TranscriptWithAudioDemo(): ReactNode {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [time, setTime] = useState(0);
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const update = () => setTime(audio.currentTime);
    audio.addEventListener("timeupdate", update);
    audio.addEventListener("seeked", update);
    return () => {
      audio.removeEventListener("timeupdate", update);
      audio.removeEventListener("seeked", update);
    };
  }, []);
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <AudioPlayer
        src={SAMPLE_AUDIO}
        label="Budget review recording"
        mediaRef={audioRef}
      />
      <Transcript
        aria-label="Budget review transcript"
        segments={SEGMENTS}
        speakerName={speakerName}
        currentTime={time}
        onSeek={(seconds) => {
          const audio = audioRef.current;
          if (!audio) return;
          audio.currentTime = seconds;
          void audio.play().catch(() => {});
        }}
        className="h-72 rounded-card border border-border"
      >
        <TranscriptSearch />
        <TranscriptList />
      </Transcript>
    </div>
  );
}

export function transcriptWithAudio(): ReactNode {
  return (
    <Wrapper>
      <TranscriptWithAudioDemo />
    </Wrapper>
  );
}

function TranscriptSearchDemo(): ReactNode {
  const [query, setQuery] = useState("budget");
  return (
    <Transcript
      aria-label="Budget review transcript"
      segments={SEGMENTS}
      speakerName={speakerName}
      query={query}
      onQueryChange={setQuery}
      defaultFollow={false}
      className="h-80 w-full max-w-lg rounded-card border border-border"
    >
      <TranscriptSearch />
      <TranscriptList />
    </Transcript>
  );
}

export function transcriptSearch(): ReactNode {
  return (
    <Wrapper>
      <TranscriptSearchDemo />
    </Wrapper>
  );
}

export function transcriptReadOnly(): ReactNode {
  return (
    <Wrapper>
      <Transcript
        aria-label="Budget review transcript"
        segments={SEGMENTS.slice(0, 6)}
        speakerName={speakerName}
        className="h-72 w-full max-w-lg rounded-card border border-border"
      >
        <TranscriptList />
      </Transcript>
    </Wrapper>
  );
}

export function transcriptStates(): ReactNode {
  return (
    <Wrapper className="grid grid-cols-1 items-stretch sm:grid-cols-2">
      <Transcript
        aria-label="Transcript, loading"
        segments={[]}
        loading
        className="h-48 rounded-card border border-border"
      >
        <TranscriptList />
      </Transcript>
      <Transcript
        aria-label="Transcript, empty"
        segments={[]}
        className="h-48 rounded-card border border-border"
      >
        <TranscriptList />
      </Transcript>
    </Wrapper>
  );
}

/** Notes typed while recording, in seconds like the segments; one is a marked moment. */
const NOTES: TranscriptNote[] = [
  { id: "note-1", time: 9, text: "Check last quarter's event spend" },
  {
    id: "note-2",
    time: 46,
    text: "Send the numbers to the regional leads",
    marked: true,
  },
  { id: "note-3", time: 70, text: "Two support roles — confirm budget" },
];

function TranscriptNotesDemo(): ReactNode {
  const [time, setTime] = useState(16);
  return (
    <Transcript
      aria-label="Budget review transcript"
      segments={SEGMENTS}
      notes={NOTES}
      noteLabel="Your note:"
      speakerName={speakerName}
      currentTime={time}
      onSeek={setTime}
      className="h-80 w-full max-w-lg rounded-card border border-border"
    >
      <TranscriptSearch />
      <TranscriptList />
    </Transcript>
  );
}

export function transcriptNotes(): ReactNode {
  return (
    <Wrapper>
      <TranscriptNotesDemo />
    </Wrapper>
  );
}

function TranscriptRenameDemo(): ReactNode {
  const [names, setNames] = useState(PEOPLE);
  return (
    <Transcript
      aria-label="Budget review transcript"
      segments={SEGMENTS}
      speakerName={(id) => names[id] ?? id}
      onSpeakerRename={(id, name) =>
        setNames((current) => ({ ...current, [id]: name }))
      }
      defaultFollow={false}
      className="h-80 w-full max-w-lg"
    >
      <TranscriptSearch className="mb-2 rounded-control border border-border" />
      <TranscriptList />
    </Transcript>
  );
}

export function transcriptSpeakers(): ReactNode {
  return (
    <Wrapper>
      <TranscriptRenameDemo />
    </Wrapper>
  );
}

/** Word timings for the first line: the demo marks the word playing as its clock moves. */
const WORD_SEGMENTS: TranscriptSegment[] = SEGMENTS.map((segment, index) => {
  if (index > 2) return segment;
  const tokens = segment.text.split(" ");
  const step = 7.5 / tokens.length;
  return {
    ...segment,
    words: tokens.map((text, i) => ({
      start: segment.start + i * step,
      end: segment.start + (i + 1) * step,
      text,
    })),
  };
});

function TranscriptCurrentWordDemo(): ReactNode {
  const [time, setTime] = useState(7.5);
  const [playing, setPlaying] = useState(false);
  // A stand-in clock: Play moves it a tenth of a second at a time, as a player would.
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(
      () => setTime((t) => (t >= 22.5 ? 0 : Math.round((t + 0.1) * 10) / 10)),
      100,
    );
    return () => clearInterval(timer);
  }, [playing]);
  return (
    <div className="flex w-full max-w-lg flex-col items-start gap-3">
      <Button variant="outline" size="sm" onClick={() => setPlaying((p) => !p)}>
        {playing ? "Pause" : "Play"}
      </Button>
      <Transcript
        aria-label="Budget review transcript"
        segments={WORD_SEGMENTS}
        speakerName={speakerName}
        currentTime={time}
        currentWordTime={time}
        onSeek={setTime}
        className="h-80 w-full rounded-card border border-border"
      >
        <TranscriptList />
      </Transcript>
    </div>
  );
}

export function transcriptCurrentWord(): ReactNode {
  return (
    <Wrapper>
      <TranscriptCurrentWordDemo />
    </Wrapper>
  );
}

/** Comments beside the lines they are on, and the action that starts one. */
export function transcriptComments(): ReactNode {
  const [comments, setComments] = useState<Record<string, string>>({
    "line-2": "Which two? Let's list them in the brief.",
  });
  return (
    <Wrapper className="block">
      <Transcript
        aria-label="Budget review transcript"
        segments={SEGMENTS}
        speakerName={speakerName}
        currentTime={16}
        onSeek={() => {}}
        lineAction={{
          label: "Comment on this line",
          icon: <MessageSquarePlus aria-hidden />,
          onSelect: (line) =>
            setComments((prev) => ({ ...prev, [line.id]: "New comment" })),
        }}
        lineAside={(line) =>
          comments[line.id] ? (
            <div className="flex flex-col gap-1 rounded-block border border-border px-3 py-2 text-small">
              <span className="flex items-center gap-1.5 font-medium">
                <PersonAvatar
                  person={{ name: "Mei Chen", hue: "green" }}
                  size="xs"
                  aria-hidden
                />
                Mei Chen
              </span>
              {comments[line.id]}
            </div>
          ) : null
        }
        className="mx-auto h-80 w-full max-w-2xl rounded-card border border-border"
      >
        <TranscriptList />
      </Transcript>
    </Wrapper>
  );
}
