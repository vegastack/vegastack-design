// @vegastack media-player-controls@0.249.0 sha256-8sc4vqpoa4HKghU4nl3WrH6aMA8FTHkJAFf8yGqqeaY=

"use client";

import * as React from "react";
import {
  AudioLines,
  Captions,
  ChevronRight,
  Ellipsis,
  ListVideo,
  CaptionsOff,
  Maximize,
  MessageSquarePlus,
  Minimize,
  Pause,
  PictureInPicture2,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Settings,
  Volume2,
  VolumeX,
} from "lucide-react";
import { TIMINGS, cn, mergeRefs } from "@vegastack/design";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { PersonAvatar, type Person } from "@/components/ui/person-avatar";
import { MembersStack } from "@/components/ui/members-stack";
import { Slider } from "@/components/ui/slider";
import { Spinner } from "@/components/ui/spinner";

/* ------------------------------------------------------------------------------------------------
 * Media Slider looks
 *
 * Batch 3 of the shadcn reset put `Slider` back on upstream's file, which has exactly ONE look: a
 * `muted` track, a `primary` indicator and an always-drawn thumb. The three looks the media
 * surfaces need used to be `variant`/`thumb` props on our fork (`media`, `overlay`, `bare`/`none`).
 * They are call-site class strings now — the player asks for its look, the component owns none of
 * it. Batch 7 rebuilds this component; these are what keep it looking right until then.
 * ----------------------------------------------------------------------------------------------*/

/**
 * The in-page player: a rail whose fill brightens on hover, focus and drag.
 *
 * It owns the INK only. The two track-thickness declarations that used to open this string were
 * silently dropped by `tailwind-merge` wherever it is combined with `GROWING_RAIL` — identical
 * modifier set, and `GROWING_RAIL` comes later in the `cn()` — so the "slightly thicker rail" the
 * old doc line promised was true for the volume rail and false for the seek rail it was written
 * about. Thickness is `GROWING_RAIL`'s job; Batch 7c of the shadcn reset removed the duplicate.
 */
const MEDIA_SLIDER =
  "[&_[data-slot=slider-range]]:bg-muted-foreground [&_[data-slot=slider-thumb]]:border-muted-foreground " +
  "[&_[data-slot=slider-thumb]]:bg-muted-foreground " +
  "hover:[&_[data-slot=slider-range]]:bg-foreground focus-within:[&_[data-slot=slider-range]]:bg-foreground " +
  "hover:[&_[data-slot=slider-thumb]]:border-foreground hover:[&_[data-slot=slider-thumb]]:bg-foreground " +
  "focus-within:[&_[data-slot=slider-thumb]]:bg-foreground";

/** The overlay player, drawn over video: media ink on a translucent rail. */
const OVERLAY_SLIDER =
  "[&_[data-slot=slider-track]]:bg-media-foreground/60 [&_[data-slot=slider-range]]:bg-media-foreground " +
  "[&_[data-slot=slider-thumb]]:border-media-foreground [&_[data-slot=slider-thumb]]:bg-media-foreground";

/* The seek rail grows under the pointer and on focus, so the target is thin at rest and easy to
 * hit while it is being used. `transition-[height,width]` covers both orientations. */
const GROWING_RAIL =
  "[&_[data-slot=slider-track]]:transition-[height,width] " +
  "[&_[data-slot=slider-track]]:data-horizontal:h-1 [&_[data-slot=slider-track]]:data-vertical:w-1 " +
  "hover:[&_[data-slot=slider-track]]:data-horizontal:h-1.5 hover:[&_[data-slot=slider-track]]:data-vertical:w-1.5 " +
  "focus-within:[&_[data-slot=slider-track]]:data-horizontal:h-1.5 focus-within:[&_[data-slot=slider-track]]:data-vertical:w-1.5";

/* The seek thumb is hidden at rest on hover-capable devices and shown on hover, focus or drag — it
 * stays VISIBLE on touch, where there is no hover to reveal it with and a hidden thumb means no
 * scrub affordance at all (audit B4-04). Tailwind's own `hover:` variant is wrapped in
 * `@media (hover: hover)`, so the hide has to name the same query or the two would disagree. */
const HOVER_THUMB =
  "[&_[data-slot=slider-thumb]]:transition-opacity " +
  "[@media(hover:hover)]:[&_[data-slot=slider-thumb]]:opacity-0 " +
  "hover:[&_[data-slot=slider-thumb]]:opacity-100 focus-within:[&_[data-slot=slider-thumb]]:opacity-100 " +
  "[&_[data-slot=slider-thumb][data-dragging]]:opacity-100";

/* The waveform layer is a transparent hit target over custom-drawn bars: the bars ARE the position
 * cue, so nothing of the slider is painted, and the thumb stays focusable so arrow/Home/End seek. */
const BARE_SLIDER =
  "[&_[data-slot=slider-track]]:bg-transparent [&_[data-slot=slider-range]]:bg-transparent " +
  "[&_[data-slot=slider-thumb]]:border-transparent [&_[data-slot=slider-thumb]]:bg-transparent";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/* ------------------------------------------------------------------------------------------------
 * MediaPlayerControls — the shared transport surface for AudioPlayer and VideoPlayer (audit B4-02,
 * 2026-09-07). It used to live inside `audio-player.tsx` (1,431 lines) and be imported from there
 * by `video-player.tsx`, with `getMediaDuration`/`clampTime` duplicated in both files
 * and the keyboard shortcuts implemented TWICE. This module is now the single home for all three:
 * the controls, the media helpers, and `useMediaShortcuts` — one shortcut map, two scopes.
 * ----------------------------------------------------------------------------------------------*/

/** One speed list for every player, audio and video (the speed menu adds a default outside it). */
const DEFAULT_PLAYBACK_RATES = [0.75, 1, 1.25, 1.5, 1.75, 2] as const;
const DEFAULT_SKIP_SECONDS = 15;
const MEDIA_ACTION_ICON_CLASS = "[&_svg:not([class*='size-'])]:size-5";
// One icon step up (`size-5` 20px → `size-6` 24px) for the
// play/pause glyph on the narrow, two-line audio layout only, so the primary
// control reads larger than the flanking skip buttons on a phone.
const MEDIA_PLAY_ICON_LG_CLASS = "[&_svg:not([class*='size-'])]:size-6";
// Media settings submenu: half a step more lead padding than upstream's `ps-1.5`, so the option
// label clears the submenu's own edge. Shared by the audio card and the video overlay so both
// settings menus read identically.
//
// It used to carry three more declarations — `pe-8` and two on the indicator span (`start-auto`,
// `end-2`) — under a comment claiming "default radio items lead with the dot". Read against
// `dropdown-menu.tsx`, upstream's own radio item is already `pe-8` with its indicator `absolute
// end-2`, so the dot already trails and all three were restating upstream to itself. Batch 7c of
// the shadcn reset dropped them.
const MEDIA_SUBMENU_RADIO_ITEM_CLASS =
  "[&_[data-slot=dropdown-menu-radio-item]]:ps-2";

/**
 * The theme-invariant media chrome (audit B4-01, D16). The overlay used to be built on
 * `primary`/`primary-foreground`, which FLIP with the theme: in dark the scrim measured oklab 0.92
 * (near-white) with near-black icons. `--media-scrim` / `--media-scrim-strong` / `--media-foreground`
 * are authored once and never overridden per theme, so chrome over video always reads dark-scrim +
 * light-ink.
 *
 * The buttons are plain `Button variant="ghost" size="icon-*"` (rounded squares, `rounded-icon`; circles over video, `rounded-capsule`; D16 — there is
 * no `glass` variant). `ghost` paints its icons `muted-foreground` at rest and its label and icons
 * `foreground` on hover and while open: page inks, near-black on the scrim in the light theme. So the
 * two ink tokens themselves are the media ink in here, which covers every state and every part inside.
 * The menus and tooltips the controls open are portalled out and keep the page's own. The HOVER and
 * PRESSED fills are named, because the page's are too faint on the scrim.
 *
 * Batch 7c of the shadcn reset replaced three declarations here — `[--btn-tint]`,
 * `[--btn-soft-hover]` and `[--btn-soft-active]` — with the classes below. Those were the
 * pre-reset Button's tone vars; since Batch 2 put `button.tsx` back on upstream, `button.tsx` reads
 * no custom property at all, so all three resolved to nothing and every overlay control had been
 * hovering to page ink over video ever since.
 */
const MEDIA_OVERLAY_CHROME_CLASS = cn(
  "text-media-foreground [--foreground:var(--media-foreground)] [--muted-foreground:var(--media-foreground)]",
  // Pins keep their own fills (a comment pin is a bubble, a reaction pin a light one), and so does
  // the comment button at the playhead.
  "[&_button:not([data-media-marker])]:hover:bg-media-foreground/10",
  "[&_button:not([data-media-marker])]:aria-expanded:bg-media-foreground/15",
);

/**
 * The video frame is `overflow-hidden`, so the centralized 2px `:focus-visible` outline would be
 * clipped along the frame edge. `design.md` § Accessibility permits exactly one component-local
 * deviation for that case — the OFFSET, pulled inside — and nothing else. This replaces the
 * `ring-2 ring-ring/50` box-shadow "glow" the players used to invent (audit B4-03, D17), which was
 * a second focus grammar and needed its own forced-colours carve-out to stay legal.
 */
const MEDIA_INSET_FOCUS_CLASS =
  "focus-visible:-outline-offset-2 [&_*:focus-visible]:-outline-offset-2";

/** The attribute an `<audio>`/`<video>` carries while it plays exclusively. */
const EXCLUSIVE_ATTRIBUTE = "data-exclusive-playback";
let exclusiveListening = false;

/** Starting one exclusive media element pauses every other one that is playing. */
function pauseOthers(event: Event) {
  const media = event.target;
  if (
    !(media instanceof HTMLMediaElement) ||
    !media.hasAttribute(EXCLUSIVE_ATTRIBUTE)
  )
    return;
  for (const other of document.querySelectorAll<HTMLMediaElement>(
    `audio[${EXCLUSIVE_ATTRIBUTE}], video[${EXCLUSIVE_ATTRIBUTE}]`,
  ))
    if (other !== media && !other.paused) other.pause();
}

/**
 * `useExclusivePlayback` — one media at a time. Spread the returned props onto an `<audio>` or
 * `<video>`: while `exclusive`, starting it pauses any other DS player that is playing
 * (`AudioPlayer`, `VideoPlayer`, `GlobalAudioPlayer`, the `FileViewer` stages). Nothing resumes by
 * itself. `AudioPlayer` and `VideoPlayer` already do this; one listener serves the page.
 *
 * @example
 * const exclusiveProps = useExclusivePlayback(exclusive);
 * <audio {...exclusiveProps} src={src} />
 */
export function useExclusivePlayback(exclusive = true): {
  "data-exclusive-playback": "" | undefined;
} {
  React.useEffect(() => {
    if (!exclusive || exclusiveListening) return;
    exclusiveListening = true;
    // `play` does not bubble; the capture phase sees it for every element in the document.
    document.addEventListener("play", pauseOthers, true);
  }, [exclusive]);
  return { [EXCLUSIVE_ATTRIBUTE]: exclusive ? "" : undefined } as {
    "data-exclusive-playback": "" | undefined;
  };
}

/**
 * Starts `media` at `rate` — once per rate. The rate is recorded on the element, so a remount of
 * the controls (the video overlay unmounts them while they are hidden) never resets a speed the
 * viewer picked since, and a player that applies it before its controls exist (a video nobody has
 * pointed at yet) and the controls agree. `defaultPlaybackRate` is set too, so a source reload (a
 * renewed playlist) keeps it.
 *
 * @example
 * React.useEffect(() => { if (mediaRef.current) applyDefaultPlaybackRate(mediaRef.current, 1.2); }, []);
 */
export function applyDefaultPlaybackRate(
  media: HTMLMediaElement,
  rate: number,
): boolean {
  const key = String(rate);
  if (media.dataset.defaultRate === key) return false;
  media.dataset.defaultRate = key;
  media.defaultPlaybackRate = rate;
  media.playbackRate = rate;
  return true;
}

/** The viewer picked `rate`: it plays at it, and keeps it through a source reload. */
function choosePlaybackRate(media: HTMLMediaElement, rate: number) {
  media.defaultPlaybackRate = rate;
  media.playbackRate = rate;
}

/** Duration in seconds, or `0` while the media element has not reported a finite one. */
export function getMediaDuration(media: HTMLMediaElement | null): number {
  if (!media || !Number.isFinite(media.duration)) return 0;
  return media.duration;
}

/** Clamp a seek target into `[0, duration]` (or `[0, ∞)` before the duration is known). */
export function clampTime(media: HTMLMediaElement, value: number): number {
  const duration = getMediaDuration(media);
  const upper = duration > 0 ? duration : Number.MAX_SAFE_INTEGER;
  return Math.min(Math.max(value, 0), upper);
}

export function formatDefaultTime(value: number): string {
  if (!Number.isFinite(value) || value < 0) return "0:00";
  const totalSeconds = Math.floor(value);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/**
 * A playback rate as people read it: `1×`, `1.2×`, `1.25×`, `0.75×`. Shared by every speed control
 * so the transport, the speed menu and the floating pill never disagree.
 *
 * @example
 * formatPlaybackRate(1.2); // "1.2×"
 */
export function formatPlaybackRate(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return `${String(rounded)}×`;
}

/**
 * The rates a speed menu lists: `rates`, plus any `extra` rate outside them (a recording's default
 * of 1.2×, say), sorted and without duplicates.
 */
export function speedMenuRates(
  rates: readonly number[],
  ...extra: ReadonlyArray<number | undefined>
): number[] {
  const all = [...rates, ...extra].filter(
    (rate): rate is number => rate != null && Number.isFinite(rate) && rate > 0,
  );
  const rounded = all.map((rate) => Math.round(rate * 100) / 100);
  return [...new Set(rounded)].sort((a, b) => a - b);
}

function parsePlaybackRate(value: string): number {
  const rate = Number(value);
  return Number.isFinite(rate) && rate > 0 ? rate : 1;
}

/**
 * Where a key press arrived, which decides how much of the map applies.
 *
 * - `surface` — the player frame or the document while the frame owns keyboard attention. Nothing
 *   else claims Space or the arrows there, so the full map applies.
 * - `controls` — inside the controls group, where a focused button already owns Space/Enter and a
 *   focused seek slider already owns the arrows. Only the letter shortcuts apply, so a shortcut can
 *   never steal a key from the control the user is actually on.
 */
export type MediaShortcutScope = "surface" | "controls";

/** Options for `useMediaShortcuts`. */
export interface UseMediaShortcutsOptions {
  /** The `<audio>`/`<video>` element the shortcuts operate. */
  mediaRef: React.RefObject<HTMLMediaElement | null>;
  /** Seconds moved by J/L and the arrow keys. @default 15 */
  skipSeconds?: number;
  /** Fullscreen toggle for F. When omitted, F is not handled. @default undefined */
  onFullscreenToggle?: () => void;
  /** Called after a play/pause attempt that could not start playback. @default undefined */
  onPlayStateChange?: (playing: boolean) => void;
  /** Called after a shortcut changed the current time. @default undefined */
  onTimeChange?: (currentTime: number, duration: number) => void;
  /**
   * Seconds moved by ← and →, when they should move less than J/L (a recording: 5 s on the
   * arrows, 10 s on J/L). @default skipSeconds
   */
  arrowSkipSeconds?: number;
  /** Captions toggle for C. When omitted, C is not handled. @default undefined */
  onCaptionsToggle?: () => void;
  /**
   * Comment at the playhead, for C. Where a surface takes comments, C comments and captions keep
   * their button. @default undefined
   */
  onComment?: () => void;
  /** Picture in picture toggle for P. When omitted, P is not handled. @default undefined */
  onPictureInPictureToggle?: () => void;
  /**
   * The rates `<` and `>` (Shift+, and Shift+.) step through, slower and faster. When omitted,
   * neither is handled. @default undefined
   */
  rateSteps?: readonly number[];
  /**
   * 0–9 jump to 0–90 % of the duration, and ↑/↓ change the volume (the latter on the surface
   * only, where no slider owns the arrows). @default false
   */
  videoKeys?: boolean;
  /** The displayed timeline (skip ranges), so 0–9 jump through the time people see. @default identity */
  timeline?: MediaTimeline;
}

/**
 * The time people see versus the media's own clock. A player that skips ranges of its source (an
 * edit previewed before it is rendered) shows the edited time on the scrubber and the readout; it
 * maps every seek back to the media clock. Seconds on both sides.
 */
export interface MediaTimeline {
  /** Media seconds → displayed seconds. */
  toDisplay: (mediaSeconds: number) => number;
  /** Displayed seconds → media seconds. */
  toMedia: (displaySeconds: number) => number;
}

/** A chapter: where it starts, in the media's own milliseconds, and its title. */
export interface MediaChapter {
  start_ms: number;
  title: string;
}

/**
 * A moment people marked — a comment thread or an emoji reaction at a time — drawn as a pin above
 * the scrubber. Pins are buttons: pressing one seeks to it and calls `onMarkerSelect`.
 */
export interface MediaMarker {
  /** Where, in the media's own milliseconds. */
  at_ms: number;
  /** What the pin says to a screen reader and in its tooltip ("Priya Raman: Looks good"). */
  label: string;
  /** The consumer's id, handed back through `onMarkerSelect`. */
  id?: string;
  /** An emoji reaction: the pin shows the emoji. */
  emoji?: string;
  /** How many comments or people the pin stands for; a comment pin shows it. @default 1 */
  count?: number;
  /**
   * Where a range ends (a comment about a whole stretch), in the media's own milliseconds: the
   * stretch shows on the scrubber while the pin is hovered or focused. @default undefined
   */
  end_ms?: number;
  /** Who wrote it: a comment pin shows their avatar instead of a count. @default undefined */
  author?: Pick<Person, "name" | "image" | "hue">;
  /**
   * Everyone in the thread, its author first (who replied too): the pin stacks their avatars, and
   * `count` says how many comments it holds. @default undefined
   */
  people?: ReadonlyArray<Pick<Person, "name" | "image" | "hue">>;
  /**
   * The comment's words as a list of the comments at one place shows them, beside the avatar and
   * the time (the label otherwise). @default undefined
   */
  text?: string;
  /** A resolved thread: its pin steps back. @default false */
  resolved?: boolean;
  /**
   * A comment being written at this moment: a dashed avatar marks it, above every other pin and
   * never joined with them, and a pin it would touch steps aside until it goes. It opens nothing
   * (the composer is already open). @default false
   */
  pending?: boolean;
  /** Its thread is open (beside the player or in a sheet): its pin wears the link ring. @default false */
  active?: boolean;
}

/** A stretch of the media, in its own milliseconds (a range comment being written). */
export interface MediaRange {
  start_ms: number;
  end_ms: number;
}

/* ------------------------------------------------------------------------------------------------
 * Who owns Space
 * ----------------------------------------------------------------------------------------------*/

/** Text entry: every key is the field's. */
const TEXT_ENTRY_SELECTOR =
  "input:not([type=button],[type=submit],[type=reset],[type=checkbox],[type=radio],[type=range],[type=file],[type=color],[type=image]), textarea, select, [contenteditable='true'], [contenteditable=''], [role=textbox], [role=searchbox], [role=combobox], [role=spinbutton]";
/** Controls Space presses or toggles natively. */
const SPACE_CONTROL_SELECTOR =
  "button, summary, input, [role=button], [role=checkbox], [role=switch], [role=radio], [role=tab], [role=option], [role^=menuitem]";
/** Surfaces that keep the keyboard while open: a dialog, a menu, a list of options. */
const KEY_TRAP_SELECTOR =
  "[role=dialog], [role=alertdialog], [role=menu], [role=listbox]";
/** A focus change this soon after a press or a navigation key is that input's. */
const FOCUS_CAUSE_MS = 500;

/** Elements whose last focus came from a pointer press (not Tab, the arrows, or a script). */
const pointerFocused = new WeakSet<Element>();
let focusSourceWatched = false;

/**
 * Watches how focus moves, once per document: a focus a press caused marks its element; one a
 * navigation key caused clears it; a script's focus (a popover handing focus back) keeps what the
 * element had, so a button clicked earlier still lets Space play.
 */
function watchFocusSource() {
  if (focusSourceWatched || typeof document === "undefined") return;
  focusSourceWatched = true;
  let pressAt = Number.NEGATIVE_INFINITY;
  let navigateAt = Number.NEGATIVE_INFINITY;
  document.addEventListener(
    "pointerdown",
    (event) => {
      pressAt = event.timeStamp;
      // Safari never focuses a pressed button: the press marks it, for when focus reaches it.
      const control =
        event.target instanceof Element
          ? event.target.closest(SPACE_CONTROL_SELECTOR)
          : null;
      if (control) pointerFocused.add(control);
    },
    true,
  );
  document.addEventListener(
    "keydown",
    (event) => {
      if (
        event.key === "Tab" ||
        event.key.startsWith("Arrow") ||
        event.key === "Home" ||
        event.key === "End"
      )
        navigateAt = event.timeStamp;
    },
    true,
  );
  document.addEventListener(
    "focusin",
    (event) => {
      if (!(event.target instanceof Element)) return;
      const now = event.timeStamp;
      const pressed = now - pressAt < FOCUS_CAUSE_MS;
      const navigated = now - navigateAt < FOCUS_CAUSE_MS;
      if (pressed && (!navigated || pressAt > navigateAt))
        pointerFocused.add(event.target);
      else if (navigated) pointerFocused.delete(event.target);
    },
    true,
  );
}

/**
 * Whether Space belongs to what `target` is — so a media surface leaves it alone — rather than to
 * play/pause: text entry; a dialog, menu or option list; or a control Space presses that was
 * reached by keyboard. A control the pointer pressed last (Back 10 s, a speed, a tab) gives Space
 * back to play/pause, so Space never presses the last clicked button again.
 */
function keepsSpace(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest(TEXT_ENTRY_SELECTOR) || target.closest(KEY_TRAP_SELECTOR))
    return true;
  const control = target.closest(SPACE_CONTROL_SELECTOR);
  return control !== null && !pointerFocused.has(control);
}

