// @vegastack editable-cell@0.249.0 sha256-9+QwQmAULDAqbQ6FjuNmoI64KT1yuLFOgPnquDKnirI=

"use client";

import * as React from "react";

/* ---
Failed saves of `EditableCell`, apart from it: an app gives the provider once, around everything, and
its first load shouldn't carry the cell with its date and select editors for that.
--- */

/** What a failed save's error means. */
export interface EditableCellFailure {
  /**
   * `away`: no answer, so the same words may be sent again by themselves. `again`: a fault worth
   * another try by hand. `refused`: the same words would be refused again, so only the reason shows.
   */
  kind: "away" | "again" | "refused";
  /**
   * What the person reads under the value.
   * @default the error's message; for `away`, "Not saved yet"
   */
  message?: string;
}

/** What only the app knows about failed saves (`EditableCellSavesProvider`). */
export interface EditableCellSaves {
  /** Reads the error `onSave` rejected with. */
  failure: (error: unknown) => EditableCellFailure;
  /**
   * Runs `attempt` once the server may be back, until it answers `"done"` (saved, or refused).
   * Returns the stop.
   */
  whenBack: (attempt: () => Promise<"done" | "away">) => () => void;
  /** A value failed to save and is kept: ask before the page goes. Returns what ends that. */
  hold: () => () => void;
  /** The words of a field that is gone couldn't be saved: the app tells the person, with the words. */
  left: (words: string, label: string, error: unknown) => void;
}

export const SavesContext = React.createContext<EditableCellSaves | null>(null);

/**
 * Tells every `EditableCell` below what a failed save means and when to try again. Once, around the
 * app. Without it a cell with a `saveKey` keeps a failed value too, and waits for Try again.
 *
 * @example
 * <EditableCellSavesProvider value={saves}>{children}</EditableCellSavesProvider>
 */
export function EditableCellSavesProvider({
  value,
  children,
}: {
  value: EditableCellSaves;
  children: React.ReactNode;
}) {
  return <SavesContext value={value}>{children}</SavesContext>;
}

/** What an unsaved value says when its server never answered. */
const NOT_SAVED = "Not saved yet";

type UnsavedReason = Required<EditableCellFailure>;

/** A field: its `saveKey`, or for a cell without one a key of its own. */
export type FieldKey = string | symbol;

/** A value on its way to the server, or not saved yet. It may outlive the cells that show it. */
export interface UnsavedValue {
  next: string;
  /** Null while its first save is still on its way. */
  failed: UnsavedReason | null;
  /** How it is sent: its cell's own `onSave`, the newest while the cell is there. */
  send: (next: string) => void | Promise<void>;
  /** Sends it again; the attempt under way when there is one. */
  attempt: () => Promise<"done" | "away">;
  /** Nothing is sent or shown any more; an answer still on its way is ignored. */
  drop: () => void;
}

interface Kept extends UnsavedValue {
  /** `drop`, for a value that takes its place: the cells hear of that one. */
  end: () => void;
  /** No cell shows it any more: words nothing sends again by itself are handed to the app. */
  leave: () => void;
}

/** What happened to a field's value. `dropped` also where it never reached the server. */
type News = "sent" | "failed" | "saved" | "dropped";
type Listener = (news: News, entry: UnsavedValue) => void;

// By field, not by cell: a record's page and its peek show, send and drop the same value.
const kept = new Map<FieldKey, Kept>();
const cells = new Map<FieldKey, Set<Listener>>();

/** The field's value that isn't saved yet. */
export const unsavedOf = (key: FieldKey): UnsavedValue | null =>
  kept.get(key) ?? null;

/** Tells a cell what happens to its field's value, until it is gone. */
export function watchUnsaved(key: FieldKey, listener: Listener): () => void {
  const watching = cells.get(key) ?? new Set();
  cells.set(key, watching.add(listener));
  return () => {
    watching.delete(listener);
    if (watching.size === 0 && cells.get(key) === watching) cells.delete(key);
    // Not a cell that is only set up again (its effect runs right after).
    setTimeout(() => {
      if (!cells.has(key)) kept.get(key)?.leave();
    });
  };
}

/**
 * Drops every value kept under a `saveKey`: for whoever signs in next, nothing is shown and nothing
 * is sent.
 */
export function dropUnsavedValues(): void {
  for (const entry of [...kept.values()]) entry.drop();
}

/** Keeps `next`, sent once as `sent`, until it is saved, replaced, dropped or handed over. */
export function keepUnsaved(
  key: FieldKey,
  next: string,
  sent: Promise<void>,
  {
    send,
    words,
    name,
    saves,
    reverted,
  }: {
    send: UnsavedValue["send"];
    /** `next` as the person read it. */
    words: string;
    name: string;
    saves: EditableCellSaves | null;
    /** For a field without a `saveKey`: a rejected value isn't kept, whoever still shows it. */
    reverted?: (error: unknown) => void;
  },
): void {
  let over = false;
  let underway: Promise<"done" | "away"> | null = null;
  let stopAsking: (() => void) | null = null;
  let release: (() => void) | null | undefined = null;
  let lastError: unknown;

  const tell = (news: News) =>
    cells.get(key)?.forEach((listener) => listener(news, entry));
  const settle = async (answer: Promise<void>): Promise<"done" | "away"> => {
    try {
      await answer;
    } catch (error) {
      return over ? "done" : fail(error);
    }
    if (over) return "done";
    entry.end();
    tell("saved");
    return "done";
  };
  const fail = (error: unknown): "done" | "away" => {
    if (reverted) {
      entry.drop();
      reverted(error);
      return "done";
    }
    lastError = error;
    release ??= saves?.hold();
    const { kind, message: said } = saves?.failure(error) ?? { kind: "again" };
    const message =
      said ??
      (kind === "away"
        ? NOT_SAVED
        : (error instanceof Error && error.message) || `Couldn't save ${name}`);
    entry.failed = { message, kind };
    if (kind === "away") stopAsking ??= saves!.whenBack(() => entry.attempt());
    else {
      stopAsking?.();
      stopAsking = null;
    }
    tell("failed");
    return kind === "away" ? "away" : "done";
  };
  const track = (answer: Promise<void>) =>
    (underway = settle(answer).finally(() => {
      underway = null;
      // Its cell went away meanwhile: only now is it known what becomes of the words.
      if (!cells.has(key)) entry.leave();
    }));

  const entry: Kept = {
    next,
    failed: null,
    send,
    attempt: async () =>
      over ? "done" : (underway ?? track((async () => entry.send(next))())),
    end: () => {
      over = true;
      stopAsking?.();
      release?.();
      if (kept.get(key) === entry) kept.delete(key);
    },
    drop: () => {
      if (over) return;
      entry.end();
      tell("dropped");
    },
    leave: () => {
      // Without a provider nobody takes the words: they wait for a cell with this key.
      if (over || underway || !saves) return;
      if (!entry.failed || entry.failed.kind === "away") return;
      entry.end();
      saves.left(words, name, lastError);
    },
  };
  // Only the last value typed counts: an earlier one still on its way says nothing any more.
  kept.get(key)?.end();
  kept.set(key, entry);
  tell("sent");
  void track(sent);
}
