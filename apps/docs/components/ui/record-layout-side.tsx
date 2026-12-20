// @vegastack record-layout@0.182.1 sha256-Svu9xPy04AKhbxsejQ4arYfnbRDJWR+Mw2SDoscupl8=

// The record panel's old file name, published beside `record-panel.tsx` for one release (P43,
// DS-2.9): the same exports, so an app that still imports this path keeps one panel context.
// It retires in R2 (DS-3.11); move imports with `vegastack-design rename --map r1`.
export * from "@/components/ui/record-panel";
