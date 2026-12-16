// @vegastack create-sheet@0.173.0 sha256-Czz5kdbreFGHDybepOSSGWZjkEd/CGbAh3vsqhi1Nfs=

"use client";

import * as React from "react";
import { SparklesIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Kbd, KbdGroup } from "@/components/ui/kbd";
import { useOpenLink } from "@/components/ui/link-provider";
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
  ResponsiveDialogTrigger,
  useResponsiveMobile,
} from "@/components/ui/responsive-dialog";
import { useRovingFocus } from "@/components/ui/use-roving-focus";

/* ------------------------------------------------------------------------------------------------
 * CreateSheet — "Create anywhere" (L14, API-50): the global ⊕ and ⌘N open one labelled list of
 * every kind of thing a person can make, each with its icon and one line, plus "Ask an agent".
 * On a phone it is a bottom sheet with the phone-sheet anatomy (title, icon lines, a full-width
 * pill primary, the close in the corner) and replaces the bare "+"; its kinds are native buttons
 * with one tab stop and ↑/↓ between them. From 640px it is a dialog with type-to-filter and
 * ↑/↓/Enter, the typed words carried into the ask when nothing matches. Each form renders only its
 * own controls, so focus never lands on a hidden one. Composes ResponsiveDialog, Command and
 * useRovingFocus; no motion of its own.
 * ----------------------------------------------------------------------------------------------*/

/** One kind of thing `CreateSheet` can make. */
export interface CreateSheetKind {
  /** A stable id ("task", "meeting"). */
  id: string;
  /** Its name, as "New {label}" would say it: "Task", "Meeting", "Page". */
  label: string;
  /** One line on what it is ("Something to do, with an owner and a date"). @default undefined */
  description?: string;
  /** A lucide icon, drawn in a tile: every kind has one (icon + one line, L14). */
  icon: React.ReactNode;
  /**
   * The keys that make it from anywhere, as the display tokens of the binding the app registers
   * with `useShortcut` (`shortcutTokens(binding, os)`: `["C"]`, `["⌘", "⇧", "M"]`). Shown only when
   * every kind has one — all or none, so a row never looks like it is missing its key.
   * @default undefined
   */
  shortcut?: readonly string[];
  /** More words it is found by ("todo" for Task). @default undefined */
  keywords?: readonly string[];
  /** Make it: open its form. Wins over `href`. @default undefined */
  onSelect?: () => void;
  /** Make it by going here (an in-app link goes through `LinkProvider`). @default undefined */
  href?: string;
  /** Not available here (no permission, wrong place). @default false */
  disabled?: boolean;
}

/** Props accepted by `CreateSheet`. */
export interface CreateSheetProps {
  /** Every kind, in the order people reach for them most. */
  kinds: readonly CreateSheetKind[];
  /**
   * "Ask an agent": called with what was typed in the filter (empty when nothing was). Omit to
   * leave the ask out.
   * @default undefined
   */
  onAsk?: (text: string) => void;
  /** Controlled open state. @default undefined */
  open?: boolean;
  /** Initial open state when uncontrolled. @default false */
  defaultOpen?: boolean;
  /** Called when it opens or closes (Escape, the close, a pick). @default undefined */
  onOpenChange?: (open: boolean) => void;
  /** The element that opens it (the ⊕ button), rendered through the trigger. @default undefined */
  trigger?: React.ReactElement<Record<string, unknown>>;
  /** The heading. @default "Create" */
  title?: string;
  /** The line under the heading. @default "Pick what to make, or ask an agent to do it." */
  description?: string;
  /** The filter's placeholder. @default "Search or describe it…" */
  placeholder?: string;
  /** The ask's words. @default "Ask an agent" */
  askLabel?: string;
  /** The tag under the kinds list in the dialog form. @default "Kinds" */
  kindsLabel?: string;
}

