// @vegastack agent-card@0.183.0 sha256-ffHQ+Vr2YiBJ29JjUhKUrvcNUA+//aOiQV6VhE45m7g=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";

import {
  AgentFace,
  agentFaceFor,
  type AgentFaceSpec,
} from "@/components/ui/agent-face";
import { Card } from "@/components/ui/card";
import { AppLink } from "@/components/ui/link-provider";

/* ------------------------------------------------------------------------------------------------
 * AgentCard — one agent, as the Agents directory, the New agent page and the agent's own page draw
 * it (DS-2.43, decisions 18, 34, 46). Everything it shows is the agent's digest: the role line
 * (Does), the week in a sentence (Did) and the one thing it needs from you (Needs). Status shows
 * once: "Needs you · reason" in amber, or "Paused · by Dev"; a working agent's face breathes with
 * its presence dot, with no spinner and no badge.
 *
 *   card      a face on a band of the agent's hue with the card pattern (decision 28), the name,
 *             the role in up to two lines, the week line, and the needs or paused line on a
 *             hairline at the foot. Hover changes its background fill only (MOT-20).
 *   row       the list form: face, name, role, and the needs, paused or week line at the end.
 *   template  a template to start from: face, name and the role in up to two lines; no Did or
 *             Needs.
 *
 * The whole card is one link (`href`) or one button (`onClick`): put no other control inside it.
 * ----------------------------------------------------------------------------------------------*/

/** A band hue: one of the tag hues. */
export type AgentCardTone =
  | "blue"
  | "cyan"
  | "gray"
  | "green"
  | "lime"
  | "magenta"
  | "orange"
  | "pink"
  | "purple"
  | "red"
  | "yellow";

/** The agent the card stands for. */
export interface AgentCardAgent {
  /** Its name: one line, cut with the full name in a tooltip. */
  name: string;
  /** Its face; none picks one from `name`. @default undefined */
  face?: AgentFaceSpec | null;
  /**
   * A connected AI app's own logo (a `Logo`), drawn where a face would be; it fills the face's
   * box. @default undefined
   */
  logo?: React.ReactNode;
  /** It is working now: the face breathes with its presence dot. @default false */
  working?: boolean;
  /** The band's hue. @default the face palette's hue */
  tone?: AgentCardTone;
}

/** What the agent needs from the person: the top ask, and how many there are. */
export interface AgentCardNeeds {
  /** The top ask in the agent's words: "Post the Q-212 check in #sales-quotes?". */
  label: React.ReactNode;
  /** How many asks wait in all; more than one adds "+n more". @default 1 */
  count?: number;
}

/** Props accepted by `AgentCard`. */
export interface AgentCardProps extends Omit<
  React.ComponentProps<"div">,
  "children" | "role" | "onClick"
> {
  /** `card` in the directory grid, `row` in its list, `template` on New agent. @default "card" */
  variant?: "card" | "row" | "template";
  /** The agent. */
  agent: AgentCardAgent;
  /** What it does, in one sentence (Does): two lines at most. */
  role: React.ReactNode;
  /** The week in a sentence (Did): "12 quotes checked this week, 2 flagged". @default undefined */
  week?: React.ReactNode;
  /** The one thing it needs from you (Needs); it takes the paused line's place. @default undefined */
  needs?: AgentCardNeeds;
  /** Paused, and by whom: "by Dev" reads "Paused · by Dev". `true` reads "Paused". @default undefined */
  paused?: React.ReactNode;
  /** Where the card goes: the card is one link. @default undefined */
  href?: string;
  /** The link element to render instead of `<a>` (a router `Link`). @default undefined */
  linkRender?: React.ReactElement<Record<string, unknown>>;
  /** Picks the card when it isn't a link (a template to start from). @default undefined */
  onClick?: () => void;
  /** The band's texture (decision 28): the person's card texture choice. @default "grain" */
  pattern?: "grain" | "dots" | "iso" | "none";
  /** The status words, to translate or reword. @default { needs: "Needs you", paused: "Paused", more: (n) => `+${n} more` } */
  labels?: Partial<AgentCardLabels>;
  /**
   * The name as drawn, when it is more than `agent.name` (a link to its card, a Retired badge).
   * @default undefined
   */
  name?: React.ReactNode;
  /**
   * One action at the card's top end or the row's end ("Chat", the ⋯). It stays its own control
   * above the card's link. @default undefined
   */
  action?: React.ReactNode;
}

