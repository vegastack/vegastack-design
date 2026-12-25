// @vegastack settings-account-card@0.205.10 sha256-aZvDN3k9/WFYFbM8ToewOwZ6PaD+JPw5896SliyW0vg=

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  PersonAvatar,
  type PersonAvatarProps,
} from "@/components/ui/person-avatar";

/* ------------------------------------------------------------------------------------------------
 * SettingsAccountCard — who is signed in, at the top of the settings column and of the phone's
 * settings list (DS-3.7): the avatar, the name and one line under it. The whole card opens the
 * profile page and takes the column's selected fill there.
 *
 * Server-safe.
 * ----------------------------------------------------------------------------------------------*/

/** Props accepted by `SettingsAccountCard`. */
export interface SettingsAccountCardProps extends Omit<
  React.ComponentProps<"a">,
  "children"
> {
  /** The signed-in person: name, email, photo or hue. */
  person: PersonAvatarProps["person"];
  /** The workspace, when the line under the name should say it instead of the email. @default undefined */
  workspace?: React.ReactNode;
  /** The profile page is the one open. @default false */
  active?: boolean;
  /** The app's router link, in place of a plain `<a>`. @default undefined */
  render?: React.ReactElement<{
    className?: string;
    children?: React.ReactNode;
  }>;
}

/**
 * `SettingsAccountCard` — the signed-in person as one row that opens their profile.
 *
 * @example
 * <SettingsAccountCard
 *   person={{ name: "Manoj Kumar", email: "mk@aster.in", hue: "blue" }}
 *   active={path === "/settings/profile"}
 *   render={<Link href="/settings/profile" />}
 * />
 */
export function SettingsAccountCard({
  person,
  workspace,
  active = false,
  render,
  className,
  ...props
}: SettingsAccountCardProps) {
  const under = workspace ?? person.email;
  const card = {
    ...props,
    "data-slot": "settings-account-card",
    "aria-current": active ? ("page" as const) : undefined,
    className: cn(
      "flex w-full min-w-0 items-center gap-3 rounded-item px-2.5 py-2 text-start transition-colors duration-instant state-layer aria-[current=page]:bg-nav-selected",
      render?.props.className,
      className,
    ),
    children: (
      <>
        <PersonAvatar person={person} size="default" aria-hidden />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-medium">{person.name}</span>
          {under ? (
            <span
              title={typeof under === "string" ? under : undefined}
              className="truncate text-xs text-muted-foreground"
            >
              {under}
            </span>
          ) : null}
        </span>
      </>
    ),
  };
  return render ? React.cloneElement(render, card) : <a {...card} />;
}
