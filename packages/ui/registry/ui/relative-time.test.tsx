import * as React from "react";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { render } from "vitest-browser-react";
import { expect, test, vi } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { TooltipProvider } from "./tooltip";
import {
  DateTime,
  DueLabel,
  RelativeTime,
  formatRelativeLadder,
  TimeZoneProvider,
  useDateTimeNow,
} from "./relative-time";
import {
  DEFAULT_DATE_FORMAT,
  formatDuration,
  formatLongDate,
  formatRelative,
  hourOfDay,
} from "../lib/date-time";

/**
 * The open tooltip popup, by slot.
 *
 * Base UI's Tooltip popup carries NO `role="tooltip"` and its trigger gets no `aria-describedby` —
 * deliberate upstream behaviour ("tooltips are visual-only"), inherited when Batch 2 of the shadcn
 * reset put Tooltip back on upstream's file. The accessible copy lives on the `<time>` itself,
 * which the tests above assert directly; the popup is located by its slot.
 */
async function openTooltip(container: Element) {
  return vi.waitUntil(() =>
    container.ownerDocument.querySelector('[data-slot="tooltip-content"]'),
  );
}

// A fixed reference instant so every relative string is deterministic.
const NOW = Date.UTC(2026, 0, 15, 12, 0, 0); // 2026-01-15T12:00:00Z
const ms = (n: number) => NOW + n;

test("request reference clock server-renders relative content without an absolute fallback", () => {
  const markup = renderToString(
    <TimeZoneProvider timeZone="UTC" referenceNow={NOW}>
      <RelativeTime mode="ago" date="2026-01-15T10:00:00.000Z" title={false} />
    </TimeZoneProvider>,
  );
  expect(markup).toContain("2h ago");
  expect(markup).toMatch(/datetime="2026-01-15T10:00:00\.000Z"/i);
});

test("without a request clock the server renders a clock-free absolute date, never a placeholder", () => {
  const markup = renderToString(
    <>
      <RelativeTime mode="ago" date={ms(-1000)} title={false} timeZone="UTC" />
      <DateTime date={ms(-1000)} title={false} timeZone="UTC" />
      <DateTime
        date={ms(-1000)}
        variant="datetime"
        title={false}
        timeZone="UTC"
      />
      <DateTime date={ms(-1000)} variant="time" title={false} timeZone="UTC" />
      <DueLabel date={ms(5 * 86_400_000)} title={false} timeZone="UTC" />
    </>,
  );
  expect(markup).not.toContain("…");
  expect(markup).toContain(">Jan 15</time>");
  expect(markup).toContain(">Jan 15 · 11:59 AM</time>");
  expect(markup).toContain(">11:59 AM</time>");
  expect(markup).toContain(">Due Jan 20</time>");
});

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

test("a controlled `now` server-renders the relative label with no swap", () => {
  const markup = renderToString(
    <RelativeTime
      mode="ago"
      date={new Date(ms(-2 * 3_600_000))}
      now={NOW}
      title={false}
      locale="en"
    />,
  );
  expect(markup).toContain("2h ago");
});

test('renders a past instant as "ago" copy', async () => {
  const date = new Date(ms(-2 * 3_600_000)); // 2 hours before NOW
  const screen = await render(
    <RelativeTime mode="ago" date={date} now={NOW} title={false} />,
  );
  await expect.element(screen.getByText("2h ago")).toBeInTheDocument();
});

test("the default is the compact house form, with no periods", async () => {
  const cases: [number, string][] = [
    [-30_000, "now"],
    [-19 * 60_000, "19m ago"],
    [-3 * 3_600_000, "3h ago"],
    [-2 * 86_400_000, "2d ago"],
    [-3 * 7 * 86_400_000, "3w ago"],
    [-5 * 30 * 86_400_000, "5mo ago"],
    [-400 * 86_400_000, "1y ago"],
  ];
  for (const [delta, label] of cases) {
    const screen = await render(
      <RelativeTime
        mode="ago"
        date={new Date(ms(delta))}
        now={NOW}
        title={false}
      />,
    );
    await expect.element(screen.getByText(label)).toBeInTheDocument();
    expect(screen.container.textContent).not.toContain(".");
    await screen.unmount();
  }
});

