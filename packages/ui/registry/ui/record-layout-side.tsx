// @vegastack record-layout@0.183.0 sha256-NIew8Anw8+Jw3YoN5hmT6++R15IbwilYTn3RbKiuR5Y=

// The record panel's old file name, published beside `record-panel.tsx` for one release (P43,
// DS-2.9): the same exports, so an app that still imports this path keeps one panel context.
// It retires in R2 (DS-3.11); move imports with `vegastack-design rename --map r1`.
export * from "@/components/ui/record-panel";
