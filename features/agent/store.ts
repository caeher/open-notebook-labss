import { toast } from "sonner";
import { create } from "zustand";
import { useVaultStore } from "@/features/vault/store";
import { useWorkspaceStore } from "@/features/workspace/store";
import { services } from "@/lib/services";
import type { AgentRequest, AIConfig, NoteEdit } from "@/lib/services/types";
import type { NoteId, VaultId } from "@/lib/types";

export type ProposalStatus = "pending" | "applied" | "discarded" | "conflict";

export interface Proposal extends NoteEdit {
  id: string;
  status: ProposalStatus;
  /** Nota creada al aplicar una propuesta de nota nueva (para poder deshacerla). */
  createdId?: NoteId;
}

export interface AgentTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  /** Sobre qué trabajó el agente: «Fotoinhibición» o «Documento completo». */
  target?: string;
  proposals: Proposal[];
  error?: boolean;
}

export interface AgentTarget {
  scope: AgentRequest["scope"];
  noteIds: NoteId[];
  label: string;
}

type Status = "idle" | "submitted" | "streaming";

interface AgentState {
  /** Investigación de la conversación: al cambiar de investigación empieza otra. */
  vaultId: VaultId | null;
  turns: AgentTurn[];
  status: Status;
  send: (instruction: string, target: AgentTarget, config: AIConfig) => Promise<void>;
  stop: () => void;
  reset: () => void;
  apply: (turnId: string, proposalId: string, force?: boolean) => Promise<void>;
  discard: (turnId: string, proposalId: string) => void;
  undo: (turnId: string, proposalId: string) => Promise<void>;
}

let controller: AbortController | null = null;

/**
 * Conversación con el agente de edición. Vive fuera del panel para que no se
 * pierda al cambiar de pestaña en el inspector o cerrar el cajón en móvil.
 */
export const useAgentStore = create<AgentState>()((set, get) => {
  const patchTurn = (id: string, change: (turn: AgentTurn) => AgentTurn) =>
    set((state) => ({ turns: state.turns.map((turn) => (turn.id === id ? change(turn) : turn)) }));
  const patchProposal = (turnId: string, proposalId: string, patch: Partial<Proposal>) =>
    patchTurn(turnId, (turn) => ({
      ...turn,
      proposals: turn.proposals.map((proposal) => (proposal.id === proposalId ? { ...proposal, ...patch } : proposal)),
    }));
  const find = (turnId: string, proposalId: string) =>
    get().turns.find((turn) => turn.id === turnId)?.proposals.find((proposal) => proposal.id === proposalId);

  return {
    vaultId: null,
    turns: [],
    status: "idle",

    async send(instruction, target, config) {
      controller?.abort();
      const abort = (controller = new AbortController());
      const vaultId = useVaultStore.getState().activeVaultId;
      const previous = get().vaultId === vaultId ? get().turns : [];
      const user: AgentTurn = { id: crypto.randomUUID(), role: "user", content: instruction, target: target.label, proposals: [] };
      const reply: AgentTurn = { id: crypto.randomUUID(), role: "assistant", content: "", proposals: [] };
      const messages = [...previous, user].map(({ role, content }) => ({ role, content }));
      set({ vaultId, turns: [...previous, user, reply], status: "submitted" });
      try {
        for await (const event of services.ai.edit({ instruction, ...target, messages, config, signal: abort.signal })) {
          if (event.type === "text") {
            set({ status: "streaming" });
            patchTurn(reply.id, (turn) => ({ ...turn, content: turn.content + event.delta }));
          } else {
            const proposal: Proposal = { ...event.edit, id: crypto.randomUUID(), status: "pending" };
            patchTurn(reply.id, (turn) => ({ ...turn, proposals: [...turn.proposals, proposal] }));
          }
        }
      } catch {
        if (!abort.signal.aborted) patchTurn(reply.id, (turn) => ({ ...turn, error: true }));
      } finally {
        if (controller === abort) set({ status: "idle" });
      }
    },
    stop() {
      controller?.abort();
      set({ status: "idle" });
    },
    reset() {
      get().stop();
      set({ turns: [] });
    },

    async apply(turnId, proposalId, force = false) {
      const proposal = find(turnId, proposalId);
      if (!proposal) return;
      const vault = useVaultStore.getState();
      if (proposal.noteId === null) {
        const note = await vault.createNote({ title: proposal.title, content: proposal.after });
        if (!note) return;
        patchProposal(turnId, proposalId, { status: "applied", createdId: note.id });
        toast.success(`Nota «${note.title}» creada`, {
          action: { label: "Abrir", onClick: () => useWorkspaceStore.getState().openNote(note.id) },
        });
        return;
      }
      const note = vault.notes.find((item) => item.id === proposal.noteId);
      if (!note) {
        toast.error("La nota ya no existe");
        patchProposal(turnId, proposalId, { status: "discarded" });
        return;
      }
      // Si la nota cambió desde la propuesta, aplicarla borraría lo escrito después.
      if (!force && note.content !== proposal.before) {
        patchProposal(turnId, proposalId, { status: "conflict" });
        return;
      }
      await vault.updateNote(note.id, { content: proposal.after });
      patchProposal(turnId, proposalId, { status: "applied" });
    },
    discard: (turnId, proposalId) => patchProposal(turnId, proposalId, { status: "discarded" }),
    async undo(turnId, proposalId) {
      const proposal = find(turnId, proposalId);
      if (!proposal || proposal.status !== "applied") return;
      const vault = useVaultStore.getState();
      if (proposal.createdId) {
        await vault.deleteNote(proposal.createdId);
        patchProposal(turnId, proposalId, { status: "pending", createdId: undefined });
        return;
      }
      const note = vault.notes.find((item) => item.id === proposal.noteId);
      if (!note || note.content !== proposal.after) {
        toast.error("No se puede deshacer: la nota cambió después de aplicar el cambio");
        return;
      }
      await vault.updateNote(note.id, { content: proposal.before });
      patchProposal(turnId, proposalId, { status: "pending" });
    },
  };
});
