import type { Folder, Note } from "@/lib/types";

export type TreeItem =
  | { type: "folder"; id: string; name: string; depth: number; parentId: string | null; children: TreeItem[] }
  | { type: "note"; id: string; name: string; depth: number; parentId: string | null; note: Note };

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name, "es", { numeric: true });

/** Árbol con carpetas primero, ambas en orden alfabético. */
export function buildTree(folders: Folder[], notes: Note[], parentId: string | null = null, depth = 0): TreeItem[] {
  const subfolders: TreeItem[] = folders
    .filter((folder) => folder.parentId === parentId)
    .map((folder) => ({
      type: "folder" as const,
      id: folder.id,
      name: folder.name,
      depth,
      parentId,
      children: buildTree(folders, notes, folder.id, depth + 1),
    }))
    .sort(byName);
  const files: TreeItem[] = notes
    .filter((note) => note.folderId === parentId)
    .map((note) => ({ type: "note" as const, id: note.id, name: note.title, depth, parentId, note }))
    .sort(byName);
  return [...subfolders, ...files];
}

/** Elementos visibles en orden, para la navegación con teclado. */
export function flattenVisible(items: TreeItem[], expanded: Set<string>): TreeItem[] {
  return items.flatMap((item) =>
    item.type === "folder" && expanded.has(item.id) ? [item, ...flattenVisible(item.children, expanded)] : [item],
  );
}
