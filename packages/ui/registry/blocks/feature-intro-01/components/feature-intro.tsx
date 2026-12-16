// @vegastack feature-intro-01@0.176.0 sha256-9f6tTmdSRVddSds5weAFVuUCPTFoV8Q3Sth1zrJ7CFc=

import * as React from "react";
import { cn } from "@vegastack/design";
import { Badge } from "@/components/ui/badge";

/** A feature tile's identity-mark hue (L32): a tinted squircle with a glyph in the hue's ink. */
export type FeatureHue =
  "blue" | "green" | "orange" | "purple" | "cyan" | "pink";

const MARK: Record<FeatureHue, string> = {
  blue: "bg-tag-blue-subtle text-tag-blue-text",
  green: "bg-tag-green-subtle text-tag-green-text",
  orange: "bg-tag-orange-subtle text-tag-orange-text",
  purple: "bg-tag-purple-subtle text-tag-purple-text",
  cyan: "bg-tag-cyan-subtle text-tag-cyan-text",
  pink: "bg-tag-pink-subtle text-tag-pink-text",
};

/** One feature in the band. */
export interface FeatureIntroItem {
  /** A 16px lucide glyph. */
  icon: React.ReactNode;
  /** The mark's hue. */
  hue: FeatureHue;
  /** Three or four words. */
  title: string;
  /** One sentence, two lines at most. */
  description: string;
}

/** Props accepted by `FeatureIntro`. */
export interface FeatureIntroProps {
  /** "Introducing Library". */
  title: React.ReactNode;
  /** One line under the title. */
  subtitle: React.ReactNode;
  /** The focal visual: the product itself on a toned stage. */
  preview: React.ReactNode;
  /** Exactly three features. */
  features: readonly [FeatureIntroItem, FeatureIntroItem, FeatureIntroItem];
  /** The one primary action, a pill `Button`. */
  action: React.ReactNode;
  /** One quiet line under the action (privacy). @default undefined */
  note?: React.ReactNode;
  /** The small mark above the title. @default <Badge variant="outline">New</Badge> */
  badge?: React.ReactNode;
}

/**
 * `FeatureIntro` — a feature's first visit, as one centred block about 720px wide: a "New" badge,
 * the title and one line, the product itself on a toned stage, one band of three features under
 * a shared surface, one primary pill and one quiet line.
 *
 * @example
 * <FeatureIntro title="Introducing Library" subtitle="…" preview={<LibraryPreview />} features={features} action={<Button shape="pill">Open Library</Button>} />
 */
export function FeatureIntro({
  title,
  subtitle,
  preview,
  features,
  action,
  note,
  badge = <Badge variant="outline">New</Badge>,
}: FeatureIntroProps) {
  return (
    <section className="@container/intro mx-auto flex w-full max-w-3xl flex-col items-center gap-6 text-center">
      <div className="flex flex-col items-center gap-2">
        {badge}
        <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
        <p className="max-w-md text-base text-balance text-muted-foreground">
          {subtitle}
        </p>
      </div>
      <div className="w-full">{preview}</div>
      <ul
        data-surface=""
        className="grid w-full max-w-180 grid-cols-1 divide-y divide-border overflow-hidden rounded-card bg-surface @xl/intro:grid-cols-3 @xl/intro:divide-x @xl/intro:divide-y-0"
      >
        {features.map((feature) => (
          <li
            key={feature.title}
            className="flex flex-col gap-2.5 p-5 text-start sm:p-6"
          >
            <span
              aria-hidden="true"
              className={cn(
                "flex size-9 items-center justify-center rounded-icon [&_svg]:size-4.5",
                MARK[feature.hue],
              )}
            >
              {feature.icon}
            </span>
            <span className="text-sm font-medium">{feature.title}</span>
            <span className="line-clamp-2 text-sm text-muted-foreground">
              {feature.description}
            </span>
          </li>
        ))}
      </ul>
      <div className="flex flex-col items-center gap-3">
        {action}
        {note != null && (
          <p className="text-xs text-muted-foreground">{note}</p>
        )}
      </div>
    </section>
  );
}