test('format="minimal" drops the suffix; format="long" spells the unit', async () => {
  const date = new Date(ms(-19 * 60_000));
  const minimal = await render(
    <RelativeTime date={date} now={NOW} title={false} format="minimal" />,
  );
  await expect.element(minimal.getByText("19m")).toBeInTheDocument();
  const long = await render(
    <RelativeTime date={date} now={NOW} title={false} format="long" />,
  );
  await expect.element(long.getByText("19 minutes ago")).toBeInTheDocument();
});

test('renders a future instant as "in …" copy', async () => {
  const date = new Date(ms(3 * 86_400_000)); // 3 days after NOW
  const screen = await render(
    <RelativeTime mode="ago" date={date} now={NOW} title={false} />,
  );
  await expect.element(screen.getByText("in 3d")).toBeInTheDocument();
});

test('collapses a sub-minute delta to "now"', async () => {
  const screen = await render(
    <RelativeTime
      mode="ago"
      date={new Date(ms(-5_000))}
      now={NOW}
      title={false}
    />,
  );
  await expect.element(screen.getByText("now")).toBeInTheDocument();
});

test("renders a semantic <time> with an ISO dateTime + data-slot", async () => {
  const date = new Date(ms(-3_600_000));
  const screen = await render(
    <RelativeTime mode="ago" date={date} now={NOW} title={false} />,
  );
  const el = screen.getByText("1h ago");
  await expect.element(el).toHaveAttribute("dateTime", date.toISOString());
  await expect.element(el).toHaveAttribute("data-slot", "relative-time");
});

test("accepts an ISO string and an epoch-number date", async () => {
  const iso = await render(
    <RelativeTime
      mode="ago"
      date="2026-01-15T10:00:00.000Z"
      now={NOW}
      title={false}
    />,
  );
  await expect.element(iso.getByText("2h ago")).toBeInTheDocument();

  const num = await render(
    <RelativeTime mode="ago" date={ms(-60_000)} now={NOW} title={false} />,
  );
  await expect.element(num.getByText("1m ago")).toBeInTheDocument();
});

test("day mode labels adjacent days and sets data-mode", async () => {
  const yesterday = await render(
    <RelativeTime
      date={new Date(ms(-86_400_000))}
      now={NOW}
      mode="day"
      title={false}
    />,
  );
  const el = yesterday.getByText("yesterday");
  await expect.element(el).toBeInTheDocument();
  await expect.element(el).toHaveAttribute("data-mode", "day");

  const tomorrow = await render(
    <RelativeTime
      date={new Date(ms(86_400_000))}
      now={NOW}
      mode="day"
      title={false}
    />,
  );
  await expect.element(tomorrow.getByText("tomorrow")).toBeInTheDocument();
});

test("day mode falls back to an absolute date for distant days", async () => {
  // Same calendar year → month + day, no year.
  const sameYear = await render(
    <RelativeTime
      date={new Date(Date.UTC(2026, 2, 15, 12))}
      now={NOW}
      mode="day"
      title={false}
    />,
  );
  await expect.element(sameYear.getByText("March 15")).toBeInTheDocument();

  // Different year → month, day, year.
  const otherYear = await render(
    <RelativeTime
      date={new Date(Date.UTC(2024, 2, 15, 12))}
      now={NOW}
      mode="day"
      title={false}
    />,
  );
  await expect
    .element(otherYear.getByText("March 15, 2024"))
    .toBeInTheDocument();
});

test("renders an invalid date as an empty <time> with no dateTime", async () => {
  const screen = await render(
    <RelativeTime
      mode="ago"
      date="not-a-date"
      now={NOW}
      title={false}
      data-testid="rt"
    />,
  );
  const el = screen.getByTestId("rt");
  await expect.element(el).toBeInTheDocument();
  await expect.element(el).not.toHaveAttribute("dateTime");
});

