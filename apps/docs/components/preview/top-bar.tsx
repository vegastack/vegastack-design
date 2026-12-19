"use client";

import type { ReactNode } from "react";
import { History, PanelLeft } from "lucide-react";
import { Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/global-bar` (dogfoods the registry) → auto-scanned.
import { Button } from "@/components/ui/button";
import {
  TopBar,
  TopBarCenter,
  TopBarHelp,
  TopBarHistory,
  TopBarLeading,
  TopBarSearch,
  TopBarTrailing,
} from "@/components/ui/top-bar";

const history = {
  canGoBack: true,
  canGoForward: false,
  back: () => {},
  forward: () => {},
};

/** The whole bar: ▤, then ‹ › (the desktop app's), History and the search-or-ask box, then ? Help. */
export function topBar(): ReactNode {
  return (
    // A shell container, as in the app: under 40rem (a phone) the bar hides itself.
    <Wrapper className="block overflow-hidden bg-shell-canvas p-0 @container/shell">
      <TopBar>
        <TopBarLeading>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Show or hide the column"
          >
            <PanelLeft />
          </Button>
        </TopBarLeading>
        <TopBarCenter>
          <TopBarHistory history={history} />
          <Button variant="ghost" size="icon-sm" aria-label="Recent">
            <History />
          </Button>
          <TopBarSearch
            label="Search or ask anything…"
            ask={{ label: "Ask William", onClick: () => {} }}
          />
        </TopBarCenter>
        <TopBarTrailing>
          <TopBarHelp dot="new updates" />
        </TopBarTrailing>
      </TopBar>
      <div className="mx-2 mb-2 flex h-24 items-center justify-center rounded-block border border-border bg-shell-card p-4 @max-[40rem]/shell:mt-2 @max-[40rem]/shell:h-28">
        <p className="hidden text-center text-sm text-muted-foreground @max-[40rem]/shell:block">
          On a phone the bar hides and the page’s own header takes over.
        </p>
      </div>
    </Wrapper>
  );
}

/**
 * The app's frame is a capsule zone: `GlobalBar` carries `capsule-scope`, so its search, Ask, Help
 * and History are pills and circles, and the search's fills sit 3px in on every side.
 */
export function topBarShapeFrame(): ReactNode {
  return (
    <Wrapper className="block overflow-hidden bg-shell-canvas p-0 @container/shell">
      <TopBar>
        <TopBarLeading>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Show or hide the column"
          >
            <PanelLeft aria-hidden />
          </Button>
        </TopBarLeading>
        <TopBarCenter>
          <Button variant="ghost" size="icon-sm" aria-label="Recent">
            <History aria-hidden />
          </Button>
          <TopBarSearch
            label="Search or ask anything…"
            ask={{ label: "Ask William", onClick: () => {} }}
          />
        </TopBarCenter>
        <TopBarTrailing>
          <TopBarHelp />
        </TopBarTrailing>
      </TopBar>
      {/* The bar hides under 40rem of shell, as in the app: say so rather than show an empty frame. */}
      <p className="hidden p-6 text-center text-sm text-muted-foreground @max-[40rem]/shell:block">
        On a phone the global bar is hidden and the page's own top row takes
        over.
      </p>
    </Wrapper>
  );
}
