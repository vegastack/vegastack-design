// @vegastack question-card@0.205.10 sha256-qdHrBLPEJRd717Stt0eV+VCMMZGa8gAgCcp2OIJXm70=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Check, PlusIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { QuestionOptionRow } from "@/components/ui/question-option-row";
import { Textarea } from "@/components/ui/textarea";
import { ThreadBlockGroup } from "@/components/ui/thread-block-rows";

/* ------------------------------------------------------------------------------------------------
 * QuestionCard — an agent asking the person to choose (decision 49): transparent with a hairline,
 * one question at a time. Several questions show their dots and "2 of 3"; each has Next
 * and one Skip that ends them all, and the last says Send all; one question has Skip and Send. Options are
 * grouped rows with inset dividers (`QuestionOptionRow`), "Recommended" only where the agent sent
 * it, and "Something else" opens a field in place. A tap on an earlier dot goes back.
 *
 * Two shapes of question, one card: `mode="thread"` takes the thread's `data-question` part
 * (`QuestionData`) and settles into a line once answered or skipped; `mode="form"` takes an
 * agent's batch (`QuestionFormQuestion[]`, with several answers, own words and a note) and is
 * answered together. `QuestionAnswers` reads a form's answers back, read-only.
 *
 * It draws its own steps rather than composing upstream `Questionnaire`: the design's dots, the
 * Skip that ends them and the end without a review step are not in that primitive's model.
 * ----------------------------------------------------------------------------------------------*/

/** One question the agent asks in a thread. */
export type QuestionItem = {
  /** The question's id; the key of its answer. */
  id: string;
  /** The question. */
  prompt: string;
  /** The choices, each with an optional muted description. */
  options: { id: string; label: string; description?: string }[];
  /** Adds "Something else", a field for the person's own words; with no options, the field alone. */
  allowOther: boolean;
  /** Several options can be picked; the answer is their ids joined by ", ". */
  multi?: boolean;
  /** The option the agent recommends, by id; shown only when the agent sent one. @default undefined */
  recommended?: string;
};

/** Questions as the thread contract carries them (the `data-question` part). */
export type QuestionData = {
  /** The interaction the answers go to. */
  interactionId: string;
  /** One or more questions, asked in order. */
  questions: QuestionItem[];
  /** Where they stand. */
  state: "open" | "answered" | "skipped";
  /** Each question's answer: an option id (ids joined by ", " for `multi`) or the person's own words. A skipped question has none. */
  answers?: Record<string, string>;
  /** How many questions were skipped. */
  skipped?: number;
};

/** One option of a form question. */
export type QuestionFormOption = {
  /** What the person picks, and what the answer reports: "Use 4000 K". */
  label: string;
  /** One sentence on what picking it means. Always shown. @default undefined */
  description?: string;
  /** Monospace text shown while the option is focused, hovered or picked. @default undefined */
  preview?: string;
};

/** One question in a form's batch. */
export type QuestionFormQuestion = {
  /** A short name for the question ("Colour"), used when answers are read back. */
  header: string;
  /** The question itself. */
  question: string;
  /** Any number of options may be picked. @default false */
  multiSelect?: boolean;
  /** Two to four options, or none for a text field alone; the first is the recommended one when the form's `recommended` is set. */
  options: QuestionFormOption[];
};

/** The answer to one form question, in the question's order. */
export type QuestionFormAnswer = {
  /** The picked options' labels, in the options' order. Empty when only own words were given. */
  selected: string[];
  /** The person's own words, trimmed; absent when not given. */
  other?: string;
  /** The person's note, trimmed; absent when not given. */
  notes?: string;
};

/** The words a form shows and reads back. */
export type QuestionFormLabels = Record<
  | "recommended"
  | "other"
  | "otherPlaceholder"
  | "addNote"
  | "notesPlaceholder"
  | "preview"
  | "notes"
  | "noAnswer",
  string
>;

const DEFAULT_LABELS: QuestionFormLabels = {
  recommended: "Recommended",
  other: "Something else",
  otherPlaceholder: "Type your own answer",
  addNote: "Add a note",
  notesPlaceholder: "Anything else the agent should know",
  preview: "Preview",
  notes: "Note",
  noAnswer: "Skipped",
};

const DEFAULT_LIMITS = { other: 4000, notes: 1000 };

interface QuestionCardCommon extends Omit<
  React.ComponentProps<"div">,
  "children" | "onSubmit"
> {
  /** Held by the host: the card is locked and its send button shows the bolt. @default false */
  pending?: boolean;
  /** Why the last answer didn't go, from the host; shown as an alert above the buttons. @default undefined */
  error?: React.ReactNode;
  /**
   * The fallback line on the last question ("If nobody answers by Wed 16 Dec, it goes with the
   * recommended answers."): shown only when the agent sent a fallback date. @default undefined
   */
  fallback?: React.ReactNode;
  /**
   * A name for these questions. The answers not sent yet, and the question on screen, stay in this
   * browser tab under it, so a reload brings them back; they go once sent or skipped. @default undefined
   */
  keepAs?: string;
}

