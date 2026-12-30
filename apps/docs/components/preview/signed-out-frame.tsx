"use client";

import type { ReactNode } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { OneTimeCodeInput } from "@/components/ui/one-time-code-input";
import { PasswordInput } from "@/components/ui/password-input";
import {
  SignedOutFrame,
  SignedOutMoment,
  SignedOutPanel,
  SignedOutPanelSkeleton,
} from "@/components/ui/signed-out-frame";

/** The frame fills its window; in a preview it fills the example. */
const IN_PREVIEW = "min-h-160 overflow-hidden rounded-block text-start";

/** Signing in. */
export function signedOutFrame(): ReactNode {
  return (
    <SignedOutFrame
      className={IN_PREVIEW}
      moment={
        <SignedOutMoment
          art="sketch-door"
          line="Where people and agents work"
        />
      }
    >
      <SignedOutPanel
        title="Welcome back"
        description="Use your work email."
        foot="New here? Ask your admin for an invite."
      >
        <FieldGroup>
          <Field>
            <FieldLabel>Email</FieldLabel>
            <Input type="email" placeholder="name@example.com" />
          </Field>
          <Field>
            <FieldLabel>Password</FieldLabel>
            <PasswordInput />
          </Field>
          <Button size="lg">Sign in</Button>
        </FieldGroup>
      </SignedOutPanel>
    </SignedOutFrame>
  );
}

/** The second step: it takes the first one's place, and nothing above the fields moves. */
export function signedOutFrameStep(): ReactNode {
  return (
    <SignedOutFrame
      className={IN_PREVIEW}
      moment={
        <SignedOutMoment
          art="sketch-phone"
          line="Your phone is the second key"
        />
      }
    >
      <SignedOutPanel
        title="Enter your code"
        description="From your authenticator app."
        foot="Signing in as priya@halo.in"
      >
        <FieldGroup>
          <Field>
            <FieldLabel>Code from your app</FieldLabel>
            <OneTimeCodeInput defaultValue="402" />
          </Field>
          <Field orientation="horizontal">
            <Checkbox />
            <FieldLabel>Trust this device for 30 days</FieldLabel>
          </Field>
          <Button size="lg">Verify</Button>
        </FieldGroup>
      </SignedOutPanel>
    </SignedOutFrame>
  );
}

/** Setting a password, with why the person is here in the description's place. */
export function signedOutFrameNotice(): ReactNode {
  return (
    <SignedOutFrame
      className={IN_PREVIEW}
      moment={
        <SignedOutMoment art="sketch-key" line="Something only you know" />
      }
    >
      <SignedOutPanel
        lead="Step 1 of 2"
        title="Set a new password"
        notice={
          <Alert>
            <AlertDescription>
              Your workspace asks everyone for a new password this month.
            </AlertDescription>
          </Alert>
        }
      >
        <FieldGroup>
          <Field>
            <FieldLabel>New password</FieldLabel>
            <PasswordInput />
          </Field>
          <Button size="lg">Save password</Button>
        </FieldGroup>
      </SignedOutPanel>
    </SignedOutFrame>
  );
}

/** Loading: the title, the line, the fields and the button at their own sizes. */
export function signedOutFrameLoading(): ReactNode {
  return (
    <SignedOutFrame
      className={IN_PREVIEW}
      moment={
        <SignedOutMoment
          art="sketch-door"
          line="Where people and agents work"
        />
      }
    >
      <SignedOutPanelSkeleton />
    </SignedOutFrame>
  );
}
