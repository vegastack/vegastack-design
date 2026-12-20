"use client";

import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Handshake, Package, SquareCheck } from "lucide-react";
import { Wrapper } from "./wrapper";
import {
  RecordChanges,
  type RecordChange,
} from "@/components/ui/record-changes";
import { IconTile } from "@/components/ui/icon-tile";
import { PersonAvatar } from "@/components/ui/person-avatar";

const noop = () => {};

/** A neutral 24px record mark. */
function Mark({ icon: Icon }: { icon: LucideIcon }): ReactNode {
  return <IconTile icon={<Icon strokeWidth={1.75} />} size={24} />;
}

const CHANGES: RecordChange[] = [
  {
    id: "task",
    mark: <Mark icon={SquareCheck} />,
    record: "Chase Halo's signed PO",
    summary: "Task created · due Fri 11 Dec · Priya",
    onUndo: noop,
    href: "#task",
  },
  {
    id: "deal",
    mark: <Mark icon={Handshake} />,
    record: "Halo Pune: lobby and rooms",
    summary: "Deal close date set to 20 Dec",
    onUndo: noop,
    href: "#deal",
  },
  {
    id: "contact",
    mark: (
      <PersonAvatar person={{ name: "Rohit Jain", hue: "red" }} size="sm" />
    ),
    record: "Rohit Jain",
    summary: "contact updated",
    undone: true,
    onRedo: noop,
    href: "#contact",
  },
  {
    id: "product",
    mark: <Mark icon={Package} />,
    record: "Lumo 24 W downlight, warm white",
    summary: "Description updated · approved by Anu",
    href: "#product",
  },
];

/** One line per record: Undo while it can be undone, Redo once undone, a chevron once it can't. */
export function recordChanges(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch bg-background">
      <RecordChanges changes={CHANGES} />
    </Wrapper>
  );
}

/** Created records only, each still undoable. */
export function recordChangesCreated(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch bg-background">
      <RecordChanges changes={CHANGES.slice(0, 2)} />
    </Wrapper>
  );
}
