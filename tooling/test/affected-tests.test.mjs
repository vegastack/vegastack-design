import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import {
  collectWorkingTreeChanges,
  collectRangeChanges,
  createAffectedPlan,
  exportedPreviewFixtures,
  parseNameStatus,
  reverseClosure,
  validateAffectedPolicy,
} from "../affected-tests.mjs";
import { ROOT, readJson } from "../lib/fs.mjs";

const contracts = readJson(join(ROOT, "packages/ui/component-contracts.json"));
const registry = readJson(join(ROOT, "packages/ui/registry.json"));
const scratches = [];

afterEach(() => {
  for (const path of scratches.splice(0))
    rmSync(path, { recursive: true, force: true });
});

const change = (path, status = "M") => [{ status, paths: [path] }];
const plan = (changes, overrides = {}) =>
  createAffectedPlan({
    changes,
    contracts,
    registry,
    cwd: ROOT,
    ...overrides,
  });

describe("affected component closure", () => {
  it("selects a leaf and every transitive reverse dependent", () => {
    const result = plan(change("packages/ui/registry/ui/code-block.tsx"));
    expect(result.errors).toEqual([]);
    expect(result.seedItems).toEqual(["code-block"]);
    expect(result.affectedItems).toEqual([
      // FileViewer renders Markdown previews through MarkdownView (2026-09-30), and attachment
      // and library-01 open a FileViewer.
      "attachment",
      // block-view draws a fence's source with the code panel (B.2).
      "block-view",
      // chat-composer's text is a TextEdit (and composer's, its new name).
      "chat-composer",
      // chat-message-parts reads answers and chat-user-bubble the person's Markdown through a
      // MarkdownView (agent chat ground up, Ph6).
      "chat-message-parts",
      "chat-user-bubble",
      "code-block",
      "comments",
      "composer",
      // draft-block edits a draft's body with TextEdit inside a ThreadBlock (DS-7).
      "draft-block",
      // field-cell edits long text with TextEdit (Regent R5, 2026-10-24).
      "field-cell",
      // file-card composes Attachment and opens a FileViewer (2026-10-12).
      "file-card",
      // file-preview reads with FileViewer's readers and renders Markdown; source-list's citation
      // card wiring is MarkdownView's (agent chat ground up, Ph8).
      "file-preview",
      "file-viewer",
      // home's rows open links through link-chip (DS-7).
      "home",
      "issue-detail-01",
      "library-01",
      // link-chip shows a link's site icon with source-list's SiteIcon (DS-3).
      "link-chip",
      "markdown-view",
      // media-group opens the viewer through attachment (A.3 C).
      "media-group",
      // message-media opens a FileViewer and composes FilePreview (polish Phase A).
      "message-media",
      // message-parts' search results draw site icons with source-list's SiteIcon.
      "message-parts",
      // page-editor-01 composes comments and TextEdit (2026-09-29).
      "page-editor-01",
      // record-brief reads its brief through a MarkdownView (polish Phase A).
      "record-brief",
      // record-files composes FileCard and Attachment (polish Phase A).
      "record-files",
      // side-chat reads through MarkdownView and ThreadMessage (DS-7).
      "side-chat",
      // TextEdit's read view is a MarkdownView (2026-09-27).
      "source-list",
      // source-mark's card lists sources with SourceList (DS-7).
      "source-mark",
      // svg-block draws its source with BlockView inside a ThreadBlock (DS-7).
      "svg-block",
      "svg-image",
      "text-edit",
      // thread-message reads its text through a MarkdownView (DS-7).
      "thread-message",
      // update-stream's updates are CommentThreads with their own replies (DS-3.2).
      "update-stream",
    ]);
    expect(result.componentTestFiles).toEqual([
      "packages/ui/registry/ui/attachment.test.tsx",
      "packages/ui/registry/ui/block-view.test.tsx",
      "packages/ui/registry/ui/chat-user-bubble.test.tsx",
      "packages/ui/registry/ui/comments.test.tsx",
      "packages/ui/registry/ui/composer-loading.test.tsx",
      "packages/ui/registry/ui/composer.test.tsx",
      "packages/ui/registry/ui/draft-block.test.tsx",
      "packages/ui/registry/ui/field-cell.test.tsx",
      "packages/ui/registry/ui/file-card.test.tsx",
      "packages/ui/registry/ui/file-preview.test.tsx",
      "packages/ui/registry/ui/file-viewer.test.tsx",
      "packages/ui/registry/ui/home.test.tsx",
      // markdown-view's measured lane: the reading scale and the citation pill (2026-11-10).
      "packages/ui/registry/ui/markdown-view-reading.test.tsx",
      "packages/ui/registry/ui/markdown-view.test.tsx",
      "packages/ui/registry/ui/message-parts.test.tsx",
      "packages/ui/registry/ui/side-chat.test.tsx",
      "packages/ui/registry/ui/source-list.test.tsx",
      "packages/ui/registry/ui/source-mark.test.tsx",
      "packages/ui/registry/ui/svg-image.test.tsx",
      "packages/ui/registry/ui/text-edit.test.tsx",
      "packages/ui/registry/ui/update-stream.test.tsx",
    ]);
    // bubble's preview renders a CodeBlock, so its fixtures run although bubble does not depend on it.
    // text-edit's preview renders a MarkdownView beside the editor (the Markdown guide's parity demo).
    // dropzone's, message's and sortable-list's previews compose Attachment tiles.
    // activity-feed's preview composes CommentThread cards and the composer.
    expect(result.previewModules).toEqual([
      "activity-feed",
      // agent-activity's preview composes a RecordBrief, which reads through a MarkdownView (polish A.2).
      "agent-activity",
      "attachment",
      "bubble",
      // chart-card's preview shows a chart's provenance with SourceList.
      "chart-card",
      "chat-composer",
      "chat-message-parts",
      "chat-user-bubble",
      "code-block",
      "comments",
      "composer",
      // composer-chip's preview shows the pasted look in a ChatComposer's attachments row (main chat).
      "composer-chip",
      // day-line's preview sets its lines between ThreadMessages, which read through a MarkdownView (DS-2.38).
      "day-line",
      // document-layout's preview reads its page through a MarkdownView at the document scale.
      "document-layout",
      "draft-block",
      "dropzone",
      "field-cell",
      "file-card",
      // file-preview reads with FileViewer's readers and renders Markdown; source-list's citation
      // card wiring is MarkdownView's (agent chat ground up, Ph8).
      "file-preview",
      "file-viewer",
      // floating-cell-editor's preview edits a text value in a FieldCellEditor.
      "floating-cell-editor",
      "home",
      // inline-chip's preview renders mentions through a MarkdownView.
      "inline-chip",
      "issue-detail-01",
      "library-01",
      "link-chip",
      // link-provider's preview shows an agent's answer through a MarkdownView.
      "link-provider",
      "markdown-view",
      // media-group opens the viewer through attachment (A.3 C).
      "media-group",
      // mermaid-block's previews draw diagrams in a MarkdownView and a TextEdit (B.2).
      "mermaid-block",
      "message",
      // message-media opens a FileViewer and composes FilePreview (polish Phase A).
      "message-media",
      // message-parts' preview reads its answers through a MarkdownView at the reading scale.
      "message-parts",
      "page-editor-01",
      "record-brief",
      // record-files composes FileCard and Attachment (polish Phase A).
      "record-files",
      // record-overview's preview opens with a RecordBrief.
      "record-overview",
      // resource-pill's and source-list's previews read answers through a MarkdownView (Ph8).
      "resource-pill",
      "side-chat",
      "sortable-list",
      "source-list",
      "source-mark",
      "svg-block",
      "svg-image",
      "text-edit",
      "thread-message",
      "update-stream",
      // version-compare's preview reads the selected version through a MarkdownView.
      "version-compare",
    ]);
    expect(result.previewModules).toContain("code-block");
    expect(result.previewModules).toContain("markdown-view");
  });

  it("selects a preview that composes a changed component its owner does not depend on", () => {
    const result = plan(change("packages/ui/registry/ui/select.tsx"));
    expect(result.affectedItems).not.toContain("button-group");
    expect(result.previewModules).toContain("button-group");
  });

  it("expands a shared primitive without selecting unrelated components", () => {
    const result = plan(change("packages/ui/registry/ui/copy-button.tsx"));
    expect(result.affectedItems).toEqual([
      "attachment",
      "block-view",
      "chat-composer",
      // chat-user-bubble copies the person's message with CopyButton (Ph6).
      "chat-message-parts",
      "chat-user-bubble",
      "code-block",
      "comments",
      "composer",
      // contact-value copies a value with CopyButton (SDS-2).
      "contact-value",
      "copy-button",
      "draft-block",
      // FileViewer's Markdown previews reach CodeBlock through MarkdownView (2026-09-30).
      // field-cell edits long text with TextEdit (Regent R5, 2026-10-24).
      "field-cell",
      // file-card composes Attachment and opens a FileViewer (2026-10-12).
      "file-card",
      // file-preview reads with FileViewer's readers and renders Markdown; source-list's citation
      // card wiring is MarkdownView's (agent chat ground up, Ph8).
      "file-preview",
      "file-viewer",
      "home",
      "issue-detail-01",
      "library-01",
      // link-chip shows a link's site icon with source-list's SiteIcon (DS-3).
      "link-chip",
      "markdown-view",
      // media-group opens the viewer through attachment (A.3 C).
      "media-group",
      // message-media opens a FileViewer and composes FilePreview (polish Phase A).
      "message-media",
      // message-parts' search results draw site icons with source-list's SiteIcon.
      "message-parts",
      "page-editor-01",
      // property-list copies a code value with CopyButton (polish Phase A, Sales feedback).
      "property-list",
      // record-brief reads its brief through a MarkdownView (polish Phase A).
      "record-brief",
      // record-files composes FileCard and Attachment (polish Phase A).
      "record-files",
      // record-overview composes PropertyList, which copies with CopyButton (polish Phase A).
      "record-overview",
      // share-dialog's public link and footer copy with CopyButton; share-01 composes it.
      "share-01",
      "share-dialog",
      "side-chat",
      "source-list",
      "source-mark",
      // status-pages-01's error page copies its reference with CopyButton (DS-60).
      "status-pages-01",
      "svg-block",
      "svg-image",
      "terminal",
      // text-edit's code-block node view carries the copy affordance.
      "text-edit",
      "thread-message",
      // update-stream's updates are CommentThreads with their own replies (DS-3.2).
      "update-stream",
    ]);
    expect(result.affectedItems).not.toContain("provider");
  });

  it("terminates dependency cycles", () => {
    const graph = new Map([
      ["a", ["c"]],
      ["b", ["a"]],
      ["c", ["b"]],
      ["outside", []],
    ]);
    expect(reverseClosure(["a"], graph)).toEqual(["a", "b", "c"]);
  });

  it("unions multiple seeds", () => {
    const result = plan([
      ...change("packages/ui/registry/ui/code-block.tsx"),
      ...change("packages/ui/registry/ui/provider.tsx"),
    ]);
    expect(result.seedItems).toEqual(["code-block", "provider"]);
    expect(result.affectedItems).toEqual([
      "attachment",
      "block-view",
      "chat-composer",
      // chat-message-parts reads answers and chat-user-bubble the person's Markdown through a
      // MarkdownView (agent chat ground up, Ph6).
      "chat-message-parts",
      "chat-user-bubble",
      "code-block",
      "comments",
      "composer",
      "draft-block",
      // field-cell edits long text with TextEdit (Regent R5, 2026-10-24).
      "field-cell",
      // file-card composes Attachment and opens a FileViewer (2026-10-12).
      "file-card",
      // file-preview reads with FileViewer's readers and renders Markdown; source-list's citation
      // card wiring is MarkdownView's (agent chat ground up, Ph8).
      "file-preview",
      "file-viewer",
      "home",
      "issue-detail-01",
      "library-01",
      // link-chip shows a link's site icon with source-list's SiteIcon (DS-3).
      "link-chip",
      "markdown-view",
      // media-group opens the viewer through attachment (A.3 C).
      "media-group",
      // message-media opens a FileViewer and composes FilePreview (polish Phase A).
      "message-media",
      // message-parts' search results draw site icons with source-list's SiteIcon.
      "message-parts",
      "page-editor-01",
      "provider",
      // record-brief reads its brief through a MarkdownView (polish Phase A).
      "record-brief",
      // record-files composes FileCard and Attachment (polish Phase A).
      "record-files",
      "side-chat",
      "source-list",
      "source-mark",
      "svg-block",
      "svg-image",
      "text-edit",
      "thread-message",
      // update-stream's updates are CommentThreads with their own replies (DS-3.2).
      "update-stream",
    ]);
  });

  it("routes hooks, libs, and blocks through the same graph", () => {
    expect(
      plan(change("packages/ui/registry/ui/use-announcer.ts")).affectedItems,
    ).toContain("code-block");
    expect(
      plan(change("packages/ui/registry/lib/upload-progress.ts")).affectedItems,
    ).toEqual(["upload-panel", "upload-progress"]);
    expect(
      plan(change("packages/ui/registry/blocks/board-01/page.tsx"))
        .affectedItems,
    ).toEqual(["board-01"]);
  });
});