/** The fixed words an `AgentCard` says. */
export interface AgentCardLabels {
  /** @default "Needs you" */
  needs: string;
  /** @default "Paused" */
  paused: string;
  /** @default (n) => `+${n} more` */
  more: (count: number) => string;
}

const LABELS: AgentCardLabels = {
  needs: "Needs you",
  paused: "Paused",
  more: (count) => `+${count} more`,
};

/** A face palette's band hue. */
const PALETTE_TONE: Record<string, AgentCardTone> = {
  blue: "blue",
  violet: "purple",
  pink: "pink",
  orange: "orange",
  green: "green",
  teal: "cyan",
};

/** Each hue as the band's two colours. Literal classes, so a consumer's Tailwind scanner sees them. */
const TONE: Record<AgentCardTone, string> = {
  blue: "[--band:var(--tag-blue)] [--band-bg:var(--tag-blue-subtle)]",
  cyan: "[--band:var(--tag-cyan)] [--band-bg:var(--tag-cyan-subtle)]",
  gray: "[--band:var(--tag-gray)] [--band-bg:var(--tag-gray-subtle)]",
  green: "[--band:var(--tag-green)] [--band-bg:var(--tag-green-subtle)]",
  lime: "[--band:var(--tag-lime)] [--band-bg:var(--tag-lime-subtle)]",
  magenta: "[--band:var(--tag-magenta)] [--band-bg:var(--tag-magenta-subtle)]",
  orange: "[--band:var(--tag-orange)] [--band-bg:var(--tag-orange-subtle)]",
  pink: "[--band:var(--tag-pink)] [--band-bg:var(--tag-pink-subtle)]",
  purple: "[--band:var(--tag-purple)] [--band-bg:var(--tag-purple-subtle)]",
  red: "[--band:var(--tag-red)] [--band-bg:var(--tag-red-subtle)]",
  yellow: "[--band:var(--tag-yellow)] [--band-bg:var(--tag-yellow-subtle)]",
};

/** The band's texture layer: the card patterns (DS-2.5). Grain draws on the band itself. */
const PATTERN = {
  dots: "surface-dots opacity-70",
  iso: "surface-iso opacity-60",
} as const;

const FACE_SIZE = { card: 48, row: 32, template: 36 } as const;

/** The agent's face, or its app's logo, at the variant's size. */
function CardFace({ agent, size }: { agent: AgentCardAgent; size: number }) {
  if (agent.logo != null)
    return (
      <span
        data-slot="agent-card-logo"
        style={{ width: size, height: size }}
        className="grid shrink-0 place-items-center *:size-full"
      >
        {agent.logo}
      </span>
    );
  return (
    <AgentFace
      face={agent.face}
      name={agent.name}
      size={size}
      state={agent.working ? "working" : undefined}
      motion={agent.working}
      label=""
      className="shrink-0"
    />
  );
}

/** "Needs you · reason · +1 more", or "Paused · by Dev", or the week line. */
function StatusLine({
  needs,
  paused,
  labels,
  lines,
}: {
  needs?: AgentCardNeeds;
  paused?: React.ReactNode;
  labels: AgentCardLabels;
  lines: 1 | 2;
}) {
  const clamp = lines === 1 ? "truncate" : "line-clamp-2";
  if (needs) {
    const more = (needs.count ?? 1) - 1;
    return (
      <span
        data-slot="agent-card-needs"
        className={cn("block min-w-0 text-small", clamp)}
      >
        <span className="font-medium text-tag-orange-text">{labels.needs}</span>
        <span className="text-muted-foreground">
          {" · "}
          {needs.label}
          {more > 0 ? (
            <span className="tabular-nums"> · {labels.more(more)}</span>
          ) : null}
        </span>
      </span>
    );
  }
  return (
    <span
      data-slot="agent-card-paused"
      className={cn("block min-w-0 text-small", clamp)}
    >
      <span className="font-medium text-tag-yellow-text">{labels.paused}</span>
      {paused !== true && paused != null ? (
        <span className="text-muted-foreground"> · {paused}</span>
      ) : null}
    </span>
  );
}

