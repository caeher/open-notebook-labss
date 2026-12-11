import {
  Check,
  ChevronRight,
  FilePlus2,
  FileText,
  Lightbulb,
  Link2,
  ListChecks,
  ListTodo,
  RotateCcw,
  Sparkles,
  Undo2,
  WandSparkles,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { AiConversation, AiMessage, AiPromptInput, Badge, Button, cn, ToggleGroup, ToggleGroupItem } from "ues-ui";
import { useAIConfig } from "@/components/providers/ai-config";
import { AssistantMarkdown } from "@/features/assistant/assistant-markdown";
import { documentSections, sectionNotes } from "@/features/document/compile";
import { useEditorStore } from "@/features/editor/store";
import { useNote, useVaultStore } from "@/features/vault/store";
import { useActiveTab, useWorkspaceStore } from "@/features/workspace/store";
import { diffLines, diffStats } from "./diff";
import { useAgentStore, type AgentTarget, type AgentTurn, type Proposal } from "./store";

const QUICK_ACTIONS = [
  { label: "Añadir resumen", prompt: "Añade un resumen", icon: ListChecks },
  { label: "Enlazar menciones", prompt: "Enlaza las menciones a otras notas", icon: Link2 },
  { label: "Conclusiones", prompt: "Redacta las conclusiones", icon: Sparkles },
  { label: "Preguntas abiertas", prompt: "Propón preguntas abiertas", icon: Lightbulb },
  { label: "Próximos pasos", prompt: "Lista los próximos pasos", icon: ListTodo },
  { label: "Corregir formato", prompt: "Corrige el formato y la tipografía", icon: WandSparkles },
];

type Scope = AgentTarget["scope"];

/** Nota o documento sobre el que trabaja el agente, según la pestaña activa. */
function useAgentTarget() {
  const view = useActiveTab()?.view;
  const lastNoteId = useEditorStore((state) => state.lastNoteId);
  const notes = useVaultStore((state) => state.notes);
  const folders = useVaultStore((state) => state.folders);
  const vaultName = useVaultStore((state) => state.vaults.find((vault) => vault.id === state.activeVaultId)?.name);
  const note = useNote(view?.kind === "note" ? view.noteId : view?.kind === "document" ? null : lastNoteId);
  const folderId = view?.kind === "document" ? (view.folderId ?? null) : null;
  const folderName = folders.find((folder) => folder.id === folderId)?.name;
  const documentIds = useMemo(
    () => sectionNotes(documentSections(folders, notes, folderId)).map((item) => item.id),
    [folders, notes, folderId],
  );
  const viewKey = view?.kind === "note" ? `note:${view.noteId}` : `${view?.kind}:${folderId ?? ""}`;
  const [override, setOverride] = useState<{ key: string; scope: Scope } | null>(null);
  const fallback: Scope = view?.kind === "document" || !note ? "document" : "note";
  const scope = override?.key === viewKey ? override.scope : fallback;

  const targets: Record<Scope, AgentTarget | null> = {
    note: note ? { scope: "note", noteIds: [note.id], label: note.title } : null,
    document: { scope: "document", noteIds: documentIds, label: folderName ?? vaultName ?? "Documento completo" },
  };
  return {
    target: targets[scope] ?? targets.document,
    scope,
    canUseNote: Boolean(targets.note),
    noteTitle: note?.title,
    documentLabel: folderName ? `Carpeta «${folderName}»` : "Documento completo",
    setScope: (next: Scope) => setOverride({ key: viewKey, scope: next }),
  };
}

function DiffPreview({ proposal }: { proposal: Proposal }) {
  const lines = useMemo(() => diffLines(proposal.before, proposal.after), [proposal.before, proposal.after]);
  return (
    <div
      role="region"
      aria-label={`Cambios en ${proposal.title}`}
      tabIndex={0}
      className="scrollbar-thin max-h-72 overflow-auto border-t bg-background/60 py-1 font-mono text-[11.5px] leading-[1.55]"
    >
      {lines.map((line, index) => {
        if (line.op === "skip") {
          return (
            <div key={index} className="px-2 py-0.5 text-[10.5px] text-muted-foreground/80 select-none">
              ⋯ {line.count} {line.count === 1 ? "línea sin cambios" : "líneas sin cambios"}
            </div>
          );
        }
        if (line.op === "change") {
          return (
            <div key={index} className="border-l-2 border-warning bg-warning-subtle/40 px-2 py-0.5 break-words whitespace-pre-wrap">
              {line.words.map((word, i) =>
                word.op === "same" ? (
                  <span key={i}>{word.text}</span>
                ) : word.op === "add" ? (
                  <ins key={i} className="rounded-[2px] bg-success-subtle font-medium no-underline">{word.text}</ins>
                ) : (
                  <del key={i} className="rounded-[2px] bg-destructive/15 text-destructive">{word.text}</del>
                ),
              )}
            </div>
          );
        }
        return (
          <div
            key={index}
            className={cn(
              "border-l-2 px-2 break-words whitespace-pre-wrap",
              line.op === "add" && "border-success bg-success-subtle/60",
              line.op === "del" && "border-destructive bg-destructive/8 text-destructive line-through decoration-1",
              line.op === "same" && "border-transparent text-muted-foreground",
            )}
          >
            <span aria-hidden className="mr-1.5 inline-block w-2 select-none opacity-70">
              {line.op === "add" ? "+" : line.op === "del" ? "−" : " "}
            </span>
            <span className="sr-only">{line.op === "add" ? "Añadido: " : line.op === "del" ? "Eliminado: " : ""}</span>
            {line.text || " "}
          </div>
        );
      })}
    </div>
  );
}

const STATUS: Record<Exclude<Proposal["status"], "pending">, { label: string; variant: "success" | "secondary" | "warning" }> = {
  applied: { label: "Aplicado", variant: "success" },
  discarded: { label: "Descartado", variant: "secondary" },
  conflict: { label: "La nota cambió", variant: "warning" },
};

function ProposalCard({ turnId, proposal, defaultOpen }: { turnId: string; proposal: Proposal; defaultOpen: boolean }) {
  const { apply, discard, undo } = useAgentStore();
  const openNote = useWorkspaceStore((state) => state.openNote);
  const [open, setOpen] = useState(defaultOpen);
  const stats = useMemo(() => diffStats(proposal.before, proposal.after), [proposal.before, proposal.after]);
  const isNew = proposal.noteId === null;
  const noteId = proposal.noteId ?? proposal.createdId;
  const status = proposal.status === "pending" ? null : STATUS[proposal.status];

  return (
    <div className={cn("overflow-hidden rounded-lg border bg-card text-sm", proposal.status === "discarded" && "opacity-60")}>
      <div className="flex items-start gap-2 px-2.5 pt-2 pb-1.5">
        {isNew ? <FilePlus2 className="mt-0.5 size-4 shrink-0 text-brand-foreground" /> : <FileText className="mt-0.5 size-4 shrink-0 text-muted-foreground" />}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            {noteId ? (
              <button type="button" onClick={() => openNote(noteId)} className="truncate font-medium hover:underline">
                {proposal.title}
              </button>
            ) : (
              <span className="truncate font-medium">{proposal.title}</span>
            )}
            {isNew && <Badge size="sm" variant="info">Nota nueva</Badge>}
            {status && <Badge size="sm" variant={status.variant}>{status.label}</Badge>}
          </div>
          <p className="text-xs text-muted-foreground">
            {proposal.summary} ·{" "}
            <span className="tabular-nums">
              <span className="text-success">+{stats.added}</span> <span className="text-destructive">−{stats.removed}</span>
            </span>
          </p>
        </div>
        <button
          type="button"
          aria-expanded={open}
          aria-label={open ? "Ocultar cambios" : "Ver cambios"}
          onClick={() => setOpen(!open)}
          className="grid size-6 shrink-0 place-items-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground pointer-coarse:size-9"
        >
          <ChevronRight className={cn("size-4 transition-transform", open && "rotate-90")} />
        </button>
      </div>
      {open && <DiffPreview proposal={proposal} />}
      {proposal.status === "conflict" && (
        <p className="border-t bg-warning-subtle/40 px-2.5 py-1.5 text-xs">
          Editaste la nota después de la propuesta. Si la aplicas, se perderán esos cambios.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-1.5 border-t px-2.5 py-1.5">
        {proposal.status === "applied" ? (
          <Button size="xs" variant="ghost" onClick={() => void undo(turnId, proposal.id)}>
            <Undo2 /> Deshacer
          </Button>
        ) : proposal.status === "discarded" ? (
          <Button size="xs" variant="ghost" onClick={() => void apply(turnId, proposal.id)}>
            <Check /> Aplicar de todos modos
          </Button>
        ) : (
          <>
            <Button size="xs" onClick={() => void apply(turnId, proposal.id, proposal.status === "conflict")}>
              <Check /> {proposal.status === "conflict" ? "Aplicar igualmente" : isNew ? "Crear nota" : "Aplicar"}
            </Button>
            <Button size="xs" variant="ghost" onClick={() => discard(turnId, proposal.id)}>
              <X /> Descartar
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

function Proposals({ turn }: { turn: AgentTurn }) {
  const apply = useAgentStore((state) => state.apply);
  const pending = turn.proposals.filter((proposal) => proposal.status === "pending");
  if (turn.proposals.length === 0) return null;
  return (
    <div className="flex flex-col gap-2">
      {turn.proposals.map((proposal) => (
        <ProposalCard key={proposal.id} turnId={turn.id} proposal={proposal} defaultOpen={turn.proposals.length <= 2} />
      ))}
      {pending.length > 1 && (
        <Button
          size="sm"
          variant="outline"
          className="self-start"
          onClick={async () => {
            for (const proposal of pending) await apply(turn.id, proposal.id);
          }}
        >
          <Check /> Aplicar los {pending.length} cambios
        </Button>
      )}
    </div>
  );
}

/** Agente del panel derecho: propone cambios a la nota o al documento y los aplica tras revisarlos. */
export function AgentPanel() {
  const config = useAIConfig();
  const activeVaultId = useVaultStore((state) => state.activeVaultId);
  const { vaultId, turns: allTurns, status, send, stop, reset } = useAgentStore();
  const turns = vaultId === activeVaultId ? allTurns : [];
  const { target, scope, setScope, canUseNote, noteTitle, documentLabel } = useAgentTarget();
  const busy = status !== "idle";
  const run = (prompt: string) => prompt.trim() && target && void send(prompt.trim(), target, config);

  const quickActions = (
    <ul aria-label="Acciones rápidas" className="flex flex-wrap gap-1.5">
      {QUICK_ACTIONS.map(({ label, prompt, icon: Icon }) => (
        <li key={label}>
          <Button size="xs" variant="outline" className="rounded-full font-normal pointer-coarse:h-8" disabled={busy || !target} onClick={() => run(prompt)}>
            <Icon /> {label}
          </Button>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 flex-col gap-2 border-b px-3 py-2.5">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold">Agente de edición</h2>
          <Badge variant="warning" size="sm">Simulado</Badge>
          {turns.length > 0 && (
            <Button size="xs" variant="ghost" className="ml-auto" onClick={reset}>
              <RotateCcw /> Nueva
            </Button>
          )}
        </div>
        <ToggleGroup
          type="single"
          size="sm"
          variant="outline"
          value={scope}
          onValueChange={(value) => value && setScope(value as Scope)}
          aria-label="Sobre qué trabaja el agente"
          className="w-full"
        >
          <ToggleGroupItem value="note" disabled={!canUseNote} className="min-w-0 flex-1 gap-1 text-xs">
            <FileText className="size-3.5 shrink-0" />
            <span className="truncate">{noteTitle ?? "Nota"}</span>
          </ToggleGroupItem>
          <ToggleGroupItem value="document" className="min-w-0 flex-1 gap-1 text-xs">
            <Sparkles className="size-3.5 shrink-0" />
            <span className="truncate">{documentLabel}</span>
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <AiConversation
        className="min-h-0 flex-1"
        label="Conversación con el agente"
        input={
          <div className="flex flex-col gap-2">
            {turns.length > 0 && quickActions}
            <AiPromptInput
              placeholder={scope === "note" ? `Pide un cambio en «${target?.label}»…` : "Pide un cambio en el documento…"}
              busyPlaceholder="Trabajando…"
              status={status}
              onStop={stop}
              onSubmit={run}
            />
          </div>
        }
      >
        {turns.length === 0 ? (
          <div className="flex flex-col gap-4 px-1 py-6">
            <div className="flex flex-col items-center gap-2 text-center">
              <span className="grid size-10 place-items-center rounded-full bg-brand-subtle text-brand-foreground">
                <Sparkles className="size-5" />
              </span>
              <p className="text-sm font-medium">¿Qué quieres cambiar?</p>
              <p className="max-w-64 text-xs text-muted-foreground">
                El agente propone cambios como diferencias. No se toca nada hasta que pulses «Aplicar», y puedes deshacerlo.
              </p>
            </div>
            {quickActions}
          </div>
        ) : (
          turns.map((turn, i) =>
            turn.role === "user" ? (
              <AiMessage key={turn.id} role="user">
                {turn.content}
                {turn.target && <span className="mt-1 block text-[11px] opacity-70">Sobre «{turn.target}»</span>}
              </AiMessage>
            ) : (
              <AiMessage
                key={turn.id}
                role={turn.error ? "error" : "assistant"}
                name="Agente"
                thinking={!turn.error && turn.content === "" ? "Leyendo las notas…" : false}
                onRetry={turn.error && target ? () => void send(turns[i - 1].content, target, config) : undefined}
                footer={<Proposals turn={turn} />}
              >
                {turn.error ? (
                  "No se pudo completar la petición."
                ) : (
                  <AssistantMarkdown text={turn.content} sources={[]} streaming={status === "streaming" && i === turns.length - 1} />
                )}
              </AiMessage>
            ),
          )
        )}
      </AiConversation>
    </div>
  );
}
