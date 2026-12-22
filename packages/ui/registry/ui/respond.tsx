// @vegastack respond@0.183.0 sha256-GT8UTViaibQuC987rZ64mhUYNg7/bqXeG6kxllxE6Rg=

"use client";

import * as React from "react";
import { ArrowLeft, UserRound } from "lucide-react";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";
import { CalendarBody } from "@/components/ui/date-picker";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item";
import { Label } from "@/components/ui/label";
import {
  PeoplePickerContent,
  type PeoplePickerOption,
} from "@/components/ui/people-picker";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useDateFormat } from "@/components/ui/relative-time";
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from "@/components/ui/responsive-dialog";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useMediaQuery } from "@/components/ui/use-media-query";
import { formatDate, toCalendarDay } from "@/lib/date-time";

/* ------------------------------------------------------------------ shapes */

/** What an answer asks for before anything changes. */
export type AnswerNeeds =
  "none" | "note" | "date" | "person_note" | "reason_person" | "fields";

/** One field an answer (or the request's own form) collects. */
export interface AnswerField {
  /** The key its value is sent under, in `fields`. */
  key: string;
  /** The words over the input. */
  label: string;
  /** The input: a text box, a choice of `options`, a day, or one person. */
  type: "text" | "choice" | "date" | "person";
  /** It must be filled before the answer applies; an optional one left empty is not sent. */
  required: boolean;
  /** A `choice` field's options. @default undefined */
  options?: readonly { id: string; label: string }[];
}

/** Where an answer's person picker reads its people, and the one row it lists first. */
export interface AnswerPeople {
  /** The `GET` route the picker reads, passed to `loadPeople`. */
  route: string;
  /** Listed first, under its `label` ("The creator"). @default null */
  first: { id: string; label: string } | null;
}

/** One answer to a request, in the server's order, the main one first. */
export interface RequestAnswer {
  /** Sent back as the answer's id. */
  id: string;
  /** The answer's word ("Approve", "Hand over"). */
  label: string;
  /** One line saying what it does. */
  line: string;
  /** `decline` draws the label in the destructive ink. */
  kind: "primary" | "neutral" | "decline";
  /** What it asks for before it applies. */
  needs: AnswerNeeds;
  /** The fields it collects when `needs` is `fields`. @default undefined */
  fields?: readonly AnswerField[];
  /** The person picker's source, for `person_note` and `reason_person`. @default undefined */
  people?: AnswerPeople;
  /**
   * The button that names the result, with `{date}` and `{person}` filled in ("Move to {date}",
   * "Ask {person}"); the `label` when there is none.
   * @default undefined
   */
  confirm?: string;
}

/** What an answer hands back: its note and its fields, by key. */
export interface AnswerInput {
  note?: string;
  fields?: Record<string, unknown>;
}

/** One person `loadPeople` lists; `canOpen: false` lists them disabled. */
export interface AnswerPerson {
  id: string;
  name: string;
  image?: string | null;
  canOpen?: boolean;
}

/** Reads an answer's people route for a typed query. */
export type LoadAnswerPeople = (
  route: string,
  query: string,
) => Promise<readonly AnswerPerson[]>;

/** The props every answer surface shares. */
interface AnswerSurfaceProps {
  /** The request's own form, used by a `fields` answer that has none of its own. @default null */
  fields?: readonly AnswerField[] | null;
  /** Sends the answer. Resolving closes the surface; rejecting keeps it open with `error`. */
  onAnswer: (id: string, input: AnswerInput) => Promise<void>;
  /** Reads a person picker's people. @default undefined */
  loadPeople?: LoadAnswerPeople;
  /**
   * The server's sentence when an answer did not go through; it shows under the list or the step,
   * which stays open.
   * @default null
   */
  error?: string | null;
}

/** Said when an answer fails and the caller has no sentence of its own. */
const ANSWER_FAILED = "Couldn’t send your answer. Try again.";

/** Phone width: below it the list and steps are a bottom sheet. */
const PHONE_BREAKPOINT = 640;

/* -------------------------------------------------------------------- step */

/** A picked person: the id sent back, and the word `{person}` takes. */
interface PickedPerson {
  id: string;
  word: string;
}

