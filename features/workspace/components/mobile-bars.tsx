import {
  BookOpen,
  BookOpenText,
  Bot,
  Check,
  ChevronDown,
  Files,
  Hash,
  House,
  LibraryBig,
  Menu,
  Moon,
  MoreHorizontal,
  Network,
  PanelRight,
  PencilLine,
  Pin,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sun,
  X,
  type LucideIcon,
} from "lucide-react";
import { useTheme } from "next-themes";
import {
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "ues-ui";
import { IconButton } from "@/components/common/icon-button";
import { createNoteHere } from "@/features/commands/registry";
import type { Tab } from "../layout";
import { useActiveTab, useWorkspaceStore, type LeftPanel } from "../store";
import { useTabMeta } from "../use-tab-meta";
import { HistoryButtons } from "./pane-view";

function TabOption({ tab, active, onSelect, onClose }: { tab: Tab; active: boolean; onSelect: () => void; onClose: () => void }) {
  const { title, icon: Icon } = useTabMeta(tab.view);
  return (
    <DropdownMenuItem onSelect={onSelect} className="pr-1">
      <Icon />
      <span className={cn("min-w-0 flex-1 truncate", active && "font-medium")}>{title}</span>
      {tab.pinned && <Pin className="size-3 text-brand-foreground" />}
      {active && <Check />}
      <button
        type="button"
        aria-label={`Cerrar ${title}`}
        onPointerDown={(event) => event.stopPropagation()}
        onClick={(event) => {
          event.stopPropagation();
          event.preventDefault();
          onClose();
        }}
        className="grid size-7 place-items-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
      >
        <X className="size-3.5" />
      </button>
    </DropdownMenuItem>
  );
}

/** Cabecera móvil: menú, historial, pestañas abiertas y detalles de la nota. */
export function MobileTopBar() {
  const { panes, activePaneId, mobileDrawer, setMobileDrawer, activateTab, closeTab, toggleMode } = useWorkspaceStore();
  const pane = panes[activePaneId];
  const tab = useActiveTab();
  const { title, icon: Icon } = useTabMeta(tab?.view ?? { kind: "home" });
  const hasModes = tab?.view.kind === "note" || tab?.view.kind === "document";

  return (
    <header className="flex h-12 shrink-0 items-center gap-0.5 border-b bg-panel px-1.5">
      <IconButton label="Abrir navegación" size="icon" onClick={() => setMobileDrawer(mobileDrawer === "left" ? null : "left")}>
        <Menu />
      </IconButton>
      <HistoryButtons paneId={activePaneId} tab={tab} size="icon" />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={`Pestañas abiertas (${pane?.tabs.length ?? 0}). Actual: ${title}`}
            className="flex h-9 min-w-0 flex-1 items-center gap-1.5 rounded-md px-2 text-sm font-medium hover:bg-accent"
          >
            <Icon className="size-4 shrink-0 text-muted-foreground" />
            <span className="min-w-0 truncate">{tab ? title : "Sin documentos"}</span>
            {(pane?.tabs.length ?? 0) > 1 && (
              <span className="shrink-0 rounded-sm border px-1 text-[11px] leading-4 text-muted-foreground tabular-nums">
                {pane.tabs.length}
              </span>
            )}
            <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="center" className="w-[min(20rem,90vw)]">
          <DropdownMenuLabel>Pestañas abiertas</DropdownMenuLabel>
          {pane?.tabs.map((item) => (
            <TabOption
              key={item.id}
              tab={item}
              active={item.id === pane.activeTabId}
              onSelect={() => activateTab(pane.id, item.id)}
              onClose={() => closeTab(pane.id, item.id)}
            />
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => void createNoteHere()}>
            <Plus /> Nueva nota
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {hasModes && (
        <IconButton label={tab.mode === "edit" ? "Vista de lectura" : "Editar"} size="icon" onClick={() => toggleMode()}>
          {tab.mode === "edit" ? <BookOpen /> : <PencilLine />}
        </IconButton>
      )}
      <IconButton
        label="Detalles y agente"
        size="icon"
        onClick={() => setMobileDrawer(mobileDrawer === "right" ? null : "right")}
      >
        <PanelRight />
      </IconButton>
    </header>
  );
}

function NavButton({ label, icon: Icon, active, onClick }: { label: string; icon: LucideIcon; active?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] text-muted-foreground",
        active && "text-brand-foreground",
      )}
    >
      <Icon className="size-5" strokeWidth={1.75} />
      <span className="truncate">{label}</span>
    </button>
  );
}

/** Navegación inferior en móvil: sustituye a la cinta lateral. */
export function MobileNav() {
  const { leftPanel, mobileDrawer, showLeftPanel, setMobileDrawer, open, setOverlay, showInspector } = useWorkspaceStore();
  const view = useActiveTab()?.view.kind;
  const { resolvedTheme, setTheme } = useTheme();
  const panelOpen = (panel: LeftPanel) => mobileDrawer === "left" && leftPanel === panel;
  const showPanel = (panel: LeftPanel) => (panelOpen(panel) ? setMobileDrawer(null) : showLeftPanel(panel));

  return (
    <nav
      aria-label="Navegación principal"
      className="flex h-14 shrink-0 items-stretch border-t bg-panel pb-[env(safe-area-inset-bottom)]"
    >
      <NavButton label="Archivos" icon={Files} active={panelOpen("files")} onClick={() => showPanel("files")} />
      <NavButton label="Buscar" icon={Search} active={panelOpen("search")} onClick={() => showPanel("search")} />
      <NavButton label="Inicio" icon={House} active={!mobileDrawer && view === "home"} onClick={() => open({ kind: "home" })} />
      <NavButton label="Grafo" icon={Network} active={!mobileDrawer && view === "graph"} onClick={() => open({ kind: "graph" })} />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" className="flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] text-muted-foreground">
            <MoreHorizontal className="size-5" strokeWidth={1.75} />
            Más
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="top" align="end" className="w-60">
          <DropdownMenuItem onSelect={() => open({ kind: "document" })}>
            <BookOpenText /> Documento completo
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => showInspector("agent")}>
            <Sparkles /> Agente de edición
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => open({ kind: "assistant" })}>
            <Bot /> Preguntar al cuaderno
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => open({ kind: "references" })}>
            <LibraryBig /> Referencias
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => showPanel("tags")}>
            <Hash /> Etiquetas
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
            {resolvedTheme === "dark" ? <Sun /> : <Moon />} {resolvedTheme === "dark" ? "Tema claro" : "Tema oscuro"}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setOverlay("settings")}>
            <Settings /> Ajustes
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  );
}
