"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { SettingsAccountCard } from "@/components/ui/settings-account-card";

const PERSON = {
  name: "Manoj Kumar",
  email: "mk@aster.in",
  hue: "blue",
} as const;

/** At rest, and as the open page. */
export function settingsAccountCard(): ReactNode {
  return (
    <Wrapper className="bg-background">
      <div className="flex w-64 max-w-full flex-col gap-2">
        <SettingsAccountCard person={PERSON} href="#profile" />
        <SettingsAccountCard person={PERSON} href="#profile" active />
      </div>
    </Wrapper>
  );
}

/** The workspace in the second line. */
export function settingsAccountCardWorkspace(): ReactNode {
  return (
    <Wrapper className="bg-background">
      <SettingsAccountCard
        className="w-64 max-w-full"
        person={PERSON}
        workspace="Aster Hospitality"
        href="#profile"
      />
    </Wrapper>
  );
}