/**
 * The day a picked calendar date names, as `{date}` reads it ("Fri 11 Dec"). The calendar hands
 * back the day's local midnight, so both halves read it on the runtime clock, never a zone's.
 */
function useDayWord() {
  const dateFormat = useDateFormat();
  return (day: Date) => {
    const weekday = new Intl.DateTimeFormat("en-US", {
      weekday: "short",
    }).format(day);
    return `${weekday} ${formatDate(day, { absolute: true, dateFormat })}`;
  };
}

/** The first name of a person's name. */
const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;

/** One person picker: the answer's first row, then the people its route lists. */
function AnswerPersonPicker({
  people,
  loadPeople,
  value,
  onChange,
  label,
}: {
  people: AnswerPeople | undefined;
  loadPeople: LoadAnswerPeople | undefined;
  value: PickedPerson | null;
  onChange: (person: PickedPerson) => void;
  label: string;
}) {
  const route = people?.route;
  const first = people?.first ?? null;
  // The first row is a role; when the search finds that person without access, it can't be picked.
  const [firstBlocked, setFirstBlocked] = React.useState(false);
  const search = React.useMemo(
    () =>
      loadPeople && route
        ? async (query: string) => {
            const found = await loadPeople(route, query);
            const firstFound = first
              ? found.find((person) => person.id === first.id)
              : undefined;
            if (firstFound) setFirstBlocked(firstFound.canOpen === false);
            return {
              items: found.map((person): PeoplePickerOption => ({
                id: person.id,
                name: person.name,
                image: person.image,
                disabledReason:
                  person.canOpen === false ? "No access" : undefined,
              })),
            };
          }
        : undefined,
    [loadPeople, route, first],
  );
  const leading = React.useMemo<PeoplePickerOption[]>(
    () =>
      first
        ? [
            {
              id: first.id,
              name: first.label,
              icon: <UserRound />,
              disabledReason: firstBlocked ? "No access" : undefined,
            },
          ]
        : [],
    [first, firstBlocked],
  );
  return (
    <div
      role="group"
      aria-label={label}
      className="overflow-hidden rounded-control border border-border"
    >
      <PeoplePickerContent
        search={search}
        leadingOptions={leading}
        selected={value ? [value.id] : []}
        className="max-h-56"
        onSelect={(option) =>
          onChange({
            id: option.id,
            // The first row is a role ("The creator"): mid-sentence it reads "Ask the creator".
            word:
              first && option.id === first.id
                ? first.label.charAt(0).toLowerCase() + first.label.slice(1)
                : firstName(option.name),
          })
        }
      />
    </div>
  );
}

/** The inline calendar of the DatePicker, for a step's day. */
function AnswerCalendar({
  value,
  onChange,
  label,
}: {
  value: Date | undefined;
  onChange: (day: Date | undefined) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="flex justify-center">
      <CalendarBody>
        {({ Calendar }) => (
          <Calendar
            mode="single"
            selected={value}
            onSelect={onChange}
            className="bg-transparent p-0"
          />
        )}
      </CalendarBody>
    </div>
  );
}

/** Props for {@link RespondStep}. */
export interface RespondStepProps {
  /** The answer that asks for more (`needs` is not `none`). */
  answer: RequestAnswer;
  /** The request's own form, for a `fields` answer with none of its own. @default null */
  fields?: readonly AnswerField[] | null;
  /** Reads the person picker's people. @default undefined */
  loadPeople?: LoadAnswerPeople;
  /** Applies the answer with what the step collected. */
  onSubmit: (input: AnswerInput) => void;
  /** Back to the list, or away from the step. */
  onBack: () => void;
  /** The answer is being sent: the named button spins. @default false */
  submitting?: boolean;
  /** Why it did not go through, under the step. @default null */
  error?: string | null;
  /** The note's longest length, the column's bound. @default undefined */
  noteMaxLength?: number;
}

/**
 * RespondStep — what an answer that needs more asks for, in place of the answer list: a back
 * arrow with the answer's label and line, the inputs its `needs` names, and one filled button
 * that names the result ("Move to Fri 11 Dec", "Ask Priya"). The button stays disabled until every
 * required input is filled. Esc or back returns to the list; nothing changes until the button.
 *
 * @example
 * <RespondStep answer={handOver} loadPeople={loadPeople} onBack={back}
 *   onSubmit={(input) => onAnswer(handOver.id, input)} />
 */
