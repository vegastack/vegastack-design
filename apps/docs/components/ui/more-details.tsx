// @vegastack record-overview@0.205.10 sha256-wTOsgkiV8u2aW0vumpEp3qW9ftbsG/pmPd7w5GvUVtQ=

"use client";

import * as React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@vegastack/design";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  PropertyLabel,
  PropertyList,
  PropertyRow,
  PropertyValue,
} from "@/components/ui/property-list";

/* ------------------------------------------------------------------------------------------------
 * MoreDetails — the record side panel's essentials and its fold (L21, API-51). The essentials show
 * as a panel `PropertyList`: as many handy facts as fit cleanly (R5, Regent operator 15-12-2026:
 * "function before minimalism") — owner, status, types, tier, phones, emails, website, address,
 * domains, tax id and the workspace's own fields. Only the rarely used wait under "More details",
 * which opens in place. A field with
 * no value is left out everywhere, never drawn as "—": an empty record's panel is short, not a
 * column of dashes. Put it inside `RecordPanelDetails`.
 * ----------------------------------------------------------------------------------------------*/

/** One field of a record. */
export interface MoreDetailsField {
  /** Stable id. */
  id: string;
  /** Its label: "Owner", "Industry". */
  label: React.ReactNode;
  /**
   * Its value, as you render it (text, a link, a chip, an editable cell). `null`, `undefined`,
   * `false` or `""` is no value, and the field is left out. Pass an "Add" picker to keep an
   * editable essential on show while it is empty.
   */
  value: React.ReactNode;
  /** Shown before "More details". @default false */
  essential?: boolean;
}

/** Props accepted by `MoreDetails`. */
export interface MoreDetailsProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children"
> {
  /** Every field, in reading order; essentials show first, the rest under the fold. */
  fields: readonly MoreDetailsField[];
  /** The fold starts open. @default false */
  defaultOpen?: boolean;
  /** Controlled open state. @default undefined */
  open?: boolean;
  /** Called when the fold opens or closes. @default undefined */
  onOpenChange?: (open: boolean) => void;
  /** The fold's words. @default "More details" */
  moreLabel?: string;
  /** The lists' accessible name. @default "Details" */
  label?: string;
}

/**
 * The essentials and the folded rest are two lists; each would size its key column to its own
 * longest key, so their values would start at different x. One fixed 112px key column for both
 * keeps every value on one line down the panel; a longer key wraps (`PropertyLabel`).
 */
const KEYS = "grid-cols-[--spacing(28)_minmax(0,1fr)]";

function hasValue(value: React.ReactNode): boolean {
  if (value === null || value === undefined || value === false) return false;
  if (typeof value === "string") return value.trim() !== "";
  if (Array.isArray(value)) return value.some(hasValue);
  return true;
}

function Rows({ fields }: { fields: readonly MoreDetailsField[] }) {
  return fields.map((field) => (
    <PropertyRow key={field.id} data-field={field.id}>
      <PropertyLabel>{field.label}</PropertyLabel>
      <PropertyValue>{field.value}</PropertyValue>
    </PropertyRow>
  ));
}

/**
 * `MoreDetails` — a record's essentials as a panel `PropertyList`, and the rest under a
 * "More details" fold; empty fields are left out.
 *
 * @example
 * <RecordPanelDetails>
 *   <MoreDetails
 *     fields={[
 *       { id: "owner", label: "Owner", value: <PersonName person={owner} />, essential: true },
 *       { id: "status", label: "Status", value: "Active", essential: true },
 *       { id: "gstin", label: "GSTIN", value: company.gstin },
 *       { id: "parent", label: "Parent company", value: null },
 *     ]}
 *   />
 * </RecordPanelDetails>
 */
export function MoreDetails({
  fields,
  defaultOpen = false,
  open,
  onOpenChange,
  moreLabel = "More details",
  label = "Details",
  className,
  ...props
}: MoreDetailsProps) {
  const filled = fields.filter((field) => hasValue(field.value));
  const essentials = filled.filter((field) => field.essential);
  const rest = filled.filter((field) => !field.essential);
  return (
    <div
      data-slot="more-details"
      className={cn("flex min-w-0 flex-col gap-1", className)}
      {...props}
    >
      {essentials.length > 0 ? (
        <PropertyList variant="panel" aria-label={label} className={KEYS}>
          <Rows fields={essentials} />
        </PropertyList>
      ) : null}
      {rest.length > 0 ? (
        <Collapsible
          defaultOpen={defaultOpen}
          open={open}
          onOpenChange={onOpenChange}
        >
          <CollapsibleTrigger
            data-slot="more-details-trigger"
            data-disclosure=""
            className="group/more state-layer -ms-2 flex h-7.5 w-fit items-baseline gap-1.5 pt-1.5 rounded-item px-2 text-sm text-muted-foreground outline-none hover:text-foreground"
          >
            {moreLabel}
            <span className="text-xs tabular-nums">{rest.length}</span>
            <ChevronRight
              aria-hidden
              className="size-3 shrink-0 self-center transition-transform duration-state ease-standard group-data-panel-open/more:rotate-90 rtl:rotate-180 rtl:group-data-panel-open/more:rotate-90"
            />
          </CollapsibleTrigger>
          <CollapsibleContent data-slot="more-details-content">
            <PropertyList
              variant="panel"
              aria-label={moreLabel}
              className={KEYS}
            >
              <Rows fields={rest} />
            </PropertyList>
          </CollapsibleContent>
        </Collapsible>
      ) : null}
    </div>
  );
}
