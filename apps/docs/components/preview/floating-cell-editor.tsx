"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { FieldCellEditor } from "@/components/ui/field-cell";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import {
  FloatingCellEditor,
  useCellEditorList,
} from "@/components/ui/floating-cell-editor";

export function floatingCellEditor(): ReactNode {
  const [value, setValue] = React.useState("Quarterly planning notes");
  const [editing, setEditing] = React.useState(false);
  return (
    <Wrapper>
      <div
        role="grid"
        aria-label="Notes"
        className="w-72 rounded-card border border-border"
      >
        <div role="row">
          <div
            role="gridcell"
            className="flex h-9 items-center justify-between gap-2 px-3 text-sm"
          >
            {editing ? (
              <FloatingCellEditor
                size="text"
                onDismiss={() => setEditing(false)}
                face={<span className="truncate">{value}</span>}
              >
                <FieldCellEditor
                  variant="cell"
                  type="text"
                  label="Title"
                  value={value}
                  onCommit={(next) => {
                    setValue(String(next ?? ""));
                    setEditing(false);
                  }}
                  onCancel={() => setEditing(false)}
                />
              </FloatingCellEditor>
            ) : (
              <>
                <span className="truncate">{value}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditing(true)}
                >
                  Edit
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </Wrapper>
  );
}

const SUPPLIERS = [
  "Carver & Sons",
  "Weft Studio",
  "Hushwall",
  "Stone & Co",
  "Halo Works",
];

/** A linked row's editor: the search line over the cell and its list are one frame. */
function LinkedRowEditor({
  onDone,
}: {
  onDone: (name: string | null) => void;
}) {
  const list = useCellEditorList(true, "bottom");
  return (
    <Combobox<string>
      open
      items={SUPPLIERS}
      onValueChange={(next) => onDone(next)}
      onOpenChange={(open) => (open ? undefined : onDone(null))}
    >
      <ComboboxInput
        showTrigger={false}
        aria-label="Search Suppliers"
        placeholder="Carver & Sons"
        autoFocus
      />
      <ComboboxContent {...list}>
        <ComboboxEmpty>No suppliers match</ComboboxEmpty>
        <ComboboxList>
          {(name: string) => (
            <ComboboxItem key={name} value={name}>
              {name}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

export function floatingCellEditorLink(): ReactNode {
  const [value, setValue] = React.useState("Carver & Sons");
  const [editing, setEditing] = React.useState(false);
  // After Esc or a choice the keys go back to the button that opened the editor.
  const change = React.useRef<HTMLButtonElement>(null);
  const opened = React.useRef(false);
  React.useEffect(() => {
    if (editing) opened.current = true;
    else if (opened.current) change.current?.focus();
  }, [editing]);
  return (
    <Wrapper>
      <div
        role="grid"
        aria-label="Deliveries"
        className="w-72 rounded-card border border-border"
      >
        <div role="row">
          <div
            role="gridcell"
            className="flex h-9 items-center justify-between gap-2 px-3 text-sm"
          >
            {editing ? (
              <FloatingCellEditor
                bare
                size="picker"
                onDismiss={() => setEditing(false)}
                face={<span className="truncate">{value}</span>}
              >
                <LinkedRowEditor
                  onDone={(name) => {
                    if (name) setValue(name);
                    setEditing(false);
                  }}
                />
              </FloatingCellEditor>
            ) : (
              <>
                <span className="truncate">{value}</span>
                <Button
                  ref={change}
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditing(true)}
                >
                  Change
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </Wrapper>
  );
}
