// @vegastack place-icon@0.205.10 sha256-i6YGtnIguZnFNxCzPR1gEVspHoVBSDmBJl/SZDz6+e8=

import * as React from "react";
import { UserLock } from "lucide-react";
import { cn } from "@vegastack/design";
import { ICON_COMPONENTS } from "@/lib/icon-components";
import type { IconName, IconValue } from "@/lib/icon-data";
import type { AvatarHue } from "@/components/ui/avatar";
import {
  IdentityTile,
  type PersonAvatarSize,
} from "@/components/ui/person-avatar";

/* ------------------------------------------------------------------------------------------------
 * PlaceIcon — how a space, a project or a group is identified (L33): an icon from VegaStack's
 * set on a tonal tile in the item's hue, at the avatar steps. It is the one mark: `PersonAvatar`
 * draws a group or project tile with the same `IdentityTile`, and `SpaceChip`, `SpacePicker` and
 * the share dialog draw a space with this. Emoji are not identity marks: a stored emoji (from
 * before the switch) renders as its nearest icon from `emojiToIcon`, never as the emoji, and
 * `markFromLegacyEmoji` is the same mapping for moving stored data. Agents keep their faces
 * (`PersonAvatar kind="agent"`) and connections their brand logos (`BrandLogo`, `ConnectionIcon`).
 * ----------------------------------------------------------------------------------------------*/

/** What a mark identifies: a space, a project or a group. */
export type PlaceIconKind = "space" | "project" | "group";

/** A mark's icon and hue: what a stored emoji becomes. */
export interface PlaceIconValue {
  /** The icon from the identity catalogue (`ICON_CATALOGUE`). */
  icon: IconName;
  /** Its tag hue; `null` is the muted tile (a black or white flag, a black heart). */
  hue: AvatarHue | null;
}

type Entry = readonly [IconName, AvatarHue | null];

/**
 * `emojiToIcon` — every emoji the space icon picker offered (`EMOJI` in `emoji-data`, all 257),
 * and the work emoji spaces hold beyond it, mapped to the nearest icon in the identity catalogue
 * and the hue the emoji carried. Keys are stored without the U+FE0F variation selector; read it through `markFromLegacyEmoji`, which
 * strips it and falls back for anything else.
 */