export function RespondStep({
  answer,
  fields: requestFields,
  loadPeople,
  onSubmit,
  onBack,
  submitting = false,
  error,
  noteMaxLength,
}: RespondStepProps) {
  const id = React.useId();
  const dayWord = useDayWord();
  const [note, setNote] = React.useState("");
  const [day, setDay] = React.useState<Date | undefined>();
  const [person, setPerson] = React.useState<PickedPerson | null>(null);
  const formFields =
    answer.needs === "fields"
      ? (answer.fields ?? requestFields ?? [])
      : ([] as readonly AnswerField[]);
  const [values, setValues] = React.useState<Record<string, unknown>>(() =>
    Object.fromEntries(
      formFields
        .filter((f) => f.type === "choice" && f.options?.length === 1)
        .map((f) => [f.key, f.options![0]!.id]),
    ),
  );
  const [fieldPeople, setFieldPeople] = React.useState<
    Record<string, PickedPerson>
  >({});
  const setValue = (key: string, value: unknown) =>
    setValues((current) => ({ ...current, [key]: value }));

  const filled = (value: unknown) =>
    value instanceof Date || (typeof value === "string" && value.trim() !== "");
  const ready = (() => {
    switch (answer.needs) {
      case "note":
        return note.trim() !== "";
      case "date":
        return day !== undefined;
      case "person_note":
        return person !== null && note.trim() !== "";
      case "reason_person":
        return note.trim() !== "";
      case "fields":
        return formFields.every((f) => !f.required || filled(values[f.key]));
      default:
        return true;
    }
  })();

  const firstFieldPerson = formFields.find((f) => f.type === "person");
  const fieldDay = formFields.find((f) => f.type === "date");
  const pickedDay =
    day ?? (fieldDay ? (values[fieldDay.key] as Date | undefined) : undefined);
  const pickedPerson =
    person ?? (firstFieldPerson ? fieldPeople[firstFieldPerson.key] : null);
  const buttonLabel = answer.confirm
    ? answer.confirm
        .replace("{date}", pickedDay ? dayWord(pickedDay) : "…")
        .replace("{person}", pickedPerson ? pickedPerson.word : "…")
    : answer.label;

  const submit = () => {
    if (!ready || submitting) return;
    switch (answer.needs) {
      case "note":
        return onSubmit({ note: note.trim() });
      case "date":
        return onSubmit({ fields: { date: toCalendarDay(day!) } });
      case "person_note":
        return onSubmit({
          note: note.trim(),
          fields: { personId: person!.id },
        });
      case "reason_person":
        return onSubmit({
          note: note.trim(),
          ...(person ? { fields: { personId: person.id } } : {}),
        });
      case "fields": {
        const sent: Record<string, unknown> = {};
        for (const field of formFields) {
          const value = values[field.key];
          if (!filled(value)) continue;
          sent[field.key] =
            value instanceof Date
              ? toCalendarDay(value)
              : typeof value === "string"
                ? value.trim()
                : value;
        }
        return onSubmit({ fields: sent });
      }
      default:
        return onSubmit({});
    }
  };

  const noteBox = (label: string) => (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={`${id}-note`}>{label}</Label>
      <Textarea
        id={`${id}-note`}
        value={note}
        onChange={(event) => setNote(event.currentTarget.value)}
        maxLength={noteMaxLength}
        rows={3}
        autoFocus={answer.needs !== "person_note"}
      />
    </div>
  );

  return (
    <div
      data-slot="respond-step"
      data-needs={answer.needs}
      aria-busy={submitting || undefined}
      className="flex w-full flex-col gap-3"
      // The step is a form inside a menu: its keys stay its own (the menu's typeahead and arrow
      // keys would take them); Esc still reaches the menu, which turns it into Back.
      onKeyDown={(event) => {
        if (event.key !== "Escape") event.stopPropagation();
      }}
    >
      <div className="flex items-start gap-1.5">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Back"
          onClick={onBack}
          className="-ms-1 shrink-0"
        >
          <ArrowLeft />
        </Button>
        <div className="flex min-w-0 flex-col pt-1">
          <p
            id={`${id}-title`}
            className={cn(
              "text-sm leading-5 font-medium",
              answer.kind === "decline" && "text-destructive-text",
            )}
          >
            {answer.label}
          </p>
          <p className="text-xs leading-5 text-muted-foreground">
            {answer.line}
          </p>
        </div>
      </div>
      <form
        aria-labelledby={`${id}-title`}
        className="flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        {answer.needs === "note" ? noteBox("Note") : null}
        {answer.needs === "date" ? (
          <AnswerCalendar value={day} onChange={setDay} label="Date" />
        ) : null}
        {answer.needs === "person_note" ? (
          <>
            <AnswerPersonPicker
              people={answer.people}
              loadPeople={loadPeople}
              value={person}
              onChange={setPerson}
              label="Person"
            />
            {noteBox("Note")}
          </>
        ) : null}
        {answer.needs === "reason_person" ? (
          <>
            {noteBox("Reason")}
            <AnswerPersonPicker
              people={answer.people}
              loadPeople={loadPeople}
              value={person}
              onChange={setPerson}
              label="Person"
            />
          </>
        ) : null}
        {formFields.map((field, index) => {
          const fieldId = `${id}-field-${field.key}`;
          if (field.type === "text") {
            return (
              <div key={field.key} className="flex flex-col gap-1.5">
                <Label htmlFor={fieldId}>{field.label}</Label>
                <Input
                  id={fieldId}
                  value={(values[field.key] as string | undefined) ?? ""}
                  required={field.required}
                  autoFocus={index === 0}
                  onChange={(event) =>
                    setValue(field.key, event.currentTarget.value)
                  }
                />
              </div>
            );
          }
          if (field.type === "choice") {
            return (
              <div key={field.key} className="flex flex-col gap-1.5">
                <Label id={fieldId}>{field.label}</Label>
                <RadioGroup
                  aria-labelledby={fieldId}
                  value={(values[field.key] as string | undefined) ?? null}
                  onValueChange={(value) => setValue(field.key, value)}
                  className="gap-1"
                >
                  {(field.options ?? []).map((option, i) => (
                    <Label
                      key={option.id}
                      htmlFor={`${fieldId}-${i}`}
                      className="flex min-h-9 items-center gap-2 rounded-item px-2 font-normal state-layer"
                    >
                      <RadioGroupItem
                        id={`${fieldId}-${i}`}
                        value={option.id}
                      />
                      {option.label}
                    </Label>
                  ))}
                </RadioGroup>
              </div>
            );
          }
          if (field.type === "date") {
            return (
              <AnswerCalendar
                key={field.key}
                label={field.label}
                value={values[field.key] as Date | undefined}
                onChange={(value) => setValue(field.key, value)}
              />
            );
          }
          return (
            <AnswerPersonPicker
              key={field.key}
              label={field.label}
              people={answer.people}
              loadPeople={loadPeople}
              value={fieldPeople[field.key] ?? null}
              onChange={(picked) => {
                setFieldPeople((current) => ({
                  ...current,
                  [field.key]: picked,
                }));
                setValue(field.key, picked.id);
              }}
            />
          );
        })}
        {error ? (
          <p role="alert" className="text-xs text-destructive-text">
            {error}
          </p>
        ) : null}
        <Button
          type="submit"
          disabled={!ready}
          loading={submitting}
          className="self-end"
        >
          {buttonLabel}
        </Button>
      </form>
    </div>
  );
}

