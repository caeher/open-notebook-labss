import {
  Bot,
  Files,
  Hash,
  House,
  LibraryBig,
  Moon,
  Network,
  PanelRight,
  Search,
  Settings,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { useTheme } from "next-themes";
import { cn, Logomark, Tooltip, TooltipContent, TooltipTrigger } from "ues-ui";
import { formatShortcut, shortcutOf } from "@/features/commands/registry";
import { useActiveTab, useWorkspaceStore, type LeftPanel } from "../store";

interface RibbonButtonProps {
  label: string;
  icon: LucideIcon;
  active?: boolean;
  shortcut?: string;
  onClick: () => void;
}

/** La cinta usa los tokens de la sidebar de ues-ui: oscura en ambos temas. */
function RibbonButton({ label, icon: Icon, active, shortcut, onClick }: RibbonButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          aria-pressed={active}
          onClick={onClick}
          className={cn(
            "relative grid size-9 place-items-center rounded-md text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-sidebar-ring",
            active && "bg-sidebar-accent text-sidebar-accent-foreground",
            active && "before:absolute before:inset-y-2 before:-left-1.5 before:w-0.5 before:rounded-full before:bg-sidebar-primary",
          )}
        >
          <Icon className="size-[18px]" strokeWidth={1.75} />
        </button>
      </TooltipTrigger>
      <TooltipContent side="right">
        {label}
        {shortcut && <span className="ml-2 opacity-60">{shortcut}</span>}
      </TooltipContent>
    </Tooltip>
  );
}

const PANELS: { id: LeftPanel; label: string; icon: LucideIcon; command?: string }[] = [
  { id: "files", label: "Explorador de archivos", icon: Files, command: "view.files" },
  { id: "search", label: "Buscar", icon: Search, command: "view.search" },
  { id: "tags", label: "Etiquetas", icon: Hash },
];

export function Ribbon() {
  const { leftPanel, leftOpen, rightOpen, showLeftPanel, toggleRight, open, setOverlay } = useWorkspaceStore();
  const view = useActiveTab()?.view.kind;
  const { resolvedTheme, setTheme } = useTheme();
  const shortcut = (id: string) => formatShortcut(shortcutOf(id));
  // En móvil la cinta se sustituye por las barras superior e inferior.
  const leftVisible = leftOpen;

  return (
    <nav aria-label="Cinta de herramientas" className="flex w-12 shrink-0 flex-col items-center gap-1 bg-sidebar py-2">
      <Logomark size="sm" className="mb-2" aria-label="Open Notebook Labs">
        N
      </Logomark>
      {PANELS.map((panel) => (
        <RibbonButton
          key={panel.id}
          label={panel.label}
          icon={panel.icon}
          shortcut={panel.command && shortcut(panel.command)}
          active={leftVisible && leftPanel === panel.id}
          onClick={() => showLeftPanel(panel.id)}
        />
      ))}
      <div className="my-1 h-px w-6 bg-sidebar-border" />
      <RibbonButton label="Inicio" icon={House} active={view === "home"} onClick={() => open({ kind: "home" })} />
      <RibbonButton label="Grafo global" icon={Network} active={view === "graph"} shortcut={shortcut("view.graph")} onClick={() => open({ kind: "graph" })} />
      <RibbonButton label="Referencias" icon={LibraryBig} active={view === "references"} onClick={() => open({ kind: "references" })} />
      <RibbonButton label="Preguntar al cuaderno" icon={Bot} active={view === "assistant"} shortcut={shortcut("view.assistant")} onClick={() => open({ kind: "assistant" })} />
      <div className="mt-auto flex flex-col items-center gap-1">
        <RibbonButton
          label="Panel de detalles"
          icon={PanelRight}
          active={rightOpen}
          shortcut={shortcut("view.right")}
          onClick={toggleRight}
        />
        <RibbonButton
          label={resolvedTheme === "dark" ? "Usar tema claro" : "Usar tema oscuro"}
          icon={resolvedTheme === "dark" ? Sun : Moon}
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        />
        <RibbonButton label="Ajustes" icon={Settings} shortcut={shortcut("app.settings")} onClick={() => setOverlay("settings")} />
      </div>
    </nav>
  );
}