export const emojiToIcon: Readonly<Record<string, Entry>> = normalise({
  // Smileys
  "😀": ["face-slightly-smiling", "yellow"],
  "😁": ["face-slightly-smiling", "yellow"],
  "🙂": ["face-slightly-smiling", "yellow"],
  "🙃": ["face-slightly-smiling", "yellow"],
  "😉": ["face-slightly-smiling", "yellow"],
  "😌": ["face-slightly-smiling", "yellow"],
  "😘": ["heart", "pink"],
  "😋": ["face-slightly-smiling", "orange"],
  "🤪": ["face-slightly-smiling", "magenta"],
  "😎": ["sun", "yellow"],
  "🤩": ["star", "yellow"],
  "🥳": ["sparkles", "magenta"],
  "😏": ["face-slightly-smiling", "orange"],
  "😒": ["face-slightly-smiling", "orange"],
  "🙄": ["eye", "purple"],
  "😞": ["face-slightly-smiling", "blue"],
  "😔": ["face-slightly-smiling", "blue"],
  "😢": ["face-slightly-smiling", "blue"],
  "😭": ["face-slightly-smiling", "blue"],
  "😠": ["flame", "red"],
  "😡": ["flame", "red"],
  "🤔": ["brain", "purple"],
  "😴": ["moon", "purple"],
  "🤯": ["zap", "orange"],
  "🤗": ["heart-handshake", "pink"],
  "🤐": ["key-round", "cyan"],
  "😃": ["face-slightly-smiling", "yellow"],
  "😄": ["face-slightly-smiling", "yellow"],
  "😆": ["face-slightly-smiling", "yellow"],
  "😅": ["face-slightly-smiling", "yellow"],
  "😂": ["face-slightly-smiling", "yellow"],
  "🤣": ["face-slightly-smiling", "yellow"],
  "😊": ["face-slightly-smiling", "yellow"],
  "😇": ["face-slightly-smiling", "cyan"],
  "😍": ["heart", "pink"],
  "🥰": ["heart", "pink"],
  "😜": ["face-slightly-smiling", "magenta"],
  "😤": ["flame", "orange"],
  "🤨": ["eye", "orange"],
  "😱": ["zap", "red"],
  // People
  "👍": ["badge-check", "green"],
  "👎": ["hand", "red"],
  "👏": ["award", "yellow"],
  "🙌": ["trophy", "yellow"],
  "👋": ["hand", "yellow"],
  "🤝": ["handshake", "blue"],
  "✌️": ["hand", "cyan"],
  "🤞": ["hand", "purple"],
  "👌": ["check", "green"],
  "🤙": ["phone", "green"],
  "💪": ["zap", "orange"],
  "👀": ["eye", "blue"],
  "🧠": ["brain", "pink"],
  "👶": ["baby", "pink"],
  "🧑": ["user-round", "blue"],
  "👩": ["user-round", "magenta"],
  "👨": ["user-round", "cyan"],
  "🧑‍💻": ["code-xml", "blue"],
  "🦸": ["shield-check", "purple"],
  "🤷": ["person-standing", "cyan"],
  "💁": ["hand-helping", "pink"],
  "👫": ["users-round", "blue"],
  "👪": ["users-round", "green"],
  "🙏": ["heart-handshake", "purple"],
  "🙋": ["hand", "cyan"],
  // Animals and plants
  "🐶": ["paw-print", "orange"],
  "🐱": ["paw-print", "yellow"],
  "🐭": ["paw-print", "cyan"],
  "🐹": ["paw-print", "orange"],
  "🐰": ["paw-print", "pink"],
  "🦊": ["paw-print", "orange"],
  "🐻": ["paw-print", "orange"],
  "🐼": ["paw-print", "green"],
  "🐨": ["paw-print", "cyan"],
  "🐯": ["paw-print", "yellow"],
  "🦁": ["paw-print", "yellow"],
  "🐮": ["paw-print", "lime"],
  "🐷": ["paw-print", "pink"],
  "🐸": ["leaf", "green"],
  "🐵": ["paw-print", "orange"],
  "🐔": ["paw-print", "red"],
  "🐧": ["paw-print", "blue"],
  "🐦": ["paw-print", "cyan"],
  "🦄": ["sparkles", "magenta"],
  "🐝": ["flower-2", "yellow"],
  "🦋": ["flower-2", "purple"],
  "🐢": ["leaf", "green"],
  "🐠": ["paw-print", "cyan"],
  "🐬": ["paw-print", "blue"],
  "🐳": ["paw-print", "blue"],
  "🌸": ["flower-2", "pink"],
  "🌹": ["flower-2", "red"],
  "🌻": ["sun", "yellow"],
  "🌳": ["trees", "green"],
  "🌵": ["leaf", "lime"],
  // Food and drink
  "🍎": ["apple", "red"],
  "🍌": ["apple", "yellow"],
  "🍇": ["apple", "purple"],
  "🍓": ["apple", "red"],
  "🍉": ["apple", "green"],
  "🍒": ["apple", "red"],
  "🍑": ["apple", "orange"],
  "🥑": ["leaf", "lime"],
  "🍕": ["store", "orange"],
  "🍔": ["store", "orange"],
  "🍟": ["store", "yellow"],
  "🌭": ["store", "red"],
  "🌮": ["store", "yellow"],
  "🍣": ["store", "red"],
  "🍜": ["flame", "orange"],
  "🍞": ["store", "yellow"],
  "🧀": ["store", "yellow"],
  "🍳": ["flame", "orange"],
  "🍩": ["gift", "pink"],
  "🍪": ["gift", "orange"],
  "🎂": ["gift", "pink"],
  "🍰": ["gift", "pink"],
  "🍫": ["gift", "orange"],
  "🍿": ["film", "red"],
  "☕": ["coffee", "orange"],
  "🍵": ["coffee", "green"],
  "🍺": ["coffee", "yellow"],
  "🍷": ["coffee", "red"],
  "🥂": ["sparkles", "yellow"],
  "🍦": ["gift", "pink"],
  // Activities
  "⚽": ["target", "green"],
  "🏀": ["target", "orange"],
  "🏈": ["target", "orange"],
  "⚾": ["target", "red"],
  "🎾": ["target", "lime"],
  "🏐": ["target", "blue"],
  "🎱": ["target", "purple"],
  "🏓": ["target", "red"],
  "🏸": ["target", "cyan"],
  "🥅": ["target", "green"],
  "🏆": ["trophy", "yellow"],
  "🥇": ["medal", "yellow"],
  "🎯": ["target", "red"],
  "🎮": ["puzzle", "purple"],
  "🎲": ["puzzle", "red"],
  "🎨": ["palette", "magenta"],
  "🎭": ["presentation", "purple"],
  "🎤": ["mic", "pink"],
  "🎧": ["headphones", "blue"],
  "🎸": ["music", "orange"],
  "🎹": ["music", "purple"],
  "🎺": ["music", "yellow"],
  "🥁": ["music", "red"],
  "🎬": ["film", "purple"],
  "🎉": ["sparkles", "magenta"],
  "🎊": ["sparkles", "pink"],
  "🎁": ["gift", "red"],
  "🧩": ["puzzle", "green"],
  // Travel and places
  "🚗": ["route", "red"],
  "🚕": ["route", "yellow"],
  "🚌": ["route", "orange"],
  "🚓": ["shield-check", "blue"],
  "🚑": ["hospital", "red"],
  "🚒": ["flame", "red"],
  "🚲": ["route", "green"],
  "🛵": ["route", "cyan"],
  "🏍️": ["route", "orange"],
  "✈️": ["plane", "blue"],
  "🚀": ["rocket", "purple"],
  "🚁": ["plane", "cyan"],
  "⛵": ["ship", "cyan"],
  "🚢": ["ship", "blue"],
  "🚂": ["train-front", "orange"],
  "🚆": ["train-front", "blue"],
  "🗺️": ["map", "green"],
  "🏔️": ["mountain", "cyan"],
  "🏝️": ["umbrella", "yellow"],
  "🌋": ["mountain", "red"],
  "🏖️": ["umbrella", "cyan"],
  "🗽": ["landmark", "green"],
  "🗼": ["landmark", "red"],
  "🏰": ["landmark", "purple"],
  "🌃": ["moon", "purple"],
  "🌅": ["sun", "orange"],
  "🏠": ["house", "orange"],
  "🏢": ["building-complex", "blue"],
  // Work emoji the picker didn't offer but spaces hold (regent-dev, 17-12-2026): the closest icon.
  "💼": ["briefcase-business", "orange"],
  "📣": ["megaphone", "red"],
  "🔧": ["wrench", "blue"],
  "📅": ["calendar-days", "red"],
  "🚚": ["route", "orange"],
  "🌏": ["globe", "green"],
  "🌍": ["globe", "green"],
  "🌎": ["globe", "green"],
  "🏨": ["building-complex", "purple"],
  "🏭": ["factory", "orange"],
  "👑": ["award", "yellow"],
  // Objects
  "💻": ["monitor", "blue"],
  "🖥️": ["monitor", "cyan"],
  "⌨️": ["keyboard", "blue"],
  "🖱️": ["mouse", "blue"],
  "📱": ["smartphone", "blue"],
  "☎️": ["phone", "red"],
  "📷": ["camera", "purple"],
  "🎥": ["video", "red"],
  "📺": ["monitor", "purple"],
  "🔋": ["battery-charging", "green"],
  "🔌": ["plug-zap", "yellow"],
  "💡": ["lightbulb", "yellow"],
  "🔦": ["lightbulb", "orange"],
  "📚": ["library-big", "orange"],
  "📖": ["book-open", "blue"],
  "✏️": ["notebook-pen", "yellow"],
  "✒️": ["notebook-pen", "purple"],
  "📝": ["clipboard-list", "blue"],
  "📌": ["map-pin", "red"],
  "📎": ["paperclip", "cyan"],
  "🔑": ["key-round", "yellow"],
  "🔒": ["key-round", "orange"],
  "🔓": ["key-round", "green"],
  "🛠️": ["wrench", "orange"],
  "⚙️": ["settings-2", "blue"],
  "💰": ["wallet", "green"],
  "💳": ["credit-card", "blue"],
  "📦": ["package", "orange"],
  "🔍": ["search", "blue"],
  "⏰": ["alarm-clock", "red"],
  // Symbols
  "❤️": ["heart", "red"],
  "🧡": ["heart", "orange"],
  "💛": ["heart", "yellow"],
  "💚": ["heart", "green"],
  "💙": ["heart", "blue"],
  "💜": ["heart", "purple"],
  "🖤": ["heart", null],
  "💔": ["heart", "red"],
  "💯": ["award", "red"],
  "✅": ["square-check-big", "green"],
  "❌": ["flag", "red"],
  "❓": ["lightbulb", "purple"],
  "⚠️": ["flag", "orange"],
  "🚫": ["shield-check", "red"],
  "⭐": ["star", "yellow"],
  "🌟": ["star", "yellow"],
  "🔥": ["flame", "orange"],
  "✨": ["sparkles", "yellow"],
  "⚡": ["zap", "yellow"],
  "💥": ["zap", "orange"],
  "💢": ["flame", "red"],
  "💬": ["message-circle", "blue"],
  "💭": ["messages-square", "cyan"],
  "🔔": ["bell", "yellow"],
  "➕": ["layers", "green"],
  "➖": ["layers", "red"],
  "♻️": ["leaf", "green"],
  "🎵": ["music", "purple"],
  "❗": ["flag", "red"],
  "🔄": ["workflow", "blue"],
  // Flags
  "🏁": ["flag", null],
  "🚩": ["flag", "red"],
  "🏴": ["flag", null],
  "🏳️": ["flag", null],
  "🏳️‍🌈": ["flag", "magenta"],
  "🇺🇸": ["globe", "blue"],
  "🇬🇧": ["globe", "blue"],
  "🇨🇦": ["globe", "red"],
  "🇮🇳": ["globe", "orange"],
  "🇩🇪": ["globe", "yellow"],
  "🇫🇷": ["globe", "blue"],
  "🇯🇵": ["globe", "red"],
  "🇧🇷": ["globe", "green"],
  "🇦🇺": ["globe", "blue"],
  "🇪🇸": ["globe", "yellow"],
  "🇮🇹": ["globe", "green"],
});

