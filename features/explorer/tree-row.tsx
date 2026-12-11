import { useDraggable, useDroppable } from "@dnd-kit/core";
import { ChevronRight, FileText, Folder, FolderOpen } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import { cn } from "ues-ui";
import type { DragData, DropData } from "@/features/workspace/components/workspace-dnd";
import { useExplorerStore } from "./store";
import { TreeContextMenu } from "./tree-context-menu";
import type { TreeItem } from "./tree";

interface TreeRowProps {
  item: TreeItem;
  active: boolean;
  /** Único elemento del árbol alcanzable con Tab. */
  tabbable: boolean;
  onOpen: (item: TreeItem, newTab: boolean) => void;
  onRename: (item: TreeItem, name: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>, item: TreeItem) => void;
  onDelete: (item: TreeItem) => void;
}

function RenameInput({ item, onRename }: Pick<TreeRowProps, "item" | "onRename">) {
  const [value, setValue] = useState(item.name);
  const setRenaming = useExplorerStore((state) => state.setRenaming);
  const finish = (save: boolean) => {
    setRenaming(null);
    if (save && value.trim() && value !== item.name) onRename(item, value);
    document.querySelector<HTMLElement>(`[data-tree-id="${item.id}"]`)?.focus();
  };
  return (
    <input
      aria-label="Nuevo nombre"
      autoFocus
      onFocus={(event) => event.currentTarget.select()}
      className="min-w-0 flex-1 rounded-sm border border-ring bg-background px-1 text-[13px] outline-none"
      value={value}
      onChange={(event) => setValue(event.target.value)}
      onBlur={() => finish(true)}
      onClick={(event) => event.stopPropagation()}
      onKeyDown={(event) => {
        event.stopPropagation();
        if (event.key === "Enter") finish(true);
        if (event.key === "Escape") finish(false);
      }}
    />
  );
}

export function TreeRow({ item, active, tabbable, onOpen, onRename, onKeyDown, onDelete }: TreeRowProps) {
  const { expanded, renamingId, toggle, setFocused } = useExplorerStore();
  const isFolder = item.type === "folder";
  const isOpen = isFolder && expanded.includes(item.id);
  const drag = useDraggable({
    id: `tree-${item.id}`,
    data: (isFolder
      ? { type: "folder", folderId: item.id, label: item.name }
      : { type: "note", noteId: item.id, label: item.name }) satisfies DragData,
  });
  const drop = useDroppable({
    id: `tree-drop-${item.id}`,
    disabled: !isFolder,
    data: { type: "folder", folderId: item.id } satisfies DropData,
  });
  const Icon = isFolder ? (isOpen ? FolderOpen : Folder) : FileText;

  return (
    <TreeContextMenu item={item} onDelete={onDelete} onOpen={onOpen}>
      <div
        ref={(node) => {
          drag.setNodeRef(node);
          drop.setNodeRef(node);
        }}
        {...drag.attributes}
        {...drag.listeners}
        role="treeitem"
        aria-level={item.depth + 1}
        aria-expanded={isFolder ? isOpen : undefined}
        aria-selected={active}
        data-tree-id={item.id}
        tabIndex={tabbable ? 0 : -1}
        onFocus={() => setFocused(item.id)}
        onKeyDown={(event) => onKeyDown(event, item)}
        onClick={(event) => (isFolder ? toggle(item.id) : onOpen(item, event.ctrlKey || event.metaKey))}
        style={{ paddingLeft: `${item.depth * 14 + 6}px` }}
        className={cn(
          "flex h-7 cursor-default items-center gap-1.5 rounded-md pr-2 text-[13px] pointer-coarse:h-10 pointer-coarse:text-sm text-muted-foreground outline-none select-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40",
          active && "bg-accent font-medium text-foreground",
          drop.isOver && "bg-info-subtle text-info ring-1 ring-info",
          drag.isDragging && "opacity-40",
        )}
      >
        <ChevronRight
          aria-hidden
          className={cn("size-3.5 shrink-0 transition-transform", isOpen && "rotate-90", !isFolder && "invisible")}
        />
        <Icon className={cn("size-4 shrink-0", isFolder ? "text-subtle-foreground" : "text-subtle-foreground/80")} />
        {renamingId === item.id ? <RenameInput item={item} onRename={onRename} /> : <span className="truncate">{item.name}</span>}
      </div>
    </TreeContextMenu>
  );
}