test("projects the <time> itself as the tooltip trigger (focusable)", async () => {
  const date = new Date(ms(-2 * 3_600_000));
  const screen = await render(
    <TooltipProvider>
      <RelativeTime mode="ago" date={date} now={NOW} />
    </TooltipProvider>,
  );
  // The <time> stays the rendered element (Base UI projects its trigger handlers
  // onto it) and becomes keyboard-focusable so the absolute date is reachable.
  const el = screen.getByText("2h ago");
  expect(el.element().tagName).toBe("TIME");
  await expect.element(el).toHaveAttribute("data-slot", "relative-time");
  await expect.element(el).toHaveAttribute("tabindex", "0");
});

test("reveals the absolute date-time on focus", async () => {
  const date = new Date(ms(-2 * 3_600_000)); // 2026-01-15T10:00:00Z
  const screen = await render(
    <TooltipProvider>
      <RelativeTime mode="ago" date={date} now={NOW} locale="en-US" />
    </TooltipProvider>,
  );
  // Focus opens the tooltip instantly (no hover delay). The preceding test separately proves the
  // projected <time> is a real tab stop; target it here so this assertion measures the focus
  // behavior rather than inheriting Firefox's document-level Tab cursor from earlier tests.
  (screen.getByText("2h ago").element() as HTMLElement).focus();
  // Base UI's Tooltip popup carries NO `role="tooltip"` and the trigger gets no
  // `aria-describedby` — deliberate upstream behaviour ("tooltips are visual-only"), inherited
  // when Batch 2 of the shadcn reset put Tooltip back on upstream's file. Locate the popup by its
  // slot; `relative-time.tsx` is what carries the accessible copy, on the <time> itself.
  const tip = await openTooltip(screen.container);
  // The tooltip also renders the time of day, which depends on the host timezone.
  expect(tip?.textContent ?? "").toContain("Jan 15, 2026");
});

test("accepts a custom tooltip label", async () => {
  const screen = await render(
    <TooltipProvider>
      <RelativeTime
        mode="ago"
        date={new Date(ms(-3_600_000))}
        now={NOW}
        title="Created at launch"
      />
    </TooltipProvider>,
  );
  (screen.getByText("1h ago").element() as HTMLElement).focus();
  expect((await openTooltip(screen.container)).textContent).toBe(
    "Created at launch",
  );
});

test("renders a bare <time> with no tooltip when title is false", async () => {
  const screen = await render(
    <RelativeTime
      mode="ago"
      date={new Date(ms(-3_600_000))}
      now={NOW}
      title={false}
    />,
  );
  const el = screen.getByText("1h ago");
  await expect.element(el).not.toHaveAttribute("data-slot", "tooltip-trigger");
  await expect.element(el).toHaveAttribute("data-slot", "relative-time");
});

test("no a11y violations", async () => {
  const screen = await render(
    <TooltipProvider>
      <RelativeTime mode="ago" date={new Date(ms(-90 * 60_000))} now={NOW} />
    </TooltipProvider>,
  );
  await expectNoA11yViolations(screen.container);
});

test("no a11y violations (tooltip open)", async () => {
  const screen = await render(
    <TooltipProvider>
      <RelativeTime mode="ago" date={new Date(ms(-90 * 60_000))} now={NOW} />
    </TooltipProvider>,
  );
  (screen.getByText("1h ago").element() as HTMLElement).focus();
  await openTooltip(screen.container);
  // axe the portaled popup, which lands outside the test container.
  await expectNoA11yViolations(screen.container.ownerDocument.body);
});

