// @vegastack scan-review@0.183.0 sha256-s16HHPAiPszrCvhSBTFfFRgIVt8l+dKoNOL0CAcfF68=

"use client";

import * as React from "react";
import { ArrowRight, TriangleAlert, X } from "lucide-react";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { Skeleton } from "@/components/ui/skeleton";

/* ------------------------------------------------------------------------------------------------
 * ScanReview — one scanned business card, reviewed before it becomes a contact (decision 47): the
 * photo, the fields read from it with "Check this" on anything unsure, the duplicate line when it
 * looks like someone already in Sales (Update {name} or Add as new, with what would change), and
 * Save or Discard. The same part serves the Inbox's "{n} cards to finish", the web scan dialog and
 * (as `AppScanReview`) the phone sheet. It holds no data of its own: the host owns the fields, the
 * match and the save.
 * ----------------------------------------------------------------------------------------------*/

/** One field read from the card. */
export interface ScanReviewField {
  /** The field's key, as `onFieldChange` and `onSave` name it. */
  key: string;
  /** Its label ("Name", "Phone"). */
  label: string;
  /** What was read, or what the reader typed since. */
  value: string;
  /** Hard to read: the row is marked and says "Check this". @default false */
  uncertain?: boolean;
  /** The server refused the value: said under it, and the field is invalid. @default undefined */
  error?: string;
}

/** One field an Update would change on the matched contact. */
export interface ScanReviewChange {
  /** The field's label. */
  label: string;
  /** What the contact holds now; none when the field is new. @default undefined */
  before?: string;
  /** What the card says. */
  after: string;
}

/** The contact the card looks like. */
export interface ScanReviewDuplicate {
  /** Their name. */
  name: string;
  /** Their company. @default undefined */
  company?: string;
  /** What an Update would change; the other fields already match. */
  changes: readonly ScanReviewChange[];
  /** The contact changed since the scan was read: check it before updating. @default false */
  stale?: boolean;
}

/** The words `ScanReview` says. */
export interface ScanReviewLabels {
  /** @default "Reading the card…" */
  reading: string;
  /** @default "Couldn’t read this card" */
  unreadableTitle: string;
  /** @default "Try again with a sharper photo, or enter the details yourself. The photo stays with the scan." */
  unreadableBody: string;
  /** @default "Try again" */
  retry: string;
  /** @default "Enter details" */
  enterDetails: string;
  /** @default "Check this" */
  checkThis: string;
  /** @default (name, company) => company ? `Looks like ${name} at ${company}` : `Looks like ${name}` */
  looksLike: (name: string, company?: string) => React.ReactNode;
  /** @default "Already in Sales" */
  alreadyIn: string;
  /**
   * What an Update would change, after "Already in Sales".
   * @default "Phone is new", "Title changes", joined by commas
   */
  changes: (changes: readonly ScanReviewChange[]) => string;
  /** @default "Changed since the scan. Check before updating." */
  stale: string;
  /** @default (first) => `Update ${first}` */
  update: (first: string) => string;
  /** @default "Add as new" */
  addNew: string;
  /** @default "Save contact" */
  saveContact: string;
  /** @default "Save as lead" */
  saveLead: string;
  /** @default "Discard scan" */
  discard: string;
  /** The photo's alt text. @default "The scanned card" */
  image: string;
}

const DEFAULT_LABELS: ScanReviewLabels = {
  reading: "Reading the card…",
  unreadableTitle: "Couldn’t read this card",
  unreadableBody:
    "Try again with a sharper photo, or enter the details yourself. The photo stays with the scan.",
  retry: "Try again",
  enterDetails: "Enter details",
  checkThis: "Check this",
  looksLike: (name, company) => (
    <>
      Looks like <span className="font-medium">{name}</span>
      {company ? ` at ${company}` : null}
    </>
  ),
  alreadyIn: "Already in Sales",
  changes: (changes) =>
    changes
      .map((change) =>
        change.before == null
          ? `${change.label} is new`
          : `${change.label} changes`,
      )
      .join(", "),
  stale: "Changed since the scan. Check before updating.",
  update: (first) => `Update ${first}`,
  addNew: "Add as new",
  saveContact: "Save contact",
  saveLead: "Save as lead",
  discard: "Discard scan",
  image: "The scanned card",
};

