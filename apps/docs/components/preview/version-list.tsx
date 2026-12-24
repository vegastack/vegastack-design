"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { DiffView } from "@/components/ui/diff-view";
import { VersionList, type VersionItem } from "@/components/ui/version-list";

const NOW = Date.parse("2026-09-29T10:00:00Z");
const HOUR = 3_600_000;
const ASHA = { name: "Asha Rao", hue: "blue" as const };
const BO = {
  name: "Bo Lindqvist",
  hue: "green" as const,
  badge: "Inactive",
};

const VERSIONS: VersionItem[] = [
  { id: "v8", author: ASHA, at: NOW - 0.2 * HOUR, kind: "auto" },
  {
    id: "v7",
    author: ASHA,
    at: NOW - 1 * HOUR,
    kind: "agent_checkpoint",
    label: "Before Claude's edits",
  },
  { id: "v6", author: BO, at: NOW - 3 * HOUR, kind: "safety" },
  {
    id: "v5",
    author: ASHA,
    at: NOW - 20 * HOUR,
    kind: "approved",
    name: "Inspection sign-off",
  },
  {
    id: "v4",
    author: ASHA,
    at: NOW - 22 * HOUR,
    kind: "named",
    name: "Before the inspection",
  },
  {
    id: "v3",
    author: ASHA,
    at: NOW - 30 * HOUR,
    kind: "restore",
    name: "Before restoring 26 Sep",
  },
  {
    id: "v2",
    author: BO,
    at: NOW - 50 * HOUR,
    kind: "auto",
    summary: "Added the wiring section",
  },
  {
    id: "v1",
    // Kept by the system: no person behind it.
    author: null,
    at: NOW - 80 * HOUR,
    kind: "import",
    name: "Before live editing",
  },
];

/**
 * A page's history: "Current", the text before an agent's edits and before a large deletion, an
 * approved copy, a named version, the text before a restore and before live editing (kept by the
 * system: no author), and an inactive author's badge.
 * ↑/↓ move the selection; "Named only" filters; the next page loads on scroll.
 */
export function versionList(): ReactNode {
  const [selected, setSelected] = React.useState("v8");
  const [namedOnly, setNamedOnly] = React.useState(false);
  const [more, setMore] = React.useState(false);
  // "Named only": the versions people named and the approved copies.
  const shown = namedOnly
    ? VERSIONS.filter((v) => v.kind === "named" || v.kind === "approved")
    : VERSIONS;
  return (
    <Wrapper className="block">
      <div className="mx-auto w-full max-w-80">
        <VersionList
          versions={shown}
          currentId="v8"
          selectedId={selected}
          onSelect={setSelected}
          namedOnly={namedOnly}
          onNamedOnlyChange={setNamedOnly}
          loadMore={{ hasMore: !more, onLoadMore: () => setMore(true) }}
          now={NOW}
        />
      </div>
    </Wrapper>
  );
}

/** Loading and empty. */
export function versionListStates(): ReactNode {
  return (
    <Wrapper className="block">
      <div className="mx-auto grid w-full max-w-2xl gap-6 md:grid-cols-2">
        <VersionList versions={[]} loading />
        <VersionList versions={[]} />
      </div>
    </Wrapper>
  );
}

const CLAUDE = {
  name: "Claude",
  kind: "agent" as const,
  forPerson: { name: "Asha Rao" },
};

/**
 * By day: a heading per calendar day, each unnamed row its time of day, and an agent's version
 * under the agent avatar.
 */
export function versionListByDay(): ReactNode {
  const [selected, setSelected] = React.useState("v8");
  const versions = VERSIONS.map((version) =>
    version.id === "v7" ? { ...version, author: CLAUDE } : version,
  );
  return (
    <Wrapper className="block">
      <div className="mx-auto w-full max-w-80">
        <VersionList
          versions={versions}
          currentId="v8"
          selectedId={selected}
          onSelect={setSelected}
          groupBy="day"
          now={NOW}
        />
      </div>
    </Wrapper>
  );
}

const AGENT_VERSIONS: VersionItem[] = [
  {
    n: 6,
    author: ASHA,
    summary: "The floor stays at 12% until the list is out",
  },
  { n: 5, author: BO, summary: "Added Outlook, and the reply to suppliers" },
  { n: 4, author: ASHA, summary: "Added a post in #purchase" },
  { n: 3, author: ASHA, summary: "Margin floor from 15% to 18%" },
].map((version, index) => ({
  ...version,
  id: `a${version.n}`,
  at: NOW - (index * 40 + 2) * HOUR,
  kind: "auto",
}));

/** An agent's history: a version opens in its place, with what going back would change. */
export function versionListInPlace(): ReactNode {
  return (
    <Wrapper className="block">
      <div className="mx-auto w-full max-w-105">
        <VersionList
          headingHidden
          versions={AGENT_VERSIONS}
          currentId="a6"
          selectedId="a4"
          onRestore={() => {}}
          renderVersion={(version) => (
            <>
              <p className="text-small text-muted-foreground">
                What going back to version {version.n} changes
              </p>
              <DiffView
                before={"Flag a discount above 10%.\n\nKeep the floor at 12%."}
                after="Flag a discount above 10%."
              />
            </>
          )}
          now={NOW}
        />
      </div>
    </Wrapper>
  );
}

/** One line per version, for a small menu: the name or "Current", then the length and the time. */
export function versionListLine(): ReactNode {
  const [selected, setSelected] = React.useState("c4");
  return (
    <Wrapper className="block">
      <div className="mx-auto w-full max-w-72 rounded-card border border-border bg-popover p-1">
        <VersionList
          layout="line"
          heading="Versions"
          headingHidden
          versions={[
            {
              id: "c4",
              author: null,
              at: NOW - HOUR / 120,
              kind: "auto",
              summary: "0:48",
            },
            ...CLIP_VERSIONS,
          ]}
          currentId="c4"
          selectedId={selected}
          onSelect={setSelected}
          now={NOW}
        />
      </div>
    </Wrapper>
  );
}

/** A clip's versions: the last 10, previewed before one is restored. */
const CLIP_VERSIONS: VersionItem[] = [
  {
    id: "c3",
    author: ASHA,
    at: NOW - HOUR / 6,
    kind: "named",
    name: "Tightened",
    summary: "0:48",
  },
  {
    id: "c2",
    author: ASHA,
    at: NOW - 2 * HOUR,
    kind: "named",
    name: "Intro cut",
    summary: "0:52",
  },
  {
    id: "c1",
    author: null,
    at: NOW - 30 * HOUR,
    kind: "named",
    name: "Original",
    summary: "1:02",
  },
];

export function versionListRestore(): ReactNode {
  const [current, setCurrent] = React.useState("c3");
  const [selected, setSelected] = React.useState("c2");
  const [restoring, setRestoring] = React.useState<string | null>(null);
  return (
    <Wrapper className="block">
      <div className="mx-auto w-full max-w-80">
        <VersionList
          heading="Versions"
          hint="Preview a version before restoring it · last 10"
          versions={CLIP_VERSIONS}
          currentId={current}
          selectedId={selected}
          onSelect={setSelected}
          restoringId={restoring}
          onRestore={(id) => {
            setRestoring(id);
            setTimeout(() => {
              setCurrent(id);
              setRestoring(null);
            }, 800);
          }}
          now={NOW}
        />
      </div>
    </Wrapper>
  );
}
