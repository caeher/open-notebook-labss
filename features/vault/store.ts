import { useMemo } from "react";
import { toast } from "sonner";
import { create } from "zustand";
import { services } from "@/lib/services";
import type { NoteDraft, NotePatch } from "@/lib/services/types";
import type { Folder, FolderId, Note, NoteId, Reference, VaultId, VaultInfo } from "@/lib/types";
import { buildLinks, countTags, extractWikilinks, normalizeTitle, renameWikilinks } from "@/lib/vault/links";

type SyncStatus = "loading" | "synced" | "saving" | "error";

interface VaultState {
  /** Investigaciones disponibles; cada una es una bóveda independiente. */
  vaults: VaultInfo[];
  activeVaultId: VaultId | null;
  notes: Note[];
  folders: Folder[];
  references: Reference[];
  sync: SyncStatus;
  load: () => Promise<void>;
  reset: () => Promise<void>;
  switchVault: (id: VaultId) => Promise<void>;
  createVault: (name: string) => Promise<VaultInfo | undefined>;
  renameVault: (id: VaultId, name: string) => Promise<void>;
  deleteVault: (id: VaultId) => Promise<void>;
  createNote: (draft?: Partial<NoteDraft>) => Promise<Note | undefined>;
  updateNote: (id: NoteId, patch: NotePatch) => Promise<void>;
  renameNote: (id: NoteId, title: string) => Promise<boolean>;
  deleteNote: (id: NoteId) => Promise<void>;
  createFolder: (name: string, parentId: FolderId | null) => Promise<Folder | undefined>;
  renameFolder: (id: FolderId, name: string) => Promise<void>;
  moveFolder: (id: FolderId, parentId: FolderId | null) => Promise<void>;
  deleteFolder: (id: FolderId) => Promise<void>;
  saveReferences: (references: Reference[]) => Promise<void>;
  removeReference: (id: string) => Promise<void>;
}

const patchById = <T extends { id: string }>(items: T[], id: string, patch: Partial<T>) =>
  items.map((item) => (item.id === id ? { ...item, ...patch } : item));

export function isInsideFolder(folders: Folder[], id: FolderId | null, ancestor: FolderId): boolean {
  for (let current = id; current; ) {
    if (current === ancestor) return true;
    current = folders.find((folder) => folder.id === current)?.parentId ?? null;
  }
  return false;
}

