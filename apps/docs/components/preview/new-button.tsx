"use client";

import type { ReactNode } from "react";
import { FileText, Folder, Sparkles, Table2, Upload } from "lucide-react";
import { Wrapper } from "./wrapper";
import { NewButton, type NewButtonKind } from "@/components/ui/new-button";

const LIBRARY: NewButtonKind[] = [
  {
    value: "page",
    label: "Page",
    icon: <FileText aria-hidden />,
    onSelect: () => {},
  },
  {
    value: "table",
    label: "Table",
    icon: <Table2 aria-hidden />,
    onSelect: () => {},
  },
  {
    value: "folder",
    label: "Folder",
    icon: <Folder aria-hidden />,
    onSelect: () => {},
  },
  {
    value: "skill",
    label: "Skill",
    icon: <Sparkles aria-hidden />,
    description: "Instructions an agent can follow",
    onSelect: () => {},
  },
  {
    value: "upload",
    label: "Upload files",
    icon: <Upload aria-hidden />,
    onSelect: () => {},
  },
];

/** One kind: "New {thing}". */
export function newButton(): ReactNode {
  return (
    <Wrapper>
      <NewButton thing="task" onClick={() => {}} />
    </Wrapper>
  );
}

/** More than one kind with a main one: a split button. */
export function newButtonSplit(): ReactNode {
  return (
    <Wrapper>
      <NewButton thing="page" onClick={() => {}} kinds={LIBRARY} />
    </Wrapper>
  );
}

/** A mixed page with no main kind: one "New" menu. */
export function newButtonMenu(): ReactNode {
  return (
    <Wrapper>
      <NewButton kinds={LIBRARY} />
    </Wrapper>
  );
}

/** States: the phone's compact pill, creating, and unavailable. */
export function newButtonStates(): ReactNode {
  return (
    <Wrapper>
      <NewButton thing="task" compact onClick={() => {}} />
      <NewButton thing="page" compact kinds={LIBRARY} onClick={() => {}} />
      <NewButton thing="task" loading onClick={() => {}} />
      <NewButton thing="task" disabled onClick={() => {}} />
    </Wrapper>
  );
}
