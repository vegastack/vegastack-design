// @vegastack shortcuts@0.174.0 sha256-9aky59XITrOG6Hg9qusJW+Y4EKM11QTaHslztmiYAdQ=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import {
  detectPlatformOs,
  formatShortcutKey,
  isEditableTarget,
  usePlatform,
  type PlatformOS,
} from "@/components/ui/use-platform";

/* ---
`Shortcuts` is the one keyboard-shortcut registry (polish L14/L16). A binding is declared once —
keys, label, group, handler, when — and the same declaration runs the key, lists itself in the
`?` overlay and the ⌘K "Shortcuts" section, and draws its hint (`ShortcutKeys`) in a tooltip or a
menu row. Before it, every surface kept its own `keydown` listener and its own hand-typed list.

The rules it enforces, so no caller re-implements them:
- **Top layer only.** A binding belongs to the layer it was declared in. The provider is the root
  layer; a `ShortcutLayer` (a dialog's or a sheet's content) pushes a layer while active, and only
  the top layer's bindings fire. Root bindings also stand down while any modal dialog is open or
  focus is inside a menu, listbox, tree or grid (they own their own letters and arrows).
  `global: true` opts a binding out (⌘K search works over a sheet).
- **Typing is never a shortcut.** In an input, textarea, select or contenteditable only ⌘/Ctrl
  chords fire (⌘Enter sends); a plain `j` types a `j`. `allowInInput` overrides.
- **A nearer handler wins.** An event already `defaultPrevented` is left alone.

Deliberately NOT done here: Escape. Base UI closes the top layer on Escape and returns focus to its
trigger; a registry binding for it would fight that. Rebinding and persistence are app policy.

Key syntax: a chord is `+`-joined, lower-case names (`mod+k`, `mod+shift+p`, `mod+enter`, `?`,
`j`, `escape`, `arrowdown`); `mod` is ⌘ on a Mac and Ctrl elsewhere. A space separates a sequence
(`g d`: G, then D within a second). Pass an array for alternatives (`["mod+n", "c"]`).
--- */

/** The canonical keys every app shares (L14) — use these, never a private chord for the same job. */
export const CANONICAL_SHORTCUTS = Object.freeze({
  search: "mod+k",
  ask: "mod+j",
  create: ["mod+n", "c"],
  panel: "mod+.",
  send: "mod+enter",
  next: "j",
  previous: "k",
  shortcuts: "?",
} as const);

/** Options for {@link useShortcut}. */
export interface ShortcutOptions {
  /** One binding (`"mod+k"`, `"g d"`) or alternatives (`["mod+n", "c"]`); the first is shown. */
  keys: string | readonly string[];
  /** What it does, verb + noun ("Open search"). Listed in the overlay and ⌘K. */
  label: string;
  /**
   * The section it is listed under ("General", "Go to", "Task page").
   * @default "General"
   */
  group?: string;
  /** Runs when the keys match. The event's default is prevented first. */
  handler: (event: KeyboardEvent) => void;
  /**
   * `false` turns the binding off and hides it; a function is read at key time (it stays
   * listed).
   * @default true
   */
  when?: boolean | (() => boolean);
  /**
   * Fire in every layer, over dialogs and sheets — for app-wide keys such as ⌘K.
   * @default false
   */
  global?: boolean;
  /**
   * Fire while typing in a field. ⌘/Ctrl chords always do; plain keys only with this.
   * @default false
   */
  allowInInput?: boolean;
  /**
   * Run the binding without listing it (an alias, a debug key).
   * @default false
   */
  hidden?: boolean;
}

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

interface Chord {
  meta: boolean;
  ctrl: boolean;
  mod: boolean;
  shift: boolean;
  alt: boolean;
  key: string;
}