test("forwards ref to the <time> element", async () => {
  const ref = React.createRef<HTMLTimeElement>();
  await render(
    <RelativeTime
      mode="ago"
      ref={ref}
      date={new Date(ms(-3_600_000))}
      now={NOW}
      title={false}
    />,
  );
  expect(ref.current).toBeInstanceOf(HTMLTimeElement);
  expect(ref.current?.dataset.slot).toBe("relative-time");
});

/* DS-11 — time zone, capitalize, format options, with time, and a plain label's box */

// 00:30 on 23 Sep in IST (UTC+5:30) is still 19:00 on 22 Sep in UTC.
const ZONE_NOW = Date.UTC(2026, 8, 22, 19, 0, 0);
// 22:30 on 22 Sep in IST, 17:00 on 22 Sep in UTC.
const ZONE_DATE = new Date(Date.UTC(2026, 8, 22, 17, 0, 0));

test("DS-11: timeZone decides the calendar day", async () => {
  const screen = await render(
    <>
      <RelativeTime
        mode="day"
        date={ZONE_DATE}
        now={ZONE_NOW}
        timeZone="Asia/Kolkata"
        locale="en-US"
        title={false}
        data-testid="ist"
      />
      <RelativeTime
        mode="day"
        date={ZONE_DATE}
        now={ZONE_NOW}
        timeZone="UTC"
        locale="en-US"
        title={false}
        data-testid="utc"
      />
    </>,
  );
  await expect
    .element(screen.getByTestId("ist"))
    .toHaveTextContent("yesterday");
  await expect.element(screen.getByTestId("utc")).toHaveTextContent("today");
});

test("DS-11: capitalize upper-cases a standalone label", async () => {
  const screen = await render(
    <RelativeTime
      mode="day"
      capitalize
      date={ZONE_DATE}
      now={ZONE_NOW}
      timeZone="UTC"
      locale="en-US"
      title={false}
    />,
  );
  await expect.element(screen.getByText("Today")).toBeInTheDocument();
});

test("DS-11: formatOptions shapes the absolute date, and the year appears only for another year", async () => {
  const screen = await render(
    <>
      <RelativeTime
        mode="day"
        date={new Date(Date.UTC(2026, 8, 2, 12))}
        now={ZONE_NOW}
        timeZone="UTC"
        locale="en-US"
        formatOptions={{ month: "short", day: "numeric" }}
        title={false}
        data-testid="same-year"
      />
      <RelativeTime
        mode="day"
        date={new Date(Date.UTC(2025, 8, 2, 12))}
        now={ZONE_NOW}
        timeZone="UTC"
        locale="en-US"
        formatOptions={{ month: "short", day: "numeric" }}
        title={false}
        data-testid="last-year"
      />
    </>,
  );
  await expect
    .element(screen.getByTestId("same-year"))
    .toHaveTextContent("Sep 2");
  await expect
    .element(screen.getByTestId("last-year"))
    .toHaveTextContent("Sep 2, 2025");
});

test("DS-11: withTime appends the time of day in the given zone", async () => {
  const screen = await render(
    <RelativeTime
      mode="day"
      withTime
      capitalize
      date={ZONE_DATE}
      now={ZONE_NOW}
      timeZone="UTC"
      locale="en-US"
      title={false}
    />,
  );
  await expect.element(screen.getByText("Today, 5:00 PM")).toBeInTheDocument();
});

test("DS-11: the tooltip label is formatted in the same zone", async () => {
  const screen = await render(
    <TooltipProvider>
      <RelativeTime
        mode="day"
        date={ZONE_DATE}
        now={ZONE_NOW}
        timeZone="Asia/Kolkata"
        locale="en-US"
      />
    </TooltipProvider>,
  );
  (screen.getByText("yesterday").element() as HTMLElement).focus();
  const tip = await openTooltip(screen.container);
  expect(tip?.textContent ?? "").toContain("Sep 22, 2026 · 10:30 PM");
});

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

