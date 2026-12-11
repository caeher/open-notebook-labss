import { createMockAIClient } from "@/mocks/services/ai-client";
import { mockReferenceRepository } from "@/mocks/services/reference-repository";
import { createMockSemanticSearch } from "@/mocks/services/semantic-search";
import { mockVaultRepository } from "@/mocks/services/vault-repository";
import type { Services } from "./types";

const semanticSearch = createMockSemanticSearch(mockVaultRepository);

/**
 * Único punto de conexión con los datos. Para usar Supabase u OpenAI,
 * sustituye aquí cada mock por otra implementación de la misma interfaz.
 */
export const services: Services = {
  vault: mockVaultRepository,
  references: mockReferenceRepository,
  semanticSearch,
  ai: createMockAIClient(mockVaultRepository, semanticSearch),
};
