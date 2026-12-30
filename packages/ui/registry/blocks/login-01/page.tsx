// @vegastack login-01@0.235.0 sha256-XICNLtLTBAmr4yYtTDeFZot7GV24y3NO8FTTQhC2d9E=

import {
  SignedOutFrame,
  SignedOutLine,
} from "@/components/ui/signed-out-frame";

import { LoginForm } from "./components/login-form";

/**
 * The sign-in route: `LoginForm` in the frame every page outside the app shares
 * (`SignedOutFrame`), beside its one line.
 *
 * @example
 * ```tsx
 * // app/login-01/page.tsx — installed by `shadcn add @vegastack/login-01`
 * export default function Page() {
 *   return <LoginPage />;
 * }
 * ```
 */
export default function Page() {
  return (
    <SignedOutFrame
      line={<SignedOutLine line="Where people and their agents work." />}
    >
      <LoginForm />
    </SignedOutFrame>
  );
}