test("request reference clocks preserve calendar-relative SSR in each zone", () => {
  for (const timeZone of ["Asia/Kolkata", "Pacific/Auckland"]) {
    const markup = renderToString(
      <TimeZoneProvider timeZone={timeZone} referenceNow={ZONE_NOW}>
        <RelativeTime date={ZONE_DATE} mode="day" title={false} />
      </TimeZoneProvider>,
    );
    const controlled = renderToString(
      <RelativeTime
        date={ZONE_DATE}
        mode="day"
        title={false}
        timeZone={timeZone}
        now={ZONE_NOW}
      />,
    );
    expect(markup).toBe(controlled);
  }
});

test("DS-11: a plain label is inline text; only a tooltip trigger owns the 24px box", async () => {
  const screen = await render(
    <TooltipProvider>
      <RelativeTime
        mode="ago"
        date={new Date(ms(-3_600_000))}
        now={NOW}
        title={false}
      />
      <RelativeTime mode="ago" date={new Date(ms(-7_200_000))} now={NOW} />
    </TooltipProvider>,
  );
  const plain = screen.getByText("1h ago").element();
  const trigger = screen.getByText("2h ago").element();
  expect(plain.className).not.toContain("min-h-6");
  expect(plain.className).not.toContain("inline-flex");
  expect(plain.className).not.toContain("tabular-nums");
  expect(trigger.className).toContain("min-h-6");
  expect(trigger.className).toContain("inline-flex");
});

test("no a11y violations — day mode with time zone, capitalized, with time", async () => {
  const screen = await render(
    <TooltipProvider>
      <RelativeTime
        mode="day"
        withTime
        capitalize
        date={ZONE_DATE}
        now={ZONE_NOW}
        timeZone="Asia/Kolkata"
        locale="en-US"
      />
    </TooltipProvider>,
  );
  await expectNoA11yViolations(screen.container);
});

test("DS-11: a dateStyle formatOptions renders another year and withTime without throwing", async () => {
  const screen = await render(
    <RelativeTime
      mode="day"
      withTime
      date={new Date(Date.UTC(2025, 8, 2, 12))}
      now={ZONE_NOW}
      timeZone="UTC"
      locale="en-US"
      formatOptions={{ dateStyle: "medium" }}
      title={false}
      data-testid="styled"
    />,
  );
  await expect
    .element(screen.getByTestId("styled"))
    .toHaveTextContent("Sep 2, 2025, 12:00 PM");
});

