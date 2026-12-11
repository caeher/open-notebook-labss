import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  Bot,
  FlaskConical,
  Columns2,
  FilePlus2,
  Files,
  FolderPlus,
  House,
  LibraryBig,
  type LucideIcon,
  Network,
  PanelLeft,
  PanelRight,
  Rows2,
  ScanEye,
  Search,
  Settings,
  Sparkles,
  SunMoon,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useVaultStore } from "@/features/vault/store";
import { useVaultDialog } from "@/features/vault/vault-switcher";
import { useWorkspaceStore } from "@/features/workspace/store";
import { isMac } from "@/lib/platform";

export interface Shortcut {
  key: string;
  mod?: boolean;
  shift?: boolean;
  alt?: boolean;
}

export interface Command {
  id: string;
  title: string;
  group: "Notas" | "Vista" | "Paneles" | "Aplicación";
  icon: LucideIcon;
  shortcut?: Shortcut;
  /** Si el atajo debe funcionar mientras se escribe en un campo de texto. */
  global?: boolean;
  run: () => void;
}

const workspace = () => useWorkspaceStore.getState();

/** Crea una nota en la carpeta de la nota activa y la abre. */
export async function createNoteHere(folderId?: string | null) {
  const { panes, activePaneId } = workspace();
  const pane = panes[activePaneId];
  const view = pane?.tabs.find((tab) => tab.id === pane.activeTabId)?.view;
  const current = view?.kind === "note" ? useVaultStore.getState().notes.find((n) => n.id === view.noteId) : undefined;
  const note = await useVaultStore.getState().createNote({ folderId: folderId === undefined ? (current?.folderId ?? null) : folderId });
  if (note) workspace().openNote(note.id, { newTab: true });
}

/**
 * Catálogo único de acciones: lo usan la paleta, los atajos y los ajustes.
 * Los navegadores reservan Ctrl+N, Ctrl+T y Ctrl+W, así que esas acciones usan Alt.
 */
