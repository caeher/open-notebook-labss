import type { SemanticSearch, VaultRepository } from "@/lib/services/types";
import type { Note, SearchHit } from "@/lib/types";
import { toPlainText } from "@/lib/vault/links";

/** Grupos de términos afines: imitan la cercanía que daría un embedding real. */
const CONCEPTS = [
  ["sombra", "dosel", "sotobosque", "irradiancia", "luz", "sol"],
  ["estres", "fotoinhibicion", "dano", "exceso", "npq"],
  ["fluorescencia", "clorofila", "fotosistema", "psii", "pigmento"],
  ["estoma", "conductancia", "agua", "vapor", "sequia"],
  ["asimilacion", "carbono", "co2", "fotosintesis", "rubisco"],
  ["cafeina", "clorogenico", "quimica", "compuesto", "fenol", "grano"],
  ["codigo", "python", "analisis", "estadistica", "datos", "modelo"],
];
const STOPWORDS = new Set(
  "a al como con cual cuales de del el en entre es esta la las lo los mas me para por que se sin sobre su sus un una y o hay".split(" "),
);

const tokenize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 1 && !STOPWORDS.has(word))
    .map((word) => (word.length > 4 ? word.replace(/(es|s)$/, "") : word));

function embed(text: string): Map<string, number> {
  const vector = new Map<string, number>();
  const add = (key: string, weight: number) => vector.set(key, (vector.get(key) ?? 0) + weight);
  for (const token of tokenize(text)) {
    add(token, 1);
    CONCEPTS.forEach((terms, i) => {
      if (terms.some((term) => token.startsWith(term.slice(0, 6)))) add(`#${i}`, 1.2);
    });
  }
  for (const [key, value] of vector) vector.set(key, 1 + Math.log(value));
  return vector;
}

function cosine(a: Map<string, number>, b: Map<string, number>) {
  const norm = (v: Map<string, number>) => Math.hypot(...v.values());
  let dot = 0;
  for (const [key, value] of a) dot += value * (b.get(key) ?? 0);
  return dot === 0 ? 0 : dot / (norm(a) * norm(b));
}

const chunk = (note: Note) =>
  note.content
    .split(/\n(?=#{1,3} )|\n{2,}/)
    .map(toPlainText)
    .filter((text) => text.length > 30);

export const createMockSemanticSearch = (vault: VaultRepository): SemanticSearch => ({
  async search(query, { limit = 8, signal } = {}) {
    await new Promise((resolve) => setTimeout(resolve, 180));
    signal?.throwIfAborted();
    const target = embed(query);
    const { notes } = await vault.load();
    const hits = notes.flatMap<SearchHit>((note) => {
      const best = chunk(note)
        .map((snippet) => ({ snippet, score: cosine(target, embed(`${note.title} ${snippet}`)) }))
        .sort((a, b) => b.score - a.score)[0];
      // La raíz acerca la escala a la de un modelo de embeddings.
      return best && best.score > 0.04
        ? [{ noteId: note.id, title: note.title, snippet: best.snippet, score: Math.sqrt(best.score) }]
        : [];
    });
    return hits.sort((a, b) => b.score - a.score).slice(0, limit);
  },
});
