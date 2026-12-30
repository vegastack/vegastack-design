"use client";

import * as React from "react";
import type { CSSProperties, ReactNode } from "react";
import { Building2, Ellipsis, IdCard, ShoppingBag } from "lucide-react";
import { ContextRow, Wrapper } from "./wrapper";
// Copied INTO apps/docs via `shadcn add @vegastack/drawer` (dogfoods the registry) → auto-scanned.
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerAction,
  DrawerBack,
  DrawerBody,
  DrawerCheck,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerSection,
  DrawerSectionDescription,
  DrawerSectionLabel,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { PersonAvatar } from "@/components/ui/person-avatar";
import { Label } from "@/components/ui/label";
import { NavTree, NavTreeItem, NavTreeSection } from "@/components/ui/nav-tree";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { SectionHeader } from "@/components/ui/section-header";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useMediaQuery } from "@/components/ui/use-media-query";
import { MODULE_ICONS } from "@/lib/module-icons";

/*
 * Every fixture renders CLOSED. A drawer covers the viewport, so a fixture that mounted open would
 * show the reader a full-bleed panel instead of the control that summons it — and the geometry lane
 * mounts all of these. The trigger is the resting state; opening it is the reader's move.
 */

const deliveryTimes = [
  {
    value: "asap",
    id: "delivery-asap",
    label: "Standard delivery",
    description: "25–35 min · Driver assigned now",
    badge: "Fastest",
  },
  {
    value: "5-00",
    id: "delivery-5-00",
    label: "5:00 PM – 5:15 PM",
    description: "Prep starts at 4:45 PM",
  },
  {
    value: "5-30",
    id: "delivery-5-30",
    label: "5:30 PM – 5:45 PM",
    description: "Good if you're heading home",
  },
  {
    value: "6-00",
    id: "delivery-6-00",
    label: "6:00 PM – 6:15 PM",
    description: "Most popular · High demand",
  },
];

export function drawer(): ReactNode {
  return <DrawerDemo />;
}

function DrawerDemo(): ReactNode {
  const [open, setOpen] = React.useState(false);
  const [deliveryTime, setDeliveryTime] = React.useState("asap");
  const isMobile = useMediaQuery("(max-width: 767px)");

  return (
    <Wrapper>
      <ContextRow
        icon={<ShoppingBag />}
        title="Order 2841"
        meta="3 items · ready to send"
      >
        <Drawer
          open={open}
          onOpenChange={setOpen}
          showSwipeHandle={isMobile}
          swipeDirection={isMobile ? "down" : "right"}
        >
          <DrawerTrigger render={<Button variant="ghost" size="sm" />}>
            Delivery time
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Pick a delivery time</DrawerTitle>
              <DrawerDescription>
                We&apos;ll prepare your order as soon as possible.
              </DrawerDescription>
            </DrawerHeader>
            <div
              tabIndex={0}
              className="flex-1 scroll-fade-y overflow-y-auto p-4"
            >
              <RadioGroup
                value={deliveryTime}
                onValueChange={setDeliveryTime}
                className="gap-2"
              >
                {deliveryTimes.map((time) => (
                  <FieldLabel key={time.value} htmlFor={time.id}>
                    <Field orientation="horizontal">
                      <FieldContent>
                        <FieldTitle className="flex items-center gap-2">
                          {time.label}
                          {time.badge ? (
                            // Outline, not secondary: a secondary fill matches the chosen
                            // card's own selected fill in dark and the chip disappears.
                            <Badge variant="outline">{time.badge}</Badge>
                          ) : null}
                        </FieldTitle>
                        <FieldDescription>{time.description}</FieldDescription>
                      </FieldContent>
                      <RadioGroupItem value={time.value} id={time.id} />
                    </Field>
                  </FieldLabel>
                ))}
              </RadioGroup>
            </div>
            <DrawerFooter>
              <DrawerClose render={<Button variant="secondary" />}>
                Cancel
              </DrawerClose>
              <Button onClick={() => setOpen(false)}>
                Confirm Delivery Time
              </Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </ContextRow>
    </Wrapper>
  );
}

export function drawerComposition(): ReactNode {
  return (
    <Wrapper>
      <Drawer>
        <DrawerTrigger render={<Button variant="outline" />}>
          Open
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Are you absolutely sure?</DrawerTitle>
            <DrawerDescription>This action cannot be undone.</DrawerDescription>
          </DrawerHeader>
          <div className="p-4 text-sm text-muted-foreground">
            Deleting the project removes its history and its deploy hooks.
          </div>
          <DrawerFooter>
            <DrawerClose render={<Button variant="secondary" />}>
              Cancel
            </DrawerClose>
            <Button>Submit</Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </Wrapper>
  );
}

