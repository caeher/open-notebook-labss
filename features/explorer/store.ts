import { create } from "zustand";
import { persist } from "zustand/middleware";

interface ExplorerState {
  expanded: string[];
  renamingId: string | null;
  focusedId: string | null;
  toggle: (id: string, open?: boolean) => void;
  setRenaming: (id: string | null) => void;
  setFocused: (id: string | null) => void;
  collapseAll: () => void;
}

export const useExplorerStore = create<ExplorerState>()(
  persist(
    (set) => ({
      expanded: ["proyecto", "conceptos", "experimentos"],
      renamingId: null,
      focusedId: null,
      toggle: (id, open) =>
        set((state) => {
          const isOpen = state.expanded.includes(id);
          if (open === isOpen) return state;
          return { expanded: isOpen ? state.expanded.filter((item) => item !== id) : [...state.expanded, id] };
        }),
      setRenaming: (renamingId) => set({ renamingId }),
      setFocused: (focusedId) => set({ focusedId }),
      collapseAll: () => set({ expanded: [] }),
    }),
    { name: "open-notebook-labs:explorer", partialize: ({ expanded }) => ({ expanded }) },
  ),
);
