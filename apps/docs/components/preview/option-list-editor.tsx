"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import {
  OptionListEditor,
  type OptionListOption,
  type OptionListEditorProps,
} from "@/components/ui/option-list-editor";

export function optionListEditor(): ReactNode {
  const [options, setOptions] = React.useState<OptionListOption[]>([
    { id: "todo", label: "To do", hue: "neutral" },
    { id: "doing", label: "In progress", hue: "blue" },
    { id: "done", label: "Done", hue: "green" },
  ]);
  const [saved, setSaved] = React.useState(options.length);
  return (
    <Wrapper>
      <div className="flex w-80 flex-col gap-2">
        <OptionListEditor
          options={options}
          onChange={setOptions}
          onCommit={(next) => setSaved(next.length)}
        />
        <p className="text-xs text-muted-foreground">
          Saved with {saved} {saved === 1 ? "option" : "options"}.
        </p>
      </div>
    </Wrapper>
  );
}

const SOURCES: OptionListOption[] = [
  {
    id: "web",
    label: "Website",
    hue: "blue",
    usage: "62 companies",
    locked: true,
  },
  { id: "ref", label: "Referral", hue: "green", usage: "41 companies" },
  { id: "show", label: "Trade show", hue: "orange", usage: "9 companies" },
  {
    id: "cold",
    label: "Cold call",
    hue: "gray",
    usage: "3 companies",
    state: "inactive",
  },
  { id: "fax", label: "Fax", state: "retired", usage: "1 company" },
];

function Editor(
  props: Partial<OptionListEditorProps> & { initial?: OptionListOption[] },
) {
  const { initial = SOURCES, ...rest } = props;
  const [options, setOptions] = React.useState(initial);
  return (
    <OptionListEditor
      options={options}
      onChange={setOptions}
      onCommit={() => {}}
      onOptionAction={(id, action) => {
        if (action === "deactivate" || action === "activate")
          setOptions((prev) =>
            prev.map((o) =>
              o.id === id
                ? {
                    ...o,
                    state: action === "deactivate" ? "inactive" : "selectable",
                  }
                : o,
            ),
          );
        if (action === "delete")
          setOptions((prev) => prev.filter((o) => o.id !== id));
      }}
      {...rest}
    />
  );
}

/** The compact list in a field panel: reorder, usage, the ⋯ menu, and Inactive after the rest. */
export function optionListEditorCompact(): ReactNode {
  return (
    <Wrapper>
      <div className="w-96">
        <Editor reorderable />
      </div>
    </Wrapper>
  );
}

/** The page layout: one settings card, Rename in place, a semantic-key hint, Inactive and Retired. */
export function optionListEditorPage(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <div className="mx-auto w-full max-w-xl">
        <Editor
          variant="page"
          reorderable
          minOne
          semanticKeyLabels={{ won: "Won" }}
          initial={[
            ...SOURCES.slice(0, 1).map((o) => ({ ...o, semanticKey: "won" })),
            { ...SOURCES[1]!, error: "Another option has this name" },
            ...SOURCES.slice(2),
          ]}
        />
      </div>
    </Wrapper>
  );
}

/** On a settings page, a list without colours: no dot, the note and the number at the end. */
export function optionListEditorPlain(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <div className="mx-auto w-full max-w-xl">
        <Editor
          variant="page"
          reorderable
          menuItems={["rename", "deactivate", "merge", "delete"]}
          labels={{ add: "Add role", list: "Contact roles" }}
          initial={[
            { id: "decides", label: "Decision maker", usage: "On 38 deals" },
            {
              id: "champion",
              label: "Champion",
              note: "Set on new contacts",
              usage: "On 21 deals",
            },
            {
              id: "evaluator",
              label: "Technical evaluator",
              usage: "On 9 deals",
            },
            { id: "user", label: "End user" },
          ]}
        />
      </div>
    </Wrapper>
  );
}

/** Loading, empty and read only. */
export function optionListEditorStates(): ReactNode {
  return (
    <Wrapper className="block">
      <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
        <Editor variant="page" loading initial={[]} />
        <Editor variant="page" initial={[]} />
        <Editor variant="page" disabled initial={SOURCES} />
      </div>
    </Wrapper>
  );
}
