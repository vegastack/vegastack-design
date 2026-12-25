// @vegastack run-details@0.205.10 sha256-H1r9fg+uhWWYGUBU1czFCVsDvO5CeF6yJFQNnwmqkmE=

import * as React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@vegastack/design";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { CopyButton } from "@/components/ui/copy-button";

/* ------------------------------------------------------------------------------------------------
 * RunDetails — what one run of an agent took, folded under its last line: "Details", then the model,
 * the time, the cost, the tokens, the tries and the run's ID with Copy. The one place a chat shows
 * tokens and IDs. Every value is the host's words: it says who may read them by what it passes, and
 * a line with no value is left out.
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `RunDetails`. */
export interface RunDetailsProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /** The model that answered: "Balanced · Sonnet 5.6", "GPT-6.2 Sol, after Claude Sonnet 5.6 didn't answer". @default undefined */
  model?: React.ReactNode;
  /** How long it took: "1m 12s". @default undefined */
  time?: React.ReactNode;
  /** What it cost: "$0.14". Leave it out for someone who may not see money. @default undefined */
  cost?: React.ReactNode;
  /** The tokens: "38,400 in · 1,120 out". @default undefined */
  tokens?: React.ReactNode;
  /** How many times it was tried. @default undefined */
  tries?: React.ReactNode;
  /** The error's code, on a run that failed: "model_timeout". @default undefined */
  error?: React.ReactNode;
  /** The run's ID, with Copy. @default undefined */
  runId?: string;
  /** Starts open. @default false */
  defaultOpen?: boolean;
}

/**
 * `RunDetails` — a run's model, time, cost, tokens, tries and ID, folded under "Details".
 *
 * @example
 * <RunDetails model="Balanced · Sonnet 5.6" time="1m 12s" cost="$0.14"
 *   tokens="38,400 in · 1,120 out" tries={1} runId="run_7Qk2mZ" />
 */
export function RunDetails({
  model,
  time,
  cost,
  tokens,
  tries,
  error,
  runId,
  defaultOpen = false,
  className,
  ...props
}: RunDetailsProps) {
  const lines = (
    [
      ["Model", model],
      ["Time", time],
      ["Cost", cost],
      ["Tokens", tokens],
      ["Tries", tries],
      ["Error", error],
    ] as const
  ).filter(
    ([, value]) => value != null && value !== "" && typeof value !== "boolean",
  );
  if (!lines.length && !runId) return null;
  return (
    <Collapsible
      data-slot="run-details"
      defaultOpen={defaultOpen}
      className={cn("flex min-w-0 flex-col", className)}
      {...props}
    >
      <CollapsibleTrigger className="group/run-details -ms-1 inline-flex h-7 w-fit cursor-pointer items-center gap-1 rounded-item px-1 text-small text-muted-foreground outline-none hover:text-foreground focus-visible:layer-focus">
        Details
        <ChevronRight
          aria-hidden
          className="size-3.5 transition-transform duration-state ease-enter group-data-panel-open/run-details:rotate-90 rtl:rotate-180 rtl:group-data-panel-open/run-details:rotate-90"
        />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <dl
          data-slot="run-details-list"
          className="grid grid-cols-[6rem_minmax(0,1fr)] gap-x-4 gap-y-1.5 pt-1 text-small"
        >
          {lines.map(([label, value]) => (
            <React.Fragment key={label}>
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="min-w-0 wrap-anywhere tabular-nums">{value}</dd>
            </React.Fragment>
          ))}
          {runId ? (
            <>
              <dt className="text-muted-foreground">Run ID</dt>
              <dd className="flex min-w-0 items-center gap-1">
                <span className="min-w-0 truncate font-mono text-xs">
                  {runId}
                </span>
                <CopyButton
                  value={runId}
                  copyLabel="Copy run ID"
                  className="-my-1.5 size-7 text-muted-foreground [&_svg]:size-3.5"
                />
              </dd>
            </>
          ) : null}
        </dl>
      </CollapsibleContent>
    </Collapsible>
  );
}
