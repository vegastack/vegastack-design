// @vegastack table@0.221.0 sha256-Lo5F7LmD45SZivRI+GLxJtCf2u9QLJhcTPkoY3ZSYBA=

import * as React from "react";
import { cn } from "@vegastack/design";
import { Skeleton } from "@/components/ui/skeleton";

function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div
      data-slot="table-container"
      className="relative w-full overflow-x-auto scroll-fade-x"
    >
      <table
        data-slot="table"
        className={cn("w-full caption-bottom text-sm", className)}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("[&_tr]:border-b", className)}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "border-t bg-muted/50 font-medium [&>tr]:last:border-b-0",
        className,
      )}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn("border-b row-fill", className)}
      {...props}
    />
  );
}

/**
 * API-68 (DS-2.31): `numeric` — a column of numbers ends on the inline end and its figures are
 * tabular, so digits line up down the column; the app never restates `text-end tabular-nums`.
 */
type NumericProps = {
  /** A column of numbers: end-aligned, tabular figures. @default false */
  numeric?: boolean;
};

function TableHead({
  className,
  numeric = false,
  ...props
}: React.ComponentProps<"th"> & NumericProps) {
  return (
    <th
      data-slot="table-head"
      data-numeric={numeric ? "" : undefined}
      className={cn(
        "h-10 px-2 text-start align-middle font-medium whitespace-nowrap text-foreground [&:has([role=checkbox])]:pe-0",
        numeric && "text-end tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

function TableCell({
  className,
  numeric = false,
  ...props
}: React.ComponentProps<"td"> & NumericProps) {
  return (
    <td
      data-slot="table-cell"
      data-numeric={numeric ? "" : undefined}
      className={cn(
        "p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pe-0",
        numeric && "text-end tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-4 text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

/** Bar widths for `TableSkeleton`'s cells, cycled by column so the columns read apart. */
const CELL_WIDTHS = ["w-40", "w-24", "w-16", "w-20", "w-12"];

/** A `DataGrid`'s row heights: 32, 36, 40 and 80px. */
const GRID_ROW_HEIGHTS = {
  compact: "h-8",
  short: "h-9",
  medium: "h-10",
  tall: "h-20",
};

/**
 * `TableSkeleton` — a table's placeholder at the table's own row height (API-67, DS-2.31): a
 * header row and `rows` rows of `columns` cells, the first cell widest, hidden from assistive
 * technology. Name the loading region around it. Where a `DataGrid` follows, give it the grid's
 * `rowHeight`: its rows and their inset are then the grid's.
 *
 * @example
 * <TableSkeleton rows={8} columns={5} />
 */
function TableSkeleton({
  rows = 5,
  columns = 4,
  header = true,
  rowHeight,
  className,
  ...props
}: Omit<React.ComponentProps<"table">, "children"> & {
  /** How many body rows. @default 5 */
  rows?: number;
  /** How many columns. @default 4 */
  columns?: number;
  /** Draws the header row. @default true */
  header?: boolean;
  /** The `rowHeight` of the `DataGrid` this stands for. Without it, a row is 40px. */
  rowHeight?: keyof typeof GRID_ROW_HEIGHTS;
}) {
  const cols = Array.from({ length: Math.max(1, columns) }, (_, i) => i);
  return (
    <Table
      aria-hidden
      data-slot="table-skeleton"
      className={className}
      {...props}
    >
      {header ? (
        <TableHeader>
          <TableRow>
            {cols.map((i) => (
              <TableHead key={i} className={cn(rowHeight && "px-2.5")}>
                <Skeleton className={cn("h-3", i === 0 ? "w-20" : "w-12")} />
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
      ) : null}
      <TableBody>
        {Array.from({ length: Math.max(0, rows) }, (_, r) => (
          <TableRow key={r}>
            {cols.map((i) => (
              <TableCell
                key={i}
                className={
                  rowHeight
                    ? cn(GRID_ROW_HEIGHTS[rowHeight], "px-2.5 py-0")
                    : "h-10"
                }
              >
                <Skeleton
                  className={cn(
                    "h-3.5 max-w-full",
                    CELL_WIDTHS[i % CELL_WIDTHS.length],
                  )}
                />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
  TableSkeleton,
};