/**
 * `useKeepsSpace` — the rule every media surface uses for Space (and the page around a player):
 * returns `keepsSpace(target)`, true when Space is the focused element's own (text entry, a
 * dialog or menu, a control reached by keyboard), false when Space should play or pause. Starts
 * watching how focus moves when first mounted.
 *
 * @example
 * const keepsSpace = useKeepsSpace();
 * onKeyDown={(event) => { if (event.key === " " && !keepsSpace(event.target)) toggle(); }}
 */
export function useKeepsSpace(): (target: EventTarget | null) => boolean {
  React.useEffect(watchFocusSource, []);
  return keepsSpace;
}

/**
 * The playhead's box on the seek rail under `root` (a player, or anything holding one), in
 * viewport coordinates: the anchor for a popover about the moment playing (a comment composer).
 * Null when `root` holds no rail.
 *
 * @example
 * const anchor = playheadAnchor(document.getElementById("player"));
 */
export function playheadAnchor(root: Element | null): DOMRect | null {
  const rail = root?.querySelector<HTMLElement>(
    "[data-slot=media-player-progress]",
  );
  if (!rail) return null;
  const thumb = rail.querySelector<HTMLElement>(
    "[data-slot=slider-thumb], [data-slot=media-dock-now]",
  );
  const box = (thumb ?? rail).getBoundingClientRect();
  return thumb ? box : new DOMRect(box.left, box.top, 0, box.height);
}

/**
 * A storyboard: thumbnails of the media for the scrubber's hover card. `src` is a WebVTT file whose
 * cues each name one sprite tile (`sheet.jpg#xywh=x,y,w,h`), the format Media Chrome and Video.js
 * read. Sprite URLs resolve against `src`.
 */
export interface MediaStoryboard {
  /** The `storyboard.vtt` URL. Fetched once, on the first hover. */
  src: string;
  /**
   * The storyboard was cut from a different clock than the media's — an edited version rendered
   * from the source the storyboard covers. Maps media seconds to storyboard seconds.
   * @default identity
   */
  toStoryboardTime?: (mediaSeconds: number) => number;
}

