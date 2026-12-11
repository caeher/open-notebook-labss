import type { Note } from "@/lib/types";
import { toPlainText } from "@/lib/vault/links";

export interface TextMatch {
  note: Note;
  snippet: string;
  count: number;
}

const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/**
 * Busca términos en título y contenido. `#etiqueta` filtra por etiqueta.
 * Todas las palabras deben aparecer, sin distinguir tildes.
 */
export function searchNotes(notes: Note[], query: string): TextMatch[] {
  const words = query.trim().split(/\s+/).filter(Boolean);
  const tags = words.filter((w) => w.startsWith("#") && w.length > 1).map((w) => fold(w.slice(1)));
  const terms = words.filter((w) => !w.startsWith("#")).map(fold);
  if (tags.length === 0 && terms.length === 0) return [];

  return notes
    .flatMap((note) => {
      if (!tags.every((tag) => note.tags.some((t) => fold(t) === tag))) return [];
      const text = toPlainText(note.content);
      const haystack = fold(`${note.title} ${text}`);
      if (!terms.every((term) => haystack.includes(term))) return [];
      const count = terms.reduce((sum, term) => sum + haystack.split(term).length - 1, 0);
      const at = terms.length > 0 ? fold(text).indexOf(terms[0]) : 0;
      const start = Math.max(0, at - 50);
      const snippet = `${start > 0 ? "…" : ""}${text.slice(start, start + 180)}${start + 180 < text.length ? "…" : ""}`;
      return [{ note, snippet, count }];
    })
    .sort((a, b) => b.count - a.count || a.note.title.localeCompare(b.note.title, "es"));
}
