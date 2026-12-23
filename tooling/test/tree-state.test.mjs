import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { putBack, treeState } from "../lib/tree-state.mjs";

test("a generator that rewrites a file already changed is caught, every time it is checked", () => {
  const root = mkdtempSync(join(tmpdir(), "tree-state-"));
  const at = (name) => join(root, name);
  const read = (name) => readFileSync(at(name), "utf8");
  /** `gen --check` with a generator that writes these files. */
  const check = (files) => {
    const before = treeState(root);
    for (const [name, text] of Object.entries(files))
      writeFileSync(at(name), text);
    return putBack(root, before);
  };
  try {
    const git = (...args) =>
      execFileSync("git", args, { cwd: root, stdio: "pipe" });
    git("init");
    writeFileSync(at("committed"), "old");
    writeFileSync(at("dirty"), "old");
    git("add", ".");
    writeFileSync(at("dirty"), "half done");

    // Same list of changed files before and after; only the bytes differ.
    expect(check({ dirty: "generated" })).toEqual(["dirty"]);
    expect(read("dirty")).toBe("half done");
    // Stale in the commit, and a new output: still stale on the second run.
    for (let run = 0; run < 2; run++)
      expect(check({ committed: "new", "new output": "x" })).toEqual([
        "committed",
        "new output",
      ]);
    expect(read("committed")).toBe("old");
    expect(existsSync(at("new output"))).toBe(false);
    // Current output, though the tree itself is dirty.
    expect(check({ committed: "old", dirty: "half done" })).toEqual([]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
