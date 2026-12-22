import * as React from "react";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import {
  DateTime,
  DueLabel,
  formatRelativeLadder,
  RelativeTime,
  TimeZoneProvider,
  useDateTimeNow,
} from "./relative-time";
import { DayLine } from "./day-line";
import { ThreadRow } from "./thread-row";

// A fixed reference instant so every relative string is deterministic.
const NOW = Date.UTC(2026, 0, 15, 12, 0, 0);
test("refresh={false} freezes at mount time, not at an old request reference", async () => {
  const stale = Date.now() - 3 * 3_600_000;
  const screen = await render(
    <TimeZoneProvider timeZone="UTC" referenceNow={stale}>
      <RelativeTime
        mode="ago"
        date={Date.now() - 60_000}
        refresh={false}
        title={false}
      />
    </TimeZoneProvider>,
  );
  await expect.element(screen.getByText("1m ago")).toBeInTheDocument();
});

/* DS-11 — time zone, capitalize, format options, with time, and a plain label's box */

// 00:30 on 23 Sep in IST (UTC+5:30) is still 19:00 on 22 Sep in UTC.
const ZONE_NOW = Date.UTC(2026, 8, 22, 19, 0, 0);
// 22:30 on 22 Sep in IST, 17:00 on 22 Sep in UTC.
const ZONE_DATE = new Date(Date.UTC(2026, 8, 22, 17, 0, 0));

test("DS-11: the server render and the client render print the same text in a zone", async () => {
  const element = (
    <RelativeTime
      mode="day"
      capitalize
      date={ZONE_DATE}
      now={ZONE_NOW}
      timeZone="Asia/Kolkata"
      locale="en-US"
      title={false}
    />
  );
  const markup = renderToString(element);
  const screen = await render(element);
  const client = screen.container.querySelector("time")!.textContent!;
  expect(client).toBe("Yesterday");
  expect(markup).toContain(`>${client}</time>`);
});

/** Run `fn` as if the runtime's own locale were `tag` (a server started with a non-US `LANG`). */
function withRuntimeLocale<T>(tag: string, fn: () => T): T {
  const intl = Intl as { -readonly [K in keyof typeof Intl]: (typeof Intl)[K] };
  const proto = Date.prototype as unknown as {
    toLocaleString: (
      this: Date,
      locale?: string | string[],
      options?: Intl.DateTimeFormatOptions,
    ) => string;
  };
  const { DateTimeFormat, RelativeTimeFormat } = intl;
  const toLocaleString = proto.toLocaleString;
  const pick = (locale?: string | string[]) => locale ?? tag;
  intl.DateTimeFormat = class extends DateTimeFormat {
    constructor(
      locale?: string | string[],
      options?: Intl.DateTimeFormatOptions,
    ) {
      super(pick(locale), options);
    }
  } as typeof Intl.DateTimeFormat;
  intl.RelativeTimeFormat = class extends RelativeTimeFormat {
    constructor(
      locale?: string | string[],
      options?: Intl.RelativeTimeFormatOptions,
    ) {
      super(pick(locale), options);
    }
  } as typeof Intl.RelativeTimeFormat;
  proto.toLocaleString = function (locale, options) {
    return toLocaleString.call(this, pick(locale), options);
  };
  try {
    return fn();
  } finally {
    intl.DateTimeFormat = DateTimeFormat;
    intl.RelativeTimeFormat = RelativeTimeFormat;
    proto.toLocaleString = toLocaleString;
  }
}

