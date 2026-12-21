"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { SettingsCapsule } from "@/components/ui/settings-capsule";
import { SettingsRow } from "@/components/ui/settings-row";
import { Button } from "@/components/ui/button";

/** A lone row with a button, and a lone row that is the button. */
export function settingsCapsule(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <div className="mx-auto flex w-full max-w-md flex-col gap-3">
        <SettingsCapsule>
          <SettingsRow label="Sign out" controlSize="auto">
            <Button size="sm" variant="outline">
              Sign out
            </Button>
          </SettingsRow>
        </SettingsCapsule>
        <SettingsCapsule>
          <SettingsRow
            tone="destructive"
            label="Delete account"
            render={<button type="button" />}
          />
        </SettingsCapsule>
      </div>
    </Wrapper>
  );
}
