import "../../test/geometry.css";
import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { RecordFiles } from "./record-files";

test("files list with Upload; no files reads one quiet line; read-only offers no Upload", async () => {
  const screen = await render(
    <>
      <RecordFiles
        files={[
          {
            id: "a",
            name: "spec.pdf",
            contentType: "application/pdf",
            size: 2048,
          },
        ]}
        onUpload={() => {}}
        onRemove={() => {}}
      />
      <RecordFiles files={[]} canEdit={false} onUpload={() => {}} />
    </>,
  );
  await expect.element(screen.getByText("spec.pdf")).toBeVisible();
  await expect.element(screen.getByText("No files yet")).toBeVisible();
  expect(
    screen.getByRole("button", { name: "Upload" }).elements(),
  ).toHaveLength(1);
  await expectNoA11yViolations(screen.container);
});