interface Registration {
  id: string;
  layer: string;
  options: React.RefObject<ShortcutOptions>;
  bindings: Chord[][];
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
function parseBinding(binding: string): Chord[] {
  return binding.trim().split(/\s+/).filter(Boolean).map(parseChord);
}

function keysOf(keys: string | readonly string[]): readonly string[] {
  return typeof keys === "string" ? [keys] : keys;
}

function matches(chord: Chord, event: KeyboardEvent, mac: boolean): boolean {
  const wantMeta = chord.meta || (chord.mod && mac);
  const wantCtrl = chord.ctrl || (chord.mod && !mac);
  if (event.metaKey !== wantMeta || event.ctrlKey !== wantCtrl) return false;
  if (event.altKey !== chord.alt) return false;
  const key = event.key.toLowerCase();
  // A printable non-letter (`?`, `/`, `.`) already carries its shift in the character.
  const symbol = chord.key.length === 1 && !/[a-z0-9]/.test(chord.key);
  if (!symbol && event.shiftKey !== chord.shift) return false;
  if (key === chord.key) return true;
  // ⌥ rewrites the character on a Mac (⌥K is "˚"): fall back to the physical letter or digit.
  const code = event.code;
  if (/^Key[A-Z]$/.test(code)) return code.slice(3).toLowerCase() === chord.key;
  if (/^Digit[0-9]$/.test(code)) return code.slice(5) === chord.key;
  return false;
}

// The DS's modal popups (Dialog, Sheet, Drawer, AlertDialog, ConfirmDialog, FileViewer) carry
// `aria-modal="true"` while open (`useModalInert`); a native `<dialog>` opened with `showModal()`
// matches `:modal`.
const MODAL_SELECTOR =
  '[role="dialog"][aria-modal="true"], [role="alertdialog"][aria-modal="true"], dialog:modal';
const COLLECTION_SELECTOR =
  '[role="menu"], [role="menubar"], [role="listbox"], [role="tree"], [role="grid"], [role="treegrid"]';
const SEQUENCE_MS = 1000;
const ROOT = "root";

class ShortcutStore {
  private registrations = new Map<string, Registration>();
  // In activation order, the most recent on top — except that a layer never sits above its own
  // descendant: a parent and its child mounting in one commit push child-first (React runs the
  // child's effect first), so the parent goes in beneath it. An unrelated layer opened later goes
  // on top whatever its nesting.
  private layers: { id: string }[] = [{ id: ROOT }];
  // Each layer's enclosing layer, for the ancestry check above.
  private parents = new Map<string, string>();
  private listeners = new Set<() => void>();
  private snapshot: RegisteredShortcut[] = [];
  private pending: {
    registration: Registration;
    binding: number;
    step: number;
    at: number;
  }[] = [];
  private attached = 0;
  private mac: boolean | undefined;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = () => this.snapshot;

  private top() {
    return this.layers[this.layers.length - 1]!.id;
  }

  private emit() {
    const top = this.top();
    this.snapshot = [...this.registrations.values()]
      .filter(
        (r) => !r.options.current.hidden && r.options.current.when !== false,
      )
      .map((r) => ({
        id: r.id,
        keys: keysOf(r.options.current.keys),
        label: r.options.current.label,
        group: r.options.current.group ?? "General",
        active: r.layer === top || r.options.current.global === true,
      }));
    for (const listener of this.listeners) listener();
  }

  register(registration: Registration) {
    this.registrations.set(registration.id, registration);
    this.emit();
    return () => {
      // A re-registration reuses the React id with new bindings: a sequence begun under the old
      // ones must not advance against the new.
      if (this.registrations.get(registration.id) === registration)
        this.registrations.delete(registration.id);
      this.pending = this.pending.filter(
        (p) => p.registration !== registration,
      );
      this.emit();
    };
  }

  private descends(layer: string, ancestor: string) {
    for (let at = this.parents.get(layer); at; at = this.parents.get(at))
      if (at === ancestor) return true;
    return false;
  }

  pushLayer(id: string, parent: string) {
    this.parents.set(id, parent);
    const below = this.layers.findIndex((layer) => this.descends(layer.id, id));
    this.layers.splice(below === -1 ? this.layers.length : below, 0, { id });
    this.emit();
    return () => {
      this.layers = this.layers.filter((layer) => layer.id !== id);
      this.parents.delete(id);
      this.emit();
    };
  }

  attach() {
    this.attached += 1;
    if (this.attached === 1 && typeof window !== "undefined")
      window.addEventListener("keydown", this.onKeyDown);
    return () => {
      this.attached -= 1;
      if (this.attached === 0 && typeof window !== "undefined")
        window.removeEventListener("keydown", this.onKeyDown);
    };
  }

  private isMac() {
    if (this.mac === undefined && typeof navigator !== "undefined") {
      const nav = navigator as Navigator & {
        userAgentData?: { platform?: string };
      };
      this.mac =
        detectPlatformOs(nav.userAgentData?.platform ?? nav.platform ?? "") ===
        "mac";
    }
    return this.mac === true;
  }

  private onKeyDown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.isComposing || event.repeat) return;
    if (["Shift", "Meta", "Control", "Alt"].includes(event.key)) return;
    const mac = this.isMac();
    const top = this.top();
    const editable = isEditableTarget(event);
    const chorded = mac ? event.metaKey : event.ctrlKey;
    const target = event.composedPath?.()[0] ?? event.target;
    const inCollection =
      target instanceof Element && target.closest(COLLECTION_SELECTOR) !== null;
    const modalOpen =
      top === ROOT &&
      typeof document !== "undefined" &&
      document.querySelector(MODAL_SELECTOR) !== null;
    const now = Date.now();
    this.pending = this.pending.filter((p) => now - p.at <= SEQUENCE_MS);

    const eligible = (r: Registration) => {
      const o = r.options.current;
      if (o.when === false) return false;
      if (typeof o.when === "function" && !o.when()) return false;
      if (!o.global) {
        if (r.layer !== top) return false;
        if (r.layer === ROOT && modalOpen) return false;
        if (!chorded && inCollection) return false;
      }
      if (editable && !chorded && !o.allowInInput) return false;
      return true;
    };

    const fire = (r: Registration) => {
      event.preventDefault();
      this.pending = [];
      r.options.current.handler(event);
    };