/** Props for {@link ScanReview}. */
export interface ScanReviewProps extends Omit<
  React.ComponentProps<"div">,
  "children"
> {
  /** The card's photo (front). */
  image: string;
  /**
   * `reading` while the card is read (the photo shimmers, the fields stand in as skeletons),
   * `review` to check and save, `saving` while a save is in flight, `error` after a save failed
   * (say why in `error`), `unreadable` when nothing could be read.
   * @default "review"
   */
  state?: "reading" | "review" | "saving" | "error" | "unreadable";
  /** The fields read from the card, in the order to show them. */
  fields: readonly ScanReviewField[];
  /** A field was edited. */
  onFieldChange: (key: string, value: string) => void;
  /** The contact the card looks like; leave it out for a new person. @default undefined */
  duplicate?: ScanReviewDuplicate | null;
  /** With a `duplicate`: update that contact, or add the card as a new one. */
  resolution: "update" | "new";
  /** The reader chose Update or Add as new, just before `onSave`. */
  onResolutionChange: (resolution: "update" | "new") => void;
  /** Save the card: the fields' values by key, the resolution, and what to save it as. */
  onSave: (
    values: Record<string, string>,
    resolution: "update" | "new",
    as: "contact" | "lead",
  ) => void;
  /** Discard the scan. */
  onDiscard: () => void;
  /** Read the card again (unreadable). */
  onRetry: () => void;
  /** Type the details in yourself (unreadable). */
  onEnterDetails: () => void;
  /** Why the save failed, in `state="error"`. @default undefined */
  error?: React.ReactNode;
  /**
   * Offer Save as lead beside Save contact (when the server can save a scan as a lead).
   * @default false
   */
  leads?: boolean;
  /**
   * The reader may look but not save: the fields are read-only and the actions are gone.
   * @default false
   */
  readOnly?: boolean;
  /**
   * A line at the foot, before Discard: where this card sits in the set ("Next: Vikram Desai,
   * Coral Bay", "Last card. Saving it clears this item.").
   * @default undefined
   */
  progress?: React.ReactNode;
  /** A line beside Save contact for a new person ("New contact at Coral Bay."). @default undefined */
  note?: React.ReactNode;
  /** The words it says. @default DEFAULT_LABELS */
  labels?: Partial<ScanReviewLabels>;
}

/**
 * ScanReview — a scanned card's review: photo, fields with "Check this", the duplicate line, and
 * Save or Discard.
 *
 * @example
 * <ScanReview image={scan.imageUrl} fields={fields} onFieldChange={edit}
 *   duplicate={{ name: "Sara D'Souza", company: "Orchid Resorts", changes: [{ label: "Phone", after: "+91 98220 41617" }] }}
 *   resolution={resolution} onResolutionChange={setResolution}
 *   onSave={save} onDiscard={discard} onRetry={retry} onEnterDetails={manual} />
 */
