import { describe, expect, it } from "vitest";

import { UNDO_MS } from "./undo";

describe("UNDO_MS", () => {
  it("is ten seconds (OVL-28)", () => {
    expect(UNDO_MS).toBe(10_000);
  });
});
