// @vegastack status-group-editor@0.182.1 sha256-RUay5z8Ph71fJT6eDu2O1tnJobvAGUQKL2Vr+Qb17JA=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Plus } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { addRowButtonProps } from "@/lib/add-row";
import { Button } from "@/components/ui/button";
import type { ChipHue } from "@/components/ui/chip";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  OptionListEditor,
  type OptionListEditorLabels,
  type OptionListMenuItem,
  type OptionListOption,
} from "@/components/ui/option-list-editor";
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from "@/components/ui/responsive-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  WorkflowIcon,
  type StatusGroup,
  type StatusSemanticKey,
} from "@/components/ui/workflow-icon";

/* ---
`StatusGroupEditor` edits a record kind's statuses in their fixed groups. Each group is a card
with equal inline padding: its name, "Add status", and its statuses as an `OptionListEditor` page
list (glyph, name, hint, usage, ⋯). The grip takes no space: it hangs in the card's start padding,
showing on hover or focus, so every status glyph sits on the group name's left edge. A row's hint
says once what the status is for: "Default on create" for each binding that points at it,
"Reserved" in a `single` group, the semantic key's role when nothing else says it (its word, or
"System" when the name already says it), then the host's own `note`; never a pill beside the name. Statuses are renamed, recoloured, moved within their group and deleted; they are never
deactivated or merged. A group keeps at least one status (its last one's Delete is disabled); a
`single` group (Triage) holds exactly one: no Add, no Delete. "Defaults" binds the list's moments
(create, start, review, complete, cancel) to a status: a panel beside the groups when the editor is
42rem wide or more (a card like the groups), under them when it is narrower. Its labels sit in a
column as wide as the longest, so none wraps; the pickers take the rest.

`StatusDeleteDialog` is the delete step: where the status's records move (same group) and, for each
binding that points at it, the status that takes its place.

The DS holds no data: the groups, bindings, counts and every word that names a kind come from the
host.
--- */

/** A moment a list binds to one of its statuses. */
export type StatusBindingKey =
  "create" | "start" | "review" | "complete" | "cancel";

/** One group of statuses. */
export interface StatusGroupEditorGroup {
  /** The group. */
  key: StatusGroup;
  /** Its name, as the host words it. */
  label: string;
  /**
   * A muted few words after the name saying what the group does ("Exactly one status", "Closes
   * the task").
   * @default undefined
   */
  caption?: string;
  /** Its statuses, in order. `semanticKey` refines the glyph (`in_review`, `duplicate`, `paused`). */
  statuses: readonly OptionListOption[];
  /**
   * The group holds exactly one status (Triage): no Add, no Delete; its row is tagged "Reserved".
   * @default false
   */
  single?: boolean;
}

/** One default binding. */
export interface StatusGroupEditorBinding {
  /** The moment. */
  key: StatusBindingKey;
  /** Its words ("On create"). */
  label: string;
  /** The bound status's id. */
  value: string | null;
  /** The statuses it can bind to. */
  options: readonly { id: string; label: string }[];
}

/** The words the editor shows. */
export interface StatusGroupEditorLabels {
  /** A group's add button. @default "Add status" */
  add: string;
  /** The bindings heading. @default "Defaults" */
  defaults: string;
  /** A binding picker's placeholder. @default "None" */
  none: string;
  /** A bound status's tag, by its moment. @default (key) => `Default on ${key}` */
  boundTag: (key: StatusBindingKey) => string;
  /** A `single` group's status's tag. @default "Reserved" */
  reserved: string;
  /** A semantic-key status's tag when its name already says its role. @default "System" */
  system: string;
}

const DEFAULT_LABELS: StatusGroupEditorLabels = {
  add: "Add status",
  defaults: "Defaults",
  none: "None",
  boundTag: (key) => `Default on ${key}`,
  reserved: "Reserved",
  system: "System",
};

