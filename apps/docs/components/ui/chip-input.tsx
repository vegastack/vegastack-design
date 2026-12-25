// @vegastack chip-input@0.205.10 sha256-ACt1S3pL1IEZ5SxolpAMCbAWok+xu/4dQGXUd6pkDok=

"use client";

import * as React from "react";
import { cn, mergeRefs } from "@vegastack/design";
import { InputGroup, InputGroupInput } from "@/components/ui/input-group";
import { Tag } from "@/components/ui/tag-group";
import { useAnnouncer } from "@/components/ui/use-announcer";

/* ---
`ChipInput` exists because nothing in the roster can commit an arbitrary token:
`TagGroup` is a display list with no input, and Base UI's Combobox value model is
selection-from-items — there is no create seam. Domains, e-mail recipients, tags,
webhook events all need "type, Enter/comma/paste, chip".

The field chrome is upstream's `InputGroup`, imported rather than restated: border,
focus border, invalid hairline, disabled wash and the dark-mode fill are all its own, and
the inner control is `InputGroupInput`, which is upstream `Input` flattened into the box.
What stays local is the one thing upstream has no counterpart for — a field whose content
WRAPS, so the box grows with the chips instead of holding a single 32px line. The chip is
the real `Tag`, which already ships `onRemove` and a compliant 24px hit area.

Validation model: entries are ADDED and marked, not silently dropped. A pasted list of
20 addresses with 2 typos should show 20 chips with 2 flagged for fixing — a per-chip
`data-invalid` (the one channel `Tag`/`Combobox` lack) — while duplicates are the only
rejected class. Accepted/invalid/duplicate outcomes are announced politely, and every
refusal (a duplicate, an entry past `max`) and every invalid entry also shows as one short
line under the box until the next keystroke — a sighted user would otherwise see the typed
text stay put with no reason. `validate` may give that line its words by returning them; it
then says what to fix rather than that something is wrong, and those words stay for as long as
a chip they describe does, a chip the field started with included. That line is a visual copy
of what is spoken, so it is `aria-hidden`; the live region stays the one spoken channel, and
the field's description carries the lasting words.

Deliberately NOT done here:
- No suggestion popup. An autocomplete-backed chip field is a Combobox composition, not
  this component — building it in would re-implement filtering Base UI already owns.
- No TagGroup re-export. Its `max`/`+N` collapse is display-list semantics; an editable
  field must keep every chip reachable.
- No hue prop on chips. `Tag` hue is decorative labelling, never status — invalid is the
  only state a chip carries here, and it is not a colour alone (border + description).
--- */

/**
 * The wrapping layout, and nothing else: upstream's `InputGroup` is a single-line box
 * (`h-8`, `items-center`), and a chip field is a growing one. Height becomes `auto` over a
 * one-line floor, children wrap, and the inner `InputGroupInput` keeps a 24px minimum box —
 * a replaced element cannot host a `::before` hit area, so its own box must meet the pointer
 * floor (A11Y-2). Every colour, border and state in the box is `InputGroup`'s, bar the disabled dim below.
 */
const chipFieldLayout = [
  "h-auto min-h-8 flex-wrap items-center gap-1 p-1",
  "[&_[data-slot=input-group-control]]:h-full [&_[data-slot=input-group-control]]:min-h-6 [&_[data-slot=input-group-control]]:min-w-12 [&_[data-slot=input-group-control]]:flex-1 [&_[data-slot=input-group-control]]:px-1.5 [&_[data-slot=input-group-control]]:py-0",
].join(" ");

/**
 * Disabled, the box keeps `InputGroup`'s wash but not its `opacity-50`: a chip is text, and text is
 * never dimmed with opacity. The chips take the muted ink instead, readable (AA) on every surface.
 */
const chipFieldDisabled =
  "has-disabled:opacity-100 [&_[data-slot=tag]]:text-muted-foreground";