/* ---------------------------------------------------------------- respond */

/** One answer's row in the list: its label and the line saying what it does. */
function AnswerRowText({ answer }: { answer: RequestAnswer }) {
  return (
    <ItemContent className="gap-0">
      <ItemTitle
        className={cn(
          "font-medium",
          answer.kind === "decline" && "text-destructive-text",
        )}
      >
        {answer.label}
      </ItemTitle>
      <ItemDescription className="text-xs">{answer.line}</ItemDescription>
    </ItemContent>
  );
}

/** Sending an answer: which one is on its way, and the sentence when it failed. */
function useAnswering(
  onAnswer: AnswerSurfaceProps["onAnswer"],
  error: string | null | undefined,
  onDone: () => void,
) {
  const [pending, setPending] = React.useState<string | null>(null);
  const [failed, setFailed] = React.useState(false);
  const send = async (id: string, input: AnswerInput) => {
    setPending(id);
    setFailed(false);
    try {
      await onAnswer(id, input);
      onDone();
    } catch {
      setFailed(true);
    } finally {
      setPending(null);
    }
  };
  const reset = () => setFailed(false);
  return {
    pending,
    send,
    reset,
    message: error ?? (failed ? ANSWER_FAILED : null),
  };
}

/**
 * True when a key press belongs to a text field or to another open overlay, never to a page
 * shortcut. The overlay that holds Respond itself (an item opened in a dialog) keeps the key.
 */
