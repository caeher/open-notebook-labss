/** Modelo de dominio. No depende de React ni de ningún proveedor de datos. */

export type NoteId = string;
export type FolderId = string;
export type VaultId = string;

export type PropertyValue = string | number | boolean | string[];

export interface Note {
  id: NoteId;
  title: string;
  folderId: FolderId | null;
  /** Markdown: fuente única de verdad para editor, búsqueda y enlaces. */
  content: string;
  tags: string[];
  properties: Record<string, PropertyValue>;
  createdAt: string;
  updatedAt: string;
}

export interface Folder {
  id: FolderId;
  name: string;
  parentId: FolderId | null;
}

export interface NoteLink {
  source: NoteId;
  target: NoteId;
}

export interface TagCount {
  tag: string;
  count: number;
}

/** Una investigación: bóveda independiente con su propio árbol de notas. */
export interface VaultInfo {
  id: VaultId;
  name: string;
  createdAt: string;
}

export interface VaultSnapshot {
  notes: Note[];
  folders: Folder[];
}

/** Subconjunto de CSL-JSON que usa la aplicación. */
export interface Reference {
  id: string;
  type: string;
  title: string;
  author?: { family?: string; given?: string; literal?: string }[];
  issued?: { "date-parts": number[][] };
  "container-title"?: string;
  volume?: string | number;
  issue?: string | number;
  page?: string;
  publisher?: string;
  DOI?: string;
  URL?: string;
}

export interface SearchHit {
  noteId: NoteId;
  title: string;
  snippet: string;
  /** Similitud entre 0 y 1. */
  score: number;
}
