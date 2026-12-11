import { useDroppable } from "@dnd-kit/core";
import { ArrowLeft, ArrowRight, BookOpen, Columns2, FileX, MoreHorizontal, PencilLine, Pin, PinOff, Rows2, X } from "lucide-react";
import dynamic from "next/dynamic";
import {
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
  Skeleton,
} from "ues-ui";
import { EmptyState } from "@/components/common/empty-state";
import { IconButton } from "@/components/common/icon-button";
import { formatShortcut, shortcutOf } from "@/features/commands/registry";
import { NoteView } from "@/features/editor/components/note-view";
import { useNote } from "@/features/vault/store";
import type { Tab } from "../layout";
import { useWorkspaceStore } from "../store";
import { NavigationTrail } from "./navigation-trail";
import { TabBar } from "./tab-bar";
import type { DropData } from "./workspace-dnd";

const loading = () => <Skeleton className="m-6 h-[60%]" />;
/* Vistas pesadas (Sigma, Streamdown, citation-js) cargadas a demanda. */
const HomeView = dynamic(() => import("@/features/dashboard/home-view").then((m) => m.HomeView), { ssr: false, loading });
const GraphView = dynamic(() => import("@/features/graph/graph-view").then((m) => m.GraphView), { ssr: false, loading });
const ReferencesView = dynamic(() => import("@/features/references/references-view").then((m) => m.ReferencesView), { ssr: false, loading });
const DocumentView = dynamic(() => import("@/features/document/document-view").then((m) => m.DocumentView), { ssr: false, loading });
const AssistantView = dynamic(() => import("@/features/assistant/assistant-view").then((m) => m.AssistantView), { ssr: false, loading });

function NoteTab({ tab, paneId }: { tab: Tab & { view: { kind: "note" } }; paneId: string }) {
  const note = useNote(tab.view.noteId);
  if (!note) return <EmptyState icon={FileX} title="La nota ya no existe" />;
  // Un editor por nota: al cambiar de nota se monta uno nuevo y se guarda el anterior.
  return <NoteView key={note.id} note={note} mode={tab.mode} paneId={paneId} />;
}

function TabContent({ tab, paneId }: { tab: Tab; paneId: string }) {
  switch (tab.view.kind) {
    case "note":
      return <NoteTab tab={{ ...tab, view: tab.view }} paneId={paneId} />;
    case "document":
      return <DocumentView folderId={tab.view.folderId} mode={tab.mode} paneId={paneId} />;
    case "home":
      return <HomeView />;
    case "graph":
      return <GraphView />;
    case "references":
      return <ReferencesView />;
    case "assistant":
      return <AssistantView />;
  }
}

/** Botones Atrás y Adelante del historial de la pestaña activa. */
export function HistoryButtons({ paneId, tab, size }: { paneId: string; tab?: Tab; size?: "icon-sm" | "icon" }) {
  const { goBack, goForward } = useWorkspaceStore();
  return (
    <>
      <IconButton
        label="Atrás"
        size={size}
        shortcut={formatShortcut(shortcutOf("nav.back"))}
        disabled={!tab?.back?.length}
        onClick={() => goBack(paneId)}
      >
        <ArrowLeft />
      </IconButton>
      <IconButton
        label="Adelante"
        size={size}
        shortcut={formatShortcut(shortcutOf("nav.forward"))}
        disabled={!tab?.forward?.length}
        onClick={() => goForward(paneId)}
      >
        <ArrowRight />
      </IconButton>
    </>
  );
}

/** `compact`: en móvil la barra superior sustituye a las pestañas y no hay divisiones. */
export function PaneView({ paneId, compact = false }: { paneId: string; compact?: boolean }) {
  const pane = useWorkspaceStore((state) => state.panes[paneId]);
  const focused = useWorkspaceStore((state) => state.activePaneId === paneId);
  const multiple = useWorkspaceStore((state) => Object.keys(state.panes).length > 1);
  const { activatePane, toggleMode, split, closeTab, togglePin } = useWorkspaceStore();
  const { setNodeRef, isOver, active } = useDroppable({ id: `pane-${paneId}`, data: { type: "pane", paneId } satisfies DropData });
  if (!pane) return null;
  const tab = pane.tabs.find((item) => item.id === pane.activeTabId);
  const isNote = tab?.view.kind === "note";
  const hasModes = isNote || tab?.view.kind === "document";
  const draggingNote = active?.data.current?.type === "note";

  const actions = (
    <>
      <HistoryButtons paneId={paneId} tab={tab} />
      {hasModes && (
        <IconButton
          label={tab.mode === "edit" ? "Vista de lectura" : "Editar"}
          shortcut={formatShortcut(shortcutOf("note.mode"))}
          onClick={() => toggleMode(paneId)}
        >
          {tab.mode === "edit" ? <BookOpen /> : <PencilLine />}
        </IconButton>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton label="Más opciones">
            <MoreHorizontal />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => split("horizontal", paneId)}>
            <Columns2 /> Dividir a la derecha
            <DropdownMenuShortcut>{formatShortcut(shortcutOf("split.right"))}</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => split("vertical", paneId)}>
            <Rows2 /> Dividir hacia abajo
          </DropdownMenuItem>
          {tab && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => togglePin(paneId, tab.id)}>
                {tab.pinned ? <PinOff /> : <Pin />} {tab.pinned ? "Desfijar pestaña" : "Fijar pestaña"}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => closeTab(paneId, tab.id)}>
                <X /> Cerrar pestaña
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );

  return (
    <section
      aria-label="Panel de documentos"
      className={cn("flex h-full min-h-0 flex-col", multiple && !focused && "[&_[data-pane-body]]:opacity-95")}
      onFocusCapture={() => activatePane(paneId)}
      onPointerDownCapture={() => activatePane(paneId)}
    >
      {!compact && <TabBar pane={pane} focused={focused && multiple} actions={actions} />}
      {tab && <NavigationTrail paneId={paneId} tab={tab} />}
      <div
        ref={setNodeRef}
        id={`panel-${paneId}`}
        role="tabpanel"
        aria-labelledby={tab ? `tab-${tab.id}` : undefined}
        data-pane-body
        className={cn("relative min-h-0 flex-1", isOver && draggingNote && "ring-2 ring-info ring-inset")}
      >
        {tab ? (
          <TabContent key={tab.id} tab={tab} paneId={paneId} />
        ) : (
          <EmptyState icon={FileX} title="No hay documentos abiertos" description="Abre una nota desde el explorador o con Ctrl+O." />
        )}
      </div>
    </section>
  );
}
