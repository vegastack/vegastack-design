"use client";

import { type ReactNode, useCallback, useRef, useState } from "react";
import { Wrapper } from "./wrapper";
import { StageDot } from "@/components/ui/stage-dot";
import { stageColor } from "@/lib/stage-color";
import { DEMO_PIPELINE } from "@/lib/demo-pipeline";
// Copied INTO apps/docs via `shadcn add @vegastack/editable-cell` (dogfoods the registry) → auto-scanned.
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EditableCell, InlineEditTrigger } from "@/components/ui/editable-cell";
import {
  type EditableCellSaves,
  EditableCellSavesProvider,
} from "@/components/ui/editable-cell-saves";
import { PriorityIcon } from "@/components/ui/priority-icon";
import {
  PropertyLabel,
  PropertyList,
  PropertyRow,
  PropertyValue,
} from "@/components/ui/property-list";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function fakeSave(shouldFail = false, ms = 200): Promise<void> {
  return new Promise((resolve, reject) => {
    setTimeout(
      () =>
        shouldFail
          ? reject(new Error("Someone else changed this value."))
          : resolve(),
      ms,
    );
  });
}

export function editableCell(): ReactNode {
  const [name, setName] = useState("Acme Corporation");
  return (
    <Wrapper className="block">
      <div className="mx-auto flex w-full max-w-sm flex-col gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">
          Account name
        </span>
        <EditableCell
          flush
          value={name}
          label="Account name"
          onSave={async (next) => {
            await fakeSave();
            setName(next);
          }}
        />
        <p className="text-xs text-muted-foreground">
          Click, or Tab then Enter or F2. Only the caret shows it is editing.
          Enter or blur saves, and Escape cancels.
        </p>
      </div>
    </Wrapper>
  );
}

export function editableCellConflict(): ReactNode {
  const [amount] = useState("$12,400");
  return (
    <Wrapper className="block">
      <div className="mx-auto flex w-full max-w-sm flex-col gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">
          Deal amount (the server always rejects)
        </span>
        <EditableCell
          flush
          value={amount}
          label="Deal amount"
          saveKey="demo:amount"
          onSave={() => fakeSave(true, 600)}
        />
        <p className="text-xs text-muted-foreground">
          Every save fails: the typed value stays, with the reason and Try again
          under it. Escape brings the saved value back.
        </p>
      </div>
    </Wrapper>
  );
}

const NO_ANSWER_SAVES: EditableCellSaves = {
  failure: () => ({ kind: "away" }),
  // An app asks again with growing pauses, and at once when the connection is back.
  whenBack: (attempt) => {
    const timer = setInterval(() => void attempt(), 4000);
    return () => clearInterval(timer);
  },
  hold: () => () => {},
  left: () => {},
};

export function editableCellNoAnswer(): ReactNode {
  const [title, setTitle] = useState("Clinic opens at nine");
  const [away, setAway] = useState(true);
  const awayNow = useRef(true);
  return (
    <Wrapper className="block">
      <div className="mx-auto flex w-full max-w-sm flex-col gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">Title</span>
        <EditableCellSavesProvider value={NO_ANSWER_SAVES}>
          <EditableCell
            flush
            value={title}
            label="Title"
            saveKey="demo:title"
            onSave={async (next) => {
              await fakeSave(awayNow.current, 300);
              setTitle(next);
            }}
          />
        </EditableCellSavesProvider>
        <Button
          variant="outline"
          size="sm"
          className="mt-6 self-start"
          onClick={() => {
            awayNow.current = !away;
            setAway(!away);
          }}
        >
          {away ? "Bring the server back" : "Take the server away"}
        </Button>
      </div>
    </Wrapper>
  );
}

/** The stages this picker offers, from the docs' one pipeline, so each keeps its colour (R17). */
const PICKER_STAGES = DEMO_PIPELINE.filter((stage) =>
  ["lead", "qualified", "proposal", "won"].includes(stage.id),
);