/** One storyboard tile: the seconds it covers on the storyboard's clock and where it sits. */
export interface MediaStoryboardCue {
  start: number;
  end: number;
  url: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

function parseVttTime(value: string): number {
  const parts = value.trim().split(":").map(Number);
  if (parts.some((part) => !Number.isFinite(part))) return Number.NaN;
  return parts.reduce((total, part) => total * 60 + part, 0);
}

/**
 * Read a storyboard WebVTT file into tiles. Each cue's text is `sheet.jpg#xywh=x,y,w,h`; relative
 * sheet URLs resolve against `baseUrl`. Cues without a valid tile are skipped.
 *
 * @example
 * parseStoryboardVtt("WEBVTT\n\n00:00.000 --> 00:02.000\nsheet-0.jpg#xywh=0,0,160,90", "https://cdn/x/storyboard.vtt");
 */
export function parseStoryboardVtt(
  text: string,
  baseUrl: string,
): MediaStoryboardCue[] {
  const cues: MediaStoryboardCue[] = [];
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  for (let index = 0; index < lines.length; index += 1) {
    const timing = lines[index]?.match(/^\s*([\d:.]+)\s+-->\s+([\d:.]+)/);
    if (!timing) continue;
    const target = lines[index + 1]?.trim() ?? "";
    const tile = target.match(/^(.*)#xywh=(\d+),(\d+),(\d+),(\d+)$/);
    const start = parseVttTime(timing[1]!);
    const end = parseVttTime(timing[2]!);
    if (!tile || !Number.isFinite(start) || !(end > start)) continue;
    let url: string;
    try {
      url = new URL(tile[1]!, baseUrl).href;
    } catch {
      continue;
    }
    cues.push({
      start,
      end,
      url,
      x: Number(tile[2]),
      y: Number(tile[3]),
      width: Number(tile[4]),
      height: Number(tile[5]),
    });
    index += 1;
  }
  return cues;
}

/* One fetch per storyboard URL for the page: both audio layouts and a re-mounted player share it. */
const storyboardCache = new Map<string, Promise<MediaStoryboardCue[]>>();

function loadStoryboard(src: string): Promise<MediaStoryboardCue[]> {
  const cached = storyboardCache.get(src);
  if (cached) return cached;
  const base =
    typeof window === "undefined"
      ? src
      : new URL(src, window.location.href).href;
  const loading = fetch(src, { credentials: "same-origin" })
    .then((response) => {
      if (!response.ok) throw new Error(String(response.status));
      return response.text();
    })
    .then((text) => parseStoryboardVtt(text, base))
    .catch(() => {
      // A storyboard that fails to load leaves the hover card without a thumbnail; a later
      // player may try again.
      storyboardCache.delete(src);
      return [];
    });
  storyboardCache.set(src, loading);
  return loading;
}

/** The storyboard's tiles once `enabled` (the first hover); empty until then. */
function useStoryboardCues(
  src: string | undefined,
  enabled: boolean,
): readonly MediaStoryboardCue[] {
  const [loaded, setLoaded] = React.useState<{
    src: string;
    cues: MediaStoryboardCue[];
  }>();
  React.useEffect(() => {
    if (!src || !enabled) return;
    let live = true;
    void loadStoryboard(src).then((cues) => {
      if (live) setLoaded({ src, cues });
    });
    return () => {
      live = false;
    };
  }, [src, enabled]);
  return loaded && loaded.src === src ? loaded.cues : NO_CUES;
}

const NO_CUES: readonly MediaStoryboardCue[] = [];

function findCue(
  cues: readonly MediaStoryboardCue[],
  seconds: number,
): MediaStoryboardCue | undefined {
  let low = 0;
  let high = cues.length - 1;
  while (low <= high) {
    const mid = (low + high) >> 1;
    const cue = cues[mid]!;
    if (seconds < cue.start) high = mid - 1;
    else if (seconds >= cue.end) low = mid + 1;
    else return cue;
  }
  return cues.at(-1) && seconds >= cues.at(-1)!.end ? cues.at(-1) : undefined;
}

const IDENTITY_TIMELINE: MediaTimeline = {
  toDisplay: (seconds) => seconds,
  toMedia: (seconds) => seconds,
};

/** Merge skip ranges (milliseconds) into sorted, non-overlapping second ranges. */
function normalizeSkipRanges(
  ranges: ReadonlyArray<readonly [number, number]> | undefined,
): Array<[number, number]> {
  if (!ranges?.length) return [];
  const sorted = ranges
    .map(([from, to]) => [from / 1000, to / 1000] as [number, number])
    .filter(([from, to]) => Number.isFinite(from) && to > from)
    .sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [];
  for (const range of sorted) {
    const last = merged.at(-1);
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
    else merged.push([Math.max(range[0], 0), range[1]]);
  }
  return merged;
}

/** The displayed timeline of a source with `ranges` (seconds) skipped. */
function skipTimeline(ranges: ReadonlyArray<[number, number]>): MediaTimeline {
  return {
    toDisplay: (seconds) =>
      ranges.reduce(
        (shown, [from, to]) =>
          seconds > from ? shown - (Math.min(seconds, to) - from) : shown,
        seconds,
      ),
    toMedia: (seconds) =>
      ranges.reduce(
        (media, [from, to]) => (media >= from ? media + (to - from) : media),
        seconds,
      ),
  };
}

/**
 * Whether the person muted `media`. While `useMediaSkipRanges` silences the element around a skipped
 * range it is muted underneath, but the person's own choice is what controls show and change.
 */
export function isMediaMuted(media: HTMLMediaElement): boolean {
  const own = media.dataset.skipMuted;
  return own === undefined ? media.muted : own === "1";
}

/** Mute or unmute `media` as the person's choice (kept apart from a skip's own silence). */
export function setMediaMuted(media: HTMLMediaElement, muted: boolean): void {
  if (media.dataset.skipMuted !== undefined)
    media.dataset.skipMuted = muted ? "1" : "0";
  else media.muted = muted;
}

/**
 * Seconds of media silenced before a range starts while the page is visible (frame-checked, with
 * room for a realistic main-thread stall)…
 */
const SKIP_LEAD_VISIBLE = 0.25;
/** …and while it is hidden, where frames stop and only `timeupdate` (about 4 a second) runs. */
const SKIP_LEAD_HIDDEN = 0.4;
/** Past a range's end, so the landing position is outside it however the clock rounds. */
const SKIP_LAND_EPSILON = 0.001;

/**
 * `useMediaSkipRanges` — plays `mediaRef` without the given ranges (`[from, to]`, milliseconds of
 * the media's own clock, half-open: an edit previewed before it is rendered) and returns the
 * displayed timeline for `MediaPlayerControls` (undefined without ranges).
 *
 * Best-effort preview playback, not a way to hide content: the browser plays the whole file, and a
 * check delayed past a range (a long main-thread stall, a throttled background tab) can let some of
 * it through. Serve an edited file for anything people must not hear. The element is silenced from
 * shortly before a range starts until the seek past it lands, so ordinary timing jitter is covered;
 * the position is checked on every frame while it plays (`requestVideoFrameCallback`, else
 * `requestAnimationFrame`), on `timeupdate`, `seeked`, `play` and speed changes, and when the
 * ranges change — a position inside a range (playback starting there, a seek into one, ranges
 * added where it plays) jumps to its end at once. The person's own mute is kept apart
 * (`isMediaMuted`, `setMediaMuted`).
 *
 * @example
 * const timeline = useMediaSkipRanges(mediaRef, [[1200, 1650]]);
 * <MediaPlayerControls mediaRef={mediaRef} timeline={timeline} label="Recording" />
 */
export function useMediaSkipRanges(
  mediaRef: React.RefObject<HTMLMediaElement | null>,
  skipRanges: ReadonlyArray<readonly [number, number]> | undefined,
): MediaTimeline | undefined {
  const skipKey = skipRanges ? JSON.stringify(skipRanges) : "";
  const ranges = React.useMemo(
    () => normalizeSkipRanges(skipRanges),
    // Keyed on the values, so an inline array doesn't rebuild the timeline every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [skipKey],
  );
  const timeline = React.useMemo(
    () => (ranges.length ? skipTimeline(ranges) : undefined),
    [ranges],
  );
  // A layout effect: ranges that change while it plays apply in the same commit, before a frame.
  React.useLayoutEffect(() => {
    const media = mediaRef.current as
      | (HTMLMediaElement &
          Partial<
            Pick<
              HTMLVideoElement,
              "requestVideoFrameCallback" | "cancelVideoFrameCallback"
            >
          >)
      | null;
    if (!media || !ranges.length) return;
    let disposed = false;
    let frameHandle: number | null = null;
    let rafHandle: number | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const frames = typeof media.requestVideoFrameCallback === "function";

    const silence = () => {
      if (media.dataset.skipMuted !== undefined) return;
      media.dataset.skipMuted = media.muted ? "1" : "0";
      media.muted = true;
    };
    const restore = () => {
      const own = media.dataset.skipMuted;
      if (own === undefined) return;
      delete media.dataset.skipMuted;
      media.muted = own === "1";
    };
    const lead = () =>
      (typeof document !== "undefined" && document.hidden
        ? SKIP_LEAD_HIDDEN
        : SKIP_LEAD_VISIBLE) * Math.max(media.playbackRate || 1, 1);

    const check = () => {
      if (disposed) return;
      const t = media.currentTime;
      const inside = ranges.find(([from, to]) => t >= from && t < to);
      if (inside) {
        // Silent until the seek lands (`seeked` checks again and restores the sound).
        silence();
        media.currentTime = clampTime(media, inside[1] + SKIP_LAND_EPSILON);
        return;
      }
      const next = ranges.find(([from]) => from > t);
      if (!media.paused && next && next[0] - t <= lead()) silence();
      else if (!media.seeking) restore();
      armTimer(next, t);
    };
    // A backstop for when frames stop (a hidden tab): wake at the next range's lead-in.
    const armTimer = (next: [number, number] | undefined, t: number) => {
      if (timer !== null) clearTimeout(timer);
      timer = null;
      if (!next || media.paused) return;
      const rate = media.playbackRate > 0 ? media.playbackRate : 1;
      const wait = Math.max(0, (next[0] - t - lead()) / rate) * 1000;
      timer = setTimeout(check, wait);
    };
    const onFrame = () => {
      frameHandle = null;
      rafHandle = null;
      if (disposed) return;
      check();
      loop();
    };
    const loop = () => {
      if (disposed || media.paused) return;
      if (frames) {
        if (frameHandle === null)
          frameHandle = media.requestVideoFrameCallback!(onFrame);
      } else if (
        rafHandle === null &&
        typeof requestAnimationFrame === "function"
      )
        rafHandle = requestAnimationFrame(onFrame);
    };
    const stopLoop = () => {
      if (frameHandle !== null) media.cancelVideoFrameCallback?.(frameHandle);
      if (rafHandle !== null) cancelAnimationFrame(rafHandle);
      if (timer !== null) clearTimeout(timer);
      frameHandle = null;
      rafHandle = null;
      timer = null;
    };
    const onPlay = () => {
      check();
      loop();
    };
    const onPause = () => {
      stopLoop();
      check();
    };
    const events = ["timeupdate", "seeked", "ratechange", "loadedmetadata"];
    for (const name of events) media.addEventListener(name, check);
    media.addEventListener("play", onPlay);
    media.addEventListener("playing", onPlay);
    media.addEventListener("pause", onPause);
    document.addEventListener("visibilitychange", check);
    // Ranges installed (or changed) now: a position inside one moves out of it at once.
    check();
    loop();
    return () => {
      disposed = true;
      for (const name of events) media.removeEventListener(name, check);
      media.removeEventListener("play", onPlay);
      media.removeEventListener("playing", onPlay);
      media.removeEventListener("pause", onPause);
      document.removeEventListener("visibilitychange", check);
      stopLoop();
      restore();
    };
  }, [mediaRef, ranges]);
  return timeline;
}

/** The transport actions plus the single key map, shared by every media surface. */
export interface UseMediaShortcutsResult {
  togglePlayback: () => void;
  skipBy: (offset: number) => void;
  toggleMuted: () => void;
  /** Run the shortcut bound to `key` in `scope`; returns whether one was handled. */
  runShortcut: (key: string, scope: MediaShortcutScope) => boolean;
}

/**
 * `useMediaShortcuts` — THE media keyboard map (audit B4-02). Space/K play, J/L skip, ←/→ skip,
 * M mute, F fullscreen, C comment where the surface takes comments; for video, opt in to C captions
 * (when nothing comments), P picture in picture, `<`/`>` speed, 0–9
 * jump to 0–90 % and ↑/↓ volume. It used to exist twice — once inside the controls and once in the video
 * frame plus a document-level listener — which is how the two drifted apart (the controls copy
 * never handled F).
 *
 * @example
 * const media = useMediaShortcuts({ mediaRef, skipSeconds: 15, onFullscreenToggle });
 * onKeyDown={(event) => { if (media.runShortcut(event.key, "surface")) event.preventDefault(); }}
 */
export function useMediaShortcuts({
  mediaRef,
  skipSeconds = DEFAULT_SKIP_SECONDS,
  onFullscreenToggle,
  onPlayStateChange,
  onTimeChange,
  arrowSkipSeconds = skipSeconds,
  onCaptionsToggle,
  onComment,
  onPictureInPictureToggle,
  rateSteps,
  videoKeys = false,
  timeline = IDENTITY_TIMELINE,
}: UseMediaShortcutsOptions): UseMediaShortcutsResult {
  const togglePlayback = React.useCallback(() => {
    const media = mediaRef.current;
    if (!media) return;

    if (media.paused) {
      void media.play().catch(() => onPlayStateChange?.(false));
      return;
    }

    media.pause();
  }, [mediaRef, onPlayStateChange]);

  // Relative seeks move through the DISPLAYED timeline, so skipping back across a skipped range
  // lands where people expect instead of inside the range.
  const skipBy = React.useCallback(
    (offset: number) => {
      const media = mediaRef.current;
      if (!media) return;
      media.currentTime = clampTime(
        media,
        timeline.toMedia(timeline.toDisplay(media.currentTime) + offset),
      );
      onTimeChange?.(media.currentTime, getMediaDuration(media));
    },
    [mediaRef, onTimeChange, timeline],
  );

  const toggleMuted = React.useCallback(() => {
    const media = mediaRef.current;
    if (!media) return;
    setMediaMuted(media, !isMediaMuted(media));
  }, [mediaRef]);

  const jumpToPercent = React.useCallback(
    (tenths: number) => {
      const media = mediaRef.current;
      if (!media) return;
      const shown = timeline.toDisplay(getMediaDuration(media));
      media.currentTime = clampTime(
        media,
        timeline.toMedia((shown * tenths) / 10),
      );
      onTimeChange?.(media.currentTime, getMediaDuration(media));
    },
    [mediaRef, onTimeChange, timeline],
  );

  const stepRate = React.useCallback(
    (direction: 1 | -1) => {
      const media = mediaRef.current;
      if (!media || !rateSteps?.length) return;
      const sorted = [...rateSteps].sort((a, b) => a - b);
      const next =
        direction > 0
          ? sorted.find((rate) => rate > media.playbackRate + 1e-6)
          : [...sorted]
              .reverse()
              .find((rate) => rate < media.playbackRate - 1e-6);
      if (next != null) choosePlaybackRate(media, next);
    },
    [mediaRef, rateSteps],
  );

  const stepVolume = React.useCallback(
    (delta: number) => {
      const media = mediaRef.current;
      if (!media) return;
      media.volume = Math.min(
        Math.max(Math.round((media.volume + delta) * 100) / 100, 0),
        1,
      );
      setMediaMuted(media, media.volume === 0);
    },
    [mediaRef],
  );

  const runShortcut = React.useCallback(
    (key: string, scope: MediaShortcutScope) => {
      // Space and the arrows belong to whatever control has focus inside the
      // controls group; only the surface scope may claim them.
      if (scope === "surface") {
        if (key === " ") {
          togglePlayback();
          return true;
        }
        if (key === "ArrowLeft") {
          skipBy(-arrowSkipSeconds);
          return true;
        }
        if (key === "ArrowRight") {
          skipBy(arrowSkipSeconds);
          return true;
        }
        if (videoKeys && (key === "ArrowUp" || key === "ArrowDown")) {
          stepVolume(key === "ArrowUp" ? 0.1 : -0.1);
          return true;
        }
      }

      if (videoKeys && /^[0-9]$/.test(key)) {
        jumpToPercent(Number(key));
        return true;
      }
      if (rateSteps?.length && (key === "<" || key === ">")) {
        stepRate(key === ">" ? 1 : -1);
        return true;
      }

      switch (key.toLowerCase()) {
        case "k":
          togglePlayback();
          return true;
        case "j":
          skipBy(-skipSeconds);
          return true;
        case "l":
          skipBy(skipSeconds);
          return true;
        case "m":
          toggleMuted();
          return true;
        case "f":
          if (!onFullscreenToggle) return false;
          onFullscreenToggle();
          return true;
        case "c":
          // A surface that takes comments comments on C; captions keep their button.
          if (onComment) {
            onComment();
            return true;
          }
          if (!onCaptionsToggle) return false;
          onCaptionsToggle();
          return true;
        case "p":
          if (!onPictureInPictureToggle) return false;
          onPictureInPictureToggle();
          return true;
        default:
          return false;
      }
    },
    [
      arrowSkipSeconds,
      jumpToPercent,
      onCaptionsToggle,
      onComment,
      onFullscreenToggle,
      onPictureInPictureToggle,
      rateSteps,
      skipBy,
      skipSeconds,
      stepRate,
      stepVolume,
      toggleMuted,
      togglePlayback,
      videoKeys,
    ],
  );

  return { togglePlayback, skipBy, toggleMuted, runShortcut };
}

/**
 * **Fullscreen and portals (OVL-14).** A portal to `<body>` is invisible in fullscreen: the element
 * passed to `requestFullscreen()` is the video FRAME, and the browser paints that subtree only. The
 * volume panel is inline for exactly this reason and never had the problem.
 *
 * The tooltips and the settings menu did: both open a Base UI portal, and upstream's
 * `TooltipContent`/`DropdownMenuContent` forwarded no `container`, so a fullscreen player showed no
 * control labels and no settings menu. Decision **OVL-14** (MK, 2026-09-18) adds that one
 * pass-through to both upstream files; this context carries the element to every control in the
 * transport, so nothing has to be threaded through eleven call sites.
 *
 * The container is `document.fullscreenElement` and only while it CONTAINS this transport — a page
 * that fullscreens something else must not capture these portals. Everywhere else the value is
 * `undefined`, which is upstream's default. `undefined` and not `null`: Base UI reads an explicit
 * `null` as "the container has not resolved yet" and renders no portal at all, so a `null` here
 * would swallow the very chrome this decision restores.
 */
const MediaPortalContainerContext = React.createContext<
  HTMLElement | undefined
>(undefined);

/**
 * Track the fullscreen element that owns `rootRef`, or `undefined`. `fullscreenchange` is the only
 * source: a consumer's `isFullscreen` prop describes THEIR state machine, and this needs the
 * browser's.
 */
function useFullscreenPortalContainer(
  rootRef: React.RefObject<HTMLElement | null>,
) {
  const [container, setContainer] = React.useState<HTMLElement | undefined>(
    undefined,
  );

  React.useEffect(() => {
    const sync = () => {
      const active = document.fullscreenElement;
      const root = rootRef.current;
      setContainer(
        active instanceof HTMLElement && root !== null && active.contains(root)
          ? active
          : undefined,
      );
    };
    sync();
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, [rootRef]);

  return container;
}

function MediaControlTooltip({
  children,
  content,
  quiet,
}: {
  children: React.ReactElement;
  content: React.ReactNode;
  /** Asked as it would open: held shut, as what it names has opened something (a pin its thread). */
  quiet?: () => boolean;
}) {
  const container = React.useContext(MediaPortalContainerContext);
  const [open, setOpen] = React.useState(false);

  return (
    <Tooltip open={open} onOpenChange={(next) => setOpen(next && !quiet?.())}>
      <TooltipTrigger render={children} />
      <TooltipContent container={container}>{content}</TooltipContent>
    </Tooltip>
  );
}

/**
 * The scrubber's spoken position, "1:23 of 4:56". Upstream's `Slider` forwards no
 * `getAriaValueText` to Base UI's thumb (it is a thumb prop), so the text is written onto the hidden
 * range input after every commit — React re-writes Base UI's default on the same commit, and this
 * layout effect runs after it.
 */
function useSliderValueText(
  rootRef: React.RefObject<HTMLElement | null>,
  valueText: string | undefined,
) {
  React.useLayoutEffect(() => {
    if (!valueText) return;
    rootRef.current
      ?.querySelector('input[type="range"]')
      ?.setAttribute("aria-valuetext", valueText);
  });
}

/** A chapter on the displayed timeline: where it starts (seconds shown and on the media) and its title. */
export interface RailChapter {
  start: number;
  media: number;
  title: string;
}

/** A marker on the displayed timeline, in seconds shown. */
export interface RailMarker {
  at: number;
  /** Where its range ends on the displayed timeline, when it is one. */
  end?: number;
  marker: MediaMarker;
}

/**
 * Where a seek rail sits: over video (`overlay`), in a page's card (`page`, the pins get a row of
 * their own above the rail), or in the dock's bar (`dock`, the pins perch on its top edge).
 */
export type MediaRailSurface = "overlay" | "page" | "dock";

/** A stretch on the displayed timeline, in seconds. */
export interface RailRange {
  start: number;
  end: number;
}

/** Half the gap between two chapter segments, in px: segments read as separate at a glance. */
const CHAPTER_GAP_HALF_PX = 1.5;
/**
 * Space kept between two pins, in px: two single avatars closer than 24px (20px each and this)
 * join into one stack with a count (CMT-6).
 */
const MARKER_GAP_PX = 4;
/**
 * The short line from a pin down to its moment (2 × 6 px, CMT-6 v3); the pins' layer sits that far
 * above the rail. Over video it reaches on to the scrubber's track, in the middle of its control.
 */
const PIN_STEM_CLASS =
  "pointer-events-none absolute top-full start-1/2 h-1.5 w-0.5 -translate-x-1/2 rounded-full rtl:translate-x-1/2";
const PIN_STEM_TONE: Record<MediaRailSurface, string> = {
  overlay: "h-2.5 bg-media-foreground/80",
  page: "bg-muted-foreground/60",
  dock: "bg-muted-foreground/60",
};
/**
 * The bubble a comment pin's faces sit in: the page's colour with a hairline edge and a short drop,
 * 2 px round 20 px faces; over video a dark see-through one with a light edge.
 */
const PIN_BUBBLE: Record<MediaRailSurface, string> = {
  overlay:
    "border-media-foreground/18 bg-media-scrim-strong text-media-foreground aria-expanded:bg-media-scrim-strong aria-expanded:text-media-foreground",
  page: "border-border bg-background text-foreground aria-expanded:bg-background aria-expanded:text-foreground",
  dock: "border-border bg-background text-foreground aria-expanded:bg-background aria-expanded:text-foreground",
};
/** The width of the dashed pin of a comment being written, and of the comment button at the playhead. */
const PENDING_PIN_PX = 24;
const COMMENT_AT_PX = 32;
/**
 * Below this container width (28rem, where the dock stacks its controls under the rail) the
 * comment button rides the playhead.
 */
const COMMENT_AT_MAX_REM = 28;
/** A list of the comments at one place shows this many, then "Show N more". */
const PIN_LIST_SHOWN = 4;
/** A comment pin's avatar (`PersonAvatar` `xs`), and how much the next one in a stack covers. */
const PIN_AVATAR_PX = 20;
const PIN_AVATAR_OVERLAP_PX = 5; // `MembersStack size={20}` tucks 5px
/** The most avatars one pin stacks; the rest are a "+N". */
const PIN_AVATARS_MAX = 2;

/**
 * The box a pin draws, minus its fill: the ruler that measures pin widths wears exactly these, so
 * a measurement follows the page's font size, the font and the padding instead of guessing them.
 */
const PIN_BOX_CLASS =
  "h-5 min-w-5 border px-1 text-xs leading-none font-medium whitespace-nowrap tabular-nums";

/**
 * The rail as chapter segments: a mask with a small transparent break at every chapter start after
 * the first. A mask, not drawn gaps, so the track, the played fill and the waveform bars all break
 * in the same place over any background (video included), and `Slider` stays upstream's file.
 */
function chapterGapMask(
  ratios: readonly number[],
  direction: "right" | "left",
): string | undefined {
  if (!ratios.length) return undefined;
  const stops = ["black 0"];
  for (const ratio of ratios) {
    const at = `${(ratio * 100).toFixed(3)}%`;
    stops.push(
      `black calc(${at} - ${CHAPTER_GAP_HALF_PX}px)`,
      `transparent calc(${at} - ${CHAPTER_GAP_HALF_PX}px)`,
      `transparent calc(${at} + ${CHAPTER_GAP_HALF_PX}px)`,
      `black calc(${at} + ${CHAPTER_GAP_HALF_PX}px)`,
    );
  }
  stops.push("black 100%");
  return `linear-gradient(to ${direction}, ${stops.join(", ")})`;
}

const CHAPTER_GAP_CLASS =
  "[&_[data-slot=media-dock-bars]]:[mask-image:var(--media-chapter-gaps)] rtl:[&_[data-slot=media-dock-bars]]:[mask-image:var(--media-chapter-gaps-rtl)] " +
  "[&_[data-slot=slider-track]]:[mask-image:var(--media-chapter-gaps)] [&_[data-slot=media-player-waveform-layers]]:[mask-image:var(--media-chapter-gaps)] " +
  "rtl:[&_[data-slot=slider-track]]:[mask-image:var(--media-chapter-gaps-rtl)] rtl:[&_[data-slot=media-player-waveform-layers]]:[mask-image:var(--media-chapter-gaps-rtl)]";

/** Markers that sit close together on the rail share one pin. */
interface MarkerCluster {
  at: number;
  primary: MediaMarker;
  markers: MediaMarker[];
  /** Each marker with its own place on the displayed timeline, in order. */
  items: RailMarker[];
}

/**
 * What a pin draws for its markers: comments show their authors' avatars (at most two, then
 * "+N"), or their count when nobody is named; reactions alone show the emoji most people gave and
 * how many reacted.
 */
interface PinShape {
  avatars: Array<Pick<Person, "name" | "image" | "hue">>;
  text: string;
}

/** The playhead is at a pin's moment within this long: its button opens the pin. */
const SAME_MOMENT_S = 1;

function pinShape(markers: readonly MediaMarker[]): PinShape {
  const comments = markers.filter((marker) => marker.emoji == null);
  if (comments.length > 0) {
    const total = comments.reduce(
      (sum, marker) => sum + Math.max(marker.count ?? 1, 1),
      0,
    );
    const authors: PinShape["avatars"] = [];
    // A thread's people (its author, then who replied), else its author.
    for (const person of comments.flatMap(
      (marker) => marker.people ?? (marker.author ? [marker.author] : []),
    )) {
      if (authors.some((a) => a.name === person.name)) continue;
      authors.push(person);
      if (authors.length === PIN_AVATARS_MAX) break;
    }
    // Avatars only when every comment names its author: a count never undercounts.
    if (
      authors.length > 0 &&
      comments.every((marker) => marker.author || marker.people?.length)
    ) {
      const more = total - authors.length;
      return {
        avatars: authors,
        text: more > 0 ? `+${more > 99 ? "99" : more}` : "",
      };
    }
    return { avatars: [], text: total > 99 ? "99+" : String(total) };
  }
  const top = [...markers].sort((a, b) => (b.count ?? 1) - (a.count ?? 1))[0];
  // How many gave the emoji the pin shows (the tooltip names every emoji the pin holds).
  const people = markers
    .filter((marker) => marker.emoji === top?.emoji)
    .reduce((sum, marker) => sum + Math.max(marker.count ?? 1, 1), 0);
  return {
    avatars: [],
    text: `${top?.emoji ?? ""}${people > 1 ? ` ${people > 99 ? "99+" : people}` : ""}`,
  };
}

function clusterMarkers(
  markers: readonly RailMarker[],
  max: number,
  width: number,
  pinWidth: (shape: PinShape) => number,
): MarkerCluster[] {
  const sorted = [...markers].sort((a, b) => a.at - b.at);
  const secondsPerPx = width > 0 ? max / width : 0;
  // One pin per marker to start, then neighbours whose pins would overlap merge, again and again
  // until none do. Distances are between the pins' FINAL places (each cluster sits at its
  // representative) and their FINAL widths (a merge can grow a count or a stack), so a merge can
  // never leave a neighbour overlapping it.
  let clusters = sorted.map((item) => toCluster([item]));
  for (let merged = true; merged;) {
    merged = false;
    for (let index = 1; index < clusters.length; index += 1) {
      const before = clusters[index - 1]!;
      const after = clusters[index]!;
      const apart =
        ((pinWidth(pinShape(before.items.map((item) => item.marker))) +
          pinWidth(pinShape(after.items.map((item) => item.marker)))) /
          2 +
          MARKER_GAP_PX) *
        secondsPerPx;
      if (after.at - before.at >= apart) continue;
      clusters = [
        ...clusters.slice(0, index - 1),
        toCluster([...before.items, ...after.items]),
        ...clusters.slice(index + 1),
      ];
      merged = true;
      break;
    }
  }
  return clusters.map(({ at, primary, items }) => ({
    at,
    primary,
    markers: items.map((item) => item.marker),
    items,
  }));
}

/**
 * A cluster's representative, chosen once and used to draw, seek and report: a comment thread
 * (the more useful thing to open than a reaction at the same spot), else the reaction most
 * people gave.
 */
function toCluster(items: RailMarker[]): {
  at: number;
  primary: MediaMarker;
  items: RailMarker[];
} {
  const representative =
    items.find((item) => item.marker.emoji == null) ??
    [...items].sort(
      (a, b) => (b.marker.count ?? 1) - (a.marker.count ?? 1),
    )[0]!;
  return { at: representative.at, primary: representative.marker, items };
}

/** The range a cluster stands for while its pin is hovered or focused: its first range comment's. */
function clusterRange(cluster: MarkerCluster): RailRange | null {
  const ranged = cluster.items.find(
    (item) => item.end != null && item.end > item.at,
  );
  return ranged ? { start: ranged.at, end: ranged.end! } : null;
}

/**
 * Several moments share the pin: it opens a list of them, so each one stays reachable. Reactions
 * alone, none with an id to hand back, have nothing to choose between — each is the moment itself —
 * so that pin is one press, with everyone who reacted named in its tooltip.
 */
function opensList(cluster: MarkerCluster): boolean {
  return (
    cluster.items.length > 1 &&
    cluster.items.some(
      (item) => item.marker.emoji == null || item.marker.id != null,
    )
  );
}

/**
 * What a marker says in a tooltip or a list: its label, with a reaction's emoji in front once (a
 * label may already start with it, or just name who reacted).
 */
function markerText(marker: MediaMarker): string {
  const { emoji, label } = marker;
  return emoji != null && !label.startsWith(emoji)
    ? `${emoji} ${label}`
    : label;
}

// When a key that moves focus (Tab, the arrows, Home, End) was last pressed: focus that lands on a pin
// right after one was sought there; focus a closing sheet or menu hands back was not.
let lastNavKeyAt = -Infinity;
let navKeysWatched = false;
const NAV_KEYS = new Set([
  "Tab",
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Home",
  "End",
]);
function useNavKeyWatch() {
  React.useEffect(() => {
    if (navKeysWatched) return;
    navKeysWatched = true;
    window.addEventListener(
      "keydown",
      (event) => {
        // Any other key (Enter, Escape closing a sheet) is not one that moved focus.
        lastNavKeyAt = NAV_KEYS.has(event.key) ? event.timeStamp : -Infinity;
      },
      { capture: true },
    );
    // A press (a sheet's Close) moves no focus by key either.
    window.addEventListener(
      "pointerdown",
      () => {
        lastNavKeyAt = -Infinity;
      },
      { capture: true },
    );
  }, []);
}
const soughtByKey = () => performance.now() - lastNavKeyAt < 200;

function MarkerPin({
  cluster,
  pinKey,
  max,
  surface,
  tabIndex,
  aside,
  open,
  formatTime,
  onSelect,
  onFocus,
  onBlur,
  onOpenChange,
  onPreview,
}: {
  cluster: MarkerCluster;
  /** Its key among the pins, on the element, so the toolbar can find it. */
  pinKey: string;
  max: number;
  surface: MediaRailSurface;
  tabIndex: number;
  /** Stepped aside for the dashed pin or the playhead's button: still there, unseen and unreachable. */
  aside: boolean;
  /** Its list is open (a stack). */
  open: boolean;
  formatTime: (seconds: number) => string;
  onSelect: (at: number, marker: MediaMarker, anchor: DOMRect) => void;
  onFocus: () => void;
  onBlur: () => void;
  onOpenChange: (open: boolean) => void;
  /** The pin is hovered or focused (its range shows on the rail), or no longer. */
  onPreview: (range: RailRange | null) => void;
}) {
  const isComment = cluster.markers.some((marker) => marker.emoji == null);
  const resolved =
    isComment &&
    cluster.markers.every((marker) => marker.emoji != null || marker.resolved);
  const label = `${cluster.markers.map(markerText).join("; ")} · ${formatTime(cluster.at)}`;
  const container = React.useContext(MediaPortalContainerContext);
  const pinRef = React.useRef<HTMLButtonElement | null>(null);
  const several = opensList(cluster);
  const shape = pinShape(cluster.markers);
  const avatars = shape.avatars.length > 0;
  const anchor = () =>
    pinRef.current?.getBoundingClientRect() ?? new DOMRect(0, 0, 0, 0);
  const range = clusterRange(cluster);
  // A long list of the moments it holds, unfolded ("Show N more") until it closes.
  const [showAll, setShowAll] = React.useState(false);
  const listRef = React.useRef<HTMLDivElement | null>(null);
  // A pin that steps aside while it shows its range gives the range up: it gets no pointer-leave.
  const previewing = React.useRef(false);
  const preview = (next: RailRange | null) => {
    previewing.current = next != null;
    onPreview(next);
  };
  React.useEffect(() => {
    if (aside && previewing.current) {
      previewing.current = false;
      onPreview(null);
    }
  }, [aside, onPreview]);
  // Pressed, the pin hands off to what it opened (a thread, often a sheet on a phone): its tooltip
  // and range stay shut, also when focus comes back to the pin as that closes, until someone comes
  // to the pin on purpose: a mouse, or focus moved there by Tab, an arrow, Home or End. On touch
  // nothing else would ever close them.
  useNavKeyWatch();
  const quiet = React.useRef(false);
  const stillQuiet = () => {
    if (quiet.current && soughtByKey()) quiet.current = false;
    return quiet.current;
  };
  const handOff = (at: number, marker: MediaMarker) => {
    quiet.current = true;
    preview(null);
    onSelect(at, marker, anchor());
  };

  const pin = (
    <Button
      ref={pinRef}
      data-media-marker=""
      data-pin-key={pinKey}
      data-aside={aside ? "" : undefined}
      aria-hidden={aside || undefined}
      data-kind={isComment ? "comment" : "reaction"}
      data-resolved={resolved ? "" : undefined}
      data-active={
        cluster.markers.some((marker) => marker.active) ? "" : undefined
      }
      variant={
        avatars
          ? "ghost"
          : isComment
            ? "default"
            : surface === "overlay"
              ? "secondary"
              : "outline"
      }
      size="icon-xs"
      tabIndex={aside ? -1 : tabIndex}
      aria-label={several ? `${label}. Choose one` : label}
      onClick={several ? undefined : () => handOff(cluster.at, cluster.primary)}
      onFocus={() => {
        onFocus();
        if (!stillQuiet()) preview(range);
      }}
      onBlur={() => {
        onBlur();
        preview(null);
      }}
      onPointerEnter={(event) => {
        // A finger arrives as it presses: only a mouse coming to the pin ends the quiet.
        if (event.pointerType === "mouse") quiet.current = false;
        if (!quiet.current) preview(range);
      }}
      onPointerLeave={() => preview(null)}
      className={cn(
        "absolute bottom-0 w-auto -translate-x-1/2 rounded-capsule rtl:translate-x-1/2",
        PIN_BOX_CLASS,
        // A 20px pin with a 24px target (WCAG 2.5.8): the hit area is invisible, not a bigger pin.
        "before:absolute before:-inset-0.5 before:content-['']",
        // The light bubble is light in both themes, so its count is dark in both.
        !isComment &&
          surface === "overlay" &&
          "bg-media-foreground text-scrim hover:bg-media-foreground/90 aria-expanded:bg-media-foreground/90 aria-expanded:text-scrim",
        // An avatar pin is one bubble round its faces and its "+4" (CMT-6 v3).
        avatars && cn("h-6.5 gap-0 p-0.5 shadow-md", PIN_BUBBLE[surface]),
        // Its list or its thread is open: the pin that opened it wears the link ring.
        "data-active:ring-2 data-active:ring-link",
        several && "aria-expanded:ring-2 aria-expanded:ring-link",
        // A resolved thread steps back; it still opens.
        resolved && "opacity-60 hover:opacity-100 focus-visible:opacity-100",
        // Stepped aside: its place is the dashed pin's or the playhead button's.
        aside && "invisible",
      )}
      style={{ insetInlineStart: `${(cluster.at / max) * 100}%` }}
    >
      <span
        aria-hidden="true"
        data-slot="media-player-pin-stem"
        className={cn(PIN_STEM_CLASS, PIN_STEM_TONE[surface])}
      />
      {avatars ? (
        <>
          <MembersStack popover={false} people={shape.avatars} size={20} />
          {shape.text ? (
            <span
              data-slot="media-player-pin-count"
              className="flex h-5 items-center ps-1 pe-1.5"
            >
              {shape.text}
            </span>
          ) : null}
        </>
      ) : (
        shape.text
      )}
    </Button>
  );
  if (!several)
    return (
      <MediaControlTooltip content={label} quiet={stillQuiet}>
        {pin}
      </MediaControlTooltip>
    );
  // As many comments as the pin's count says (a thread counts each of its comments).
  const comments = cluster.items.reduce(
    (sum, item) =>
      item.marker.emoji == null
        ? sum + Math.max(item.marker.count ?? 1, 1)
        : sum,
    0,
  );
  const reactions = cluster.items.filter(
    (item) => item.marker.emoji != null,
  ).length;
  const first = formatTime(cluster.items[0]!.at);
  const last = formatTime(cluster.items[cluster.items.length - 1]!.at);
  // "6 comments at 10:12 to 10:15": what the pin holds and where.
  const heading = [
    comments > 0 && `${comments} ${comments === 1 ? "comment" : "comments"}`,
    reactions > 0 &&
      `${reactions} ${reactions === 1 ? "reaction" : "reactions"}`,
  ]
    .filter(Boolean)
    .join(" and ");
  // A long list shows its first few and "Show N more"; one more than that just shows.
  const folded = !showAll && cluster.items.length > PIN_LIST_SHOWN + 1;
  const listed = folded
    ? cluster.items.slice(0, PIN_LIST_SHOWN)
    : cluster.items;
  return (
    <DropdownMenu
      open={open}
      onOpenChange={onOpenChange}
      // Folded again once it has closed, never while it fades out.
      onOpenChangeComplete={(next) => !next && setShowAll(false)}
    >
      <MediaControlTooltip content={label} quiet={stillQuiet}>
        <DropdownMenuTrigger render={pin} />
      </MediaControlTooltip>
      <DropdownMenuContent
        align="center"
        // Over video above the scrubber; on the page under the player, as drawn.
        side={surface === "overlay" ? "top" : "bottom"}
        // 360 px, as drawn ("Many at one moment"), at any width the window leaves it.
        className="w-90 max-w-[calc(100vw-2rem)]"
        container={container}
        ref={listRef}
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel
            data-slot="media-player-marker-heading"
            className="text-small font-normal"
          >
            {heading} at {first}
            {last !== first ? ` to ${last}` : ""}
          </DropdownMenuLabel>
          {listed.map((item, index) => (
            <DropdownMenuItem
              key={item.marker.id ?? index}
              data-slot="media-player-marker-choice"
              className="min-h-10 gap-2.5 text-small"
              onClick={() => handOff(item.at, item.marker)}
            >
              {item.marker.emoji == null &&
              (item.marker.people?.[0] ?? item.marker.author) ? (
                <PersonAvatar
                  person={(item.marker.people?.[0] ?? item.marker.author)!}
                  size="xs"
                  className="size-5.5"
                  aria-hidden="true"
                />
              ) : null}
              <span className="shrink-0 text-xs text-link tabular-nums">
                {formatTime(item.at)}
              </span>
              <span className="min-w-0 flex-1 truncate">
                {item.marker.emoji == null && item.marker.text != null
                  ? item.marker.text
                  : markerText(item.marker)}
              </span>
            </DropdownMenuItem>
          ))}
          {folded ? (
            <DropdownMenuItem
              data-slot="media-player-marker-more"
              closeOnClick={false}
              className="min-h-10 text-small font-medium text-link"
              onClick={() => {
                setShowAll(true);
                // The row pressed goes: the keyboard carries on at the first row it unfolded.
                requestAnimationFrame(() =>
                  listRef.current
                    ?.querySelectorAll<HTMLElement>(
                      "[data-slot=media-player-marker-choice]",
                    )
                    [PIN_LIST_SHOWN]?.focus(),
                );
              }}
            >
              Show {cluster.items.length - PIN_LIST_SHOWN} more
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** What the playhead's comment button asks of the pins: open the one it covers, if any. */
interface MarkerPinsHandle {
  openCovered: () => boolean;
}

/**
 * The pins above the rail. One tab stop for all of them (a toolbar with a roving tab index): Tab
 * reaches the pins once, ←/→ move between them, Home/End jump to the ends, Enter or Space opens one.
 * The dashed pin of a comment being written, and the comment button at the playhead, take the
 * place of any pin they would touch: it steps aside until they move on (CMT-6 v3).
 */
function MediaMarkerPins({
  markers,
  max,
  surface,
  label,
  formatTime,
  onSelect,
  onPreview,
  commentAt,
  commentShown,
  onListOpenChange,
  onHoldChange,
  handleRef,
}: {
  /** Over video the pins float above the rail; on the page they sit in a row the rail reserves. */
  markers: readonly RailMarker[];
  max: number;
  surface: MediaRailSurface;
  label: string;
  formatTime: (seconds: number) => string;
  onSelect: (at: number, marker: MediaMarker, anchor: DOMRect) => void;
  onPreview: (range: RailRange | null) => void;
  /** Where the comment button rides the playhead (seconds shown), wherever it may show. */
  commentAt: number | null;
  /** The comment button shows: the pins it covers step aside. */
  commentShown: boolean;
  /** A stack's list opened or closed. */
  onListOpenChange: (open: boolean) => void;
  /** A pin the button would cover is open, focused or just pressed: the button steps aside for it. */
  onHoldChange: (held: boolean) => void;
  /** What the playhead's button asks of the pins. */
  handleRef: React.RefObject<MarkerPinsHandle | null>;
}) {
  const layerRef = React.useRef<HTMLDivElement | null>(null);
  // Two invisible pins: `rulerRef` takes each candidate's text to measure it; `fontRef` keeps a
  // fixed "99+" so a change of font or root size (which resizes it) measures everything again.
  const rulerRef = React.useRef<HTMLSpanElement | null>(null);
  const fontRef = React.useRef<HTMLSpanElement | null>(null);
  const [layout, setLayout] = React.useState({ width: 0, font: 0 });
  React.useLayoutEffect(() => {
    const layer = layerRef.current;
    const font = fontRef.current;
    if (!layer || !font) return;
    const read = () =>
      setLayout((current) => {
        const next = {
          width: layer.getBoundingClientRect().width,
          font: font.getBoundingClientRect().width,
        };
        return next.width === current.width && next.font === current.font
          ? current
          : next;
      });
    read();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(read);
    observer.observe(layer);
    observer.observe(font);
    return () => observer.disconnect();
  }, []);
  const [clusters, setClusters] = React.useState<
    Array<MarkerCluster & { width: number }>
  >([]);
  // Clustered over MEASURED widths, before paint: the pins are never drawn overlapping.
  React.useLayoutEffect(() => {
    const ruler = rulerRef.current;
    if (!ruler) return;
    const widths = new Map<string, number>();
    const measure = (text: string) => {
      let found = widths.get(text);
      if (found === undefined) {
        ruler.textContent = text;
        found = ruler.getBoundingClientRect().width;
        widths.set(text, found);
      }
      return found;
    };
    // An avatar pin is its bubble: its edge and 2px round its stack and its count; the others are
    // their text's box.
    const pinWidth = (shape: PinShape) =>
      shape.avatars.length > 0
        ? 6 +
          shape.avatars.length * PIN_AVATAR_PX -
          (shape.avatars.length - 1) * PIN_AVATAR_OVERLAP_PX +
          (shape.text ? measure(shape.text) : 0)
        : measure(shape.text);
    setClusters(
      clusterMarkers(
        markers.filter((item) => !item.marker.pending),
        max,
        layout.width,
        pinWidth,
      ).map((cluster) => ({
        ...cluster,
        width: pinWidth(pinShape(cluster.markers)),
      })),
    );
  }, [markers, max, layout]);
  // The comment being written: drawn over the others, never joined with them.
  const pending = markers.filter((item) => item.marker.pending);
  // A pin within reach of the dashed pin or the playhead's comment button gives up its place (the
  // same 4px apart two pins keep), and comes back once they have moved on. It stays mounted, unseen
  // and out of the tab order, and a pin that has focus or its list open never steps aside.
  const pxPerSecond = max > 0 ? layout.width / max : 0;
  const touches = (
    cluster: MarkerCluster & { width: number },
    at: number,
    size: number,
  ) =>
    pxPerSecond > 0 &&
    Math.abs(cluster.at - at) * pxPerSecond <
      (cluster.width + size) / 2 + MARKER_GAP_PX;
  const [openKey, setOpenKey] = React.useState<string | null>(null);
  const [focusKey, setFocusKey] = React.useState<string | null>(null);
  // The pin last pressed stays while the playhead it moved to sits under the button (a press does
  // not focus a button in every browser). Only the button makes way for it: there is none on a wide
  // player, and the dashed pin of a comment being written always takes its place.
  const [pressedKey, setPressedKey] = React.useState<string | null>(null);
  const pressedReached = React.useRef(false);
  const press = (key: string) => {
    if (commentAt == null) return;
    pressedReached.current = false;
    setPressedKey(key);
  };
  // Keyed by their place among all the pins, so one stepping aside never renames another.
  const pins = clusters.map((cluster, index) => {
    const key = `${cluster.at}-${cluster.primary.id ?? index}`;
    const underButton =
      commentAt != null && touches(cluster, commentAt, COMMENT_AT_PX);
    const engaged = key === openKey || key === focusKey;
    const kept = engaged || key === pressedKey;
    return {
      ...cluster,
      key,
      underButton,
      kept,
      aside:
        (!engaged &&
          pending.some((item) => touches(cluster, item.at, PENDING_PIN_PX))) ||
        (!kept && commentShown && underButton),
    };
  });
  const held = pins.some((pin) => pin.kept && pin.underButton);
  const listOpen = openKey != null;
  // Which pins sit under the playhead's button, for the effect below that sees a list close.
  const underButtonKeys = pins
    .filter((pin) => pin.underButton)
    .map((pin) => pin.key)
    .join("\n");
  const underButton = React.useRef(new Set<string>());
  React.useLayoutEffect(() => {
    underButton.current = new Set(underButtonKeys.split("\n"));
  }, [underButtonKeys]);
  // Told before paint, so the button never shows for a frame over a pin that keeps its place.
  React.useLayoutEffect(() => onHoldChange(held), [held, onHoldChange]);
  React.useLayoutEffect(
    () => onListOpenChange(listOpen),
    [listOpen, onListOpenChange],
  );
  // Gone with an open list or a held pin (the markers went, the source changed): nothing holds.
  const release = React.useRef({ onHoldChange, onListOpenChange });
  React.useLayoutEffect(() => {
    release.current = { onHoldChange, onListOpenChange };
  });
  React.useLayoutEffect(
    () => () => {
      release.current.onHoldChange(false);
      release.current.onListOpenChange(false);
    },
    [],
  );
  const pressedCovered = pins.some(
    (pin) => pin.key === pressedKey && pin.underButton,
  );
  // Let go once the playhead has moved on from it (it may reach it a moment after the press), or
  // the button has gone (the player grew wide).
  React.useLayoutEffect(() => {
    if (commentAt == null) {
      pressedReached.current = false;
      setPressedKey(null);
    } else if (pressedCovered) pressedReached.current = true;
    else if (pressedReached.current) {
      pressedReached.current = false;
      setPressedKey(null);
    }
  }, [pressedCovered, commentAt]);
  const shown = pins.filter((pin) => !pin.aside);
  // The pin that holds the tab stop, by key: pins stepping aside never move it to another.
  const [activeKey, setActiveKey] = React.useState<string | null>(null);
  const activeIndex = Math.max(
    0,
    shown.findIndex((pin) => pin.key === activeKey),
  );
  const pinElement = (key: string) =>
    layerRef.current?.querySelector<HTMLElement>(
      `[data-pin-key="${CSS.escape(key)}"]`,
    ) ?? null;
  const setListOpen = (key: string, open: boolean) =>
    setOpenKey((current) => (open ? key : current === key ? null : current));
  // A list closing over the playhead keeps its pin there (focus goes back to it) until playback
  // moves on, as a pressed pin does.
  const lastOpen = React.useRef<string | null>(null);
  React.useLayoutEffect(() => {
    const closed = lastOpen.current;
    lastOpen.current = openKey;
    if (openKey != null || closed == null) return;
    if (!underButton.current.has(closed)) return;
    pressedReached.current = true;
    setPressedKey(closed);
  }, [openKey]);
  // A stack that came apart (the pins regrouped) took its open list with it.
  const openGone = openKey != null && !pins.some((pin) => pin.key === openKey);
  React.useLayoutEffect(() => {
    if (openGone) setOpenKey(null);
  }, [openGone]);
  // The button opened a pin's thread and steps aside for it: focus goes to the pin, never the page.
  const focusNext = React.useRef<string | null>(null);
  React.useLayoutEffect(() => {
    const key = focusNext.current;
    if (key == null || key !== pressedKey) return;
    focusNext.current = null;
    pinElement(key)?.focus();
  });

  // The playhead's button over a pin opens that moment: its thread, or a stack's list.
  React.useImperativeHandle(handleRef, () => ({
    openCovered: () => {
      if (commentAt == null) return false;
      // Only the moment the playhead is at: a pin close by on a narrow rail can be many seconds off,
      // and there the button says "Comment at", so it does.
      const covered = pins
        .filter(
          (pin) =>
            pin.underButton &&
            pin.items.some(
              (item) => Math.abs(item.at - commentAt) < SAME_MOMENT_S,
            ),
        )
        .sort(
          (a, b) => Math.abs(a.at - commentAt) - Math.abs(b.at - commentAt),
        )[0];
      if (!covered) return false;
      if (opensList(covered)) {
        setListOpen(covered.key, true);
        return true;
      }
      // As a press on the pin itself: it hands off (its tooltip and range stay shut) and is kept.
      focusNext.current = covered.key;
      pinElement(covered.key)?.click();
      return true;
    },
  }));

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const backward = rtl ? "ArrowRight" : "ArrowLeft";
    let next: number | null = null;
    if (event.key === forward)
      next = Math.min(activeIndex + 1, shown.length - 1);
    else if (event.key === backward) next = Math.max(activeIndex - 1, 0);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = shown.length - 1;
    const target = next == null ? undefined : shown[next];
    if (next == null || !target) return;
    event.preventDefault();
    event.stopPropagation();
    setActiveKey(target.key);
    pinElement(target.key)?.focus();
  };

  return (
    <div
      ref={layerRef}
      // A toolbar only with something to reach (a pending avatar alone is a mark, not a control).
      role={shown.length > 0 ? "toolbar" : undefined}
      aria-label={
        shown.length > 0 ? `${label} comments and reactions` : undefined
      }
      aria-orientation={shown.length > 0 ? "horizontal" : undefined}
      data-slot="media-player-markers"
      onKeyDown={handleKeyDown}
      className={cn(
        "pointer-events-none absolute inset-x-0 h-6 [&_[data-media-marker]]:pointer-events-auto",
        // Above the rail, each with a short line down to its moment (CMT-6): over video, in the
        // dock's bar (which keeps room for them) and in a page's card (the rail's own row).
        surface === "page" ? "top-0" : "bottom-full mb-1.5",
      )}
    >
      <span
        ref={rulerRef}
        aria-hidden="true"
        className={cn(
          "invisible absolute start-0 top-0 inline-flex",
          PIN_BOX_CLASS,
        )}
      />
      <span
        ref={fontRef}
        aria-hidden="true"
        className={cn(
          "invisible absolute start-0 top-0 inline-flex",
          PIN_BOX_CLASS,
        )}
      >
        99+
      </span>
      {pins.map((pin) => (
        <MarkerPin
          key={pin.key}
          pinKey={pin.key}
          cluster={pin}
          max={max}
          surface={surface}
          tabIndex={pin.key === shown[activeIndex]?.key ? 0 : -1}
          aside={pin.aside}
          open={openKey === pin.key}
          formatTime={formatTime}
          onSelect={(at, marker, anchor) => {
            press(pin.key);
            onSelect(at, marker, anchor);
          }}
          onFocus={() => {
            setActiveKey(pin.key);
            setFocusKey(pin.key);
          }}
          onBlur={() =>
            setFocusKey((current) => (current === pin.key ? null : current))
          }
          onOpenChange={(open) => setListOpen(pin.key, open)}
          onPreview={onPreview}
        />
      ))}
      {pending.map((item, index) => (
        <span
          key={`pending-${index}`}
          aria-hidden="true"
          data-slot="media-player-pending-pin"
          className={cn(
            // 20px inside a 1.5px dashed ring and 2px of the page's colour: the size of a pin.
            "pointer-events-none absolute bottom-0 flex size-6 -translate-x-1/2 items-center justify-center rounded-full border-[1.5px] border-dashed shadow-md rtl:translate-x-1/2",
            // Over video the white one, its + dark on white in either theme.
            surface === "overlay"
              ? "border-media-foreground bg-media-foreground text-scrim"
              : "border-link bg-background text-link",
          )}
          style={{ insetInlineStart: `${(item.at / max) * 100}%` }}
        >
          <Plus className="size-3.25" />
          <span className={cn(PIN_STEM_CLASS, PIN_STEM_TONE[surface])} />
        </span>
      ))}
    </div>
  );
}

/** The storyboard tile at its own size, cut from its sprite sheet. */
function StoryboardTile({ cue }: { cue: MediaStoryboardCue }) {
  // A small player shows the tile at 60%: a full 160px tile would not fit above a phone-sized
  // frame. The box takes the scaled size; the sprite inside is scaled from its corner.
  return (
    <span
      aria-hidden="true"
      data-slot="media-player-seek-thumbnail"
      className="relative block shrink-0 overflow-hidden rounded-inline bg-media-scrim"
      style={{
        width: `calc(${cue.width}px * var(--media-tile-scale, 1))`,
        height: `calc(${cue.height}px * var(--media-tile-scale, 1))`,
      }}
    >
      <span
        className="absolute start-0 top-0 block origin-top-left [scale:var(--media-tile-scale,1)] bg-no-repeat rtl:origin-top-right"
        style={{
          width: cue.width,
          height: cue.height,
          backgroundImage: `url("${cue.url.replace(/"/g, "%22")}")`,
          backgroundPosition: `-${cue.x}px -${cue.y}px`,
        }}
      />
    </span>
  );
}

/** How long the hover card waits for the pointer to cross the gap to it ("+ Comment"). */
const HOVER_CARD_GRACE_MS = 250;
/** A press that moves less than this is a click, not a drag (range select). */
const RANGE_DRAG_MIN_PX = 4;

/** Props accepted by `MediaSeekRail`. Every time is in seconds on the displayed timeline. */
export interface MediaSeekRailProps {
  /** Where the rail sits. */
  surface: MediaRailSurface;
  /**
   * The seek control is a waveform: a stretch tints its full height, not just the track.
   * @default false
   */
  waveform?: boolean;
  /** The length shown. */
  max: number;
  /** Not seekable (the length is unknown). */
  disabled: boolean;
  /** Names the pins' toolbar. */
  label: string;
  /**
   * One segment each, named in the hover card.
   * @default undefined
   */
  chapters?: readonly RailChapter[];
  /**
   * The pins: comments and reactions.
   * @default undefined
   */
  markers?: readonly RailMarker[];
  /**
   * A frame in the hover card.
   * @default undefined
   */
  storyboard?: MediaStoryboard;
  /** Maps the time shown to the media's own. */
  timeline: MediaTimeline;
  /** Formats the times it shows. */
  formatTime: (seconds: number) => string;
  /**
   * Called after a pin's press has moved there, with the pin's box.
   * @default undefined
   */
  onMarkerSelect?: (marker: MediaMarker, anchor: DOMRect) => void;
  /** Called with where to move, in seconds shown. */
  onSeek: (seconds: number) => void;
  /**
   * "+ Comment" in the hover card: that moment (seconds shown) and its box. On a narrow player
   * (under 28rem) a comment button also rides the playhead, calling it with `playhead`.
   * @default undefined
   */
  onCommentAt?: (seconds: number, anchor: DOMRect) => void;
  /**
   * Where playback is (seconds shown): the comment button rides it on a narrow player.
   * @default undefined
   */
  playhead?: number;
  /**
   * Reads where playback is right now (seconds shown), for the comment button's press: the moment
   * C would comment at, not the last time update's.
   * @default undefined
   */
  readPlayhead?: () => number;
  /**
   * A highlighted stretch.
   * @default undefined
   */
  range?: RailRange | null;
  /**
   * While set, a drag on the rail selects a stretch (no seek); a press without a drag clears it.
   * @default undefined
   */
  onRangeChange?: (range: RailRange | null) => void;
  /** The seek control. */
  children: React.ReactNode;
}

/**
 * `MediaSeekRail` — the seek rail's decorations, shared by the slider, the waveform and the dock's
 * bars: chapter segments, the pins of marked moments, a highlighted stretch (a range comment), and
 * the hover card (chapter title, time and, with a storyboard, a thumbnail; with `onCommentAt`,
 * "+ Comment"). The seek control itself is `children`.
 *
 * @example
 * <MediaSeekRail surface="dock" max={duration} disabled={false} label="Halo weekly" timeline={timeline} formatTime={formatTime} onSeek={seek}>
 *   <Rail />
 * </MediaSeekRail>
 */
export function MediaSeekRail({
  surface,
  max,
  disabled,
  label,
  chapters,
  markers,
  storyboard,
  timeline,
  formatTime,
  onMarkerSelect,
  onSeek,
  onCommentAt,
  playhead,
  readPlayhead,
  range,
  onRangeChange,
  waveform = false,
  children,
}: MediaSeekRailProps) {
  // Where the pointer is over the rail, as a ratio, while it hovers.
  const [hoverRatio, setHoverRatio] = React.useState<number | null>(null);
  const [hovered, setHovered] = React.useState(false);
  // A pin hovered or focused: its range on the rail.
  const [previewRange, setPreviewRange] = React.useState<RailRange | null>(
    null,
  );
  // A stretch being dragged out (range select), before it is handed over.
  const [dragRange, setDragRange] = React.useState<RailRange | null>(null);
  const dragRef = React.useRef<{
    x: number;
    ratio: number;
    moved: boolean;
    /** The stretch so far: read on release (the state may not have rendered yet). */
    range: RailRange | null;
  } | null>(null);
  const areaRef = React.useRef<HTMLDivElement | null>(null);
  const hideTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const cues = useStoryboardCues(storyboard?.src, hovered && !disabled);
  const showHover = !disabled && hoverRatio != null;
  const hoverTime = hoverRatio == null ? 0 : hoverRatio * max;
  const hoverChapter =
    hoverRatio == null || !chapters?.length
      ? undefined
      : [...chapters].reverse().find((chapter) => chapter.start <= hoverTime);
  const hoverCue = React.useMemo(() => {
    if (!showHover || !cues.length) return undefined;
    const media = timeline.toMedia(hoverTime);
    const toStoryboard = storyboard?.toStoryboardTime;
    return findCue(cues, toStoryboard ? toStoryboard(media) : media);
  }, [cues, hoverTime, showHover, storyboard, timeline]);
  // The card offers "+ Comment" (and so takes the pointer) unless a stretch is being chosen.
  const actionable = onCommentAt != null && onRangeChange == null;
  // A narrow player (its dock or its controls under 28rem, a phone): the comment button rides the
  // playhead (CMT-6 v3). Measured on the player, the same box its container queries read.
  const progressRef = React.useRef<HTMLDivElement | null>(null);
  const [narrow, setNarrow] = React.useState(false);
  React.useLayoutEffect(() => {
    if (!actionable) return;
    const player = progressRef.current?.closest<HTMLElement>(
      "[data-slot=media-dock], [data-slot=media-player-controls]",
    );
    if (!player) return;
    const read = () => {
      const rem =
        parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      setNarrow(player.clientWidth < COMMENT_AT_MAX_REM * rem);
    };
    read();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(read);
    observer.observe(player);
    return () => observer.disconnect();
  }, [actionable]);

  const shownMarkers =
    max > 0
      ? markers?.filter((item) => item.at >= 0 && item.at <= max)
      : undefined;
  // A stack's list is open; a pin under the playhead is open, focused or just pressed; what the
  // playhead's button asks of the pins.
  const [listOpen, setListOpen] = React.useState(false);
  const [held, setHeld] = React.useState(false);
  const pinsRef = React.useRef<MarkerPinsHandle | null>(null);
  // While a comment is being written its dashed pin holds the moment: the button is gone.
  const reach =
    actionable &&
    narrow &&
    !disabled &&
    playhead != null &&
    max > 0 &&
    !shownMarkers?.some((item) => item.marker.pending)
      ? Math.min(Math.max(playhead, 0), max)
      : null;
  // While a thread or a stack's list is open, or the pin just pressed sits under the playhead, that
  // pin is what matters (as drawn, "An avatar, tapped"): the button steps aside for it.
  const commentAt =
    reach != null &&
    !held &&
    !(listOpen && shownMarkers?.length) &&
    !shownMarkers?.some((item) => item.marker.active)
      ? reach
      : null;
  const gapRatios =
    max > 0 && chapters?.length
      ? chapters
          .filter((chapter) => chapter.start > 0 && chapter.start < max)
          .map((chapter) => chapter.start / max)
      : [];

  const selectMarker = (at: number, marker: MediaMarker, anchor: DOMRect) => {
    onSeek(at);
    onMarkerSelect?.(marker, anchor);
  };

  const clearHideTimer = () => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    hideTimerRef.current = null;
  };
  React.useEffect(() => clearHideTimer, []);

  /** The ratio under `clientX` on the seek area (from the inline start: right to left in RTL). */
  const ratioAt = (element: HTMLElement, clientX: number): number | null => {
    const box = element.getBoundingClientRect();
    if (box.width <= 0) return null;
    const fromLeft = Math.min(Math.max((clientX - box.left) / box.width, 0), 1);
    return getComputedStyle(element).direction === "rtl"
      ? 1 - fromLeft
      : fromLeft;
  };
  /** The box of the spot at `ratio` on the seek area, for a popover anchored there. */
  const spotAt = (ratio: number): DOMRect => {
    const area = areaRef.current;
    if (!area) return new DOMRect(0, 0, 0, 0);
    const box = area.getBoundingClientRect();
    const rtl = getComputedStyle(area).direction === "rtl";
    const x = box.left + box.width * (rtl ? 1 - ratio : ratio);
    return new DOMRect(x, box.top, 0, box.height);
  };

  const shownRange = dragRange ?? range ?? previewRange;
  const rangeStyle =
    shownRange && max > 0
      ? {
          insetInlineStart: `${(Math.max(0, Math.min(shownRange.start, shownRange.end)) / max) * 100}%`,
          width: `${(Math.abs(shownRange.end - shownRange.start) / max) * 100}%`,
        }
      : null;

  // Half the card's width, so the card stays inside the rail at either end.
  const cardHalf = hoverCue ? hoverCue.width / 2 + 4 : actionable ? 72 : 48;

  return (
    <div
      ref={progressRef}
      data-slot="media-player-progress"
      data-variant={surface === "overlay" ? "overlay" : "default"}
      data-selecting={onRangeChange ? "" : undefined}
      className={cn(
        "relative",
        gapRatios.length > 0 && CHAPTER_GAP_CLASS,
        // On the page the pins get their own row above the rail, inside the card, with room for
        // their lines down to the rail; the comment button at the playhead stands taller.
        // The room stays while the button steps aside, so the rail never jumps.
        surface === "page" &&
          (actionable && narrow ? "pt-10" : shownMarkers?.length && "pt-7.5"),
      )}
      style={
        gapRatios.length
          ? ({
              "--media-chapter-gaps": chapterGapMask(gapRatios, "right"),
              "--media-chapter-gaps-rtl": chapterGapMask(gapRatios, "left"),
            } as React.CSSProperties)
          : undefined
      }
      onPointerEnter={() => {
        setHovered(true);
        clearHideTimer();
      }}
      onPointerMove={
        disabled
          ? undefined
          : (event) => {
              const target =
                event.target instanceof Element ? event.target : null;
              // Over the card itself: it stays where it is, so its button can be pressed.
              if (target?.closest("[data-slot=media-player-seek-preview]"))
                return;
              // A pin names itself in its own tooltip; the card would cover it.
              if (target?.closest("[data-media-marker]")) {
                setHoverRatio(null);
                return;
              }
              clearHideTimer();
              const ratio = ratioAt(event.currentTarget, event.clientX);
              if (ratio != null) setHoverRatio(ratio);
            }
      }
      onPointerLeave={() => {
        // The card with "+ Comment" waits a moment for the pointer to cross the gap to it.
        if (!actionable) {
          setHoverRatio(null);
          return;
        }
        clearHideTimer();
        hideTimerRef.current = setTimeout(() => {
          hideTimerRef.current = null;
          setHoverRatio(null);
        }, HOVER_CARD_GRACE_MS);
      }}
      onFocusCapture={() => setHovered(true)}
    >
      <div
        ref={areaRef}
        data-slot="media-player-seek-area"
        className="relative"
      >
        {children}
        {rangeStyle ? (
          <div
            aria-hidden="true"
            data-slot="media-player-range"
            className={cn(
              "pointer-events-none absolute",
              // On the waveform the stretch tints the bars' height; on a slider it is a band on
              // the track, a step brighter than the track and never covering the thumb's row.
              waveform
                ? "inset-y-0 rounded-inline bg-primary/15"
                : "top-1/2 h-1.5 -translate-y-1/2 rounded-capsule bg-primary/45",
            )}
            style={rangeStyle}
          />
        ) : null}
        {onRangeChange && !disabled ? (
          <div
            aria-hidden="true"
            data-slot="media-player-range-select"
            className="absolute inset-0 z-10 cursor-col-resize touch-none"
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              const ratio = ratioAt(event.currentTarget, event.clientX);
              if (ratio == null) return;
              event.preventDefault();
              event.currentTarget.setPointerCapture(event.pointerId);
              dragRef.current = {
                x: event.clientX,
                ratio,
                moved: false,
                range: null,
              };
            }}
            onPointerMove={(event) => {
              const drag = dragRef.current;
              if (!drag) return;
              if (
                !drag.moved &&
                Math.abs(event.clientX - drag.x) < RANGE_DRAG_MIN_PX
              )
                return;
              drag.moved = true;
              const ratio = ratioAt(event.currentTarget, event.clientX);
              if (ratio == null) return;
              const [a, b] = [drag.ratio * max, ratio * max];
              drag.range = { start: Math.min(a, b), end: Math.max(a, b) };
              setDragRange(drag.range);
            }}
            onPointerUp={(event) => {
              const drag = dragRef.current;
              dragRef.current = null;
              if (event.currentTarget.hasPointerCapture(event.pointerId))
                event.currentTarget.releasePointerCapture(event.pointerId);
              setDragRange(null);
              onRangeChange(drag?.moved && drag.range ? drag.range : null);
            }}
            onPointerCancel={() => {
              dragRef.current = null;
              setDragRange(null);
            }}
          />
        ) : null}
      </div>
      {shownMarkers?.length ? (
        <MediaMarkerPins
          markers={shownMarkers}
          max={max}
          surface={surface}
          label={label}
          formatTime={formatTime}
          onSelect={selectMarker}
          onPreview={setPreviewRange}
          commentAt={reach}
          commentShown={commentAt != null}
          onListOpenChange={setListOpen}
          onHoldChange={setHeld}
          handleRef={pinsRef}
        />
      ) : null}
      {commentAt != null ? (
        <Button
          data-slot="media-player-comment-at"
          // Keeps its own fill over video, as a pin does (the overlay's hover tint skips pins).
          data-media-marker=""
          size="icon"
          aria-label={`Comment at ${formatTime(commentAt)}`}
          aria-keyshortcuts="C"
          className={cn(
            // 32px round, above the playhead with an 8px line down to the rail; it moves with it.
            "absolute bottom-full z-10 mb-2 -translate-x-1/2 rounded-full shadow-md rtl:translate-x-1/2",
            surface === "overlay"
              ? "bg-media-foreground text-scrim hover:bg-media-foreground/90 focus-visible:bg-media-foreground/80 active:not-data-disabled:bg-media-foreground/90"
              : "bg-foreground text-background hover:bg-foreground/90 focus-visible:bg-foreground/80 active:not-data-disabled:bg-foreground/90",
          )}
          style={{ insetInlineStart: `${(commentAt / max) * 100}%` }}
          onClick={() => {
            // Over a pin it opens that moment, its reply box ready ("On top of a comment").
            if (pinsRef.current?.openCovered()) return;
            // Else as C does: the moment playback is at now, anchored to the playhead.
            const at = Math.min(
              Math.max(readPlayhead?.() ?? commentAt, 0),
              max,
            );
            onCommentAt?.(
              at,
              playheadAnchor(progressRef.current?.parentElement ?? null) ??
                spotAt(at / max),
            );
          }}
        >
          <MessageSquarePlus className="size-4" />
          <span
            aria-hidden="true"
            className={cn(
              PIN_STEM_CLASS,
              surface === "overlay"
                ? "h-3 bg-media-foreground/90"
                : "h-2 bg-foreground/90",
            )}
          />
        </Button>
      ) : null}
      {showHover ? (
        <div
          aria-hidden="true"
          data-slot="media-player-seek-preview"
          onPointerEnter={clearHideTimer}
          onPointerLeave={() => setHoverRatio(null)}
          className={cn(
            "absolute bottom-full z-10 flex -translate-x-1/2 flex-col items-center gap-1 rounded-item p-1 text-xs whitespace-nowrap rtl:translate-x-1/2",
            actionable ? "pointer-events-auto" : "pointer-events-none",
            // The tile is 60% on a small player, full size on a larger one, and left out on a
            // phone-sized frame, which has no room above the rail for it.
            "[--media-tile-scale:0.6] @md/media-controls:[--media-tile-scale:1]",
            "[&_[data-slot=media-player-seek-thumbnail]]:hidden @xs/media-controls:[&_[data-slot=media-player-seek-thumbnail]]:block",
            // Clear of the pins over the rail.
            shownMarkers?.length && surface !== "page" ? "mb-9" : "mb-2",
            surface === "overlay"
              ? "bg-media-scrim-strong text-media-foreground"
              : "border border-popover-border surface-popup bg-popover text-popover-foreground shadow-md",
          )}
          style={{
            insetInlineStart: `clamp(${cardHalf}px, ${hoverRatio * 100}%, calc(100% - ${cardHalf}px))`,
            maxWidth: "15rem",
          }}
        >
          {hoverCue ? <StoryboardTile cue={hoverCue} /> : null}
          <span className="flex max-w-full min-w-0 items-center gap-1.5 px-1">
            {hoverChapter ? (
              <span className="min-w-0 truncate font-medium">
                {hoverChapter.title}
              </span>
            ) : null}
            <span className="shrink-0 tabular-nums">
              {formatTime(hoverTime)}
            </span>
            {actionable ? (
              <Button
                variant="ghost"
                size="xs"
                // The pointer's way in: the keyboard's are C and the surface's own button.
                tabIndex={-1}
                data-media-comment-at=""
                className="-me-0.5 shrink-0"
                onClick={() => {
                  const ratio = hoverRatio ?? 0;
                  clearHideTimer();
                  setHoverRatio(null);
                  onCommentAt?.(ratio * max, spotAt(ratio));
                }}
              >
                <Plus data-icon="inline-start" />
                Comment
              </Button>
            ) : null}
          </span>
        </div>
      ) : null}
    </div>
  );
}

function MediaProgressSlider({
  value,
  max,
  disabled,
  label,
  onValueChange,
  variant,
  valueText,
}: {
  value: number;
  max: number;
  disabled: boolean;
  label: string;
  onValueChange: (value: number | readonly number[]) => void;
  variant: "default" | "overlay";
  valueText?: string;
}) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  useSliderValueText(rootRef, valueText);

  return (
    <div ref={rootRef} data-slot="media-player-seek-slider">
      <Slider
        // The seek thumb is hidden at rest on hover-capable devices and shown on
        // hover/focus/drag — but it stays VISIBLE on touch, where there is no
        // hover to reveal it with and a hidden thumb means no scrub affordance
        // at all (audit B4-04). `Slider` owns that rule; the player just asks.
        className={cn(
          variant === "overlay" ? OVERLAY_SLIDER : MEDIA_SLIDER,
          GROWING_RAIL,
          HOVER_THUMB,
        )}
        /*
         * `[value]`, not `value`: upstream's Slider counts thumbs from the ARRAY form
         * (`Array.isArray(value) ? value : … : [min, max]`), so a scalar falls through to the
         * two-element fallback and renders TWO thumbs. Batch 3 of the shadcn reset.
         */
        value={[value]}
        min={0}
        max={max}
        step={1}
        disabled={disabled}
        aria-label={`${label} seek`}
        onValueChange={onValueChange}
      />
    </div>
  );
}

/**
 * The room one waveform bar takes, its gap included: a 3px bar and a 2px gap (`gap-0.5`). Wide
 * enough apart that the bars read as a waveform, not a barcode (operator, 2026-11-30); the
 * recording player (`media-dock`) and the phone app draw the same geometry (CMT-6).
 */
export const WAVEFORM_BAR_PITCH_PX = 5;

/** The quietest bar's height: a small rounded dot, never a hairline. */
const WAVEFORM_MIN_PEAK = 0.12;

/** The level at quantile `q` (0–1) of `sorted`, which is in ascending order. */
function quantile(sorted: Float64Array, q: number): number {
  return (
    sorted[Math.min(sorted.length - 1, Math.floor(q * (sorted.length - 1)))] ??
    0
  );
}

/**
 * How tall a level of `levels` draws (0–1, at least `WAVEFORM_MIN_PEAK`): between the quietest
 * tenth and the 95th percentile of them (CMT-6), so speech fills the height and pauses drop low
 * whatever the source's own scale.
 *
 * @example
 * const height = waveformScale(levels);
 * height(levels[0]);
 */
export function waveformScale(
  levels: ArrayLike<number>,
): (level: number) => number {
  const sorted = Float64Array.from(levels).sort();
  const quiet = quantile(sorted, 0.1);
  const loud = quantile(sorted, 0.95);
  return (level) => {
    // Nearly all one level (a tone, a silence): what sounds stands full, silence at the floor.
    const height =
      loud > quiet ? (level - quiet) / (loud - quiet) : level > 0 ? 1 : 0;
    return Math.max(WAVEFORM_MIN_PEAK, Math.min(1, height));
  };
}

/**
 * `levels` (any count, any scale) as at most `count` bars, never more bars than levels: each the
 * average of its slice, on `waveformScale` of the bars. One rule for every waveform that draws a
 * recording's levels: the dock's rail and the attachment player (the editor's timeline scales the
 * same way).
 *
 * @example
 * waveformBars(peaks, Math.floor(width / WAVEFORM_BAR_PITCH_PX));
 */
export function waveformBars(
  levels: readonly number[],
  count: number,
): number[] {
  if (levels.length === 0) return [];
  const bars = Math.max(1, Math.min(Math.floor(count), levels.length));
  const averages = new Float64Array(bars);
  for (let bar = 0; bar < bars; bar += 1) {
    const from = Math.floor((bar * levels.length) / bars);
    const to = Math.max(
      from + 1,
      Math.floor(((bar + 1) * levels.length) / bars),
    );
    let sum = 0;
    for (let i = from; i < to; i += 1) sum += levels[i] ?? 0;
    averages[bar] = sum / (to - from);
  }
  return Array.from(averages, waveformScale(averages));
}

/** Placeholder heights as `count` bars: each the level under it, unscaled. */
function spreadFlat(levels: readonly number[], count: number): number[] {
  if (levels.length === 0) return [];
  return Array.from(
    { length: count },
    (_, bar) => levels[Math.floor((bar * levels.length) / count)]!,
  );
}

function MediaWaveformSeek({
  value,
  max,
  disabled,
  label,
  peaks,
  flatPeaks,
  onValueChange,
  valueText,
}: {
  value: number;
  max: number;
  disabled: boolean;
  label: string;
  peaks: readonly number[];
  flatPeaks: readonly number[];
  onValueChange: (value: number | readonly number[]) => void;
  valueText?: string;
}) {
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  useSliderValueText(rootRef, valueText);
  const ratio = max > 0 ? Math.min(Math.max(value / max, 0), 1) : 0;
  // Exactly as many bars as the width holds (a bar and its gap take `WAVEFORM_BAR_PITCH_PX`), so
  // the bars stay 3px whatever the count of levels: a thousand levels in a 400px player would
  // leave every bar narrower than its gap, and a hundred in a wide one would draw them fat.
  const [width, setWidth] = React.useState(0);
  React.useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const read = () => setWidth(root.getBoundingClientRect().width);
    read();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(read);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);
  const bars = React.useMemo(() => {
    const fits =
      width > 0 ? Math.max(1, Math.floor(width / WAVEFORM_BAR_PITCH_PX)) : null;
    return peaks.length > 0
      ? waveformBars(peaks, fits ?? peaks.length)
      : spreadFlat(flatPeaks, fits ?? flatPeaks.length);
  }, [peaks, flatPeaks, width]);
  // Both layers render the identical bar set so they overlay pixel-for-pixel; the
  // colour class is all that differs. `data-slot` is carried by the base layer
  // only so it stays the single queryable bars node.
  const renderBars = (colorClass: string, slot?: string) => (
    <div
      aria-hidden="true"
      data-slot={slot}
      // Each bar centred over its own slice: fewer levels than the width fits keep the player its
      // size, and the played edge still meets the bar it is on.
      className="absolute inset-0 flex items-center justify-around gap-0.5 overflow-hidden"
    >
      {bars.map((peak, index) => (
        <span
          key={index}
          className={cn(
            "h-[var(--wave-peak)] w-0.75 shrink-0 rounded-full",
            colorClass,
          )}
          style={
            {
              "--wave-peak": `${Math.round(Math.max(peak, WAVEFORM_MIN_PEAK) * 100)}%`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
  return (
    <div
      ref={rootRef}
      data-slot="media-player-waveform"
      className="relative h-8 w-full min-w-0 [--wave-ink:var(--muted-foreground)] hover:[--wave-ink:var(--foreground)] focus-within:[--wave-ink:var(--foreground)] has-[[data-slot=slider-thumb][data-dragging]]:[--wave-ink:var(--foreground)]"
    >
      {/*
        Bars are decoration only (`aria-hidden`); the transparent Slider on top
        owns all keyboard/pointer/seek semantics and the hidden range input. No
        visible scrubber — the fill IS the position cue, which is exactly what
        `BARE_SLIDER` above describes: a transparent rail and no painted thumb,
        still focusable so arrow/Home/End seeking works.

        Two aligned layers make the progress edge smooth: a faint (`muted-foreground`/30) base under a
        `muted-foreground` played copy clipped to the exact played ratio. The clip
        boundary moves continuously (sub-bar), so the fill glides instead of
        flipping a whole bar at a time. Chapter breaks mask both layers together.
      */}
      <div
        data-slot="media-player-waveform-layers"
        className="absolute inset-0"
      >
        {renderBars("bg-muted-foreground/30", "media-player-waveform-bars")}
        <div
          data-slot="media-player-waveform-played"
          className="absolute inset-0 [clip-path:inset(0_calc(100%_-_var(--played))_0_0)] rtl:[clip-path:inset(0_0_0_calc(100%_-_var(--played)))]"
          style={{ "--played": `${ratio * 100}%` } as React.CSSProperties}
        >
          {renderBars("bg-(--wave-ink)")}
        </div>
      </div>
      <Slider
        /*
         * `[value]`, not `value`: upstream's Slider counts thumbs from the ARRAY form
         * (`Array.isArray(value) ? value : … : [min, max]`), so a scalar falls through to the
         * two-element fallback and renders TWO thumbs. Batch 3 of the shadcn reset.
         */
        value={[value]}
        min={0}
        max={max}
        step={1}
        disabled={disabled}
        aria-label={`${label} seek`}
        onValueChange={onValueChange}
        className={cn("absolute inset-0", BARE_SLIDER)}
      />
    </div>
  );
}

/** Props accepted by `MediaPlayerControls`. */
export interface MediaPlayerControlsProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /**
   * Ref for the underlying `<audio>` or `<video>` element that these controls operate.
   */
  mediaRef: React.RefObject<HTMLMediaElement | null>;
  /**
   * Accessible label prefix used for transport controls and the seek slider.
   * @default 'Media'
   */
  label?: string;
  /**
   * Seconds moved by the rewind and forward actions.
   * @default 15
   */
  skipSeconds?: number;
  /**
   * Playback rates listed in the speed menu. A `defaultPlaybackRate` outside them (a recording's
   * 1.2×) is listed too.
   * @default [0.75, 1, 1.25, 1.5, 1.75, 2]
   */
  playbackRates?: readonly number[];
  /**
   * The rate playback starts at: a recording's default speed, or the viewer's own. Applied when
   * the media element mounts and whenever it changes; the viewer can still pick another.
   * @default 1
   */
  defaultPlaybackRate?: number;
  /**
   * Selectable video quality labels shown in the settings menu.
   * @default undefined
   */
  qualityOptions?: readonly string[];
  /**
   * Initial quality label selected in the settings menu.
   * @default undefined
   */
  defaultQuality?: string;
  /**
   * Format elapsed and duration labels.
   * @default mm:ss / h:mm:ss
   */
  formatTime?: (seconds: number) => string;
  /**
   * Called whenever playback starts or pauses.
   * @default undefined
   */
  onPlayStateChange?: (playing: boolean) => void;
  /**
   * Called whenever the current playback time changes.
   * @default undefined
   */
  onTimeChange?: (currentTime: number, duration: number) => void;
  /**
   * Called once whenever the playback rate changes — from the speed menu, a shortcut, or the media
   * element itself. Keep the viewer's choice for the session with it.
   * @default undefined
   */
  onPlaybackRateChange?: (playbackRate: number) => void;
  /**
   * Called whenever the selected quality label changes.
   * @default undefined
   */
  onQualityChange?: (quality: string) => void;
  /**
   * Called when the narrow-layout transcript control is pressed. When omitted,
   * the transcript control is not rendered. Audio (`default` variant) only; the
   * button appears only on a narrow, mobile-width player.
   * @default undefined
   */
  onTranscriptClick?: () => void;
  /**
   * Whether the associated media frame currently owns document fullscreen.
   * Updates the fullscreen control's icon and accessible name.
   * @default false
   */
  isFullscreen?: boolean;
  /**
   * Called when the fullscreen control is pressed. When omitted, the
   * fullscreen control is not rendered.
   * @default undefined
   */
  onFullscreenToggle?: () => void;
  /**
   * Visual treatment for the controls surface. `overlay` is tuned for video
   * controls placed over media: theme-invariant `--media-*` chrome on a scrim.
   * @default 'default'
   */
  variant?: "default" | "overlay";
  /**
   * Seek control rendering. `waveform` swaps the seek slider for a decoded-audio
   * waveform (amplitude bars supplied via `waveformPeaks`); the slider keeps all
   * keyboard and pointer seek semantics beneath the bars.
   * @default 'slider'
   */
  seekVariant?: "slider" | "waveform";
  /**
   * Normalized (0–1) waveform peak amplitudes rendered by the `waveform` seek
   * variant. Ignored unless `seekVariant` is `waveform`.
   * @default undefined
   */
  waveformPeaks?: readonly number[];
  /**
   * Flat placeholder amplitudes drawn while `waveformPeaks` is still empty (the
   * decode is in flight, or it failed). Ignored unless `seekVariant` is
   * `waveform`.
   * @default undefined
   */
  waveformFlatPeaks?: readonly number[];
  /**
   * The source is loading or buffering. The play/pause glyph becomes a same-size spinner inside
   * the same button, which gains `aria-busy` and keeps its accessible name and its action. Nothing
   * else in the layout moves.
   * @default false
   */
  loading?: boolean;
  /**
   * The displayed timeline when the player skips ranges of its media (an edit previewed before it
   * is rendered): the scrubber, the readout and every seek use it. Seconds.
   * @default identity
   */
  timeline?: MediaTimeline;
  /**
   * Chapters, in the media's own milliseconds: the scrubber splits into one segment per chapter,
   * the hover card names the chapter under the pointer, and the current chapter's title opens a
   * chapter menu (over video, and on a wide audio player).
   * @default undefined
   */
  chapters?: readonly MediaChapter[];
  /**
   * Marked moments — comment threads and emoji reactions — in the media's own milliseconds: pins
   * above the scrubber. A pin shows its count (comments) or its emoji (reactions); pressing one
   * seeks there and calls `onMarkerSelect`. Pins closer than a pin's width share one.
   * @default undefined
   */
  markers?: readonly MediaMarker[];
  /**
   * Called after a pin is pressed and playback has moved to it, with the marker it stands for (a
   * comment thread before a reaction, when they share a pin) and the pin's box in viewport
   * coordinates, to anchor the thread's popover to. Open the thread here.
   * @default undefined
   */
  onMarkerSelect?: (marker: MediaMarker, anchor: DOMRect) => void;
  /**
   * Comment at a moment: the scrubber's hover card offers "+ Comment", C comments at the
   * playhead, and under 28rem (a phone) a comment button rides the playhead. Called with the
   * moment in the media's own milliseconds and the box of that spot on
   * the scrubber (viewport coordinates), to anchor a composer to. When set, C no longer toggles
   * captions (their button still does).
   * @default undefined
   */
  onCommentAt?: (mediaMs: number, anchor: DOMRect) => void;
  /**
   * A stretch highlighted on the scrubber, in the media's own milliseconds (the range a comment
   * being written is about).
   * @default undefined
   */
  range?: MediaRange | null;
  /**
   * While set, dragging on the scrubber chooses a stretch instead of seeking, and a press without a
   * drag clears it (`null`). Set it while a comment is being written.
   * @default undefined
   */
  onRangeChange?: (range: MediaRange | null) => void;
  /**
   * Thumbnails for the scrubber's hover card: a WebVTT sprite storyboard, fetched on the first
   * hover.
   * @default undefined
   */
  storyboard?: MediaStoryboard;
  /**
   * Called when the captions control is pressed. When omitted, the control is not rendered.
   * @default undefined
   */
  onCaptionsToggle?: () => void;
  /**
   * Whether captions are showing. Updates the captions control's icon and accessible name.
   * @default false
   */
  captionsEnabled?: boolean;
  /**
   * Called when the picture in picture control is pressed. When omitted (the browser has no
   * picture in picture), the control is not rendered.
   * @default undefined
   */
  onPictureInPictureToggle?: () => void;
  /**
   * Whether the media is in picture in picture.
   * @default false
   */
  isPictureInPicture?: boolean;
  /**
   * Seconds moved by ← and → when they should differ from J/L.
   * @default skipSeconds
   */
  arrowSkipSeconds?: number;
}

/**
 * `MediaPlayerControls` — shared VegaStack transport controls for audio and
 * video media: play/pause, seek, elapsed/duration labels, mute + volume,
 * keyboard shortcuts for skip, and playback-rate cycling. Audio (`default`
 * variant) is a single line on a wide player and reflows to two lines on a
 * narrow, mobile-width player.
 *
 * Install it directly when you are building a player around your own media
 * element; `AudioPlayer` and `VideoPlayer` both compose it.
 *
 * @example
 * const mediaRef = React.useRef<HTMLMediaElement>(null);
 * <audio ref={mediaRef} src="/demo.mp3" />
 * <MediaPlayerControls mediaRef={mediaRef} label="Demo audio" />
 */
export function MediaPlayerControls({
  className,
  mediaRef,
  label = "Media",
  skipSeconds = DEFAULT_SKIP_SECONDS,
  playbackRates = DEFAULT_PLAYBACK_RATES,
  defaultPlaybackRate = 1,
  qualityOptions,
  defaultQuality,
  formatTime = formatDefaultTime,
  onPlayStateChange,
  onTimeChange,
  onPlaybackRateChange,
  onQualityChange,
  onTranscriptClick,
  isFullscreen = false,
  onFullscreenToggle,
  variant = "default",
  seekVariant = "slider",
  waveformPeaks,
  waveformFlatPeaks,
  loading = false,
  timeline = IDENTITY_TIMELINE,
  chapters,
  markers,
  onMarkerSelect,
  onCommentAt,
  range,
  onRangeChange,
  storyboard,
  onCaptionsToggle,
  captionsEnabled = false,
  onPictureInPictureToggle,
  isPictureInPicture = false,
  arrowSkipSeconds,
  onKeyDown,
  ref,
  ...props
}: MediaPlayerControlsProps) {
  const [playing, setPlaying] = React.useState(false);
  const [muted, setMuted] = React.useState(false);
  const [volume, setVolume] = React.useState(1);
  const [volumeOpen, setVolumeOpen] = React.useState(false);
  const volumeCloseTimerRef = React.useRef<ReturnType<
    typeof setTimeout
  > | null>(null);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const [playbackRate, setPlaybackRate] = React.useState(defaultPlaybackRate);
  const [quality, setQuality] = React.useState(defaultQuality ?? "");

  /**
   * The consumer's callbacks, held in a ref so their identity never reaches an effect's dep array.
   * An inline `onTimeChange` gets a new identity on every render, `timeupdate` re-renders ~4×/s,
   * and the media-element effect below would then tear down and re-run several times a second —
   * re-applying `defaultPlaybackRate` each time, so a viewer's chosen speed snapped back to 1×
   * while the media played.
   */
  const callbacksRef = React.useRef({
    onTimeChange,
    onPlayStateChange,
    onPlaybackRateChange,
  });
  React.useLayoutEffect(() => {
    callbacksRef.current = {
      onTimeChange,
      onPlayStateChange,
      onPlaybackRateChange,
    };
  });

  // `currentTime`/`duration` hold the DISPLAYED timeline (identical to the media's unless the
  // player skips ranges); `onTimeChange` always reports the media's own clock.
  const timelineRef = React.useRef(timeline);
  React.useLayoutEffect(() => {
    timelineRef.current = timeline;
  });
  const syncFromMedia = React.useCallback(() => {
    const media = mediaRef.current;
    const nextTime = media?.currentTime ?? 0;
    const nextDuration = getMediaDuration(media);
    setCurrentTime(timelineRef.current.toDisplay(nextTime));
    setDuration(
      nextDuration > 0 ? timelineRef.current.toDisplay(nextDuration) : 0,
    );
    callbacksRef.current.onTimeChange?.(nextTime, nextDuration);
  }, [mediaRef]);
  React.useEffect(() => syncFromMedia(), [timeline, syncFromMedia]);

  const syncPlaying = React.useCallback((nextPlaying: boolean) => {
    setPlaying(nextPlaying);
    callbacksRef.current.onPlayStateChange?.(nextPlaying);
  }, []);

  React.useEffect(() => {
    const media = mediaRef.current;
    if (!media) return;

    syncFromMedia();
    syncPlaying(!media.paused);
    setMuted(isMediaMuted(media));
    setVolume(media.volume);

    const handleTimeUpdate = () => syncFromMedia();
    const handleLoadedMetadata = () => syncFromMedia();
    const handleDurationChange = () => syncFromMedia();
    const handlePlay = () => syncPlaying(true);
    const handlePause = () => syncPlaying(false);
    const handleEnded = () => syncPlaying(false);
    const handleVolumeChange = () => {
      setMuted(isMediaMuted(media));
      setVolume(media.volume);
    };
    // `ratechange` also fires for `defaultPlaybackRate`: report the playing rate once per change.
    let reportedRate = media.playbackRate;
    const handleRateChange = () => {
      setPlaybackRate(media.playbackRate);
      if (media.playbackRate === reportedRate) return;
      reportedRate = media.playbackRate;
      callbacksRef.current.onPlaybackRateChange?.(media.playbackRate);
    };

    media.addEventListener("timeupdate", handleTimeUpdate);
    media.addEventListener("loadedmetadata", handleLoadedMetadata);
    media.addEventListener("durationchange", handleDurationChange);
    media.addEventListener("play", handlePlay);
    media.addEventListener("pause", handlePause);
    media.addEventListener("ended", handleEnded);
    media.addEventListener("volumechange", handleVolumeChange);
    media.addEventListener("ratechange", handleRateChange);

    return () => {
      media.removeEventListener("timeupdate", handleTimeUpdate);
      media.removeEventListener("loadedmetadata", handleLoadedMetadata);
      media.removeEventListener("durationchange", handleDurationChange);
      media.removeEventListener("play", handlePlay);
      media.removeEventListener("pause", handlePause);
      media.removeEventListener("ended", handleEnded);
      media.removeEventListener("volumechange", handleVolumeChange);
      media.removeEventListener("ratechange", handleRateChange);
    };
  }, [mediaRef, syncFromMedia, syncPlaying]);

  // Applying the default rate is a SEPARATE effect keyed on the default itself, and it applies a
  // given default once per element (`applyDefaultPlaybackRate`): the overlay remounting these
  // controls never snaps a speed the viewer picked back to the default.
  React.useEffect(() => {
    const media = mediaRef.current;
    if (!media) return;
    applyDefaultPlaybackRate(media, defaultPlaybackRate);
    setPlaybackRate(media.playbackRate);
  }, [defaultPlaybackRate, mediaRef]);

  // ONE shortcut map — the same hook the video frame and its document listener
  // use, so a key can never mean two things depending on where focus sits.
  // The transport's own root: the fullscreen portal check (OVL-14, below) and C's anchor.
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const keepsSpace = useKeepsSpace();
  const commentAtPlayhead = React.useMemo(
    () =>
      onCommentAt
        ? () => {
            const media = mediaRef.current;
            if (!media) return;
            const root = rootRef.current;
            onCommentAt(
              Math.round(media.currentTime * 1000),
              playheadAnchor(root) ??
                root?.getBoundingClientRect() ??
                new DOMRect(0, 0, 0, 0),
            );
          }
        : undefined,
    [mediaRef, onCommentAt],
  );

  const shortcuts = useMediaShortcuts({
    mediaRef,
    skipSeconds,
    arrowSkipSeconds,
    onFullscreenToggle,
    onCaptionsToggle,
    onComment: commentAtPlayhead,
    onPictureInPictureToggle,
    rateSteps: variant === "overlay" ? playbackRates : undefined,
    videoKeys: variant === "overlay",
    timeline,
    onPlayStateChange: syncPlaying,
    onTimeChange: () => syncFromMedia(),
  });
  const { togglePlayback, skipBy, toggleMuted } = shortcuts;

  const seekTo = React.useCallback(
    (value: number | readonly number[]) => {
      const media = mediaRef.current;
      if (!media) return;
      const next = Array.isArray(value) ? value[0] : value;
      media.currentTime = clampTime(media, timelineRef.current.toMedia(next));
      syncFromMedia();
    },
    [mediaRef, syncFromMedia],
  );

  const setPlaybackRateValue = React.useCallback(
    (value: string) => {
      const media = mediaRef.current;
      if (!media) return;

      // The media's `ratechange` reports it, once — never here as well.
      const nextRate = parsePlaybackRate(value);
      choosePlaybackRate(media, nextRate);
      setPlaybackRate(nextRate);
    },
    [mediaRef],
  );

  const setQualityValue = React.useCallback(
    (value: string) => {
      setQuality(value);
      onQualityChange?.(value);
    },
    [onQualityChange],
  );

  const setVolumeValue = React.useCallback(
    (value: number | readonly number[]) => {
      const media = mediaRef.current;
      if (!media) return;
      const next = Array.isArray(value) ? value[0] : value;
      const normalized = Math.min(Math.max(next / 100, 0), 1);
      media.volume = normalized;
      setMediaMuted(media, normalized === 0);
      setVolume(normalized);
      setMuted(isMediaMuted(media));
    },
    [mediaRef],
  );

  const clearVolumeCloseTimer = React.useCallback(() => {
    if (!volumeCloseTimerRef.current) return;
    clearTimeout(volumeCloseTimerRef.current);
    volumeCloseTimerRef.current = null;
  }, []);

  const openVolumeControl = React.useCallback(() => {
    clearVolumeCloseTimer();
    setVolumeOpen(true);
  }, [clearVolumeCloseTimer]);

  const scheduleVolumeControlClose = React.useCallback(() => {
    clearVolumeCloseTimer();
    volumeCloseTimerRef.current = setTimeout(() => {
      setVolumeOpen(false);
      volumeCloseTimerRef.current = null;
    }, TIMINGS.hoverCloseDelayMs);
  }, [clearVolumeCloseTimer]);

  React.useEffect(() => () => clearVolumeCloseTimer(), [clearVolumeCloseTimer]);

  /*
    Inside the controls group a focused button already owns Space/Enter and a
    focused seek slider already owns the arrows, so only the LETTER shortcuts
    run here (`scope: "controls"`). The group itself is not a tab stop — every
    control in it is focusable, so a stop on the wrapper only added an empty
    one (audit TD-4: keep `tabIndex` for genuinely scrollable regions, drop it
    everywhere else).
  */
  const handleKeyDown = React.useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;
      // A control the pointer pressed last gives Space back to play/pause: Space never presses
      // the last clicked button (Back 10 s, a pin, the speed) again (`useKeepsSpace`).
      if (
        event.key === " " &&
        !event.repeat &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !keepsSpace(event.target)
      ) {
        event.preventDefault();
        togglePlayback();
        return;
      }
      if (shortcuts.runShortcut(event.key, "controls")) event.preventDefault();
    },
    [keepsSpace, onKeyDown, shortcuts, togglePlayback],
  );

  const seekMax = Math.max(duration, 1);
  const canSeek = duration > 0;
  const displayedDuration = duration > 0 ? duration : 0;
  // Until the length is known the readout is the elapsed time alone: never "0:00 / 0:00".
  const durationKnown = displayedDuration > 0;
  const rates = speedMenuRates(
    playbackRates.length > 0 ? playbackRates : DEFAULT_PLAYBACK_RATES,
    defaultPlaybackRate,
    playbackRate,
  );
  const qualities = qualityOptions?.length ? qualityOptions : [];
  const selectedQuality = quality || defaultQuality || qualities[0] || "";
  const isOverlay = variant === "overlay";

  /*
    OVL-14: the transport's own root, so `useFullscreenPortalContainer` can ask whether the
    element the browser is painting fullscreen actually contains these controls. `ref` is the
    consumer's; both land on the same node.
  */
  const mergedRef = React.useMemo(() => mergeRefs(ref, rootRef), [ref]);
  const portalContainer = useFullscreenPortalContainer(rootRef);

  const displayChapters = React.useMemo(
    () =>
      chapters?.length
        ? [...chapters]
            .sort((a, b) => a.start_ms - b.start_ms)
            .map((chapter) => ({
              start: timeline.toDisplay(chapter.start_ms / 1000),
              media: chapter.start_ms / 1000,
              title: chapter.title,
            }))
        : undefined,
    [chapters, timeline],
  );
  const displayMarkers = React.useMemo(
    () =>
      markers
        ?.filter((marker) => {
          if (!Number.isFinite(marker.at_ms) || marker.at_ms < 0) return false;
          // A moment inside a skipped range isn't on the displayed timeline: no pin.
          const media = marker.at_ms / 1000;
          return (
            Math.abs(timeline.toMedia(timeline.toDisplay(media)) - media) < 1e-6
          );
        })
        .map((marker) => ({
          at: timeline.toDisplay(marker.at_ms / 1000),
          end:
            marker.end_ms != null && marker.end_ms > marker.at_ms
              ? timeline.toDisplay(marker.end_ms / 1000)
              : undefined,
          marker,
        })),
    [markers, timeline],
  );
  // The stretch shown on the scrubber, and the one chosen there, on the displayed timeline.
  const displayRange = React.useMemo(
    () =>
      range && range.end_ms > range.start_ms
        ? {
            start: timeline.toDisplay(range.start_ms / 1000),
            end: timeline.toDisplay(range.end_ms / 1000),
          }
        : null,
    [range, timeline],
  );
  const chooseRange = React.useMemo(
    () =>
      onRangeChange
        ? (chosen: RailRange | null) =>
            onRangeChange(
              chosen
                ? {
                    start_ms: Math.round(timeline.toMedia(chosen.start) * 1000),
                    end_ms: Math.round(timeline.toMedia(chosen.end) * 1000),
                  }
                : null,
            )
        : undefined,
    [onRangeChange, timeline],
  );
  // Where playback is now, on the displayed timeline: what the playhead's comment button reads.
  const readDisplayTime = React.useCallback(
    () => timeline.toDisplay(mediaRef.current?.currentTime ?? 0),
    [mediaRef, timeline],
  );
  const commentAtSpot = React.useMemo(
    () =>
      onCommentAt
        ? (displaySeconds: number, anchor: DOMRect) =>
            onCommentAt(
              Math.round(timeline.toMedia(displaySeconds) * 1000),
              anchor,
            )
        : undefined,
    [onCommentAt, timeline],
  );
  const currentChapterIndex = displayChapters
    ? displayChapters.reduce(
        (found, chapter, index) =>
          chapter.start <= currentTime + 0.25 ? index : found,
        0,
      )
    : -1;
  const seekToChapter = React.useCallback(
    (value: string) => {
      const media = mediaRef.current;
      const chapter = displayChapters?.[Number(value)];
      if (!media || !chapter) return;
      media.currentTime = clampTime(media, chapter.media);
      syncFromMedia();
    },
    [displayChapters, mediaRef, syncFromMedia],
  );

  // Quality is the only thing left behind the gear: speed and chapters have their own controls.
  const settingsMenu =
    qualities.length > 0 ? (
      <DropdownMenu>
        <MediaControlTooltip content="Quality">
          <DropdownMenuTrigger
            render={
              <Button
                aria-label={`${label} quality`}
                size="icon"
                variant="ghost"
                className={MEDIA_ACTION_ICON_CLASS}
              >
                <Settings />
              </Button>
            }
          />
        </MediaControlTooltip>
        <DropdownMenuContent
          align="end"
          className={cn("min-w-40", MEDIA_SUBMENU_RADIO_ITEM_CLASS)}
          container={portalContainer}
        >
          <DropdownMenuRadioGroup
            value={selectedQuality}
            onValueChange={setQualityValue}
          >
            <DropdownMenuLabel>Quality</DropdownMenuLabel>
            {qualities.map((option) => (
              <DropdownMenuRadioItem key={option} value={option}>
                {option}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    ) : null;

  // The speed control says the rate it plays at ("1.2×") and opens the list. `sizeClass` pins a
  // fixed width where the row must not shift as the label changes.
  const renderSpeedMenu = (sizeClass: string) => (
    <DropdownMenu>
      <MediaControlTooltip
        content={isOverlay ? "Playback speed (< and >)" : "Playback speed"}
      >
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="sm"
              aria-label={`Playback speed, ${formatPlaybackRate(playbackRate)}`}
              className={cn(
                "shrink-0 justify-center font-mono text-xs tabular-nums",
                isOverlay && "h-8 text-sm",
                sizeClass,
              )}
            >
              {formatPlaybackRate(playbackRate)}
            </Button>
          }
        />
      </MediaControlTooltip>
      <DropdownMenuContent
        align="end"
        side="top"
        className={cn("min-w-36", MEDIA_SUBMENU_RADIO_ITEM_CLASS)}
        container={portalContainer}
      >
        <DropdownMenuRadioGroup
          value={String(Math.round(playbackRate * 100) / 100)}
          onValueChange={setPlaybackRateValue}
        >
          <DropdownMenuLabel>Playback speed</DropdownMenuLabel>
          {rates.map((rate) => (
            <DropdownMenuRadioItem key={rate} value={String(rate)}>
              <span className="tabular-nums">
                {rate === 1 ? "Normal" : formatPlaybackRate(rate)}
              </span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
  const speedMenu = renderSpeedMenu(
    isOverlay ? "min-w-10 px-1.5" : "w-14 px-0",
  );
  const speedMenuCompact = renderSpeedMenu("");

  // The current chapter's title, which opens the chapter list. Truncates; the container query
  // that places it hides it where the row has no room.
  const currentChapter = displayChapters?.[currentChapterIndex];
  // `compact` is the icon-only trigger a small player shows where the title has no room.
  const renderChapterMenu = (compact: boolean) =>
    displayChapters?.length && currentChapter ? (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            compact ? (
              <Button
                variant="ghost"
                size="icon"
                data-slot="media-player-chapter-compact"
                aria-label={`Chapters, now ${currentChapter.title}`}
                className={MEDIA_ACTION_ICON_CLASS}
              >
                <ListVideo />
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                data-slot="media-player-chapter"
                aria-label={`Chapters, now ${currentChapter.title}`}
                className={cn(
                  "min-w-0 max-w-full shrink justify-start gap-0.5 px-1.5",
                  isOverlay && "h-8 text-sm",
                )}
              >
                <span className="min-w-0 truncate">{currentChapter.title}</span>
                <ChevronRight
                  data-icon="inline-end"
                  className="rtl:rotate-180"
                />
              </Button>
            )
          }
        />
        <DropdownMenuContent
          align="start"
          side="top"
          className={cn("max-w-80 min-w-56", MEDIA_SUBMENU_RADIO_ITEM_CLASS)}
          container={portalContainer}
        >
          <DropdownMenuRadioGroup
            value={String(currentChapterIndex)}
            onValueChange={seekToChapter}
          >
            <DropdownMenuLabel>Chapters</DropdownMenuLabel>
            {displayChapters.map((chapter, index) => (
              <DropdownMenuRadioItem key={index} value={String(index)}>
                <span className="min-w-0 flex-1 truncate">{chapter.title}</span>
                <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                  {formatTime(chapter.start)}
                </span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    ) : null;
  const chapterMenu = renderChapterMenu(false);
  const chapterMenuCompact = renderChapterMenu(true);

  const seekTarget = seekVariant === "waveform" ? "waveform" : "slider";
  const seekValueText = durationKnown
    ? `${formatTime(currentTime)} of ${formatTime(displayedDuration)}`
    : formatTime(currentTime);
  const seekToDisplay = React.useCallback(
    (displaySeconds: number) => seekTo(displaySeconds),
    [seekTo],
  );
  const seekControl = (
    <MediaSeekRail
      surface={isOverlay ? "overlay" : "page"}
      max={seekMax}
      disabled={!canSeek}
      label={label}
      chapters={displayChapters}
      markers={displayMarkers}
      storyboard={storyboard}
      timeline={timeline}
      formatTime={formatTime}
      onMarkerSelect={onMarkerSelect}
      onSeek={seekToDisplay}
      onCommentAt={commentAtSpot}
      playhead={Math.min(currentTime, seekMax)}
      readPlayhead={readDisplayTime}
      range={displayRange}
      onRangeChange={chooseRange}
      waveform={seekTarget === "waveform"}
    >
      {seekTarget === "waveform" ? (
        <MediaWaveformSeek
          value={Math.min(currentTime, seekMax)}
          max={seekMax}
          disabled={!canSeek}
          label={label}
          peaks={waveformPeaks ?? []}
          flatPeaks={waveformFlatPeaks ?? []}
          onValueChange={seekTo}
          valueText={seekValueText}
        />
      ) : (
        <MediaProgressSlider
          value={Math.min(currentTime, seekMax)}
          max={seekMax}
          disabled={!canSeek}
          label={label}
          onValueChange={seekTo}
          variant={variant}
          valueText={seekValueText}
        />
      )}
    </MediaSeekRail>
  );

  /*
    Over video the readout shows "elapsed / length" while it fits, and the elapsed time alone
    when it doesn't (the length stays in the seek rail's spoken value, "1:23 of 4:56"). Fitting is
    MEASURED, not guessed from a breakpoint: an invisible copy of the full readout against the
    space the left group has after the play button, read before paint whenever the row resizes
    or the text changes. The readout also clips rather than ever painting under the controls.
  */
  const fullTime = durationKnown
    ? `${formatTime(currentTime)} / ${formatTime(displayedDuration)}`
    : formatTime(currentTime);
  const leftGroupRef = React.useRef<HTMLDivElement | null>(null);
  const timeRulerRef = React.useRef<HTMLSpanElement | null>(null);
  const [timeFits, setTimeFits] = React.useState(true);
  const elapsedRulerRef = React.useRef<HTMLSpanElement | null>(null);
  /*
    When even the elapsed time has no room (a phone-sized frame at a large root font), controls
    fold into one More menu, a step at a time, until it fits: quality and captions first, then the
    chapter list, then speed. Nothing a viewer can do on a wide player disappears; it moves into
    More. The row unfolds again only when it grows.
  */
  const [shed, setShed] = React.useState(0);
  const MAX_SHED = 3;
  const rightGroupRef = React.useRef<HTMLDivElement | null>(null);
  // Bumped whenever something the fit depends on resizes: the left group's room, the right group,
  // the rulers (a web font arriving). Never resets the fold.
  const [fitTick, setFitTick] = React.useState(0);
  const rowWidthRef = React.useRef(0);
  React.useLayoutEffect(() => {
    const row = leftGroupRef.current?.parentElement;
    if (!isOverlay || !row || typeof ResizeObserver === "undefined") return;
    const observed = [
      row,
      leftGroupRef.current,
      rightGroupRef.current,
      timeRulerRef.current,
      elapsedRulerRef.current,
    ].filter((node): node is HTMLElement => node != null);
    const observer = new ResizeObserver(() => {
      // Only the row GROWING unfolds: folding widens the left group, so keying on that would
      // undo the fold it just made.
      const width = row.getBoundingClientRect().width;
      if (width > rowWidthRef.current + 0.5) setShed(0);
      rowWidthRef.current = width;
      setFitTick((tick) => tick + 1);
    });
    for (const node of observed) observer.observe(node);
    return () => observer.disconnect();
  }, [isOverlay]);
  React.useLayoutEffect(() => {
    const group = leftGroupRef.current;
    const ruler = timeRulerRef.current;
    if (!isOverlay || !group || !ruler) return;
    const play = group.firstElementChild?.getBoundingClientRect().width ?? 0;
    const gap = parseFloat(getComputedStyle(group).columnGap) || 0;
    const room = group.getBoundingClientRect().width - play - gap;
    setTimeFits(ruler.getBoundingClientRect().width <= room);
    const elapsed = elapsedRulerRef.current?.getBoundingClientRect().width ?? 0;
    if (elapsed > room) setShed((current) => Math.min(current + 1, MAX_SHED));
  }, [
    isOverlay,
    fullTime,
    fitTick,
    shed,
    // The control set: a change adds or removes buttons on the right.
    qualities.length,
    !!onCaptionsToggle,
    !!onFullscreenToggle,
    !!onPictureInPictureToggle,
    displayChapters?.length,
  ]);
  // The folded controls (`shed`), in one menu: what folded at each step, in the row's order. It
  // stays open on a choice: a person sets the speed, the quality and the captions in one visit.
  const folded = {
    chapters: shed >= 2 && !!displayChapters?.length,
    captions: shed >= 1 && !!onCaptionsToggle,
    speed: shed >= 3,
    quality: shed >= 1 && qualities.length > 0,
  };
  const moreMenu =
    isOverlay &&
    (folded.chapters || folded.captions || folded.speed || folded.quality) ? (
      <DropdownMenu>
        <MediaControlTooltip content="More">
          <DropdownMenuTrigger
            render={
              <Button
                aria-label={`More ${label} controls`}
                size="icon"
                variant="ghost"
                data-slot="media-player-more"
                className={MEDIA_ACTION_ICON_CLASS}
              >
                <Ellipsis />
              </Button>
            }
          />
        </MediaControlTooltip>
        <DropdownMenuContent
          align="end"
          side="top"
          className="min-w-52"
          container={portalContainer}
        >
          {folded.chapters && displayChapters ? (
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <span className="min-w-0 flex-1 truncate">Chapters</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent
                className={cn(
                  "max-w-80 min-w-56",
                  MEDIA_SUBMENU_RADIO_ITEM_CLASS,
                )}
                container={portalContainer}
              >
                <DropdownMenuRadioGroup
                  value={String(currentChapterIndex)}
                  onValueChange={seekToChapter}
                >
                  {displayChapters.map((chapter, index) => (
                    <DropdownMenuRadioItem
                      key={index}
                      value={String(index)}
                      closeOnClick={false}
                    >
                      <span className="min-w-0 flex-1 truncate">
                        {chapter.title}
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                        {formatTime(chapter.start)}
                      </span>
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          ) : null}
          {folded.captions ? (
            <DropdownMenuCheckboxItem
              checked={captionsEnabled}
              onCheckedChange={() => onCaptionsToggle?.()}
            >
              Captions
            </DropdownMenuCheckboxItem>
          ) : null}
          {folded.speed ? (
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <span className="min-w-0 flex-1 truncate">Playback speed</span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {formatPlaybackRate(playbackRate)}
                </span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent
                className={cn("min-w-36", MEDIA_SUBMENU_RADIO_ITEM_CLASS)}
                container={portalContainer}
              >
                <DropdownMenuRadioGroup
                  value={String(Math.round(playbackRate * 100) / 100)}
                  onValueChange={setPlaybackRateValue}
                >
                  {rates.map((rate) => (
                    <DropdownMenuRadioItem
                      key={rate}
                      value={String(rate)}
                      closeOnClick={false}
                    >
                      {rate === 1 ? "Normal" : formatPlaybackRate(rate)}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          ) : null}
          {folded.quality ? (
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <span className="min-w-0 flex-1 truncate">Quality</span>
                <span className="text-xs text-muted-foreground">
                  {selectedQuality}
                </span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent
                className={cn("min-w-40", MEDIA_SUBMENU_RADIO_ITEM_CLASS)}
                container={portalContainer}
              >
                <DropdownMenuRadioGroup
                  value={selectedQuality}
                  onValueChange={setQualityValue}
                >
                  {qualities.map((option) => (
                    <DropdownMenuRadioItem
                      key={option}
                      value={option}
                      closeOnClick={false}
                    >
                      {option}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    ) : null;

  const timeReadout = (
    <span
      data-slot="media-player-time"
      className={cn(
        "tabular-nums",
        isOverlay
          ? cn(
              "relative overflow-hidden text-base whitespace-nowrap",
              // While the full readout fits, the chapter title gives way before it does.
              timeFits ? "shrink-0" : "min-w-0",
            )
          : "shrink-0 text-xs",
      )}
    >
      {isOverlay && !timeFits ? formatTime(currentTime) : fullTime}
      {isOverlay ? (
        <span
          ref={timeRulerRef}
          aria-hidden="true"
          data-slot="media-player-time-ruler"
          className="invisible absolute start-0 top-0 whitespace-nowrap"
        >
          {fullTime}
        </span>
      ) : null}
      {isOverlay ? (
        <span
          ref={elapsedRulerRef}
          aria-hidden="true"
          className="invisible absolute start-0 top-0 whitespace-nowrap"
        >
          {formatTime(currentTime)}
        </span>
      ) : null}
    </span>
  );

  // `iconClass` overrides the glyph size — the narrow audio layout passes the
  // larger step; the shared wide/overlay play button keeps the standard action size.
  // While `loading`, the glyph becomes a spinner of the same size in the same button.
  const renderPlayButton = (
    iconClass: string = MEDIA_ACTION_ICON_CLASS,
    spinnerClass = "size-5",
  ) => (
    <MediaControlTooltip
      content={playing ? "Pause (Space or K)" : "Play (Space or K)"}
    >
      <Button
        aria-label={playing ? `Pause ${label}` : `Play ${label}`}
        aria-pressed={playing}
        aria-busy={loading || undefined}
        size="icon"
        variant="ghost"
        onClick={togglePlayback}
        className={iconClass}
      >
        {loading ? (
          <Spinner
            className={spinnerClass}
            aria-hidden
            role={undefined}
            aria-label={undefined}
          />
        ) : playing ? (
          <Pause className="fill-current" />
        ) : (
          <Play className="fill-current" />
        )}
      </Button>
    </MediaControlTooltip>
  );
  const playButton = renderPlayButton();
  const playButtonCompact = renderPlayButton(
    MEDIA_PLAY_ICON_LG_CLASS,
    "size-6",
  );

  // Visible rewind/forward transport — audio (default variant) only. Video keeps
  // skip on the keyboard (J/L/←/→); its overlay chrome stays uncluttered. On a
  // wide player they sit inline after play; on a narrow player they flank the
  // centred play/pause on the second line. Skip stays on the keyboard either way.
  const rewindButton = (
    <MediaControlTooltip content={`Rewind ${skipSeconds}s (J)`}>
      <Button
        aria-label={`Rewind ${skipSeconds} seconds`}
        size="icon"
        variant="ghost"
        onClick={() => skipBy(-skipSeconds)}
        className={MEDIA_ACTION_ICON_CLASS}
      >
        <RotateCcw />
      </Button>
    </MediaControlTooltip>
  );

  const forwardButton = (
    <MediaControlTooltip content={`Forward ${skipSeconds}s (L)`}>
      <Button
        aria-label={`Forward ${skipSeconds} seconds`}
        size="icon"
        variant="ghost"
        onClick={() => skipBy(skipSeconds)}
        className={MEDIA_ACTION_ICON_CLASS}
      >
        <RotateCw />
      </Button>
    </MediaControlTooltip>
  );

  // Transcript — audio (default variant), narrow layout only. Opens whatever the
  // consumer wires to `onTranscriptClick`; rendered only when that handler is
  // supplied, mirroring the fullscreen control's conditional-on-handler pattern.
  const transcriptButton = onTranscriptClick ? (
    <MediaControlTooltip content="Transcript">
      <Button
        aria-label={`${label} transcript`}
        size="icon"
        variant="ghost"
        onClick={onTranscriptClick}
        className={MEDIA_ACTION_ICON_CLASS}
      >
        <AudioLines />
      </Button>
    </MediaControlTooltip>
  ) : null;

  /*
    Mute + volume, now in BOTH variants and BOTH audio layouts (audit B4-04 —
    audio previously had no volume control at all and mute was keyboard-only).
    The panel is positioned inline rather than portaled on purpose: the video
    frame is the fullscreen element, and a portal to `<body>` would put the
    volume rail outside it and make it invisible in fullscreen.
  */
  const volumeControl = (
    <div
      data-slot="media-player-volume"
      className="relative flex"
      onPointerEnter={openVolumeControl}
      onPointerLeave={scheduleVolumeControlClose}
      onFocusCapture={openVolumeControl}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          scheduleVolumeControlClose();
        }
      }}
    >
      <MediaControlTooltip content={muted ? "Unmute (M)" : "Mute (M)"}>
        <Button
          aria-label={muted ? `Unmute ${label}` : `Mute ${label}`}
          aria-pressed={muted}
          size="icon"
          variant="ghost"
          onClick={toggleMuted}
          className={MEDIA_ACTION_ICON_CLASS}
        >
          {muted ? <VolumeX /> : <Volume2 />}
        </Button>
      </MediaControlTooltip>
      {volumeOpen ? (
        <div
          data-slot="media-player-volume-panel"
          className="absolute bottom-full start-1/2 z-10 flex -translate-x-1/2 rtl:translate-x-1/2 pb-2"
        >
          <div
            data-slot="media-player-volume-surface"
            data-variant={variant}
            className={cn(
              "flex items-center rounded-capsule",
              isOverlay
                ? "h-20 bg-media-scrim-strong px-1 py-1 text-media-foreground"
                : "h-28 border border-popover-border surface-popup bg-popover px-2 py-3 text-popover-foreground",
            )}
          >
            <Slider
              orientation="vertical"
              value={[Math.round(volume * 100)]}
              min={0}
              max={100}
              step={1}
              aria-label={`${label} volume`}
              onValueChange={setVolumeValue}
              className={cn(
                isOverlay ? OVERLAY_SLIDER : MEDIA_SLIDER,
                "w-6",
                // Upstream's vertical `Slider` floors its Control at `min-h-40` — 160px — which is
                // 48px taller than this pill in the card variant and 80px taller in the overlay,
                // and the pill does not clip. MEASURED, not inferred: before Batch 7c of the
                // shadcn reset the rail's box ran from 21178 to 21338 inside a pill that ended at
                // 21277, so the track hung out of the bottom of its own surface. The floor is
                // released here rather than patched into `slider.tsx`, which has no decision row
                // behind it; `!` is upstream's own vocabulary for exactly this (see `badge.tsx`'s
                // `[&>svg]:size-3!`), and it is needed because upstream's declaration carries the
                // same specificity. The height then comes from the pill, which is what sizes it.
                //
                // The root's own `h-20` / `h-[calc(…)]` went with this: upstream's root already
                // carries `data-vertical:h-full` at a higher specificity, so both were dead.
                "*:min-h-0!",
              )}
            />
          </div>
        </div>
      ) : null}
    </div>
  );

  const fullscreenControl = onFullscreenToggle ? (
    <MediaControlTooltip
      content={isFullscreen ? "Exit fullscreen (F)" : "Fullscreen (F)"}
    >
      <Button
        aria-label={`${isFullscreen ? "Exit fullscreen" : "Fullscreen"} ${label}`}
        aria-pressed={isFullscreen}
        size="icon"
        variant="ghost"
        onClick={onFullscreenToggle}
        className={MEDIA_ACTION_ICON_CLASS}
      >
        {isFullscreen ? <Minimize /> : <Maximize />}
      </Button>
    </MediaControlTooltip>
  ) : null;

  const captionsControl = onCaptionsToggle ? (
    <MediaControlTooltip
      content={
        onCommentAt
          ? captionsEnabled
            ? "Turn off captions"
            : "Captions"
          : captionsEnabled
            ? "Turn off captions (C)"
            : "Captions (C)"
      }
    >
      <Button
        aria-label={`Captions ${label}`}
        aria-pressed={captionsEnabled}
        size="icon"
        variant="ghost"
        onClick={onCaptionsToggle}
        className={MEDIA_ACTION_ICON_CLASS}
      >
        {captionsEnabled ? <Captions /> : <CaptionsOff />}
      </Button>
    </MediaControlTooltip>
  ) : null;

  const pictureInPictureControl = onPictureInPictureToggle ? (
    <MediaControlTooltip
      content={
        isPictureInPicture
          ? "Exit picture in picture (P)"
          : "Picture in picture (P)"
      }
    >
      <Button
        aria-label={`${isPictureInPicture ? "Exit picture in picture" : "Picture in picture"} ${label}`}
        aria-pressed={isPictureInPicture}
        size="icon"
        variant="ghost"
        onClick={onPictureInPictureToggle}
        className={MEDIA_ACTION_ICON_CLASS}
      >
        <PictureInPicture2 />
      </Button>
    </MediaControlTooltip>
  ) : null;

  if (isOverlay) {
    return (
      <MediaPortalContainerContext.Provider value={portalContainer}>
        <div
          ref={mergedRef}
          data-slot="media-player-controls"
          data-state={playing ? "playing" : "paused"}
          data-variant={variant}
          role="group"
          aria-label={`${label} media controls`}
          onKeyDown={handleKeyDown}
          className={cn(
            "@container/media-controls w-full min-w-0 p-2 corner-scope",
            MEDIA_OVERLAY_CHROME_CLASS,
            MEDIA_INSET_FOCUS_CLASS,
            className,
          )}
          {...props}
        >
          <div
            data-slot="media-player-controls-layout"
            className="flex min-w-0 flex-col gap-2"
          >
            <div data-slot="media-player-seek" className="min-w-0 px-2">
              {seekControl}
            </div>

            <div
              data-slot="media-player-actions"
              className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2"
            >
              <div
                ref={leftGroupRef}
                className="flex min-w-0 items-center gap-2"
              >
                {playButton}
                {timeReadout}
                {chapterMenu ? (
                  <div className="hidden min-w-0 @md/media-controls:flex">
                    {chapterMenu}
                  </div>
                ) : null}
              </div>

              {/* A small frame (a phone) drops volume, which the device's own buttons own,
                  and picture in picture, so the time never runs under the controls. */}
              <div
                ref={rightGroupRef}
                className="flex items-center justify-self-end"
              >
                <div className="hidden @xs/media-controls:flex">
                  {volumeControl}
                </div>
                {chapterMenuCompact && shed < 2 ? (
                  <div className="flex @md/media-controls:hidden">
                    {chapterMenuCompact}
                  </div>
                ) : null}
                {shed < 1 ? captionsControl : null}
                {shed < 3 ? speedMenu : null}
                {shed < 1 ? settingsMenu : null}
                {moreMenu}
                {pictureInPictureControl ? (
                  <div className="hidden @sm/media-controls:flex">
                    {pictureInPictureControl}
                  </div>
                ) : null}
                {fullscreenControl}
              </div>
            </div>
          </div>
        </div>
      </MediaPortalContainerContext.Provider>
    );
  }

  return (
    <MediaPortalContainerContext.Provider value={portalContainer}>
      <div
        ref={mergedRef}
        data-slot="media-player-controls"
        data-state={playing ? "playing" : "paused"}
        data-variant={variant}
        role="group"
        aria-label={`${label} media controls`}
        onKeyDown={handleKeyDown}
        className={cn(
          "@container/media-controls w-full min-w-0 rounded-card border p-2",
          // The transport reads one emphasis step below the page. Upstream's `ghost` button
          // sets no rest ink of its own, so naming the container's ink once makes every control
          // subdued at rest, and the variant's own `hover:text-foreground` brightens each one
          // under the pointer.
          "border-border bg-background text-muted-foreground",
          className,
        )}
        {...props}
      >
        {/*
      Audio transport has two layouts, switched by the `@sm` container width.
      Both are always in the DOM; the container query shows exactly one, so a
      screen reader (and the tab order) only ever sees the visible layout.

      WIDE (`@sm` and up) — a single line. Sequence, left to right:
      play/pause → rewind/forward → elapsed·duration → seek (the only flex-1
      child, so the bar absorbs the slack) → current chapter (wide enough
      players only) → mute/volume → speed menu.
      `px-2` + the row `gap-2` keep ≥16px between the seek track's ends and the
      flanking controls, so the seek thumb's 24px hit area at either extreme
      never falls under the speed button — the 320px effective-target contract
      probes exactly this.
    */}
        <div
          data-slot="media-player-actions"
          className="hidden w-full min-w-0 items-center gap-2 @sm/media-controls:flex"
        >
          {playButton}
          <div
            data-slot="media-player-skip-controls"
            className="flex shrink-0 items-center"
          >
            {rewindButton}
            {forwardButton}
          </div>
          {timeReadout}
          <div data-slot="media-player-seek" className="min-w-0 flex-1 px-2">
            {seekControl}
          </div>
          {chapterMenu ? (
            <>
              <div className="hidden max-w-40 min-w-0 @2xl/media-controls:flex">
                {chapterMenu}
              </div>
              <div className="flex @2xl/media-controls:hidden">
                {chapterMenuCompact}
              </div>
            </>
          ) : null}
          {volumeControl}
          {speedMenu}
        </div>

        {/*
      NARROW (below `@sm`) — two lines, for a mobile-width player. Top line:
      elapsed · seek · duration, the seek flexing between the two edge-pinned
      readouts in a smaller font (`formatTime` still promotes to h:mm:ss past
      an hour). Bottom line: a symmetric `1fr auto 1fr` grid so play/pause sits
      dead-centre with rewind/forward flanking it, the transcript and volume
      controls pinned to the leading edge, and the tappable speed to the
      trailing edge.
    */}
        <div
          data-slot="media-player-actions-compact"
          className="flex w-full min-w-0 flex-col gap-1.5 @sm/media-controls:hidden"
        >
          <div
            data-slot="media-player-seek"
            className="flex min-w-0 items-center gap-2"
          >
            <span
              data-slot="media-player-time-elapsed"
              className="shrink-0 text-xs tabular-nums"
            >
              {formatTime(currentTime)}
            </span>
            {/*
          `px-1` insets the seek track from the flanking timers so the seek
          thumb at either extreme (it overhangs the track end by half its
          width) does not crowd the elapsed/duration labels.
        */}
            <div className="min-w-0 flex-1 px-1">{seekControl}</div>
            <span
              data-slot="media-player-time-duration"
              className="shrink-0 text-xs tabular-nums"
            >
              {durationKnown ? formatTime(displayedDuration) : null}
            </span>
          </div>
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <div className="flex items-center justify-self-start">
              {transcriptButton}
              {chapterMenuCompact}
              {volumeControl}
            </div>
            <div
              data-slot="media-player-transport"
              className="flex items-center gap-1 justify-self-center"
            >
              {rewindButton}
              {playButtonCompact}
              {forwardButton}
            </div>
            <div className="flex justify-self-end">{speedMenuCompact}</div>
          </div>
        </div>
      </div>
    </MediaPortalContainerContext.Provider>
  );
}
