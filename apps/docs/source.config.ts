import { defineConfig } from "fumadocs-mdx/config";
import { transformerTwoslash } from "fumadocs-twoslash";
import { createFileSystemTypesCache } from "fumadocs-twoslash/cache-fs";
import { rehypeCodeDefaultOptions } from "fumadocs-core/mdx-plugins";
import { remarkNpm } from "fumadocs-core/mdx-plugins";
import { remarkAgentNpmFences } from "./lib/mdx-markdown";

const agentNpmFences = remarkAgentNpmFences();

/**
 * Global MDX options of every docs collection; the collections live in `lib/collections.ts`
 * (Fumadocs MDX's Macro API).
 */
export default defineConfig({
  mdxOptions: {
    // Around fumadocs' own remark-npm: the agent export shows an ```npm fence as its pnpm command.
    remarkPlugins: (plugins) => {
      const index = plugins.findIndex(
        (plugin) => Array.isArray(plugin) && plugin[0] === remarkNpm,
      );
      if (index === -1)
        throw new Error("source.config.ts: remark-npm is not in the preset");
      return [
        ...plugins.slice(0, index),
        agentNpmFences.before,
        plugins[index],
        agentNpmFences.after,
        ...plugins.slice(index + 1),
      ];
    },
    // Highlights (Fumadocs 17's highlighter) runs Twoslash as a Shiki transformer, after the
    // default notation transformers.
    rehypeCodeOptions: {
      themes: { light: "github-light", dark: "github-dark" },
      transformers: [
        ...(rehypeCodeDefaultOptions.transformers ?? []),
        // Cache twoslash type results on disk (.next/cache), so an unchanged code block is not
        // re-typechecked on every build.
        transformerTwoslash({ typesCache: createFileSystemTypesCache() }),
      ],
    },
  },
});