test("with no locale, a server under a non-US LANG renders what the browser renders (en-US)", async () => {
  const element = (
    <RelativeTime
      date="2025-09-30T09:00:00.000Z"
      mode="day"
      now={NOW}
      timeZone="UTC"
      title={false}
    />
  );
  const server = withRuntimeLocale("en-GB", () => renderToString(element));
  // The stand-in runtime really is en-GB: its own default formats the date differently.
  expect(
    withRuntimeLocale("en-GB", () =>
      new Intl.DateTimeFormat(undefined, {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date("2025-09-30T09:00:00.000Z")),
    ),
  ).toBe("30 September 2025");
  const screen = await render(element);
  const client = screen.container.querySelector("time")!.textContent;
  expect(server).toContain(`>${client}<`);
  expect(client).toBe("September 30, 2025");
});

/** Run `fn` as if the runtime's own zone were `zone` (a server that isn't where the reader is). */
function withRuntimeZone<T>(zone: string, fn: () => T): T {
  const intl = Intl as { -readonly [K in keyof typeof Intl]: (typeof Intl)[K] };
  const { DateTimeFormat } = intl;
  const proto = Date.prototype;
  const own = {
    getFullYear: proto.getFullYear,
    getMonth: proto.getMonth,
    getDate: proto.getDate,
  };
  const part = (date: Date, type: "year" | "month" | "day") =>
    Number(
      new DateTimeFormat("en-US", {
        timeZone: zone,
        year: "numeric",
        month: "numeric",
        day: "numeric",
      })
        .formatToParts(date)
        .find((piece) => piece.type === type)!.value,
    );
  intl.DateTimeFormat = class extends DateTimeFormat {
    constructor(
      locale?: string | string[],
      options?: Intl.DateTimeFormatOptions,
    ) {
      super(locale, { ...options, timeZone: options?.timeZone ?? zone });
    }
  } as unknown as typeof Intl.DateTimeFormat;
  proto.getFullYear = function () {
    return part(this, "year");
  };
  proto.getMonth = function () {
    return part(this, "month") - 1;
  };
  proto.getDate = function () {
    return part(this, "day");
  };
  try {
    return fn();
  } finally {
    intl.DateTimeFormat = DateTimeFormat;
    Object.assign(proto, own);
  }
}

test("with no zone given, a server in another zone and a later browser clock hydrate cleanly", async () => {
  const at = Date.parse("2026-09-26T10:00:00Z");
  const fiveHours = at - 5 * 3_600_000;
  const element = (
    <>
      <RelativeTime date={fiveHours} now={at} title={false} />
      <RelativeTime
        date={fiveHours}
        now={at}
        mode="day"
        withTime
        title={false}
      />
      <DateTime
        date={fiveHours}
        variant="datetime"
        options={{ now: at }}
        title={false}
      />
      <RelativeTime date={fiveHours} title={false} />
      <DateTime date={fiveHours} title={false} />
      <DueLabel date={at + 9 * 86_400_000} title={false} />
    </>
  );
  vi.useFakeTimers({ toFake: ["Date"] });
  const container = document.createElement("div");
  document.body.append(container);
  const errors: unknown[] = [];
  let hydrated: ReturnType<typeof hydrateRoot> | undefined;
  try {
    vi.setSystemTime(at);
    // Midnight has just passed there, so "today" and the clock both read differently.
    container.innerHTML = withRuntimeZone("Pacific/Kiritimati", () =>
      renderToString(element),
    );
    vi.setSystemTime(at + 26 * 3_600_000);
    await React.act(async () => {
      hydrated = hydrateRoot(container, element, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    expect(errors).toEqual([]);
    // Hydrated, the reader's own zone and clock take over.
    expect(container.querySelector("time")!.textContent).toBe("5h");
  } finally {
    await React.act(async () => hydrated?.unmount());
    container.remove();
    vi.useRealTimers();
  }
});

test("request reference hydrates without errors and the shared clock continues ticking", async () => {
  vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
  vi.setSystemTime(NOW);
  const container = document.createElement("div");
  document.body.append(container);
  const errors: unknown[] = [];
  function GroupClock() {
    const now = useDateTimeNow();
    return <span data-testid="shared-clock">{now ?? "pending"}</span>;
  }
  const element = (
    <TimeZoneProvider timeZone="UTC" referenceNow={NOW}>
      <RelativeTime mode="ago" date={NOW - 50_000} title={false} />
      <RelativeTime mode="ago" date={NOW - 50_000} title={false} />
      <GroupClock />
    </TimeZoneProvider>
  );
  container.innerHTML = renderToString(element);
  expect(container.textContent).toBe(`50s ago50s ago${NOW}`);
  let hydrated: ReturnType<typeof hydrateRoot> | undefined;
  try {
    await React.act(async () => {
      hydrated = hydrateRoot(container, element, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    expect(container.textContent).toBe(`50s ago50s ago${NOW}`);
    await React.act(async () => {
      await vi.advanceTimersByTimeAsync(20_000);
    });
    expect(container.textContent).toBe(`1m ago1m ago${NOW + 20_000}`);
    expect(errors).toEqual([]);
    expect(vi.getTimerCount()).toBe(1);
  } finally {
    await React.act(async () => hydrated?.unmount());
    container.remove();
    vi.useRealTimers();
  }
});

test("DateTime and DueLabel use the request reference even if rendering crosses midnight", () => {
  const reference = Date.parse("2026-10-03T18:29:55Z");
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(reference + 10_000);
  try {
    const markup = renderToString(
      <TimeZoneProvider timeZone="Asia/Kolkata" referenceNow={reference}>
        <DateTime date="2026-10-03T12:00:00Z" title={false} />
        <DueLabel date="2026-10-03T12:00:00Z" title={false} />
      </TimeZoneProvider>,
    );
    expect(markup).toContain(">Today</time>");
    expect(markup).toContain(">Due today</time>");
  } finally {
    vi.useRealTimers();
  }
});

test("DateTime and DueLabel hydrate and update together across the effective-zone day boundary", async () => {
  const reference = Date.parse("2026-10-03T18:29:55Z");
  vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
  vi.setSystemTime(reference);
  const container = document.createElement("div");
  document.body.append(container);
  const errors: unknown[] = [];
  const element = (
    <TimeZoneProvider timeZone="Asia/Kolkata" referenceNow={reference}>
      <DateTime
        date="2026-10-03T12:00:00Z"
        title={false}
        data-testid="live-date"
      />
      <DateTime
        date="2026-10-03T12:00:00Z"
        title={false}
        options={{ now: reference }}
        data-testid="fixed-date"
      />
      <DateTime
        date="2026-10-03T12:00:00Z"
        title={false}
        options={{ absolute: true }}
        data-testid="absolute-date"
      />
      <DueLabel date="2026-10-03T12:00:00Z" title={false} />
    </TimeZoneProvider>
  );
  container.innerHTML = renderToString(element);
  let hydrated: ReturnType<typeof hydrateRoot> | undefined;
  try {
    await React.act(async () => {
      hydrated = hydrateRoot(container, element, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    expect(
      container.querySelector('[data-testid="live-date"]')?.textContent,
    ).toBe("Today");
    await React.act(async () => {
      await vi.advanceTimersByTimeAsync(10_000);
    });
    expect(
      container.querySelector('[data-testid="live-date"]')?.textContent,
    ).toBe("Yesterday");
    expect(
      container.querySelector('[data-testid="fixed-date"]')?.textContent,
    ).toBe("Today");
    expect(
      container.querySelector('[data-testid="absolute-date"]')?.textContent,
    ).toBe("Oct 3");
    expect(
      container.querySelector('[data-slot="due-label"]')?.textContent,
    ).toBe("Overdue 1d");
    expect(
      container
        .querySelector('[data-slot="due-label"]')
        ?.getAttribute("data-tone"),
    ).toBe("overdue");
    expect(errors).toEqual([]);
    expect(vi.getTimerCount()).toBe(1);
  } finally {
    await React.act(async () => hydrated?.unmount());
    container.remove();
    vi.useRealTimers();
  }
});

test("a thread row's times and a day line hydrate cleanly across midnight, then read the live clock", async () => {
  const late = Date.parse("2026-10-02T23:58:00Z");
  const next = late + 5 * 60_000;
  const lastRunAt = new Date(late - 3_600_000).toISOString();
  const until = new Date(next + 3_600_000).toISOString();
  vi.useFakeTimers({ toFake: ["Date"] });
  const container = document.createElement("div");
  document.body.append(container);
  const element = (
    <>
      <ThreadRow
        title="Digest"
        time="1h"
        origin={{
          kind: "automation",
          name: "Digest",
          lastRunAt,
          nextRunAt: null,
        }}
      />
      <ThreadRow title="Quote" time="2h" status={{ kind: "waiting", until }} />
      <DayLine date={lastRunAt} />
    </>
  );
  const errors: unknown[] = [];
  let root: ReturnType<typeof hydrateRoot> | undefined;
  try {
    vi.setSystemTime(late);
    container.innerHTML = renderToString(element);
    vi.setSystemTime(next);
    await React.act(async () => {
      root = hydrateRoot(container, element, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    expect(errors).toEqual([]);
    expect(
      container.querySelector("[data-slot=day-line]")?.textContent,
    ).toMatch(/Today|Yesterday/);
  } finally {
    await React.act(async () => root?.unmount());
    container.remove();
    vi.useRealTimers();
  }
});

test("without any zone the server fallback formats in UTC, so every runtime renders the same HTML", () => {
  const markup = renderToString(
    <>
      <DateTime date="2026-10-03T00:30:00Z" title={false} />
      <DueLabel date="2026-10-03T00:30:00Z" title={false} />
    </>,
  );
  expect(markup).toContain(">Oct 3</time>");
  expect(markup).toContain(">Due Oct 3</time>");
});

test("after hydration a stale request reference neither sets the cadence nor the formatted instant", async () => {
  const reference = Date.parse("2026-10-02T00:00:00Z");
  const current = Date.parse("2026-10-03T01:14:00Z");
  vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
  vi.setSystemTime(current);
  const container = document.createElement("div");
  document.body.append(container);
  const element = (
    <TimeZoneProvider timeZone="UTC" referenceNow={reference}>
      <RelativeTime mode="ago" date={current + 5 * 60_000} title={false} />
    </TimeZoneProvider>
  );
  container.innerHTML = renderToString(element);
  let hydrated: ReturnType<typeof hydrateRoot> | undefined;
  try {
    await React.act(async () => {
      hydrated = hydrateRoot(container, element, {
        onRecoverableError: () => {},
      });
    });
    expect(container.textContent).toBe("in 5m");
    await React.act(async () => {
      await vi.advanceTimersByTimeAsync(5 * 60_000);
    });
    expect(container.textContent).toBe("now");
  } finally {
    await React.act(async () => hydrated?.unmount());
    container.remove();
    vi.useRealTimers();
  }
});

test("the default ladder: now, 5m, 3h, Yesterday, a weekday, 15 Dec, 15 Dec 2025", async () => {
  // Thursday 15 January 2026, 12:00 UTC.
  const at = (offset: number) =>
    formatRelativeLadder(NOW + offset, { now: NOW, timeZone: "UTC" });
  expect(at(-10_000)).toBe("now");
  // Whole units, rounded down, the same both ways: never "60m".
  for (const [seconds, past, ahead] of [
    [44, "now", "now"],
    [59, "now", "now"],
    [60, "1m", "in 1m"],
    [3_599, "59m", "in 59m"],
    [3_600, "1h", "in 1h"],
  ] as const) {
    expect(at(-seconds * 1000)).toBe(past);
    expect(at(seconds * 1000)).toBe(ahead);
  }
  expect(at(-5 * 60_000)).toBe("5m");
  expect(at(-3 * 3_600_000)).toBe("3h");
  expect(at(-20 * 3_600_000)).toBe("Yesterday");
  expect(at(-3 * 86_400_000)).toBe("Mon");
  expect(at(5 * 60_000)).toBe("in 5m");
  const dmy = { dateStyle: "dmy", hourCycle: "h23" } as const;
  expect(
    formatRelativeLadder(Date.UTC(2026, 0, 2, 9), {
      now: NOW,
      timeZone: "UTC",
      dateFormat: dmy,
    }),
  ).toBe("2 Jan");
  expect(
    formatRelativeLadder(Date.UTC(2025, 11, 15, 9), {
      now: NOW,
      timeZone: "UTC",
      dateFormat: dmy,
    }),
  ).toBe("15 Dec 2025");
  const screen = await render(
    <RelativeTime date={NOW - 5 * 60_000} now={NOW} title={false} />,
  );
  await expect.element(screen.getByText("5m")).toBeVisible();
  // The deprecated `minimal` reads it too, never a bare "20h" or "3d".
  const old = await render(
    <RelativeTime
      date={NOW - 20 * 3_600_000}
      now={NOW}
      format="minimal"
      title={false}
    />,
  );
  await expect.element(old.getByText("Yesterday")).toBeVisible();
});
