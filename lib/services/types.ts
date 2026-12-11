import type {
  Folder,
  FolderId,
  Note,
  NoteId,
  NoteLink,
  Reference,
  SearchHit,
  TagCount,
  VaultId,
  VaultInfo,
  VaultSnapshot,
} from "@/lib/types";

export type NoteDraft = Pick<Note, "title" | "folderId"> &
  Partial<Pick<Note, "content" | "tags" | "properties">>;
export type NotePatch = Partial<Omit<Note, "id" | "createdAt" | "updatedAt">>;
export type FolderPatch = Partial<Omit<Folder, "id">>;

export interface VaultCatalog {
  vaults: VaultInfo[];
  activeId: VaultId;
}

/**
 * Notas, carpetas, enlaces y etiquetas de la investigación activa.
 * Cada investigación es una bóveda independiente; `selectVault` cambia
 * la bóveda sobre la que actúan el resto de métodos.
 */
export interface VaultRepository {
  listVaults(): Promise<VaultCatalog>;
  createVault(name: string): Promise<VaultInfo>;
  renameVault(id: VaultId, name: string): Promise<VaultInfo>;
  /** Elimina la investigación con todas sus notas. No se puede borrar la última. */
  deleteVault(id: VaultId): Promise<void>;
  selectVault(id: VaultId): Promise<void>;
  load(): Promise<VaultSnapshot>;
  createNote(draft: NoteDraft): Promise<Note>;
  updateNote(id: NoteId, patch: NotePatch): Promise<Note>;
  deleteNote(id: NoteId): Promise<void>;
  createFolder(name: string, parentId: FolderId | null): Promise<Folder>;
  updateFolder(id: FolderId, patch: FolderPatch): Promise<Folder>;
  /** Elimina la carpeta con sus subcarpetas y notas. */
  deleteFolder(id: FolderId): Promise<void>;
  listLinks(): Promise<NoteLink[]>;
  listTags(): Promise<TagCount[]>;
  /** Devuelve la investigación activa a su estado inicial. */
  reset(): Promise<VaultSnapshot>;
}

export interface ReferenceRepository {
  list(): Promise<Reference[]>;
  save(references: Reference[]): Promise<Reference[]>;
  remove(id: string): Promise<void>;
}

/** Búsqueda vectorial (en producción, pgvector). */
export interface SemanticSearch {
  search(query: string, options?: { limit?: number; signal?: AbortSignal }): Promise<SearchHit[]>;
}

export interface AIConfig {
  model: string;
  reasoningEffort: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export type AIAction = "ask" | "summarize" | "questions" | "suggest-links";

export interface ChatRequest {
  messages: ChatMessage[];
  action: AIAction;
  /** Nota activa, si la acción se refiere a una. */
  noteId?: NoteId;
  config: AIConfig;
  signal?: AbortSignal;
}

export type ChatEvent =
  | { type: "sources"; sources: SearchHit[] }
  | { type: "text"; delta: string };

export interface AgentRequest {
  /** Lo que el investigador pide cambiar, en lenguaje natural. */
  instruction: string;
  /** Notas que el agente puede modificar: la nota activa o todo el documento. */
  noteIds: NoteId[];
  /** `document` permite proponer notas nuevas (resumen general, conclusiones…). */
  scope: "note" | "document";
  /** Conversación previa con el agente. */
  messages: ChatMessage[];
  config: AIConfig;
  signal?: AbortSignal;
}

/**
 * Cambio propuesto por el agente. Nunca se aplica solo: el investigador lo
 * revisa como diferencia y decide. `noteId: null` propone una nota nueva.
 */
export interface NoteEdit {
  noteId: NoteId | null;
  title: string;
  /** Contenido al proponer el cambio; si la nota cambió después, hay conflicto. */
  before: string;
  after: string;
  summary: string;
}

export type AgentEvent =
  | { type: "text"; delta: string }
  | { type: "edit"; edit: NoteEdit };

/** Chat en streaming. Las citas se escriben como `[n](#fuente-n)`. */
export interface AIClient {
  stream(request: ChatRequest): AsyncIterable<ChatEvent>;
  /** Agente de edición: explica lo que hace y propone cambios sobre las notas. */
  edit(request: AgentRequest): AsyncIterable<AgentEvent>;
}

export interface Services {
  vault: VaultRepository;
  references: ReferenceRepository;
  semanticSearch: SemanticSearch;
  ai: AIClient;
}