/**
 * `AgentCard` — one agent as a character card (its face on a band of its hue), a list row, or a
 * template tile, from its digest: role (Does), week (Did) and needs (Needs). Status shows once.
 *
 * @example
 * <AgentCard
 *   href="/agents/quote-check"
 *   agent={{ name: "Quote check", face: { v: 1, preset: "nut", palette: "orange" }, working: true }}
 *   role="Checks quotes against the price list before they go out"
 *   week="12 quotes checked this week, 2 flagged"
 *   needs={{ label: "Post the Q-212 check in #sales-quotes?", count: 2 }}
 * />
 *
 * @example
 * <AgentCard variant="row" href="/agents/price-watch" paused="by Dev"
 *   agent={{ name: "Price watch", face: { v: 1, preset: "gem", palette: "green" } }}
 *   role="Reads supplier price lists every Monday and flags changes over 5%" />
 *
 * @example
 * <AgentCard variant="template" onClick={useTemplate}
 *   agent={{ name: "Email triage", tone: "blue" }}
 *   role="Sorts your inbox and drafts replies in your voice" />
 */
function AgentCard({ action, ...props }: AgentCardProps) {
  if (action == null) return <AgentCardBody {...props} />;
  // The card is one link, and a link holds no other control: the action sits over it, beside it in
  // the tree.
  return (
    <div
      data-slot="agent-card-frame"
      data-variant={props.variant ?? "card"}
      className="group/agent-card relative grid min-w-0"
    >
      <AgentCardBody
        {...props}
        className={cn(
          props.variant !== "card" && props.variant && "pe-14",
          props.className,
        )}
      />
      <span
        data-slot="agent-card-action"
        className={cn(
          "absolute flex items-center",
          props.variant && props.variant !== "card"
            ? "end-3 top-1/2 -translate-y-1/2"
            : "end-3 top-3",
        )}
      >
        {action}
      </span>
    </div>
  );
}

