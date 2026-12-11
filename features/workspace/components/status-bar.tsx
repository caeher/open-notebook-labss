import { useEditorState } from "@tiptap/react";
import { Cloud, CloudAlert, CloudUpload, Link2, Loader2 } from "lucide-react";
import type { Editor } from "@tiptap/core";
import { cn, Tooltip, TooltipContent, TooltipTrigger } from "ues-ui";
import { useActiveEditor } from "@/features/editor/store";
import { useLinks, useVaultStore } from "@/features/vault/store";
import { useActiveNoteId, useActiveTab, useWorkspaceStore } from "../store";

const number = new Intl.NumberFormat("es");

function Counts({ editor }: { editor: Editor }) {
  const { words, characters } = useEditorState({
    editor,
    selector: ({ editor }) => ({
      words: editor.storage.characterCount.words() as number,
      characters: editor.storage.characterCount.characters() as number,
    }),
  });
  return (
    <>
      <span>{number.format(words)} palabras</span>
      <span className="hidden sm:inline">{number.format(characters)} caracteres</span>
    </>
  );
}

const SYNC = {
  loading: { icon: Loader2, label: "Cargando…", className: "animate-spin" },
  saving: { icon: CloudUpload, label: "Guardando…", className: "" },
  synced: { icon: Cloud, label: "Sincronizado", className: "" },
  error: { icon: CloudAlert, label: "Error al guardar", className: "text-destructive" },
} as const;

/** Barra inferior: recuentos de la nota activa y estado de sincronización (simulado). */
export function StatusBar() {
  const editor = useActiveEditor();
  const noteId = useActiveNoteId();
  const tab = useActiveTab();
  const links = useLinks();
  const sync = useVaultStore((state) => state.sync);
  const toggleRight = useWorkspaceStore((state) => state.toggleRight);
  const backlinks = noteId ? links.filter((link) => link.target === noteId).length : 0;
  const { icon: SyncIcon, label, className } = SYNC[sync];

  return (
    <footer
      aria-label="Barra de estado"
      className="flex h-7 shrink-0 items-center justify-end gap-4 border-t bg-panel px-3 text-xs whitespace-nowrap text-muted-foreground tabular-nums"
    >
      {noteId && (
        <>
          <span className="mr-auto hidden sm:inline">{tab?.mode === "read" ? "Lectura" : "Edición"}</span>
          {editor && <Counts editor={editor} />}
          <button type="button" onClick={toggleRight} className="flex items-center gap-1 hover:text-foreground">
            <Link2 className="size-3.5" />
            {backlinks} {backlinks === 1 ? "backlink" : "backlinks"}
          </button>
        </>
      )}
      <Tooltip>
        <TooltipTrigger asChild>
          <span role="status" className="flex items-center gap-1.5">
            <SyncIcon className={cn("size-3.5", className)} />
            {label}
          </span>
        </TooltipTrigger>
        <TooltipContent side="top">Almacenamiento local simulado. Se conectará a Supabase.</TooltipContent>
      </Tooltip>
    </footer>
  );
}
