import type { ReferenceRepository } from "@/lib/services/types";
import type { Reference } from "@/lib/types";
import { sampleReferences } from "@/mocks/references";
import { createStorage } from "./storage";

const storage = createStorage<Reference[]>("open-notebook-labs:references:v1", () => sampleReferences, Array.isArray);

export const mockReferenceRepository: ReferenceRepository = {
  async list() {
    return storage.read();
  },
  async save(references) {
    const merged = new Map(storage.read().map((item) => [item.id, item]));
    for (const reference of references) merged.set(reference.id, reference);
    return storage.save([...merged.values()]);
  },
  async remove(id) {
    storage.save(storage.read().filter((item) => item.id !== id));
  },
};
