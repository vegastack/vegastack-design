import { defineDocs } from "fumadocs-mdx/macro";
import { metaSchema } from "fumadocs-core/source/schema";
import { z } from "zod";
import { filterMdxElementForAgents } from "./mdx-markdown";
import { PAGE_STATUSES } from "./shared";

/**
 * Frontmatter — canon row 0 (`design.md` § Docs canon). `registry`, `status`, `since` and `a11y`
 * are shape-validated here and are REQUIRED on every component page; `tooling/content-lint.mjs`
 * owns that requirement, because the schema is shared with the guide and foundation collections
 * where the four fields do not apply.
 *
 * Self-contained shallow schema (the fields the showcase actually uses). Extending fumadocs'
 * `pageSchema` trips TS2589 ("Type instantiation is excessively deep") under TS 6 + Zod 4 during
 * `next build`'s typecheck; a flat schema avoids the deep pageSchema type entirely.
 */
const docFrontmatterSchema = z.object({
  title: z.string().min(1).max(70),
  description: z
    .string()
    .min(60)
    .max(160)
    .refine(
      (value) => !/<[^>]+>|&(?:[a-z]+|#\d+);/i.test(value),
      "Descriptions must be plain text without HTML or unresolved entities",
    ),
  audience: z.enum(["public", "internal"]),
  icon: z.string().optional(),
  full: z.boolean().optional(),
  /** Hero fixture — a named export of `components/preview`. */
  preview: z.string().optional(),
  /** Registry item name (`data-grid`), the `shadcn add @vegastack/<registry>` target. */
  registry: z
    .string()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "registry must be a kebab-case item name",
    )
    .optional(),
  status: z.enum(PAGE_STATUSES).optional(),
  /** Design-system version the item first shipped in. */
  since: z
    .string()
    .regex(/^\d+\.\d+\.\d+$/, "since must be a semver version, e.g. 0.4.0")
    .optional(),
  /** Accessibility pattern name — `APG grid`, `native button`. */
  a11y: z.string().min(1).max(60).optional(),
  /**
   * The phone twin of a component page: its widget (`AppButton`) and, once captured, the capture's
   * name — `public/phone/<capture>-light.png` and `-dark.png`. Present → the page shows Web · Phone
   * tabs; absent → nothing.
   */
  phone: z
    .object({
      widget: z
        .string()
        .regex(/^App[A-Z][A-Za-z0-9]*$/, "phone.widget is App + the web name"),
      capture: z
        .string()
        .regex(
          /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
          "phone.capture is a kebab-case file name",
        )
        .optional(),
    })
    .optional(),
});

/**
 * The docs collections (Fumadocs MDX's Macro API: the bundler compiles each call into imports of
 * the content files). Their own module, apart from `lib/source.ts`, so the macro evaluates only
 * the schema and the agent-export filter; MDX plugins are the global options in
 * `source.config.ts`.
 *
 * Agent export (DS-01): the processed Markdown behind the per-page `.md` route and
 * `llms-full.txt`. `output: "function"` keeps MDX components as JSX; `lib/markdown-export.ts`
 * supplies their Markdown form (`getLLMText`), and `filterMdxElementForAgents` fails the compile
 * on any element the manifest does not classify. `lastModified`: the Git date of each file,
 * DocsPage's `lastUpdate` stamp.
 */
export const docs = defineDocs({
  dir: "content/docs",
  docs: {
    schema: docFrontmatterSchema,
    lastModified: true,
    postprocess: {
      includeProcessedMarkdown: {
        output: "function",
        filterElement: filterMdxElementForAgents,
      },
    },
  },
  meta: { schema: metaSchema },
});

export const internalDocs = defineDocs({
  dir: "content/internal",
  docs: {
    schema: docFrontmatterSchema,
    lastModified: true,
    postprocess: {
      includeProcessedMarkdown: {
        output: "function",
        filterElement: filterMdxElementForAgents,
      },
    },
  },
  meta: { schema: metaSchema },
});