/** Keys without U+FE0F, so "❤" and "❤️" find the same entry. */
function normalise(
  table: Record<string, Entry>,
): Readonly<Record<string, Entry>> {
  return Object.fromEntries(
    Object.entries(table).map(([key, entry]) => [strip(key), entry]),
  );
}

function strip(emoji: string): string {
  return emoji.trim().replace(/️/g, "");
}

/** The icon a kind shows with no icon chosen. */
export const PLACE_ICON_DEFAULT_ICON: Record<PlaceIconKind, IconName> = {
  space: "layers",
  project: "flag",
  group: "users-round",
};

const HUES: readonly AvatarHue[] = [
  "blue",
  "cyan",
  "green",
  "lime",
  "yellow",
  "orange",
  "red",
  "pink",
  "magenta",
  "purple",
];

/**
 * `markFromLegacyEmoji` — what a stored emoji becomes: its `emojiToIcon` entry; any other country
 * flag is a globe; anything else is the kind's default icon. The fallback hue is picked from the
 * emoji's code points, so the same emoji always moves to the same hue. Deterministic and pure:
 * the web app runs it once to move stored space and project emoji (Phase B, after a backup).
 *
 * @example
 * markFromLegacyEmoji("🚀"); // { icon: "rocket", hue: "purple" }
 * markFromLegacyEmoji("🦑", "project"); // { icon: "flag", hue: <stable pick> }
 */
