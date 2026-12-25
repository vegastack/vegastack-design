// @vegastack text-edit@0.205.10 sha256-Bs5tul8G3Rj/9b0SV6ssN/kRrwCWTmtpgeX4Zu2Jhfk=

import * as React from "react";
import { Bot, Link2, UserRound } from "lucide-react";
import { cn } from "@vegastack/design";

import { kindEntry, type MentionKind } from "@/lib/text-edit-grammar";
import { IconTile } from "@/components/ui/icon-tile";
import { PersonAvatar } from "@/components/ui/person-avatar";
import type {
  MentionKindConfig,
  MentionOption,
  MentionSection,
} from "@/components/ui/text-edit";

/* ------------------------------------------------------------------------------------------------
 * The `@` list's rows: which options show, in what order, and the mark each one leads with. Its own
 * file, so the list typed in the text (`text-edit-editor`, loaded on demand) and the same list
 * opened from a menu (`Composer`) are one, without the menu loading the editor.
 * ----------------------------------------------------------------------------------------------*/

/** Rows per kind the menu shows. */
export const MENTION_PER_KIND = 5;

/** The built-in kinds' glyphs (`user`, `agent`); a host kind without its own icon takes `Link2`. */
const BUILT_IN_MENTION_ICON: Record<string, React.ReactElement> = {
  user: <UserRound />,
  agent: <Bot />,
};

/** A kind's menu icon: the host's, else the built-in glyph, else a link glyph — 16px. */
export function mentionKindIcon(
  config: MentionKindConfig | undefined,
  kind: string,
) {
  const icon = config?.icon ?? kindEntry(BUILT_IN_MENTION_ICON, kind) ?? (
    <Link2 />
  );
  return React.isValidElement<{ className?: string }>(icon)
    ? React.cloneElement(icon, {
        className: cn("size-4", icon.props.className),
      })
    : icon;
}

/** The menu's kinds in group order: by `order`, ties in the array's order. */
export function orderedKinds(
  kinds: readonly MentionKindConfig[],
): MentionKindConfig[] {
  return kinds
    .map((kind, index) => ({ kind, index }))
    .sort((a, b) => a.kind.order - b.kind.order || a.index - b.index)
    .map(({ kind }) => kind);
}

/**
 * How well a label matches the query, lower first: the whole label (0), its start (1), a word's
 * start (2), anywhere (3), not in the label (4: a match on the description). Case and accents
 * aside; an empty query matches every label alike.
 */
function mentionMatchRank(label: string, query: string): number {
  const fold = (text: string) =>
    text
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  const q = fold(query);
  if (!q) return 0;
  const name = fold(label);
  if (name === q) return 0;
  if (name.startsWith(q)) return 1;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (new RegExp(`(?<![\\p{L}\\p{N}])${escaped}`, "u").test(name)) return 2;
  return name.includes(q) ? 3 : 4;
}

/**
 * The menu's rows, only of the enabled kinds: first every option's own group (`group`, "Recent")
 * in the order the groups arrive, then the kinds' groups — at most five per group, in the order
 * they arrive. With a query, a kind's group sits by its best match (`mentionMatchRank`: a whole
 * name before a name's start, a word's start, anywhere), ties in `order`; with none, in `order`.
 */
export function groupResults(
  options: readonly MentionOption[],
  kinds: readonly MentionKindConfig[],
  query = "",
  sections?: readonly MentionSection[],
  perKind: (kind: MentionKind) => number = () => MENTION_PER_KIND,
  order: "kinds" | "answer" = "kinds",
): MentionOption[] {
  const enabled = new Set(kinds.map((kind) => kind.id));
  // With sections, a kind whose section is left out is not offered at all (before any cap).
  const offered = options.filter(
    (option) =>
      enabled.has(option.kind) &&
      (!sections || sections.includes(mentionSection(option.kind))),
  );
  if (order === "answer") {
    // The source's own order: each group (its own `group`, else its kind) where its first
    // option arrives, its options together, a kind's capped at `perKind`.
    const runs = new Map<string, MentionOption[]>();
    for (const option of offered) {
      const key = option.group
        ? `group:${option.group}`
        : `kind:${option.kind}`;
      const run = runs.get(key) ?? [];
      if (option.group || run.length < perKind(option.kind)) run.push(option);
      runs.set(key, run);
    }
    return [...runs.values()].flat();
  }
  const own = [
    ...new Set(
      offered.flatMap((option) => (option.group ? [option.group] : [])),
    ),
  ];
  const groups = orderedKinds(kinds).map((kind) =>
    offered
      .filter((option) => !option.group && option.kind === kind.id)
      .slice(0, perKind(kind.id)),
  );
  const best = (group: MentionOption[]) =>
    Math.min(...group.map((option) => mentionMatchRank(option.label, query)));
  // A stable sort: groups that match as well keep their `order`.
  const byMatch = (list: MentionOption[][]) =>
    list
      .filter((group) => group.length > 0)
      .map((group) => ({ group, rank: best(group) }))
      .sort((a, b) => a.rank - b.rank)
      .flatMap(({ group }) => group);
  const ownRows = own.flatMap((group) =>
    offered.filter((option) => option.group === group).slice(0, 5),
  );
  if (!sections) return [...ownRows, ...byMatch(groups)];
  // Fixed sections: people, agents, then the records — only the records sort by match.
  const kindOf = (group: MentionOption[]) => group[0]?.kind;
  return [
    ...ownRows,
    ...sections.flatMap((section) => {
      const inSection = groups.filter(
        (group) =>
          group.length > 0 && mentionSection(kindOf(group)!) === section,
      );
      return section === "records" ? byMatch(inSection) : inSection.flat();
    }),
  ];
}

/** The `@` menu section a kind belongs to (`TextEditMentions.sections`). */
export function mentionSection(kind: MentionKind): MentionSection {
  return kind === "user" ? "people" : kind === "agent" ? "agents" : "records";
}

/** Props accepted by `MentionMark`. */
interface MentionMarkProps {
  /** The row's option; its own `icon` is drawn as given. */
  option: MentionOption;
  /** Its kind, for the kind's icon. */
  config: MentionKindConfig | undefined;
  /** A person or an agent shows a face when the option brings no icon. */
  face: boolean;
  /** 20 in a one-line row, 28 in a two-line one, where a kind's icon stands on a tile. */
  size: 20 | 28;
}

/**
 * `MentionMark` — the mark a row of the `@` list leads with: the option's own, a face, or its kind's
 * icon.
 *
 * @example
 * <MentionMark option={option} config={kind} face size={28} />
 */
export function MentionMark({ option, config, face, size }: MentionMarkProps) {
  const large = size === 28;
  const box = large ? "size-7" : "size-5";
  return (
    <span
      aria-hidden
      data-slot="text-edit-mention-icon"
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden",
        box,
        large && "*:data-[slot=avatar]:size-7",
        face && !option.icon ? "rounded-full" : "rounded-tile",
      )}
    >
      {option.icon ??
        (face ? (
          <PersonAvatar
            person={{
              name: option.label,
              kind: option.kind === "agent" ? "agent" : "person",
            }}
            className={box}
          />
        ) : large ? (
          <IconTile icon={mentionKindIcon(config, option.kind)} size={28} />
        ) : (
          mentionKindIcon(config, option.kind)
        ))}
    </span>
  );
}
