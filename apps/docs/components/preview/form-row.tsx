"use client";

import type { ReactNode } from "react";
import { Wrapper } from "./wrapper";
import { FillValue } from "@/components/ui/fill-value";
import { FormRow } from "@/components/ui/form-row";

/** A form that filled itself: each value by who decided it. */
export function formRow(): ReactNode {
  return (
    <Wrapper className="block">
      <div className="mx-auto flex max-w-md flex-col">
        <FormRow label="Assignee">
          <FillValue fill="sure">Priya Nair</FillValue>
        </FormRow>
        <FormRow label="Due">
          <FillValue fill="check">Fri 25 Dec</FillValue>
        </FormRow>
        <FormRow label="Priority">
          <FillValue fill="set">High</FillValue>
        </FormRow>
        <FormRow label="Company">
          <FillValue fill="empty" />
        </FormRow>
      </div>
    </Wrapper>
  );
}
