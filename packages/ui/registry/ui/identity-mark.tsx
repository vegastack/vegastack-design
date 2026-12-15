// @vegastack identity-mark@0.174.0 sha256-uQ3eE5/Nc8W8uuT525BtFqKgMXJ+st6ejZaiCDswkcU=

import * as React from "react";
import { UserLock } from "lucide-react";
import { ICON_COMPONENTS } from "@/lib/icon-components";
import type { IconName, IconValue } from "@/lib/icon-data";
import type { AvatarHue } from "@/components/ui/avatar";
import {
  IdentityTile,
  type PersonAvatarSize,
} from "@/components/ui/person-avatar";

/* ------------------------------------------------------------------------------------------------
 * IdentityMark — how a space, a project or a team is identified (L33): an icon from VegaStack's
 * set on a tonal tile in the item's hue, at the avatar steps. It is the one mark: `PersonAvatar`
 * draws a team or project tile with the same `IdentityTile`, and `SpaceChip`, `SpacePicker` and
 * the share dialog draw a space with this. Emoji are not identity marks: a stored emoji (from
 * before the switch) renders as its nearest icon from `emojiToIcon`, never as the emoji, and
 * `markFromLegacyEmoji` is the same mapping for moving stored data. Agents keep their faces
 * (`PersonAvatar kind="agent"`) and connections their brand logos (`BrandLogo`, `ConnectionIcon`).
 * ----------------------------------------------------------------------------------------------*/

/** What a mark identifies: a space, a project or a team. */
export type IdentityMarkKind = "space" | "project" | "team";

/** A mark's icon and hue: what a stored emoji becomes. */
export interface IdentityMarkValue {
  /** The icon from the identity catalogue (`ICON_CATALOGUE`). */
  icon: IconName;
  /** Its tag hue; `null` is the muted tile (a black or white flag, a black heart). */
  hue: AvatarHue | null;
}

type Entry = readonly [IconName, AvatarHue | null];

/**
 * `emojiToIcon` — every emoji the space icon picker offered (`EMOJI` in `emoji-data`, all 257)
 * mapped to the nearest icon in the identity catalogue and the hue the emoji carried. Keys are
 * stored without the U+FE0F variation selector; read it through `markFromLegacyEmoji`, which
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
export const IDENTITY_DEFAULT_ICON: Record<IdentityMarkKind, IconName> = {
  space: "layers",
  project: "flag",
  team: "users-round",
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
  kind: IdentityMarkKind = "space",
): IdentityMarkValue {
  const key = strip(emoji);
  const entry = emojiToIcon[key];
  if (entry) return { icon: entry[0], hue: entry[1] };
  let sum = 0;
  for (const ch of key) sum = (sum * 31 + ch.codePointAt(0)!) % 9973;
  const hue = key ? HUES[sum % HUES.length]! : null;
  if (/^\p{Regional_Indicator}{2}$/u.test(key)) return { icon: "globe", hue };
  return { icon: IDENTITY_DEFAULT_ICON[kind], hue };
}

/**
 * `identityMarkOf` — the icon and hue a mark draws for a stored value: a catalogue icon as it is,
 * an emoji through `markFromLegacyEmoji` (its own hue only when none was chosen), nothing as the
 * kind's default icon.
 *
 * @example identityMarkOf({ kind: "emoji", char: "📚" }, null, "space"); // { icon: "library-big", hue: "orange" }
 */
export function identityMarkOf(
  value: IconValue | null | undefined,
  hue: AvatarHue | null | undefined,
  kind: IdentityMarkKind,
): IdentityMarkValue {
  if (value?.kind === "icon") return { icon: value.name, hue: hue ?? null };
  if (value?.kind === "emoji") {
    const mapped = markFromLegacyEmoji(value.char, kind);
    return { icon: mapped.icon, hue: hue ?? mapped.hue };
  }
  return { icon: IDENTITY_DEFAULT_ICON[kind], hue: hue ?? null };
}

/** Props for `IdentityMark`. */
export interface IdentityMarkProps extends Omit<
  React.ComponentProps<typeof IdentityTile>,
  "icon" | "step" | "hue"
> {
  /** What the mark identifies; picks the default icon (space: layers, project: flag, team: people). */
  kind: IdentityMarkKind;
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
}

/**
 * `IdentityMark` — a space's, project's or team's mark: its icon on a tonal tile in its hue.
 *
 * @example <IdentityMark kind="space" icon={{ kind: "icon", name: "rocket" }} hue="purple" />
 * @example <IdentityMark kind="project" hue="orange" size="default" />
 * @example <IdentityMark kind="space" icon={{ kind: "emoji", char: "📚" }} />
 * @example <IdentityMark kind="space" access="personal" size="2xs" />
 */
export function IdentityMark({
  kind,
  icon,
  hue,
  access,
  size = "sm",
  label,
  ...props
}: IdentityMarkProps) {
  const personal = kind === "space" && access === "personal";
  const mark = identityMarkOf(icon, hue, kind);
  const Glyph = personal ? UserLock : ICON_COMPONENTS[mark.icon];
  return (
    <IdentityTile
      data-slot="identity-mark"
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
