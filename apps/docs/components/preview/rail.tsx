"use client";

import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/rail` (dogfoods the registry) → auto-scanned.
import {
  Rail,
  RailBottom,
  RailItem,
  RailTile,
  RailTop,
} from "@/components/ui/rail";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { MODULE_ICONS } from "@/lib/module-icons";

/** The seven modules, with counts on Inbox (past 99) and Agents, and Settings at the foot. */
export function rail(): ReactNode {
  return (
    <Wrapper className="p-0">
      <div className="flex h-120 w-16 border-e border-sidebar-border bg-sidebar text-sidebar-foreground">
        <Rail>
          <RailItem
            icon={<MODULE_ICONS.home />}
            label="Home"
            href="#home"
            active
          />
          <RailItem
            icon={<MODULE_ICONS.inbox />}
            label="Inbox"
            href="#inbox"
            badge={120}
          />
          <RailItem
            icon={<MODULE_ICONS.spaces />}
            label="Spaces"
            href="#spaces"
          />
          <RailItem
            icon={<MODULE_ICONS.agents />}
            label="Agents"
            href="#agents"
            badge={7}
          />
          <RailItem
            icon={<MODULE_ICONS.products />}
            label="Products"
            href="#products"
          />
          <RailItem
            icon={<MODULE_ICONS.sales />}
            label="Sales"
            href="#sales"
            dot="new leads"
          />
          <RailBottom>
            <RailItem
              icon={<MODULE_ICONS.settings />}
              label="Settings"
              href="#settings"
            />
          </RailBottom>
        </Rail>
      </div>
    </Wrapper>
  );
}

/** The rail with its ends: the workspace's tile, then Create, Settings and the avatar at the foot;
 *  Inbox's blue dot, 11px labels; the current module keeps its accent while hovered (hover it). */
export function railCreate(): ReactNode {
  return (
    <Wrapper className="p-0">
      <div className="flex h-120 w-16 border-e border-sidebar-border bg-sidebar text-sidebar-foreground">
        <Rail>
          <RailTop>
            <RailTile label="Workspace: Halo">H</RailTile>
          </RailTop>
          <RailItem
            icon={<MODULE_ICONS.home />}
            label="Home"
            href="#home"
            active
          />
          <RailItem
            icon={<MODULE_ICONS.inbox />}
            label="Inbox"
            href="#inbox"
            dot="unread"
          />
          <RailItem
            icon={<MODULE_ICONS.spaces />}
            label="Spaces"
            href="#spaces"
          />
          <RailItem
            icon={<MODULE_ICONS.agents />}
            label="Agents"
            href="#agents"
          />
          <RailBottom
            primary={
              <button
                type="button"
                aria-label="Create"
                className="grid size-8 place-items-center rounded-full bg-primary text-primary-foreground hover:bg-primary-hover"
              >
                <Plus className="size-4" />
              </button>
            }
          >
            <RailItem
              icon={<MODULE_ICONS.settings />}
              label="Settings"
              href="#settings"
            />
            <RailTile shape="avatar" label="Ada Lovelace, account">
              <Avatar>
                <AvatarFallback>AL</AvatarFallback>
              </Avatar>
            </RailTile>
          </RailBottom>
        </Rail>
      </div>
    </Wrapper>
  );
}
