import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  pointerWithin,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { FileText, Folder } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useVaultStore } from "@/features/vault/store";
import { useWorkspaceStore } from "../store";

/** Datos que viajan con cada elemento arrastrable o zona de destino. */
export type DragData =
  | { type: "tab"; paneId: string; tabId: string; label: string }
  | { type: "note"; noteId: string; label: string }
  | { type: "folder"; folderId: string; label: string };

export type DropData =
  | { type: "tab"; paneId: string; tabId: string }
  | { type: "pane"; paneId: string }
  | { type: "folder"; folderId: string | null };

const ANNOUNCEMENTS = {
  onDragStart: ({ active }: { active: { data: { current?: unknown } } }) =>
    `Arrastrando ${(active.data.current as DragData | undefined)?.label ?? "elemento"}.`,
  onDragOver: () => "",
  onDragEnd: ({ over }: { over: unknown }) => (over ? "Elemento soltado." : "Arrastre cancelado."),
  onDragCancel: () => "Arrastre cancelado.",
};

/** Contexto único de arrastre: notas a carpetas o paneles, y pestañas entre paneles. */
export function WorkspaceDnd({ children }: { children: ReactNode }) {
  const [dragging, setDragging] = useState<DragData | null>(null);
  const sensors = useSensors(
    // Solo ratón: en táctil, arrastrar debe desplazar el árbol y las pestañas, no moverlos.
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setDragging(null);
    const source = active.data.current as DragData | undefined;
    const target = over?.data.current as DropData | undefined;
    if (!source || !target) return;
    const workspace = useWorkspaceStore.getState();
    const vault = useVaultStore.getState();

    if (source.type === "tab") {
      if (target.type === "tab" && target.tabId !== source.tabId) {
        const index = workspace.panes[target.paneId].tabs.findIndex((tab) => tab.id === target.tabId);
        workspace.moveTab(source.paneId, source.tabId, target.paneId, index);
      } else if (target.type === "pane" && target.paneId !== source.paneId) {
        workspace.moveTab(source.paneId, source.tabId, target.paneId, workspace.panes[target.paneId].tabs.length);
      }
    } else if (source.type === "note") {
      if (target.type === "folder") void vault.updateNote(source.noteId, { folderId: target.folderId });
      else workspace.openNote(source.noteId, { paneId: target.paneId, newTab: true });
    } else if (target.type === "folder" && target.folderId !== source.folderId) {
      void vault.moveFolder(source.folderId, target.folderId);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      accessibility={{ announcements: ANNOUNCEMENTS, screenReaderInstructions: { draggable: "Pulsa espacio para arrastrar, flechas para mover y espacio para soltar." } }}
      onDragStart={({ active }: DragStartEvent) => setDragging((active.data.current as DragData) ?? null)}
      onDragEnd={onDragEnd}
      onDragCancel={() => setDragging(null)}
    >
      {children}
      <DragOverlay dropAnimation={null}>
        {dragging && dragging.type !== "tab" && (
          <div className="flex w-fit items-center gap-2 rounded-md border bg-popover px-2.5 py-1.5 text-sm shadow-ues-md">
            {dragging.type === "folder" ? <Folder className="size-4" /> : <FileText className="size-4" />}
            {dragging.label}
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