function typingOrOverlay(target: EventTarget | null, trigger: Element | null) {
  const el = target as HTMLElement | null;
  if (!el) return false;
  if (
    el.isContentEditable ||
    el.tagName === "INPUT" ||
    el.tagName === "TEXTAREA" ||
    el.tagName === "SELECT"
  )
    return true;
  const overlay = el.closest(
    "[contenteditable=true],[role=menu],[role=listbox],[role=dialog],[role=alertdialog]",
  );
  return !!overlay && !(trigger && overlay.contains(trigger));
}

/**
 * The mounted Respond menus that bind a key, oldest first. Only the newest (the item opened last)
 * answers the key, so one press never opens two lists.
 */
const shortcutOwners: symbol[] = [];

/** Props for {@link RespondMenu}. */
export interface RespondMenuProps extends AnswerSurfaceProps {
  /** The answers, three or more, in the server's order. */
  answers: readonly RequestAnswer[];
  /**
   * The key that opens the list, shown in Respond's tooltip. With several on a page, only the one
   * mounted last answers it; `null` drops the key and its tooltip.
   * @default "R"
   */
  shortcut?: string | null;
  /** Classes for the Respond button. @default undefined */
  className?: string;
}

/**
 * RespondMenu — Respond, the one filled button on an opened item. It opens the list of answers,
 * one row each with a line saying what it does; an answer that needs more continues in the same
 * menu ({@link RespondStep}) and applies only on the button that names the result. At phone width
 * the list is a bottom sheet headed Respond. `shortcut` opens it; no key answers.
 *
 * @example
 * <RespondMenu answers={request.answers} onAnswer={answer} loadPeople={loadPeople} />
 */
