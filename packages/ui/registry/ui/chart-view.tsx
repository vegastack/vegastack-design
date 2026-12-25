// @vegastack chart-view@0.205.10 sha256-/D0cU36nh/uPYZO9e9ol5AAxlmyUYltM3lug3s8dbKU=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import type { DateFormat } from "@/lib/date-time";
import { checkChartPayload } from "@/lib/chart-check";
import type { ChartPayload, ChartRow } from "@/lib/chart-spec";
import {
  barPath,
  buildChartScene,
  CHART_WIDTHS,
  chartTable,
  safeChartSummary,
  statCards,
  type ChartHit,
  type ChartLegendItem,
  type ChartMark,
  type ChartScene,
  type ChartTableModel,
  type ChartValueText,
} from "@/lib/chart-scene";
import { KpiCard, KpiGrid } from "@/components/ui/kpi-card";
import { Button } from "@/components/ui/button";
import { useNumberFormat } from "@/components/ui/relative-time";
import { useOverflow } from "@/components/ui/use-overflow";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

/* ------------------------------------------------------------------------------------------------
 * Chart — draws a ChartSpec payload: every kind from one spec, on web, in chat and on pages. The
 * geometry is `chart-scene`'s (the same marks `renderChartSvg` writes for exports), so the live
 * chart and an exported image match.
 *
 * - Hover or tap a column, bar, slice or cell for its values; the comparison is a dashed grey
 *   line. The legend's items are buttons that hide and show a series.
 * - Keyboard: the plot is one tab stop; ←/→ (and ↑/↓) move between points, Home/End jump to the
 *   ends, Enter opens the point (`onSelect`, the drill-down), Escape clears. Each move is announced.
 * - The summary is the accessible description. `view="table"` shows the same numbers as a table.
 * - `stats` draws stat cards (KpiCard) and `table` a table. An invalid payload shows its summary,
 *   never a blank space or a broken chart.
 * - The width is measured; `layout` sets the first render's width (chat 560, page 720) so a
 *   server render and the first paint agree.
 * ----------------------------------------------------------------------------------------------*/

/** Props for `Chart`. */
export interface ChartProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "children" | "onSelect"
> {
  /** The payload to draw; validated here with `checkChartPayload`. */
  payload: unknown;
  /**
   * The chart, or its numbers as a table.
   * @default "chart"
   */
  view?: "chart" | "table";
  /**
   * The width the first render assumes before it measures: a chat message or a page's reading
   * column.
   * @default "page"
   */
  layout?: "chat" | "page";
  /**
   * The workspace's date order for date axes and the table.
   * @default undefined
   */
  dateFormat?: DateFormat;
  /**
   * A point was opened (click, tap or Enter): its row, for a drill-down. Without it points are
   * not clickable.
   * @default undefined
   */
  onSelect?: (row: ChartRow, index: number) => void;
  /**
   * A row to keep highlighted (the one a drill-down panel shows).
   * @default undefined
   */
  selectedIndex?: number;
  /**
   * Hide the legend (a card that draws its own).
   * @default false
   */
  hideLegend?: boolean;
  /**
   * Exact words for a value in the tooltip and the table view, by column and row (a cost to the
   * cent, "At least $3.10"); `undefined` keeps the format's text. Axis ticks stay numeric.
   * @default undefined
   */
  valueText?: ChartValueText;
}