function KindTile({ children }: { children?: React.ReactNode }) {
  return (
    <span
      data-slot="create-sheet-icon"
      className="grid size-9 shrink-0 place-items-center rounded-icon bg-muted text-foreground [&_svg:not([class*='size-'])]:size-4.5"
    >
      {children}
    </span>
  );
}

/** Renders by the dialog's current form: read inside `ResponsiveDialog`, so it is the locked one. */
function ByForm({
  children,
}: {
  children: (mobile: boolean) => React.ReactNode;
}) {
  return children(useResponsiveMobile());
}

function KindLines({ kind }: { kind: CreateSheetKind }) {
  return (
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="truncate font-medium text-foreground">{kind.label}</span>
      {kind.description ? (
        <span className="line-clamp-1 text-xs text-muted-foreground">
          {kind.description}
        </span>
      ) : null}
    </span>
  );
}

/**
 * The phone form's kinds: buttons, one tab stop, ↑/↓ (and Home/End) between them, disabled
 * kinds stepped over. The sheet's first-control focus lands on the first available kind.
 */
function PhoneKinds({
  kinds,
  label,
  onPick,
}: {
  kinds: readonly CreateSheetKind[];
  label: string;
  onPick: (kind: CreateSheetKind) => void;
}) {
  const nav = useRovingFocus({
    count: kinds.length,
    orientation: "vertical",
    loop: true,
    skip: (index) => kinds[index]?.disabled === true,
  });
  return (
    <div
      role="group"
      aria-label={label}
      data-slot="create-sheet-kinds"
      onKeyDown={nav.handleKeyDown}
      className="flex flex-col px-3 pb-2"
    >
      {kinds.map((kind, index) => (
        <Button
          key={kind.id}
          variant="ghost"
          data-slot="create-sheet-kind"
          disabled={kind.disabled}
          onClick={() => onPick(kind)}
          {...nav.getItemProps(index)}
          className="h-auto justify-start gap-3 rounded-item px-2.5 py-2.5 text-start font-normal whitespace-normal"
        >
          <KindTile>{kind.icon}</KindTile>
          <KindLines kind={kind} />
        </Button>
      ))}
    </div>
  );
}

/**
 * `CreateSheet` — one labelled place to make anything: every kind with its icon and one line,
 * plus "Ask an agent". A bottom sheet on phones, a dialog from 768px with type-to-filter and
 * arrow keys. The host binds ⌘N (or its own key) to open it.
 *
 * @example
 * <CreateSheet
 *   trigger={<Button size="icon" aria-label="Create"><PlusIcon /></Button>}
 *   kinds={[
 *     { id: "task", label: "Task", description: "Something to do, with an owner and a date", icon: <CircleCheckIcon />, shortcut: ["C"], onSelect: newTask },
 *     { id: "page", label: "Page", description: "A document in the Library", icon: <FileTextIcon />, href: "/library/new" },
 *   ]}
 *   onAsk={(text) => openAssistant(text)}
 * />
 */