export const COMMANDS: Command[] = [
  { id: "note.new", title: "Crear nota", group: "Notas", icon: FilePlus2, shortcut: { key: "n", alt: true }, global: true, run: () => void createNoteHere() },
  {
    id: "folder.new",
    title: "Crear carpeta",
    group: "Notas",
    icon: FolderPlus,
    run: async () => {
      const folder = await useVaultStore.getState().createFolder("Carpeta nueva", null);
      if (folder) toast.success("Carpeta creada en la raíz");
      workspace().showLeftPanel("files");
    },
  },
  { id: "note.switch", title: "Abrir nota…", group: "Notas", icon: Files, shortcut: { key: "o", mod: true }, global: true, run: () => workspace().setOverlay("switcher") },
  { id: "note.mode", title: "Alternar lectura y edición", group: "Vista", icon: ScanEye, shortcut: { key: "e", mod: true }, global: true, run: () => workspace().toggleMode() },
  { id: "tab.close", title: "Cerrar pestaña", group: "Vista", icon: X, shortcut: { key: "w", alt: true }, global: true, run: () => {
    const { panes, activePaneId, closeTab } = workspace();
    const tabId = panes[activePaneId]?.activeTabId;
    if (tabId) closeTab(activePaneId, tabId);
  } },
  { id: "nav.back", title: "Atrás (nota anterior)", group: "Vista", icon: ArrowLeft, shortcut: { key: "ArrowLeft", mod: true, alt: true }, global: true, run: () => workspace().goBack() },
  { id: "nav.forward", title: "Adelante", group: "Vista", icon: ArrowRight, shortcut: { key: "ArrowRight", mod: true, alt: true }, global: true, run: () => workspace().goForward() },
  { id: "tab.next", title: "Pestaña siguiente", group: "Vista", icon: Columns2, shortcut: { key: "]", alt: true }, global: true, run: () => workspace().cycleTab(1) },
  { id: "tab.previous", title: "Pestaña anterior", group: "Vista", icon: Columns2, shortcut: { key: "[", alt: true }, global: true, run: () => workspace().cycleTab(-1) },
  { id: "split.right", title: "Dividir a la derecha", group: "Vista", icon: Columns2, shortcut: { key: "\\", mod: true }, global: true, run: () => workspace().split("horizontal") },
  { id: "split.down", title: "Dividir hacia abajo", group: "Vista", icon: Rows2, shortcut: { key: "\\", mod: true, shift: true }, global: true, run: () => workspace().split("vertical") },
  { id: "view.document", title: "Abrir documento completo", group: "Vista", icon: BookOpenText, run: () => workspace().open({ kind: "document" }) },
  { id: "view.agent", title: "Pedir cambios al agente", group: "Vista", icon: Sparkles, run: () => workspace().showInspector("agent") },
  { id: "view.home", title: "Abrir inicio", group: "Vista", icon: House, run: () => workspace().open({ kind: "home" }) },
  { id: "view.graph", title: "Abrir grafo global", group: "Vista", icon: Network, shortcut: { key: "g", mod: true }, global: true, run: () => workspace().open({ kind: "graph" }) },
  { id: "view.references", title: "Abrir gestor de referencias", group: "Vista", icon: LibraryBig, run: () => workspace().open({ kind: "references" }) },
  { id: "view.assistant", title: "Preguntar a la bóveda", group: "Vista", icon: Bot, shortcut: { key: "j", mod: true }, global: true, run: () => workspace().open({ kind: "assistant" }) },
  { id: "view.files", title: "Mostrar explorador", group: "Paneles", icon: Files, shortcut: { key: "e", mod: true, shift: true }, global: true, run: () => workspace().showLeftPanel("files") },
  { id: "view.search", title: "Buscar en la bóveda", group: "Paneles", icon: Search, shortcut: { key: "f", mod: true, shift: true }, global: true, run: () => workspace().searchFor(workspace().searchQuery) },
  { id: "view.left", title: "Mostrar u ocultar panel izquierdo", group: "Paneles", icon: PanelLeft, shortcut: { key: "b", mod: true, shift: true }, global: true, run: () => workspace().toggleLeft() },
  { id: "view.right", title: "Mostrar u ocultar panel derecho", group: "Paneles", icon: PanelRight, shortcut: { key: "b", mod: true, alt: true }, global: true, run: () => workspace().toggleRight() },
  { id: "vault.new", title: "Nueva investigación…", group: "Aplicación", icon: FlaskConical, run: () => useVaultDialog.getState().show({ kind: "create" }) },
  { id: "app.commands", title: "Paleta de comandos", group: "Aplicación", icon: Search, shortcut: { key: "k", mod: true }, global: true, run: () => workspace().setOverlay("commands") },
  { id: "app.settings", title: "Abrir ajustes", group: "Aplicación", icon: Settings, shortcut: { key: ",", mod: true }, global: true, run: () => workspace().setOverlay("settings") },
  { id: "app.theme", title: "Alternar tema claro u oscuro", group: "Aplicación", icon: SunMoon, run: () => document.dispatchEvent(new CustomEvent("open-notebook-labs:toggle-theme")) },
];

export const shortcutOf = (id: string) => COMMANDS.find((command) => command.id === id)?.shortcut;

export function formatShortcut(shortcut?: Shortcut): string | undefined {
  if (!shortcut) return undefined;
  const arrows: Record<string, string> = { ArrowLeft: "←", ArrowRight: "→", ArrowUp: "↑", ArrowDown: "↓" };
  const key = arrows[shortcut.key] ?? (shortcut.key.length === 1 ? shortcut.key.toUpperCase() : shortcut.key);
  const parts = [shortcut.mod && (isMac ? "⌘" : "Ctrl"), shortcut.alt && (isMac ? "⌥" : "Alt"), shortcut.shift && (isMac ? "⇧" : "Mayús"), key];
  return parts.filter(Boolean).join(isMac ? "" : "+");
}

/** Compara por `code` cuando hay Alt, porque en macOS Alt cambia el carácter. */
export function matchesShortcut(event: KeyboardEvent, shortcut: Shortcut): boolean {
  const mod = isMac ? event.metaKey : event.ctrlKey;
  if (!!shortcut.mod !== mod || !!shortcut.shift !== event.shiftKey || !!shortcut.alt !== event.altKey) return false;
  const codeKey = event.code.replace(/^(Key|Digit)/, "").toLowerCase();
  const physical: Record<string, string> = { bracketleft: "[", bracketright: "]", backslash: "\\", comma: ",", intlbackslash: "\\" };
  return [event.key.toLowerCase(), codeKey, physical[codeKey]].includes(shortcut.key.toLowerCase());
}
