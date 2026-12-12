// @vegastack option-merge-dialog@0.155.0 sha256-JsA+K6jENBRkQ4Le8gAQN0paN9c6w9J1pH9KS/JTqlU=

"use client";

import * as React from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { ChipHue } from "@/components/ui/chip";
import { Field, FieldLabel } from "@/components/ui/field";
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
import { StageDot } from "@/components/ui/stage-dot";

/** An option, as the merge dialog names it. */
export interface OptionMergeDialogOption {
  /** Stable id. */
  id: string;
  /** Its name. */
  label: string;
  /** Its hue. @default undefined — neutral */
  hue?: ChipHue;
}

/** The words the dialog shows. */
export interface OptionMergeDialogLabels {
  /** The title, from the merged option's name. @default (name) => `Merge ${name}` */
  title: (name: string) => string;
  /** The target picker's label. @default "Merge into" */
  target: string;
  /** The target picker's placeholder. @default "Pick an option" */
  placeholder: string;
  /** A move row, from its kind and count. @default (label, count) => `${label} · ${count}` */
  move: (label: string, count: number) => string;
  /** The cancel button. @default "Cancel" */
  cancel: string;
  /** The merge button, from the records moved (0: nothing to move). @default (n) => n ? `Merge ${n} records` : "Merge" */
  submit: (total: number) => string;
}

const DEFAULT_LABELS: OptionMergeDialogLabels = {
  title: (name) => `Merge ${name}`,
  target: "Merge into",
  placeholder: "Pick an option",
  move: (label, count) => `${label} · ${count}`,
  cancel: "Cancel",
  submit: (total) =>
    total === 0
      ? "Merge"
      : `Merge ${total} ${total === 1 ? "record" : "records"}`,
};

/** Props accepted by `OptionMergeDialog`. */
export interface OptionMergeDialogProps {
  /** Whether the dialog is open. */
  open: boolean;
  /** Open state callback (Cancel, Escape, the backdrop). */
  onOpenChange: (open: boolean) => void;
  /** The option being merged away. */
  option: { label: string; hue?: ChipHue };
  /** The options it can merge into: the same list's selectable and inactive ones, without it. */
  targets: readonly OptionMergeDialogOption[];
  /** What moves, per kind of record, worded by the host (`{ label: "Companies", count: 62 }`). */
  moves: readonly { label: string; count: number }[];
  /** Merge into the chosen option. */
  onMerge: (targetId: string) => void;
  /**
   * The merge is running: the buttons are disabled.
   * @default false
   */
  pending?: boolean;
  /**
   * Why the last merge failed, shown above the footer.
   * @default undefined
   */
  error?: string;
  /**
   * The words shown, in part or whole.
   * @default English
   */
  labels?: Partial<OptionMergeDialogLabels>;
}

/**
 * `OptionMergeDialog` — merge one option into another of the same list: pick the target, see what
 * moves per kind of record, confirm. A dialog on wide screens, a bottom sheet on phones
 * (`ResponsiveDialog`). It holds only the picked target; the host runs the merge.
 *
 * @example
 * <OptionMergeDialog
 *   open={open}
 *   onOpenChange={setOpen}
 *   option={{ label: "Enquiry", hue: "gray" }}
 *   targets={others}
 *   moves={[{ label: "Deals", count: 12 }]}
 *   onMerge={(targetId) => merge(option.id, targetId)}
 * />
 */
export function OptionMergeDialog({
  open,
  onOpenChange,
  option,
  targets,
  moves,
  onMerge,
  pending = false,
  error,
  labels: labelsProp,
}: OptionMergeDialogProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const [target, setTarget] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (!open) setTarget(null);
  }, [open]);
  const total = moves.reduce((sum, move) => sum + move.count, 0);
  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent size="sm" data-slot="option-merge-dialog">
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle>
            {labels.title(option.label)}
          </ResponsiveDialogTitle>
        </ResponsiveDialogHeader>
        <ResponsiveDialogBody className="flex flex-col gap-4">
          <Field>
            <FieldLabel>{labels.target}</FieldLabel>
            <Select
              items={targets.map((t) => ({ value: t.id, label: t.label }))}
              value={target}
              onValueChange={(value) => setTarget((value as string) ?? null)}
              disabled={pending}
            >
              <SelectTrigger
                aria-label={labels.target}
                data-slot="option-merge-dialog-target"
                className="w-full"
              >
                <SelectValue placeholder={labels.placeholder} />
              </SelectTrigger>
              <SelectContent>
                {targets.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    <StageDot hue={t.hue ?? "neutral"} />
                    <span className="min-w-0 truncate">{t.label}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          {target && moves.length > 0 ? (
            <ul
              data-slot="option-merge-dialog-moves"
              className="flex flex-col gap-1 rounded-block border border-border p-3 text-sm"
            >
              {moves.map((move) => (
                <li key={move.label} className="tabular-nums">
                  {labels.move(move.label, move.count)}
                </li>
              ))}
            </ul>
          ) : null}
          {error ? (
            <Alert variant="destructive" data-slot="option-merge-dialog-error">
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
            disabled={!target || pending}
            onClick={() => target && onMerge(target)}
          >
            {labels.submit(total)}
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