export function editableCellSelect(): ReactNode {
  const [stage, setStage] = useState("qualified");
  return (
    <Wrapper className="block">
      <div className="mx-auto flex w-full max-w-sm flex-col gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">Stage</span>
        <EditableCell
          flush
          value={stage}
          label="Stage"
          editor={{
            type: "select",
            // Each stage leads with its StageDot in its one colour (R17).
            options: PICKER_STAGES.map((stage) => ({
              value: stage.id,
              label: stage.name,
              icon: (
                <StageDot
                  hue={stageColor(stage, { stages: DEMO_PIPELINE }).hue}
                />
              ),
            })),
          }}
          onSave={async (next) => {
            await fakeSave();
            setStage(next);
          }}
        />
      </div>
    </Wrapper>
  );
}

export function editableCellDate(): ReactNode {
  const [due, setDue] = useState("2026-10-15");
  return (
    <Wrapper className="block">
      <div className="mx-auto flex w-full max-w-sm flex-col gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">
          Due date
        </span>
        <EditableCell
          value={due}
          label="Due date"
          editor={{ type: "date", clearable: true, placeholder: "No due date" }}
          onSave={async (next) => {
            await fakeSave();
            setDue(next);
          }}
        />
      </div>
    </Wrapper>
  );
}

export function editableCellStates(): ReactNode {
  return (
    <Wrapper className="block">
      <div className="mx-auto flex w-full max-w-sm flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Read-only
          </span>
          <EditableCell
            value="ACME-2041"
            label="Record id"
            readOnly
            onSave={() => {}}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Disabled
          </span>
          <EditableCell
            value="Northwind Traders"
            label="Owner"
            disabled
            onSave={() => {}}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            Saving
          </span>
          <EditableCell
            value="Renewal 2027"
            label="Deal name"
            status="saving"
            onSave={() => {}}
          />
        </div>
      </div>
    </Wrapper>
  );
}

export function editableCellHeading(): ReactNode {
  const [title, setTitle] = useState(
    "Weekly product sync with the platform, design and sales teams",
  );
  return (
    <Wrapper className="block">
      <div className="mx-auto flex w-full max-w-md flex-col gap-1">
        <h2 className="text-2xl font-semibold">
          <EditableCell
            variant="heading"
            required
            value={title}
            label="Meeting title"
            tooltip="Click to rename"
            onSave={async (next) => {
              await fakeSave();
              setTitle(next);
            }}
          />
        </h2>
        <p className="text-sm text-muted-foreground">Tuesday, 10:00 · 45 min</p>
      </div>
    </Wrapper>
  );
}

const ROWS = [
  { id: "d1", name: "Acme renewal", owner: "Asha Rao", amount: "$12,400" },
  { id: "d2", name: "Globex pilot", owner: "Kiran Mehta", amount: "$4,800" },
  { id: "d3", name: "Initech expansion", owner: "Asha Rao", amount: "$31,000" },
];

/** Table cells: `variant="cell"` fills the cell; Enter or Tab saves and moves on (`onNavigate`); the amount sits at the end (`align="end"`). */
export function editableCellTable(): ReactNode {
  const [rows, setRows] = useState(ROWS);
  const [active, setActive] = useState<string | null>(null);
  const cells = rows.flatMap((row) => [`${row.id}:name`, `${row.id}:amount`]);
  const update = (id: string, key: "name" | "amount", next: string) =>
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [key]: next } : row)),
    );
  const cell = (row: (typeof ROWS)[number], key: "name" | "amount") => {
    const cellId = `${row.id}:${key}`;
    return (
      <EditableCell
        variant="cell"
        flush
        align={key === "amount" ? "end" : undefined}
        value={row[key]}
        label={key === "name" ? "Deal" : "Amount"}
        editing={active === cellId}
        onEditingChange={(open) =>
          setActive((current) =>
            open ? cellId : current === cellId ? null : current,
          )
        }
        onNavigate={(direction) => {
          const index = cells.indexOf(cellId);
          const next = cells[index + (direction === "next" ? 1 : -1)];
          setActive(next ?? null);
        }}
        required
        onSave={async (next) => {
          await fakeSave();
          update(row.id, key, next);
        }}
      />
    );
  };
  return (
    <Wrapper className="block">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Deal</TableHead>
            <TableHead>Owner</TableHead>
            <TableHead className="w-32 text-end">Amount</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{cell(row, "name")}</TableCell>
              <TableCell>{row.owner}</TableCell>
              <TableCell>{cell(row, "amount")}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Wrapper>
  );
}

