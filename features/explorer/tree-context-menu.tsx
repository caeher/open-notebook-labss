import { BookOpenText, Columns2, FilePlus2, FolderPlus, PanelTopOpen, Pencil, Trash2 } from "lucide-react";
import type { ReactNode } from "react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "ues-ui";
import { createNoteHere } from "@/features/commands/registry";
import { useVaultStore } from "@/features/vault/store";
import { useWorkspaceStore } from "@/features/workspace/store";
import { useExplorerStore } from "./store";
import type { TreeItem } from "./tree";

interface TreeContextMenuProps {
  item: TreeItem;
  children: ReactNode;
  onOpen: (item: TreeItem, newTab: boolean) => void;
  onDelete: (item: TreeItem) => void;
}

export function TreeContextMenu({ item, children, onOpen, onDelete }: TreeContextMenuProps) {
  const setRenaming = useExplorerStore((state) => state.setRenaming);
  const toggle = useExplorerStore((state) => state.toggle);
  const createFolder = useVaultStore((state) => state.createFolder);

  const newFolder = async () => {
    const folder = await createFolder("Carpeta nueva", item.id);
    toggle(item.id, true);
    if (folder) setRenaming(folder.id);
  };
  const openRight = () => {
    useWorkspaceStore.getState().split("horizontal");
    onOpen(item, false);
  };

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>{children}</ContextMenuTrigger>
      <ContextMenuContent className="w-56">
        {item.type === "folder" ? (
          <>
            <ContextMenuItem onSelect={() => void createNoteHere(item.id).then(() => toggle(item.id, true))}>
              <FilePlus2 /> Nueva nota aquí
            </ContextMenuItem>
            <ContextMenuItem onSelect={newFolder}>
              <FolderPlus /> Nueva subcarpeta
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem onSelect={() => useWorkspaceStore.getState().open({ kind: "document", folderId: item.id })}>
              <BookOpenText /> Ver como documento
            </ContextMenuItem>
          </>
        ) : (
          <>
            <ContextMenuItem onSelect={() => onOpen(item, true)}>
              <PanelTopOpen /> Abrir en pestaña nueva
            </ContextMenuItem>
            <ContextMenuItem onSelect={openRight}>
              <Columns2 /> Abrir a la derecha
            </ContextMenuItem>
          </>
        )}
        <ContextMenuSeparator />
        <ContextMenuItem onSelect={() => setRenaming(item.id)}>
          <Pencil /> Renombrar <ContextMenuShortcut>F2</ContextMenuShortcut>
        </ContextMenuItem>
        <ContextMenuItem variant="destructive" onSelect={() => onDelete(item)}>
          <Trash2 /> Eliminar <ContextMenuShortcut>Supr</ContextMenuShortcut>
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
