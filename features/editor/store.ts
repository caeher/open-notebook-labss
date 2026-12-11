import type { Editor } from "@tiptap/core";
import { toast } from "sonner";
import { create } from "zustand";
import { useVaultStore } from "@/features/vault/store";
import { useWorkspaceStore } from "@/features/workspace/store";
import type { NoteId } from "@/lib/types";

interface MountedEditor {
  editor: Editor;
  noteId: NoteId;
}

interface EditorState {
  /** Editores montados, por id de panel. */
  mounted: Record<string, MountedEditor>;
  lastNoteId: NoteId | null;
  register: (paneId: string, entry: MountedEditor) => () => void;
}

/** Da acceso al editor activo desde la barra de estado, el esquema o las referencias. */
export const useEditorStore = create<EditorState>()((set) => ({
  mounted: {},
  lastNoteId: null,
  register: (paneId, entry) => {
    set((state) => ({ mounted: { ...state.mounted, [paneId]: entry }, lastNoteId: entry.noteId }));
    return () =>
      set((state) => {
        if (state.mounted[paneId]?.editor !== entry.editor) return state;
        const mounted = { ...state.mounted };
        delete mounted[paneId];
        return { mounted };
      });
  },
}));

export function useActiveEditor(): Editor | null {
  const paneId = useWorkspaceStore((state) => state.activePaneId);
  return useEditorStore((state) => state.mounted[paneId]?.editor ?? null);
}

/** Inserta en el cursor si la última nota está abierta; si no, al final de su texto. */
export function insertCitation(key: string) {
  const { mounted, lastNoteId } = useEditorStore.getState();
  const { notes, updateNote } = useVaultStore.getState();
  const note = notes.find((item) => item.id === lastNoteId);
  if (!note) {
    toast.info("Abre primero la nota donde quieres citar");
    return;
  }
  const open = Object.values(mounted).find((entry) => entry.noteId === note.id && entry.editor.isEditable);
  if (open) open.editor.chain().insertContent({ type: "citation", attrs: { key } }).run();
  else void updateNote(note.id, { content: `${note.content} [@${key}]`.trimStart() });
  toast.success(`Cita añadida en «${note.title}»`, {
    action: { label: "Abrir", onClick: () => useWorkspaceStore.getState().openNote(note.id) },
  });
}
