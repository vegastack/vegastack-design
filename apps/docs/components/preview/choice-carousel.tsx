"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { ChoiceCarousel, ThemePreview } from "@/components/ui/choice-carousel";

const THEMES = [
  {
    value: "system",
    label: "System",
    preview: <ThemePreview theme="system" />,
  },
  { value: "light", label: "Light", preview: <ThemePreview theme="light" /> },
  { value: "dark", label: "Dark", preview: <ThemePreview theme="dark" /> },
] as const;

function ThemeDemo(): ReactNode {
  const [theme, setTheme] = useState<"system" | "light" | "dark">("system");
  return (
    <ChoiceCarousel
      aria-label="Theme"
      options={THEMES}
      value={theme}
      onValueChange={setTheme}
    />
  );
}

export function choiceCarousel(): ReactNode {
  return (
    <Wrapper className="bg-background">
      <ThemeDemo />
    </Wrapper>
  );
}

const LAYOUTS = [1, 2, 3, 4, 5].map((columns) => ({
  value: String(columns),
  label: columns === 1 ? "1 column" : `${columns} columns`,
  disabled: columns === 5,
  preview: (
    <span className="flex flex-1 gap-1 bg-surface p-2">
      {Array.from({ length: columns }, (_, i) => (
        <span key={i} className="flex-1 rounded-segment bg-muted" />
      ))}
    </span>
  ),
}));

function LayoutDemo(): ReactNode {
  const [layout, setLayout] = useState("2");
  return (
    <ChoiceCarousel
      aria-label="Layout"
      className="max-w-sm"
      options={LAYOUTS}
      value={layout}
      onValueChange={setLayout}
    />
  );
}

/** More pictures than fit. */
export function choiceCarouselMany(): ReactNode {
  return (
    <Wrapper className="bg-background">
      <LayoutDemo />
    </Wrapper>
  );
}
