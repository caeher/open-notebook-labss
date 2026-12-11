import type { AgentEvent, AgentRequest, NoteEdit, SemanticSearch, VaultRepository } from "@/lib/services/types";
import type { Note } from "@/lib/types";
import { extractWikilinks, indexByTitle, linkFirstMention, normalizeTitle, toPlainText } from "@/lib/vault/links";

/**
 * Agente de edición simulado. Reconoce unas cuantas peticiones habituales
 * (resumir, enlazar, concluir, preguntas, próximos pasos, formato) y produce
 * cambios reales sobre el Markdown. Un modelo de verdad implementaría la misma
 * interfaz devolviendo el contenido nuevo de cada nota.
 */

type IntentId = "summary" | "links" | "conclusions" | "questions" | "tasks" | "format";

const INTENTS: { id: IntentId; test: RegExp; label: string }[] = [
  { id: "summary", test: /resum|s[ií]ntesis|sintetiza|abstract/i, label: "añadir un resumen" },
  { id: "links", test: /enlaz|enlace|vincul|link|conecta/i, label: "enlazar las menciones a otras notas" },
  { id: "conclusions", test: /conclu/i, label: "redactar conclusiones" },
  { id: "questions", test: /pregunta/i, label: "proponer preguntas abiertas" },
  { id: "tasks", test: /pasos|tareas|pendiente|to-?do|plan/i, label: "listar próximos pasos" },
  { id: "format", test: /format|ortogr|tipogr|corrig|limpi|pul[ei]/i, label: "corregir el formato" },
];

const sentences = (markdown: string, count: number) =>
  (toPlainText(markdown).match(/[^.!?]+[.!?]+(?=\s|$)/g) ?? [toPlainText(markdown)])
    .map((sentence) => sentence.trim())
    .filter(Boolean)
    .slice(0, count);

interface Section {
  heading: string;
  body: string;
}

const AGENT_SECTIONS = /^(resumen|conclusiones|preguntas abiertas|próximos pasos|notas del agente)/i;

