import type { VaultCatalog, VaultRepository } from "@/lib/services/types";
import type { Folder, Note, VaultId, VaultInfo, VaultSnapshot } from "@/lib/types";
import { buildLinks, countTags } from "@/lib/vault/links";
import { createEmptyVault, createSampleVault } from "@/mocks/vault";
import { createStorage } from "./storage";

/** La investigación de ejemplo conserva la clave que usaba la bóveda única. */
const SAMPLE_ID: VaultId = "cafe-bajo-sombra";
const SAMPLE_NAME = "Café bajo sombra";

const catalog = createStorage<VaultCatalog>("open-notebook-labs:vaults:v1", () => ({
  vaults: [{ id: SAMPLE_ID, name: SAMPLE_NAME, createdAt: new Date().toISOString() }],
  activeId: SAMPLE_ID,
}), (value) => Array.isArray(value.vaults) && value.vaults.some(vault => vault.id === value.activeId));

const vaultStorages = new Map<VaultId, ReturnType<typeof createStorage<VaultSnapshot>>>();

function storageFor(id: VaultId) {
  let storage = vaultStorages.get(id);
  if (!storage) {
    const key = id === SAMPLE_ID ? "open-notebook-labs:vault:v1" : `open-notebook-labs:vault:v1:${id}`;
    const name = catalog.read().vaults.find((vault) => vault.id === id)?.name ?? "Investigación";
    storage = createStorage<VaultSnapshot>(key, () => (id === SAMPLE_ID ? createSampleVault() : createEmptyVault(name)),
      (value) => Array.isArray(value.folders) && Array.isArray(value.notes) && value.notes.every(note => typeof note.title === "string" && typeof note.content === "string" && Array.isArray(note.tags)));
    vaultStorages.set(id, storage);
  }
  return storage;
}

const current = () => storageFor(catalog.read().activeId);

function replace<T extends { id: string }>(items: T[], id: string, patch: Partial<T>): [T[], T] {
  const found = items.find((item) => item.id === id);
  if (!found) throw new Error(`No existe el elemento ${id}`);
  const next = { ...found, ...patch };
  return [items.map((item) => (item.id === id ? next : item)), next];
}

export const mockVaultRepository: VaultRepository = {
  async listVaults() {
    return catalog.read();
  },
  async createVault(name) {
    const vault: VaultInfo = { id: crypto.randomUUID(), name, createdAt: new Date().toISOString() };
    const state = catalog.read();
    catalog.save({ ...state, vaults: [...state.vaults, vault] });
    storageFor(vault.id).save(createEmptyVault(name));
    return vault;
  },
  async renameVault(id, name) {
    const state = catalog.read();
    const [vaults, vault] = replace<VaultInfo>(state.vaults, id, { name });
    catalog.save({ ...state, vaults });
    return vault;
  },
  async deleteVault(id) {
    const state = catalog.read();
    const vaults = state.vaults.filter((vault) => vault.id !== id);
    if (vaults.length === 0) throw new Error("Debe quedar al menos una investigación");
    catalog.save({ vaults, activeId: state.activeId === id ? vaults[0].id : state.activeId });
    storageFor(id).remove();
    vaultStorages.delete(id);
  },
  async selectVault(id) {
    const state = catalog.read();
    if (!state.vaults.some((vault) => vault.id === id)) throw new Error(`No existe la investigación ${id}`);
    catalog.save({ ...state, activeId: id });
  },
  async load() {
    return current().read();
  },
  async createNote(draft) {
    const now = new Date().toISOString();
    const note: Note = {
      content: "",
      tags: [],
      properties: {},
      ...draft,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    const storage = current();
    const vault = storage.read();
    storage.save({ ...vault, notes: [...vault.notes, note] });
    return note;
  },
  async updateNote(id, patch) {
    const storage = current();
    const vault = storage.read();
    const [notes, note] = replace<Note>(vault.notes, id, {
      ...patch,
      updatedAt: new Date().toISOString(),
    });
    storage.save({ ...vault, notes });
    return note;
  },
  async deleteNote(id) {
    const storage = current();
    const vault = storage.read();
    storage.save({ ...vault, notes: vault.notes.filter((note) => note.id !== id) });
  },
  async createFolder(name, parentId) {
    const folder: Folder = { id: crypto.randomUUID(), name, parentId };
    const storage = current();
    const vault = storage.read();
    storage.save({ ...vault, folders: [...vault.folders, folder] });
    return folder;
  },
  async updateFolder(id, patch) {
    const storage = current();
    const vault = storage.read();
    const [folders, folder] = replace<Folder>(vault.folders, id, patch);
    storage.save({ ...vault, folders });
    return folder;
  },
  async deleteFolder(id) {
    const storage = current();
    const vault = storage.read();
    const removed = new Set([id]);
    // Las carpetas anidadas pueden aparecer en cualquier orden.
    for (let size = 0; size !== removed.size; ) {
      size = removed.size;
      for (const f of vault.folders) if (f.parentId && removed.has(f.parentId)) removed.add(f.id);
    }
    storage.save({
      folders: vault.folders.filter((f) => !removed.has(f.id)),
      notes: vault.notes.filter((n) => !n.folderId || !removed.has(n.folderId)),
    });
  },
  async listLinks() {
    return buildLinks(current().read().notes);
  },
  async listTags() {
    return countTags(current().read().notes);
  },
  async reset() {
    return current().reset();
  },
};
