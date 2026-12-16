// @vegastack feature-intro-01@0.176.0 sha256-9f6tTmdSRVddSds5weAFVuUCPTFoV8Q3Sth1zrJ7CFc=

import { Thumbnail } from "@/components/ui/thumbnail";
import { FILE_KIND_HUE, FileTypeIcon, type FileKind } from "@/lib/file-kind";

const SOURCES: { name: string; kind: FileKind }[] = [
  { name: "Aurora care sheet.pdf", kind: "pdf" },
  { name: "Lamp schedule Q3.xlsx", kind: "spreadsheet" },
  { name: "Site walk-through.mp4", kind: "video" },
];

/** A citation mark in the text: the source's number on a blue tint. */
function Cite({ n }: { n: number }) {
  return (
    <sup className="ms-0.5 rounded-mark bg-tag-blue-subtle px-1 text-xs font-medium text-tag-blue-text">
      {n}
    </sup>
  );
}

/**
 * The focal visual: a real Library page — its place, serif title, a paragraph with numbered
 * citations, the files it draws on (waiting in their type colours) and the Sources column —
 * rising from a toned stage and running off its bottom edge.
 *
 * @example
 * <FeatureIntro preview={<LibraryPreview />} … />
 */
export function LibraryPreview() {
  return (
    <div
      aria-hidden="true"
      className="surface-grain stage-tone relative h-80 overflow-hidden rounded-overlay @xl/intro:h-64 px-4 pt-6 sm:px-10 sm:pt-8"
    >
      <div className="mx-auto flex h-[calc(100%+var(--spacing)*4)] max-w-2xl gap-5 rounded-t-card bg-raised p-5 text-start text-foreground shadow-lg sm:p-6">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <span className="text-xs text-muted-foreground">
            Library · Care and service
          </span>
          <h3 className="font-serif text-2xl leading-tight">
            Fixture care guide
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Clean diffusers with a dry microfibre cloth; never solvent
            <Cite n={1} />. Re-lamp Aurora downlights at 50,000 hours, and log
            it against the site
            <Cite n={2} />.
          </p>
          <div className="flex items-center gap-2">
            {SOURCES.map((source) => (
              <Thumbnail
                key={source.name}
                alt=""
                size="sm"
                hue={FILE_KIND_HUE[source.kind]}
                fallback={
                  <FileTypeIcon kind={source.kind} className="text-inherit" />
                }
              />
            ))}
            <span className="text-xs text-muted-foreground">+4 files</span>
          </div>
        </div>
        <div className="hidden w-52 shrink-0 flex-col gap-2 border-s border-border ps-5 sm:flex">
          <span className="text-xs font-medium text-muted-foreground">
            Sources
          </span>
          {SOURCES.map((source, index) => (
            <div
              key={source.name}
              className="flex min-w-0 items-center gap-2 text-xs"
            >
              <span className="w-3 text-muted-foreground tabular-nums">
                {index + 1}
              </span>
              <FileTypeIcon kind={source.kind} tinted className="size-3.5" />
              <span className="truncate">{source.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
