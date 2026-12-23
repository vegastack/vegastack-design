"use client";

import * as React from "react";
import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { AccentPicker } from "@/components/ui/accent-picker";
import { SettingsCard, SettingsRow } from "@/components/ui/settings-row";
import { ThemePicker, type ThemeChoice } from "@/components/ui/theme-picker";

/** Settings › Appearance: the theme as pictures over the colour. */
export function themePicker(): ReactNode {
  const [theme, setTheme] = React.useState<ThemeChoice>("system");
  return (
    <Wrapper className="block bg-background">
      <div className="mx-auto w-full max-w-2xl">
        <SettingsCard>
          <SettingsRow label="Theme">
            <ThemePicker value={theme} onValueChange={setTheme} />
          </SettingsRow>
          <SettingsRow
            label="Colour"
            description="Selection, links and the unread dot."
          >
            <AccentPicker value="black" onValueChange={() => {}} />
          </SettingsRow>
        </SettingsCard>
      </div>
    </Wrapper>
  );
}

/** Before the browser's choice is known: nothing is marked, and nothing moves when it is. */
export function themePickerUnknown(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <div className="mx-auto w-full max-w-2xl">
        <ThemePicker value={null} onValueChange={() => {}} />
      </div>
    </Wrapper>
  );
}
