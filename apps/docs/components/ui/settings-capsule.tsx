// @vegastack settings-capsule@0.205.10 sha256-Z2S5ToE2FbvZ07jIgsOPs3vWHRrExQNHTWbMvwyGYBg=

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  SettingsCard,
  type SettingsCardProps,
} from "@/components/ui/settings-row";

/* ------------------------------------------------------------------------------------------------
 * SettingsCapsule — a settings group of one row, with round ends (DS-3.7): Sign out, Delete account,
 * the Agents status line. It is a `SettingsCard` with the overlay corner and a tighter row, so a
 * single line reads as one capsule; the row's hover fill keeps the concentric corner.
 *
 * Server-safe.
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `SettingsCapsule`: a `SettingsCard`'s, holding one `SettingsRow`. */
export type SettingsCapsuleProps = SettingsCardProps;

/**
 * `SettingsCapsule` — one `SettingsRow` in a card with round ends. Two rows or more belong in a
 * `SettingsCard`.
 *
 * @example
 * <SettingsCapsule>
 *   <SettingsRow tone="destructive" label="Delete account" render={<button type="button" onClick={open} />} />
 * </SettingsCapsule>
 */
export function SettingsCapsule({ className, ...props }: SettingsCapsuleProps) {
  return (
    <SettingsCard
      data-slot="settings-capsule"
      className={cn("rounded-overlay", className)}
      {...props}
    />
  );
}
