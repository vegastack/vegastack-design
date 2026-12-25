// @vegastack snooze-menu@0.205.10 sha256-1EwhMDtYSEmfO2ESQL+eysaF9u8rq/8FmIVX5iPdSuU=

"use client";

import * as React from "react";
import { ArrowLeft, CalendarClock } from "lucide-react";
import { cn } from "@vegastack/design";

import { Button } from "@/components/ui/button";
import { CalendarBody } from "@/components/ui/date-picker";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { useDateFormat, useTimeZone } from "@/components/ui/relative-time";
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from "@/components/ui/responsive-dialog";
import { TimeField } from "@/components/ui/time-field";
import { useMediaQuery } from "@/components/ui/use-media-query";
import {
  formatDate,
  formatTimeOfDay,
  fromZoned,
  parseCalendarDay,
  toCalendarDay,
  zonedParts,
} from "@/lib/date-time";

/** One Snooze choice, as the server serves it. */
export interface SnoozeChoice {
  /** The choice's key. */
  key: string;
  /** Its words ("In 1 hour", "Next working day"). */
  label: string;
  /** When it returns, at the row's end ("Tomorrow, 9:30"). @default undefined */
  timeLabel?: string;
  /** The instant it returns (ISO). */
  until: string;
}

/** Props for {@link SnoozeMenu}. */
export interface SnoozeMenuProps {
  /** The choices, in the server's order. */
  choices: readonly SnoozeChoice[];
  /** The latest instant Pick a date and time allows (ISO). */
  maxUntil: string;
  /** Snoozes until the instant chosen (ISO). */
  onSnooze: (until: string) => void;
  /** The trigger: the button that opens the menu. */
  children: React.ReactElement;
  /**
   * Opens on mount (uncontrolled), for docs and design states.
   * @default false
   */
  defaultOpen?: boolean;
}

/** Phone width: below it the menu is a bottom sheet. */
const PHONE_BREAKPOINT = 640;

/** Pick a date and time: a day on the calendar and a time, up to `maxUntil`. */
function SnoozePickTime({
  maxUntil,
  onBack,
  onSnooze,
}: {
  maxUntil: string;
  onBack: () => void;
  onSnooze: (until: string) => void;
}) {
  const timeZone = useTimeZone();
  const dateFormat = useDateFormat();
  const [day, setDay] = React.useState<Date | undefined>();
  const [time, setTime] = React.useState<string | null>("09:00");
  const now = React.useMemo(
    () => zonedParts(new Date().toISOString(), timeZone),
    [timeZone],
  );
  const last = zonedParts(maxUntil, timeZone);
  const today = parseCalendarDay(now.day);
  const lastDay = parseCalendarDay(last.day);
  const picked = day ? toCalendarDay(day) : null;
  const until = picked && time ? fromZoned(picked, time, timeZone) : null;
  const inWindow = (at: string | null): at is string =>
    at !== null &&
    Date.parse(at) > Date.now() &&
    Date.parse(at) <= Date.parse(maxUntil);
  const valid = inWindow(until);
  const label = until
    ? `Snooze until ${new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone }).format(new Date(until))} ${formatDate(until, { absolute: true, timeZone, dateFormat })}, ${formatTimeOfDay(until, { timeZone, dateFormat })}`
    : "Snooze";

  return (
    <div
      data-slot="snooze-pick-time"
      className="flex w-full flex-col gap-3"
      // A form inside a menu: its keys stay its own; Esc still reaches the menu, which turns it into Back.
      onKeyDown={(event) => {
        if (event.key !== "Escape") event.stopPropagation();
      }}
    >
      <div className="flex items-center gap-1.5">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Back"
          onClick={onBack}
          className="-ms-1"
        >
          <ArrowLeft />
        </Button>
        <p className="text-sm font-medium">Pick a date and time</p>
      </div>
      <div className="flex justify-center">
        <CalendarBody>
          {({ Calendar }) => (
            <Calendar
              mode="single"
              selected={day}
              onSelect={setDay}
              disabled={[
                ...(today ? [{ before: today }] : []),
                ...(lastDay ? [{ after: lastDay }] : []),
              ]}
              className="bg-transparent p-0"
            />
          )}
        </CalendarBody>
      </div>
      <div className="flex items-center justify-between gap-3">
        <Label>Time</Label>
        <TimeField
          value={time}
          onChange={setTime}
          aria-label="Time"
          min={picked === now.day ? now.time : undefined}
          max={picked === last.day ? last.time : undefined}
        />
      </div>
      <Button
        disabled={!valid}
        onClick={() => {
          // Checked again on the click: the clock may have passed the time since it was picked.
          if (inWindow(until)) onSnooze(until);
        }}
        className="self-end"
      >
        {label}
      </Button>
    </div>
  );
}

