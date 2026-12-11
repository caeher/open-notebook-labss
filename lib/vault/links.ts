import type { Note, NoteId, NoteLink, TagCount } from "@/lib/types";

const WIKILINK = /\[\[([^\]|#\n]+)(?:#[^\]|\n]+)?(?:\|([^\]\n]+))?\]\]/g;

export const normalizeTitle = (title: string) => title.trim().toLocaleLowerCase("es");

/** Quita los bloques de código para no detectar enlaces dentro de ellos. */
const withoutCode = (markdown: string) =>
  markdown.replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");

export function extractWikilinks(markdown: string): string[] {
  return [...withoutCode(markdown).matchAll(WIKILINK)].map((m) => m[1].trim());
}

export function indexByTitle(notes: Note[]): Map<string, Note> {
  return new Map(notes.map((note) => [normalizeTitle(note.title), note]));
}

export function buildLinks(notes: Note[]): NoteLink[] {
  const byTitle = indexByTitle(notes);
  return notes.flatMap((note) => {
    const targets = new Set<NoteId>();
    for (const title of extractWikilinks(note.content)) {
      const target = byTitle.get(normalizeTitle(title));
      if (target && target.id !== note.id) targets.add(target.id);
    }
    return [...targets].map((target) => ({ source: note.id, target }));
  });
}

export function countTags(notes: Note[]): TagCount[] {
  const counts = new Map<string, number>();
  for (const tag of notes.flatMap((note) => note.tags)) {
    counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "es"));
}

/** Actualiza los wikilinks cuando una nota cambia de título. */
export function renameWikilinks(markdown: string, from: string, to: string): string {
  return markdown.split(/(```[\s\S]*?```|`[^`\n]*`)/g).map((part, index) =>
    index % 2 ? part : part.replace(WIKILINK, (match, title: string) =>
      normalizeTitle(title) === normalizeTitle(from) ? match.replace(title, () => to) : match),
  ).join("");
}

export interface Mention {
  note: Note;
  context: string;
}

/** Recorta alrededor de la coincidencia sin partir un wikilink por la mitad. */
const contextAround = (text: string, index: number, length: number) => {
  let start = Math.max(0, index - 60);
  let end = Math.min(text.length, index + length + 80);
  for (const link of text.matchAll(WIKILINK)) {
    const from = link.index;
    const to = from + link[0].length;
    if (start > from && start < to) start = from;
    if (end > from && end < to) end = to;
  }
  return `${start > 0 ? "…" : ""}${text.slice(start, end).trim()}${end < text.length ? "…" : ""}`;
};

export function findBacklinks(target: Note, notes: Note[]): Mention[] {
  const wanted = normalizeTitle(target.title);
  return notes.flatMap((note) => {
    if (note.id === target.id) return [];
    const match = [...withoutCode(note.content).matchAll(WIKILINK)].find(
      (m) => normalizeTitle(m[1]) === wanted,
    );
    if (!match) return [];
    const plain = withoutCode(note.content);
    return [{ note, context: toPlainText(contextAround(plain, match.index, match[0].length)) }];
  });
}

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function findUnlinkedMentions(target: Note, notes: Note[]): Mention[] {
  const pattern = new RegExp(
    `(?<![\\p{L}\\p{N}])${escapeRegExp(target.title)}(?![\\p{L}\\p{N}])`,
    "iu",
  );
  return notes.flatMap((note) => {
    if (note.id === target.id) return [];
    const text = withoutCode(note.content).replace(WIKILINK, (m) => " ".repeat(m.length));
    const match = pattern.exec(text);
    return match
      ? [{ note, context: toPlainText(contextAround(text, match.index, match[0].length)) }]
      : [];
  });
}

/** Enlaza la primera mención sin enlazar de `title`. */
export function linkFirstMention(markdown: string, title: string): string {
  const pattern = new RegExp(
    `\`\`\`[\\s\\S]*?\`\`\`|\`[^\`\\n]*\`|\\[\\[[^\\]]*\\]\\]|(?<![\\p{L}\\p{N}])(${escapeRegExp(title)})(?![\\p{L}\\p{N}])`,
    "giu",
  );
  let done = false;
  return markdown.replace(pattern, (match, mention?: string) => {
    if (done || !mention) return match;
    done = true;
    return mention === title ? `[[${title}]]` : `[[${title}|${mention}]]`;
  });
}

export function toPlainText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(WIKILINK, (_, title: string, alias?: string) => alias ?? title)
    .replace(/\[@([^\]]+)\]/g, "")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s*\|?[\s:|-]+\|?\s*$/gm, " ")
    .replace(/^#{1,6}\s+|^\s*>\s?|^\s*[-*+]\s+(\[[ x]\]\s+)?/gm, "")
    .replace(/[*_`~|]|==|\$\$?/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
