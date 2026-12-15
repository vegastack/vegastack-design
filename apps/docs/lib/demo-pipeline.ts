import type { StageInput } from "@/lib/stage-color";

/**
 * The one deal pipeline the docs previews share, so a stage is the same colour on every page
 * (R8, R17): Proposal is configured purple, Won takes the `check` ink, Lost is muted, and the open
 * stages take the categorical palette by their place — Lead, Qualified, Negotiation and Parked.
 */
export const DEMO_PIPELINE = [
  { id: "lead", name: "Lead" },
  { id: "qualified", name: "Qualified" },
  { id: "proposal", name: "Proposal", hue: "purple" },
  { id: "negotiation", name: "Negotiation" },
  { id: "parked", name: "Parked" },
  { id: "won", name: "Won", outcome: "won" },
  { id: "lost", name: "Lost", outcome: "lost" },
] as const satisfies readonly StageInput[];