/** Props accepted by `QuestionCard`: one shape per `mode`. */
export type QuestionCardProps =
  | (QuestionCardCommon & {
      mode: "thread";
      /** The questions, as the thread contract carries them. */
      data: QuestionData;
      /**
       * Sends the answers, keyed by question id (a skipped question has no key). The card holds
       * until its answered state arrives. A throw, a rejected promise or a newly reported `error`
       * hands it back with the answers kept, the error shown, so the person can try again or skip.
       */
      onSubmit: (answers: Record<string, string>) => void | Promise<void>;
      /** Skips the questions: Skip with nothing answered before it. With an answer, Skip sends what there is by `onSubmit`. Held like a send; a rejected promise lets go. */
      onSkip: () => void | Promise<void>;
    })
  | (QuestionCardCommon & {
      mode: "form";
      /** One to five questions, asked together and answered together. */
      questions: QuestionFormQuestion[];
      /**
       * Sends the answers, one per question in order. Resolve with an error to show (the card stays
       * editable), or `null` once sent (the card then stays locked). A rejection shows its message.
       */
      onSubmit: (answers: QuestionFormAnswer[]) => Promise<string | null>;
      /** Nothing can be changed or sent: a reader who may not answer, answered elsewhere, expired. @default false */
      disabled?: boolean;
      /** Each question's first option is the recommended one ("· Recommended"). @default false */
      recommended?: boolean;
      /** Character limits for the person's own words and notes. @default { other: 4000, notes: 1000 } */
      limits?: { other?: number; notes?: number };
      /** The words, each with an English default. @default {} */
      labels?: Partial<QuestionFormLabels>;
    });

/** Props accepted by `QuestionAnswers`. */
export interface QuestionAnswersProps {
  /** The questions that were asked. */
  questions: QuestionFormQuestion[];
  /** The answers, one per question in order. */
  answers: QuestionFormAnswer[];
  /** The words: `other`, `notes` and `noAnswer`. @default {} */
  labels?: Partial<Pick<QuestionFormLabels, "other" | "notes" | "noAnswer">>;
  /** Classes on the list. @default undefined */
  className?: string;
}

/* ------------------------------------------------------------------------------------------------
 * One model for both modes.
 * ----------------------------------------------------------------------------------------------*/

type Option = {
  key: string;
  label: string;
  description?: string;
  preview?: string;
  recommended: boolean;
};
type Question = {
  key: string;
  prompt: string;
  options: Option[];
  multi: boolean;
  allowOther: boolean;
  notes: boolean;
};
type Draft = {
  picked: string[];
  otherOn: boolean;
  other: string;
  notesOn: boolean;
  notes: string;
};

const OTHER = "\u0000other";
const SETTLE = "animate-in fade-in-0 duration-state ease-enter";
/** The thread's reading type (`text-chat`, 15/24) and its quiet lines (`text-small`, 13/20) (TYP-21). */
const CHAT_TYPE = "text-chat";
const SMALL_TYPE = "text-small";
/** In a narrow card Skip and the send share the row, at the size of a request's answers. */
const NARROW_BUTTON =
  "@max-sm/question-card:h-11 @max-sm/question-card:flex-1 @max-sm/question-card:text-sm";

const emptyDraft = (): Draft => ({
  picked: [],
  otherOn: false,
  other: "",
  notesOn: false,
  notes: "",
});

type Kept = { page: number; drafts: Record<string, Draft>; settled: string[] };
const keptKey = (name: string) => `vs_question:${name}`;

function readKept(name: string): Kept | null {
  try {
    const kept = JSON.parse(
      sessionStorage.getItem(keptKey(name)) ?? "null",
    ) as Partial<Kept> | null;
    if (!kept?.drafts || !Array.isArray(kept.settled)) return null;
    const drafts = Object.entries(kept.drafts).filter(([, draft]) =>
      Array.isArray(draft?.picked),
    );
    return {
      page: Math.max(0, Math.trunc(Number(kept.page)) || 0),
      drafts: Object.fromEntries(
        drafts.map(([key, draft]) => [key, { ...emptyDraft(), ...draft }]),
      ),
      settled: kept.settled,
    };
  } catch {
    return null;
  }
}

/** Without storage (a private window) a reload starts the questions again. */
function writeKept(name: string, kept: Kept | null) {
  try {
    if (kept) sessionStorage.setItem(keptKey(name), JSON.stringify(kept));
    else sessionStorage.removeItem(keptKey(name));
  } catch {
    // nothing to keep it in
  }
}

/** A question with nothing to pick from: its text field is the whole question. */
const isOpen = (question: Question) =>
  question.allowOther && question.options.length === 0;

