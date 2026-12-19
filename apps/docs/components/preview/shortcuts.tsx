"use client";

import { type ReactNode, useState } from "react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/shortcuts` (dogfoods the registry) → auto-scanned.
import {
  CANONICAL_SHORTCUTS,
  ShortcutProvider,
  useShortcut,
} from "@/components/ui/shortcuts";
import { ShortcutKeys } from "@/components/ui/shortcut-keys";
import { ShortcutOverlay } from "@/components/ui/shortcut-overlay";
import { useRovingFocus } from "@/components/ui/use-roving-focus";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const TASKS = [
  "Review the Q3 pricing deck",
  "Send the site survey",
  "Book the venue walk-through",
  "Approve the lighting quote",
  "Draft the onboarding email",
];

function TaskList({ onOpen }: { onOpen: (task: string) => void }) {
  const nav = useRovingFocus({
    count: TASKS.length,
    orientation: "vertical",
    loop: true,
    jk: true,
  });
  return (
    <ul
      aria-label="Tasks"
      onKeyDown={nav.handleKeyDown}
      className="flex flex-col"
    >
      {TASKS.map((task, index) => (
        <li key={task}>
          <Button
            variant="ghost"
            className="w-full justify-start"
            onClick={() => onOpen(task)}
            {...nav.getItemProps(index)}
          >
            {task}
          </Button>
        </li>
      ))}
    </ul>
  );
}

function Bindings({ onRun }: { onRun: (what: string) => void }) {
  useShortcut({
    keys: CANONICAL_SHORTCUTS.search,
    label: "Open search",
    group: "General",
    handler: () => onRun("Open search"),
    global: true,
  });
  useShortcut({
    keys: CANONICAL_SHORTCUTS.create,
    label: "New task",
    group: "Tasks",
    handler: () => onRun("New task"),
  });
  useShortcut({
    keys: "g i",
    label: "Go to Inbox",
    group: "Go to",
    handler: () => onRun("Go to Inbox"),
  });
  return null;
}

/** One declaration runs the key, lists it in the `?` overlay and draws its hint. */
export function shortcuts(): ReactNode {
  const [last, setLast] = useState("Press C, G then I, or ⌘K");
  const [open, setOpen] = useState(false);
  return (
    <Wrapper className="block">
      <ShortcutProvider>
        <Bindings onRun={setLast} />
        <div className="mx-auto flex w-full max-w-sm flex-col gap-3">
          <div className="flex items-center gap-2">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button size="sm" onClick={() => setLast("New task")} />
                }
              >
                New task
              </TooltipTrigger>
              <TooltipContent shortcut={["C"]}>New task</TooltipContent>
            </Tooltip>
            <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
              Shortcuts
              <ShortcutKeys keys="?" />
            </Button>
          </div>
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {last}
          </p>
          <ShortcutOverlay open={open} onOpenChange={setOpen} />
        </div>
      </ShortcutProvider>
    </Wrapper>
  );
}

/** A record list: one Tab stop, ↑/↓ or J/K to move, Enter to open, wrapping at the ends. */
export function shortcutsRovingList(): ReactNode {
  const [opened, setOpened] = useState<string | null>(null);
  return (
    <Wrapper className="block">
      <div className="mx-auto flex w-full max-w-sm flex-col gap-2">
        <TaskList onOpen={setOpened} />
        {/* `px-2.5`: the hint starts on the rows' text, inside the ghost buttons' own padding. */}
        <p className="px-2.5 text-sm text-muted-foreground" aria-live="polite">
          {opened ? `Opened “${opened}”` : "Tab in, then ↑/↓ or J/K"}
        </p>
      </div>
    </Wrapper>
  );
}

/** The hint, in the reader's platform glyphs. */
export function shortcutsKeys(): ReactNode {
  return (
    // A wide gap between combos, the Kbd group's own gap inside one: "⌘ K" and "⌘ J" read as two.
    <Wrapper className="gap-x-6">
      <ShortcutKeys keys={CANONICAL_SHORTCUTS.search} />
      <ShortcutKeys keys={CANONICAL_SHORTCUTS.ask} />
      <ShortcutKeys keys={CANONICAL_SHORTCUTS.panel} />
      <ShortcutKeys keys={CANONICAL_SHORTCUTS.send} />
      <ShortcutKeys keys="g d" />
    </Wrapper>
  );
}