    // A sequence already under way takes the key first.
    const advanced: typeof this.pending = [];
    for (const p of this.pending) {
      const r = p.registration;
      if (this.registrations.get(r.id) !== r || !eligible(r)) continue;
      const binding = r.bindings[p.binding];
      const chord = binding?.[p.step];
      if (!binding || !chord || !matches(chord, event, mac)) continue;
      if (p.step + 1 === binding.length) return fire(r);
      advanced.push({ ...p, step: p.step + 1, at: now });
    }
    if (advanced.length) {
      event.preventDefault();
      this.pending = advanced;
      return;
    }
    this.pending = [];

    // Newest registration first, so a page's own binding beats an app-wide one on the same keys.
    const candidates = [...this.registrations.values()].reverse();
    for (const r of candidates) {
      if (!eligible(r)) continue;
      for (const [index, binding] of r.bindings.entries()) {
        const first = binding[0];
        if (!first || !matches(first, event, mac)) continue;
        if (binding.length === 1) return fire(r);
        this.pending.push({
          registration: r,
          binding: index,
          step: 1,
          at: now,
        });
      }
    }
    if (this.pending.length) event.preventDefault();
  };
}

/** The store bindings register with when no `ShortcutProvider` is mounted. */
const defaultStore = new ShortcutStore();

const StoreContext = React.createContext<ShortcutStore>(defaultStore);
const LayerContext = React.createContext<string>(ROOT);

/** Props accepted by `ShortcutProvider`. */
export interface ShortcutProviderProps {
  /**
   * The app.
   * @default undefined
   */
  children?: React.ReactNode;
}

/**
 * `ShortcutProvider` — the app's root shortcut layer and its one `keydown` listener. Mount it
 * once near the root; without it bindings still work against a shared default registry.
 *
 * @example
 * <ShortcutProvider>
 *   <App />
 *   <ShortcutOverlay />
 * </ShortcutProvider>
 */
export function ShortcutProvider({ children }: ShortcutProviderProps) {
  const [store] = React.useState(() => new ShortcutStore());
  React.useEffect(() => store.attach(), [store]);
  return (
    <StoreContext.Provider value={store}>
      <LayerContext.Provider value={ROOT}>{children}</LayerContext.Provider>
    </StoreContext.Provider>
  );
}

/** Props accepted by `ShortcutLayer`. */
export interface ShortcutLayerProps {
  /**
   * Whether the layer is on the stack. Pass the dialog's `open` when the layer stays mounted.
   * @default true
   */
  active?: boolean;
  /**
   * The layer's content — the bindings declared inside it belong to it.
   * @default undefined
   */
  children?: React.ReactNode;
}

/**
 * `ShortcutLayer` — a layer of bindings that takes the keyboard while it is active (a dialog,
 * sheet or full-screen view). Bindings declared inside it fire only while it is the top layer;
 * the page's bindings stand down until it closes.
 *
 * @example
 * <SheetContent>
 *   <ShortcutLayer>
 *     <TaskSheetShortcuts />
 *   </ShortcutLayer>
 * </SheetContent>
 */
export function ShortcutLayer({ active = true, children }: ShortcutLayerProps) {
  const store = React.useContext(StoreContext);
  const parent = React.useContext(LayerContext);
  const id = React.useId();
  React.useEffect(
    () => (active ? store.pushLayer(id, parent) : undefined),
    [active, parent, id, store],
  );
  return <LayerContext.Provider value={id}>{children}</LayerContext.Provider>;
}

/**
 * `useShortcut` — declare one keyboard shortcut. It runs in its layer, lists itself in
 * `useShortcutList` (the `?` overlay, ⌘K) and is removed on unmount.
 *
 * @example
 * useShortcut({ keys: CANONICAL_SHORTCUTS.search, label: "Open search", handler: openSearch, global: true });
 * useShortcut({ keys: ["mod+n", "c"], label: "New task", group: "Tasks", handler: createTask });
 * useShortcut({ keys: "j", label: "Next task", group: "Tasks", handler: next, when: () => rows.length > 0 });
 */
export function useShortcut(options: ShortcutOptions): void {
  const store = React.useContext(StoreContext);
  const layer = React.useContext(LayerContext);
  const id = React.useId();
  const ref = React.useRef(options);
  React.useLayoutEffect(() => {
    ref.current = options;
  });
  const signature = keysOf(options.keys).join("\u0000");
  const listedWhen = options.when === false ? "off" : "on";
  React.useEffect(() => {
    if (listedWhen === "off") return;
    const bindings = signature.split("\u0000").map(parseBinding);
    const detach = store === defaultStore ? store.attach() : undefined;
    const unregister = store.register({ id, layer, options: ref, bindings });
    return () => {
      unregister();
      detach?.();
    };
    // `label`, `group`, `global` and `hidden` change the listing, so they re-register too.
  }, [
    id,
    layer,
    listedWhen,
    signature,
    store,
    options.label,
    options.group,
    options.global,
    options.hidden,
  ]);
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
  const store = React.useContext(StoreContext);
  return React.useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    () => EMPTY,
  );
}

const EMPTY: readonly RegisteredShortcut[] = [];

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