/**
 * SnoozeMenu — the one Snooze menu, for the Inbox and Home's cards. Headed Snooze until, it lists the
 * server's choices with the time each returns at the row's end, then Pick a date and time, which turns the
 * menu into a calendar and a time field up to `maxUntil`. At phone width it is a bottom sheet. It
 * holds no choices and no times of its own.
 *
 * @example
 * <SnoozeMenu choices={choices} maxUntil={maxUntil} onSnooze={snooze}>
 *   <Button variant="outline" size="sm">Snooze</Button>
 * </SnoozeMenu>
 */
export function SnoozeMenu({
  choices,
  maxUntil,
  onSnooze,
  children,
  defaultOpen = false,
}: SnoozeMenuProps) {
  const phoneNow = useMediaQuery("phone");
  const [open, setOpen] = React.useState(defaultOpen);
  const [picking, setPicking] = React.useState(false);
  // The form chosen on opening stays until it closes, so a resize across 640px keeps a draft.
  const [heldPhone, setHeldPhone] = React.useState(phoneNow);
  if (!open && heldPhone !== phoneNow) setHeldPhone(phoneNow);
  const phone = open ? heldPhone : phoneNow;

  const openChange = (next: boolean, details?: { reason?: string }) => {
    // Esc while picking goes back to the list.
    if (!next && picking && details?.reason === "escape-key") {
      setPicking(false);
      return;
    }
    setOpen(next);
    if (!next) setPicking(false);
  };
  const snooze = (until: string) => {
    onSnooze(until);
    setOpen(false);
    setPicking(false);
  };
  const pick = (
    <SnoozePickTime
      maxUntil={maxUntil}
      onBack={() => setPicking(false)}
      onSnooze={snooze}
    />
  );
  const rowText = (choice: SnoozeChoice) => (
    <>
      <span className="min-w-0 flex-1 truncate text-start">{choice.label}</span>
      {choice.timeLabel ? (
        <span className="shrink-0 text-xs text-muted-foreground">
          {choice.timeLabel}
        </span>
      ) : null}
    </>
  );

  if (phone) {
    return (
      <>
        {React.cloneElement(children, {
          onClick: () => setOpen(true),
        } as React.HTMLAttributes<HTMLElement>)}
        <ResponsiveDialog
          open={open}
          onOpenChange={openChange}
          breakpoint={PHONE_BREAKPOINT}
        >
          <ResponsiveDialogContent
            data-slot="snooze-sheet"
            aria-label={picking ? "Pick a date and time" : undefined}
          >
            {picking ? (
              <ResponsiveDialogBody>{pick}</ResponsiveDialogBody>
            ) : (
              <>
                <ResponsiveDialogHeader>
                  <ResponsiveDialogTitle>Snooze until</ResponsiveDialogTitle>
                </ResponsiveDialogHeader>
                <ResponsiveDialogBody className="flex flex-col gap-1">
                  {choices.map((choice) => (
                    <Button
                      key={choice.key}
                      variant="ghost"
                      data-slot="snooze-choice"
                      onClick={() => snooze(choice.until)}
                      className="h-auto min-h-12 w-full justify-start gap-3 rounded-item px-3 font-normal"
                    >
                      {rowText(choice)}
                    </Button>
                  ))}
                  <Button
                    variant="ghost"
                    data-slot="snooze-choice"
                    onClick={() => setPicking(true)}
                    className="h-auto min-h-12 w-full justify-start gap-3 rounded-item px-3 font-normal"
                  >
                    <CalendarClock aria-hidden />
                    Pick a date and time
                  </Button>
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
      <DropdownMenuTrigger render={children} />
      <DropdownMenuContent
        align="end"
        data-slot="snooze-menu"
        className={cn("min-w-64", picking && "w-80 p-3")}
      >
        {picking ? (
          pick
        ) : (
          <DropdownMenuGroup>
            <DropdownMenuLabel>Snooze until</DropdownMenuLabel>
            {choices.map((choice) => (
              <DropdownMenuItem
                key={choice.key}
                data-slot="snooze-choice"
                onClick={() => snooze(choice.until)}
                className="min-h-9 gap-3"
              >
                {rowText(choice)}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              data-slot="snooze-choice"
              closeOnClick={false}
              onClick={() => setPicking(true)}
              className="min-h-9"
            >
              <CalendarClock aria-hidden />
              Pick a date and time
            </DropdownMenuItem>
          </DropdownMenuGroup>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