export function markFromLegacyEmoji(
  emoji: string,
  kind: PlaceIconKind = "space",
): PlaceIconValue {
  const key = strip(emoji);
  const entry = emojiToIcon[key];
  if (entry) return { icon: entry[0], hue: entry[1] };
  const hue = key ? hueOf(key) : null;
  if (/^\p{Regional_Indicator}{2}$/u.test(key)) return { icon: "globe", hue };
  return { icon: PLACE_ICON_DEFAULT_ICON[kind], hue };
}

/**
 * Name words → the icon they suggest. Words are matched whole, lowercased, and by their stem
 * ("designers" → "design"); the first word in the name that matches wins.
 */
const NAME_WORDS: Readonly<Record<string, IconName>> = {
  finance: "wallet",
  accounts: "wallet",
  accounting: "calculator",
  billing: "receipt",
  invoice: "receipt",
  invoices: "receipt",
  payroll: "banknote",
  payments: "credit-card",
  budget: "banknote",
  purchase: "shopping-cart",
  purchasing: "shopping-cart",
  procurement: "shopping-cart",
  sales: "handshake",
  deals: "handshake",
  clients: "briefcase-business",
  customers: "users-round",
  partners: "heart-handshake",
  marketing: "megaphone",
  brand: "sparkles",
  campaign: "megaphone",
  events: "calendar-days",
  design: "palette",
  creative: "palette",
  product: "rocket",
  launch: "rocket",
  roadmap: "route",
  strategy: "target",
  goals: "target",
  growth: "trending-up",
  analytics: "chart-no-axes-combined",
  reports: "chart-no-axes-combined",
  data: "database",
  engineering: "code-xml",
  dev: "code-xml",
  development: "code-xml",
  platform: "layers",
  infra: "server",
  infrastructure: "server",
  cloud: "cloud",
  security: "shield-check",
  it: "monitor",
  support: "headphones",
  help: "headphones",
  service: "wrench",
  field: "hard-hat",
  operations: "settings-2",
  ops: "settings-2",
  logistics: "package",
  shipping: "package",
  warehouse: "warehouse",
  inventory: "package",
  manufacturing: "factory",
  factory: "factory",
  production: "factory",
  quality: "badge-check",
  legal: "scale",
  compliance: "scale",
  hr: "users-round",
  people: "users-round",
  hiring: "id-card",
  recruiting: "id-card",
  team: "users-round",
  everyone: "building-complex",
  company: "building-complex",
  office: "building-complex",
  research: "lightbulb",
  ideas: "lightbulb",
  innovation: "lightbulb",
  learning: "graduation-cap",
  training: "graduation-cap",
  docs: "book-open",
  documentation: "book-open",
  library: "library-big",
  knowledge: "library-big",
  wiki: "book-open",
  content: "file-text",
  writing: "notebook-pen",
  news: "newspaper",
  social: "messages-square",
  community: "messages-square",
  communications: "message-circle",
  pr: "megaphone",
  travel: "plane",
  health: "stethoscope",
  wellness: "heart",
  culture: "heart",
  fun: "sparkles",
  random: "sparkles",
  lighting: "lightbulb",
  energy: "zap",
  electrical: "plug-zap",
  construction: "hard-hat",
  projects: "kanban",
  planning: "list-todo",
  tasks: "list-todo",
  meetings: "video",
  calls: "phone",
  email: "mail",
  inbox: "inbox",
  admin: "key-round",
  leadership: "trophy",
  management: "trophy",
  executive: "trophy",
  board: "presentation",
  investors: "trending-up",
  qa: "bug",
  testing: "bug",
  mobile: "smartphone",
  web: "globe",
  international: "globe",
  global: "globe",
  store: "store",
  retail: "store",
  ecommerce: "shopping-bag",
  photo: "camera",
  video: "film",
  music: "music",
  audio: "headphones",
};

