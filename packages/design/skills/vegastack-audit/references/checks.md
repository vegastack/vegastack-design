# Audit searches

Candidates for each section of the audit. Run from the app's root; every command excludes the
copied-in parts directory. Adjust `components/ui/**` if `components.json` puts the `ui` alias
elsewhere. Open every hit before reporting it.

## Contents

- [Overrides on design-system parts](#overrides-on-design-system-parts)
- [Hardcoded values](#hardcoded-values)
- [Focus, type and corners](#focus-type-and-corners)
- [Token drift](#token-drift)
- [Slop patterns](#slop-patterns)
- [Parts and accessibility](#parts-and-accessibility)

## Overrides on design-system parts

```bash
# Every className on a component imported from the parts directory: list the imported names first,
# then search for each with a className.
rg -o --no-filename 'from "@/components/ui/[^"]+"' -g '!components/ui/**' | sort | uniq -c | sort -rn
rg -n '<(SelectTrigger|ItemContent|ItemTitle|CardContent|DrawerBody|TabsContent|CollapsibleContent|ResponsiveDialogBody|AlertAction|FieldCounter|PersonAvatar|SettingsCard|TooltipTrigger|Empty|Skeleton)\b[^>]*className=' -g '!components/ui/**' -g '*.tsx'

# Dead overrides
rg -n '<SelectTrigger[^>]*className="[^"]*\bw-full\b' -g '!components/ui/**'
rg -n '<ItemContent[^>]*className="[^"]*\bmin-w-0\b' -g '!components/ui/**'
rg -n '<(CardContent|DrawerBody|TabsContent|CollapsibleContent|ResponsiveDialogBody)[^>]*className="[^"]*flex flex-col gap-' -g '!components/ui/**'
rg -n '<AlertAction[^>]*className=' -g '!components/ui/**'

# Overrides a prop replaces
rg -n 'text-right tabular-nums' -g '!components/ui/**'                    # TableCell numeric
rg -n '<ItemTitle[^>]*className="[^"]*(truncate|line-clamp|wrap-anywhere)' -g '!components/ui/**'
rg -n '<PersonAvatar[^>]*className="[^"]*\bsize-' -g '!components/ui/**'
rg -n '\[&_tbody\]:motion-stagger' -g '!components/ui/**'
rg -n '<SettingsCard[^>]*\bvariant=' -g '!components/ui/**'

# Real overrides
rg -n 'className="[^"]*\[&_' -g '!components/ui/**' -g '*.tsx'            # descendant selectors into a part
rg -n '<Skeleton[^>]*className="[^"]*\b(h|w|size)-' -g '!components/ui/**'
rg -n '<Empty[^>]*className="[^"]*\bborder' -g '!components/ui/**'

# Forms and record editing open in a Drawer (OVL-33); Sheet is its deprecated old name
rg -n 'components/ui/sheet"' -g '!components/ui/**'                       # npx vegastack-design rename --map r2
```

## Hardcoded values

```bash
rg -n '#[0-9a-fA-F]{3,8}\b' -g '!components/ui/**' -g '*.{ts,tsx,css}'
rg -n '\b(bg|text|border|fill|stroke|ring)-(slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-[0-9]{2,3}' -g '!components/ui/**'
rg -n '\[[0-9.]+(px|rem|em)\]' -g '!components/ui/**'
rg -n 'style=\{\{' -g '!components/ui/**'
```

## Focus, type and corners

```bash
rg -n 'ring-3\b|ring-\[3px\]|ring-ring/[0-9]+|focus-visible:ring-|shadow-\[0_0_0_' -g '!components/ui/**'
rg -n '(focus|focus-visible|focus-within|data-focused|popup-open)[^ "]*:border-' -g '!components/ui/**'
rg -n 'outline-none' -g '!components/ui/**'
rg -n 'text-\[[0-9.]+(px|rem)\]|\btracking-(tighter|tight|normal|wide|wider)\b|\buppercase\b|textTransform' -g '!components/ui/**'
rg -n '\brounded(-(sm|md|lg|xl|2xl|3xl|4xl))?\b|rounded-\[|rounded-\(' -g '!components/ui/**' -g '*.tsx'
rg -n 'font-serif' -g '!components/ui/**'                                  # check each against TYP-22
```

## Token drift

```bash
rg -n -- '--color-[a-z-]+\s*:' -g '!components/ui/**' -g '*.css'            # bridge variables redefined
rg -n 'oklch\(' -g '!components/ui/**' -g '*.{ts,tsx,css}'
rg -n 'cubic-bezier\(|[0-9]{2,4}ms\b' -g '!components/ui/**' -g '*.{ts,tsx,css}'
npx --package=@vegastack/design vegastack-design check-updates --json     # installed vs registry versions
```

## Slop patterns

```bash
rg -n 'opacity-0[^"]*group-(hover|focus)' -g '!components/ui/**'          # reveal slots: check for a reserved width
rg -n '<(Item|ThreadRow|InboxRow|NavTreeItem|TableRow)[^>]*className="[^"]*-mx-' -g '!components/ui/**'
rg -n 'size="lg"' -g '!components/ui/**'
rg -n '<Badge[^>]*variant="(warning|info|success|destructive)"' -g '!components/ui/**'
rg -n '<p[^>]*>\s*No [a-z]' -g '!components/ui/**' -g '*.tsx'             # inline empties
rg -n 'hover:text-foreground|hover:bg-(muted|accent)' -g '!components/ui/**'
rg -n 'placeholder="' -g '!components/ui/**' -g '*.tsx'                   # hero inputs only
```

## Parts and accessibility

```bash
rg -n '<(button|input|select|textarea)\b' -g '!components/ui/**' -g '*.tsx'
rg -n '<svg\b' -g '!components/ui/**' -g '*.tsx'
rg -n 'from .(react-icons|@heroicons|@tabler|@phosphor|@radix-ui/react-icons)' -g '!components/ui/**'
rg -n 'size="icon(-xs|-sm|-lg)?"' -g '!components/ui/**' -g '*.tsx'        # then check each has an aria-label
rg -n 'forwardRef' -g '!components/ui/**'
rg -n '\b(flex|inline-flex)\b[^"]*\btruncate\b|\btruncate\b[^"]*\b(flex|inline-flex)\b' -g '!components/ui/**'
```