function isAnswered(draft: Draft | undefined): boolean {
  if (!draft) return false;
  return (
    draft.picked.length > 0 || (draft.otherOn && draft.other.trim().length > 0)
  );
}

/** True for the Enter that confirms an input method's candidate rather than the field. */
const composing = (event: React.KeyboardEvent) =>
  event.nativeEvent.isComposing || event.keyCode === 229;

/**
 * An agent's questions, one at a time (decision 49): dots and "2 of 3" when there are several, the
 * question, grouped option rows with inset dividers, "Something else" as a field in place
 * (a question with no options is that field alone, open from the start), and
 * Skip with Next, Send or Send all. Keys 1–9 pick while the card holds focus, arrows rove, Enter
 * picks and moves on.
 *
 * `mode="thread"` answers the thread's `data-question` part and settles into a line ("✓ You
 * answered: …"); a new `interactionId` starts clean. `mode="form"` answers an agent's batch
 * together, with several answers per question, own words and a note; `disabled` locks it for a
 * reader who may not answer.
 *
 * @example
 * <QuestionCard mode="thread" data={questions}
 *   onSubmit={(answers) => answer(questions.interactionId, answers)} onSkip={skip} />
 *
 * @example
 * <QuestionCard mode="form" questions={batch} recommended
 *   onSubmit={async (answers) => ((await send(answers)) ? null : "Couldn't send.")} />
 */
function QuestionCard(props: QuestionCardProps) {
  if (props.mode === "thread" && props.data.state !== "open") {
    const {
      mode: _mode,
      data,
      onSubmit: _submit,
      onSkip: _skip,
      pending: _pending,
      error: _error,
      fallback: _fallback,
      keepAs: _keepAs,
      className,
      ...rest
    } = props;
    return (
      <QuestionLine data={data} className={cn(SETTLE, className)} {...rest} />
    );
  }
  if (props.mode === "thread")
    // A new interaction starts clean: no drafts, step or held send carry over.
    return <Stepper key={props.data.interactionId} {...props} />;
  return <Stepper {...props} />;
}

function toQuestions(props: QuestionCardProps): Question[] {
  if (props.mode === "thread")
    return props.data.questions.map((item) => ({
      key: item.id,
      prompt: item.prompt,
      multi: !!item.multi,
      allowOther: item.allowOther,
      notes: false,
      options: item.options.map((option) => ({
        key: option.id,
        label: option.label,
        description: option.description,
        recommended: item.recommended === option.id,
      })),
    }));
  const recommended = props.recommended ?? false;
  // A lone single-answer question with no previews takes no note, as the compact form never did.
  const only = props.questions[0];
  const lone =
    props.questions.length === 1 &&
    !only?.multiSelect &&
    !only?.options.some((option) => option.preview);
  return props.questions.map((question, index) => ({
    key: String(index),
    prompt: question.question,
    multi: !!question.multiSelect,
    allowOther: true,
    notes: !lone,
    options: question.options.map((option, optionIndex) => ({
      key: String(optionIndex),
      label: option.label,
      description: option.description,
      preview: option.preview,
      recommended: recommended && optionIndex === 0,
    })),
  }));
}