describe("path classification", () => {
  it("runs only the owning test for a test-only change", () => {
    const result = plan(change("packages/ui/registry/ui/provider.test.tsx"));
    expect(result.affectedItems).toEqual([]);
    expect(result.componentTestFiles).toEqual([
      "packages/ui/registry/ui/provider.test.tsx",
    ]);
  });

  it("names the preview to capture, with no browser test, for a preview-only change", () => {
    const result = plan(change("apps/docs/components/preview/code-block.tsx"));
    expect(result.browserTestFiles).toEqual([]);
    expect(result.previewModules).toEqual(["code-block"]);
  });

  it("runs no browser tests for prose", () => {
    const result = plan(
      change("apps/docs/content/docs/components/code-block.mdx"),
    );
    expect(result.errors).toEqual([]);
    expect(result.browserTestFiles).toEqual([]);
  });

  it("selects the owned cross-cutting suites for token changes", () => {
    const result = plan(change("packages/design-tokens/src/base.css"));
    expect(result.broadImpactGroups).toEqual(["tokens"]);
    expect(result.crossCuttingTestFiles).toEqual([]);
    expect(result.broadImpactWarning).toMatch(/manual full-component suite/);
  });

  it("treats token generators and the shipped preset as broad product inputs", () => {
    expect(
      plan(change("packages/design-tokens/build-tokens.mjs")).broadImpactGroups,
    ).toEqual(["tokens"]);
    expect(
      plan(change("packages/design/preset.css")).broadImpactGroups,
    ).toEqual(["shared-runtime"]);
  });

  it("selects every cross-cutting suite for test-infrastructure changes", () => {
    const result = plan(change("packages/ui/vitest.config.ts"));
    expect(result.crossCuttingTestFiles).toEqual(
      contracts.affectedTestPolicy.crossCuttingTests
        .map((entry) => entry.file)
        .sort(),
    );
  });

  it("fails an unknown path instead of skipping or running everything", () => {
    const result = plan(change("unowned/new-surface.ts"));
    expect(result.errors).toEqual([
      "unclassified path: unowned/new-surface.ts",
    ]);
    expect(result.browserTestFiles).toEqual([]);
  });

  it("fails new unowned registry and browser files", () => {
    const result = plan([
      { status: "?", paths: ["packages/ui/registry/ui/new-widget.tsx"] },
      {
        status: "?",
        paths: ["packages/ui/test/new-contract.browser.test.tsx"],
      },
    ]);
    expect(result.errors).toEqual([
      "unowned cross-cutting browser test: packages/ui/test/new-contract.browser.test.tsx",
      "unowned registry path: packages/ui/registry/ui/new-widget.tsx",
    ]);
  });

  it("seeds the item a generator builds from a changed input", () => {
    const result = plan(
      change("packages/ui/registry/illustrations/sketch-tasks.svg"),
    );
    expect(result.errors).toEqual([]);
    expect(result.affectedItems).toContain("illustration");
  });

  it("rejects a hand-edited generated copy", () => {
    const result = plan(change("apps/docs/components/ui/code-block.tsx"));
    expect(result.errors).toContain(
      "generated registry item code-block changed without its canonical source or contract",
    );
  });

  it("accepts generated output alongside its canonical source", () => {
    const result = plan([
      ...change("packages/ui/registry/ui/code-block.tsx"),
      ...change("apps/docs/components/ui/code-block.tsx"),
      ...change("apps/docs/public/r/code-block.json"),
    ]);
    expect(result.errors).toEqual([]);
    expect(result.registryCheck).toBe(true);
  });

  it("semantically discovers changed contract records", () => {
    const previousContracts = structuredClone(contracts);
    const current = structuredClone(contracts);
    current.components.find((item) => item.name === "code-block").summary +=
      " changed";
    const result = createAffectedPlan({
      changes: change("packages/ui/component-contracts.json"),
      contracts: current,
      previousContracts,
      registry,
      cwd: ROOT,
    });
    expect(result.seedItems).toEqual(["code-block"]);
    expect(result.affectedItems).toContain("markdown-view");
  });

  it("semantically discovers changed registry records", () => {
    const previousRegistry = structuredClone(registry);
    const current = structuredClone(registry);
    current.items.find((item) => item.name === "code-block").description +=
      " changed";
    const result = createAffectedPlan({
      changes: change("packages/ui/registry.json"),
      contracts,
      registry: current,
      previousRegistry,
      cwd: ROOT,
    });
    expect(result.seedItems).toEqual(["code-block"]);
    expect(result.affectedItems).toContain("markdown-view");
  });

  it("retains base ownership for deleted source records", () => {
    const previousContracts = structuredClone(contracts);
    const current = structuredClone(contracts);
    current.components = current.components.filter(
      (item) => item.name !== "markdown-view",
    );
    const result = createAffectedPlan({
      changes: change("packages/ui/registry/ui/markdown-view.tsx", "D"),
      contracts: current,
      previousContracts,
      registry,
      previousRegistry: registry,
      cwd: ROOT,
    });
    expect(result.seedItems).toEqual(["markdown-view"]);
    expect(result.componentTestFiles).toContain(
      "packages/ui/registry/ui/markdown-view.test.tsx",
    );
  });

  it("classifies the deletion of a registry path no contract ever owned", () => {
    // Batch 4 of the shadcn reset deleted `command.characterization.test.tsx`, which no contract
    // record listed — so neither the current nor the base indexes could own it, and it reached the
    // unowned-path error on a file that is GONE. A deletion has no tests of its own left to run.
    const result = createAffectedPlan({
      changes: change(
        "packages/ui/registry/ui/never-owned.characterization.test.tsx",
        "D",
      ),
      contracts,
      registry,
      cwd: ROOT,
    });
    expect(result.errors).toEqual([]);
    expect(result.classifications).toContainEqual({
      path: "packages/ui/registry/ui/never-owned.characterization.test.tsx",
      kind: "registry-deletion",
    });
    expect(result.registryCheck).toBe(true);
  });

  it("still rejects an ADDED registry path no contract owns", () => {
    const result = createAffectedPlan({
      changes: change("packages/ui/registry/ui/never-owned.tsx", "A"),
      contracts,
      registry,
      cwd: ROOT,
    });
    expect(result.errors).toContain(
      "unowned registry path: packages/ui/registry/ui/never-owned.tsx",
    );
  });
});

