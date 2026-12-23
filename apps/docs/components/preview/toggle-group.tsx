"use client";

import * as React from "react";
import type { ReactNode } from "react";
import {
  AppWindow,
  BoldIcon,
  CheckIcon,
  ItalicIcon,
  Monitor,
  SquareDashed,
  UnderlineIcon,
} from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/toggle-group` (dogfoods the registry).
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export function toggleGroup(): ReactNode {
  return (
    <Wrapper>
      <ToggleGroup variant="outline" multiple>
        <ToggleGroupItem value="bold" aria-label="Toggle bold">
          <BoldIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="Toggle italic">
          <ItalicIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="Toggle underline">
          <UnderlineIcon />
        </ToggleGroupItem>
      </ToggleGroup>
    </Wrapper>
  );
}

export function toggleGroupComposition(): ReactNode {
  return (
    <Wrapper>
      <ToggleGroup variant="outline" defaultValue={["a"]}>
        <ToggleGroupItem value="a">A</ToggleGroupItem>
        <ToggleGroupItem value="b">B</ToggleGroupItem>
        <ToggleGroupItem value="c">C</ToggleGroupItem>
      </ToggleGroup>
    </Wrapper>
  );
}

export function toggleGroupOutline(): ReactNode {
  return (
    <Wrapper>
      <ToggleGroup variant="outline" defaultValue={["all"]}>
        <ToggleGroupItem value="all" aria-label="Toggle all">
          All
        </ToggleGroupItem>
        <ToggleGroupItem value="missed" aria-label="Toggle missed">
          Missed
        </ToggleGroupItem>
      </ToggleGroup>
    </Wrapper>
  );
}

export function toggleGroupSize(): ReactNode {
  return (
    <Wrapper className="flex-col">
      <ToggleGroup size="sm" defaultValue={["top"]} variant="outline">
        <ToggleGroupItem value="top" aria-label="Toggle top">
          Top
        </ToggleGroupItem>
        <ToggleGroupItem value="bottom" aria-label="Toggle bottom">
          Bottom
        </ToggleGroupItem>
        <ToggleGroupItem value="left" aria-label="Toggle left">
          Left
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="Toggle right">
          Right
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup defaultValue={["top"]} variant="outline">
        <ToggleGroupItem value="top" aria-label="Toggle top">
          Top
        </ToggleGroupItem>
        <ToggleGroupItem value="bottom" aria-label="Toggle bottom">
          Bottom
        </ToggleGroupItem>
        <ToggleGroupItem value="left" aria-label="Toggle left">
          Left
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="Toggle right">
          Right
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup size="lg" defaultValue={["top"]} variant="outline">
        <ToggleGroupItem value="top" aria-label="Toggle top">
          Top
        </ToggleGroupItem>
        <ToggleGroupItem value="bottom" aria-label="Toggle bottom">
          Bottom
        </ToggleGroupItem>
      </ToggleGroup>
    </Wrapper>
  );
}

export function toggleGroupSpacing(): ReactNode {
  return (
    <Wrapper className="flex-col">
      <ToggleGroup
        size="sm"
        defaultValue={["top"]}
        variant="outline"
        spacing={2}
      >
        <ToggleGroupItem value="top" aria-label="Toggle top">
          Top
        </ToggleGroupItem>
        <ToggleGroupItem value="bottom" aria-label="Toggle bottom">
          Bottom
        </ToggleGroupItem>
        <ToggleGroupItem value="left" aria-label="Toggle left">
          Left
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="Toggle right">
          Right
        </ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup
        size="sm"
        defaultValue={["top"]}
        variant="outline"
        spacing={0}
      >
        <ToggleGroupItem value="top" aria-label="Toggle top joined">
          Top
        </ToggleGroupItem>
        <ToggleGroupItem value="bottom" aria-label="Toggle bottom joined">
          Bottom
        </ToggleGroupItem>
        <ToggleGroupItem value="left" aria-label="Toggle left joined">
          Left
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="Toggle right joined">
          Right
        </ToggleGroupItem>
      </ToggleGroup>
    </Wrapper>
  );
}

export function toggleGroupVertical(): ReactNode {
  return (
    <Wrapper>
      <ToggleGroup
        multiple
        orientation="vertical"
        spacing={1}
        defaultValue={["bold", "italic"]}
      >
        <ToggleGroupItem value="bold" aria-label="Toggle bold">
          <BoldIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="Toggle italic">
          <ItalicIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="Toggle underline">
          <UnderlineIcon />
        </ToggleGroupItem>
      </ToggleGroup>
    </Wrapper>
  );
}

export function toggleGroupDisabled(): ReactNode {
  return (
    <Wrapper>
      <ToggleGroup disabled>
        <ToggleGroupItem value="bold" aria-label="Toggle bold">
          <BoldIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="italic" aria-label="Toggle italic">
          <ItalicIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="underline" aria-label="Toggle underline">
          <UnderlineIcon />
        </ToggleGroupItem>
      </ToggleGroup>
    </Wrapper>
  );
}

export function toggleGroupCustom(): ReactNode {
  return <FontWeightSelector />;
}

/**
 * Upstream's Custom example is a `Field`-wrapped font-weight selector. The `field` component is
 * not part of this reset batch, so the label and description are plain markup here; the toggle
 * group — controlled `value`, `spacing`, `size` and per-item `className` — is upstream's.
 */
function FontWeightSelector(): ReactNode {
  const [fontWeight, setFontWeight] = React.useState("normal");

  return (
    <Wrapper className="flex-col items-start gap-3">
      <span className="text-sm font-medium" id="toggle-group-font-weight">
        Font Weight
      </span>
      <ToggleGroup
        aria-labelledby="toggle-group-font-weight"
        value={[fontWeight]}
        onValueChange={(value) => setFontWeight(value[0] ?? fontWeight)}
        variant="outline"
        spacing={2}
        size="lg"
      >
        <ToggleGroupItem
          value="light"
          aria-label="Light"
          className="flex size-16 flex-col items-center justify-center rounded-tile"
        >
          <span className="text-2xl leading-none font-light">Aa</span>
          <span className="text-xs text-muted-foreground">Light</span>
        </ToggleGroupItem>
        <ToggleGroupItem
          value="normal"
          aria-label="Normal"
          className="flex size-16 flex-col items-center justify-center rounded-tile"
        >
          <span className="text-2xl leading-none font-normal">Aa</span>
          <span className="text-xs text-muted-foreground">Normal</span>
        </ToggleGroupItem>
        <ToggleGroupItem
          value="medium"
          aria-label="Medium"
          className="flex size-16 flex-col items-center justify-center rounded-tile"
        >
          <span className="text-2xl leading-none font-medium">Aa</span>
          <span className="text-xs text-muted-foreground">Medium</span>
        </ToggleGroupItem>
        <ToggleGroupItem
          value="bold"
          aria-label="Bold"
          className="flex size-16 flex-col items-center justify-center rounded-tile"
        >
          <span className="text-2xl leading-none font-bold">Aa</span>
          <span className="text-xs text-muted-foreground">Bold</span>
        </ToggleGroupItem>
      </ToggleGroup>
      <p className="text-sm text-muted-foreground">
        Use{" "}
        <code className="rounded-inline bg-muted px-1 py-0.5 font-mono">
          font-{fontWeight}
        </code>{" "}
        to set the font weight.
      </p>
    </Wrapper>
  );
}

export function toggleGroupRtl(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch gap-4">
      <div className="flex flex-wrap justify-center gap-2" dir="ltr">
        <ToggleGroup variant="outline" defaultValue={["list"]}>
          <ToggleGroupItem value="list" aria-label="List">
            List
          </ToggleGroupItem>
          <ToggleGroupItem value="grid" aria-label="Grid">
            Grid
          </ToggleGroupItem>
          <ToggleGroupItem value="cards" aria-label="Cards">
            Cards
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <div className="flex flex-wrap justify-center gap-2" dir="rtl">
        <ToggleGroup variant="outline" defaultValue={["list"]}>
          <ToggleGroupItem value="list" aria-label="قائمة">
            قائمة
          </ToggleGroupItem>
          <ToggleGroupItem value="grid" aria-label="شبكة">
            شبكة
          </ToggleGroupItem>
          <ToggleGroupItem value="cards" aria-label="بطاقات">
            بطاقات
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </Wrapper>
  );
}

/**
 * A view switch always has a view: `deselectable={false}` ignores the press that would empty a
 * single-select group, so pressing the pressed item leaves it pressed.
 */
export function toggleGroupAlwaysOne(): ReactNode {
  return (
    <Wrapper>
      <ToggleGroup
        aria-label="Show"
        variant="outline"
        spacing={0}
        defaultValue={["mine"]}
        deselectable={false}
      >
        <ToggleGroupItem value="mine">Mine</ToggleGroupItem>
        <ToggleGroupItem value="team">Team</ToggleGroupItem>
        <ToggleGroupItem value="everyone">Everyone</ToggleGroupItem>
      </ToggleGroup>
    </Wrapper>
  );
}

const TEAMS = [
  "Design",
  "Engineering",
  "Marketing",
  "Sales",
  "Support",
  "Finance",
  "Legal",
  "Operations",
  "Research",
  "People",
] as const;

/** Ten options in a joined group: `wrap` lets them fall onto rows, each row with its own ends. */
export function toggleGroupMany(): ReactNode {
  return (
    <Wrapper>
      <ToggleGroup
        aria-label="Teams"
        variant="outline"
        spacing={0}
        wrap
        multiple
        defaultValue={["design", "research"]}
      >
        {TEAMS.map((team) => (
          <ToggleGroupItem key={team} value={team.toLowerCase()}>
            {team}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </Wrapper>
  );
}

const CCT = ["2700K", "3000K", "3500K", "4000K", "5000K", "6500K"];
const FINISHES = [
  "Black",
  "White",
  "Silver",
  "Bronze",
  "Gold",
  "Graphite",
  "Custom RAL",
];

/** One allowed-values picker: a label row with the count and Select all / Clear, then the chips. */
function AllowedValues({
  label,
  options,
  initial,
}: {
  label: string;
  options: string[];
  initial: string[];
}) {
  const [value, setValue] = React.useState<string[]>(initial);
  const id = React.useId();
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex items-center gap-2">
        <span id={id} className="text-sm font-medium">
          {label}
        </span>
        <span className="text-sm text-muted-foreground tabular-nums">
          {value.length} of {options.length}
        </span>
        <div className="ms-auto flex items-center gap-1">
          <Button
            size="xs"
            variant="ghost"
            disabled={value.length === options.length}
            onClick={() => setValue(options)}
          >
            Select all
          </Button>
          <Button
            size="xs"
            variant="ghost"
            disabled={value.length === 0}
            onClick={() => setValue([])}
          >
            Clear
          </Button>
        </div>
      </div>
      <ToggleGroup
        aria-labelledby={id}
        variant="outline"
        size="sm"
        spacing={1}
        wrap
        multiple
        value={value}
        onValueChange={setValue}
      >
        {options.map((option) => (
          <ToggleGroupItem key={option} value={option}>
            {value.includes(option) ? (
              <CheckIcon data-icon="inline-start" aria-hidden />
            ) : null}
            {option}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}

/**
 * Checkbox chips: picking the allowed values of a spec. `multiple` + `wrap` + `outline`, a check on
 * each pressed chip, and a label row with the count and Select all / Clear.
 */
export function toggleGroupCheckboxChips(): ReactNode {
  return (
    <Wrapper className="flex-col items-stretch">
      <div className="mx-auto flex w-full max-w-md flex-col gap-6">
        <AllowedValues
          label="Colour temperature"
          options={CCT}
          initial={["3000K", "4000K"]}
        />
        <AllowedValues label="Trim" options={FINISHES} initial={FINISHES} />
      </div>
    </Wrapper>
  );
}

/** Quick filters and choice chips are pills; a joined mode switch stays a segmented rectangle. */
export function shapeToggles(): ReactNode {
  return (
    <Wrapper className="flex-col items-start">
      <ToggleGroup
        shape="pill"
        variant="outline"
        size="sm"
        aria-label="Show by date"
        defaultValue={["all"]}
      >
        <ToggleGroupItem value="all">All 52</ToggleGroupItem>
        <ToggleGroupItem value="overdue">Overdue 17</ToggleGroupItem>
        <ToggleGroupItem value="today">Today 8</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup
        spacing={0}
        variant="outline"
        size="sm"
        aria-label="Theme"
        defaultValue={["system"]}
      >
        <ToggleGroupItem value="light">Light</ToggleGroupItem>
        <ToggleGroupItem value="dark">Dark</ToggleGroupItem>
        <ToggleGroupItem value="system">System</ToggleGroupItem>
      </ToggleGroup>
    </Wrapper>
  );
}

const WEEK = [
  ["1", "M", "Monday"],
  ["2", "T", "Tuesday"],
  ["3", "W", "Wednesday"],
  ["4", "T", "Thursday"],
  ["5", "F", "Friday"],
  ["6", "S", "Saturday"],
  ["7", "S", "Sunday"],
] as const;

/** `variant="solid"`: a week's day chips — a chosen day is solid ink; focus is a bar at its foot. */
export function toggleGroupSolid(): ReactNode {
  return <DayChips />;
}

function DayChips(): ReactNode {
  const [days, setDays] = React.useState<string[]>(["1", "2", "3", "4", "5"]);
  return (
    <Wrapper>
      <ToggleGroup
        aria-label="Days"
        variant="solid"
        spacing={1}
        multiple
        value={days}
        onValueChange={(next) => setDays(next as string[])}
      >
        {WEEK.map(([value, narrow, long]) => (
          <ToggleGroupItem
            key={value}
            value={value}
            aria-label={long}
            className="w-8 px-0"
          >
            {narrow}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </Wrapper>
  );
}

/** `layout="stacked"`: each choice's icon over its name, for a few choices worth a picture. */
export function toggleGroupStacked(): ReactNode {
  return (
    <Wrapper>
      <ToggleGroup
        layout="stacked"
        aria-label="What to record"
        defaultValue={["screen"]}
        deselectable={false}
      >
        <ToggleGroupItem value="screen">
          <Monitor aria-hidden />
          Screen
        </ToggleGroupItem>
        <ToggleGroupItem value="window">
          <AppWindow aria-hidden />
          Window
        </ToggleGroupItem>
        <ToggleGroupItem value="area">
          <SquareDashed aria-hidden />
          Area
        </ToggleGroupItem>
      </ToggleGroup>
    </Wrapper>
  );
}
