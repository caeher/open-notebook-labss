import { useEditor } from "@tiptap/react";
import { useEffect, useRef } from "react";
import { useVaultStore } from "@/features/vault/store";
import type { Note } from "@/lib/types";
import { editorExtensions } from "./extensions";
import { normalizeMarkdown } from "./normalize-markdown";

const SAVE_DELAY = 350;

/**
 * Editor Tiptap de una nota: guarda con retardo, recoge los cambios externos
 * (otro panel, el agente, un renombrado) y guarda lo pendiente al desmontarse.
 * Se usa con key={note.id}: cada nota tiene su propia instancia.
 */
export function useNoteEditor(note: Note, editable: boolean) {
  const updateNote = useVaultStore((state) => state.updateNote);
  /** Último Markdown que este editor conoce, para distinguir cambios externos. */
  const known = useRef(note.content);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pendingSave = useRef<(() => void) | null>(null);

  const editor = useEditor(
    {
      extensions: editorExtensions,
      content: note.content,
      contentType: "markdown",
      editable,
      immediatelyRender: false,
      editorProps: {
        attributes: { class: "note-content", "aria-label": `Contenido de ${note.title}`, spellcheck: "true", lang: "es" },
      },
      onUpdate: ({ editor }) => {
        pendingSave.current = () => {
          pendingSave.current = null;
          const content = normalizeMarkdown(editor.getMarkdown());
          if (content === known.current) return;
          known.current = content;
          void updateNote(note.id, { content });
        };
        clearTimeout(timer.current);
        timer.current = setTimeout(() => pendingSave.current?.(), SAVE_DELAY);
      },
    },
    [],
  );

  // Guarda lo pendiente al cerrar la pestaña o cambiar de nota.
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      pendingSave.current?.();
    },
    [],
  );

  useEffect(() => {
    editor?.setEditable(editable, false);
  }, [editor, editable]);

  // Cambios hechos desde otro panel, el agente, un renombrado o el gestor de referencias.
  useEffect(() => {
    if (!editor || editor.isDestroyed || note.content === known.current) return;
    known.current = note.content;
    editor.commands.setContent(note.content, { contentType: "markdown", emitUpdate: false });
  }, [editor, note.content]);

  return editor;
}