export function drawerCustomSizes(): ReactNode {
  return (
    <Wrapper className="gap-3">
      <Drawer>
        <DrawerTrigger render={<Button variant="secondary" />}>
          Half height
        </DrawerTrigger>
        <DrawerContent className="h-[50vh]">
          <DrawerHeader>
            <DrawerTitle>Half height</DrawerTitle>
            <DrawerDescription>
              A height on the drawer's content overrides its content-sized
              default; the rows below scroll inside it.
            </DrawerDescription>
          </DrawerHeader>
          <div
            tabIndex={0}
            className="flex-1 scroll-fade-y overflow-y-auto p-4"
          >
            <div className="flex flex-col gap-2">
              {Array.from({ length: 24 }, (_, index) => (
                <div
                  key={index}
                  className="rounded-block bg-muted p-3 text-sm text-muted-foreground"
                >
                  Scrollable row {index + 1}
                </div>
              ))}
            </div>
          </div>
        </DrawerContent>
      </Drawer>
      <Drawer swipeDirection="right">
        <DrawerTrigger render={<Button variant="secondary" />}>
          Wider side panel
        </DrawerTrigger>
        {/* One component, two directions: scope the override to the axis it belongs to. */}
        <DrawerContent className="data-[swipe-axis=x]:w-96 data-[swipe-axis=y]:max-h-[50vh]">
          <DrawerHeader>
            <DrawerTitle>Wider side panel</DrawerTitle>
            <DrawerDescription>
              A side drawer spans 75% of the viewport, or 24rem above the `sm`
              breakpoint.
            </DrawerDescription>
          </DrawerHeader>
          <div className="flex-1 p-4">
            <div className="size-full rounded-block bg-muted" />
          </div>
        </DrawerContent>
      </Drawer>
    </Wrapper>
  );
}

export function drawerStyling(): ReactNode {
  return (
    <Wrapper>
      <Drawer>
        <DrawerTrigger render={<Button variant="secondary" />}>
          Inset Drawer
        </DrawerTrigger>
        {/* `--drawer-inset` floats the panel off the viewport edges; the bleed variable fills the
            gap the panel leaves behind while a swipe overshoots. */}
        <DrawerContent
          style={
            {
              "--drawer-inset": "0.75rem",
              "--drawer-bleed-background": "var(--muted)",
            } as CSSProperties
          }
        >
          <DrawerHeader>
            <DrawerTitle>Inset Drawer</DrawerTitle>
            <DrawerDescription>
              The panel floats off the viewport edges, with the overlay showing
              around it.
            </DrawerDescription>
          </DrawerHeader>
          <div className="flex-1 p-4">
            <div className="rounded-block bg-muted p-4 text-sm text-muted-foreground group-data-[swipe-axis=y]/drawer-popup:h-40">
              Content can follow the drawer&apos;s swipe direction: this block
              is only tall on a vertical drawer.
            </div>
          </div>
          <DrawerFooter>
            <DrawerClose render={<Button />}>Close</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </Wrapper>
  );
}

const INSET_OPTIONS = [
  { label: "Inset (default)", flush: false },
  { label: "Flush", flush: true },
] as const;