function AgentCardBody({
  variant = "card",
  agent,
  name = agent.name,
  role,
  week,
  needs,
  paused,
  href,
  linkRender,
  onClick,
  pattern = "grain",
  labels: labelsProp,
  className,
  ...props
}: Omit<AgentCardProps, "action">) {
  const labels = labelsProp ? { ...LABELS, ...labelsProp } : LABELS;
  const size = FACE_SIZE[variant];
  const face = <CardFace agent={agent} size={size} />;
  const status = needs != null || (paused != null && paused !== false);
  const slot = {
    "data-slot": "agent-card",
    "data-variant": variant,
    "data-needs": needs ? "" : undefined,
    "data-paused": !needs && status ? "" : undefined,
    "data-working": agent.working ? "" : undefined,
  } as const;

  if (variant === "card") {
    const tone =
      agent.tone ??
      PALETTE_TONE[agentFaceFor(agent).palette] ??
      ("gray" as AgentCardTone);
    return (
      <Card
        {...slot}
        {...(props as React.ComponentProps<typeof Card>)}
        href={href}
        linkRender={linkRender}
        // A card that picks rather than goes is one button.
        render={
          href === undefined && onClick ? <button type="button" /> : undefined
        }
        onClick={href === undefined ? onClick : undefined}
        className={cn(
          "min-w-0 gap-0 py-0 text-start",
          (href !== undefined || onClick) &&
            "cursor-pointer state-layer focus-visible:layer-focus",
          className,
        )}
      >
        <div
          aria-hidden="true"
          data-slot="agent-card-band"
          data-tone={tone}
          className={cn(
            "relative isolate h-18 shrink-0 overflow-hidden",
            "[background:radial-gradient(90%_140%_at_12%_0%,color-mix(in_oklab,var(--band)_34%,transparent),transparent_70%),radial-gradient(70%_120%_at_95%_10%,color-mix(in_oklab,var(--band)_18%,transparent),transparent_70%),var(--band-bg)]",
            TONE[tone],
            pattern === "grain" && "surface-grain",
          )}
        >
          {pattern === "dots" || pattern === "iso" ? (
            <span
              className={cn(
                "pointer-events-none absolute inset-0",
                PATTERN[pattern],
              )}
            />
          ) : null}
        </div>
        <div className="relative flex flex-1 flex-col px-4 pb-4">
          <span className="-mt-6 mb-2 block w-fit drop-shadow-[0_2px_4px_rgb(0_0_0/0.12)]">
            {face}
          </span>
          <span
            data-slot="agent-card-name"
            title={agent.name}
            className="min-w-0 truncate text-chat font-semibold"
          >
            {name}
          </span>
          <p
            data-slot="agent-card-role"
            className="mt-0.5 line-clamp-2 min-h-10 text-small/5 text-muted-foreground"
          >
            {role}
          </p>
          {week != null ? (
            <p
              data-slot="agent-card-week"
              className="mt-2 truncate text-small/5 text-foreground"
            >
              {week}
            </p>
          ) : null}
          <span className="flex-1" />
          {status ? (
            <span className="mt-3 block border-t border-border pt-2.5">
              <StatusLine
                needs={needs}
                paused={paused}
                labels={labels}
                lines={2}
              />
            </span>
          ) : null}
        </div>
      </Card>
    );
  }

  const root = cn(
    "flex min-w-0 text-start text-inherit no-underline outline-none row-surface state-layer focus-visible:layer-focus",
    variant === "row"
      ? "min-h-15 items-center gap-3 px-3 py-2"
      : "items-start gap-3 p-2.5",
    className,
  );
  const body =
    variant === "row" ? (
      <>
        {face}
        <span
          data-slot="agent-card-name"
          title={agent.name}
          className="w-55 shrink-0 truncate text-sm font-medium max-md:w-auto max-md:min-w-0 max-md:flex-1"
        >
          {name}
        </span>
        <span
          data-slot="agent-card-role"
          className="min-w-0 flex-1 truncate text-small text-muted-foreground max-md:hidden"
        >
          {role}
        </span>
        <span className="w-70 shrink-0 max-md:w-auto max-md:max-w-1/2">
          {status ? (
            <StatusLine
              needs={needs}
              paused={paused}
              labels={labels}
              lines={1}
            />
          ) : week != null ? (
            <span
              data-slot="agent-card-week"
              className="block truncate text-small text-muted-foreground"
            >
              {week}
            </span>
          ) : null}
        </span>
      </>
    ) : (
      <>
        {face}
        <span className="min-w-0">
          <span
            data-slot="agent-card-name"
            title={agent.name}
            className="block truncate text-sm font-medium"
          >
            {name}
          </span>
          <span
            data-slot="agent-card-role"
            className="line-clamp-2 text-small text-muted-foreground"
          >
            {role}
          </span>
        </span>
      </>
    );
  if (href !== undefined && linkRender)
    return React.cloneElement(linkRender, {
      ...slot,
      ...props,
      href,
      className: root,
      children: body,
    });
  if (href !== undefined)
    return (
      <AppLink
        {...slot}
        {...(props as Omit<React.ComponentProps<typeof AppLink>, "href">)}
        href={href}
        className={root}
      >
        {body}
      </AppLink>
    );
  if (onClick)
    return (
      <button
        type="button"
        {...slot}
        {...(props as React.ComponentProps<"button">)}
        onClick={onClick}
        className={cn(root, "cursor-pointer")}
      >
        {body}
      </button>
    );
  return (
    <div {...slot} {...props} className={root}>
      {body}
    </div>
  );
}

export { AgentCard };
