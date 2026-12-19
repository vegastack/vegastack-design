import { Tab, Tabs } from "fumadocs-ui/components/tabs";
import { CodeBlock, Pre } from "fumadocs-ui/components/codeblock";
import { highlight } from "fumadocs-core/highlight";
import * as Preview from "./preview";
import { readFixtureSource } from "@/lib/fixture-source";
import {
  PreviewControlsProvider,
  FrameWidthToggle,
  FullscreenToggle,
  PreviewFrameContainer,
} from "./preview-controls";

/**
 * `<ComponentPreview name="buttonVariants" file="components/preview/button.tsx" />`
 * — Preview ⇄ Code toggle. Renders the live example (from ./preview) above the highlighted
 * source of THAT fixture — the import block plus the one named function, read from disk at build
 * time through `readFixtureSource` (compatible with output:'export'). The markdown export inlines
 * the identical snippet, so a reader and an agent see the same code (DS-01).
 *
 * The `Tabs` `label` slot carries the per-frame controls: the responsive-frame width toggle and
 * the fullscreen toggle (DD-2). "Copy Prompt" lives once in the page header, not here (DC-04).
 * Without `file` (the frontmatter hero, DC-05) only the "Preview" tab renders, in the same frame
 * as every other example.
 *
 * Every frame, the hero's included, carries `data-vrt-preview={name}`: the accessibility sweep
 * (`tooling/a11y-sweep.mjs`) scans exactly those frames and fails a page whose frames miss a
 * preview its MDX names, so a hero that is the only home of an example is still scanned.
 */
export async function ComponentPreview({
  name,
  file,
}: {
  name: string;
  file?: string;
  /** The page's frontmatter hero; it renders in the same frame as every example. */
  hero?: boolean;
}) {
  const Comp = Preview[name as keyof typeof Preview] as
    (() => React.ReactNode) | undefined;
  if (!Comp) {
    const available = Object.keys(Preview).sort().join(", ");
    throw new Error(
      `Missing component preview "${name}". Add it to apps/docs/components/preview or fix the MDX preview name. Available previews: ${available}`,
    );
  }

  let codeNode: React.ReactNode = null;
  if (file) {
    codeNode = await highlight(readFixtureSource(file, name), {
      lang: "tsx",
      themes: { light: "github-light", dark: "github-dark" },
      components: { pre: Pre },
    });
  }

  const toolbar = (
    <div className="flex items-center gap-2">
      <FrameWidthToggle />
      <FullscreenToggle />
    </div>
  );

  return (
    <PreviewControlsProvider>
      <Tabs items={file ? ["Preview", "Code"] : ["Preview"]} label={toolbar}>
        <Tab value="Preview">
          {/* Product type-scale scope (T1/CX-6, DC-01): demos render on the product ladder —
              font-size included — while the surrounding docs shell stays on the doc ladder.
              Portaled popups re-enter via [data-base-ui-portal] in global.css. */}
          <div data-vrt-preview={name}>
            <PreviewFrameContainer>
              <Comp />
            </PreviewFrameContainer>
          </div>
        </Tab>
        {file ? (
          <Tab value="Code">
            <CodeBlock viewportProps={{ role: "region", "aria-label": "Code" }}>
              {codeNode}
            </CodeBlock>
          </Tab>
        ) : null}
      </Tabs>
    </PreviewControlsProvider>
  );
}