function Stepper(props: QuestionCardProps) {
  const {
    mode,
    pending: hostPending = false,
    error: hostError,
    fallback,
    keepAs,
    className,
    ...rest
  } = props;
  const {
    data: _data,
    questions: _questions,
    onSubmit: _onSubmit,
    onSkip: _onSkip,
    disabled: _disabled,
    recommended: _recommended,
    limits: _limits,
    labels: _labels,
    ...divProps
  } = rest as Record<string, unknown>;
  const questions = toQuestions(props);
  const words =
    props.mode === "form"
      ? { ...DEFAULT_LABELS, ...props.labels }
      : DEFAULT_LABELS;
  const limits = {
    other:
      (props.mode === "form" ? props.limits?.other : undefined) ??
      DEFAULT_LIMITS.other,
    notes:
      (props.mode === "form" ? props.limits?.notes : undefined) ??
      DEFAULT_LIMITS.notes,
  };
  const disabled = props.mode === "form" && (props.disabled ?? false);
  const total = questions.length;
  const many = total > 1;
  const id = React.useId();

  const [page, setPage] = React.useState(0);
  const [drafts, setDrafts] = React.useState<Record<string, Draft>>({});
  // The questions answered with Next and not touched since: what Skip still sends.
  const [settledKeys, setSettledKeys] = React.useState<ReadonlySet<string>>(
    new Set(),
  );
  const [restored, setRestored] = React.useState(false);
  const [skipping, setSkipping] = React.useState(false);
  const [status, setStatus] = React.useState<"idle" | "sending" | "sent">(
    "idle",
  );
  const [failure, setFailure] = React.useState<string | null>(null);
  const [active, setActive] = React.useState(false);
  const [shownOption, setShownOption] = React.useState<string | null>(null);
  const optionsRef = React.useRef<HTMLDivElement | null>(null);
  const otherRef = React.useRef<HTMLTextAreaElement | null>(null);
  const moved = React.useRef(false);
  const deciding = React.useRef(false);
  // A thread host may answer a send with `error` instead of a rejection: a newly reported error
  // lets the person try again or skip, with their answers kept. New means it appeared after the
  // send began (none was standing, or the standing one was cleared first), a different text, or
  // one standing when its `pending` ends. A send with no new error stays held until it is answered.
  const errorAtDecide = React.useRef<React.ReactNode>(null);
  const wasPending = React.useRef(hostPending);
  React.useEffect(() => {
    const pendingEnded = wasPending.current && !hostPending;
    wasPending.current = hostPending;
    if (mode !== "thread" || status !== "sending") return;
    if (!hostError) {
      // cleared: whatever the host reports next is a new failure
      errorAtDecide.current = null;
      return;
    }
    if (hostPending) return;
    const before = errorAtDecide.current;
    const text = (e: React.ReactNode) =>
      typeof e === "string" || typeof e === "number" ? String(e) : null;
    const changed =
      !before || (text(hostError) !== null && text(hostError) !== text(before));
    if (pendingEnded || changed) {
      deciding.current = false;
      setStatus("idle");
    }
  }, [mode, status, hostError, hostPending]);

  // Read after mount, so the server's page and the first one here agree.
  React.useEffect(() => {
    const kept = keepAs ? readKept(keepAs) : null;
    if (kept) {
      setPage(kept.page);
      setDrafts(kept.drafts);
      setSettledKeys(new Set(kept.settled));
    }
    setRestored(true);
  }, [keepAs]);
  React.useEffect(() => {
    if (!keepAs || !restored || status === "sent") return;
    if (Object.keys(drafts).length)
      writeKept(keepAs, { page, drafts, settled: [...settledKeys] });
  }, [keepAs, restored, status, page, drafts, settledKeys]);

  const index = Math.min(page, total - 1);
  const question = questions[index]!;
  const last = index >= total - 1;
  const locked = disabled || hostPending || status !== "idle";
  // Skip leaves a thread question to the agent; a form's answers are all required, as before.
  const skippable = mode === "thread";

  /** A question's draft, keeping only options the question still offers. */
  const draftOf = (q: Question, over?: Record<string, Draft>): Draft => {
    const d = over?.[q.key] ?? drafts[q.key] ?? emptyDraft();
    const offered = new Set(q.options.map((o) => o.key));
    return {
      ...d,
      picked: d.picked.filter((key) => offered.has(key)),
      otherOn: d.otherOn || isOpen(q),
    };
  };
  const draft = draftOf(question);
  const answered = isAnswered(draft);
  const choices = [
    ...question.options.map((option) => option.key),
    ...(question.allowOther ? [OTHER] : []),
  ];

  // After the person moves to another question, focus follows: its picked option, else its first,
  // else the field of a question with none.
  React.useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    const rows = optionsRef.current;
    (
      rows?.querySelector<HTMLElement>(
        '[data-slot="question-option-row"][data-picked]',
      ) ??
      rows?.querySelector<HTMLElement>('[data-slot="question-option-row"]') ??
      otherRef.current
    )?.focus();
  }, [index]);

  const go = (next: number) => {
    moved.current = true;
    setShownOption(null);
    setPage(next);
  };
  const settle = (key: string, on: boolean) =>
    setSettledKeys((keys) => {
      const next = new Set(keys);
      if (on) next.add(key);
      else next.delete(key);
      return next;
    });
  const setDraft = (next: Draft) => {
    setDrafts((all) => ({ ...all, [question.key]: next }));
    settle(question.key, false);
  };

  /** Picks (or, for several, toggles) one choice; returns the draft after it. */
  const pick = (key: string): Draft => {
    let next: Draft;
    if (key === OTHER) {
      const on = question.multi ? !draft.otherOn : true;
      next = {
        ...draft,
        otherOn: on,
        picked: question.multi ? draft.picked : [],
      };
      if (on) requestAnimationFrame(() => otherRef.current?.focus());
    } else {
      const picked = question.multi
        ? draft.picked.includes(key)
          ? draft.picked.filter((p) => p !== key)
          : [...draft.picked, key]
        : [key];
      next = {
        ...draft,
        picked,
        otherOn: question.multi ? draft.otherOn : false,
      };
    }
    setDraft(next);
    return next;
  };
  // The rows are already mounted (only their selection changes), so focus moves at once.
  const focusChoice = (key: string) =>
    optionsRef.current
      ?.querySelector<HTMLElement>(
        `[data-choice-index="${choices.indexOf(key)}"]`,
      )
      ?.focus();

  /** The thread's answer to one question: option ids, own words last, joined by ", ". */
  const threadAnswer = (q: Question, d: Draft): string | null => {
    if (!isAnswered(d)) return null;
    const words = d.otherOn ? d.other.trim() : "";
    const parts = [...d.picked, ...(words ? [words] : [])];
    return q.multi ? parts.join(", ") : (parts[0] ?? null);
  };
  const threadAnswers = (of: Question[], all: Record<string, Draft>) => {
    const answers: Record<string, string> = {};
    for (const q of of) {
      const a = threadAnswer(q, draftOf(q, all));
      if (a !== null) answers[q.key] = a;
    }
    return answers;
  };
  const formAnswer = (q: Question, d: Draft): QuestionFormAnswer => {
    const answer: QuestionFormAnswer = {
      selected: q.options
        .filter((o) => d.picked.includes(o.key))
        .map((o) => o.label),
    };
    const other = d.otherOn ? d.other.trim() : "";
    if (other) answer.other = other;
    const notes = d.notesOn ? d.notes.trim() : "";
    if (notes) answer.notes = notes;
    return answer;
  };

  /**
   * One decision per card — Send or Skip — held until the host answers. A thread send holds until
   * its answered or skipped state replaces the card; a throw or rejection lets the person try again.
   * A form send resolves with an error to show, or `null` once sent.
   */
  const decide = (send: () => void | Promise<unknown>, skipped = false) => {
    if (deciding.current) return;
    deciding.current = true;
    setSkipping(skipped);
    errorAtDecide.current = hostError || null;
    setStatus("sending");
    setFailure(null);
    void Promise.resolve()
      .then(send)
      .then((result) => {
        const refused = mode === "form" && typeof result === "string" && result;
        if (keepAs && !refused) writeKept(keepAs, null);
        if (mode !== "form") return;
        deciding.current = false;
        if (refused) {
          setFailure(refused);
          setStatus("idle");
        } else setStatus("sent");
      })
      .catch((caught: unknown) => {
        deciding.current = false;
        // Shown in both modes: the person sees why, and their answers stay to send again.
        setFailure(
          caught instanceof Error ? caught.message : String(caught ?? ""),
        );
        setStatus("idle");
      });
  };

  const send = (over?: Record<string, Draft>) => {
    if (locked) return;
    const all = { ...drafts, ...over };
    // Every question needs an answer; the first open one takes the person back.
    const open = questions.findIndex((q) => !isAnswered(draftOf(q, all)));
    if (open !== -1) {
      go(open);
      return;
    }
    if (props.mode === "thread") {
      const answers = threadAnswers(questions, all);
      const onSubmit = props.onSubmit;
      decide(() => onSubmit(answers));
      return;
    }
    const onSubmit = props.onSubmit;
    const answers = questions.map((q) => formAnswer(q, draftOf(q, all)));
    decide(() => onSubmit(answers));
  };

  /** Moves on, or sends on the last question; `over` carries a pick made in the same keystroke. */
  const advance = (over?: Record<string, Draft>) => {
    if (locked || !isAnswered(draftOf(question, over))) return;
    if (last) return send(over);
    settle(question.key, true);
    go(index + 1);
  };
  /**
   * Ends the questions: what was answered with Next still goes, and the agent decides the rest. With
   * nothing answered they are skipped.
   */
  const skip = () => {
    if (locked || props.mode !== "thread") return;
    const { onSubmit, onSkip } = props;
    const answers = threadAnswers(
      questions.filter((q) => settledKeys.has(q.key)),
      drafts,
    );
    decide(
      () => (Object.keys(answers).length ? onSubmit(answers) : onSkip()),
      true,
    );
  };

  /** Keys on an option row: arrows rove (and pick, for one answer), Enter picks and moves on. */
  const onOptionKeyDown = (
    event: React.KeyboardEvent<HTMLElement>,
    key: string,
  ) => {
    if (locked) return;
    const at = choices.indexOf(key);
    const arrows: Record<string, number> = {
      ArrowDown: 1,
      ArrowRight: 1,
      ArrowUp: -1,
      ArrowLeft: -1,
    };
    const step = arrows[event.key];
    if (step !== undefined) {
      event.preventDefault();
      // Right and Left follow the reading direction.
      const rtl =
        (event.key === "ArrowRight" || event.key === "ArrowLeft") &&
        getComputedStyle(event.currentTarget).direction === "rtl";
      const delta = rtl ? -step : step;
      const next = choices[(at + delta + choices.length) % choices.length]!;
      // A single-answer group selects as focus moves (the radio pattern), but focus stays on Other's row.
      if (!question.multi) {
        if (next === OTHER) setDraft({ ...draft, picked: [], otherOn: true });
        else pick(next);
      }
      focusChoice(next);
      return;
    }
    if (event.key === "Enter" && !composing(event)) {
      event.preventDefault();
      if (question.multi) {
        // Space and click toggle; Enter moves on with what is picked.
        advance();
        return;
      }
      if (key === OTHER) {
        pick(OTHER);
        return;
      }
      advance({ [question.key]: pick(key) });
    }
  };

  // One tab stop for a single-answer group: the picked option, else the first.
  const tabStop = question.multi
    ? null
    : (choices.find((key) =>
        key === OTHER ? draft.otherOn : draft.picked.includes(key),
      ) ?? choices[0]);
  const titleId = `${id}-title`;
  const hasPreview = question.options.some((option) => option.preview);
  const previewed =
    question.options.find((o) => o.key === shownOption) ??
    question.options.find((o) => draft.picked.includes(o.key)) ??
    question.options[0];
  const error = failure ?? hostError;
  const sending = hostPending || status === "sending";
  const hint = last ? fallback : null;

  const row = (key: string, at: number, option?: Option) => {
    const selected = key === OTHER ? draft.otherOn : draft.picked.includes(key);
    return (
      <QuestionOptionRow
        key={key}
        // Number keys belong to the card that holds focus, so two open cards never both pick.
        index={active && !locked ? at : undefined}
        role={question.multi ? "checkbox" : "radio"}
        // The design's grouped rows carry the pick on the mark alone: no row tint (the row's
        // own picked tint is off; its checked state stays for assistive tech).
        selected={false}
        aria-checked={selected}
        data-picked={selected ? "" : undefined}
        disabled={locked}
        tabIndex={tabStop === null || tabStop === key ? 0 : -1}
        data-choice-index={at}
        data-other={key === OTHER ? "" : undefined}
        onSelect={() => {
          pick(key);
          if (key !== OTHER) focusChoice(key);
        }}
        onKeyDown={(event) => onOptionKeyDown(event, key)}
        onFocus={() => option?.preview && setShownOption(key)}
        onPointerEnter={() => option?.preview && setShownOption(key)}
        onPointerLeave={() => setShownOption(null)}
        className={cn(
          // Grouped rows: no box of their own, a divider inset to the words (start 32px).
          "relative min-h-0 rounded-item border-transparent px-2 py-2 hover:border-transparent hover:bg-state-hover data-selected:border-transparent data-selected:bg-transparent",
          at > 0 &&
            "before:pointer-events-none before:absolute before:end-2 before:start-10 before:top-0 before:h-px before:bg-chat-hairline before:content-['']",
        )}
      >
        <span className="flex min-w-0 items-start gap-3">
          <span
            aria-hidden="true"
            data-slot="question-card-mark"
            className={cn(
              "mt-0.75 grid size-4.5 flex-none place-items-center border-[1.5px] transition-colors duration-quick ease-standard",
              question.multi ? "rounded-inline" : "rounded-full",
              selected
                ? "border-primary bg-primary text-primary-foreground"
                : "border-foreground/25",
            )}
          >
            {selected ? (
              question.multi ? (
                <Check strokeWidth={2.5} className="size-3" />
              ) : (
                <span className="size-1.5 rounded-full bg-primary-foreground" />
              )
            ) : null}
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className={cn("block text-foreground", CHAT_TYPE)}>
              {option ? option.label : words.other}
              {option?.recommended ? (
                <span
                  data-slot="question-card-recommended"
                  className={cn(
                    "whitespace-nowrap text-muted-foreground",
                    SMALL_TYPE,
                  )}
                >
                  {" · "}
                  {words.recommended}
                </span>
              ) : null}
            </span>
            {option?.description ? (
              <span
                className={cn(
                  "block text-pretty wrap-anywhere text-muted-foreground",
                  SMALL_TYPE,
                )}
              >
                {option.description}
              </span>
            ) : null}
          </span>
        </span>
      </QuestionOptionRow>
    );
  };

  return (
    <div
      data-slot="question-card"
      data-keeps-place={status === "sent" || disabled ? undefined : ""}
      data-mode={mode}
      data-state={status === "sent" ? "sent" : sending ? "sending" : "open"}
      aria-busy={sending || undefined}
      onFocus={() => setActive(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setActive(false);
      }}
      className={cn(
        "@container/question-card flex min-w-0 flex-col rounded-card border border-chat-hairline px-4 pt-3 pb-3",
        className,
      )}
      {...(divProps as React.HTMLAttributes<HTMLDivElement>)}
    >
      {many ? (
        <div
          data-slot="question-card-progress"
          className="mb-1.5 flex items-center gap-2"
        >
          <span className="flex items-center gap-1">
            {questions.map((q, at) =>
              at < index ? (
                <Button
                  key={q.key}
                  variant="ghost"
                  size="xs"
                  aria-label={`Back to question ${at + 1}`}
                  disabled={locked}
                  onClick={() => go(at)}
                  className="-mx-1 -my-2 h-5 w-auto min-w-0 rounded-capsule px-1 hover:bg-transparent hover:bg-none"
                >
                  <span className="block h-1 w-1.5 rounded-full bg-foreground/40" />
                </Button>
              ) : (
                <span
                  key={q.key}
                  aria-hidden="true"
                  className={cn(
                    "block h-1 rounded-full transition-[width] duration-state ease-standard",
                    at === index
                      ? "w-4 bg-foreground/70"
                      : "w-1.5 bg-foreground/15",
                  )}
                />
              ),
            )}
          </span>
          <span className="text-xs text-muted-foreground tabular-nums">
            {index + 1} of {total}
          </span>
        </div>
      ) : null}
      <h3
        id={titleId}
        data-slot="question-card-title"
        className={cn("font-semibold text-pretty text-foreground", CHAT_TYPE)}
      >
        {question.prompt}
      </h3>
      <div
        ref={optionsRef}
        role={
          isOpen(question) ? undefined : question.multi ? "group" : "radiogroup"
        }
        aria-labelledby={isOpen(question) ? undefined : titleId}
        data-slot="question-card-options"
        className="-mx-2 mt-1.5 flex min-w-0 flex-col"
      >
        {question.options.map((option, at) => row(option.key, at, option))}
        {question.allowOther && !isOpen(question)
          ? row(OTHER, question.options.length)
          : null}
        {question.allowOther && draft.otherOn ? (
          <div
            data-slot="question-card-other"
            className={cn(
              "grid min-w-0 gap-1 pe-2 pb-2",
              isOpen(question) ? "ps-2" : "ps-9.5",
            )}
          >
            <Textarea
              ref={otherRef}
              aria-label={isOpen(question) ? undefined : words.other}
              aria-labelledby={isOpen(question) ? titleId : undefined}
              placeholder={words.otherPlaceholder}
              maxLength={limits.other}
              rows={1}
              value={draft.other}
              disabled={locked}
              onChange={(event) =>
                setDraft({ ...draft, other: event.currentTarget.value })
              }
              onKeyDown={(event) => {
                // Enter moves on; Shift+Enter is a new line.
                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !composing(event)
                ) {
                  event.preventDefault();
                  advance();
                }
              }}
              className={cn("min-h-10", CHAT_TYPE)}
            />
          </div>
        ) : null}
      </div>
      {hasPreview && previewed ? (
        <figure
          data-slot="question-card-preview"
          className="mt-2 flex min-w-0 flex-col gap-1.5"
        >
          <figcaption className="flex min-w-0 gap-1 text-xs text-muted-foreground">
            <span className="shrink-0">{words.preview}</span>
            <span aria-hidden="true">·</span>
            <span className="min-w-0 truncate">{previewed.label}</span>
          </figcaption>
          {previewed.preview ? (
            <pre
              tabIndex={0}
              className="relative max-h-80 min-w-0 overflow-auto rounded-block bg-muted p-3 font-mono text-xs leading-relaxed whitespace-pre text-foreground"
            >
              {previewed.preview}
            </pre>
          ) : null}
        </figure>
      ) : null}
      {question.notes ? (
        <div
          data-slot="question-card-notes"
          className="mt-1 flex min-w-0 flex-col items-start gap-1.5"
        >
          <Button
            variant="ghost"
            size="xs"
            aria-expanded={draft.notesOn}
            aria-controls={draft.notesOn ? `${id}-notes` : undefined}
            disabled={locked}
            onClick={() => setDraft({ ...draft, notesOn: !draft.notesOn })}
            className="-ms-2 text-muted-foreground"
          >
            <PlusIcon
              data-icon="inline-start"
              aria-hidden="true"
              className={cn(
                "transition-transform duration-quick ease-standard",
                draft.notesOn && "rotate-45",
              )}
            />
            {words.addNote}
          </Button>
          {draft.notesOn ? (
            <Textarea
              id={`${id}-notes`}
              aria-label={words.addNote}
              placeholder={words.notesPlaceholder}
              maxLength={limits.notes}
              rows={2}
              value={draft.notes}
              disabled={locked}
              onChange={(event) =>
                setDraft({ ...draft, notes: event.currentTarget.value })
              }
            />
          ) : null}
        </div>
      ) : null}
      {error ? (
        <p
          role="alert"
          data-slot="question-card-error"
          className="mt-2 text-sm wrap-anywhere text-destructive-text"
        >
          {error}
        </p>
      ) : null}
      <div
        data-slot="question-card-footer"
        className="mt-1 flex min-w-0 items-center gap-2 @max-sm/question-card:mt-2 @max-sm/question-card:flex-wrap"
      >
        <span
          data-slot="question-card-hint"
          className="min-w-0 flex-1 text-xs text-muted-foreground @max-sm/question-card:basis-full @max-sm/question-card:empty:hidden"
        >
          {hint}
        </span>
        {skippable ? (
          <Button
            variant="ghost"
            size="sm"
            shape="pill"
            data-slot="question-card-skip"
            aria-label={many ? "Skip the questions" : "Skip this question"}
            loading={sending && skipping}
            disabled={locked}
            onClick={skip}
            className={cn(
              NARROW_BUTTON,
              "px-3 text-muted-foreground hover:text-foreground @max-sm/question-card:bg-secondary @max-sm/question-card:text-secondary-foreground",
            )}
          >
            Skip
          </Button>
        ) : null}
        <Button
          size="sm"
          shape="pill"
          data-slot="question-card-send"
          loading={sending && !skipping && (last || !many)}
          disabled={locked || !answered}
          onClick={() => advance()}
          className={cn(NARROW_BUTTON, "px-3")}
        >
          {!many ? "Send" : last ? "Send all" : "Next"}
        </Button>
      </div>
    </div>
  );
}