/** Multiline: Enter adds a line, ⌘/Ctrl+Enter or blur saves. */
export function editableCellMultiline(): ReactNode {
  const [notes, setNotes] = useState(
    "Wants a pilot in Q3.\nLegal review pending — follow up Friday.",
  );
  return (
    <Wrapper className="block">
      <div className="mx-auto flex w-full max-w-sm flex-col gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">Notes</span>
        <EditableCell
          flush
          multiline
          value={notes}
          label="Notes"
          editor={{ type: "text", placeholder: "Add notes" }}
          onSave={async (next) => {
            await fakeSave();
            setNotes(next);
          }}
        />
      </div>
    </Wrapper>
  );
}

/** Required: clearing the value restores the previous one with a message. */
export function editableCellRequired(): ReactNode {
  const [name, setName] = useState("Northwind Traders");
  return (
    <Wrapper className="block">
      <div className="mx-auto flex w-full max-w-sm flex-col gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">
          Company (required)
        </span>
        <EditableCell
          flush
          required
          value={name}
          label="Company"
          onSave={async (next) => {
            await fakeSave();
            setName(next);
          }}
        />
        <p className="text-xs text-muted-foreground">
          Clear it and press Enter: the old value comes back.
        </p>
      </div>
    </Wrapper>
  );
}

/** A slow save: the value updates at once; the spinner appears only after 300ms. */
export function editableCellSlow(): ReactNode {
  const [name, setName] = useState("Q3 planning");
  return (
    <Wrapper className="block">
      <div className="mx-auto flex w-full max-w-sm flex-col gap-1.5">
        <span className="text-xs font-medium text-muted-foreground">
          Project (2s save)
        </span>
        <EditableCell
          flush
          value={name}
          label="Project"
          onSave={async (next) => {
            await fakeSave(false, 2000);
            setName(next);
          }}
        />
      </div>
    </Wrapper>
  );
}

/**
 * Parity: toggle edit mode and watch the box readout — the width, height and text position do
 * not change.
 */
export function editableCellParity(): ReactNode {
  const [editing, setEditing] = useState(false);
  const [box, setBox] = useState("");
  const measure = useCallback((node: HTMLSpanElement | null) => {
    if (!node) return;
    const update = () => {
      const rect = node.getBoundingClientRect();
      setBox(`${Math.round(rect.width)} × ${Math.round(rect.height)}px`);
    };
    update();
    new MutationObserver(update).observe(node, {
      subtree: true,
      childList: true,
      attributes: true,
    });
  }, []);
  return (
    <Wrapper className="block">
      <div className="mx-auto flex w-full max-w-md flex-col items-start gap-3 text-sm">
        <EditableCell
          ref={measure}
          value="Quarterly business review"
          label="Title"
          editing={editing}
          onEditingChange={setEditing}
        />
        <div className="flex items-center gap-3">
          <Button
            size="sm"
            variant="outline"
            // Keep focus in the field, so the click toggles instead of blurring it first.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => setEditing((current) => !current)}
          >
            {editing ? "Show view mode" : "Show edit mode"}
          </Button>
          <span className="text-xs text-muted-foreground tabular-nums">
            {editing ? "Edit" : "View"} box: {box}
          </span>
        </div>
      </div>
    </Wrapper>
  );
}

const PEOPLE: Record<string, string> = {
  u_7: "Asha Rao",
  u_9: "Kiran Mehta",
};

/**
 * DS-18: a custom editor whose value is an id. `renderValue` shows the person's name while
 * displaying; the editor still works on the id.
 */
export function editableCellCustomLabel(): ReactNode {
  const [owner, setOwner] = useState("u_7");
  return (
    <Wrapper>
      <EditableCell
        value={owner}
        label="Owner"
        onSave={setOwner}
        renderValue={(id) => PEOPLE[id] ?? id}
        editor={{
          type: "custom",
          render: ({ value, commit, cancel }) => (
            <span className="flex gap-1">
              {Object.entries(PEOPLE).map(([id, name]) => (
                <Button
                  key={id}
                  size="sm"
                  variant={id === value ? "secondary" : "outline"}
                  aria-pressed={id === value}
                  onClick={() => commit(id)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") cancel();
                  }}
                >
                  {name}
                </Button>
              ))}
            </span>
          ),
        }}
      />
    </Wrapper>
  );
}