export function ScanReview({
  image,
  state = "review",
  fields,
  onFieldChange,
  duplicate,
  resolution,
  onResolutionChange,
  onSave,
  onDiscard,
  onRetry,
  onEnterDetails,
  error,
  leads = false,
  readOnly = false,
  progress,
  note,
  labels: labelsProp,
  className,
  ...props
}: ScanReviewProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp };
  const reading = state === "reading";
  const saving = state === "saving";
  const unreadable = state === "unreadable";
  const values = Object.fromEntries(fields.map((f) => [f.key, f.value]));
  const save = (r: "update" | "new", as: "contact" | "lead" = "contact") => {
    if (r !== resolution) onResolutionChange(r);
    onSave(values, r, as);
  };
  const first = duplicate?.name.split(" ")[0] ?? "";
  return (
    <div
      data-slot="scan-review"
      data-state={state}
      aria-busy={reading || saving || undefined}
      className={cn("flex min-w-0 flex-col gap-5", className)}
      {...props}
    >
      <div
        data-slot="scan-review-photo"
        data-surface
        className="relative grid h-55 place-items-center overflow-hidden rounded-card bg-surface surface-grain p-4"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- a registry part, framework-free */}
        <img
          src={image}
          alt={labels.image}
          className="max-h-full max-w-65 rounded-item object-contain shadow-lift"
        />
        {reading ? (
          <span
            aria-hidden
            className="absolute inset-0 skeleton-sweep opacity-40"
          />
        ) : null}
      </div>

      {unreadable ? (
        <div data-slot="scan-review-unreadable" className="flex flex-col gap-2">
          <p className="text-base font-semibold">{labels.unreadableTitle}</p>
          <p className="text-sm text-muted-foreground">
            {labels.unreadableBody}
          </p>
          {readOnly ? null : (
            <div className="mt-2 flex items-center gap-2">
              <Button size="sm" shape="pill" onClick={onRetry}>
                {labels.retry}
              </Button>
              <Button
                size="sm"
                shape="pill"
                variant="ghost"
                onClick={onEnterDetails}
              >
                {labels.enterDetails}
              </Button>
            </div>
          )}
        </div>
      ) : reading ? (
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium text-working">{labels.reading}</p>
          <div className="grid gap-y-0.5">
            {fields.length
              ? fields.map((f) => <SkeletonRow key={f.key} />)
              : [0, 1, 2, 3, 4].map((i) => <SkeletonRow key={i} />)}
          </div>
        </div>
      ) : (
        <dl data-slot="scan-review-fields" className="grid gap-y-0.5 text-sm">
          {fields.map((field) => (
            <ScanReviewRow
              key={field.key}
              field={field}
              checkThis={labels.checkThis}
              readOnly={readOnly || saving}
              onChange={(value) => onFieldChange(field.key, value)}
            />
          ))}
        </dl>
      )}

      {!unreadable && !reading && state === "error" && error ? (
        <p
          role="alert"
          data-slot="scan-review-error"
          className="text-sm text-destructive-text"
        >
          {error}
        </p>
      ) : null}

      {!unreadable && !reading && duplicate ? (
        <div
          data-slot="scan-review-duplicate"
          className="flex flex-wrap items-center gap-3 corner-scope rounded-(--corner-inner) [--corner-outer:var(--corner-bubble)] [--inset:calc(var(--spacing)*1.5)] border border-thread-hairline px-3.5 py-3"
        >
          <PersonAvatar
            person={{ name: duplicate.name }}
            size="sm"
            aria-hidden
          />
          <div className="flex min-w-0 flex-1 basis-48 flex-col gap-0.5 text-sm">
            <span>{labels.looksLike(duplicate.name, duplicate.company)}</span>
            <span
              className={cn(
                "text-small",
                duplicate.stale
                  ? "text-tag-orange-text"
                  : "text-muted-foreground",
              )}
            >
              {duplicate.stale ? labels.stale : labels.alreadyIn}
              {!duplicate.stale && duplicate.changes.length
                ? ` · ${labels.changes(duplicate.changes)}`
                : null}
            </span>
            {resolution === "update" &&
            duplicate.changes.some((change) => change.before != null) ? (
              <ul
                data-slot="scan-review-changes"
                className="mt-1 flex flex-col gap-0.5 text-small"
              >
                {duplicate.changes.map((change) => (
                  <li
                    key={change.label}
                    className="flex min-w-0 items-center gap-1.5"
                  >
                    <span className="w-20 shrink-0 text-muted-foreground">
                      {change.label}
                    </span>
                    <span className="min-w-0 truncate text-muted-foreground line-through">
                      {change.before ?? "—"}
                    </span>
                    <ArrowRight
                      aria-label="to"
                      className="size-3.5 shrink-0 text-muted-foreground"
                    />
                    <span className="min-w-0 truncate font-medium">
                      {change.after}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          {readOnly ? null : (
            <div className="flex shrink-0 items-center gap-1.5 self-center">
              <Button
                size="sm"
                shape="pill"
                variant={resolution === "update" ? "default" : "secondary"}
                disabled={saving}
                loading={saving && resolution === "update"}
                onClick={() => save("update")}
              >
                {labels.update(first)}
              </Button>
              <Button
                size="sm"
                shape="pill"
                variant={resolution === "new" ? "default" : "secondary"}
                disabled={saving}
                loading={saving && resolution === "new"}
                onClick={() => save("new")}
              >
                {labels.addNew}
              </Button>
            </div>
          )}
        </div>
      ) : null}

      {!unreadable && !reading && !duplicate && !readOnly ? (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            shape="pill"
            disabled={saving}
            loading={saving}
            onClick={() => save("new")}
          >
            {labels.saveContact}
          </Button>
          {leads ? (
            <Button
              size="sm"
              shape="pill"
              variant="secondary"
              disabled={saving}
              onClick={() => save("new", "lead")}
            >
              {labels.saveLead}
            </Button>
          ) : null}
          {note ? (
            <span className="text-small text-muted-foreground">{note}</span>
          ) : null}
        </div>
      ) : null}

      {progress != null || !readOnly ? (
        <div
          data-slot="scan-review-foot"
          className="flex items-center gap-2 text-small text-muted-foreground"
        >
          <span className="min-w-0 flex-1">{progress}</span>
          {readOnly ? null : (
            <Button
              variant="ghost"
              size="sm"
              disabled={saving}
              onClick={onDiscard}
              className="text-muted-foreground"
            >
              <X />
              {labels.discard}
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}

/** A field row: its label, the value as a quiet field, and "Check this" when unsure. */
function ScanReviewRow({
  field,
  checkThis,
  readOnly,
  onChange,
}: {
  field: ScanReviewField;
  checkThis: string;
  readOnly: boolean;
  onChange: (value: string) => void;
}) {
  const id = React.useId();
  const errorId = `${id}-error`;
  return (
    <div
      data-slot="scan-review-field"
      data-uncertain={field.uncertain || undefined}
      className={cn(
        "grid min-h-9 grid-cols-[7.75rem_minmax(0,1fr)] items-center gap-x-2 rounded-item",
        field.uncertain && "-mx-2 bg-tag-orange-subtle px-2",
      )}
    >
      <dt>
        <label htmlFor={id} className="text-muted-foreground">
          {field.label}
        </label>
      </dt>
      <dd className="flex min-w-0 flex-wrap items-center gap-x-2">
        <Input
          id={id}
          variant="ghost"
          size="sm"
          value={field.value}
          readOnly={readOnly}
          aria-invalid={field.error ? true : undefined}
          aria-describedby={field.error ? errorId : undefined}
          onChange={(event) => onChange(event.target.value)}
          className="h-8 w-auto max-w-full min-w-0 field-sizing-content text-sm"
        />
        {field.uncertain ? (
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-tag-orange-text">
            <TriangleAlert aria-hidden className="size-3.5" />
            {checkThis}
          </span>
        ) : null}
        {field.error ? (
          <span
            id={errorId}
            className="basis-full pb-1 text-xs text-destructive-text"
          >
            {field.error}
          </span>
        ) : null}
      </dd>
    </div>
  );
}

function SkeletonRow() {
  return (
    <div className="grid min-h-9 grid-cols-[7.75rem_minmax(0,1fr)] items-center gap-x-2">
      <Skeleton className="h-3 w-14" />
      <Skeleton className="h-3.5 w-3/5" />
    </div>
  );
}
