"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { ListChecks, Search, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConnectNotice } from "@/components/ui/connect-notice";
import { Illustration } from "@/components/ui/illustration";
import { SettingsCard, SettingsRow } from "@/components/ui/settings-row";

export function connectNotice(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <ConnectNotice
        titleAs="h2"
        to={{ provider: "claude", name: "Claude" }}
        title="Allow Claude to use VegaStack?"
        description="Signed in as mk@aster.in in Aster."
        primary={<Button size="lg">Allow</Button>}
        secondary={
          <Button size="lg" variant="ghost">
            Cancel
          </Button>
        }
        footnote="Claude acts as you. What agents may do without asking still applies."
      >
        <p className="mb-2 text-sm font-medium text-muted-foreground">
          Claude will be able to
        </p>
        <SettingsCard>
          <SettingsRow
            lead={<ListChecks />}
            label="Read and update your tasks"
          />
          <SettingsRow
            lead={<Search />}
            label="Search pages, records and recordings you can see"
          />
          <SettingsRow lead={<UserRound />} label="Create things as you" />
        </SettingsCard>
      </ConnectNotice>
    </Wrapper>
  );
}

/** After Allow. */
export function connectNoticeDone(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <ConnectNotice
        titleAs="h2"
        to={{ provider: "claude", name: "Claude" }}
        title="Claude can use VegaStack"
        description="It acts as you, Manoj, in Aster. Agent permissions still apply."
        primary={<Button size="lg">Back to Claude</Button>}
        footnote={
          <>
            Change this any time in <a href="#connections">My connections</a>.
          </>
        }
      />
    </Wrapper>
  );
}

/** A drawing in place of the marks. */
export function connectNoticeExpired(): ReactNode {
  return (
    <Wrapper className="block bg-background">
      <ConnectNotice
        titleAs="h2"
        art={<Illustration name="sketch-expired" size={190} draw />}
        title="This link has expired"
        description="Links to connect an app work for 10 minutes. Start again from Claude."
        primary={<Button size="lg">Try again</Button>}
      />
    </Wrapper>
  );
}