export function RespondMenu({
  answers,
  fields,
  onAnswer,
  loadPeople,
  error,
  shortcut = "R",
  className,
}: RespondMenuProps) {
  const phoneNow = useMediaQuery("phone");
  const [open, setOpen] = React.useState(false);
  const [step, setStep] = React.useState<RequestAnswer | null>(null);
  // The form chosen on opening stays until it closes, so a resize across 640px keeps a draft.
  const [heldPhone, setHeldPhone] = React.useState(phoneNow);
  if (!open && heldPhone !== phoneNow) setHeldPhone(phoneNow);
  const phone = open ? heldPhone : phoneNow;
  const answering = useAnswering(onAnswer, error, () => setOpen(false));
  const busy = answering.pending !== null;

  const openChange = (next: boolean, details?: { reason?: string }) => {
    // Esc in a step goes back to the list; closing changes nothing.
    if (!next && step && details?.reason === "escape-key") {
      setStep(null);
      return;
    }
    setOpen(next);
    if (!next) {
      setStep(null);
      answering.reset();
    }
  };

  const triggerRef = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (!shortcut) return;
    const owner = Symbol("respond");
    shortcutOwners.push(owner);
    const onKey = (event: KeyboardEvent) => {
      if (
        shortcutOwners.at(-1) !== owner ||
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        event.key.toLowerCase() !== shortcut.toLowerCase() ||
        typingOrOverlay(event.target, triggerRef.current)
      )
        return;
      event.preventDefault();
      setOpen(true);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      shortcutOwners.splice(shortcutOwners.indexOf(owner), 1);
    };
  }, [shortcut]);

  const choose = (answer: RequestAnswer) => {
    answering.reset();
    if (answer.needs === "none") void answering.send(answer.id, {});
    else setStep(answer);
  };

  const stepNode = step ? (
    <RespondStep
      key={step.id}
      answer={step}
      fields={fields}
      loadPeople={loadPeople}
      submitting={answering.pending === step.id}
      error={answering.message}
      onBack={() => {
        setStep(null);
        answering.reset();
      }}
      onSubmit={(input) => void answering.send(step.id, input)}
    />
  ) : null;

  const errorLine =
    !step && answering.message ? (
      // Starts where the answers' words do: a menu item's 8px, a sheet row's 12px.
      <p
        role="alert"
        className={cn(
          "pt-1 pb-1.5 text-xs text-destructive-text",
          phone ? "px-3" : "px-2",
        )}
      >
        {answering.message}
      </p>
    ) : null;

  const button = (
    <Button
      ref={triggerRef}
      data-slot="respond-trigger"
      aria-keyshortcuts={shortcut ?? undefined}
      className={className}
    >
      Respond
    </Button>
  );
  const trigger = (render: React.ReactElement) => (
    <Tooltip>
      <TooltipTrigger render={render} />
      <TooltipContent shortcut={shortcut ?? undefined}>Respond</TooltipContent>
    </Tooltip>
  );

  if (phone) {
    return (
      <>
        {trigger(
          React.cloneElement(button, {
            onClick: () => setOpen(true),
          } as React.HTMLAttributes<HTMLButtonElement>),
        )}
        <ResponsiveDialog
          open={open}
          onOpenChange={openChange}
          breakpoint={PHONE_BREAKPOINT}
        >
          <ResponsiveDialogContent
            data-slot="respond-sheet"
            aria-label={step ? step.label : undefined}
            aria-busy={busy || undefined}
          >
            {step ? (
              <ResponsiveDialogBody>{stepNode}</ResponsiveDialogBody>
            ) : (
              <>
                <ResponsiveDialogHeader>
                  <ResponsiveDialogTitle>Respond</ResponsiveDialogTitle>
                </ResponsiveDialogHeader>
                <ResponsiveDialogBody className="flex flex-col gap-1">
                  {answers.map((answer) => (
                    <Button
                      key={answer.id}
                      variant="ghost"
                      data-slot="respond-answer"
                      loading={answering.pending === answer.id}
                      disabled={busy}
                      onClick={() => choose(answer)}
                      className="h-auto min-h-12 w-full justify-start rounded-item px-3 py-2 text-start whitespace-normal"
                    >
                      <AnswerRowText answer={answer} />
                    </Button>
                  ))}
                  {errorLine}
                </ResponsiveDialogBody>
              </>
            )}
          </ResponsiveDialogContent>
        </ResponsiveDialog>
      </>
    );
  }

  return (
    <DropdownMenu open={open} onOpenChange={openChange}>
      {trigger(<DropdownMenuTrigger render={button} />)}
      <DropdownMenuContent
        align="end"
        data-slot="respond-menu"
        aria-busy={busy || undefined}
        className={cn("w-80", step && "p-3")}
      >
        {step
          ? stepNode
          : answers.map((answer) => (
              <DropdownMenuItem
                key={answer.id}
                data-slot="respond-answer"
                closeOnClick={false}
                disabled={busy}
                onClick={() => choose(answer)}
                className="min-h-9 items-start py-1.5"
              >
                <AnswerRowText answer={answer} />
                {answering.pending === answer.id ? (
                  <Spinner className="mt-0.5" />
                ) : null}
              </DropdownMenuItem>
            ))}
        {/* A menu owns items, groups and separators only (axe `aria-required-children`, critical),
            so the line shows here without a role and is announced by the alert beside the
            trigger. */}
        {!step && answering.message ? (
          <p className="px-2 pt-1 pb-1.5 text-xs text-destructive-text">
            {answering.message}
          </p>
        ) : null}
      </DropdownMenuContent>
      <span role="alert" className="sr-only">
        {!step && answering.message ? answering.message : null}
      </span>
    </DropdownMenu>
  );
}

/* ------------------------------------------------------------------- pair */

/** Props for {@link AnswerPair}. */
export interface AnswerPairProps extends AnswerSurfaceProps {
  /** One or two answers, the main one first. */
  answers: readonly RequestAnswer[];
  /** Classes for the row of buttons. @default undefined */
  className?: string;
}

