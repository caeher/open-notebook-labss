import { buildTree, type TreeItem } from "@/features/explorer/tree";
import type { Folder, FolderId, Note } from "@/lib/types";

/** Una parte del documento completo: el título de una carpeta o una nota. */
export type DocumentSection =
  | { kind: "folder"; id: string; name: string; depth: number }
  | { kind: "note"; id: string; note: Note; depth: number };

/**
 * Recorre el árbol del explorador (carpetas primero, en orden alfabético) y
 * devuelve sus carpetas y notas en el orden en que se leen. Con `folderId`,
 * solo esa carpeta y su contenido.
 */
export function documentSections(folders: Folder[], notes: Note[], folderId: FolderId | null = null): DocumentSection[] {
  const walk = (items: TreeItem[], depth: number): DocumentSection[] =>
    items.flatMap((item): DocumentSection[] =>
      item.type === "folder"
        ? [{ kind: "folder", id: item.id, name: item.name, depth }, ...walk(item.children, depth + 1)]
        : [{ kind: "note", id: item.id, note: item.note, depth }],
    );
  return walk(buildTree(folders, notes, folderId), 0);
}

export const sectionNotes = (sections: DocumentSection[]) =>
  sections.flatMap((section) => (section.kind === "note" ? [section.note] : []));

/** Baja los encabezados de una nota para que encajen bajo el de la sección. */
const demoteHeadings = (markdown: string, by: number) =>
  markdown.replace(/^(#{1,6})(?=\s)/gm, (hashes) => "#".repeat(Math.min(6, hashes.length + by)));

/** Markdown de todo el documento, para copiar o descargar. */
export function compileMarkdown(title: string, sections: DocumentSection[]): string {
  const parts = [`# ${title}`];
  for (const section of sections) {
    const level = Math.min(6, section.depth + 2);
    if (section.kind === "folder") {
      parts.push(`${"#".repeat(level)} ${section.name}`);
    } else {
      parts.push(`${"#".repeat(level)} ${section.note.title}`);
      if (section.note.content.trim()) parts.push(demoteHeadings(section.note.content.trim(), level - 1));
    }
  }
  return `${parts.join("\n\n")}\n`;
}

export const countWords = (notes: Note[]) =>
  notes.reduce((total, note) => total + (note.content.match(/[\p{L}\p{N}]+/gu)?.length ?? 0), 0);
