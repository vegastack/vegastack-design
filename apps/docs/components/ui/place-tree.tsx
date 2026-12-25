// @vegastack place-tree@0.205.10 sha256-yFmtTUxx4BWklO6d1XjH5fQjYGgpWerAidhcK8hZ24k=

"use client";

import * as React from "react";
import { cn } from "@vegastack/design";
import { Check, ChevronDown, ChevronRight, Search } from "lucide-react";
import { ProjectRing } from "@/components/ui/project-ring";
import { usePickContext } from "@/components/ui/pick";
import type { TagHue } from "@/components/ui/icon-tile";

/* ---
`PlaceTree` is the one tree of places (decisions 83, 84, 92): your spaces, each holding its active
projects, a project's mark its `ProjectRing` and a space's its square mark. Favourites start open,
the rest fold to a chevron and their project count. As a picker (`onValueChange`) it is searchable,
can lead with a suggested place and its reason, and ticks the current one; picking a project picks
its space. As navigation, a node with `href` is a link, and "All spaces" and "All projects" lead.
--- */

/** One place: a space, or a project inside it. */
export interface PlaceRef {
  space: string;
  project?: string;
}

/** A project inside a space. */
export interface PlaceProject {
  id: string;
  name: string;
  hue: TagHue;
  done: number;
  total: number;
  paused?: boolean;
  href?: string;
}

/** A space and its active projects. */
export interface PlaceNode {
  id: string;
  name: string;
  /** The space's mark (`PlaceIcon`). */
  mark: React.ReactNode;
  /** A line under the name ("Your default space · only you"). @default undefined */
  sub?: React.ReactNode;
  /** A favourite starts open. @default false */
  favourite?: boolean;
  href?: string;
  projects?: readonly PlaceProject[];
}

/** Props accepted by `PlaceTree`. */
export interface PlaceTreeProps extends Omit<
  React.ComponentProps<"div">,
  "children" | "onChange"
> {
  /** Your spaces, in order (My space first). */
  spaces: readonly PlaceNode[];
  /** The picked place (a picker). @default undefined */
  value?: PlaceRef | null;
  /** Pick a place: the tree is a picker. @default undefined */
  onValueChange?: (place: PlaceRef) => void;
  /** What can be picked. @default ["space", "project"] */
  kinds?: readonly ("space" | "project")[];
  /** A place suggested from the text, with its reason, shown first. @default undefined */
  suggested?: { place: PlaceRef; reason: React.ReactNode };
  /** A "Find a space or project" field (a picker). @default true */
  search?: boolean;
  /** Links to every space and every project, first (navigation). @default undefined */
  allSpacesHref?: string;
  /** @default undefined */
  allProjectsHref?: string;
}

const projectsLabel = (n: number) => `${n} ${n === 1 ? "project" : "projects"}`;

/**
 * `PlaceTree` — spaces with their projects: a picker, or the Spaces column.
 *
 * @example
 * <PlaceTree spaces={spaces} value={place} onValueChange={setPlace} />
 *
 * @example
 * <PlaceTree spaces={spaces} allSpacesHref="/spaces" allProjectsHref="/projects" />
 */