/** Props accepted by `ChipInput`. */
export interface ChipInputProps {
  /** Controlled chip list. Pair with `onValueChange`; omit for uncontrolled use.
   * @default undefined
   */
  value?: string[];
  /**
   * Initial chips for uncontrolled use.
   * @default []
   */
  defaultValue?: string[];
  /** Fired with the next chip list on every add or remove.
   * @default undefined
   */
  onValueChange?: (value: string[]) => void;
  /**
   * Normalise a raw entry before it is committed (and before duplicate
   * checking). The default trims whitespace.
   * @default (raw) => raw.trim()
   */
  normalize?: (raw: string) => string;
  /**
   * Per-chip validity. Invalid entries are still **added**, marked with
   * `data-invalid` on their chip, described as invalid for assistive tech, and
   * flip the whole field invalid until fixed or removed —
   * a pasted list keeps every entry visible instead of silently dropping the
   * malformed ones.
   *
   * `true`, `null` and `undefined` mean valid. `false` means invalid, reported as "1 entry is
   * invalid"; an empty string counts as `false`. Any other string means invalid, and is the
   * message itself: announced, read with the chip and the field, and shown under the box for as
   * long as such a chip stays. Entries that share a message report it once, so keep it about the
   * rule ("Enter a site like example.com"), not the entry.
   * @default undefined
   */
  validate?: (chip: string) => boolean | string | null | undefined;
  /**
   * Pattern the paste handler splits on, in addition to the Enter/comma commit
   * keys.
   * @default /[,\n]/
   */
  splitOn?: RegExp;
  /**
   * Allow the same chip twice. When `false`, a duplicate entry is rejected and
   * announced.
   * @default false
   */
  allowDuplicates?: boolean;
  /** Placeholder for the inner input while the field has room.
   * @default undefined
   */
  placeholder?: string;
  /** Accessible name for the inner input. Inside a `Field` the `FieldLabel` names it; standalone,
   * the control must never be unnamed.
   * @default undefined
   */
  "aria-label"?: string;
  /**
   * Submits every chip with a surrounding `<form>` under this name — one value per chip, the way
   * a multi-select posts.
   * @default undefined
   */
  name?: string;
  /**
   * The most chips the field accepts. At the cap, further entries are not added and the reason is
   * announced.
   * @default undefined
   */
  max?: number;
  /**
   * The copy announced when an entry is refused at `max`.
   * @default (max) => `Up to ${max} entries`
   */
  maxLabel?: (max: number) => string;
  /**
   * The most characters one chip may hold, counted after `normalize` (`String.length`, as a
   * server counts it). A longer entry is not added: a typed one stays in the input and a pasted one
   * comes back into it, and the reason (`maxLengthLabel`) is announced and shown under the box.
   * Checked when an entry commits, never while an IME is composing.
   * @default undefined
   */
  maxLength?: number;
  /**
   * The copy announced and shown when an entry is refused for `maxLength` — the host's words.
   * @default (maxLength) => `Up to ${maxLength} characters per entry`
   */
  maxLengthLabel?: (maxLength: number) => string;
  /**
   * Called when the text in the input that isn't a chip yet changes: `null` when the input is
   * empty, else the text and whether a commit refused it (too long, past `max`) — so a host's
   * form can hold its submit instead of dropping what was typed.
   * @default undefined
   */
  onPendingChange?: (
    pending: { text: string; refused: boolean } | null,
  ) => void;
  /**
   * Disables the field and every chip's remove button.
   * @default false
   */
  disabled?: boolean;
  /** Extra classes for the root column (`data-slot="chip-input-root"`) that holds the box and
   * its refusal line — where layout classes (`flex-1`, `col-span-*`, a min width) belong.
   * @default undefined
   */
  className?: string;
  /**
   * Ref forwarded to the field box `<div>` (`data-slot="chip-input"`), which carries the
   * `data-invalid` and `data-disabled` state.

   * @default undefined
   */
  ref?: React.Ref<HTMLDivElement>;
  /**
   * Ref forwarded to the inner `<input>`.

   * @default undefined
   */
  inputRef?: React.Ref<HTMLInputElement>;
}

const defaultNormalize = (raw: string) => raw.trim();
const defaultMaxLabel = (max: number) => `Up to ${max} entries`;
const defaultMaxLengthLabel = (maxLength: number) =>
  `Up to ${maxLength} characters per entry`;
const DEFAULT_SPLIT = /[,\n]/;

/**
 * `ChipInput` — free-token entry: type, then <kbd>Enter</kbd> or comma to
 * commit a chip; paste splits on the same delimiters; <kbd>Backspace</kbd> in
 * the empty input removes the last chip. The box is upstream's `InputGroup`, grown
 * to wrap; the chips are real `Tag`s (24px remove targets included); and validation
 * is per-chip — invalid entries stay visible with `data-invalid` instead of being
 * silently dropped.
 *
 * @example
 * const [emails, setEmails] = React.useState<string[]>([]);
 * <ChipInput
 *   aria-label="Recipients"
 *   value={emails}
 *   onValueChange={setEmails}
 *   validate={(chip) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(chip)}
 *   placeholder="Add recipients…"
 * />
 */
