"use client";

import * as React from "react";
import type { ReactNode } from "react";
import {
  Inbox,
  ListTodo,
  MapPin,
  MessageCircle,
  Mic,
  ScanLine,
  SquarePen,
  UserPlus,
  Video,
} from "lucide-react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import {
  QuickActionRow,
  QuickActionsEditor,
  type QuickAction,
  type QuickActionOption,
} from "@/components/ui/quick-actions";

const noop = () => undefined;

const PRIYA: QuickAction[] = [
  { key: "log", icon: <SquarePen />, label: "Log activity", onSelect: noop },
  { key: "scan", icon: <ScanLine />, label: "Scan card", onSelect: noop },
  { key: "record", icon: <Mic />, label: "Record", onSelect: noop },
  { key: "task", icon: <ListTodo />, label: "New task", onSelect: noop },
  { key: "clip", icon: <Video />, label: "Clip", onSelect: noop },
];

const RAVI: QuickAction[] = [
  {
    key: "site-visit",
    icon: <MapPin />,
    label: "Log site visit",
    sublabel: "Hotel Pune",
    onSelect: noop,
  },
  { key: "clip", icon: <Video />, label: "Clip", onSelect: noop },
  { key: "record", icon: <Mic />, label: "Record", onSelect: noop },
  { key: "task", icon: <ListTodo />, label: "New task", onSelect: noop },
];

export function quickActions(): ReactNode {
  return (
    <Wrapper className="justify-start">
      <QuickActionRow actions={PRIYA} onEdit={noop} />
    </Wrapper>
  );
}

export function quickActionsSublabel(): ReactNode {
  return (
    <Wrapper className="justify-start">
      <QuickActionRow actions={RAVI} onEdit={noop} />
    </Wrapper>
  );
}

export function quickActionsStates(): ReactNode {
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <QuickActionRow actions={[]} onEdit={noop} />
      <QuickActionRow actions={[]} onEdit={noop} loading />
      <QuickActionRow
        actions={[{ ...PRIYA[0]!, disabled: true }, PRIYA[2]!]}
        onEdit={noop}
      />
    </Wrapper>
  );
}

const OPTIONS: QuickActionOption[] = [
  { key: "log", icon: <SquarePen />, label: "Log activity" },
  { key: "scan", icon: <ScanLine />, label: "Scan card" },
  { key: "record", icon: <Mic />, label: "Record" },
  { key: "task", icon: <ListTodo />, label: "New task" },
  { key: "clip", icon: <Video />, label: "Clip" },
  { key: "contact", icon: <UserPlus />, label: "New contact" },
  { key: "lead", icon: <Inbox />, label: "New lead" },
  { key: "ask", icon: <MessageCircle />, label: "Ask the Assistant" },
];

function EditorDemo({ fail = false }: { fail?: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [keys, setKeys] = React.useState([
    "log",
    "scan",
    "record",
    "task",
    "clip",
  ]);
  const [error, setError] = React.useState<string>();
  const byKey = new Map(OPTIONS.map((option) => [option.key, option]));
  return (
    <div className="flex w-full flex-col gap-3">
      <QuickActionRow
        actions={keys.map((key) => ({ ...byKey.get(key)!, onSelect: noop }))}
        onEdit={() => {
          setError(undefined);
          setOpen(true);
        }}
      />
      <QuickActionsEditor
        open={open}
        onOpenChange={setOpen}
        actions={OPTIONS}
        value={keys}
        error={error}
        onDone={async (next) => {
          await new Promise((resolve) => setTimeout(resolve, 600));
          if (fail) {
            setError("Couldn't save your quick actions. Try again.");
            throw new Error("save failed");
          }
          setKeys(next);
        }}
      />
      {fail ? null : (
        <Button
          variant="outline"
          size="sm"
          className="self-start"
          onClick={() => setOpen(true)}
        >
          Edit quick actions
        </Button>
      )}
    </div>
  );
}

export function quickActionsEditor(): ReactNode {
  return (
    <Wrapper className="justify-start">
      <EditorDemo />
    </Wrapper>
  );
}

export function quickActionsEditorError(): ReactNode {
  return (
    <Wrapper className="justify-start">
      <EditorDemo fail />
    </Wrapper>
  );
}