test("formatDuration long style, formatLongDate and hourOfDay", () => {
  expect(formatDuration(3_600, { style: "long" })).toBe("1 hour");
  expect(formatDuration(4_500, { style: "long" })).toBe("1 hour 15 minutes");
  expect(formatDuration(604_800, { style: "long" })).toBe("7 days");
  expect(formatDuration(4_504, { style: "long", clock: true })).toBe("1:15:04");
  const at = Date.UTC(2026, 8, 24, 3); // Thu Sep 24, 08:30 in Kolkata
  const o = { timeZone: "Asia/Kolkata", now: at };
  expect(formatLongDate(at, o)).toBe("Thursday, September 24");
  expect(formatLongDate(at, { ...o, locale: "en-IN" })).toBe(
    "Thursday, 24 September",
  );
  expect(formatLongDate(Date.UTC(2025, 8, 24, 3), o)).toBe(
    "Wednesday, September 24, 2025",
  );
  expect(hourOfDay(at, { timeZone: "Asia/Kolkata" })).toBe(8);
  expect(
    hourOfDay(Date.UTC(2026, 8, 23, 18, 40), { timeZone: "Asia/Kolkata" }),
  ).toBe(0);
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

test("shared clock without a request reference has an explicit SSR pending state", () => {
  function Clock() {
    return <span>{useDateTimeNow() ?? "pending"}</span>;
  }
  expect(renderToString(<Clock />)).toBe("<span>pending</span>");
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

test("formatRelative counts the past in whole units and rounds the future", () => {
  const now = Date.UTC(2026, 9, 14, 12);
  const day = 86_400_000;
  // A deadline set 7 days out, read a minute later: "in 7 days", not "in 6 days".
  expect(formatRelative(now + 7 * day - 60_000, { now, style: "long" })).toBe(
    "in 7 days",
  );
  expect(formatRelative(now + 7 * day - 60_000, { now })).toBe("in 7d");
  expect(
    formatRelative(now + 6 * day + 2 * 3_600_000, { now, style: "long" }),
  ).toBe("in 6 days");
  // Exactly 7 days out, or a little past: still "in 7 days", never "in 1 week" for the same
  // deadline; a week only once it rounds past 7 days.
  expect(formatRelative(now + 7 * day, { now, style: "long" })).toBe(
    "in 7 days",
  );
  expect(formatRelative(now + 7 * day + 60_000, { now })).toBe("in 7d");
  expect(formatRelative(now + 8 * day, { now, style: "long" })).toBe(
    "in 1 week",
  );
  // The past still counts completed units.
  expect(formatRelative(now - 7 * day + 60_000, { now, style: "long" })).toBe(
    "6 days ago",
  );
  expect(formatRelative(now - 7 * day + 60_000, { now, style: "suffix" })).toBe(
    "6d ago",
  );
});

test("TimeZoneProvider's DEFAULT_DATE_FORMAT renders what no dateFormat renders, byte for byte", () => {
  const now = Date.UTC(2026, 2, 20, 12);
  const cases: React.ReactElement[] = [
    <RelativeTime
      key="a"
      mode="day"
      date={Date.UTC(2026, 2, 15, 15, 5)}
      now={now}
      timeZone="UTC"
      withTime
      title={false}
    />,
    <RelativeTime
      key="b"
      mode="day"
      date={Date.UTC(2025, 2, 15, 15, 5)}
      now={now}
      timeZone="UTC"
      withTime
      title={false}
    />,
    <RelativeTime
      key="c"
      mode="day"
      date={Date.UTC(2026, 2, 19, 9, 0)}
      now={now}
      timeZone="UTC"
      withTime
      title={false}
    />,
    <RelativeTime
      key="d"
      mode="day"
      date={Date.UTC(2026, 2, 1)}
      now={now}
      timeZone="UTC"
      title={false}
    />,
    <DateTime
      key="e"
      date={Date.UTC(2026, 1, 3, 9, 4)}
      variant="datetime"
      options={{ now }}
      timeZone="UTC"
      title={false}
    />,
    <DueLabel
      key="f"
      date={Date.UTC(2026, 3, 30)}
      timeZone="UTC"
      title={false}
    />,
  ];
  for (const element of cases) {
    const bare = renderToString(
      <TimeZoneProvider timeZone="UTC" referenceNow={now}>
        {element}
      </TimeZoneProvider>,
    );
    const styled = renderToString(
      <TimeZoneProvider
        timeZone="UTC"
        referenceNow={now}
        dateFormat={DEFAULT_DATE_FORMAT}
      >
        {element}
      </TimeZoneProvider>,
    );
    expect(styled).toBe(bare);
  }
});

test("TimeZoneProvider's dateFormat writes RelativeTime, DateTime and DueLabel in its order and clock", () => {
  const now = Date.UTC(2026, 2, 20, 12);
  const html = renderToString(
    <TimeZoneProvider
      timeZone="UTC"
      referenceNow={now}
      dateFormat={{ dateStyle: "dmy", hourCycle: "h23" }}
    >
      <RelativeTime
        mode="day"
        date={Date.UTC(2026, 2, 15, 15, 5)}
        now={now}
        withTime
        title={false}
      />
      <DateTime
        date={Date.UTC(2026, 1, 3, 9, 4)}
        variant="datetime"
        options={{ now }}
        title={false}
      />
      <DueLabel date={Date.UTC(2026, 3, 30)} title={false} />
    </TimeZoneProvider>,
  );
  expect(html).toContain("15 March at 15:05");
  expect(html).toContain("3 Feb · 09:04");
  expect(html).toContain("Due 30 Apr");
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
});
