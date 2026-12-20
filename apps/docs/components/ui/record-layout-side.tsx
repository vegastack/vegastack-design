// @vegastack record-layout@0.183.0 sha256-x+GI0s02c+hcHd74qrRQ4w2zjWN333O94FyURm0X9lA=

// The record panel's old file name, published beside `record-panel.tsx` for one release (P43,
// DS-2.9): the same exports, so an app that still imports this path keeps one panel context.
// It retires in R2 (DS-3.11); move imports with `vegastack-design rename --map r1`.
export * from "@/components/ui/record-panel";