export function CreateSheet({
  kinds,
  onAsk,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  trigger,
  title = "Create",
  description = "Pick what to make, or ask an agent to do it.",
  placeholder = "Search or describe it…",
  askLabel = "Ask an agent",
  kindsLabel = "Kinds",
}: CreateSheetProps) {
  const [openState, setOpenState] = React.useState(defaultOpen);
  const open = openProp ?? openState;
  const [query, setQuery] = React.useState("");
  const openLink = useOpenLink();
  // Keys on every kind or on none.
  const showShortcuts = kinds.every((kind) => kind.shortcut?.length);

  const setOpen = (next: boolean) => {
    setOpenState(next);
    onOpenChange?.(next);
    if (!next) setQuery("");
  };

  const pick = (kind: CreateSheetKind) => {
    setOpen(false);
    if (kind.onSelect) kind.onSelect();
    else if (kind.href) openLink(kind.href);
  };

  const ask = () => {
    const text = query.trim();
    setOpen(false);
    onAsk?.(text);
  };

  const askWords = query.trim() ? `${askLabel}: “${query.trim()}”` : askLabel;

  return (
    <ResponsiveDialog open={open} onOpenChange={setOpen}>
      {trigger ? <ResponsiveDialogTrigger render={trigger} /> : null}
      <ResponsiveDialogContent
        size="md"
        data-create-sheet=""
        className="gap-0 p-0"
      >
        <ResponsiveDialogHeader className="px-5 pt-5 pb-3 in-data-[slot=sheet-content]:px-6 in-data-[slot=sheet-content]:pt-8">
          <ResponsiveDialogTitle>{title}</ResponsiveDialogTitle>
          <ResponsiveDialogDescription>
            {description}
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>
        <ByForm>
          {(mobile) => (
            <>
              {mobile ? (
                <PhoneKinds kinds={kinds} label={kindsLabel} onPick={pick} />
              ) : (
                <Command
                  data-slot="create-sheet-command"
                  className="bg-transparent p-0"
                  loop
                >
                  <div className="px-3.5">
                    <CommandInput
                      value={query}
                      onValueChange={setQuery}
                      placeholder={placeholder}
                      aria-label={placeholder}
                    />
                  </div>
                  <CommandList className="max-h-[min(26rem,60dvh)] px-2 pb-2">
                    <CommandEmpty className="px-4 py-6 text-muted-foreground">
                      Nothing matches “{query.trim()}”.
                      {onAsk ? " Ask an agent to make it." : null}
                    </CommandEmpty>
                    <CommandGroup
                      heading={kindsLabel}
                      className="**:[[cmdk-group-heading]]:sr-only"
                    >
                      {kinds.map((kind) => (
                        <CommandItem
                          key={kind.id}
                          value={kind.id}
                          keywords={[
                            kind.label,
                            ...(kind.description ? [kind.description] : []),
                            ...(kind.keywords ?? []),
                          ]}
                          disabled={kind.disabled}
                          onSelect={() => pick(kind)}
                          data-slot="create-sheet-kind"
                          className="gap-3 px-2.5 py-2"
                        >
                          <KindTile>{kind.icon}</KindTile>
                          <KindLines kind={kind} />
                          {showShortcuts && kind.shortcut?.length ? (
                            <KbdGroup className="ms-auto">
                              {kind.shortcut.map((key) => (
                                <Kbd key={key}>{key}</Kbd>
                              ))}
                            </KbdGroup>
                          ) : null}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                    {onAsk ? (
                      <div>
                        <CommandGroup
                          forceMount
                          heading={askLabel}
                          className="**:[[cmdk-group-heading]]:sr-only"
                        >
                          <CommandItem
                            value="__create-sheet-ask"
                            forceMount
                            onSelect={ask}
                            data-slot="create-sheet-ask"
                            className="gap-3 px-2.5 py-2"
                          >
                            <KindTile>
                              <SparklesIcon
                                className="text-primary-text"
                                data-icon-tone=""
                              />
                            </KindTile>
                            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                              <span className="truncate font-medium text-foreground">
                                {askWords}
                              </span>
                              <span className="line-clamp-1 text-xs text-muted-foreground">
                                Say what you need; an agent drafts it for you.
                              </span>
                            </span>
                          </CommandItem>
                        </CommandGroup>
                      </div>
                    ) : null}
                  </CommandList>
                </Command>
              )}
              {onAsk && mobile ? (
                <ResponsiveDialogFooter
                  data-slot="create-sheet-footer"
                  className="px-6"
                >
                  <Button
                    shape="pill"
                    size="lg"
                    className="h-11 w-full text-base"
                    onClick={ask}
                  >
                    <SparklesIcon data-icon="inline-start" />
                    {askLabel}
                  </Button>
                </ResponsiveDialogFooter>
              ) : null}
            </>
          )}
        </ByForm>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
