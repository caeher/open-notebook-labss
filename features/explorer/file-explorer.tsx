import { readMarkdownFile, writeMarkdownFile } from "@/lib/vault/markdown-file";
import { useDroppable } from "@dnd-kit/core";
import { BookOpenText, ChevronsDownUp, FilePlus2, FolderPlus, Upload, Download } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  cn,
} from "ues-ui";
import { toast } from "sonner";
import { IconButton } from "@/components/common/icon-button";
import { PanelHeader } from "@/components/common/panel-header";
import { createNoteHere } from "@/features/commands/registry";
import { useVaultStore } from "@/features/vault/store";
import type { DropData } from "@/features/workspace/components/workspace-dnd";
import { useActiveNoteId, useActiveTab, useWorkspaceStore } from "@/features/workspace/store";
import { useExplorerStore } from "./store";
import { buildTree, flattenVisible, type TreeItem } from "./tree";
import { TreeRow } from "./tree-row";

export function FileExplorer() {
  const { notes, folders, renameNote, renameFolder, deleteNote, deleteFolder, createFolder } = useVaultStore();
  const upload = useRef<HTMLInputElement>(null);
  const openNote = useWorkspaceStore((state) => state.openNote);
  const activeNoteId = useActiveNoteId();
  const activeView = useActiveTab()?.view;
  const documentOpen = activeView?.kind === "document" && !activeView.folderId;
  const vaultName = useVaultStore((state) => state.vaults.find((vault) => vault.id === state.activeVaultId)?.name);
  const { expanded, focusedId, toggle, setRenaming, setFocused, collapseAll } = useExplorerStore();
  const [deleting, setDeleting] = useState<TreeItem | null>(null);
  const { setNodeRef: setRootRef, isOver: isOverRoot } = useDroppable({ id: "tree-root", data: { type: "folder", folderId: null } satisfies DropData });

  const tree = useMemo(() => buildTree(folders, notes), [folders, notes]);

  // Revela la nota activa: abre sus carpetas y la lleva a la vista (clave en el cajón móvil).
  const activeFolderId = notes.find((note) => note.id === activeNoteId)?.folderId ?? null;
  useEffect(() => {
    if (!activeNoteId) return;
    for (let id = activeFolderId; id; id = folders.find((folder) => folder.id === id)?.parentId ?? null) toggle(id, true);
    requestAnimationFrame(() =>
      document.querySelector(`[data-tree-id="${activeNoteId}"]`)?.scrollIntoView({ block: "nearest" }),
    );
  }, [activeNoteId, activeFolderId, folders, toggle]);
  const visible = useMemo(() => flattenVisible(tree, new Set(expanded)), [tree, expanded]);
  const viewport = useRef<HTMLDivElement>(null);
  const treeRef = useRef<HTMLDivElement>(null);
  const [windowRange, setWindowRange] = useState({start: 0, end: 50});
  const windowed = visible.length > 300;
  const rowHeight = window.matchMedia("(pointer: coarse)").matches ? 40 : 28;
  useEffect(() => {
    const panel = viewport.current;
    const root = treeRef.current;
    if (!panel || !root || !windowed) return;
    const measure = () => {
      const offset = panel.getBoundingClientRect().top - root.getBoundingClientRect().top;
      const start = Math.max(0, Math.floor(offset / rowHeight) - 8);
      setWindowRange({ start, end: start + Math.ceil(panel.clientHeight / rowHeight) + 17 });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(panel);
    panel.addEventListener("scroll", measure, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      panel.removeEventListener("scroll", measure);
    };
  }, [windowed, rowHeight]);
  const showRow = useCallback((index: number) => {
    const panel = viewport.current;
    const root = treeRef.current;
    if (!windowed || !panel || !root || index < 0) return;
    const top = root.getBoundingClientRect().top - panel.getBoundingClientRect().top + index * rowHeight;
    if (top < 0) panel.scrollTop += top;
    else if (top + rowHeight > panel.clientHeight) panel.scrollTop += top + rowHeight - panel.clientHeight;
  }, [rowHeight, windowed]);
  useEffect(() => {
    if (activeNoteId) showRow(visible.findIndex(item => item.id === activeNoteId));
  }, [activeNoteId, visible, showRow]);
  // Garantiza un elemento enfocable con Tab (roving tabindex).
  const tabStop = visible.some((item) => item.id === focusedId) ? focusedId : (activeNoteId ?? visible[0]?.id);

  const open = (item: TreeItem, newTab: boolean) => item.type === "note" && openNote(item.id, { newTab });
  const rename = (item: TreeItem, name: string) =>
    item.type === "note" ? void renameNote(item.id, name) : void renameFolder(item.id, name);
  const pendingFocus = useRef<string | null>(null);
  useLayoutEffect(() => {
    const id = pendingFocus.current;
    if (!id) return;
    const row = treeRef.current?.querySelector<HTMLElement>(`[data-tree-id="${CSS.escape(id)}"]`);
    if (row) {
      row.focus({ preventScroll: true });
      pendingFocus.current = null;
    }
  }, [focusedId, windowRange]);
  const focus = (item?: TreeItem) => {
    if (!item) return;
    pendingFocus.current = item.id;
    const mounted = treeRef.current?.querySelector<HTMLElement>(`[data-tree-id="${CSS.escape(item.id)}"]`);
    if (mounted) {
      mounted.focus();
      pendingFocus.current = null;
    }
    setFocused(item.id);
    showRow(visible.indexOf(item));
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>, item: TreeItem) => {
    const at = visible.findIndex((entry) => entry.id === item.id);
    const isOpen = item.type === "folder" && expanded.includes(item.id);
    const actions: Record<string, () => void> = {
      ArrowDown: () => focus(visible[at + 1]),
      ArrowUp: () => focus(visible[at - 1]),
      Home: () => focus(visible[0]),
      End: () => focus(visible.at(-1)),
      ArrowRight: () => (item.type === "folder" && !isOpen ? toggle(item.id, true) : isOpen && focus(visible[at + 1])),
      ArrowLeft: () => (isOpen ? toggle(item.id, false) : focus(visible.find((entry) => entry.id === item.parentId))),
      Enter: () => (item.type === "folder" ? toggle(item.id) : open(item, event.ctrlKey || event.metaKey)),
      F2: () => setRenaming(item.id),
      Delete: () => setDeleting(item),
    };
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  };

  const newFolder = async () => {
    const folder = await createFolder("Carpeta nueva", null);
    if (folder) setRenaming(folder.id);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    if (deleting.type === "note") void deleteNote(deleting.id);
    else void deleteFolder(deleting.id);
    setDeleting(null);
  };

  const renderItems = (items: TreeItem[]) =>
    items.map((item) => (
      <div key={item.id} role="none">
        <TreeRow
          item={item}
          tabbable={item.id === tabStop}
          active={item.id === activeNoteId}
          onOpen={open}
          onRename={rename}
          onKeyDown={onKeyDown}
          onDelete={setDeleting}
        />
        {!windowed && item.type === "folder" && expanded.includes(item.id) && item.children.length > 0 && (
          <div role="group">{renderItems(item.children)}</div>
        )}
      </div>
    ));

  return (
    <>
      <PanelHeader
        title="Archivos"
        actions={
          <>
            <input ref={upload} hidden aria-label="Importar archivos Markdown" type="file" accept=".md,.markdown" multiple onChange={async (event) => {
              const files = Array.from(event.target.files ?? []);
              event.target.value = "";
              for (const file of files) {
                try {
                  const content = await file.text();
                  const note = await useVaultStore.getState().createNote(readMarkdownFile(content, file.name));
                  if (note) openNote(note.id);
                } catch { toast.error(`No se pudo importar ${file.name}`); }
              }
            }} />
            <IconButton label="Importar Markdown" onClick={() => upload.current?.click()}><Upload /></IconButton>
            <IconButton label="Exportar nota" disabled={!activeNoteId} onClick={() => {
              const note = notes.find((item) => item.id === activeNoteId);
              if (!note) return;
              const url = URL.createObjectURL(new Blob([writeMarkdownFile(note)], { type: "text/markdown;charset=utf-8" }));
              Object.assign(document.createElement("a"), { href: url, download: `${note.title}.md` }).click();
              setTimeout(() => URL.revokeObjectURL(url), 1000);
            }}><Download /></IconButton>
            <IconButton label="Nueva nota" onClick={() => void createNoteHere(null)}>
              <FilePlus2 />
            </IconButton>
            <IconButton label="Nueva carpeta" onClick={newFolder}>
              <FolderPlus />
            </IconButton>
            <IconButton label="Contraer todo" onClick={collapseAll}>
              <ChevronsDownUp />
            </IconButton>
          </>
        }
      />
      <div
        ref={(element) => { viewport.current = element; setRootRef(element); }}
        className={cn("scrollbar-thin min-h-0 flex-1 overflow-y-auto p-1.5", isOverRoot && "bg-info-subtle/60")}
      >
        {/* Raíz: la investigación entera leída como un solo documento. */}
        <button
          type="button"
          onClick={(event) => useWorkspaceStore.getState().open({ kind: "document" }, { newTab: event.ctrlKey || event.metaKey })}
          aria-current={documentOpen ? "page" : undefined}
          title="Ver todas las notas como un único documento"
          className={cn(
            "flex w-full items-center gap-2 rounded-md px-2 py-1 text-left hover:bg-accent pointer-coarse:py-2",
            documentOpen && "bg-brand-subtle hover:bg-brand-subtle",
          )}
        >
          <BookOpenText className="size-4 shrink-0 text-brand-foreground" />
          <span className="flex min-w-0 flex-1 flex-col leading-tight">
            <span className={cn("truncate text-[13px] font-semibold pointer-coarse:text-sm", documentOpen && "text-brand-foreground")}>
              {vaultName ?? "Investigación"}
            </span>
            <span className="truncate text-[11px] text-muted-foreground">Documento completo · {notes.length} notas</span>
          </span>
        </button>
        <div ref={treeRef} role="tree" aria-label="Notas y carpetas" className="ml-[15px] flex flex-col border-l pl-1">
          {windowed ? (
            <div role="none" style={{overflowAnchor: "none", height: visible.length * rowHeight, paddingTop: windowRange.start * rowHeight}}>
              {renderItems(visible.slice(windowRange.start, windowRange.end))}
            </div>
          ) : renderItems(tree)}
        </div>
      </div>
      <AlertDialog open={deleting !== null} onOpenChange={(value) => !value && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar «{deleting?.name}»?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting?.type === "folder"
                ? "Se eliminarán la carpeta, sus subcarpetas y todas sus notas."
                : "La nota se eliminará de la bóveda. Los enlaces hacia ella quedarán sin resolver."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