export function PlaceTree({
  spaces,
  value,
  onValueChange,
  kinds = ["space", "project"],
  suggested,
  search = true,
  allSpacesHref,
  allProjectsHref,
  className,
  ...props
}: PlaceTreeProps) {
  const { close } = usePickContext();
  const picker = !!onValueChange;
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState<Set<string>>(
    () =>
      new Set(
        spaces
          .filter(
            (s) =>
              s.favourite ||
              s.id === value?.space ||
              s.id === suggested?.place.space,
          )
          .map((s) => s.id),
      ),
  );
  const q = query.trim().toLowerCase();
  const matches = (name: string) => !q || name.toLowerCase().includes(q);
  const shown = spaces
    .map((s) => ({
      space: s,
      projects: (s.projects ?? []).filter(
        (p) => matches(p.name) || (q !== "" && matches(s.name)),
      ),
    }))
    .filter(({ space, projects }) => matches(space.name) || projects.length);

  const pick = (place: PlaceRef) => {
    onValueChange?.(place);
    close();
  };
  const isPicked = (place: PlaceRef) =>
    !!value &&
    value.space === place.space &&
    (value.project ?? null) === (place.project ?? null);
  const nameOf = (place: PlaceRef) => {
    const s = spaces.find((x) => x.id === place.space);
    const p = s?.projects?.find((x) => x.id === place.project);
    return { space: s, project: p };
  };

  return (
    <div
      data-slot="place-tree"
      // A labelled group, not a listbox or tree: the rows sit beside their fold buttons and the
      // search field, which neither role may hold (axe aria-required-children). A picker row is a
      // button (Pick moves between them with ↑ and ↓), a navigation row a link; the current one
      // is `aria-current`.
      role="group"
      aria-label="Spaces and projects"
      {...props}
      className={cn("flex min-w-0 flex-col text-small", className)}
    >
      {picker && search ? (
        <label className="mb-1 flex h-9 items-center gap-2 rounded-item px-2.5 text-muted-foreground">
          <Search aria-hidden className="size-4 shrink-0" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a space or project"
            aria-label="Find a space or project"
            className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
          />
        </label>
      ) : null}
      {!picker && allSpacesHref ? (
        <PlaceRow href={allSpacesHref} title="All spaces" fold="none" />
      ) : null}
      {!picker && allProjectsHref ? (
        <PlaceRow href={allProjectsHref} title="All projects" fold="none" />
      ) : null}
      {suggested && !q
        ? (() => {
            const { space, project } = nameOf(suggested.place);
            if (!space) return null;
            return (
              <>
                <PlaceLabel>Suggested</PlaceLabel>
                <PlaceRow
                  mark={
                    project ? (
                      <ProjectRing {...project} size={20} label={null} />
                    ) : (
                      space.mark
                    )
                  }
                  title={
                    project ? (
                      <>
                        <span className="text-muted-foreground">
                          {space.name} ›{" "}
                        </span>
                        {project.name}
                      </>
                    ) : (
                      space.name
                    )
                  }
                  sub={suggested.reason}
                  fold="none"
                  onSelect={() => pick(suggested.place)}
                />
                <PlaceLabel>Your spaces</PlaceLabel>
              </>
            );
          })()
        : null}
      {shown.map(({ space, projects }) => {
        const expanded = q !== "" || open.has(space.id);
        const count = space.projects?.length ?? 0;
        return (
          <React.Fragment key={space.id}>
            <PlaceRow
              mark={space.mark}
              title={space.name}
              name={space.name}
              sub={space.sub}
              fold={count ? (expanded ? "open" : "closed") : "none"}
              onFold={() =>
                setOpen((prev) => {
                  const next = new Set(prev);
                  if (next.has(space.id)) next.delete(space.id);
                  else next.add(space.id);
                  return next;
                })
              }
              trail={count && !expanded ? projectsLabel(count) : undefined}
              picked={isPicked({ space: space.id })}
              href={picker ? undefined : space.href}
              onSelect={
                picker && kinds.includes("space")
                  ? () => pick({ space: space.id })
                  : undefined
              }
            />
            {expanded
              ? projects.map((project) => (
                  <PlaceRow
                    key={project.id}
                    indent
                    mark={<ProjectRing {...project} size={20} label={null} />}
                    title={project.name}
                    trail={`${project.done} of ${project.total}`}
                    picked={isPicked({ space: space.id, project: project.id })}
                    href={picker ? undefined : project.href}
                    onSelect={
                      picker && kinds.includes("project")
                        ? () => pick({ space: space.id, project: project.id })
                        : undefined
                    }
                  />
                ))
              : null}
          </React.Fragment>
        );
      })}
      {picker && !shown.length ? (
        <div className="px-2 py-2 text-muted-foreground">
          No space or project matches.
        </div>
      ) : null}
    </div>
  );
}

function PlaceLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="px-2 pt-2 pb-0.5 text-xs text-muted-foreground">
      {children}
    </div>
  );
}

function PlaceRow({
  mark,
  title,
  name = "",
  sub,
  trail,
  fold = "none",
  onFold,
  indent = false,
  picked = false,
  href,
  onSelect,
}: {
  mark?: React.ReactNode;
  title: React.ReactNode;
  /** The space's name, for its fold button. */
  name?: string;
  sub?: React.ReactNode;
  trail?: React.ReactNode;
  fold?: "open" | "closed" | "none";
  onFold?: () => void;
  indent?: boolean;
  picked?: boolean;
  href?: string;
  onSelect?: () => void;
}) {
  const body = (
    <>
      {mark ? (
        <span className="flex w-5 shrink-0 items-center justify-center">
          {mark}
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block truncate leading-4.5">{title}</span>
        {sub ? (
          <span className="block truncate text-xs leading-4 text-muted-foreground">
            {sub}
          </span>
        ) : null}
      </span>
      {trail ? (
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {trail}
        </span>
      ) : null}
      {picked ? <Check aria-hidden className="size-4 shrink-0" /> : null}
    </>
  );
  const rowClass =
    "flex min-h-9 min-w-0 flex-1 items-center gap-2 rounded-item px-2 py-1 text-start state-layer";
  return (
    <div
      data-slot="place-tree-row"
      className={cn("flex min-w-0 items-center", indent && "ps-6")}
    >
      {indent ? null : (
        <span className="flex w-4 shrink-0 justify-center text-muted-foreground">
          {fold !== "none" ? (
            <button
              type="button"
              aria-label={`${fold === "open" ? "Fold" : "Unfold"} ${name}`}
              aria-expanded={fold === "open"}
              onClick={onFold}
              className="grid size-6 place-items-center rounded-full state-layer"
            >
              {fold === "open" ? (
                <ChevronDown aria-hidden className="size-3.5" />
              ) : (
                <ChevronRight aria-hidden className="size-3.5" />
              )}
            </button>
          ) : null}
        </span>
      )}
      {onSelect ? (
        <button
          type="button"
          aria-current={picked || undefined}
          data-pick-option=""
          onClick={onSelect}
          className={rowClass}
        >
          {body}
        </button>
      ) : href ? (
        <a
          href={href}
          aria-current={picked ? "page" : undefined}
          className={rowClass}
        >
          {body}
        </a>
      ) : (
        <div aria-current={picked || undefined} className={rowClass}>
          {body}
        </div>
      )}
    </div>
  );
}