export function drawerInset(): ReactNode {
  return (
    <Wrapper className="gap-3">
      {INSET_OPTIONS.map(({ label, flush }) => (
        <Drawer key={label} swipeDirection="right" flush={flush}>
          <DrawerTrigger render={<Button variant="secondary" />}>
            {label}
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>{label}</DrawerTitle>
              <DrawerDescription>
                {flush
                  ? "Flush rests the panel against the viewport edge, rounded and bordered on its inner edge only."
                  : "The panel floats off every viewport edge, every corner rounded, with a full border."}
              </DrawerDescription>
            </DrawerHeader>
            <div className="flex-1 p-4">
              <div className="size-full rounded-block bg-muted" />
            </div>
            <DrawerFooter>
              <DrawerClose render={<Button />}>Close</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </Wrapper>
  );
}

const SWIPE_DIRECTIONS = ["up", "right", "down", "left"] as const;

export function drawerPosition(): ReactNode {
  return (
    <Wrapper className="gap-3">
      {SWIPE_DIRECTIONS.map((swipeDirection) => (
        <Drawer key={swipeDirection} swipeDirection={swipeDirection}>
          <DrawerTrigger
            render={<Button variant="secondary" className="capitalize" />}
          >
            {swipeDirection}
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle className="capitalize">
                {swipeDirection} drawer
              </DrawerTitle>
              <DrawerDescription>
                The drawer rests against this edge, and swiping back toward it
                dismisses it.
              </DrawerDescription>
            </DrawerHeader>
            <div className="flex-1 p-4">
              <div className="rounded-block bg-muted group-data-[swipe-axis=x]/drawer-popup:size-full group-data-[swipe-axis=y]/drawer-popup:h-40 group-data-[swipe-axis=y]/drawer-popup:w-full" />
            </div>
            <DrawerFooter>
              <DrawerClose render={<Button />}>Close</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      ))}
    </Wrapper>
  );
}

export function drawerSwipeHandle(): ReactNode {
  return (
    <Wrapper>
      <Drawer showSwipeHandle>
        <DrawerTrigger render={<Button variant="secondary" />}>
          Open Drawer
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Drawer</DrawerTitle>
            <DrawerDescription>Drawer with a swipe handle.</DrawerDescription>
          </DrawerHeader>
          <div className="flex-1 p-4">
            <div className="rounded-block bg-muted group-data-[swipe-axis=x]/drawer-popup:size-full group-data-[swipe-axis=y]/drawer-popup:h-40 group-data-[swipe-axis=y]/drawer-popup:w-full" />
          </div>
          <DrawerFooter>
            <DrawerClose render={<Button />}>Close</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </Wrapper>
  );
}

export function drawerNested(): ReactNode {
  return <DrawerNested />;
}

function DrawerNested(): ReactNode {
  const isMobile = useMediaQuery("(max-width: 767px)");
  const swipeDirection = isMobile ? "down" : "right";

  return (
    <Wrapper>
      <Drawer showSwipeHandle={isMobile} swipeDirection={swipeDirection}>
        <DrawerTrigger render={<Button variant="secondary" />}>
          Open Drawer
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Drawer</DrawerTitle>
            <DrawerDescription>
              Open another drawer from the same direction.
            </DrawerDescription>
          </DrawerHeader>
          <div className="flex-1 p-4">
            <div className="rounded-block bg-muted group-data-[swipe-axis=x]/drawer-popup:size-full group-data-[swipe-axis=y]/drawer-popup:aspect-video group-data-[swipe-axis=y]/drawer-popup:w-full" />
          </div>
          <DrawerFooter>
            <DrawerClose render={<Button variant="secondary" />}>
              Close
            </DrawerClose>
            <Drawer showSwipeHandle={isMobile} swipeDirection={swipeDirection}>
              <DrawerTrigger render={<Button variant="outline" />}>
                Open Nested Drawer
              </DrawerTrigger>
              <DrawerContent>
                <DrawerHeader>
                  <DrawerTitle>Nested Drawer</DrawerTitle>
                  <DrawerDescription>
                    The parent drawer stays mounted behind this one.
                  </DrawerDescription>
                </DrawerHeader>
                <div className="flex-1 p-4">
                  <div className="rounded-block bg-muted group-data-[swipe-axis=x]/drawer-popup:size-full group-data-[swipe-axis=y]/drawer-popup:aspect-video group-data-[swipe-axis=y]/drawer-popup:w-full" />
                </div>
                <DrawerFooter>
                  <DrawerClose render={<Button variant="secondary" />}>
                    Close
                  </DrawerClose>
                  <Drawer
                    showSwipeHandle={isMobile}
                    swipeDirection={swipeDirection}
                  >
                    <DrawerTrigger render={<Button variant="outline" />}>
                      Open Third Drawer
                    </DrawerTrigger>
                    <DrawerContent>
                      <DrawerHeader>
                        <DrawerTitle>Third Drawer</DrawerTitle>
                        <DrawerDescription>
                          Two drawers are stacked behind this one.
                        </DrawerDescription>
                      </DrawerHeader>
                      <div className="flex-1 p-4">
                        <div className="rounded-block bg-muted group-data-[swipe-axis=x]/drawer-popup:size-full group-data-[swipe-axis=y]/drawer-popup:aspect-video group-data-[swipe-axis=y]/drawer-popup:w-full" />
                      </div>
                      <DrawerFooter>
                        <DrawerClose render={<Button variant="secondary" />}>
                          Close
                        </DrawerClose>
                      </DrawerFooter>
                    </DrawerContent>
                  </Drawer>
                </DrawerFooter>
              </DrawerContent>
            </Drawer>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </Wrapper>
  );
}

export function drawerNonModal(): ReactNode {
  return (
    <Wrapper>
      <Drawer modal={false} disablePointerDismissal swipeDirection="right">
        <DrawerTrigger render={<Button variant="outline" />}>
          Non Modal
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Non Modal Drawer</DrawerTitle>
            <DrawerDescription>
              The page behind stays scrollable and clickable; there is no
              overlay to dismiss.
            </DrawerDescription>
          </DrawerHeader>
          <div className="flex-1 p-4">
            <div className="rounded-block bg-muted group-data-[swipe-axis=x]/drawer-popup:size-full group-data-[swipe-axis=y]/drawer-popup:h-40 group-data-[swipe-axis=y]/drawer-popup:w-full" />
          </div>
          <DrawerFooter>
            <DrawerClose render={<Button />}>Close</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </Wrapper>
  );
}

/**
 * Snap points, controlled.
 *
 * `snapPoints` are the heights the drawer settles at: a number between 0 and 1 is a fraction of the
 * viewport, a number above 1 is pixels, and a string carries `px`/`rem`. The fixture reads and
 * writes the active one through `snapPoint`/`onSnapPointChange`, so the badge is the drawer's real
 * state rather than a guess, and the buttons move it without a gesture — which is also how a
 * keyboard user changes it.
 */
const SNAP_POINTS = ["10rem", "20rem", 1] as const;

export function drawerSnapPoints(): ReactNode {
  return <DrawerSnapPoints />;
}

function DrawerSnapPoints(): ReactNode {
  const [snapPoint, setSnapPoint] = React.useState<string | number | null>(
    SNAP_POINTS[0],
  );

  return (
    <Wrapper>
      <Drawer
        snapPoints={[...SNAP_POINTS]}
        snapPoint={snapPoint}
        onSnapPointChange={setSnapPoint}
        showSwipeHandle
      >
        <DrawerTrigger render={<Button variant="outline" />}>
          Open Snap Drawer
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Snap points</DrawerTitle>
            <DrawerDescription>
              Drag the handle to snap between a compact peek, a half sheet and
              the full height.
            </DrawerDescription>
          </DrawerHeader>
          <div
            tabIndex={0}
            className="flex flex-1 flex-col gap-3 overflow-y-auto p-4"
          >
            <div className="flex items-center gap-2 text-sm">
              <span className="text-muted-foreground">Active snap point</span>
              <Badge variant="secondary">{String(snapPoint)}</Badge>
              {/* `data-expanded` is set only at the full snap point (`1`). */}
              <Badge
                variant="outline"
                className="hidden group-data-expanded/drawer-popup:inline-flex"
              >
                expanded
              </Badge>
            </div>
            <div className="flex flex-wrap gap-2">
              {SNAP_POINTS.map((point) => (
                <Button
                  key={String(point)}
                  variant={point === snapPoint ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSnapPoint(point)}
                >
                  {String(point)}
                </Button>
              ))}
            </div>
            <div className="rounded-block bg-muted p-4 text-sm text-muted-foreground">
              At the full snap point the popup gains `data-expanded`, so a
              header can grow a border or a title can shrink with the
              `data-expanded:` variant.
            </div>
          </div>
          <DrawerFooter>
            <DrawerClose render={<Button />}>Close</DrawerClose>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </Wrapper>
  );
}

export function drawerResponsive(): ReactNode {
  return <DrawerResponsive />;
}

function ProfileForm(props: React.ComponentProps<"form">): ReactNode {
  return (
    <form {...props}>
      <div className="grid gap-3">
        <Label htmlFor="responsive-email">Email</Label>
        <Input
          type="email"
          id="responsive-email"
          defaultValue="ada@example.com"
        />
      </div>
      <div className="mt-4 grid gap-3">
        <Label htmlFor="responsive-username">Username</Label>
        <Input id="responsive-username" defaultValue="@ada" />
      </div>
      <Button type="submit" className="mt-4">
        Save changes
      </Button>
    </form>
  );
}

function DrawerResponsive(): ReactNode {
  const [open, setOpen] = React.useState(false);
  const [dirty, setDirty] = React.useState(false);
  // `serverFallback: true` matches the mobile branch, so a phone never renders the desktop Dialog
  // for a frame before hydration corrects it.
  const isDesktop = !useMediaQuery("(max-width: 767px)", {
    serverFallback: true,
  });

  if (isDesktop) {
    return (
      <Wrapper>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger render={<Button variant="outline" />}>
            Edit Profile
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit profile</DialogTitle>
              <DialogDescription>
                Make changes to your profile here. Click save when you&apos;re
                done.
              </DialogDescription>
            </DialogHeader>
            <ProfileForm />
          </DialogContent>
        </Dialog>
      </Wrapper>
    );
  }

  return (
    <Wrapper>
      <Drawer
        open={open}
        dirty={dirty}
        onOpenChange={(next) => {
          setOpen(next);
          setDirty(false);
        }}
      >
        <DrawerTrigger render={<Button variant="outline" />}>
          Edit Profile
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader className="text-start">
            <DrawerTitle>Edit profile</DrawerTitle>
            <DrawerDescription>
              Make changes to your profile here. Click save when you&apos;re
              done.
            </DrawerDescription>
          </DrawerHeader>
          <ProfileForm className="p-4" onChange={() => setDirty(true)} />
        </DrawerContent>
      </Drawer>
    </Wrapper>
  );
}

/* ------------------------------------------------------------------------------------------------
 * The side drawer (OVL-33, L26): every side panel over a page. The three Sales cases — a form, a
 * read view and a draft to check — each a trigger in its record's row, closed at rest.
 * ----------------------------------------------------------------------------------------------*/

const ACTIVITY_TYPES = ["Call", "Meeting", "Email", "Visit"] as const;

/** A form in a drawer: any edit makes it dirty, and closing or saving starts it afresh. */
function useFormDrawer() {
  const [open, setOpen] = React.useState(false);
  const [dirty, setDirty] = React.useState(false);
  const onOpenChange = (next: boolean) => {
    setOpen(next);
    setDirty(false);
  };
  return {
    drawer: { open, dirty, onOpenChange },
    edited: () => setDirty(true),
    save: () => onOpenChange(false),
  };
}

/** Sizes: `sm` 24rem, `md` 32rem (the default), `lg` 40rem; on a phone each is a bottom drawer. */
export function drawerSide(): ReactNode {
  return (
    <Wrapper>
      {(["sm", "md", "lg", "xl"] as const).map((size) => (
        <SideDrawer key={size} size={size} />
      ))}
    </Wrapper>
  );
}

/** A phone's navigation: `narrow="side"` keeps the drawer at its edge below 640px. */
export function drawerNarrowSide(): ReactNode {
  return (
    <Wrapper>
      <Drawer swipeDirection="left" narrow="side">
        <DrawerTrigger render={<Button variant="outline" />}>
          Open the places
        </DrawerTrigger>
        <DrawerContent size="sm">
          <DrawerHeader>
            <DrawerTitle>Aster Lighting</DrawerTitle>
            <DrawerDescription>Priya Nair</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <nav aria-label="Places">
              <NavTree size="drawer">
                <NavTreeSection>
                  <NavTreeItem
                    icon={<MODULE_ICONS.home />}
                    label="Home"
                    href="#home"
                    active
                  />
                  <NavTreeItem
                    icon={<MODULE_ICONS.inbox />}
                    label="Inbox"
                    href="#inbox"
                  />
                  <NavTreeItem
                    icon={<MODULE_ICONS.tasks />}
                    label="Tasks"
                    href="#tasks"
                  />
                </NavTreeSection>
              </NavTree>
            </nav>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </Wrapper>
  );
}

function SideDrawer({ size }: { size: "sm" | "md" | "lg" | "xl" }): ReactNode {
  const form = useFormDrawer();
  // Save runs for a moment, so its spinner shows (on a phone, in the header's ✓).
  const [saving, setSaving] = React.useState(false);
  React.useEffect(() => {
    if (!saving) return;
    const timer = setTimeout(() => {
      setSaving(false);
      form.save();
    }, 2500);
    return () => clearTimeout(timer);
  }, [saving, form]);
  return (
    <Drawer {...form.drawer} swipeDirection="right">
      <DrawerTrigger render={<Button variant="outline" />}>
        Open {size}
      </DrawerTrigger>
      <DrawerContent size={size}>
        <DrawerHeader>
          <DrawerTitle>Side drawer · {size}</DrawerTitle>
          <DrawerDescription>
            Its own scroll, under a header that stays put.
          </DrawerDescription>
        </DrawerHeader>
        <DrawerBody onChange={form.edited}>
          <Field>
            <FieldLabel htmlFor={`side-name-${size}`}>Name</FieldLabel>
            <Input id={`side-name-${size}`} placeholder="Acme Lighting" />
          </Field>
        </DrawerBody>
        <DrawerFooter>
          <DrawerClose
            render={<Button variant="secondary" />}
            disabled={saving}
          >
            Cancel
          </DrawerClose>
          <Button loading={saving} onClick={() => setSaving(true)}>
            Save
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}

/** Sales case 1, a form: Log activity on a company, `md`, Cancel first and Log last. */
export function drawerLogActivity(): ReactNode {
  const form = useFormDrawer();
  const [type, setType] = React.useState<string[]>(["Call"]);
  return (
    <Wrapper>
      <ContextRow
        icon={<Building2 />}
        title="Brightline Hotels"
        meta="Customer · Pune · last call 3 days ago"
      >
        <Drawer {...form.drawer} swipeDirection="right">
          <DrawerTrigger render={<Button variant="ghost" size="sm" />}>
            Log activity
          </DrawerTrigger>
          <DrawerContent size="md">
            <DrawerHeader>
              <DrawerTitle>Log activity</DrawerTitle>
              <DrawerDescription>Brightline Hotels</DrawerDescription>
            </DrawerHeader>
            <DrawerBody onChange={form.edited}>
              <ToggleGroup
                aria-label="Activity type"
                value={type}
                onValueChange={(next) => {
                  if (!next.length) return;
                  setType(next);
                  form.edited();
                }}
              >
                {ACTIVITY_TYPES.map((item) => (
                  <ToggleGroupItem key={item} value={item}>
                    {item}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              <Field>
                <FieldLabel htmlFor="log-summary">What happened</FieldLabel>
                <Textarea
                  id="log-summary"
                  rows={5}
                  placeholder="Walked the lobby retrofit with Priya; she wants a quote for 40 downlights by Friday."
                />
              </Field>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="log-when">When</FieldLabel>
                  <Input id="log-when" defaultValue="Today, 11:30" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="log-who">With</FieldLabel>
                  <Input id="log-who" defaultValue="Priya Nair" />
                </Field>
              </div>
              <Field>
                <FieldLabel htmlFor="log-next">Next step</FieldLabel>
                <Input id="log-next" placeholder="Send the quote by Friday" />
              </Field>
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose render={<Button variant="secondary" />}>
                Cancel
              </DrawerClose>
              <Button onClick={form.save}>Log activity</Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </ContextRow>
    </Wrapper>
  );
}

const RESEARCH = [
  {
    title: "What they do",
    body: "A mid-size hotel group with 14 properties across Maharashtra and Goa, mostly business hotels near IT parks. Two new properties open in 2027.",
  },
  {
    title: "Recent news",
    body: "Announced a group-wide energy retrofit in October: lighting, HVAC controls and solar on six roofs, funded from this year's capex.",
  },
  {
    title: "Who to talk to",
    body: "Priya Nair runs projects and owns the retrofit; procurement signs off above ₹25 lakh. The CFO joined from a hospitality fund in March.",
  },
  {
    title: "Where we fit",
    body: "The retrofit starts with lobbies and corridors, where our downlights and the controls bundle replace halogen. A pilot at the Hinjewadi property is the natural first order.",
  },
  {
    title: "Watch for",
    body: "They tendered lighting in 2024 and chose on price; lead with running cost and the five-year warranty, not the unit price.",
  },
];

/** Sales case 2, a read view: Research on a company, `lg`, the body scrolling with its edge fade. */
export function drawerResearch(): ReactNode {
  return (
    <Wrapper>
      <ContextRow
        icon={<Building2 />}
        title="Brightline Hotels"
        meta="Researched 2 hours ago · 6 sources"
      >
        <Drawer swipeDirection="right">
          <DrawerTrigger render={<Button variant="ghost" size="sm" />}>
            Research
          </DrawerTrigger>
          <DrawerContent size="lg">
            <DrawerHeader>
              <DrawerTitle>Research · Brightline Hotels</DrawerTitle>
              <DrawerDescription>
                From their site, the news and LinkedIn. Updated 2 hours ago.
              </DrawerDescription>
            </DrawerHeader>
            <DrawerBody gap={6}>
              {RESEARCH.map((section) => (
                <section key={section.title} className="flex flex-col gap-2">
                  <SectionHeader
                    size="sm"
                    headingLevel="h3"
                    title={section.title}
                  />
                  <p className="text-sm text-pretty text-foreground">
                    {section.body}
                  </p>
                </section>
              ))}
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose render={<Button variant="secondary" />}>
                Close
              </DrawerClose>
              <Button>Run again</Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </ContextRow>
    </Wrapper>
  );
}

/** Sales case 3, a draft to check: a scanned business card, `md`, Discard first and Save last. */
export function drawerCardDraft(): ReactNode {
  const form = useFormDrawer();
  return (
    <Wrapper>
      <ContextRow
        icon={<IdCard />}
        title="Scanned card"
        meta="Today, 10:12 · from the phone"
      >
        <Drawer {...form.drawer} swipeDirection="right">
          <DrawerTrigger render={<Button variant="ghost" size="sm" />}>
            Review card
          </DrawerTrigger>
          <DrawerContent size="md">
            <DrawerHeader>
              <DrawerTitle>Review card</DrawerTitle>
              <DrawerDescription>
                Check the scanned details before saving.
              </DrawerDescription>
            </DrawerHeader>
            <DrawerBody onChange={form.edited}>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field className="sm:col-span-2">
                  <FieldLabel htmlFor="card-name">Name</FieldLabel>
                  <Input id="card-name" defaultValue="Rohan Mehta" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="card-title">Title</FieldLabel>
                  <Input id="card-title" defaultValue="Head of Facilities" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="card-company">Company</FieldLabel>
                  <Input id="card-company" defaultValue="Brightline Hotels" />
                </Field>
                <Field className="sm:col-span-2">
                  <FieldLabel htmlFor="card-email">Email</FieldLabel>
                  <Input
                    id="card-email"
                    type="email"
                    defaultValue="rohan.mehta@brightline.in"
                  />
                </Field>
                <Field className="sm:col-span-2">
                  <FieldLabel htmlFor="card-phone">Phone</FieldLabel>
                  <Input id="card-phone" defaultValue="+91 98200 41733" />
                </Field>
              </div>
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose render={<Button variant="secondary" />}>
                Discard
              </DrawerClose>
              <Button onClick={form.save}>Save contact</Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </ContextRow>
    </Wrapper>
  );
}

/** Unsaved changes: change the name, then press Escape, the ×, outside or Cancel. */
export function drawerUnsaved(): ReactNode {
  const saved = "Brightline Hotels";
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState(saved);
  const [city, setCity] = React.useState("Pune");
  return (
    <Wrapper>
      <ContextRow
        icon={<Building2 />}
        title={saved}
        meta="Customer · Pune · 14 properties"
      >
        <Drawer
          swipeDirection="right"
          open={open}
          dirty={name !== saved || city !== "Pune"}
          onOpenChange={(next) => {
            setOpen(next);
            if (next) return;
            setName(saved);
            setCity("Pune");
          }}
        >
          <DrawerTrigger render={<Button variant="ghost" size="sm" />}>
            Edit
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Edit company</DrawerTitle>
            </DrawerHeader>
            <DrawerBody>
              <Field>
                <FieldLabel htmlFor="unsaved-name">Name</FieldLabel>
                <Input
                  id="unsaved-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="unsaved-city">City</FieldLabel>
                <Input
                  id="unsaved-city"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                />
              </Field>
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose render={<Button variant="secondary" />}>
                Cancel
              </DrawerClose>
              <Button onClick={() => setOpen(false)}>Save</Button>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
      </ContextRow>
    </Wrapper>
  );
}

/** A header action beside the ×, and a body in sections. */
export function drawerSections(): ReactNode {
  return (
    <Wrapper>
      <Drawer swipeDirection="right">
        <DrawerTrigger render={<Button variant="outline" />}>
          Review changes
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>
              Installation guide for the lobby and corridor downlights
            </DrawerTitle>
            <DrawerDescription>Verified by Priya on 12 Dec</DrawerDescription>
            <DrawerAction>
              <Button variant="ghost" size="icon-sm" aria-label="More">
                <Ellipsis />
              </Button>
            </DrawerAction>
          </DrawerHeader>
          <DrawerBody gap={6}>
            <DrawerSection
              title="Edits since you verified"
              count={2}
              action={
                <Button variant="ghost" size="xs">
                  Compare
                </Button>
              }
            >
              <DrawerSectionLabel>Today</DrawerSectionLabel>
              <p className="text-sm">
                Rohan changed the cut-out size to 95 mm.
              </p>
              <p className="text-sm">Rohan added a step for damp rooms.</p>
            </DrawerSection>
            <DrawerSection title="Open comments">
              <DrawerSectionDescription>
                No open comments.
              </DrawerSectionDescription>
            </DrawerSection>
          </DrawerBody>
          <DrawerFooter>
            <DrawerClose render={<Button variant="secondary" />}>
              Close
            </DrawerClose>
            <Button>Verify again</Button>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
    </Wrapper>
  );
}

/** A person's drawer: their face before the name and line; on a phone the × stays at the end. */
export function drawerPerson(): ReactNode {
  return (
    <Wrapper>
      <Drawer swipeDirection="right">
        <DrawerTrigger render={<Button variant="outline" />}>
          Open a member
        </DrawerTrigger>
        <DrawerContent size="sm">
          <DrawerHeader>
            <PersonAvatar person={{ name: "Dana Whitfield", hue: "cyan" }} />
            <DrawerTitle>Dana Whitfield</DrawerTitle>
            <DrawerDescription>dana@harbor-supply.example</DrawerDescription>
          </DrawerHeader>
          <DrawerBody>
            <p className="text-sm">Admin · joined 4 Nov</p>
            <p className="text-sm text-muted-foreground">
              Owns 12 records in Suppliers and 3 open tasks.
            </p>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </Wrapper>
  );
}

/** A head action in words, a real button: on a phone a capsule across from the ×. */
export function drawerHeaderWords(): ReactNode {
  return (
    <Wrapper>
      <Drawer swipeDirection="right">
        <DrawerTrigger render={<Button variant="outline" />}>
          Open the filters
        </DrawerTrigger>
        <DrawerContent size="sm">
          <DrawerHeader>
            <DrawerTitle>Filters</DrawerTitle>
            <DrawerAction>
              <Button variant="ghost" size="sm">
                Reset
              </Button>
            </DrawerAction>
          </DrawerHeader>
          <DrawerBody>
            <p className="text-sm">Status is Open · Owner is Dana Whitfield</p>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </Wrapper>
  );
}

/** A second page in a sheet: ‹ back at the start where the × was, its Done the ✓ at the end. */
export function drawerPages(): ReactNode {
  const [page, setPage] = React.useState<"fields" | "status">("fields");
  return (
    <Wrapper>
      <Drawer
        swipeDirection="right"
        onOpenChange={(open) => {
          if (!open) setPage("fields");
        }}
      >
        <DrawerTrigger render={<Button variant="outline" />}>
          Filter by a field
        </DrawerTrigger>
        <DrawerContent size="sm" showCloseButton={page === "fields"}>
          {page === "fields" ? (
            <>
              <DrawerHeader>
                <DrawerTitle>Filter</DrawerTitle>
              </DrawerHeader>
              <DrawerBody>
                <Button variant="outline" onClick={() => setPage("status")}>
                  Status
                </Button>
              </DrawerBody>
            </>
          ) : (
            <>
              <DrawerHeader>
                <DrawerBack
                  onBack={() => setPage("fields")}
                  label="Back to Filter"
                />
                <DrawerTitle>Status</DrawerTitle>
                <DrawerAction>
                  <DrawerClose render={<DrawerCheck label="Done" />} />
                </DrawerAction>
              </DrawerHeader>
              <DrawerBody>
                <p className="text-sm">Open · In review · Closed</p>
              </DrawerBody>
            </>
          )}
        </DrawerContent>
      </Drawer>
    </Wrapper>
  );
}

/** A long title: on a phone it wraps to three lines, then ends in an ellipsis. */
export function drawerLongTitle(): ReactNode {
  return (
    <Wrapper>
      <Drawer swipeDirection="right">
        <DrawerTrigger render={<Button variant="outline" />}>
          Open the long title
        </DrawerTrigger>
        <DrawerContent size="sm">
          <DrawerHeader>
            <DrawerTitle>
              Replacement fittings and wiring for the second-floor lobby,
              corridor and stairwell downlights at Harbor Supply
            </DrawerTitle>
          </DrawerHeader>
          <DrawerBody>
            <p className="text-sm">12 items · Due 14 Jan</p>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    </Wrapper>
  );
}
