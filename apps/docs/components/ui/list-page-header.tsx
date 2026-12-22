// @vegastack list-page-header@0.185.0 sha256-dtLkJ1gU/U0K4GV+Za31jmJ9sEUl+ym8q+uvJSuhWBM=

import * as React from "react";
import { cn } from "@vegastack/design";
import {
  ListToolbar,
  type ListToolbarProps,
} from "@/components/ui/list-toolbar";
import { PageHeader } from "@/components/ui/page-header";

/* ---
`ListPageHeader` is the head of every list page (UI ground rules P4, API-50): the page title as the
`<h1>` (26/600, `text-page-title`), an optional one-sentence description, then the scope tabs, then the
toolbar row — always in that order, so a person finds the same things in the same place on Tasks,
Library, Projects, Members and Search alike.

The page's one primary action ("New task") is the toolbar's `primary` (P1a): there is no actions slot
beside the title, so a list page cannot grow a second place for it. The tabs ride in the toolbar's own
row above it (`ListToolbar tabs`), so tabs and toolbar keep the list rhythm: 24px under the title block
(16px on a phone), 12px from the tabs to the toolbar row. Below the tablet width the title stays one
line with an ellipsis (the full title in a tooltip), the tabs fold into one menu and the toolbar folds
its tools — nothing wraps into a second toolbar line.
--- */

/** Props accepted by `ListPageHeader`. */
export interface ListPageHeaderProps extends Omit<
  React.ComponentPropsWithRef<"div">,
  "title" | "children"
> {
  /** The page's title — its `<h1>`: the module or view the list shows ("Tasks"). */
  title: React.ReactNode;
  /**
   * One sentence under the title saying what the list holds, when the title alone doesn't.
   * @default undefined
   */
  description?: React.ReactNode;
  /**
   * The scope tabs — a `ScopeTabs`. Drawn between the title and the toolbar.
   * @default undefined
   */
  tabs?: React.ReactNode;
  /**
   * The toolbar row: `ListToolbar`'s props (search, filter, sort, layout, display, more, primary).
   * Its `primary` is the page's one primary action, a `NewButton`.
   * @default undefined
   */
  toolbar?: Omit<ListToolbarProps, "tabs" | "ref">;
}

/**
 * `ListPageHeader` — a list page's head in its one order: title (with an optional one-line
 * description), then `ScopeTabs`, then `ListToolbar` with the page's one primary.
 *
 * @deprecated Use `PageHeader` with `tabs` and `toolbar`: it draws the same head (DS-2.31).
 *
 * @example
 * <ListPageHeader
 *   title="Tasks"
 *   tabs={<ScopeTabs value={scope} onValueChange={setScope} items={scopes} />}
 *   toolbar={{
 *     search: { value: query, onValueChange: setQuery, placeholder: "Search tasks" },
 *     display: <DisplayMenu toggles={toggles} />,
 *     primary: <NewButton thing="task" onClick={createTask} />,
 *   }}
 * />
 */
export function ListPageHeader({
  title,
  description,
  tabs,
  toolbar,
  className,
  ...props
}: ListPageHeaderProps) {
  return (
    <div
      data-slot="list-page-header"
      className={cn(
        "flex w-full min-w-0 flex-col gap-6 max-md:gap-4",
        className,
      )}
      {...props}
    >
      <PageHeader title={title} description={description} />
      {toolbar ? (
        <ListToolbar {...toolbar} tabs={tabs} />
      ) : tabs != null ? (
        <div
          data-slot="list-page-header-tabs"
          className="flex w-full min-w-0 items-center *:min-w-0 *:flex-1"
        >
          {tabs}
        </div>
      ) : null}
    </div>
  );
}
