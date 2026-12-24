// @vegastack agent-card@0.196.0 sha256-A3g/Yi2yDmfCBIZ9MKuM1+Hw+NxDE9BOtoz26qBOFUw=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";

import {
  AgentFace,
  agentFaceFor,
  type AgentFaceSpec,
} from "@/components/ui/agent-face";
import { Card } from "@/components/ui/card";
import { Cover } from "@/components/ui/cover";
import { AppLink } from "@/components/ui/link-provider";
import { StatusGlyph } from "@/components/ui/status-glyph";

/* ------------------------------------------------------------------------------------------------
 * AgentCard — one agent, as the Agents directory, the New agent page and the agent's own page draw
 * it (DS-2.43, decisions 18, 34, 46). Everything it shows is the agent's digest: the role line
 * (Does), the week in a sentence (Did) and the one thing it needs from you (Needs). Status shows
 * once: "Needs you · reason" in amber, or "Paused · by Dev"; a week that ended badly reads
 * "Failed · reason" in its line's place; a working agent has the
 * loader beside its face, never on it.
 *
 *   card      a face on a band of the agent's hue with the card pattern (decision 28), the name,
 *             the role in up to two lines, the week line, and the needs or paused line on a
 *             hairline at the foot. Hover changes its background fill only (MOT-20).
 *   row       the list form: face, name, role, and the needs, paused or week line at the end.
 *   template  a template to start from: face, name, the role in up to two lines and when it runs;
 *             no Did or Needs.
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
  /** It is working now: the loader stands beside its face, by the name in a row. @default false */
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
  /**
   * Its last work failed, and why, in the week's place: "One recording had no sound" reads
   * "Failed · One recording had no sound". Its one button ("Try again") goes in `action`.
   * @default undefined
   */
  failed?: React.ReactNode;
  /** On a template, when it runs: "Every weekday at 09:00". Not drawn on a phone. @default undefined */
  when?: React.ReactNode;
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
  /** The status words, to translate or reword. @default { needs: "Needs you", paused: "Paused", failed: "Failed", more: (n) => `+${n} more` } */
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
  /** @default "Failed" */
  failed: string;
  /** @default (n) => `+${n} more` */
  more: (count: number) => string;
}

const LABELS: AgentCardLabels = {
  needs: "Needs you",
  paused: "Paused",
  failed: "Failed",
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

const FACE_SIZE = { card: 48, row: 32, template: 32 } as const;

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

/** "Failed · One recording had no sound", in the week's place. */
function FailedWords({
  failed,
  label,
}: {
  failed: React.ReactNode;
  label: string;
}) {
  return (
    <>
      <span className="font-medium text-destructive-text">{label}</span>
      {failed !== true ? (
        <span className="text-muted-foreground"> · {failed}</span>
      ) : null}
    </>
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
 *   agent={{ name: "Inbox replies", tone: "blue" }}
 *   role="Drafts a reply to every client email" when="When mail arrives" />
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
  week: weekWords,
  failed,
  when,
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
  const working = agent.working ? (
    <StatusGlyph state="working" size={14} />
  ) : null;
  const hasFailed = failed != null && failed !== false;
  const week = hasFailed ? (
    <FailedWords failed={failed} label={labels.failed} />
  ) : (
    weekWords
  );
  const status = needs != null || (paused != null && paused !== false);
  const slot = {
    "data-slot": "agent-card",
    "data-variant": variant,
    "data-needs": needs ? "" : undefined,
    "data-paused": !needs && status ? "" : undefined,
    "data-failed": hasFailed ? "" : undefined,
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
        <Cover
          data-slot="agent-card-band"
          data-tone={tone}
          aria-hidden="true"
          shape="band"
          hue={tone}
          pattern={pattern}
          className="h-18 shrink-0 rounded-none mask-none"
        />
        <div className="relative flex flex-1 flex-col px-4 pb-4">
          <span className="-mt-6 mb-2 flex w-fit items-end gap-1.5">
            <span className="block drop-shadow-[0_2px_4px_rgb(0_0_0/0.12)]">
              {face}
            </span>
            {working}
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
      : "items-start gap-3 p-3 max-sm:items-center max-sm:px-1 max-sm:py-2",
    className,
  );
  const body =
    variant === "row" ? (
      <>
        {face}
        {/* On a phone the status goes under the name, so neither gives its room to the other. */}
        <span className="flex min-w-0 flex-1 gap-3 max-md:flex-col max-md:gap-0 md:items-center">
          <span
            data-slot="agent-card-name"
            title={agent.name}
            className="flex w-55 shrink-0 items-center gap-1.5 text-sm font-medium max-md:w-auto"
          >
            {working}
            <span className="min-w-0 truncate">{name}</span>
          </span>
          <span
            data-slot="agent-card-role"
            className="block min-w-0 flex-1 truncate text-small text-muted-foreground max-md:hidden"
          >
            {role}
          </span>
          <span className="block w-70 min-w-0 shrink-0 max-md:w-auto">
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
            className="line-clamp-2 text-sm text-muted-foreground max-sm:line-clamp-1 max-sm:text-small"
          >
            {role}
          </span>
          {when != null ? (
            <span
              data-slot="agent-card-when"
              className="mt-1 block text-small text-muted-foreground max-sm:hidden"
            >
              {when}
            </span>
          ) : null}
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
