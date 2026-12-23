// What a command changed in the working tree, by content: the paths git lists alone miss a file that
// was already changed before the command wrote it again.
import { spawnSync } from "node:child_process";
import { lstatSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function git(root, args) {
  const result = spawnSync("git", args, {
    cwd: root,
    maxBuffer: 256 * 1024 * 1024,
  });
  if (result.status !== 0)
    throw new Error(`git ${args[0]} failed: ${result.stderr}`);
  return result.stdout;
}

/** A file's bytes, or `null` when there is no file. */
function bytesOf(path) {
  return lstatSync(path, { throwIfNoEntry: false })?.isFile()
    ? readFileSync(path)
    : null;
}

/** Every file that differs from the index or isn't in it, with its bytes: `Map<path, Buffer | null>`. */
export function treeState(root) {
  const paths = [
    git(root, ["diff", "--name-only", "--no-renames", "-z"]),
    git(root, ["ls-files", "--others", "--exclude-standard", "-z"]),
  ].flatMap((out) => out.toString("utf8").split("\0").filter(Boolean));
  return new Map(paths.map((path) => [path, bytesOf(join(root, path))]));
}

/**
 * The files whose content isn't what it was at `before` (a `treeState`), put back as they were: a
 * check that left its own output behind would pass the next time.
 */
export function putBack(root, before) {
  const after = treeState(root);
  const changed = [];
  for (const path of new Set([...before.keys(), ...after.keys()])) {
    const was = before.has(path) ? before.get(path) : indexed(root, path);
    const file = join(root, path);
    const now = bytesOf(file);
    if (was === now || (was && now && was.equals(now))) continue;
    changed.push(path);
    if (was) writeFileSync(file, was);
    else rmSync(file, { force: true });
  }
  return changed.sort();
}

/** The bytes the index holds for a path, or `null` for an untracked one. */
function indexed(root, path) {
  const listed = git(root, ["ls-files", "-z", "--", path]);
  return listed.length ? git(root, ["show", `:${path}`]) : null;
}
