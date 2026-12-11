import { EditorContent } from "@tiptap/react";
import { BookOpenText, Bot, ChevronRight, Copy, Download, FileText, FolderOpen, FolderX, ListTree, SquareArrowOutUpRight } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button, cn, Collapsible, CollapsibleContent, CollapsibleTrigger } from "ues-ui";
import { EmptyState } from "@/components/common/empty-state";
import { IconButton } from "@/components/common/icon-button";
import { TagBadge } from "@/components/common/tag-badge";
import { useEditorStyle } from "@/features/editor/components/note-view";
import { useNoteEditor } from "@/features/editor/use-note-editor";
import { useVaultStore } from "@/features/vault/store";
import type { NoteMode } from "@/features/workspace/layout";
import { useWorkspaceStore } from "@/features/workspace/store";
import type { FolderId, Note } from "@/lib/types";
import { compileMarkdown, countWords, documentSections, sectionNotes, type DocumentSection } from "./compile";

const anchor = (id: string) => `doc-${id}`;

const scrollTo = (id: string) =>
  document.getElementById(anchor(id))?.scrollIntoView({ behavior: "smooth", block: "start" });

/** Una nota dentro del documento: mismo editor que la vista de nota, sin barra de herramientas. */
function NoteSection({ note, depth, editable, paneId }: { note: Note; depth: number; editable: boolean; paneId: string }) {
  const editor = useNoteEditor(note, editable);
  const open = useWorkspaceStore((state) => state.openNote);
  const Heading = depth === 0 ? "h2" : "h3";
  return (
    <section
      id={anchor(note.id)}
      aria-labelledby={`${anchor(note.id)}-title`}
      // Las secciones fuera de pantalla no se pintan: el documento puede ser largo.
      className="scroll-mt-4 border-t pt-8 pb-4 [contain-intrinsic-size:auto_480px] [content-visibility:auto] first:border-t-0 first:pt-2"
    >
      <div className="group/section mb-3 flex items-start gap-2">
        <Heading id={`${anchor(note.id)}-title`} className="min-w-0 flex-1 text-[1.45em] leading-tight font-semibold tracking-display">
          <button
            type="button"
            onClick={() => open(note.id, { paneId })}
            className="text-left hover:text-brand-foreground hover:underline hover:decoration-1 hover:underline-offset-4"
            title="Abrir solo esta nota"
          >
            {note.title}
          </button>
        </Heading>
        <IconButton
          label="Abrir en una pestaña nueva"
          className="mt-0.5 font-sans opacity-0 group-hover/section:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
          onClick={() => open(note.id, { paneId, newTab: true })}
        >
          <SquareArrowOutUpRight />
        </IconButton>
      </div>
      {note.tags.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-1.5 font-sans">
          {note.tags.map((tag) => (
            <TagBadge key={tag} tag={tag} />
          ))}
        </div>
      )}
      <EditorContent editor={editor} />
    </section>
  );
}

function FolderHeading({ name, id, depth }: { name: string; id: string; depth: number }) {
  return (
    <div
      id={anchor(id)}
      className={cn(
        "flex scroll-mt-4 items-center gap-2 font-sans text-muted-foreground",
        depth === 0 ? "mt-12 mb-2 border-b pb-2 text-xs font-semibold tracking-wide uppercase" : "mt-8 mb-1 text-xs font-medium",
      )}
    >
      <FolderOpen className="size-3.5" />
      {name}
    </div>
  );
}

