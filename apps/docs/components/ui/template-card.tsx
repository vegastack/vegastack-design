// @vegastack template-card@0.192.0 sha256-Fid/6GrTyVuiOYYMo3b552sdML34RG5jMFZxDeC6ljc=

import * as React from "react";
import { mergeProps } from "@base-ui/react/merge-props";
import { cn } from "@vegastack/design";

import { Card } from "@/components/ui/card";

/* ------------------------------------------------------------------------------------------------
 * TemplateCard — a starter to begin from (API-53; Regent operator 2026-12-16, Round 4 via
 * coordinator: "approved the 5 artifacts"). A small scene built from real UI parts on a toned stage,
 * then the template's name and one line. Every card in a row has the same stage: one height, one
 * tone (`stage-tone` with grain), so scenes compare at a glance. Borderless at rest; on hover, or
 * keyboard focus on its link, a background fill arrives and nothing else changes (MOT-20). The title is the card's one link, stretched over it.
 *
 * `preview` shows the template's own first lines or cells instead of a scene.
 *
 * Compose the scene from real parts — an email draft, a meeting note, a week, a pipeline — with
 * `TemplateSheet` for the raised paper they sit on. A preset on `Card` (DS-2.27). No hooks of its
 * own.
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `TemplateCard`. */
export interface TemplateCardProps extends Omit<
  React.ComponentPropsWithRef<"article">,
  "title"
> {
  /** The template's name ("Meeting notes"); its one link when `href` is set. */
  title: React.ReactNode;
  /** One line under the title ("Decisions, owners and follow-ups from every call"). Clamped to two lines. @default undefined */
  description?: React.ReactNode;
  /** The scene: real parts on `TemplateSheet`s, drawn on the card's stage. Decorative. @default undefined */
  scene?: React.ReactNode;
  /**
   * The template's own content instead of a drawn scene: a page's first lines, a table's first
   * cells, at their real size in a 132px window that fades at the bottom (Library's "Start from a
   * template"). The description is then one line. Decorative.
   * @default undefined
   */
  preview?: React.ReactNode;
  /** Where the card goes; the title becomes a link stretched over the card. @default undefined */
  href?: string;
  /**
   * The link element to render instead of `<a>` (a router `Link`); it receives `href`,
   * `className`, `data-slot` and children. @default undefined
   */
  linkRender?: React.ReactElement<Record<string, unknown>>;
  /** The element the title renders as, continuing the page's outline. @default "h3" */
  titleAs?: "h2" | "h3" | "h4" | "p";
}

const LINK_STRETCH =
  "outline-none after:absolute after:inset-0 after:rounded-[inherit] after:content-[''] focus-visible:bg-none";

/**
 * `TemplateCard` — a scene on a toned stage, the template's name and one line; borderless, with
 * a background fill on hover.
 *
 * @example
 * <TemplateCard
 *   title="Meeting notes"
 *   description="Decisions, owners and follow-ups from every call"
 *   href="/templates/meeting-notes"
 *   scene={<TemplateSheet className="absolute inset-x-4 top-5 p-3">…</TemplateSheet>}
 * />
 */
export function TemplateCard({
  title,
  description,
  scene,
  preview,
  href,
  linkRender,
  titleAs: TitleTag = "h3",
  className,
  ...props
}: TemplateCardProps) {
  let titleNode: React.ReactNode = title;
  if (href !== undefined) {
    const linkProps = {
      href,
      "data-slot": "template-card-link",
      className: LINK_STRETCH,
      children: title,
    };
    titleNode = linkRender ? (
      React.cloneElement(
        linkRender,
        mergeProps(linkRender.props as object, linkProps) as object,
      )
    ) : (
      <a {...linkProps} />
    );
  }
  // A preset on `Card` (DS-2.27): a plain card whose fill arrives on hover (MOT-20).
  return (
    <Card
      render={<article />}
      surface="plain"
      press={false}
      data-slot="template-card"
      data-interactive={href !== undefined ? "" : undefined}
      className={cn(
        "relative flex min-w-0 flex-col gap-3 rounded-card p-2 text-card-foreground",
        preview != null && "gap-2",
        href !== undefined &&
          "state-layer has-[[data-slot=template-card-link]:focus-visible]:layer-focus",
        className,
      )}
      {...(props as React.ComponentProps<"div">)}
    >
      {preview != null ? (
        <div
          data-slot="template-card-preview"
          data-surface=""
          aria-hidden="true"
          // Out of the tab order and out of reach: a real page or table inside is a picture here.
          inert
          className="relative h-33 overflow-hidden rounded-block bg-surface p-3 text-sm select-none after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-10 after:bg-linear-to-t after:from-surface after:to-transparent after:content-['']"
        >
          {preview}
        </div>
      ) : (
        <div
          data-slot="template-card-stage"
          aria-hidden="true"
          className="surface-grain stage-tone relative h-44 overflow-hidden rounded-block"
        >
          {scene}
        </div>
      )}
      <div
        data-slot="template-card-body"
        className="flex min-w-0 flex-col gap-0.5 px-1 pb-1"
      >
        <TitleTag
          data-slot="template-card-title"
          className="text-sm font-medium"
        >
          {titleNode}
        </TitleTag>
        {description != null && (
          <p
            data-slot="template-card-description"
            className={cn(
              "text-sm text-muted-foreground",
              preview != null ? "truncate" : "line-clamp-2",
            )}
          >
            {description}
          </p>
        )}
      </div>
    </Card>
  );
}

/** Props accepted by `TemplateSheet`. */
export type TemplateSheetProps = React.ComponentPropsWithRef<"div">;

/**
 * `TemplateSheet` — the raised paper a scene is drawn on: `raised`, a card corner and one soft
 * shadow, so stacked sheets read with depth. Position and tilt it with your own classes.
 *
 * @example
 * <TemplateSheet className="absolute inset-x-4 top-5 -rotate-2 p-3">…</TemplateSheet>
 */
export function TemplateSheet({ className, ...props }: TemplateSheetProps) {
  return (
    <div
      data-slot="template-sheet"
      className={cn(
        "rounded-card bg-raised text-start text-foreground shadow-[0_1px_2px_oklch(0_0_0/0.06),0_8px_20px_-12px_oklch(0_0_0/0.25)] dark:shadow-[0_10px_24px_-12px_oklch(0_0_0/0.8)]",
        className,
      )}
      {...props}
    />
  );
}
