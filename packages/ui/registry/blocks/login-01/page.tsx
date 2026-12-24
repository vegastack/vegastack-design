// @vegastack login-01@0.200.0 sha256-kcGZQbzMi7YZcCzW5Fuf0L/eZSruucCFWM3eYO4z5Vs=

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
