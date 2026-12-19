"use client";

import { useState, type ReactNode } from "react";
import {
  CornerDownRight,
  Flag,
  Mail,
  Phone,
  RefreshCw,
  SquareCheck,
} from "lucide-react";
import { Wrapper } from "./wrapper";
import {
  ConfirmBox,
  ConfirmRow,
  ConfirmStrip,
  type ConfirmRowChange,
  type ConfirmRowState,
  type ConfirmStripRow,
} from "@/components/ui/confirm-row";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StageDot } from "@/components/ui/stage-dot";
import { stageColor, type StageInput } from "@/lib/stage-color";
import { WorkflowIcon } from "@/components/ui/workflow-icon";

/** The pipeline the deal rows move through: "Won" takes the `stage-won` green, as in every grid and list (R17). */
const STAGES: StageInput[] = [
  { name: "Proposal" },
  { name: "Won", outcome: "won" },
];
const WON = stageColor("Won", { stages: STAGES }).hue;

const noop = () => {};

/** A proposed change: Dismiss and Confirm, the source after the title and its quote under it. */
export function confirmRow(): ReactNode {
  const [state, setState] = useState<ConfirmRowState>("pending");
  const [pending, setPending] = useState<"confirm" | "dismiss">();
  const act = (kind: "confirm" | "dismiss") => {
    setPending(kind);
    setTimeout(() => {
      setPending(undefined);
      setState(kind === "confirm" ? "confirmed" : "dismissed");
    }, 700);
  };
  return (
    <Wrapper className="block">
      <ConfirmRow
        className="w-full max-w-xl"
        icon={<StageDot hue={WON} />}
        title="ABC Lighting"
        change={{ field: "Stage", before: "Proposal", after: "Won" }}
        source={{
          label: "Call with Vikram",
          quote: "We're going ahead with the order.",
        }}
        state={state}
        pending={pending}
        onConfirm={() => act("confirm")}
        onDismiss={() => act("dismiss")}
        onUndo={() => setState("pending")}
        onOpen={noop}
      />
    </Wrapper>
  );
}

/** Every state of a row. */
export function confirmRowStates(): ReactNode {
  const base = {
    icon: <Phone />,
    title: "Vikram Rao",
    change: { field: "Phone", after: "98765 43210" },
    source: { label: "Business card" },
    onConfirm: noop,
    onDismiss: noop,
    onUndo: noop,
    onOpen: noop,
  };
  return (
    <Wrapper className="block">
      <div className="flex w-full max-w-xl flex-col">
        <ConfirmRow {...base} state="pending" />
        <ConfirmRow {...base} state="confirmed" />
        <ConfirmRow {...base} state="dismissed" />
        <ConfirmRow
          {...base}
          state="changed"
          note="The number was edited since: 98765 43211."
        />
        <ConfirmRow {...base} state="gone" note="Vikram Rao was deleted." />
        <ConfirmRow {...base} state="superseded" />
        <ConfirmRow {...base} state="already" />
        <ConfirmRow {...base} state="pending" pending="confirm" />
      </div>
    </Wrapper>
  );
}

const ROWS: ConfirmStripRow[] = [
  {
    id: "stage",
    icon: <StageDot hue={WON} />,
    title: "ABC Lighting",
    change: { field: "Stage", before: "Proposal", after: "Won" },
    source: {
      label: "Call with Vikram",
      quote: "We're going ahead with the order.",
    },
    onConfirm: noop,
    onDismiss: noop,
    onOpen: noop,
  },
  {
    id: "task",
    icon: <WorkflowIcon group="unstarted" size="sm" label="" />,
    title: "Send samples of the 24 W downlight",
    source: { label: "Call with Vikram" },
    onConfirm: noop,
    onDismiss: noop,
    onOpen: noop,
  },
  {
    id: "email",
    icon: <Mail />,
    title: "Vikram Rao",
    change: { field: "Email", after: "vikram@abclighting.in" },
    source: { label: "Email of 3 Dec" },
    onConfirm: noop,
    onDismiss: noop,
    onOpen: noop,
  },
];

/** The strip: "3 to confirm" over the rows. */
export function confirmRowStrip(): ReactNode {
  return (
    <Wrapper className="block">
      <ConfirmStrip className="w-full max-w-xl" rows={ROWS} />
    </Wrapper>
  );
}

/** Read-only for someone who may not confirm: "2 waiting", no buttons. */
export function confirmRowStripReadOnly(): ReactNode {
  return (
    <Wrapper className="block">
      <ConfirmStrip
        className="w-full max-w-xl"
        rows={ROWS.slice(0, 2)}
        readOnly
      />
    </Wrapper>
  );
}

/** Loading and failed. */
export function confirmRowStripStates(): ReactNode {
  return (
    <Wrapper className="block">
      <div className="flex w-full max-w-xl flex-col gap-3">
        <ConfirmStrip loading />
        <ConfirmStrip error onRetry={noop} />
      </div>
    </Wrapper>
  );
}