/** One mark as SVG. */
function Mark({
  mark,
  dim,
  hatch,
}: {
  mark: ChartMark;
  /** The opacity of a mark set back behind the hovered or selected one; `false` draws it full. */
  dim: number | false;
  /** This chart's own hatch pattern id, so two charts on a page never share an id. */
  hatch: string;
}): React.ReactElement | null {
  const opacity = dim === false ? undefined : dim;
  switch (mark.t) {
    case "rect":
      if (mark.fill === "url(#chart-hatch)")
        return (
          <rect
            x={mark.x}
            y={mark.y}
            width={mark.w}
            height={mark.h}
            fill={`url(#${hatch})`}
          />
        );
      return mark.r ? (
        <path
          d={barPath(mark.x, mark.y, mark.w, mark.h, mark.r, mark.round)}
          fill={mark.fill}
          stroke={mark.stroke}
          strokeWidth={mark.stroke ? 1 : undefined}
          opacity={opacity}
        />
      ) : (
        <rect
          x={mark.x}
          y={mark.y}
          width={mark.w}
          height={mark.h}
          fill={mark.fill}
          stroke={mark.stroke}
          strokeWidth={mark.stroke ? 1 : undefined}
          opacity={opacity}
        />
      );
    case "path":
      return (
        <path
          d={mark.d}
          fill={mark.fill ?? "none"}
          fillOpacity={mark.fillOpacity}
          stroke={mark.stroke}
          strokeWidth={mark.width}
          strokeDasharray={mark.dash}
          strokeLinejoin="round"
          strokeLinecap="round"
          opacity={opacity}
        />
      );
    case "line":
      return (
        <line
          x1={mark.x1}
          y1={mark.y1}
          x2={mark.x2}
          y2={mark.y2}
          stroke={mark.stroke}
          strokeWidth={mark.width ?? 1}
          strokeDasharray={mark.dash}
        />
      );
    case "circle":
      return (
        <circle
          cx={mark.cx}
          cy={mark.cy}
          r={mark.r}
          fill={mark.fill}
          stroke={mark.stroke}
          strokeWidth={
            mark.fill === "none" ? 26 : mark.stroke ? 1.5 : undefined
          }
          opacity={opacity}
        />
      );
    case "text":
      return (
        <text
          x={mark.x}
          y={mark.y}
          fill={mark.fill}
          fontSize={mark.size}
          fontWeight={mark.weight}
          textAnchor={mark.anchor}
          className={mark.tabular ? "tabular-nums" : undefined}
        >
          {mark.text}
        </text>
      );
  }
}

/**
 * The legend: each item a toggle when `onToggle` is given.
 *
 * @example
 * <ChartLegendList items={scene.legend} hidden={hidden} onToggle={toggle} />
 */
