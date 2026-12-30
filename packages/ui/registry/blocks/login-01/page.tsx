// @vegastack login-01@0.226.0 sha256-ONDY58b4lrUpu7wh0p/9iUcMb0ubyxL3wL6gNkVRuno=

import {
  SignedOutFrame,
  SignedOutMoment,
} from "@/components/ui/signed-out-frame";

import { LoginForm } from "./components/login-form";

/**
 * The sign-in route: `LoginForm` in the frame every page outside the app shares
 * (`SignedOutFrame`), beside one drawing and its line.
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
      moment={
        <SignedOutMoment
          art="sketch-door"
          line="Where people and agents work"
        />
      }
    >
      <LoginForm />
    </SignedOutFrame>
  );
}