/** Props accepted by `StatusGroupEditor`. */
export interface StatusGroupEditorProps {
  /** The groups, in order, each with its statuses. */
  groups: readonly StatusGroupEditorGroup[];
  /**
   * The list's default bindings: beside the groups when there is room, else under them.
   * @default undefined
   */
  bindings?: readonly StatusGroupEditorBinding[];
  /**
   * A binding was changed.
   * @default undefined
   */
  onBindingChange?: (key: StatusBindingKey, id: string) => void;
  /** Add a status to a group (the host appends an unnamed one; its name field opens). */
  onAdd: (group: StatusGroup) => void;
  /** A group's statuses after every edit (`OptionListEditor`'s `onChange`). */
  onChange: (group: StatusGroup, statuses: OptionListOption[]) => void;
  /** A group's statuses when an edit is done: renamed, recoloured, moved. */
  onCommit: (group: StatusGroup, statuses: OptionListOption[]) => void;
  /** Delete a status: the host opens `StatusDeleteDialog`. */
  onStatusDelete: (id: string) => void;
  /**
   * Stages: each row keeps its group glyph and shows its colour as an outlined swatch with a
   * chevron before the usage.
   * @default false
   */
  hues?: boolean;
  /**
   * The words for semantic keys (`in_review` → "In review", `won` → "Won"), said in a row's hint
   * when no binding already says its role.
   * @default undefined
   */
  semanticKeyLabels?: Record<string, string>;
  /**
   * The statuses are loading.
   * @default false
   */
  loading?: boolean;
  /**
   * Read only.
   * @default false
   */
  disabled?: boolean;
  /**
   * The words shown, in part or whole.
   * @default English
   */
  labels?: Partial<StatusGroupEditorLabels>;
  /**
   * The rows' words (Rename, Colour, Delete, the name field, the colour and actions buttons), as
   * `OptionListEditor`'s `labels`.
   * @default English
   */
  rowLabels?: Partial<OptionListEditorLabels>;
}

const STATUS_MENU: readonly OptionListMenuItem[] = [
  "rename",
  "colour",
  "delete",
];
const SINGLE_MENU: readonly OptionListMenuItem[] = ["rename", "colour"];

/**
 * `StatusGroupEditor` — a record kind's statuses in their fixed groups, each a box with Add status
 * and a reorderable list, and the default bindings under them.
 *
 * @example
 * <StatusGroupEditor
 *   groups={groups}
 *   bindings={bindings}
 *   semanticKeyLabels={{ in_review: "In review", duplicate: "Duplicate" }}
 *   onAdd={addStatus}
 *   onChange={setStatuses}
 *   onCommit={saveStatuses}
 *   onStatusDelete={askDelete}
 *   onBindingChange={bind}
 * />
 */
