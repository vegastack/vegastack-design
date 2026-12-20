"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Button } from "@/components/ui/button";
import { TimeZoneProvider } from "@/components/ui/relative-time";
import { SnoozeMenu, type SnoozeChoice } from "@/components/ui/snooze-menu";

/** The viewer's own zone, so Pick a date and time reads the day and time they chose. */
const TIME_ZONE =
  typeof Intl === "undefined"
    ? "UTC"
    : Intl.DateTimeFormat().resolvedOptions().timeZone;

const NOW = Date.now();
const HOUR = 60 * 60_000;
const DAY = 24 * HOUR;

/** At 9:30 on the day `days` from today, in the viewer's zone. */
function at930(days: number) {
  const day = new Date(NOW + days * DAY);
  day.setHours(9, 30, 0, 0);
  return day.toISOString();
}

/** The three choices as the server serves them: the words, the time each returns, the instant. */
const CHOICES: readonly SnoozeChoice[] = [
  {
    key: "hour",
    label: "In 1 hour",
    until: new Date(NOW + HOUR).toISOString(),
  },
  {
    key: "next-working-day",
    label: "Next working day",
    timeLabel: "Tomorrow, 9:30",
    until: at930(1),
  },
  {
    key: "next-week",
    label: "Next week",
    timeLabel: "Mon, 9:30",
    until: at930((8 - new Date(NOW).getDay()) % 7 || 7),
  },
];

/** Pick a date and time goes no further than 30 days out. */
const MAX_UNTIL = new Date(NOW + 30 * DAY).toISOString();

/** The three choices with their times, then Pick a date and time: a calendar, a time and a named button. */
export function snoozeMenu(): ReactNode {
  const [until, setUntil] = useState<string | null>(null);
  return (
    <Wrapper className="min-h-48 flex-col">
      <TimeZoneProvider
        timeZone={TIME_ZONE}
        dateFormat={{ dateStyle: "dmy", hourCycle: "h23" }}
      >
        <SnoozeMenu choices={CHOICES} maxUntil={MAX_UNTIL} onSnooze={setUntil}>
          <Button variant="outline" size="sm">
            Snooze
          </Button>
        </SnoozeMenu>
      </TimeZoneProvider>
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {until
          ? `Snoozed until ${new Date(until).toLocaleString("en-GB", {
              weekday: "short",
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })}`
          : "Not snoozed."}
      </p>
    </Wrapper>
  );
}

/** Open on arrival (`defaultOpen`), as docs and design states show it. */
export function snoozeMenuOpen(): ReactNode {
  return (
    <Wrapper className="min-h-72 flex-col items-end">
      <TimeZoneProvider
        timeZone={TIME_ZONE}
        dateFormat={{ dateStyle: "dmy", hourCycle: "h23" }}
      >
        <SnoozeMenu
          choices={CHOICES}
          maxUntil={MAX_UNTIL}
          onSnooze={() => {}}
          defaultOpen
        >
          <Button variant="ghost" size="sm">
            Snooze
          </Button>
        </SnoozeMenu>
      </TimeZoneProvider>
    </Wrapper>
  );
}
