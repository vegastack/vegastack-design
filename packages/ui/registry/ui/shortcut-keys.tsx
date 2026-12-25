// @vegastack shortcut-keys@0.205.10 sha256-x7ssXijqvTNzdBKGN/vSYRs9Khhd63MID8qEOIseivs=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import {
  formatShortcutKey,
  usePlatform,
  type PlatformOS,
} from "@/components/ui/use-platform";

/* ---
The light half of `shortcuts`: what menus, ⌘K and the `?` overlay need to SHOW bindings — key
parsing, `shortcutTokens`, `ShortcutKeys`, `useShortcutList`, `toShortcutGroups` — without the
registry that RUNS them (`ShortcutProvider`, `ShortcutLayer`, `useShortcut`, in `shortcuts.tsx`).
`DropdownMenu`, `ContextMenu` and `Command` import only this file, so a page that draws a menu
hint does not ship the registry. `shortcuts.tsx` re-exports everything here; import from either.
--- */

/** A binding as listed by {@link useShortcutList}. */
export interface RegisteredShortcut {
  /** Stable id (React key). */
  id: string;
  /** Every alternative, as declared. */
  keys: readonly string[];
  /** What it does. */
  label: string;
  /** The section it is listed under. */
  group: string;
  /** Whether it can fire right now (its layer is on top, or it is global). */
  active: boolean;
}

/** One parsed chord of a binding. Internal. */
export interface Chord {
  meta: boolean;
  ctrl: boolean;
  mod: boolean;
  shift: boolean;
  alt: boolean;
  key: string;
}

const KEY_ALIASES: Record<string, string> = {
  esc: "escape",
  return: "enter",
  space: " ",
  up: "arrowup",
  down: "arrowdown",
  left: "arrowleft",
  right: "arrowright",
  cmd: "mod",
  command: "mod",
  option: "alt",
  control: "ctrl",
  plus: "+",
};

function parseChord(chord: string): Chord {
  // `mod++` is mod and the plus key: split keeps a trailing empty token for it.
  const parts = chord.toLowerCase().split("+");
  const tokens = parts.map((part, i) =>
    part === "" && i === parts.length - 1 ? "+" : part,
  );
  const out: Chord = {
    meta: false,
    ctrl: false,
    mod: false,
    shift: false,
    alt: false,
    key: "",
  };
  for (const raw of tokens.filter(Boolean)) {
    const token = KEY_ALIASES[raw] ?? raw;
    if (token === "mod") out.mod = true;
    else if (token === "meta") out.meta = true;
    else if (token === "ctrl") out.ctrl = true;
    else if (token === "shift") out.shift = true;
    else if (token === "alt") out.alt = true;
    else out.key = token;
  }
  return out;
}

/** Parse one binding (`"g d"` is a two-chord sequence). */
export function parseBinding(binding: string): Chord[] {
  return binding.trim().split(/\s+/).filter(Boolean).map(parseChord);
}

/** A binding's alternatives as a list. Internal. */
export function keysOf(keys: string | readonly string[]): readonly string[] {
  return typeof keys === "string" ? [keys] : keys;
}

/**
 * Where `useShortcutList` reads bindings: a registry (`ShortcutProvider`'s, or the shared default
 * one `shortcuts.tsx` creates when it loads). Internal plumbing between the two halves.
 */
export interface ShortcutSource {
  /** Subscribe to binding changes. */
  subscribe: (listener: () => void) => () => void;
  /** The current listed bindings. */
  getSnapshot: () => readonly RegisteredShortcut[];
}

/** The nearest `ShortcutProvider`'s registry; `null` outside one. Internal. */
export const ShortcutSourceContext = React.createContext<ShortcutSource | null>(
  null,
);

const EMPTY: readonly RegisteredShortcut[] = [];
const relayListeners = new Set<() => void>();
let defaultSource: ShortcutSource | null = null;

// The default registry lives in `shortcuts.tsx`, which may load after a list subscribed here (a
// lazily loaded screen declares the first binding): the relay forwards its changes once it is set.
const defaultRelay: ShortcutSource = {
  subscribe(listener) {
    relayListeners.add(listener);
    return () => {
      relayListeners.delete(listener);
    };
  },
  getSnapshot: () => defaultSource?.getSnapshot() ?? EMPTY,
};

let unsubscribeDefault: (() => void) | null = null;

/**
 * Called by `shortcuts.tsx` with its default registry when it loads. A reload of that module (hot
 * reload) hands in a fresh registry, which replaces the old one. Internal.
 */
export function provideDefaultShortcutSource(source: ShortcutSource): void {
  if (defaultSource === source) return;
  unsubscribeDefault?.();
  defaultSource = source;
  const notify = () => {
    for (const listener of relayListeners) listener();
  };
  unsubscribeDefault = source.subscribe(notify);
  notify();
}

