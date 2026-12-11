import { useState } from "react";
import { useVaultStore } from "@/features/vault/store";
import type { Note } from "@/lib/types";

/** Título editable. Se monta con `key={note.title}` para reflejar cambios externos. */
export function NoteTitle({ note, editable }: { note: Note; editable: boolean }) {
  const renameNote = useVaultStore((state) => state.renameNote);
  const [title, setTitle] = useState(note.title);
  const className = "mb-4 w-full text-[1.9em] leading-tight font-semibold tracking-display";
  if (!editable) return <h1 className={className}>{note.title}</h1>;

  const commit = async () => {
    if (!(await renameNote(note.id, title))) setTitle(note.title);
  };
  return (
    <textarea
      aria-label="Título de la nota"
      rows={1}
      className={`${className} field-sizing-content resize-none rounded-sm bg-transparent outline-none`}
      value={title}
      onChange={(event) => setTitle(event.target.value.replace(/\n/g, " "))}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          event.currentTarget.blur();
        }
      }}
    />
  );
}
