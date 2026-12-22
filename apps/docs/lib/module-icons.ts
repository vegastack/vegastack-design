// @vegastack module-icons@0.159.0 sha256-0xKdAs4lo3CA6sg84OJIMMOPhFrmEj3jqH4652RAXIw=

import {
  Bot,
  Boxes,
  Compass,
  Disc3,
  FolderKanban,
  Handshake,
  House,
  Inbox,
  Library,
  ListChecks,
  Settings2,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import type { TagHue } from "@/components/ui/icon-tile";

/**
 * module-icons — the one map from a module to its icon (S3), read by the rail, the column, the
 * phone's tab bar and drawer, and the ⌘K palette, so a module looks the same wherever it is named.
 * The phone app draws the same Lucide glyphs. Draw them at a 1.75 stroke, 16 to 20px.
 */

/** The app's modules, and the two places every person has (Settings, Trash). */
export type ModuleKey =
  | "home"
  | "inbox"
  | "assistant"
  | "tasks"
  | "projects"
  | "recordings"
  | "library"
  | "spaces"
  | "agents"
  | "products"
  | "sales"
  | "settings"
  | "trash";

/**
 * Each module's icon.
 *
 * @example
 * const Icon = MODULE_ICONS.recordings; // Disc3
 */
export const MODULE_ICONS: Readonly<Record<ModuleKey, LucideIcon>> = {
  home: House,
  inbox: Inbox,
  assistant: Bot,
  tasks: ListChecks,
  projects: FolderKanban,
  recordings: Disc3,
  library: Library,
  spaces: Compass,
  agents: Bot,
  products: Boxes,
  sales: Handshake,
  settings: Settings2,
  trash: Trash2,
};

/**
 * The hue of a module's records on an `IconTile` (S9): a task is green and a recording pink in a
 * result, a favourite and a recent row alike. Every other module's record has a mark of its own (a
 * `FileTile`, a `Logo`, a face), and its place is a neutral tile.
 *
 * @example
 * <IconTile icon={<MODULE_ICONS.tasks />} tone={MODULE_TONES.tasks} size={32} />
 */
export const MODULE_TONES: Readonly<Partial<Record<ModuleKey, TagHue>>> = {
  tasks: "green",
  recordings: "pink",
};