/** Secciones `##` de una nota (la introducción, sin encabezado, va primero). */
function splitSections(markdown: string): Section[] {
  const parts = markdown.split(/^## +(.+)$/m);
  const sections: Section[] = [{ heading: "", body: parts[0] }];
  for (let i = 1; i < parts.length; i += 2) sections.push({ heading: parts[i].trim(), body: parts[i + 1] ?? "" });
  return sections.filter((section) => section.heading || section.body.trim());
}

/** Sustituye la sección `## heading` si existe; si no, la añade al principio o al final. */
function upsertSection(markdown: string, heading: string, body: string, at: "start" | "end"): string {
  const block = `## ${heading}\n\n${body.trim()}\n`;
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const existing = new RegExp(`^## +${escaped}\\s*$[\\s\\S]*?(?=^## |(?![\\s\\S]))`, "mi");
  if (existing.test(markdown)) return markdown.replace(existing, `${block}\n`).trimEnd() + "\n";
  return at === "start" ? `${block}\n${markdown.trimStart()}` : `${markdown.trimEnd()}\n\n${block}`;
}

/** Aplica `fix` solo al texto corrido: deja intactos código, fórmulas, enlaces y citas. */
function outsideProtected(markdown: string, fix: (text: string) => string): string {
  const protectedPattern = /```[\s\S]*?```|`[^`\n]*`|\$\$[\s\S]*?\$\$|\$[^$\n]*\$|\[\[[^\]]*\]\]|\[@[^\]]*\]|\]\([^)]*\)/g;
  let result = "";
  let last = 0;
  for (const match of markdown.matchAll(protectedPattern)) {
    result += fix(markdown.slice(last, match.index)) + match[0];
    last = match.index + match[0].length;
  }
  return result + fix(markdown.slice(last));
}

const typography = (text: string) =>
  text
    .replace(/\.{3}/g, "…")
    .replace(/(\S) {2,}(?=\S)/g, "$1 ")
    .replace(/ +([,.;:!?])(?=\s|$)/g, "$1")
    .replace(/(^|[\s(])"([^"\n]+)"/g, "$1«$2»")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n");

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/* ---- Cambios sobre una nota ---- */

function noteSummary(note: Note): string {
  const body = splitSections(note.content)
    .filter((section) => !AGENT_SECTIONS.test(section.heading))
    .map((section) => section.body)
    .join("\n");
  return upsertSection(note.content, "Resumen", `> ${sentences(body, 2).join(" ")}`, "start");
}

function noteConclusions(note: Note): string {
  const sections = splitSections(note.content).filter((section) => section.heading && !AGENT_SECTIONS.test(section.heading));
  const bullets = sections.length
    ? sections.slice(0, 5).map((section) => `- **${section.heading}:** ${sentences(section.body, 1)[0] ?? "pendiente de desarrollar."}`)
    : sentences(note.content, 3).map((sentence) => `- ${sentence}`);
  return upsertSection(note.content, "Conclusiones", bullets.join("\n"), "end");
}

function noteQuestions(note: Note, notes: Note[]): string {
  const byTitle = indexByTitle(notes);
  const linked = [...new Set(extractWikilinks(note.content))].slice(0, 3);
  const headings = splitSections(note.content).filter((s) => s.heading && !AGENT_SECTIONS.test(s.heading));
  const questions = [
    `¿Qué evidencia experimental respalda la idea central de «${note.title}»?`,
    ...headings.slice(0, 2).map((s) => `¿Qué limitaciones tiene lo descrito en «${s.heading}»?`),
    ...linked.map((title) =>
      byTitle.has(normalizeTitle(title))
        ? `¿Cómo cambia la interpretación si se considera [[${title}]]?`
        : `¿Qué sabemos de [[${title}]]? Todavía no tiene nota.`,
    ),
  ];
  return upsertSection(note.content, "Preguntas abiertas", questions.map((q, i) => `${i + 1}. ${q}`).join("\n"), "end");
}

function noteTasks(note: Note): string {
  const headings = splitSections(note.content).filter((s) => s.heading && !AGENT_SECTIONS.test(s.heading));
  const tasks = [
    ...headings.slice(0, 3).map((s) => `- [ ] Revisar y ampliar «${s.heading}»`),
    ...[...new Set(extractWikilinks(note.content))].slice(0, 2).map((title) => `- [ ] Contrastar con [[${title}]]`),
    ...(/\[@/.test(note.content) ? [] : ["- [ ] Añadir referencias bibliográficas que sostengan la nota"]),
  ];
  return upsertSection(note.content, "Próximos pasos", (tasks.length ? tasks : ["- [ ] Desarrollar el contenido de la nota"]).join("\n"), "end");
}

function noteLinks(note: Note, notes: Note[]): { content: string; linked: string[] } {
  const already = new Set(extractWikilinks(note.content).map(normalizeTitle));
  let content = note.content;
  const linked: string[] = [];
  // Primero los títulos largos, para que «Fotosíntesis C3» gane a «Fotosíntesis».
  for (const other of [...notes].sort((a, b) => b.title.length - a.title.length)) {
    if (other.id === note.id || other.title.length < 4 || already.has(normalizeTitle(other.title))) continue;
    const next = linkFirstMention(content, other.title);
    if (next !== content) {
      content = next;
      linked.push(other.title);
    }
  }
  return { content, linked };
}

/* ---- Notas nuevas para todo el documento ---- */

function documentSummary(notes: Note[]): string {
  return [
    `Síntesis de las ${notes.length} notas de la investigación.`,
    notes.map((note) => `- [[${note.title}]]: ${sentences(note.content, 1)[0] ?? "sin contenido todavía."}`).join("\n"),
  ].join("\n\n");
}

function documentConclusions(notes: Note[]): string {
  const findings = notes.flatMap((note) =>
    splitSections(note.content)
      .filter((section) => /result|conclu|discus|hallazg|observ/i.test(section.heading))
      .slice(0, 1)
      .map((section) => `- ${sentences(section.body, 1)[0] ?? section.heading} ([[${note.title}]])`),
  );
  const fallback = notes.slice(0, 4).map((note) => `- ${sentences(note.content, 1)[0] ?? note.title} ([[${note.title}]])`);
  return ["## Hallazgos principales", (findings.length ? findings : fallback).join("\n"), "## Pendiente de confirmar", "- Contrastar los hallazgos con la bibliografía y con nuevas mediciones."].join("\n\n");
}

function documentQuestions(notes: Note[]): string {
  const byTitle = indexByTitle(notes);
  const missing = [...new Set(notes.flatMap((note) => extractWikilinks(note.content)))].filter((title) => !byTitle.has(normalizeTitle(title)));
  const questions = [
    ...missing.slice(0, 5).map((title) => `¿Qué sabemos de [[${title}]]? Se menciona pero aún no tiene nota.`),
    ...notes
      .filter((note) => /hip[oó]tesis/i.test(note.title))
      .map((note) => `¿Qué resultado refutaría [[${note.title}]]?`),
    "¿Qué variables no controladas podrían explicar los resultados?",
  ];
  return questions.map((q, i) => `${i + 1}. ${q}`).join("\n");
}

function documentTasks(notes: Note[]): string {
  const open = notes.flatMap((note) =>
    [...note.content.matchAll(/^\s*- \[ \] (.+)$/gm)].map((match) => `- [ ] ${match[1].trim()} ([[${note.title}]])`),
  );
  return open.length ? open.join("\n") : "- [ ] Definir los siguientes experimentos";
}

const DOCUMENT_NOTES: Partial<Record<IntentId, { title: string; build: (notes: Note[]) => string; summary: string }>> = {
  summary: { title: "Resumen de la investigación", build: documentSummary, summary: "Resumen con una línea por nota" },
  conclusions: { title: "Conclusiones", build: documentConclusions, summary: "Hallazgos principales de todas las notas" },
  questions: { title: "Preguntas abiertas", build: documentQuestions, summary: "Preguntas pendientes de la investigación" },
  tasks: { title: "Próximos pasos", build: documentTasks, summary: "Tareas sin terminar de todas las notas" },
};

async function plan(request: AgentRequest, vault: VaultRepository, search: SemanticSearch): Promise<{ text: string; edits: NoteEdit[] }> {
  const { notes } = await vault.load();
  const targets = request.noteIds.flatMap((id) => notes.filter((note) => note.id === id));
  const intents = INTENTS.filter((intent) => intent.test.test(request.instruction));
  const edits: NoteEdit[] = [];

  if (targets.length === 0) {
    return { text: "Abre una nota o el documento completo para que pueda proponer cambios.", edits };
  }

  if (request.scope === "note") {
    const note = targets[0];
    let content = note.content;
    const done: string[] = [];
    for (const intent of intents) {
      const current = { ...note, content };
      if (intent.id === "links") {
        const result = noteLinks(current, notes);
        content = result.content;
        if (result.linked.length) done.push(`enlazar ${plural(result.linked.length, "mención", "menciones")}`);
        continue;
      }
      if (intent.id === "summary") content = noteSummary(current);
      if (intent.id === "conclusions") content = noteConclusions(current);
      if (intent.id === "questions") content = noteQuestions(current, notes);
      if (intent.id === "tasks") content = noteTasks(current);
      if (intent.id === "format") content = outsideProtected(content, typography);
      done.push(intent.label);
    }
    if (intents.length === 0) {
      const hits = (await search.search(request.instruction, { limit: 4, signal: request.signal })).filter((hit) => hit.noteId !== note.id);
      const body = [
        `> Petición: ${request.instruction.trim()}`,
        hits.length
          ? hits.map((hit) => `- [[${hit.title}]]: ${sentences(hit.snippet, 1)[0] ?? ""}`).join("\n")
          : "- No encontré notas relacionadas; desarrolla aquí la idea.",
      ].join("\n\n");
      content = upsertSection(content, "Notas del agente", body, "end");
      done.push("añadir una sección con las notas relacionadas con tu petición");
    }
    if (content !== note.content) {
      edits.push({ noteId: note.id, title: note.title, before: note.content, after: content, summary: done.join(", ") });
    }
    return {
      text: edits.length
        ? `Propongo ${done.join(", ")} en **«${note.title}»**. Revisa la diferencia y aplícala si te sirve; nada cambia hasta que lo hagas.`
        : `Revisé **«${note.title}»** y no hace falta ${done.join(" ni ") || "ningún cambio"}: ya está al día.`,
      edits,
    };
  }

  // Todo el documento: enlaces y formato nota a nota; lo demás, en notas nuevas.
  const lines: string[] = [];
  for (const intent of intents) {
    if (intent.id === "links" || intent.id === "format") {
      let changed = 0;
      for (const note of targets) {
        const pending = edits.find((edit) => edit.noteId === note.id);
        const current = { ...note, content: pending?.after ?? note.content };
        const after = intent.id === "links" ? noteLinks(current, notes).content : outsideProtected(current.content, typography);
        if (after === current.content) continue;
        changed += 1;
        if (pending) {
          pending.after = after;
          pending.summary += ` y ${intent.label}`;
        } else {
          edits.push({ noteId: note.id, title: note.title, before: note.content, after, summary: intent.label[0].toUpperCase() + intent.label.slice(1) });
        }
      }
      lines.push(`- ${intent.label[0].toUpperCase() + intent.label.slice(1)}: ${changed ? plural(changed, "nota", "notas") : "nada que cambiar"}.`);
      continue;
    }
    const spec = DOCUMENT_NOTES[intent.id];
    if (!spec) continue;
    const existing = notes.find((note) => normalizeTitle(note.title) === normalizeTitle(spec.title));
    const after = `${spec.build(targets.filter((note) => note.id !== existing?.id))}\n`;
    edits.push({ noteId: existing?.id ?? null, title: spec.title, before: existing?.content ?? "", after, summary: spec.summary });
    lines.push(`- ${existing ? "Actualizar" : "Crear"} la nota **«${spec.title}»**.`);
  }
  if (intents.length === 0) {
    const hits = await search.search(request.instruction, { limit: 6, signal: request.signal });
    const title = "Notas del agente";
    const existing = notes.find((note) => normalizeTitle(note.title) === normalizeTitle(title));
    const body = upsertSection(
      existing?.content ?? "",
      request.instruction.trim().replace(/[#\n]/g, " ").slice(0, 80),
      hits.length ? hits.map((hit) => `- [[${hit.title}]]: ${sentences(hit.snippet, 1)[0] ?? ""}`).join("\n") : "- Sin notas relacionadas todavía.",
      "end",
    );
    edits.push({ noteId: existing?.id ?? null, title, before: existing?.content ?? "", after: body, summary: "Notas relacionadas con tu petición" });
    lines.push(`- Reunir en **«${title}»** las notas relacionadas con tu petición.`);
  }
  return {
    text: [
      `Sobre el documento completo (${plural(targets.length, "nota", "notas")}) propongo:`,
      lines.join("\n"),
      edits.length ? "Revisa cada cambio antes de aplicarlo." : "No encontré nada que cambiar.",
    ].join("\n\n"),
    edits,
  };
}

export function createMockAgent(vault: VaultRepository, search: SemanticSearch) {
  return async function* edit(request: AgentRequest): AsyncIterable<AgentEvent> {
    const { text, edits } = await plan(request, vault, search);
    for (const delta of text.match(/\s*\S+/g) ?? []) {
      await new Promise((resolve) => setTimeout(resolve, 18));
      if (request.signal?.aborted) return;
      yield { type: "text", delta };
    }
    for (const edit of edits) yield { type: "edit", edit };
  };
}