/** Several change lines: a cleared value reads "→ none"; each × drops its line. */
export function confirmRowChanges(): ReactNode {
  const [changes, setChanges] = useState<ConfirmRowChange[]>([
    { field: "Due", before: "Mon 7 Dec", after: "Fri 11 Dec" },
    { field: "Assignee", before: "Ravi", after: "Anika" },
    { field: "Status", before: "In review", after: "Done" },
    { field: "Blocked by", after: "Wire the track" },
    { field: "Place", before: "Showroom refit" },
  ]);
  const drop = (field: string) =>
    setChanges((lines) => lines.filter((line) => line.field !== field));
  return (
    <Wrapper className="block">
      <ConfirmRow
        className="w-full max-w-xl"
        icon={<RefreshCw />}
        title="Fix the showroom lights"
        source={{ label: "Call with Vikram" }}
        changes={changes.map((line) => ({
          ...line,
          onRemove: () => drop(line.field),
        }))}
        onConfirm={noop}
        onDismiss={noop}
        onOpen={noop}
      />
    </Wrapper>
  );
}

const PEOPLE = ["Ravi", "Anika", "Vikram"];
const DUES = ["Thu 10 Dec", "Fri 11 Dec", "Mon 14 Dec"];

function MetaPicker({
  field,
  value,
  options,
  onPick,
}: {
  field: string;
  value: string;
  options: string[];
  onPick: (value: string) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="xs"
            className="-mx-1.5 text-foreground"
            aria-label={`${field}: ${value}`}
          />
        }
      >
        {value}
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next) => onPick(String(next))}
        >
          {options.map((option) => (
            <DropdownMenuRadioItem key={option} value={option}>
              {option}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** A meta line of one-click fields the host owns; read-only, the same values as text. */
export function confirmRowMeta(): ReactNode {
  const [who, setWho] = useState("Ravi");
  const [due, setDue] = useState("Fri 11 Dec");
  const meta = ({ readOnly }: { readOnly: boolean }) => (
    <>
      <span className="flex items-center gap-1">
        {readOnly ? (
          <span className="text-foreground">{who}</span>
        ) : (
          <MetaPicker
            field="Assignee"
            value={who}
            options={PEOPLE}
            onPick={setWho}
          />
        )}
        <span>from &ldquo;Ravi can take it&rdquo;</span>
      </span>
      <span className="flex items-center gap-1">
        {readOnly ? (
          <span className="text-foreground">{due}</span>
        ) : (
          <MetaPicker
            field="Due date"
            value={due}
            options={DUES}
            onPick={setDue}
          />
        )}
        <span>from &ldquo;end of this week&rdquo;</span>
      </span>
    </>
  );
  return (
    <Wrapper className="block">
      <div className="flex w-full max-w-xl flex-col">
        <ConfirmRow
          icon={<SquareCheck />}
          title="Send samples of the 24 W downlight"
          meta={meta}
          onConfirm={noop}
          onDismiss={noop}
          onOpen={noop}
        />
        <ConfirmRow
          icon={<SquareCheck />}
          title="Send samples of the 24 W downlight"
          meta={meta}
          readOnly
        />
      </div>
    </Wrapper>
  );
}

/** Ticked rows: the strip offers "Confirm selected (n)". */
export function confirmRowSelection(): ReactNode {
  const [ticked, setTicked] = useState<string[]>(["task"]);
  const rows = ROWS.map((row) => ({
    ...row,
    checked: ticked.includes(row.id),
    onCheckedChange: (checked: boolean) =>
      setTicked((ids) =>
        checked ? [...ids, row.id] : ids.filter((id) => id !== row.id),
      ),
  }));
  return (
    <Wrapper className="block">
      <ConfirmStrip
        className="w-full max-w-xl"
        rows={rows}
        onConfirmSelected={() => setTicked([])}
      />
    </Wrapper>
  );
}

/** From md up on a mouse, Dismiss and Confirm show on hover or focus; on a phone, always. */
export function confirmRowHoverActions(): ReactNode {
  return (
    <Wrapper className="block">
      <div className="flex w-full max-w-xl flex-col">
        {ROWS.map(({ id, ...row }) => (
          <ConfirmRow key={id} {...row} actionsOnHover />
        ))}
      </div>
    </Wrapper>
  );
}

/** A new project in a box: its own row confirms it all; its rows inside, a subtask indented. */
export function confirmRowBox(): ReactNode {
  return (
    <Wrapper className="block">
      <div className="flex w-full max-w-xl flex-col gap-3">
        <ConfirmBox
          icon={<Flag />}
          title="Showroom refit"
          source={{ label: "Call with Vikram" }}
          meta={<span>Owner Ravi · Space Sales</span>}
          confirmLabel="Create project and 2 tasks"
          onConfirm={noop}
          onDismiss={noop}
          onOpen={noop}
        >
          <ConfirmRow
            icon={<SquareCheck />}
            title="Order the track lights"
            onDismiss={noop}
            onOpen={noop}
          />
          <ConfirmRow
            depth={1}
            icon={<CornerDownRight />}
            title="Get three quotes"
            onDismiss={noop}
            onOpen={noop}
          />
        </ConfirmBox>
        <ConfirmStrip
          rows={[
            {
              id: "milestone",
              icon: <Flag />,
              title: "Handover",
              confirmLabel: "Create milestone and 1 task",
              onConfirm: noop,
              onDismiss: noop,
              rows: [
                {
                  id: "snag",
                  icon: <SquareCheck />,
                  title: "Walk the snag list",
                  onDismiss: noop,
                },
              ],
            },
            ROWS[2]!,
          ]}
        />
      </div>
    </Wrapper>
  );
}
