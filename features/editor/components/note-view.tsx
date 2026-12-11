import { EditorContent } from "@tiptap/react";
import { useEffect, type CSSProperties } from "react";
import { TagBadge } from "@/components/common/tag-badge";
import { useSettingsStore, WIDTH_OPTIONS } from "@/features/settings/store";
import type { NoteMode } from "@/features/workspace/layout";
import type { Note } from "@/lib/types";
import { useEditorStore } from "../store";
import { useNoteEditor } from "../use-note-editor";
import { Bibliography } from "./bibliography";
import { EditorToolbar } from "./editor-toolbar";
import { NoteTitle } from "./note-title";

interface NoteViewProps {
  note: Note;
  mode: NoteMode;
  paneId: string;
}

/** Ancho, fuente y tamaño del editor elegidos en Ajustes. */
export function useEditorStyle(): CSSProperties {
  const { font, width, fontSize } = useSettingsStore();
  return {
    "--editor-font": `var(--font-${font})`,
    "--editor-width": WIDTH_OPTIONS.find((option) => option.value === width)?.size,
    "--editor-size": `${fontSize}px`,
  } as CSSProperties;
}

/**
 * Edición y lectura comparten editor, así las dos vistas se ven igual.
 * Se monta con key={note.id}: cada nota tiene su propia instancia.
 */
export function NoteView({ note, mode, paneId }: NoteViewProps) {
  const editable = mode === "edit";
  const register = useEditorStore((state) => state.register);
  const editor = useNoteEditor(note, editable);
  const style = useEditorStyle();

  useEffect(() => (editor ? register(paneId, { editor, noteId: note.id }) : undefined), [editor, paneId, note.id, register]);

  return (
    <div data-note-view className="flex h-full min-h-0 flex-col" style={style}>
      {editor && editable && <EditorToolbar editor={editor} />}
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
        <article className="mx-auto w-full max-w-(--editor-width) px-6 pt-8 pb-32 font-[family-name:var(--editor-font)] text-(length:--editor-size) sm:px-10">
          <NoteTitle key={`${note.id}:${note.title}`} note={note} editable={editable} />
          {note.tags.length > 0 && (
            <div className="mb-6 flex flex-wrap gap-1.5 font-sans">
              {note.tags.map((tag) => (
                <TagBadge key={tag} tag={tag} />
              ))}
            </div>
          )}
          <EditorContent editor={editor} />
          {editor && <Bibliography editor={editor} />}
        </article>
      </div>
    </div>
  );
}