function Contents({ sections }: { sections: DocumentSection[] }) {
  const [open, setOpen] = useState(false);
  return (
    <Collapsible open={open} onOpenChange={setOpen} className="mb-8 rounded-lg border bg-panel/50 font-sans">
      <CollapsibleTrigger className="flex w-full items-center gap-2 px-3 py-2 text-sm font-medium">
        <ListTree className="size-4 text-muted-foreground" />
        Contenido
        <span className="text-xs font-normal text-muted-foreground">{sectionNotes(sections).length} notas</span>
        <ChevronRight className={cn("ml-auto size-4 text-muted-foreground transition-transform", open && "rotate-90")} />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <nav aria-label="Contenido del documento" className="border-t px-1.5 py-1.5">
          <ol className="flex flex-col">
            {sections.map((section) => (
              <li key={section.id} style={{ paddingLeft: `${section.depth * 14}px` }}>
                <button
                  type="button"
                  onClick={() => scrollTo(section.id)}
                  className={cn(
                    "flex w-full items-center gap-1.5 rounded-sm px-2 py-1 text-left text-[13px] hover:bg-accent pointer-coarse:py-2",
                    section.kind === "folder" ? "font-medium text-muted-foreground" : "text-foreground",
                  )}
                >
                  {section.kind === "folder" ? <FolderOpen className="size-3.5 shrink-0" /> : <FileText className="size-3.5 shrink-0 text-muted-foreground" />}
                  <span className="truncate">{section.kind === "folder" ? section.name : section.note.title}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </CollapsibleContent>
    </Collapsible>
  );
}

/**
 * Raíz de la investigación: todas las notas en el orden del explorador,
 * leídas (o editadas) como un único documento.
 */
export function DocumentView({ folderId = null, mode, paneId }: { folderId?: FolderId | null; mode: NoteMode; paneId: string }) {
  const notes = useVaultStore((state) => state.notes);
  const folders = useVaultStore((state) => state.folders);
  const vaultName = useVaultStore((state) => state.vaults.find((vault) => vault.id === state.activeVaultId)?.name);
  const showInspector = useWorkspaceStore((state) => state.showInspector);
  const style = useEditorStyle();
  const folder = folders.find((item) => item.id === folderId);
  const sections = useMemo(() => documentSections(folders, notes, folderId), [folders, notes, folderId]);
  const included = sectionNotes(sections);
  const title = folder?.name ?? vaultName ?? "Documento completo";
  const editable = mode === "edit";

  if (folderId && !folder) return <EmptyState icon={FolderX} title="La carpeta ya no existe" />;

  const markdown = () => compileMarkdown(title, sections);
  const copy = async () => {
    await navigator.clipboard.writeText(markdown());
    toast.success("Documento copiado como Markdown");
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([markdown()], { type: "text/markdown;charset=utf-8" }));
    const link = Object.assign(document.createElement("a"), { href: url, download: `${title}.md` });
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div data-note-view data-document-view className="flex h-full min-h-0 flex-col" style={style}>
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
        <article className="mx-auto w-full max-w-(--editor-width) px-6 pt-8 pb-32 font-[family-name:var(--editor-font)] text-(length:--editor-size) sm:px-10">
          <header className="mb-6 font-sans">
            <p className="text-eyebrow mb-1 flex items-center gap-1.5">
              <BookOpenText className="size-3.5" /> {folder ? "Carpeta como documento" : "Documento completo"}
            </p>
            <h1 className="font-[family-name:var(--editor-font)] text-[2.1em] leading-tight font-semibold tracking-display">{title}</h1>
            <p className="mt-2 text-sm text-muted-foreground tabular-nums">
              {included.length} notas · {countWords(included).toLocaleString("es")} palabras
              {editable ? " · Modo edición: cada cambio se guarda en su nota" : ""}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => showInspector("agent")}>
                <Bot /> Pedir cambios al agente
              </Button>
              <Button size="sm" variant="ghost" onClick={() => void copy()}>
                <Copy /> Copiar Markdown
              </Button>
              <Button size="sm" variant="ghost" onClick={download}>
                <Download /> Descargar .md
              </Button>
            </div>
          </header>
          {included.length === 0 ? (
            <EmptyState compact icon={FileText} title="Todavía no hay notas" description="Las notas que crees aparecerán aquí en el orden del explorador." />
          ) : (
            <>
              <Contents sections={sections} />
              {sections.map((section) =>
                section.kind === "folder" ? (
                  <FolderHeading key={section.id} id={section.id} name={section.name} depth={section.depth} />
                ) : (
                  <NoteSection key={section.id} note={section.note} depth={section.depth} editable={editable} paneId={paneId} />
                ),
              )}
            </>
          )}
        </article>
      </div>
    </div>
  );
}