export function StatusGroupEditor({
  groups,
  bindings,
  onBindingChange,
  onAdd,
  onChange,
  onCommit,
  onStatusDelete,
  hues = false,
  semanticKeyLabels,
  loading = false,
  disabled = false,
  labels: labelsProp,
  rowLabels,
}: StatusGroupEditorProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const uid = React.useId();
  // Each status's group, so a binding picker can draw its glyph.
  const statusById = new Map(
    groups.flatMap((group) =>
      group.statuses.map(
        (status, index) =>
          [
            status.id,
            {
              group: group.key,
              status,
              index,
              count: group.statuses.length,
            },
          ] as const,
      ),
    ),
  );
  const glyphOf = (id: string | null) => {
    const found = id ? statusById.get(id) : undefined;
    return found ? (
      <WorkflowIcon
        group={found.group}
        index={found.index}
        count={found.count}
        semanticKey={found.status.semanticKey as StatusSemanticKey}
        hue={hues ? undefined : found.status.hue}
        size="sm"
        label=""
      />
    ) : null;
  };
  const tagsOf = (
    group: StatusGroupEditorGroup,
    status: OptionListOption,
  ): React.ReactNode => {
    const bound = (bindings ?? [])
      .filter((binding) => binding.value === status.id)
      .map((binding) => labels.boundTag(binding.key));
    // A semantic key marks a system role: said once, by its binding when one points here, else
    // by its word ("System" when the name already is that word). Never a pill.
    const word = status.semanticKey
      ? semanticKeyLabels?.[status.semanticKey]
      : undefined;
    const role =
      word == null || bound.length > 0
        ? []
        : [
            word.trim().toLocaleLowerCase() ===
            status.label.trim().toLocaleLowerCase()
              ? labels.system
              : word,
          ];
    const tags = [
      ...bound,
      ...role,
      ...(group.single ? [labels.reserved] : []),
    ];
    if (tags.length === 0) return status.note;
    if (status.note == null) return tags.join(" · ");
    return (
      <>
        {tags.join(" · ")} · {status.note}
      </>
    );
  };
  const hasBindings = Boolean(bindings && bindings.length > 0);
  if (loading && groups.length === 0)
    return (
      <div
        data-slot="status-group-editor"
        aria-busy="true"
        className="flex flex-col gap-4"
      >
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-28 rounded-card" />
        ))}
      </div>
    );
  return (
    <div
      data-slot="status-group-editor"
      data-disabled={disabled ? "" : undefined}
      className="@container/status-group-editor"
    >
      <div
        className={cn(
          "flex flex-col gap-6",
          hasBindings &&
            // Defaults sit beside the groups from 42rem, below them under it.
            "@2xl/status-group-editor:grid @2xl/status-group-editor:grid-cols-[minmax(0,1fr)_minmax(15rem,18rem)] @2xl/status-group-editor:items-start @2xl/status-group-editor:gap-3",
        )}
      >
        <div className="flex min-w-0 flex-col gap-3">
          {groups.map((group) => {
            const headingId = `${uid}-${group.key}`;
            return (
              <section
                key={group.key}
                aria-labelledby={headingId}
                data-slot="status-group-editor-group"
                data-group={group.key}
                data-surface=""
                // One inline padding on both sides: the rows' colour button and ⋯ sit the same
                // distance from each edge, and the grip hangs in the start padding (no column).
                className="flex flex-col gap-1 rounded-card bg-card px-3 py-2"
              >
                {/* The name starts on the status glyphs' edge (inside their colour buttons); Add
                    status ends where the rows' ⋯ does. */}
                <div className="flex min-h-8 items-center justify-between gap-2 ps-3 pe-1">
                  <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
                    <h3
                      id={headingId}
                      className="min-w-0 text-sm font-semibold"
                    >
                      {group.label}
                    </h3>
                    {group.caption ? (
                      <span
                        data-slot="status-group-caption"
                        className="text-xs text-muted-foreground"
                      >
                        {group.caption}
                      </span>
                    ) : null}
                  </div>
                  {group.single || disabled ? null : (
                    <Button
                      type="button"
                      {...addRowButtonProps}
                      aria-label={`${labels.add} · ${group.label}`}
                      onClick={() => onAdd(group.key)}
                    >
                      <Plus aria-hidden />
                      {labels.add}
                    </Button>
                  )}
                </div>
                <OptionListEditor
                  variant="page"
                  reorderable={!group.single}
                  // The grip hangs in the card's padding, so every group's glyphs share one edge.
                  handle="hover"
                  minOne
                  addable={false}
                  loading={loading}
                  disabled={disabled}
                  options={group.statuses.map((status) => ({
                    ...status,
                    note: tagsOf(group, status),
                  }))}
                  menuItems={group.single ? SINGLE_MENU : STATUS_MENU}
                  labels={{ ...rowLabels, list: group.label }}
                  colourAt={hues ? "end" : "marker"}
                  marker={(status) => (
                    <WorkflowIcon
                      group={group.key}
                      // An ordered group fills by place, so adding a status recomputes every fill.
                      index={group.statuses.findIndex(
                        (s) => s.id === status.id,
                      )}
                      count={group.statuses.length}
                      semanticKey={status.semanticKey as StatusSemanticKey}
                      // Stages: the glyph says the group; the swatch carries the stage's hue.
                      hue={hues ? undefined : status.hue}
                      size="sm"
                      label=""
                    />
                  )}
                  // The tags are drawn here; the host's statuses keep their own `note`.
                  onChange={(statuses) =>
                    onChange(group.key, restoreNotes(statuses, group.statuses))
                  }
                  onCommit={(statuses) =>
                    onCommit(group.key, restoreNotes(statuses, group.statuses))
                  }
                  onOptionAction={(id, action) => {
                    if (action === "delete") onStatusDelete(id);
                  }}
                />
              </section>
            );
          })}
        </div>
        {hasBindings ? (
          <section
            aria-labelledby={`${uid}-defaults`}
            data-slot="status-group-editor-defaults"
            data-surface=""
            // The same card as a group (its padding too): words start on the groups' glyph edge,
            // the pickers end where their ⋯ do. Labels take a column as wide as the longest
            // (never wrapping); the pickers take the rest.
            className="grid grid-cols-[minmax(4rem,max-content)_minmax(0,1fr)] gap-x-3 gap-y-1 rounded-card bg-card px-3 py-2 @2xl/status-group-editor:sticky @2xl/status-group-editor:top-4"
          >
            <h3
              id={`${uid}-defaults`}
              className="col-span-2 flex min-h-8 items-center ps-3 pe-1 text-sm font-semibold"
            >
              {labels.defaults}
            </h3>
            {bindings!.map((binding) => {
              const id = `${uid}-binding-${binding.key}`;
              return (
                <div
                  key={binding.key}
                  data-slot="status-group-editor-binding"
                  className="col-span-2 grid min-h-10 grid-cols-subgrid items-center py-1 ps-3 pe-1"
                >
                  <span
                    id={id}
                    className="text-sm whitespace-nowrap text-muted-foreground"
                  >
                    {binding.label}
                  </span>
                  <Select
                    items={binding.options.map((o) => ({
                      value: o.id,
                      label: o.label,
                    }))}
                    value={binding.value}
                    disabled={disabled}
                    onValueChange={(value) => {
                      if (value)
                        onBindingChange?.(binding.key, value as string);
                    }}
                  >
                    <SelectTrigger
                      aria-labelledby={id}
                      className="w-full min-w-0"
                    >
                      {glyphOf(binding.value)}
                      <SelectValue placeholder={labels.none} />
                    </SelectTrigger>
                    <SelectContent>
                      {binding.options.map((o) => (
                        <SelectItem key={o.id} value={o.id}>
                          {glyphOf(o.id)}
                          <span className="min-w-0 truncate">{o.label}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              );
            })}
          </section>
        ) : null}
      </div>
    </div>
  );
}

/** Puts back the host's own `note` on each status (the editor drew its tags in its place). */
function restoreNotes(
  statuses: OptionListOption[],
  original: readonly OptionListOption[],
): OptionListOption[] {
  const notes = new Map(original.map((status) => [status.id, status.note]));
  return statuses.map((status) => ({ ...status, note: notes.get(status.id) }));
}

/** A status a delete can move records to, or rebind to. */
export interface StatusDeleteDialogTarget {
  /** Stable id. */
  id: string;
  /** Its name. */
  label: string;
  /** Its hue. @default undefined */
  hue?: ChipHue;
  /** Its semantic key. @default undefined */
  semanticKey?: StatusSemanticKey;
}

/** One binding that points at the status being deleted. */
export interface StatusDeleteDialogRebind {
  /** The binding's key. */
  key: string;
  /** Its words ("On complete"). */
  label: string;
  /** The statuses that can take its place. */
  options: readonly { id: string; label: string }[];
}

/** The words the dialog shows. */
export interface StatusDeleteDialogLabels {
  /** The title. @default (name) => `Delete ${name}` */
  title: (name: string) => string;
  /** The move picker's label. @default "Move to" */
  moveTo: string;
  /** A picker's placeholder. @default "Pick a status" */
  placeholder: string;
  /** The cancel button. @default "Cancel" */
  cancel: string;
  /** The delete button, from the records moved. @default (n) => n ? `Delete and move ${n}` : "Delete" */
  submit: (count: number) => string;
}

const DELETE_LABELS: StatusDeleteDialogLabels = {
  title: (name) => `Delete ${name}`,
  moveTo: "Move to",
  placeholder: "Pick a status",
  cancel: "Cancel",
  submit: (count) => (count === 0 ? "Delete" : `Delete and move ${count}`),
};

/** Props accepted by `StatusDeleteDialog`. */
export interface StatusDeleteDialogProps {
  /** Whether the dialog is open. */
  open: boolean;
  /** Open state callback. */
  onOpenChange: (open: boolean) => void;
  /** The status being deleted. */
  status: { label: string; group: StatusGroup };
  /** How many records hold it. */
  count: number;
  /** Where they can move: the same group's other statuses. */
  targets: readonly StatusDeleteDialogTarget[];
  /**
   * One entry per binding that points at this status; each needs a new status.
   * @default undefined
   */
  rebind?: readonly StatusDeleteDialogRebind[];
  /** Delete: `moveTo` is null when no record holds it; `rebind` covers every entry. */
  onDelete: (input: {
    moveTo: string | null;
    rebind: Record<string, string>;
  }) => void;
  /**
   * The delete is running.
   * @default false
   */
  pending?: boolean;
  /**
   * Why the last delete failed.
   * @default undefined
   */
  error?: string;
  /**
   * The words shown, in part or whole.
   * @default English
   */
  labels?: Partial<StatusDeleteDialogLabels>;
}

/**
 * `StatusDeleteDialog` — delete a custom status: where its records move (same group) and which
 * status takes each binding it held. Confirm stays disabled until every shown picker has a value.
 *
 * @example
 * <StatusDeleteDialog
 *   open={open}
 *   onOpenChange={setOpen}
 *   status={{ label: "Waiting", group: "started" }}
 *   count={4}
 *   targets={[{ id: "s1", label: "In progress" }]}
 *   onDelete={({ moveTo, rebind }) => remove(id, moveTo, rebind)}
 * />
 */
export function StatusDeleteDialog({
  open,
  onOpenChange,
  status,
  count,
  targets,
  rebind = [],
  onDelete,
  pending = false,
  error,
  labels: labelsProp,
}: StatusDeleteDialogProps) {
  const labels = { ...DELETE_LABELS, ...labelsProp };
  const [moveTo, setMoveTo] = React.useState<string | null>(null);
  const [bound, setBound] = React.useState<Record<string, string>>({});
  React.useEffect(() => {
    if (open) return;
    setMoveTo(null);
    setBound({});
  }, [open]);
  const ready =
    (count === 0 || moveTo !== null) &&
    rebind.every((entry) => bound[entry.key] != null);
  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent size="sm" data-slot="status-delete-dialog">
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>
            {labels.title(status.label)}
          </ResponsiveDialogTitle>
        </ResponsiveDialogHeader>
        <ResponsiveDialogBody className="flex flex-col gap-4">
          {count > 0 ? (
            <Field>
              <FieldLabel>{labels.moveTo}</FieldLabel>
              <Select
                items={targets.map((t) => ({ value: t.id, label: t.label }))}
                value={moveTo}
                disabled={pending}
                onValueChange={(value) => setMoveTo((value as string) ?? null)}
              >
                <SelectTrigger aria-label={labels.moveTo} className="w-full">
                  <SelectValue placeholder={labels.placeholder} />
                </SelectTrigger>
                <SelectContent>
                  {targets.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      <WorkflowIcon
                        group={status.group}
                        semanticKey={t.semanticKey}
                        hue={t.hue}
                        size="sm"
                        label=""
                      />
                      <span className="min-w-0 truncate">{t.label}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          ) : null}
          {rebind.map((entry) => (
            <Field key={entry.key}>
              <FieldLabel>{entry.label}</FieldLabel>
              <Select
                items={entry.options.map((o) => ({
                  value: o.id,
                  label: o.label,
                }))}
                value={bound[entry.key] ?? null}
                disabled={pending}
                onValueChange={(value) => {
                  if (value)
                    setBound((prev) => ({
                      ...prev,
                      [entry.key]: value as string,
                    }));
                }}
              >
                <SelectTrigger aria-label={entry.label} className="w-full">
                  <SelectValue placeholder={labels.placeholder} />
                </SelectTrigger>
                <SelectContent>
                  {entry.options.map((o) => (
                    <SelectItem key={o.id} value={o.id}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          ))}
          {error ? (
            <Alert variant="destructive" data-slot="status-delete-dialog-error">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}
        </ResponsiveDialogBody>
        <ResponsiveDialogFooter>
          <Button
            type="button"
            variant="ghost"
            disabled={pending}
            onClick={() => onOpenChange(false)}
          >
            {labels.cancel}
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={!ready || pending}
            onClick={() =>
              onDelete({ moveTo: count > 0 ? moveTo : null, rebind: bound })
            }
          >
            {labels.submit(count)}
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
