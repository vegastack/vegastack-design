import { expect, test } from "vitest";
import { parseShellCookie, SHELL_SIZES, shellCookie } from "./shell-layout";

test("the cookie round-trips, and a bad one falls back to nothing", () => {
  expect(shellCookie("vs_shell_column", true, 260)).toMatch(
    /^vs_shell_column=open:260; path=\/; max-age=\d+; SameSite=Lax$/,
  );
  expect(parseShellCookie("open:260")).toEqual({ open: true, width: 260 });
  expect(parseShellCookie("closed:9000")).toEqual({
    open: false,
    width: SHELL_SIZES.columnMax,
  });
  expect(parseShellCookie("open")).toEqual({ open: true, width: undefined });
  expect(parseShellCookie("maybe:2")).toBeUndefined();
  expect(parseShellCookie(undefined)).toBeUndefined();
});