export function ChipInput({
  value: controlledValue,
  defaultValue = [],
  onValueChange,
  normalize = defaultNormalize,
  validate,
  splitOn = DEFAULT_SPLIT,
  allowDuplicates = false,
  placeholder,
  "aria-label": ariaLabel,
  name,
  max,
  maxLabel = defaultMaxLabel,
  maxLength,
  maxLengthLabel = defaultMaxLengthLabel,
  onPendingChange,
  disabled = false,
  className,
  ref,
  inputRef,
}: ChipInputProps) {
  // Chip list — controlled when `value` is provided, else internal.
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const isControlled = controlledValue !== undefined;
  const chips = isControlled ? controlledValue : internalValue;
  const [draft, setDraft] = React.useState("");
  // The input holds text a commit refused (too long, past `max`), until it changes.
  const [refused, setRefused] = React.useState(false);
  const pendingRef = React.useRef(onPendingChange);
  React.useLayoutEffect(() => {
    pendingRef.current = onPendingChange;
  });
  const pending = draft.trim() ? draft : "";
  React.useEffect(() => {
    pendingRef.current?.(pending ? { text: pending, refused } : null);
  }, [pending, refused]);
  // The visible copy of the last refusal or invalid entry; cleared by the next keystroke.
  const [notice, setNotice] = React.useState<{
    text: string;
    invalid: boolean;
  } | null>(null);
  // One announcer, one policy, one live region — `use-announcer` owns the
  // sequence keying that makes an IDENTICAL consecutive announcement (a second
  // rejected duplicate) mutate the DOM and re-announce.
  const { announce: setAnnouncement, Announcer } = useAnnouncer();
  const describeId = React.useId();

  const commitValue = React.useCallback(
    (next: string[]) => {
      if (!isControlled) setInternalValue(next);
      onValueChange?.(next);
    },
    [isControlled, onValueChange],
  );

  // What `validate` says of a chip: `null` when valid, else its message (`""` when it has none).
  const chipProblem = React.useCallback(
    (chip: string): string | null => {
      const verdict = validate?.(chip);
      if (verdict === false) return "";
      return typeof verdict === "string" ? verdict : null;
    },
    [validate],
  );
  const problems = chips.map((chip) => chipProblem(chip));
  const hasInvalidChip = problems.some((problem) => problem !== null);
  // The words `validate` gave the chips now in the field, once each.
  const chipMessages = [...new Set(problems.filter(Boolean))].join(" · ");

  // The reject/invalid cue is the group border flipping destructive via `data-invalid`. The
  // shake that used to accompany it is gone from here: validation MOTION belongs to `Field`,
  // which owns it once for every control it wraps (audit D5). A ChipInput inside a `<Field
  // error=…>` still shakes; a per-chip rejection is a border + a text description, which is
  // the non-destructive contract this component already documents.
  // Removing a chip via its own button unmounts the focused element — return
  // focus to the field's input instead of letting it fall to <body>.
  const internalInputRef = React.useRef<HTMLInputElement | null>(null);
  const mergedInputRef = React.useMemo(
    () => mergeRefs(inputRef, internalInputRef),
    [inputRef],
  );

  /**
   * Commit one or more raw entries (typed or pasted). Returns whether the input may clear, and
   * the entries refused for `maxLength`, which go back into the input so nothing typed is lost.
   */
  const addEntries = React.useCallback(
    (
      raws: string[],
    ): { clear: boolean; tooLong: string[]; overCap: string[] } => {
      const next = [...chips];
      let added = 0;
      let invalid = 0;
      const messages = new Set<string>();
      // An entry with no message is reported by the count, which takes in every invalid entry.
      let unexplained = false;
      let duplicates = 0;
      let overMax = 0;
      const tooLong: string[] = [];
      const overCap: string[] = [];
      for (const raw of raws) {
        const chip = normalize(raw);
        if (chip.length === 0) continue;
        if (maxLength !== undefined && chip.length > maxLength) {
          // The entry as typed, never its normalised form: retrying it normalises it once.
          tooLong.push(raw);
          continue;
        }
        if (!allowDuplicates && next.includes(chip)) {
          duplicates += 1;
          continue;
        }
        if (max !== undefined && next.length >= max) {
          overMax += 1;
          overCap.push(raw);
          continue;
        }
        next.push(chip);
        added += 1;
        const problem = chipProblem(chip);
        if (problem !== null) invalid += 1;
        if (problem) messages.add(problem);
        else if (problem === "") unexplained = true;
      }
      if (added > 0) commitValue(next);
      // Voice: sentence case, no "successfully", counts only when they inform.
      const parts: string[] = [];
      if (added > 0)
        parts.push(
          added === 1
            ? `Added ${next[next.length - 1]}`
            : `Added ${added} entries`,
        );
      parts.push(...messages);
      if (unexplained)
        parts.push(
          invalid === 1
            ? "1 entry is invalid"
            : `${invalid} entries are invalid`,
        );
      if (duplicates > 0)
        parts.push(
          duplicates === 1
            ? "1 duplicate skipped"
            : `${duplicates} duplicates skipped`,
        );
      if (overMax > 0 && max !== undefined) parts.push(maxLabel(max));
      if (tooLong.length > 0 && maxLength !== undefined)
        parts.push(maxLengthLabel(maxLength));
      if (parts.length > 0) setAnnouncement(parts.join(" · "));
      // The visible line names only what didn't go as typed — never the plain "Added …".
      const refusals = parts.slice(added > 0 ? 1 : 0);
      setNotice(
        refusals.length > 0
          ? {
              text: refusals.join(" · "),
              invalid: invalid > 0 || tooLong.length > 0,
            }
          : null,
      );
      // A refused entry at the cap stays in the input, so nothing typed is lost.
      return { clear: added > 0 || duplicates > 0, tooLong, overCap };
    },
    [
      chips,
      normalize,
      allowDuplicates,
      max,
      maxLabel,
      maxLength,
      maxLengthLabel,
      chipProblem,
      commitValue,
      setAnnouncement,
    ],
  );

  const removeChip = React.useCallback(
    (index: number) => {
      const removed = chips[index];
      const next = chips.filter((_, i) => i !== index);
      commitValue(next);
      setNotice(null);
      if (removed != null) setAnnouncement(`Removed ${removed}`);
      internalInputRef.current?.focus();
    },
    [chips, commitValue, setAnnouncement],
  );

  /**
   * Entries too long to add, back in the input as typed, joined by the separator the text used
   * (so committing again splits them the same way).
   */
  const rejoin = React.useCallback(
    (text: string, entries: string[]) => {
      // A separator that gives back exactly these entries when the text is split again.
      const roundTrips = (separator: string) => {
        const back = entries.join(separator).split(splitOn);
        return (
          back.length === entries.length &&
          back.every((entry, i) => entry === entries[i])
        );
      };
      // The ones the text used, unless they hold a line break (a one-line input drops it); then
      // the common ones the pattern splits on cleanly. A pattern that splits on line breaks
      // alone can't hold two entries on one line: they are kept, joined by a space.
      const used = [
        ...text.matchAll(
          new RegExp(splitOn.source, `${splitOn.flags.replace(/[gy]/g, "")}g`),
        ),
      ]
        .map((match) => match[0])
        .filter((separator) => separator !== "" && !/[\r\n]/.test(separator));
      const separator =
        [...used, ",", ";", ":", "|", "\t", " "].find(roundTrips) ?? " ";
      return entries.join(separator);
    },
    [splitOn],
  );

  const commitDraft = React.useCallback(() => {
    if (draft.trim().length === 0) return;
    const parts = draft.split(splitOn);
    const { clear, tooLong, overCap } = addEntries(parts);
    // What couldn't be added stays in the input — a lone entry exactly as typed. Entries past
    // `max` stay too for a host that tracks the input (`onPendingChange`).
    const back = onPendingChange ? [...tooLong, ...overCap] : tooLong;
    if (back.length > 0) {
      if (parts.length > 1) setDraft(rejoin(draft, back));
      setRefused(true);
    } else if (clear) setDraft("");
    else setRefused(true);
  }, [draft, addEntries, splitOn, rejoin, onPendingChange]);

  // The last refusal while it lasts, else the words the chips in the field still carry.
  const line =
    notice ?? (chipMessages ? { text: chipMessages, invalid: true } : null);

  return (
    // The column that puts the refusal line UNDER the box wherever the field sits (a Field,
    // a row's actions). `className` lands here, so layout classes (`flex-1`, `col-span-*`,
    // `self-*`, a min width) still place the field in the consumer's layout; `ref` and every
    // state attribute stay on the box.
    <div
      data-slot="chip-input-root"
      className={cn("flex min-w-0 flex-col gap-1.5", className)}
    >
      <InputGroup
        ref={ref}
        data-slot="chip-input"
        data-field-group=""
        data-invalid={hasInvalidChip ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={cn(chipFieldLayout, disabled && chipFieldDisabled)}
      >
        {chips.map((chip, index) => {
          const problem = problems[index] ?? null;
          const invalid = problem !== null;
          return (
            <Tag
              // Duplicate chips are only possible with `allowDuplicates` — key by
              // position then, identity otherwise.
              key={allowDuplicates ? `${chip}-${index}` : chip}
              data-invalid={invalid ? "" : undefined}
              className={cn(
                invalid && "border-destructive/50 text-destructive-text",
              )}
              onRemove={disabled ? undefined : () => removeChip(index)}
              removeLabel={`Remove ${chip}`}
            >
              {chip}
              {invalid ? (
                // Real text in the accessible name — aria-description is an
                // ARIA 1.3 draft with no shipped AT support.
                <span className="sr-only">
                  , invalid entry{problem ? `: ${problem}` : null}
                </span>
              ) : null}
            </Tag>
          );
        })}
        <InputGroupInput
          ref={mergedInputRef}
          aria-label={ariaLabel}
          aria-describedby={hasInvalidChip ? describeId : undefined}
          aria-invalid={
            hasInvalidChip ||
            // Opt-in: only a host tracking the input (`onPendingChange`) gets the refused state.
            (onPendingChange !== undefined && refused && pending !== "") ||
            undefined
          }
          placeholder={chips.length === 0 ? placeholder : undefined}
          disabled={disabled}
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            setNotice(null);
            setRefused(false);
          }}
          onKeyDown={(event) => {
            // Never commit mid-IME-composition — Enter there accepts the
            // candidate, not the chip. The composition's last Enter can arrive with
            // `isComposing` false and `keyCode` 229, so both are checked.
            if (event.nativeEvent.isComposing || event.keyCode === 229) return;
            if (event.key === "Enter" || event.key === ",") {
              event.preventDefault();
              commitDraft();
            } else if (
              event.key === "Backspace" &&
              draft.length === 0 &&
              chips.length > 0
            ) {
              event.preventDefault();
              removeChip(chips.length - 1);
            }
          }}
          onBlur={commitDraft}
          onPaste={(event) => {
            const text = event.clipboardData.getData("text");
            // `split`, never `.test()` — a caller-supplied /g regex would make
            // `test` stateful and silently drop alternate pastes.
            const parts = text.split(splitOn);
            if (parts.length < 2) return;
            event.preventDefault();
            const { tooLong, overCap } = addEntries(parts);
            // A pasted entry too long to add lands in the input instead of being dropped — and,
            // for a host that tracks the input (`onPendingChange`), one past `max` too.
            const back = onPendingChange ? [...tooLong, ...overCap] : tooLong;
            if (back.length > 0) setRefused(true);
            if (back.length > 0)
              // What was already typed keeps its own entries (split as a commit would).
              setDraft((current) =>
                rejoin(`${current}\n${text}`, [
                  ...(current.trim()
                    ? current.split(splitOn).filter((entry) => entry.trim())
                    : []),
                  ...back,
                ]),
              );
          }}
        />
        {/* DS-21: the form value — one hidden input per chip under `name`. */}
        {name
          ? chips.map((chip, index) => (
              <input
                key={`${chip}-${index}`}
                type="hidden"
                name={name}
                value={chip}
              />
            ))
          : null}
        {/* Static description target — separate from the live region so the
          field's description never carries stale transient announcements. */}
        <span id={describeId} className="sr-only">
          {chipMessages || "Some entries are invalid"}
        </span>
        <Announcer />
      </InputGroup>
      {line ? (
        // `w-0 min-w-full`: the line wraps at the box's width instead of widening it.
        <p
          aria-hidden="true"
          data-slot="chip-input-notice"
          className={cn(
            "w-0 min-w-full text-sm",
            line.invalid ? "text-destructive-text" : "text-muted-foreground",
          )}
        >
          {line.text}
        </p>
      ) : null}
    </div>
  );
}
