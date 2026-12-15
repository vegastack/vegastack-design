import { render } from "vitest-browser-react";
import { expect, test } from "vitest";
import { expectNoA11yViolations } from "../../test/a11y";
import { PreviewCard, PreviewCardGrid } from "./preview-card";
import { MiniCalendar } from "./mini-calendar";
import { MiniChart } from "./mini-chart";
import { MiniDoc } from "./mini-doc";
import { MiniFaces } from "./mini-faces";
import { MiniList } from "./mini-list";
import { MiniRoute } from "./mini-route";
import { MiniThread } from "./mini-thread";

test("the title is the card's one link; the action sits outside it; previews are decorative", async () => {
  const screen = await render(
    <PreviewCardGrid>
      <PreviewCard
        title="Calendar scheduler"
        description="Free slots this week"
        href="/templates/scheduler"
        preview={
          <MiniCalendar
            days={["Mon", "Tue"]}
            events={[
              { day: 1, start: 10, end: 11, title: "Free", tone: "highlight" },
            ]}
          />
        }
        action={<button type="button">Use template</button>}
      />
      <PreviewCard
        title="Inbox"
        preview={
          <MiniList
            variant="stack"
            items={[
              {
                title: "Can you sign by noon?",
                meta: "Priya",
                from: { name: "Priya Shah" },
              },
            ]}
          />
        }
      />
      <PreviewCard
        title="Revenue"
        preview={
          <MiniChart type="sparkline" data={[1, 3, 2, 5]} headline="$48k" />
        }
      />
      <PreviewCard
        title="Proposal"
        accent="serif"
        preview={<MiniDoc title="AI outreach" />}
      />
      <PreviewCard
        title="Scout"
        preview={
          <MiniThread
            agent={{ name: "Scout" }}
            turns={[
              { from: "person", text: "Overdue?" },
              { from: "step", text: "Searched Xero" },
              { from: "agent", text: "Three are." },
            ]}
          />
        }
      />
      <PreviewCard
        title="Trip"
        preview={
          <MiniRoute
            from={{ label: "SFO" }}
            to={{ label: "HND" }}
            label="SFO to HND"
          />
        }
      />
      <PreviewCard
        title="Team"
        preview={
          <MiniFaces
            people={[{ name: "Scout", kind: "agent" }, { name: "Asha Rao" }]}
          />
        }
      />
    </PreviewCardGrid>,
  );
  const link = screen.getByRole("link", { name: "Calendar scheduler" });
  await expect.element(link).toHaveAttribute("href", "/templates/scheduler");
  expect(screen.container.querySelectorAll("a")).toHaveLength(1);
  const action = screen.getByRole("button", { name: "Use template" }).element();
  expect(action.closest("a")).toBeNull();
  await expect
    .element(screen.getByRole("img", { name: "SFO to HND" }))
    .toBeInTheDocument();
  await expectNoA11yViolations(screen.container);
});
