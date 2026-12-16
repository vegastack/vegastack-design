import type { StageInput } from "@/lib/stage-color";

/**
 * The one deal pipeline the docs previews share, so a stage is the same colour on every page
 * (R8, R17): Proposal is configured pink, Won takes the `stage-won` green, Lost is muted, and the open
 * stages take the stage hues by their place — Lead blue, Qualified orange, Negotiation purple and
 * Parked gold — so no two stages look alike.
 */
export const DEMO_PIPELINE = [
  { id: "lead", name: "Lead" },
  { id: "qualified", name: "Qualified" },
  { id: "proposal", name: "Proposal", hue: "pink" },
  { id: "negotiation", name: "Negotiation" },
  { id: "parked", name: "Parked" },
  { id: "won", name: "Won", outcome: "won" },
  { id: "lost", name: "Lost", outcome: "lost" },
] as const satisfies readonly StageInput[];