/**
 * `useShortcutList` — every listed binding, live: feed the `?` overlay or a ⌘K "Shortcuts"
 * section. `toShortcutGroups` sections it the way `ShortcutOverlay` takes it.
 *
 * @example
 * const shortcuts = useShortcutList();
 * <CommandGroup heading="Shortcuts">
 *   {shortcuts.map((s) => (
 *     <CommandItem key={s.id}>{s.label}<ShortcutKeys keys={s.keys} className="ms-auto" /></CommandItem>
 *   ))}
 * </CommandGroup>
 */
export function useShortcutList(): readonly RegisteredShortcut[] {
  const source = React.useContext(ShortcutSourceContext) ?? defaultRelay;
  return React.useSyncExternalStore(
    source.subscribe,
    source.getSnapshot,
    () => EMPTY,
  );
}

/** A section of `toShortcutGroups`'s output — the shape `ShortcutOverlay`'s `groups` takes. */
export interface RegisteredShortcutGroup {
  id: string;
  label: string;
  /** `true` when the group's bindings belong to the top layer (listed first). */
  active?: boolean;
  items: { keys: readonly string[]; label: string; when?: boolean }[];
}

/**
 * Section a binding list by `group`, in first-appearance order, each item's keys as display
 * tokens (`["⌘", "K"]`) for `os`.
 *
 * @example
 * <ShortcutOverlay groups={toShortcutGroups(useShortcutList(), os)} />
 */
export function toShortcutGroups(
  shortcuts: readonly RegisteredShortcut[],
  os: PlatformOS,
): RegisteredShortcutGroup[] {
  const groups: RegisteredShortcutGroup[] = [];
  for (const shortcut of shortcuts) {
    let group = groups.find((g) => g.label === shortcut.group);
    if (!group) {
      group = { id: shortcut.group, label: shortcut.group, items: [] };
      groups.push(group);
    }
    group.items.push({
      keys: shortcutTokens(shortcut.keys[0] ?? "", os),
      label: shortcut.label,
    });
  }
  return groups;
}

const DISPLAY: Record<string, string> = {
  escape: "Esc",
  arrowup: "↑",
  arrowdown: "↓",
  arrowleft: "←",
  arrowright: "→",
  " ": "Space",
  tab: "Tab",
  delete: "Del",
};

/**
 * One binding as display tokens for `os`: `"mod+shift+k"` → `["⌘", "⇧", "K"]` on a Mac,
 * `["Ctrl", "Shift", "K"]` elsewhere; a sequence (`"g d"`) → `["G", "D"]`.
 *
 * @example
 * shortcutTokens("mod+enter", "mac"); // ["⌘", "⏎"]
 */
export function shortcutTokens(binding: string, os: PlatformOS): string[] {
  const out: string[] = [];
  for (const chord of parseBinding(binding)) {
    if (chord.ctrl) out.push(formatShortcutKey("ctrl", os));
    if (chord.alt) out.push(formatShortcutKey("alt", os));
    if (chord.shift) out.push(formatShortcutKey("shift", os));
    if (chord.mod || chord.meta) out.push(formatShortcutKey("mod", os));
    const named = DISPLAY[chord.key];
    if (named) out.push(named);
    else if (chord.key === "enter" || chord.key === "backspace")
      out.push(formatShortcutKey(chord.key, os));
    else out.push(chord.key.length === 1 ? chord.key.toUpperCase() : chord.key);
  }
  return out;
}

/** Props accepted by `ShortcutKeys`. */
export interface ShortcutKeysProps extends React.ComponentProps<
  typeof KbdGroup
> {
  /** The binding to show (`"mod+k"`), or a list of alternatives — the first is shown. */
  keys: string | readonly string[];
}

/**
 * `ShortcutKeys` — a binding drawn as `Kbd` chips in the reader's platform glyphs: the one hint
 * for tooltips (pass the same string to `TooltipContent shortcut`), menu rows and ⌘K.
 *
 * @example
 * <DropdownMenuItem>New task<ShortcutKeys keys="mod+n" className="ms-auto" /></DropdownMenuItem>
 */
export function ShortcutKeys({ keys, className, ...props }: ShortcutKeysProps) {
  const { os } = usePlatform();
  const tokens = shortcutTokens(keysOf(keys)[0] ?? "", os);
  return (
    <KbdGroup
      data-slot="shortcut-keys"
      className={cn("shrink-0", className)}
      {...props}
    >
      {tokens.map((token, index) => (
        <Kbd key={`${index}-${token}`}>{token}</Kbd>
      ))}
    </KbdGroup>
  );
}
