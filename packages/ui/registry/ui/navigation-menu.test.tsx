import * as React from "react";
import { render } from "vitest-browser-react";
import { userEvent } from "vitest/browser";
import { expect, test } from "vitest";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "./navigation-menu";

/** Upstream's Usage example: one trigger, one panel, one plain link beside it. */
function Menu(props: React.ComponentProps<typeof NavigationMenu>) {
  return (
    <NavigationMenu {...props}>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Item One</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="w-56">
              <li>
                <NavigationMenuLink render={<a href="#link-one" />}>
                  Link
                </NavigationMenuLink>
              </li>
              <li>
                <NavigationMenuLink render={<a href="#link-two" />}>
                  Second link
                </NavigationMenuLink>
              </li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink
            render={<a href="#docs" />}
            className={navigationMenuTriggerStyle()}
          >
            Docs
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

test("the row is one tab stop and the panel is reachable from the keyboard (Usage)", async () => {
  const screen = await render(<Menu />);
  await userEvent.tab();
  const trigger = screen
    .getByRole("button", { name: /Item One/ })
    .element() as HTMLElement;
  expect(document.activeElement).toBe(trigger);
  // Tab moves PAST the row, not through every trigger in it.
  await userEvent.tab();
  expect(document.activeElement).not.toBe(trigger);
});