/** What `suggestMark` proposes: an icon, a hue, and how sure the guess is (0 to 1). */
export interface MarkSuggestion extends PlaceIconValue {
  /**
   * 1 when a whole word of the name names the icon, 0.6 when a word's stem does, 0 for the
   * kind's default icon (nothing in the name matched).
   */
  confidence: number;
}

function stemOf(word: string): string {
  return word.replace(/(ers|ing|ment|s)$/u, "");
}

/** A hue from a string's code points: the same string always lands on the same hue. */
function hueOf(text: string): AvatarHue {
  let sum = 0;
  for (const ch of text) sum = (sum * 31 + ch.codePointAt(0)!) % 9973;
  return HUES[sum % HUES.length]!;
}

/**
 * `suggestMark` — the deterministic mark for a new item from its name (R13), the fallback when no
 * AI suggestion is available: the icon its words name (`NAME_WORDS`, whole words first, then
 * stems), else the kind's default icon; and a hue picked from the name, so the same name always
 * gets the same mark.
 *
 * @example
 * suggestMark("Finance group", "space"); // { icon: "wallet", hue: <stable pick>, confidence: 1 }
 * suggestMark("Tower B", "project"); // { icon: "flag", hue: <stable pick>, confidence: 0 }
 */
export function suggestMark(
  name: string,
  kind: PlaceIconKind = "space",
): MarkSuggestion {
  const clean = name.trim().toLowerCase();
  const words = clean.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const hue = clean ? hueOf(clean) : null;
  for (const word of words) {
    const icon = NAME_WORDS[word];
    if (icon) return { icon, hue, confidence: 1 };
  }
  for (const word of words) {
    const stem = stemOf(word);
    const hit = Object.entries(NAME_WORDS).find(
      ([key]) => stem.length > 2 && stemOf(key) === stem,
    );
    if (hit) return { icon: hit[1], hue, confidence: 0.6 };
  }
  return { icon: PLACE_ICON_DEFAULT_ICON[kind], hue, confidence: 0 };
}