/** An answer in words: option ids read as their labels; anything else is the person's own words. */
function answerWords(question: QuestionItem, answer: string | undefined) {
  if (!answer) return "";
  const byId = new Map(question.options.map((o) => [o.id, o.label]));
  if (byId.has(answer)) return byId.get(answer)!;
  if (!question.multi) return answer;
  return answer
    .split(", ")
    .map((part) => byId.get(part) ?? part)
    .join(", ");
}

/**
 * Answered or skipped thread questions as quiet lines: "✓ You answered: …" for one, a fold
 * "Answered 2 questions" for several (a skipped one reads "Skipped"), "You skipped …" when skipped.
 */
function QuestionLine({
  data,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & { data: QuestionData }) {
  const total = data.questions.length;
  const quiet = cn(
    "-mx-2 flex min-h-7 min-w-0 items-center gap-2 px-2 text-muted-foreground",
    SMALL_TYPE,
  );
  if (data.state === "skipped") {
    const n = data.skipped ?? total;
    return (
      <div
        data-slot="question-card-line"
        data-state="skipped"
        className={cn(quiet, className)}
        {...props}
      >
        You skipped {n === 1 ? "the question" : `${n} questions`}.
      </div>
    );
  }
  const answered = data.questions.filter((q) =>
    answerWords(q, data.answers?.[q.id]),
  ).length;
  const line = (question: QuestionItem, prompt?: string) => {
    const words = answerWords(question, data.answers?.[question.id]);
    return (
      <div key={question.id} className={quiet}>
        <Check aria-hidden="true" className="size-4 flex-none" />
        <span className="min-w-0 truncate">
          {words ? (
            <>
              You answered: <span className="text-foreground">{words}</span>
            </>
          ) : (
            "Skipped"
          )}
          {prompt ? <span> · {prompt}</span> : null}
        </span>
      </div>
    );
  };
  return (
    <div
      data-slot="question-card-line"
      data-state="answered"
      className={cn("min-w-0", className)}
      {...props}
    >
      {total === 1 ? (
        line(data.questions[0]!)
      ) : (
        <ThreadBlockGroup
          summary={`Answered ${answered} ${answered === 1 ? "question" : "questions"}`}
        >
          {data.questions.map((question) => line(question, question.prompt))}
        </ThreadBlockGroup>
      )}
    </div>
  );
}

/**
 * `QuestionAnswers` — what a person answered to a form, read-only: each question's header, the
 * picked options, their own words and their note, all in full.
 *
 * @example
 * <QuestionAnswers questions={questions} answers={answers} />
 */
function QuestionAnswers({
  questions,
  answers,
  labels,
  className,
}: QuestionAnswersProps) {
  const words = { ...DEFAULT_LABELS, other: "Something else", ...labels };
  return (
    <dl
      data-slot="question-answers"
      className={cn("grid min-w-0 gap-3 text-sm", className)}
    >
      {questions.map((question, index) => {
        const answer = answers[index];
        const chosen = answer?.selected.join(", ") ?? "";
        const empty = !chosen && !answer?.other;
        return (
          <div
            key={index}
            data-slot="question-answer"
            className="grid min-w-0 gap-0.5"
          >
            <dt className="text-xs font-medium wrap-anywhere text-muted-foreground">
              {question.header}
            </dt>
            {chosen ? (
              <dd className="wrap-anywhere whitespace-pre-wrap">{chosen}</dd>
            ) : null}
            {answer?.other ? (
              <dd className="wrap-anywhere whitespace-pre-wrap">
                {question.options.length ? (
                  <span className="text-muted-foreground">{words.other}: </span>
                ) : null}
                {answer.other}
              </dd>
            ) : null}
            {empty ? (
              <dd className="text-muted-foreground">{words.noAnswer}</dd>
            ) : null}
            {answer?.notes ? (
              <dd className="wrap-anywhere whitespace-pre-wrap">
                <span className="text-muted-foreground">{words.notes}: </span>
                {answer.notes}
              </dd>
            ) : null}
          </div>
        );
      })}
    </dl>
  );
}

export { QuestionAnswers, QuestionCard };