describe("affected policy integrity", () => {
  it("rejects missing suite ownership", () => {
    const changed = structuredClone(contracts);
    changed.affectedTestPolicy.crossCuttingTests.pop();
    expect(validateAffectedPolicy(changed)).toContain(
      "crossCuttingTests does not exactly own every browser suite",
    );
  });

  it("rejects stale owners", () => {
    const changed = structuredClone(contracts);
    changed.affectedTestPolicy.crossCuttingTests[0].owners.push("missing-item");
    expect(validateAffectedPolicy(changed)).toEqual(
      expect.arrayContaining([
        expect.stringContaining("unknown owner missing-item"),
      ]),
    );
  });

  it("reconciles cross-cutting owners against direct registry imports", () => {
    const changed = structuredClone(contracts);
    const suite = changed.affectedTestPolicy.crossCuttingTests.find((entry) =>
      entry.file.endsWith("stacking.browser.test.tsx"),
    );
    suite.owners = suite.owners.filter((owner) => owner !== "button");
    expect(validateAffectedPolicy(changed)).toContain(
      "packages/ui/test/stacking.browser.test.tsx: imported registry owner button is undeclared",
    );
  });
});

describe("git input handling", () => {
  it("parses rename records with both paths", () => {
    expect(parseNameStatus("R100\0old.tsx\0new.tsx\0M\0other.ts\0")).toEqual([
      { status: "R100", paths: ["old.tsx", "new.tsx"] },
      { status: "M", paths: ["other.ts"] },
    ]);
  });

  it("includes tracked and untracked working-tree changes", () => {
    const repo = mkdtempSync(join(tmpdir(), "affected-tests-git-"));
    scratches.push(repo);
    execFileSync("git", ["init", "-q", "-b", "main"], { cwd: repo });
    execFileSync("git", ["config", "user.email", "test@example.com"], {
      cwd: repo,
    });
    execFileSync("git", ["config", "user.name", "test"], { cwd: repo });
    mkdirSync(join(repo, "src"));
    writeFileSync(join(repo, "src/tracked.ts"), "one\n");
    execFileSync("git", ["add", "."], { cwd: repo });
    execFileSync("git", ["commit", "-qm", "base"], { cwd: repo });
    writeFileSync(join(repo, "src/tracked.ts"), "two\n");
    writeFileSync(join(repo, "src/new.ts"), "new\n");
    expect(collectWorkingTreeChanges({ cwd: repo })).toEqual([
      { status: "M", paths: ["src/tracked.ts"] },
      { status: "?", paths: ["src/new.ts"] },
    ]);
  });

  it("uses the merge base so unrelated new base commits are not PR changes", () => {
    const repo = mkdtempSync(join(tmpdir(), "affected-tests-range-"));
    scratches.push(repo);
    const git = (...args) => execFileSync("git", args, { cwd: repo });
    git("init", "-q", "-b", "main");
    git("config", "user.email", "test@example.com");
    git("config", "user.name", "test");
    writeFileSync(join(repo, "base.ts"), "base\n");
    git("add", ".");
    git("commit", "-qm", "base");
    git("switch", "-qc", "feature");
    writeFileSync(join(repo, "feature.ts"), "feature\n");
    git("add", ".");
    git("commit", "-qm", "feature");
    const head = String(git("rev-parse", "HEAD")).trim();
    git("switch", "-q", "main");
    writeFileSync(join(repo, "main-only.ts"), "main\n");
    git("add", ".");
    git("commit", "-qm", "main moved");
    const base = String(git("rev-parse", "HEAD")).trim();
    expect(collectRangeChanges(base, head, { cwd: repo })).toEqual([
      { status: "A", paths: ["feature.ts"] },
    ]);
  });
});

it("extracts preview fixture functions without executing the module", () => {
  expect(
    exportedPreviewFixtures("apps/docs/components/preview/code-block.tsx"),
  ).toEqual(["codeBlock", "codeBlockOverflow"]);
});

it("workspace configuration package manifests select dependency contracts", () => {
  const result = plan(change("config/eslint-config/package.json"));
  expect(result.errors).toEqual([]);
  expect(result.broadImpactGroups).toContain("dependencies");
  expect(result.crossCuttingTestFiles.length).toBeGreaterThan(0);
});
