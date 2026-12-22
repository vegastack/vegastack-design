"use client";

import type { ReactNode } from "react";
import { LogOut, Trash2 } from "lucide-react";
import { Wrapper } from "./wrapper";
import { SettingsCapsule } from "@/components/ui/settings-capsule";
import { SettingsRow } from "@/components/ui/settings-row";

/** Lone rows that act: the whole row is the button. */
export function settingsCapsule(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <div className="mx-auto flex w-full max-w-md flex-col gap-3">
        <SettingsCapsule>
          <SettingsRow
            lead={<LogOut />}
            label="Sign out"
            affordance="none"
            render={<button type="button" />}
          />
        </SettingsCapsule>
        <SettingsCapsule>
          <SettingsRow
            tone="destructive"
            lead={<Trash2 />}
            label="Delete account"
            render={<button type="button" />}
          />
        </SettingsCapsule>
      </div>
    </Wrapper>
  );
}