/** One button of an {@link AnswerPair}: it applies at once, or opens its step. */
function AnswerPairButton({
  answer,
  main,
  phone,
  fields,
  loadPeople,
  answering,
}: {
  answer: RequestAnswer;
  main: boolean;
  phone: boolean;
  fields: AnswerSurfaceProps["fields"];
  loadPeople: LoadAnswerPeople | undefined;
  answering: ReturnType<typeof useAnswering> & {
    open: string | null;
    setOpen: (id: string | null) => void;
  };
}) {
  const open = answering.open === answer.id;
  const button = (
    <Button
      variant={main ? "default" : "outline"}
      data-slot="answer-pair-button"
      loading={answer.needs === "none" && answering.pending === answer.id}
      disabled={answering.pending !== null && answering.pending !== answer.id}
      onClick={
        answer.needs === "none"
          ? () => {
              answering.reset();
              void answering.send(answer.id, {});
            }
          : undefined
      }
      className={cn(
        answer.kind === "decline" && !main && "text-destructive-text",
      )}
    >
      {answer.label}
    </Button>
  );
  if (answer.needs === "none") return button;

  const step = (
    <RespondStep
      answer={answer}
      fields={fields}
      loadPeople={loadPeople}
      submitting={answering.pending === answer.id}
      error={answering.message}
      onBack={() => answering.setOpen(null)}
      onSubmit={(input) => void answering.send(answer.id, input)}
    />
  );
  const change = (next: boolean) => {
    answering.reset();
    answering.setOpen(next ? answer.id : null);
  };

  if (phone) {
    return (
      <>
        {React.cloneElement(button, {
          onClick: () => change(true),
        } as React.HTMLAttributes<HTMLButtonElement>)}
        <ResponsiveDialog
          open={open}
          onOpenChange={change}
          breakpoint={PHONE_BREAKPOINT}
        >
          <ResponsiveDialogContent
            data-slot="answer-pair-sheet"
            aria-label={answer.label}
          >
            <ResponsiveDialogBody>{step}</ResponsiveDialogBody>
          </ResponsiveDialogContent>
        </ResponsiveDialog>
      </>
    );
  }
  return (
    <Popover open={open} onOpenChange={change}>
      <PopoverTrigger render={button} />
      <PopoverContent
        align="start"
        aria-label={answer.label}
        className="w-80 p-3"
      >
        {step}
      </PopoverContent>
    </Popover>
  );
}

/**
 * AnswerPair — the buttons of an item with one or two answers, side by side: the first filled,
 * the second outline. An answer that needs more opens its {@link RespondStep} under its button (a
 * bottom sheet at phone width), and applies only on the button that names the result — an
 * optional note too. No key answers.
 *
 * @example
 * <AnswerPair answers={request.answers} onAnswer={answer} />
 */
export function AnswerPair({
  answers,
  fields,
  onAnswer,
  loadPeople,
  error,
  className,
}: AnswerPairProps) {
  const phoneNow = useMediaQuery("phone");
  const [open, setOpen] = React.useState<string | null>(null);
  // The form chosen on opening stays until it closes, so a resize across 640px keeps a draft.
  const [heldPhone, setHeldPhone] = React.useState(phoneNow);
  if (open === null && heldPhone !== phoneNow) setHeldPhone(phoneNow);
  const phone = open !== null ? heldPhone : phoneNow;
  const answering = useAnswering(onAnswer, error, () => setOpen(null));
  const shared = { ...answering, open, setOpen };
  return (
    <div data-slot="answer-pair" className="flex flex-col gap-1.5">
      <div className={cn("flex flex-wrap items-center gap-2", className)}>
        {answers.slice(0, 2).map((answer, index) => (
          <AnswerPairButton
            key={answer.id}
            answer={answer}
            main={index === 0}
            phone={phone}
            fields={fields}
            loadPeople={loadPeople}
            answering={shared}
          />
        ))}
      </div>
      {open === null && answering.message ? (
        <p role="alert" className="text-xs text-destructive-text">
          {answering.message}
        </p>
      ) : null}
    </div>
  );
}
