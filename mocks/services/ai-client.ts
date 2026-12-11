import type { AIClient, ChatRequest, SemanticSearch, VaultRepository } from "@/lib/services/types";
import type { Note, SearchHit } from "@/lib/types";
import { buildLinks, findUnlinkedMentions, toPlainText } from "@/lib/vault/links";
import { createMockAgent } from "./ai-agent";

const cite = (n: number) => `[${n}](#fuente-${n})`;

const sentences = (text: string, count: number) =>
  (toPlainText(text).match(/[^.!?]+[.!?]+(?=\s|$)/g) ?? [toPlainText(text)])
    .slice(0, count)
    .map((sentence) => sentence.trim());

const asHit = (note: Note, score = 1): SearchHit => ({
  noteId: note.id,
  title: note.title,
  snippet: sentences(note.content, 1)[0] ?? "",
  score,
});

interface Answer {
  sources: SearchHit[];
  text: string;
}

function answerQuestion(sources: SearchHit[]): Answer {
  if (sources.length === 0) {
    return {
      sources,
      text: "No encontré notas relacionadas con esa pregunta. Prueba con otros términos o crea una nota sobre el tema.",
    };
  }
  const findings = sources.map((s, i) => `- **${s.title}:** ${sentences(s.snippet, 2).join(" ")} ${cite(i + 1)}`);
  const rows = sources.map((s, i) => `| ${s.title} ${cite(i + 1)} | ${Math.round(s.score * 100)} % |`);
  return {
    sources,
    text: [
      `Encontré **${sources.length} notas** relacionadas en tu bóveda.`,
      findings.join("\n"),
      "### Relevancia",
      ["| Nota | Similitud |", "| --- | --- |", ...rows].join("\n"),
      `Para profundizar, empieza por *${sources[0].title}* ${cite(1)}.`,
    ].join("\n\n"),
  };
}

function summarize(note: Note): Answer {
  const equation = /\$\$\n?([\s\S]*?)\n?\$\$/.exec(note.content)?.[1];
  const headings = [...note.content.matchAll(/^## (.+)$/gm)].map((m) => `- ${m[1]}`);
  return {
    sources: [asHit(note)],
    text: [
      `### Resumen de «${note.title}»`,
      `${sentences(note.content, 2).join(" ")} ${cite(1)}`,
      headings.length > 0 && `**Secciones:**\n\n${headings.join("\n")}`,
      equation && `**Ecuación principal:**\n\n$$\n${equation.trim()}\n$$`,
    ]
      .filter(Boolean)
      .join("\n\n"),
  };
}

function questions(note: Note, related: Note[]): Answer {
  const others = related.slice(0, 3);
  return {
    sources: [note, ...others].map((item) => asHit(item)),
    text: [
      `### Preguntas sobre «${note.title}»`,
      [
        `1. ¿Qué evidencia respalda la idea principal de la nota? ${cite(1)}`,
        `2. ¿En qué condiciones dejaría de cumplirse? ${cite(1)}`,
        ...others.map((o, i) => `${i + 3}. ¿Cómo se relaciona con *${o.title}*? ${cite(i + 2)}`),
      ].join("\n"),
    ].join("\n\n"),
  };
}

function suggestLinks(note: Note, notes: Note[], similar: SearchHit[]): Answer {
  const linked = new Set(buildLinks(notes).filter((l) => l.source === note.id).map((l) => l.target));
  const mentioned = notes.filter(
    (other) => other.id !== note.id && findUnlinkedMentions(other, [note]).length > 0,
  );
  const sources = [
    ...mentioned.map((item) => asHit(item)),
    ...similar.filter((hit) => !mentioned.some((item) => item.id === hit.noteId)),
  ]
    .filter((hit) => hit.noteId !== note.id && !linked.has(hit.noteId))
    .slice(0, 4);
  return {
    sources,
    text:
      sources.length === 0
        ? `«${note.title}» ya enlaza con todas las notas afines que encontré.`
        : [
            `### Enlaces sugeridos para «${note.title}»`,
            sources.map((s, i) => `- \`[[${s.title}]]\` ${cite(i + 1)}`).join("\n"),
          ].join("\n\n"),
  };
}

export function createMockAIClient(vault: VaultRepository, search: SemanticSearch): AIClient {
  async function compose({ action, noteId, messages, signal, config }: ChatRequest): Promise<Answer> {
    const { notes } = await vault.load();
    const note = notes.find((item) => item.id === noteId);
    if (action === "ask" || !note) {
      return answerQuestion(await search.search(messages.at(-1)?.content ?? "", { limit: config.model === "Lectura rápida" ? 1 : 4, signal }));
    }
    if (action === "summarize") return summarize(note);
    const similar = await search.search(`${note.title} ${toPlainText(note.content)}`, { limit: 8, signal });
    if (action === "suggest-links") return suggestLinks(note, notes, similar);
    const related = similar.flatMap((hit) => notes.filter((n) => n.id === hit.noteId && n.id !== note.id));
    return questions(note, related);
  }

  return {
    edit: createMockAgent(vault, search),
    async *stream(request) {
      const { sources, text } = await compose(request);
      yield { type: "sources", sources };
      for (const delta of text.match(/\s*\S+/g) ?? []) {
        await new Promise((resolve) => setTimeout(resolve, 22));
        if (request.signal?.aborted) return;
        yield { type: "text", delta };
      }
    },
  };
}
