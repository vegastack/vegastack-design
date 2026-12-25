// @vegastack place-chip@0.205.10 sha256-pDSuLO0OU/7hRqAaK/8y0YJCIitQcCIm0f2TAlVZu08=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { FillValue, type Fill } from "@/components/ui/fill-value";
import { Pick } from "@/components/ui/pick";
import { ProjectRing } from "@/components/ui/project-ring";
import {
  PlaceTree,
  type PlaceNode,
  type PlaceRef,
} from "@/components/ui/place-tree";

/* ---
`PlaceChip` is the one place picker (decision 83): one chip for where an item lives, a space or a
project inside it, replacing the separate Space and Project pickers. It shows the place's mark
(a project's `ProjectRing`, a space's mark) and "Space › Project", filled the way smart input filled
it, and opens `PlaceTree` in a `Pick`. Picking a project picks its space.
--- */

/** Props accepted by `PlaceChip`. */
export interface PlaceChipProps {
  /** Your spaces and their projects. */
  spaces: readonly PlaceNode[];
  /** The place. @default undefined */
  value?: PlaceRef | null;
  /** Called with the picked place. */
  onValueChange: (place: PlaceRef) => void;
  /** What can be picked. @default ["space", "project"] */
  kinds?: readonly ("space" | "project")[];
  /** Who filled it (smart input). @default "plain" */
  fill?: Fill;
  /** A place suggested from the text, with its reason. @default undefined */
  suggested?: { place: PlaceRef; reason: React.ReactNode };
  /** What an empty chip says. @default "Place" */
  placeholder?: React.ReactNode;
  /** Controlled open state. @default undefined */
  open?: boolean;
  /** Called when the picker opens or closes. @default undefined */
  onOpenChange?: (open: boolean) => void;
  /** Classes on the chip. @default undefined */
  className?: string;
}

/**
 * `PlaceChip` — where an item lives: a space, or a project inside it.
 *
 * @example
 * <PlaceChip spaces={spaces} value={{ space: "sales", project: "halo" }} onValueChange={setPlace} />
 */
export function PlaceChip({
  spaces,
  value,
  onValueChange,
  kinds = ["space", "project"],
  fill = "plain",
  suggested,
  placeholder = "Place",
  open,
  onOpenChange,
  className,
}: PlaceChipProps) {
  const [inner, setInner] = React.useState(false);
  const shown = open ?? inner;
  const setShown = (next: boolean) => {
    if (open === undefined) setInner(next);
    onOpenChange?.(next);
  };
  const space = value ? spaces.find((s) => s.id === value.space) : undefined;
  const project = value?.project
    ? space?.projects?.find((p) => p.id === value.project)
    : undefined;
  const filled = space ? fill : "empty";
  return (
    <Pick
      open={shown}
      onOpenChange={setShown}
      size="md"
      question="Where does it go?"
      trigger={
        <button
          type="button"
          data-slot="place-chip"
          data-fill={filled}
          className={cn(
            "inline-flex h-7 max-w-full min-w-0 shrink-0 items-center gap-1.5 rounded-item px-2.5 text-sm [&_svg]:size-3.5",
            shown
              ? "bg-foreground/10"
              : filled === "check"
                ? "bg-tag-orange/10"
                : "bg-foreground/5 state-layer",
            className,
          )}
        >
          {project ? (
            <ProjectRing {...project} size={16} label={null} />
          ) : space ? (
            <span className="flex shrink-0">{space.mark}</span>
          ) : null}
          <FillValue
            fill={filled}
            open={shown}
            placeholder={placeholder}
            compact
          >
            {project ? (
              <>
                {/* A long space name gives way first: the project is what names the place. */}
                <span className="inline-block max-w-36 truncate align-bottom text-muted-foreground [text-decoration:inherit]">
                  {space!.name}
                </span>
                <span className="text-muted-foreground/70"> › </span>
                {project.name}
              </>
            ) : (
              space?.name
            )}
          </FillValue>
        </button>
      }
    >
      <PlaceTree
        spaces={spaces}
        value={value}
        kinds={kinds}
        suggested={suggested}
        onValueChange={onValueChange}
      />
    </Pick>
  );
}
