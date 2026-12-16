"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { ListPageHeader } from "@/components/ui/list-page-header";
import { ListToolbarMenu } from "@/components/ui/list-toolbar";
import { NewButton } from "@/components/ui/new-button";
import { ScopeTabs } from "@/components/ui/scope-tabs";

/** A list page's head: title, scope tabs, then the toolbar with the page's one primary. */
export function listPageHeader(): ReactNode {
  const [scope, setScope] = useState("mine");
  const [query, setQuery] = useState("");
  return (
    <Wrapper className="block">
      <ListPageHeader
        title="Tasks"
        tabs={
          <ScopeTabs
            value={scope}
            onValueChange={setScope}
            items={[
              { value: "mine", label: "My tasks", count: 12 },
              { value: "created", label: "Created by me" },
              { value: "team", label: "Team" },
            ]}
          />
        }
        toolbar={{
          search: {
            value: query,
            onValueChange: setQuery,
            placeholder: "Search tasks",
          },
          more: (
            <ListToolbarMenu
              items={[
                { id: "export", label: "Export CSV", onSelect: () => {} },
              ]}
            />
          ),
          primary: <NewButton thing="task" onClick={() => {}} />,
        }}
      />
    </Wrapper>
  );
}

/** With a one-line description, when the title alone doesn't say what the list holds. */
export function listPageHeaderDescription(): ReactNode {
  const [query, setQuery] = useState("");
  return (
    <Wrapper className="block">
      <ListPageHeader
        title="Skills"
        description="Instructions your agents can follow, shared across the workspace."
        toolbar={{
          search: {
            value: query,
            onValueChange: setQuery,
            placeholder: "Search skills",
          },
          primary: <NewButton thing="skill" onClick={() => {}} />,
        }}
      />
    </Wrapper>
  );
}

/** At a phone's width: the tabs fold into a menu and the toolbar folds its tools; one line each. */
export function listPageHeaderPhone(): ReactNode {
  const [scope, setScope] = useState("mine");
  const [query, setQuery] = useState("");
  return (
    <Wrapper className="block">
      <div className="mx-auto w-full max-w-80">
        <ListPageHeader
          title="Recordings"
          tabs={
            <ScopeTabs
              value={scope}
              onValueChange={setScope}
              items={[
                { value: "mine", label: "My recordings", count: 6 },
                { value: "shared", label: "Shared with me" },
                { value: "failed", label: "Failed", count: 1 },
              ]}
            />
          }
          toolbar={{
            search: {
              value: query,
              onValueChange: setQuery,
              placeholder: "Search recordings",
            },
            primary: <NewButton thing="recording" compact onClick={() => {}} />,
          }}
        />
      </div>
    </Wrapper>
  );
}