export function ChartLegendList({
  items,
  hidden,
  onToggle,
  className,
}: {
  items: readonly ChartLegendItem[];
  hidden?: ReadonlySet<string>;
  onToggle?: (key: string) => void;
  className?: string;
}) {
  if (!items.length) return null;
  return (
    <ul
      data-slot="chart-legend"
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-0.5 text-xs text-muted-foreground",
        className,
      )}
    >
      {items.map((item) => {
        const off = hidden?.has(item.key) ?? false;
        // A line's swatch is drawn with its own pattern, so the legend matches the line.
        const swatch =
          item.mark === "box" ? (
            <svg
              aria-hidden
              data-mark="box"
              width="8"
              height="8"
              viewBox="0 0 8 8"
              className="shrink-0"
            >
              <rect width="8" height="8" rx="2" fill={item.color} />
            </svg>
          ) : (
            <svg
              aria-hidden
              data-mark={item.mark}
              width="14"
              height="4"
              viewBox="0 0 14 4"
              className="shrink-0"
            >
              <line
                x1="1"
                y1="2"
                x2="13"
                y2="2"
                stroke={item.color}
                strokeWidth="2"
                strokeLinecap={item.mark === "dash" ? undefined : "round"}
                strokeDasharray={item.mark === "dash" ? "4 3" : item.dash}
              />
            </svg>
          );
        const text = (
          <>
            {swatch}
            <span className="max-w-48 truncate">{item.label}</span>
            {item.detail ? (
              <span className="tabular-nums">{item.detail}</span>
            ) : null}
          </>
        );
        return (
          <li key={item.key} className="min-w-0">
            {onToggle ? (
              // A plain toggle: the legend's text with its swatch, no button chrome beyond the
              // focus tint every control takes. Off, it fades and is struck through.
              <Button
                variant="ghost"
                size="xs"
                aria-pressed={!off}
                onClick={() => onToggle(item.key)}
                className={cn(
                  "-mx-1 h-6 min-w-0 gap-1.5 px-1 font-normal text-muted-foreground hover:bg-transparent hover:bg-none hover:text-foreground aria-pressed:bg-transparent",
                  off && "line-through opacity-45",
                )}
              >
                {text}
              </Button>
            ) : (
              <span className="inline-flex h-6 min-w-0 items-center gap-1.5">
                {text}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * A payload's numbers as a table: the table view of every kind. `variant="data"` is full screen's
 * Data table: 12px muted headers, 44px rows, and on a narrow container a list — the first column as
 * the title, the next as the value at the right, the rest as a muted line under the title.
 *
 * @example
 * <ChartTableView table={chartTable(payload)} />
 * @example
 * <ChartTableView table={chartTable(payload)} variant="data" />
 */
export function ChartTableView({
  table,
  variant = "default",
  className,
}: {
  table: ChartTableModel;
  /** `data`: full screen's Data table, a list on a narrow container. @default "default" */
  variant?: "default" | "data";
  className?: string;
}) {
  const data = variant === "data";
  // A11Y-6: the table scrolls inside a 384px box; a tab stop only while it can scroll, so a keyboard
  // reaches the rows below the fold.
  const [node, setNode] = React.useState<HTMLDivElement | null>(null);
  const scrollable = useOverflow(node, { axis: "either" });
  return (
    <div
      ref={setNode}
      tabIndex={scrollable ? 0 : undefined}
      data-slot="chart-table"
      data-variant={variant}
      className={cn(
        "relative max-h-96 overflow-auto",
        data && "@container/chart-table",
        className,
      )}
    >
      <Table className={data ? "hidden @[30rem]/chart-table:table" : undefined}>
        <TableHeader>
          <TableRow>
            {table.columns.map((c) => (
              <TableHead
                key={c.field}
                scope="col"
                className={cn(
                  c.align === "end" && "text-end",
                  data && "h-9 text-xs font-normal text-muted-foreground",
                )}
              >
                {c.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {table.rows.map((row, i) => (
            <TableRow key={i}>
              {row.map((cell, j) => (
                <TableCell
                  key={j}
                  className={cn(
                    // Words give way before the numbers beside them do.
                    table.columns[j]?.align === "end"
                      ? "text-end tabular-nums"
                      : "min-w-28 wrap-break-word whitespace-normal",
                    data && "h-11",
                    data && cell === "—" && "text-muted-foreground",
                  )}
                >
                  {cell}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {data ? (
        <ul
          data-slot="chart-table-list"
          className="flex flex-col @[30rem]/chart-table:hidden"
        >
          {table.rows.map((row, i) => {
            const rest = row
              .slice(2)
              .map((cell, j) => `${table.columns[j + 2]?.label ?? ""} ${cell}`);
            return (
              <li
                key={i}
                className="flex min-h-12 items-center gap-3 border-b border-border px-2 py-1.5 text-sm last:border-b-0"
              >
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium">{row[0]}</span>
                  {rest.length ? (
                    <span className="truncate text-xs text-muted-foreground">
                      {rest.join(" · ")}
                    </span>
                  ) : null}
                </div>
                {row.length > 1 ? (
                  <span className="shrink-0 tabular-nums">
                    <span className="sr-only">{table.columns[1]?.label} </span>
                    {row[1]}
                  </span>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

/** A donut draws its legend beside it from this container width, in rem (the placeholder's `@[30rem]`). */
const DONUT_BESIDE_REM = 30;

/** The root font size in px (16 where there is no document: a server render never draws). */
function rootFontPx(): number {
  if (typeof document === "undefined") return 16;
  return parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
}

/**
 * The plot's width, measured; `fallback` until the first measure. `measured` turns true once the
 * width is read (before the first paint on the client), so nothing is drawn at a width the plot
 * doesn't have: a server render, and the page until it hydrates, would otherwise show the
 * fallback's layout scaled into a narrower box — shrunken text, a donut's legend beside it and
 * clipped.
 */
function useWidth(fallback: number) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(fallback);
  const [measured, setMeasured] = React.useState(false);
  React.useLayoutEffect(() => {
    const el = ref.current;
    // Nothing to measure with: draw at the fallback rather than never.
    if (!el || typeof ResizeObserver === "undefined") {
      setMeasured(true);
      return;
    }
    // Measured only by a real width: a plot mounted hidden (no width yet) waits for its reveal.
    const read = () => {
      const w = Math.round(el.clientWidth);
      if (w > 0) {
        setWidth(w);
        setMeasured(true);
      }
    };
    read();
    // Measured in the next frame, so a width change never re-enters the observer's own loop.
    let frame = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(read);
    });
    ro.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, []);
  return [ref, width, measured] as const;
}

/** The tooltip for a hit, kept inside the plot. */
function Tip({
  hit,
  width,
  onEnter,
}: {
  hit: ChartHit;
  width: number;
  onEnter?: () => void;
}) {
  // 184px wide, centred on the point and kept inside the plot.
  const left = Math.min(Math.max(hit.ax, 92), width - 92);
  return (
    <div
      data-slot="chart-tooltip"
      role="presentation"
      onPointerEnter={onEnter}
      className="absolute z-10 grid w-46 -translate-x-1/2 -translate-y-full gap-1 rounded-item border border-border bg-popover px-2.5 py-2 text-xs text-popover-foreground shadow-md"
      style={{ left, top: Math.max(hit.ay - 8, 0) }}
    >
      <div className="truncate font-semibold">{hit.title}</div>
      {hit.rows.map((r) => (
        <div
          key={r.key}
          className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2"
        >
          {r.dashed ? (
            <span
              aria-hidden
              className="h-0 w-3 shrink-0 border-t-2 border-dashed"
              style={{ borderColor: r.color }}
            />
          ) : (
            <svg
              aria-hidden
              width="8"
              height="8"
              viewBox="0 0 8 8"
              className="shrink-0"
            >
              <rect width="8" height="8" rx="2" fill={r.color} />
            </svg>
          )}
          <span className="truncate text-muted-foreground">{r.label}</span>
          <span className="text-end font-medium whitespace-nowrap text-foreground tabular-nums">
            {r.value}
          </span>
        </div>
      ))}
    </div>
  );
}

const hitText = (hit: ChartHit) =>
  `${hit.title}: ${hit.rows.map((r) => `${r.label} ${r.value}`).join(", ")}`;

/** The live plot of a non-stats, non-table payload. */
function Plot({
  payload,
  layout,
  dateFormat,
  onSelect,
  selectedIndex,
  hideLegend,
  summaryId,
  valueText,
}: {
  payload: ChartPayload;
  layout: "chat" | "page";
  dateFormat?: DateFormat;
  onSelect?: (row: ChartRow, index: number) => void;
  selectedIndex?: number;
  hideLegend: boolean;
  summaryId: string;
  valueText?: ChartValueText;
}) {
  const amountFormat = useNumberFormat();
  const [ref, width, measured] = useWidth(CHART_WIDTHS[layout]);
  const [hidden, setHidden] = React.useState<ReadonlySet<string>>(new Set());
  const [active, setActive] = React.useState<number | null>(null);
  const hatch = `chart-hatch-${React.useId().replace(/:/g, "")}`;
  const scene: ChartScene = React.useMemo(
    () =>
      buildChartScene(payload, {
        width,
        hidden,
        dateFormat,
        amountFormat,
        valueText,
      }),
    [payload, width, hidden, dateFormat, amountFormat, valueText],
  );
  const hit = active === null ? null : (scene.hits[active] ?? null);
  const cartesian = ["bar", "stacked-bar", "line", "area"].includes(
    scene.drawn,
  );
  const bars = scene.drawn === "bar" || scene.drawn === "stacked-bar";
  const highlight = hit ? hit.index : (selectedIndex ?? null);
  // The point a drill-down shows stays marked while nothing is hovered.
  const marked =
    hit ??
    (selectedIndex === undefined
      ? null
      : (scene.hits.find((h) => h.row === selectedIndex) ?? null));

  // Leaving a target waits a moment before the tooltip goes, so the pointer can cross the gap
  // into the tooltip (WCAG 1.4.13); entering the tooltip keeps it.
  const leaveTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(leaveTimer.current), []);
  const show = (i: number | null) => {
    clearTimeout(leaveTimer.current);
    if (i !== null) setActive(i);
    else leaveTimer.current = setTimeout(() => setActive(null), 250);
  };
  const keep = () => clearTimeout(leaveTimer.current);

  const toggle = React.useCallback((key: string) => {
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const pick = (clientX: number, clientY: number, el: SVGSVGElement) => {
    // Screen to viewBox units through the SVG's own matrix, whatever its drawn width.
    const ctm = el.getScreenCTM();
    if (!ctm) return null;
    const p = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
    const i = scene.hits.findIndex((h) => {
      if (h.arc) {
        // A slice is its ring sector: the radius and the angle, not a box.
        const dx = p.x - h.arc.cx;
        const dy = p.y - h.arc.cy;
        const r = Math.hypot(dx, dy);
        if (r < h.arc.r0 || r > h.arc.r1) return false;
        let ang = Math.atan2(dy, dx);
        while (ang < h.arc.a0) ang += Math.PI * 2;
        return ang <= h.arc.a1;
      }
      return p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h;
    });
    return i < 0 ? null : i;
  };

  // The tooltip stays while it is hovered, and Escape dismisses it wherever focus is (WCAG 1.4.13).
  React.useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const n = scene.hits.length;
    if (!n) return;
    const cur = active ?? -1;
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown")
      next = Math.min(n - 1, cur + 1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp")
      next = Math.max(0, cur < 0 ? 0 : cur - 1);
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else if (e.key === "Escape") {
      setActive(null);
      return;
    } else if ((e.key === "Enter" || e.key === " ") && hit && onSelect) {
      e.preventDefault();
      const row = payload.rows[hit.row];
      if (row) onSelect(row, hit.row);
      return;
    } else return;
    e.preventDefault();
    setActive(next);
  };

  const legend = hideLegend ? [] : scene.legend;
  // A donut's legend goes beside it from 30rem: in rem, so the placeholder's container query and the
  // drawn chart agree whatever the reader's font size.
  const beside =
    scene.drawn === "donut" && width >= DONUT_BESIDE_REM * rootFontPx();
  // Until the width is known (a server render, before hydration), only the plot's space: drawn at
  // a guessed width it would be scaled, its text shrunk and its legend placed for another width.
  // The footprint the measured chart will have, laid out by CSS from the real width (a server render
  // knows no width): the plot's height and its legend — under the plot, or for a donut at 480 and
  // wider (30rem, `beside`) beside it — so hydrating moves nothing but the drawing's own height.
  if (!measured) {
    const donut = scene.drawn === "donut";
    return (
      <div
        ref={ref}
        data-slot="chart-plot"
        data-kind={scene.kind}
        data-measuring=""
        className="@container/plot w-full min-w-0"
        // Containment drops the content's width; in a content-sized layout the plot is as wide as
        // the width a first render assumes, as it always was.
        style={{ containIntrinsicInlineSize: CHART_WIDTHS[layout] }}
      >
        <div
          className={cn(
            "flex min-w-0 flex-col gap-3",
            donut && "@[30rem]/plot:flex-row @[30rem]/plot:items-center",
          )}
        >
          <div
            aria-hidden
            className={cn(
              "w-full",
              donut && "@[30rem]/plot:w-52 @[30rem]/plot:shrink-0",
            )}
            style={{ height: scene.height }}
          />
          {legend.length ? (
            <ChartLegendList
              items={legend}
              hidden={hidden}
              onToggle={toggle}
              className={
                donut
                  ? "@[30rem]/plot:flex-col @[30rem]/plot:items-start"
                  : undefined
              }
            />
          ) : null}
        </div>
      </div>
    );
  }
  // Data a chart can't draw honestly (negatives on bars from zero, a sparse grid, bars too dense)
  // shows as the full table, every row reachable.
  if (scene.drawn === "table")
    return (
      <div
        ref={ref}
        data-slot="chart-plot"
        data-kind={scene.kind}
        data-drawn="table"
      >
        <ChartTableView table={scene.table} />
      </div>
    );
  return (
    <div
      ref={ref}
      data-slot="chart-plot"
      data-kind={scene.kind}
      data-drawn={scene.drawn}
      className={cn(
        "flex min-w-0 gap-3",
        beside ? "flex-row items-center" : "flex-col",
      )}
    >
      {/* The plot's keyboard focus is the soft tint every focusable surface takes (FOC-13): an SVG
          isn't rounded, so its wrapper carries it with the block corner, and the SVG itself draws neither
          an outline nor the global tint. */}
      <div
        className={cn(
          "relative min-w-0 rounded-block has-[>svg:focus-visible]:bg-state-focus",
          beside ? "w-52 shrink-0" : "w-full",
        )}
        onPointerLeave={() => show(null)}
      >
        <svg
          role="group"
          aria-roledescription="chart"
          aria-label={payload.spec.title}
          aria-describedby={summaryId}
          tabIndex={scene.hits.length ? 0 : undefined}
          width={beside ? 200 : "100%"}
          height={scene.height}
          viewBox={`0 0 ${beside ? 200 : scene.width} ${scene.height}`}
          preserveAspectRatio="xMinYMin meet"
          className={cn(
            "block overflow-visible outline-none focus-visible:bg-none",
            onSelect && hit && "cursor-pointer",
          )}
          onPointerMove={(e) =>
            show(pick(e.clientX, e.clientY, e.currentTarget))
          }
          onClick={(e) => {
            const i = pick(e.clientX, e.clientY, e.currentTarget);
            // A tap shows the point's values too: touch has no hover.
            show(i);
            const h = i === null ? null : scene.hits[i];
            const row = h ? payload.rows[h.row] : undefined;
            if (h && row && onSelect) onSelect(row, h.row);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => setActive(null)}
        >
          <defs>
            <pattern
              id={hatch}
              width="7"
              height="7"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width="7" height="7" fill="var(--card)" />
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="7"
                stroke="var(--border)"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          {hit && bars ? (
            // A bar's column takes a hover band behind it.
            <rect
              x={hit.x + 1}
              y={scene.plot.y}
              width={Math.max(0, hit.w - 2)}
              height={scene.plot.h}
              fill="var(--foreground)"
              fillOpacity={0.05}
              pointerEvents="none"
            />
          ) : null}
          {scene.marks.map((m, i) => (
            <Mark
              key={i}
              mark={m}
              hatch={hatch}
              dim={
                highlight !== null &&
                ((m.t === "rect" &&
                  m.index !== undefined &&
                  m.index !== highlight &&
                  m.series !== undefined) ||
                  (scene.drawn === "donut" &&
                    m.t === "path" &&
                    m.series !== `slice-${highlight}`))
                  ? // A selected bar (the drill-down) sets the rest well back; a hover, lightly.
                    hit
                    ? 0.45
                    : 0.28
                  : false
              }
            />
          ))}
          {marked && bars && !hit ? (
            // The selected bucket is underlined on the baseline.
            <line
              x1={marked.x + 2}
              x2={marked.x + marked.w - 2}
              y1={scene.plot.y + scene.plot.h + 0.5}
              y2={scene.plot.y + scene.plot.h + 0.5}
              stroke="var(--foreground)"
              strokeWidth={2}
              pointerEvents="none"
            />
          ) : null}
          {marked && scene.drawn === "heatmap" ? (
            <rect
              x={marked.x + 0.5}
              y={marked.y + 0.5}
              width={Math.max(0, marked.w - 1)}
              height={Math.max(0, marked.h - 1)}
              rx={3}
              fill="none"
              stroke="var(--foreground)"
              strokeWidth={1.5}
              pointerEvents="none"
            />
          ) : null}
          {hit && cartesian && !bars ? (
            // A line's crosshair with a marker on each series (the comparison's hollow).
            <g pointerEvents="none">
              <line
                x1={hit.ax}
                x2={hit.ax}
                y1={scene.plot.y}
                y2={scene.plot.y + scene.plot.h}
                stroke="var(--muted-foreground)"
                strokeOpacity={0.6}
                strokeWidth={1}
              />
              {hit.points?.map((pt, k) => (
                <circle
                  key={k}
                  cx={hit.ax}
                  cy={pt.y}
                  r={4}
                  fill={pt.compare ? "var(--card)" : pt.color}
                  stroke={pt.compare ? pt.color : "var(--card)"}
                  strokeWidth={2}
                />
              ))}
            </g>
          ) : null}
        </svg>
        {hit ? (
          <Tip hit={hit} width={beside ? 200 : width} onEnter={keep} />
        ) : null}
        <span aria-live="polite" className="sr-only">
          {hit ? hitText(hit) : ""}
        </span>
      </div>
      {legend.length ? (
        <ChartLegendList
          items={legend}
          hidden={hidden}
          onToggle={toggle}
          className={beside ? "flex-col items-start" : undefined}
        />
      ) : null}
    </div>
  );
}

/**
 * A ChartSpec payload drawn live.
 *
 * @example
 * <Chart payload={payload} layout="chat" />
 * @example
 * <Chart payload={payload} view="table" />
 * @example
 * <Chart payload={payload} onSelect={(row) => openDrillDown(row)} />
 * @example
 * <Chart payload={payload} valueText={(field, row, i) => exactCost[i]?.[field]} />
 */
export function Chart({
  payload: input,
  view = "chart",
  layout = "page",
  dateFormat,
  onSelect,
  selectedIndex,
  hideLegend = false,
  valueText,
  className,
  ...props
}: ChartProps) {
  const summaryId = React.useId();
  const amountFormat = useNumberFormat();
  const checked = React.useMemo(() => checkChartPayload(input), [input]);
  if (!checked.ok) {
    const summary = safeChartSummary(input);
    return (
      <div
        data-slot="chart-view"
        data-state="invalid"
        className={cn("text-sm", className)}
        {...props}
      >
        {summary ? (
          <p>{summary}</p>
        ) : (
          <p className="text-muted-foreground">This chart couldn’t be shown.</p>
        )}
      </div>
    );
  }
  const payload = checked.value;
  const kind = payload.spec.kind;
  return (
    <div
      data-slot="chart-view"
      data-kind={kind}
      data-view={view}
      className={cn("min-w-0", className)}
      {...props}
    >
      <p id={summaryId} className="sr-only">
        {payload.spec.summary}
      </p>
      {kind === "stats" && view === "chart" ? (
        <KpiGrid density="compact" aria-describedby={summaryId}>
          {statCards(payload, dateFormat, amountFormat).map((c, i) => (
            <KpiCard
              key={i}
              label={c.label}
              value={c.value}
              basis={c.basis}
              delta={
                c.change
                  ? {
                      text: c.change.text,
                      direction: c.change.direction,
                      goodDirection: c.change.better,
                    }
                  : undefined
              }
            />
          ))}
        </KpiGrid>
      ) : kind === "table" || view === "table" ? (
        <ChartTableView
          table={chartTable(payload, dateFormat, valueText, amountFormat)}
        />
      ) : (
        <Plot
          payload={payload}
          layout={layout}
          dateFormat={dateFormat}
          onSelect={onSelect}
          selectedIndex={selectedIndex}
          hideLegend={hideLegend}
          summaryId={summaryId}
          valueText={valueText}
        />
      )}
    </div>
  );
}
