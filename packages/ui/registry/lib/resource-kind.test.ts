import { expect, test } from "vitest";
import { DRIVE_KIND, driveKindOf } from "./resource-kind";

test("Google's own Drive types map to their kind; any other file maps to none", () => {
  expect(driveKindOf("application/vnd.google-apps.document")).toBe("doc");
  expect(driveKindOf("APPLICATION/VND.GOOGLE-APPS.SPREADSHEET")).toBe("sheet");
  expect(driveKindOf("application/vnd.google-apps.presentation")).toBe(
    "slides",
  );
  expect(driveKindOf("application/vnd.google-apps.folder")).toBe("folder");
  expect(driveKindOf("application/pdf")).toBeNull();
  expect(driveKindOf(undefined)).toBeNull();
  expect(driveKindOf("constructor")).toBeNull();
  expect(driveKindOf("__proto__")).toBeNull();
  expect(DRIVE_KIND.doc.noun).toBe("Google Doc");
});
