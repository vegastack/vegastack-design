import type * as React from "react";
import defaultMdxComponents from "fumadocs-ui/mdx";
import { PhoneWidgetMap } from "@/components/phone-widget-map";
import { CodeBlock, Pre } from "fumadocs-ui/components/codeblock";
import * as TabsComponents from "fumadocs-ui/components/tabs";
import { Steps, Step } from "fumadocs-ui/components/steps";
import { Files, File, Folder } from "fumadocs-ui/components/files";
import * as Twoslash from "fumadocs-twoslash/ui";
import { ApiTable, TypeTable } from "@/components/api-table";
import {
  Anatomy,
  InstallSteps,
  StatesTested,
} from "@/components/generated-sections";
import type { MDXComponents } from "mdx/types";
import { assertMdxMapMatchesManifest } from "@/lib/mdx-manifest";
import { ComponentPreview } from "@/components/component-preview";
import { StoryExplorer } from "@/components/story-explorer";
import { DoDont } from "@/components/do-dont";
import {
  ColorPalette,
  TypeScale,
  RadiusScale,
  ShadowScale,
  SpacingScale,
  PageLayoutSpecimen,
  MotionSpecimen,
  TypeScaleSizes,
  FocusRingSpecimen,
} from "@/components/foundations";
import { RegistryInstallCallout } from "@/components/registry-install-callout";
import { MermaidBlock } from "@/components/ui/mermaid-block";
import { AttachmentPlayground } from "@/components/attachment-playground";
import { CheckboxPlayground } from "@/components/checkbox-playground";
import { ComboboxPlayground } from "@/components/combobox-playground";
import { CopyButtonPlayground } from "@/components/copy-button-playground";
import { DialogPlayground } from "@/components/dialog-playground";
import { FieldPlayground } from "@/components/field-playground";
import { ImagePlayground } from "@/components/image-playground";
import { InputPlayground } from "@/components/input-playground";
import { PaginationPlayground } from "@/components/pagination-playground";
import { PopoverPlayground } from "@/components/popover-playground";
import { ProgressPlayground } from "@/components/progress-playground";
import { RadioGroupPlayground } from "@/components/radio-group-playground";
import { RelativeTimePlayground } from "@/components/relative-time-playground";
import { ResizablePlayground } from "@/components/resizable-playground";
import { ScrollAreaPlayground } from "@/components/scroll-area-playground";
import { SelectPlayground } from "@/components/select-playground";
import { SheetPlayground } from "@/components/sheet-playground";
import { StatusIconPlayground } from "@/components/status-icon-playground";
import { SwitchPlayground } from "@/components/switch-playground";
import { TabsPlayground } from "@/components/tabs-playground";
import { TextareaPlayground } from "@/components/textarea-playground";
import { TruncatedTextPlayground } from "@/components/truncated-text-playground";

/**
 * Names fumadocs supplies through its own spreads. Everything else in the map below is repo-owned
 * and MUST be classified in `lib/mdx-manifest.ts`, which the agent-export filter and markdown
 * renderer read — a component that renders for humans and is unknown to the
 * manifest is a section agents silently never see.
 */
const INHERITED_MDX_KEYS = new Set([
  ...Object.keys(defaultMdxComponents),
  ...Object.keys(TabsComponents),
  ...Object.keys(Twoslash),
]);

/**
 * A prose (markdown) table. Fumadocs' own wrapper scrolls sideways but shows no sign of it, so a
 * phone saw a column cut at the edge. Here the scroller fades the edge that has more (L17), and
 * `vs-prose-table` keeps each cell wide enough to read rather than crushing it to a few letters.
 */
function ProseTable(props: React.ComponentProps<"table">) {
  return (
    <div
      className="vs-prose-table relative my-6 overflow-x-auto overscroll-x-contain scroll-fade-x prose-no-margin"
      tabIndex={0}
    >
      <table {...props} />
    </div>
  );
}

/**
 * A code block whose scroller is a named region (DC-12): Fumadocs 17's viewport is a focusable
 * `div` with no role, so a screen reader reached a tab stop it could not name.
 */
function ProseCodeBlock(props: React.ComponentProps<"pre">) {
  const label =
    typeof props.title === "string" && props.title ? props.title : "Code";
  return (
    <CodeBlock
      {...props}
      viewportProps={{ role: "region", "aria-label": label }}
    >
      <Pre>{props.children}</Pre>
    </CodeBlock>
  );
}

export function getMDXComponents(components?: MDXComponents) {
  return {
    ...defaultMdxComponents,
    pre: ProseCodeBlock,
    table: ProseTable,
    ...TabsComponents,
    ...Twoslash,
    Steps,
    Step,
    Files,
    File,
    Folder,
    // One flat renderer for every API table (DS-02/DS-03).
    ApiTable,
    TypeTable,
    InstallSteps,
    Anatomy,
    StatesTested,
    PhoneWidgetMap,
    ComponentPreview,
    StoryExplorer,
    RegistryInstallCallout,
    // A diagram in a docs page (the runbook's flow), drawn by the design system's own MermaidBlock.
    Mermaid: ({ source }: { source: string }) => (
      <MermaidBlock source={source} />
    ),
    DoDont,
    ColorPalette,
    TypeScale,
    RadiusScale,
    ShadowScale,
    SpacingScale,
    PageLayoutSpecimen,
    MotionSpecimen,
    TypeScaleSizes,
    FocusRingSpecimen,
    AttachmentPlayground,
    CheckboxPlayground,
    ComboboxPlayground,
    CopyButtonPlayground,
    DialogPlayground,
    FieldPlayground,
    ImagePlayground,
    InputPlayground,
    PaginationPlayground,
    PopoverPlayground,
    ProgressPlayground,
    RadioGroupPlayground,
    RelativeTimePlayground,
    ResizablePlayground,
    ScrollAreaPlayground,
    SelectPlayground,
    SheetPlayground,
    StatusIconPlayground,
    SwitchPlayground,
    TabsPlayground,
    TextareaPlayground,
    TruncatedTextPlayground,
    ...components,
  } satisfies MDXComponents;
}

// Module load, so the mismatch fails `next build` rather than surfacing in a review. `components`
// is omitted: per-render overrides are the caller's, not the page vocabulary.
assertMdxMapMatchesManifest(
  Object.keys(getMDXComponents()).filter(
    (name) => !INHERITED_MDX_KEYS.has(name),
  ),
);

export const useMDXComponents = getMDXComponents;

declare global {
  type MDXProvidedComponents = ReturnType<typeof getMDXComponents>;
}
