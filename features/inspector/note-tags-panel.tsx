import { TagsField } from "ues-ui";
import { TagBadge } from "@/components/common/tag-badge";
import { useTags, useVaultStore } from "@/features/vault/store";
import type { Note } from "@/lib/types";

export function NoteTagsPanel({ note }: { note: Note }) {
  const updateNote = useVaultStore((state) => state.updateNote);
  const all = useTags();
  const others = all.filter(({ tag }) => !note.tags.includes(tag)).slice(0, 12);
  return (
    <div className="flex flex-col gap-5">
      <TagsField
        label="Etiquetas de la nota"
        hint="Enter o coma para añadir."
        value={note.tags}
        validate={(tag) => /^[\p{L}\p{N}_/-]+$/u.test(tag)}
        onValueChange={(tags) => void updateNote(note.id, { tags: tags.map((tag) => tag.replace(/^#/, "").toLowerCase()) })}
      />
      {others.length > 0 && (
        <div>
          <p className="text-eyebrow mb-2">Otras etiquetas de la bóveda</p>
          <div className="flex flex-wrap gap-1.5">
            {others.map(({ tag, count }) => (
              <TagBadge key={tag} tag={tag} count={count} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
