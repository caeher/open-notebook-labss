import { useDroppable } from "@dnd-kit/core";
import { horizontalListSortingStrategy, SortableContext, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Pin, Plus, X } from "lucide-react";
import { useEffect, type KeyboardEvent } from "react";
import {
  cn,
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "ues-ui";
import { IconButton } from "@/components/common/icon-button";
import { createNoteHere } from "@/features/commands/registry";
import type { Pane, Tab } from "../layout";
import { useWorkspaceStore } from "../store";
import { useTabMeta } from "../use-tab-meta";
import type { DragData, DropData } from "./workspace-dnd";

function TabItem({ pane, tab, focused }: { pane: Pane; tab: Tab; focused: boolean }) {
  const { activateTab, closeTab, closeOtherTabs, split, togglePin } = useWorkspaceStore();
  const { title, icon: Icon } = useTabMeta(tab.view);
  const active = pane.activeTabId === tab.id;
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: tab.id,
    data: { type: "tab", paneId: pane.id, tabId: tab.id, label: title } satisfies DragData & DropData,
  });

  // La pestaña activa siempre a la vista cuando hay más de las que caben.
  useEffect(() => {
    if (active) document.getElementById(`tab-${tab.id}`)?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active, tab.id]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Delete") closeTab(pane.id, tab.id);
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return listeners?.onKeyDown?.(event);
    const step = event.key === "ArrowRight" ? 1 : -1;
    const at = pane.tabs.findIndex((item) => item.id === tab.id);
    const next = pane.tabs[(at + step + pane.tabs.length) % pane.tabs.length];
    activateTab(pane.id, next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div
          ref={setNodeRef}
          {...attributes}
          {...listeners}
          id={`tab-${tab.id}`}
          role="tab"
          aria-selected={active}
          aria-controls={`panel-${pane.id}`}
          tabIndex={active ? 0 : -1}
          title={title}
          onKeyDown={onKeyDown}
          onClick={() => activateTab(pane.id, tab.id)}
          onAuxClick={(event) => event.button === 1 && closeTab(pane.id, tab.id)}
          style={{ transform: CSS.Translate.toString(transform), transition }}
          className={cn(
            "group/tab relative flex h-8 max-w-52 min-w-24 shrink-0 cursor-default items-center gap-1.5 rounded-t-md border border-b-0 border-transparent pr-1 pl-2.5 text-[13px] text-muted-foreground select-none hover:bg-accent/60",
            active && "border-border bg-background text-foreground",
            active && focused && "after:absolute after:inset-x-2 after:top-0 after:h-0.5 after:rounded-full after:bg-primary",
            isDragging && "z-10 opacity-70 shadow-ues-md",
          )}
        >
          <Icon className="size-3.5 shrink-0" />
          <span className="min-w-0 flex-1 truncate">{title}</span>
          {tab.pinned && <Pin aria-label="Fijada" className="size-3 shrink-0 text-brand-foreground" />}
          <button
            type="button"
            aria-label={`Cerrar ${title}`}
            tabIndex={-1}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              closeTab(pane.id, tab.id);
            }}
            className="grid size-5 shrink-0 place-items-center rounded-sm opacity-0 group-hover/tab:opacity-100 group-aria-selected/tab:opacity-100 hover:bg-accent"
          >
            <X className="size-3.5" />
          </button>
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <ContextMenuItem onSelect={() => split("horizontal", pane.id)}>Dividir a la derecha</ContextMenuItem>
        <ContextMenuItem onSelect={() => split("vertical", pane.id)}>Dividir hacia abajo</ContextMenuItem>
        <ContextMenuSeparator />
        <ContextMenuItem onSelect={() => togglePin(pane.id, tab.id)}>
          {tab.pinned ? "Desfijar" : "Fijar (los enlaces se abren en otra pestaña)"}
        </ContextMenuItem>
        <ContextMenuItem onSelect={() => closeOtherTabs(pane.id, tab.id)}>Cerrar las demás</ContextMenuItem>
        <ContextMenuItem onSelect={() => closeTab(pane.id, tab.id)}>Cerrar</ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

export function TabBar({ pane, focused, actions }: { pane: Pane; focused: boolean; actions: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: `tabbar-${pane.id}`, data: { type: "pane", paneId: pane.id } satisfies DropData });
  return (
    <div className={cn("flex h-10 shrink-0 items-end gap-1 border-b bg-panel pl-1", isOver && "bg-info-subtle")}>
      <div ref={setNodeRef} role="tablist" aria-label="Documentos abiertos" className="flex min-w-0 flex-1 items-end gap-0.5 overflow-x-auto [scrollbar-width:none]">
        <SortableContext items={pane.tabs.map((tab) => tab.id)} strategy={horizontalListSortingStrategy}>
          {pane.tabs.map((tab) => (
            <TabItem key={tab.id} pane={pane} tab={tab} focused={focused} />
          ))}
        </SortableContext>
        <IconButton label="Nueva nota" className="mb-0.5 shrink-0" onClick={() => void createNoteHere()}>
          <Plus />
        </IconButton>
      </div>
      <div className="mb-1 flex shrink-0 items-center pr-1">{actions}</div>
    </div>
  );
}