/**
 * `placeIconOf` — the icon and hue a mark draws for a stored value: a catalogue icon as it is,
 * an emoji through `markFromLegacyEmoji` (its own hue only when none was chosen), nothing as the
 * kind's default icon.
 *
 * @example placeIconOf({ kind: "emoji", char: "📚" }, null, "space"); // { icon: "library-big", hue: "orange" }
 */
export function placeIconOf(
  value: IconValue | null | undefined,
  hue: AvatarHue | null | undefined,
  kind: PlaceIconKind,
): PlaceIconValue {
  if (value?.kind === "icon") return { icon: value.name, hue: hue ?? null };
  if (value?.kind === "emoji") {
    const mapped = markFromLegacyEmoji(value.char, kind);
    return { icon: mapped.icon, hue: hue ?? mapped.hue };
  }
  return { icon: PLACE_ICON_DEFAULT_ICON[kind], hue: hue ?? null };
}

/** Props for `PlaceIcon`. */
export interface PlaceIconProps extends Omit<
  React.ComponentProps<typeof IdentityTile>,
  "icon" | "step" | "hue"
> {
  /** What the mark identifies; picks the default icon (space: layers, project: flag, group: people). */
  kind: PlaceIconKind;
  /** The chosen icon; an emoji renders as its nearest icon; none is the kind's default. @default null */
  icon?: IconValue | null;
  /** The tile's hue — one of the ten tag hues; none is the muted tile. @default undefined */
  hue?: AvatarHue | null;
  /**
   * A space's access: `personal` (My space) is a person with a lock on the muted tile, whatever
   * icon was chosen. @default undefined
   */
  access?: "open" | "private" | "personal";
  /** The size step: `2xs` 16px, `xs` 20px, `sm` 24px, `default` 32px, `lg` 40px, `xl` 64px. @default "sm" */
  size?: PersonAvatarSize;
  /** The item's name, when the mark stands alone; beside a visible name leave it out (decorative). @default undefined */
  label?: string;
  /**
   * `tile` — the icon on a tonal tile; `glyph` — the icon alone in the hue's ink (a nav row, a
   * breadcrumb), at the same step sizes (absorbs `IconGlyph`, DS-2.25). Neither draws an emoji
   * (ICO-12): a stored one is its nearest icon.
   * @default "tile"
   */
  variant?: "tile" | "glyph";
}