/** Each editor type in an inline PropertyList: values line up with read-only ones in every state. */
export function editableCellInlineEditors(): ReactNode {
  const [name, setName] = useState("Nova Pendant");
  const [width, setWidth] = useState("1250");
  const [weight, setWeight] = useState("");
  const [finish, setFinish] = useState("black");
  return (
    <Wrapper className="block">
      <div className="mx-auto w-full max-w-xs">
        <PropertyList variant="inline" aria-label="Product specs">
          <PropertyRow>
            <PropertyLabel>SKU</PropertyLabel>
            <PropertyValue>RL-26-104</PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel>Name</PropertyLabel>
            <PropertyValue>
              <EditableCell label="Name" value={name} onSave={setName} />
            </PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel>Width</PropertyLabel>
            <PropertyValue>
              <EditableCell
                label="Width"
                value={width}
                editor={{ type: "number", unit: "mm", min: 0, max: 5000 }}
                onSave={setWidth}
              />
            </PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel>Weight</PropertyLabel>
            <PropertyValue>
              <EditableCell
                label="Weight"
                value={weight}
                editor={{
                  type: "number",
                  unit: "kg",
                  min: 0,
                  step: 0.1,
                  placeholder: "Add weight",
                }}
                onSave={setWeight}
              />
            </PropertyValue>
          </PropertyRow>
          <PropertyRow>
            <PropertyLabel>Finish</PropertyLabel>
            <PropertyValue>
              <EditableCell
                label="Finish"
                value={finish}
                editor={{
                  type: "select",
                  options: [
                    { value: "black", label: "Matt black" },
                    { value: "white", label: "Matt white" },
                    { value: "brass", label: "Brushed brass" },
                  ],
                }}
                onSave={setFinish}
              />
            </PropertyValue>
          </PropertyRow>
        </PropertyList>
      </div>
    </Wrapper>
  );
}

const PRIORITY_OPTIONS = ["urgent", "high", "medium", "low", "none"] as const;
type PreviewPriority = (typeof PRIORITY_OPTIONS)[number];
const priorityName = (p: PreviewPriority) =>
  p === "none" ? "No priority" : p.charAt(0).toUpperCase() + p.slice(1);

/** One whole-cell priority editor: the flag AND the text open the menu. */
function PriorityCell({ task }: { task: string }) {
  const [priority, setPriority] = useState<PreviewPriority>("high");
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <InlineEditTrigger
            aria-label={`Priority: ${priorityName(priority)} — change priority of ${task}`}
          />
        }
      >
        <PriorityIcon priority={priority} size="sm" label="" />
        <span>{priorityName(priority)}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-44">
        {PRIORITY_OPTIONS.map((p) => (
          <DropdownMenuItem key={p} onClick={() => setPriority(p)}>
            <PriorityIcon priority={p} size="sm" label="" />
            {priorityName(p)}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** `readOnlyHint`: a click opens nothing; a double-click or Enter does. */
export function editableCellReadOnlyHint(): ReactNode {
  const [value, setValue] = useState("Matched to the price list");
  return (
    <Wrapper>
      <EditableCell value={value} label="Note" onSave={setValue} readOnlyHint />
    </Wrapper>
  );
}

/**
 * Whole-cell inline editing in a list: priority (an app menu behind `InlineEditTrigger`) and due
 * (the `date` editor) both open from anywhere in the cell, with no border until hover.
 */
export function editableCellWholeCell(): ReactNode {
  const [due, setDue] = useState("2026-10-14");
  return (
    <Wrapper className="block">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Task</TableHead>
            <TableHead className="w-36">Priority</TableHead>
            <TableHead className="w-40">Due</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Send the lighting schedule</TableCell>
            <TableCell>
              <PriorityCell task="Send the lighting schedule" />
            </TableCell>
            <TableCell>
              <EditableCell
                variant="cell"
                flush
                label="Due date"
                value={due}
                onSave={(next) => fakeSave().then(() => setDue(next))}
                editor={{ type: "date", placeholder: "Set due date" }}
              />
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </Wrapper>
  );
}
