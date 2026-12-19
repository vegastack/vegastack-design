"use client";

import { useState, type ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { Pick, PickChoice } from "@/components/ui/pick";
import { Placeholder } from "@/components/ui/placeholder";

/** Empty, filled and open, in a draft's sentence; pressing one opens its picker. */
export function placeholder(): ReactNode {
  const [install, setInstall] = useState<string | null>(null);
  return (
    <Wrapper className="flex-col flex-nowrap items-stretch">
      <p className="max-w-130 text-base">
        The quote holds for <Placeholder id="hold" label="how long" />, and
        installation is{" "}
        <Pick
          trigger={
            <Placeholder id="install" label="in or out" value={install} />
          }
          question="Is installation in the quote?"
          current={install ?? undefined}
        >
          <PickChoice
            options={[
              { id: "included", label: "Included" },
              { id: "quoted separately", label: "Quoted separately" },
              { id: "not needed", label: "Not needed" },
            ]}
            value={install}
            onValueChange={(choice) => setInstall(choice as string)}
          />
        </Pick>
        .
      </p>
      <p className="max-w-130 text-base">
        Filled: it holds for{" "}
        <Placeholder id="hold-filled" label="how long" value="15 days" />. Open:
        installation is <Placeholder id="install-open" label="in or out" open />
        .
      </p>
    </Wrapper>
  );
}
