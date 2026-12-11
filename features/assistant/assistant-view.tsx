import { useState } from "react";
import { FileText, Lightbulb, Link2, ListChecks, RotateCcw, Sparkles } from "lucide-react";
import {
  AiActions,
  AiConversation,
  AiMessage,
  AiModelSelector,
  AiPromptInput,
  Badge,
  Button,
} from "ues-ui";
import { EmptyState } from "@/components/common/empty-state";
import { useAIConfig } from "@/components/providers/ai-config";
import { useEditorStore } from "@/features/editor/store";
import { useNote } from "@/features/vault/store";
import { useWorkspaceStore } from "@/features/workspace/store";
import type { AIAction } from "@/lib/services/types";
import type { SearchHit } from "@/lib/types";
import { AssistantMarkdown } from "./assistant-markdown";
import { useAssistant } from "./use-assistant";

const QUESTIONS = [
  "¿Por qué la sombra reduce la fotoinhibición?",
  "¿Cómo se calcula Fv/Fm?",
  "¿Qué compuestos del grano vamos a medir?",
];

function SourceList({ sources }: { sources: SearchHit[] }) {
  const openNote = useWorkspaceStore((state) => state.openNote);
  if (sources.length === 0) return null;
  return (
    <ol aria-label="Notas fuente" className="flex flex-wrap gap-1.5">
      {sources.map((source, i) => (
        <li key={source.noteId}>
          <button
            type="button"
            onClick={() => openNote(source.noteId, { newTab: true })}
            className="flex items-center gap-1.5 rounded-full border bg-card px-2.5 py-1 text-xs text-muted-foreground hover:border-border-strong hover:text-foreground"
          >
            <span className="tabular font-semibold text-brand-foreground">{i + 1}</span>
            <FileText className="size-3" />
            {source.title}
          </button>
        </li>
      ))}
    </ol>
  );
}

export function AssistantView() {
  const defaults = useAIConfig();
  const [model, setModel] = useState(defaults.model);
  const config = { ...defaults, model };
  const { turns, status, send, stop, reset } = useAssistant(config);
  // Nota sobre la que actúan las acciones: la última editada o, si no, la primera pestaña de nota abierta.
  const lastNoteId = useEditorStore((state) => state.lastNoteId);
  const openNoteId = useWorkspaceStore((state) => {
    for (const pane of Object.values(state.panes)) {
      const tab = pane.tabs.find((item) => item.view.kind === "note");
      if (tab?.view.kind === "note") return tab.view.noteId;
    }
    return null;
  });
  const note = useNote(lastNoteId ?? openNoteId);

  const actions: { label: string; action: AIAction; icon: typeof Sparkles }[] = [
    { label: "Resumir nota", action: "summarize", icon: ListChecks },
    { label: "Generar preguntas", action: "questions", icon: Lightbulb },
    { label: "Sugerir enlaces", action: "suggest-links", icon: Link2 },
  ];
  const runAction = (label: string, action: AIAction) => note && send(`${label}: «${note.title}»`, action, note.id);

  const toolbar = (
    <div className="flex flex-wrap gap-1.5">
      {actions.map(({ label, action, icon: Icon }) => (
        <Button key={action} size="xs" variant="outline" disabled={!note || status !== "idle"} onClick={() => runAction(label, action)}>
          <Icon /> {label}
        </Button>
      ))}
    </div>
  );

  return (
    <div className="flex h-full flex-col">
      <header className="flex shrink-0 flex-wrap items-center gap-2 border-b px-4 py-2">
        <h2 className="text-sm font-semibold">Preguntar al cuaderno</h2>
        <Badge variant="warning" size="sm">Simulado</Badge>
        <span className="truncate text-xs text-muted-foreground">
          {note ? <>Nota de contexto: <strong className="font-medium text-foreground">{note.title}</strong></> : "Abre una nota para usar las acciones"}
        </span>
        {turns.length > 0 && (
          <Button size="xs" variant="ghost" className="ml-auto" onClick={reset}>
            <RotateCcw /> Nueva conversación
          </Button>
        )}
      </header>
      <AiConversation
        className="min-h-0 flex-1"
        label="Conversación con el asistente"
        input={
          <div className="flex flex-col gap-2">
            {turns.length > 0 && toolbar}
            <AiPromptInput
              placeholder="Pregunta algo sobre tus notas…"
              busyPlaceholder="Respondiendo…"
              status={status}
              onStop={stop}
              onSubmit={(prompt) => prompt.trim() && send(prompt.trim())}
              model={
                <AiModelSelector
                  models={[{ id: defaults.model, name: defaults.model, description: "Compara hasta cuatro fuentes", badge: "Local" }, { id: "Lectura rápida", name: "Lectura rápida", description: "Consulta una fuente", badge: "Local" }]}
                  onChange={setModel}
                  value={config.model}
                />
              }
            />
          </div>
        }
      >
        {turns.length === 0 ? (
          <div className="flex flex-col items-center gap-5 py-10">
            <EmptyState
              compact
              icon={Sparkles}
              title="Pregunta a tus notas"
              description="Las respuestas citan las notas de las que salen. Por ahora el modelo está simulado."
            />
            {toolbar}
            {/* AiSuggestions de ues-ui pone role="listitem" en el botón y oculta su rol; lista propia. */}
            <ul aria-label="Preguntas sugeridas" className="flex flex-wrap justify-center gap-2">
              {QUESTIONS.map((question) => (
                <li key={question}>
                  <Button variant="outline" size="sm" className="rounded-full font-normal" onClick={() => send(question)}>
                    {question}
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          turns.map((turn, i) =>
            turn.role === "user" ? (
              <AiMessage key={turn.id} role="user">
                {turn.content}
              </AiMessage>
            ) : (
              <AiMessage
                key={turn.id}
                role={turn.error ? "error" : "assistant"}
                name={config.model}
                thinking={!turn.error && turn.content === "" ? "Buscando en la bóveda…" : false}
                onRetry={turn.error ? () => send(turns[i - 1].content) : undefined}
                footer={
                  turn.content && (status === "idle" || i < turns.length - 1) ? (
                    <div className="flex flex-col gap-2">
                      <SourceList sources={turn.sources} />
                      <AiActions text={turn.content} onRegenerate={i === turns.length - 1 ? () => send(turns[i - 1].content) : undefined} />
                    </div>
                  ) : undefined
                }
              >
                {turn.error ? "No se pudo generar la respuesta." : <AssistantMarkdown text={turn.content} sources={turn.sources} streaming={status === "streaming" && i === turns.length - 1} />}
              </AiMessage>
            ),
          )
        )}
      </AiConversation>
    </div>
  );
}