export const useVaultStore = create<VaultState>()((set, get) => {
  let pending = 0;

  /** Ejecuta una escritura y refleja su estado en la barra inferior. */
  async function write<T>(task: () => Promise<T>): Promise<T | undefined> {
    pending += 1;
    set({ sync: "saving" });
    let failed = false;
    try {
      return await task();
    } catch (error) {
      failed = true;
      toast.error("No se pudo guardar el cambio", {
        description: error instanceof Error ? error.message : undefined,
      });
    } finally {
      pending -= 1;
      if (failed) set({ sync: "error" });
      else if (pending === 0) set({ sync: "synced" });
    }
  }

  const uniqueTitle = (base: string) => {
    const taken = new Set(get().notes.map((note) => normalizeTitle(note.title)));
    if (!taken.has(normalizeTitle(base))) return base;
    let n = 2;
    while (taken.has(normalizeTitle(`${base} ${n}`))) n += 1;
    return `${base} ${n}`;
  };

  /** Carga la investigación activa; marca «cargando» para que nadie lea notas a medias. */
  async function loadActive() {
    set({ sync: "loading", notes: [], folders: [] });
    try {
      const vault = await services.vault.load();
      set({ ...vault, sync: "synced" });
    } catch {
      set({ sync: "error" });
    }
  }

  return {
    vaults: [],
    activeVaultId: null,
    notes: [],
    folders: [],
    references: [],
    sync: "loading",

    async load() {
      try {
        const [catalog, vault, references] = await Promise.all([
          services.vault.listVaults(),
          services.vault.load(),
          services.references.list(),
        ]);
        set({ ...vault, vaults: catalog.vaults, activeVaultId: catalog.activeId, references, sync: "synced" });
      } catch {
        set({ sync: "error" });
      }
    },
    async switchVault(id) {
      if (id === get().activeVaultId) return;
      const selected = await write(() => services.vault.selectVault(id).then(() => true));
      if (!selected) return;
      set({ activeVaultId: id });
      await loadActive();
    },
    async createVault(rawName) {
      const name = rawName.trim();
      if (!name) return;
      if (get().vaults.some((vault) => normalizeTitle(vault.name) === normalizeTitle(name))) {
        toast.error("Ya existe una investigación con ese nombre");
        return;
      }
      const vault = await write(() => services.vault.createVault(name));
      if (!vault) return;
      set((state) => ({ vaults: [...state.vaults, vault] }));
      await get().switchVault(vault.id);
      return vault;
    },
    async renameVault(id, rawName) {
      const name = rawName.trim();
      if (!name) return;
      set((state) => ({ vaults: patchById(state.vaults, id, { name }) }));
      await write(() => services.vault.renameVault(id, name));
    },
    async deleteVault(id) {
      if (get().vaults.length <= 1) return;
      const wasActive = get().activeVaultId === id;
      const done = await write(() => services.vault.deleteVault(id).then(() => true));
      if (!done) return;
      const catalog = await services.vault.listVaults();
      set({ vaults: catalog.vaults, activeVaultId: catalog.activeId });
      if (wasActive) await loadActive();
    },
    async reset() {
      const vault = await write(() => services.vault.reset());
      if (vault) set(vault);
    },

    async createNote({ title = "Nota sin título", folderId = null, ...rest } = {}) {
      const note = await write(() =>
        services.vault.createNote({ ...rest, folderId, title: uniqueTitle(title.trim()) }),
      );
      if (note) set((state) => ({ notes: [...state.notes, note] }));
      return note;
    },
    async updateNote(id, patch) {
      set((state) => ({
        notes: patchById(state.notes, id, { ...patch, updatedAt: new Date().toISOString() }),
      }));
      await write(() => services.vault.updateNote(id, patch));
    },
    async renameNote(id, rawTitle) {
      const title = rawTitle.trim();
      const { notes, updateNote } = get();
      const note = notes.find((item) => item.id === id);
      if (!note || !title || title === note.title) return false;
      if (/[[\]|#]/.test(title)) {
        toast.error("El título no puede contener [ ] | ni #");
        return false;
      }
      if (notes.some((n) => n.id !== id && normalizeTitle(n.title) === normalizeTitle(title))) {
        toast.error("Ya existe una nota con ese título");
        return false;
      }
      const linking = notes.filter((n) =>
        extractWikilinks(n.content).some((link) => normalizeTitle(link) === normalizeTitle(note.title)),
      );
      await updateNote(id, { title });
      for (const n of linking) {
        await updateNote(n.id, { content: renameWikilinks(n.content, note.title, title) });
      }
      if (linking.length > 0) toast.success(`Enlaces actualizados en ${linking.length} notas`);
      return true;
    },
    async deleteNote(id) {
      set((state) => ({ notes: state.notes.filter((note) => note.id !== id) }));
      await write(() => services.vault.deleteNote(id));
    },

    async createFolder(name, parentId) {
      const folder = await write(() => services.vault.createFolder(name, parentId));
      if (folder) set((state) => ({ folders: [...state.folders, folder] }));
      return folder;
    },
    async renameFolder(id, rawName) {
      const name = rawName.trim();
      if (!name) return;
      set((state) => ({ folders: patchById(state.folders, id, { name }) }));
      await write(() => services.vault.updateFolder(id, { name }));
    },
    async moveFolder(id, parentId) {
      if (isInsideFolder(get().folders, parentId, id)) return;
      set((state) => ({ folders: patchById(state.folders, id, { parentId }) }));
      await write(() => services.vault.updateFolder(id, { parentId }));
    },
    async deleteFolder(id) {
      await write(async () => {
        await services.vault.deleteFolder(id);
        set(await services.vault.load());
      });
    },

    async saveReferences(references) {
      const saved = await write(() => services.references.save(references));
      if (saved) set({ references: saved });
    },
    async removeReference(id) {
      set((state) => ({ references: state.references.filter((item) => item.id !== id) }));
      await write(() => services.references.remove(id));
    },
  };
});

export const useNote = (id: NoteId | null | undefined) =>
  useVaultStore((state) => (id ? state.notes.find((note) => note.id === id) : undefined));

export function useLinks() {
  const notes = useVaultStore((state) => state.notes);
  return useMemo(() => buildLinks(notes), [notes]);
}

export function useTags() {
  const notes = useVaultStore((state) => state.notes);
  return useMemo(() => countTags(notes), [notes]);
}
