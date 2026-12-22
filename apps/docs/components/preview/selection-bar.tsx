"use client";

import { type ReactNode, useState } from "react";
import { EllipsisIcon, FolderInputIcon, PencilIcon } from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/selection-bar` (dogfoods the registry) → auto-scanned.
import { SelectionBar } from "@/components/ui/selection-bar";
import { ActionBarButton } from "@/components/ui/action-bar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const ROWS = [
  "Lumo 12W downlight",
  "Lumo 18W downlight",
  "Arc wall washer",
  "Halo track spot",
  "Halo track spot, 3000K",
];

/** The host's selection: the list keeps the ids; the bar takes the counts. */
function useSelection(initial: string[]) {
  const [selected, setSelected] = useState<Set<string>>(new Set(initial));
  const toggle = (row: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(row)) next.delete(row);
      else next.add(row);
      return next;
    });
  return { selected, setSelected, toggle };
}

function Rows({
  selected,
  toggle,
}: {
  selected: Set<string>;
  toggle: (row: string) => void;
}) {
  return (
    <>
      {ROWS.map((row) => (
        <label key={row} className="flex items-center gap-3 text-sm">
          <Checkbox
            checked={selected.has(row)}
            onCheckedChange={() => toggle(row)}
            aria-label={`Select ${row}`}
          />
          {row}
        </label>
      ))}
    </>
  );
}

export function selectionBar(): ReactNode {
  const { selected, setSelected, toggle } = useSelection([
    "Arc wall washer",
    "Halo track spot",
    "Halo track spot, 3000K",
  ]);
  return (
    <Wrapper className="block">
      <div className="relative mx-auto flex w-full max-w-md flex-col gap-2 pb-20">
        <Rows selected={selected} toggle={toggle} />
        <SelectionBar
          className="absolute"
          count={selected.size}
          matchingCount={ROWS.length}
          allMatching={selected.size === ROWS.length}
          onSelectAllMatching={() => setSelected(new Set(ROWS))}
          onClose={() => setSelected(new Set())}
          actions={
            <>
              <ActionBarButton>
                <PencilIcon aria-hidden />
                Edit spec
              </ActionBarButton>
              <ActionBarButton>Change status</ActionBarButton>
              <DropdownMenu>
                <ActionBarButton
                  render={
                    <DropdownMenuTrigger
                      render={
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="More bulk actions"
                        />
                      }
                    />
                  }
                >
                  <EllipsisIcon aria-hidden />
                </ActionBarButton>
                <DropdownMenuContent align="end" side="top">
                  <DropdownMenuItem>Edit icons</DropdownMenuItem>
                  <DropdownMenuItem>Enable or disable</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          }
        />
      </div>
    </Wrapper>
  );
}

export function selectionBarOneAction(): ReactNode {
  const { selected, setSelected, toggle } = useSelection([
    "Lumo 12W downlight",
    "Lumo 18W downlight",
  ]);
  return (
    <Wrapper className="block">
      <div className="relative mx-auto flex w-full max-w-md flex-col gap-2 pb-20">
        <Rows selected={selected} toggle={toggle} />
        <SelectionBar
          className="absolute"
          count={selected.size}
          onClose={() => setSelected(new Set())}
          actions={
            <ActionBarButton>
              <FolderInputIcon aria-hidden />
              Move to…
            </ActionBarButton>
          }
        />
      </div>
    </Wrapper>
  );
}

/** Every matching row across pages, not counted: the bar says so with no number. */
export function selectionBarAllMatching(): ReactNode {
  return (
    <Wrapper className="block">
      <div className="relative mx-auto flex w-full max-w-md flex-col gap-2 pb-20">
        <Rows selected={new Set(ROWS)} toggle={() => {}} />
        <SelectionBar
          className="absolute"
          count={null}
          allMatching
          onClose={() => {}}
          actions={
            <ActionBarButton>
              <FolderInputIcon aria-hidden />
              Move to…
            </ActionBarButton>
          }
        />
      </div>
    </Wrapper>
  );
}