/** The glyph's ink in each hue; none is the nav icons' ink. Literal for Tailwind. */
const GLYPH_HUE: Record<AvatarHue, string> = {
  blue: "text-tag-blue-text",
  cyan: "text-tag-cyan-text",
  green: "text-tag-green-text",
  lime: "text-tag-lime-text",
  yellow: "text-tag-yellow-text",
  orange: "text-tag-orange-text",
  red: "text-tag-red-text",
  pink: "text-tag-pink-text",
  magenta: "text-tag-magenta-text",
  purple: "text-tag-purple-text",
};

/** The glyph's box at each step: the icon fills it, as the tile's step would be. */
const GLYPH_SIZE: Record<PersonAvatarSize, string> = {
  "2xs": "size-4 [&&&_svg]:size-4",
  xs: "size-5 [&&&_svg]:size-5",
  sm: "size-6 [&&&_svg]:size-6",
  md: "size-7 [&&&_svg]:size-7",
  default: "size-8 [&&&_svg]:size-8",
  lg: "size-10 [&&&_svg]:size-10",
  xl: "size-16 [&&&_svg]:size-16",
};

/**
 * `PlaceIcon` — a space's, project's or group's mark: its icon on a tonal tile in its hue.
 *
 * @example <PlaceIcon kind="space" icon={{ kind: "icon", name: "rocket" }} hue="purple" />
 * @example <PlaceIcon kind="project" hue="orange" size="default" />
 * @example <PlaceIcon kind="space" icon={{ kind: "emoji", char: "📚" }} />
 * @example <PlaceIcon kind="space" access="personal" size="2xs" />
 * @example <PlaceIcon kind="space" variant="glyph" icon={{ kind: "icon", name: "rocket" }} hue="purple" size="2xs" />
 */
export function PlaceIcon({
  kind,
  icon,
  hue,
  access,
  size = "sm",
  label,
  variant = "tile",
  ...props
}: PlaceIconProps) {
  const personal = kind === "space" && access === "personal";
  const mark = placeIconOf(icon, hue, kind);
  const Glyph = personal ? UserLock : ICON_COMPONENTS[mark.icon];
  if (variant === "glyph") {
    const { className, ...rest } = props;
    const ink = personal || !mark.hue ? null : GLYPH_HUE[mark.hue];
    return (
      <span
        data-slot="place-icon"
        data-kind={kind}
        data-variant="glyph"
        data-size={size}
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        {...(rest as React.ComponentProps<"span">)}
        className={cn(
          "inline-flex shrink-0 items-center justify-center leading-none [&_svg]:shrink-0",
          GLYPH_SIZE[size],
          // No hue: the nav icons' ink, so an uncoloured mark sits at their weight.
          ink ?? "text-sidebar-foreground/70",
          className,
        )}
      >
        <Glyph aria-hidden data-icon-tone="" />
      </span>
    );
  }
  return (
    <IdentityTile
      data-slot="place-icon"
      data-kind={kind}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...props}
      hue={personal ? null : mark.hue}
      step={size}
      // `data-icon-tone` keeps a host (a ghost button) from recolouring the hue's ink.
      icon={<Glyph aria-hidden data-icon-tone="" />}
    />
  );
}
