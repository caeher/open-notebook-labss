"use client";

import { FileText, SquareArrowOutUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { useWorkspaceStore } from "@/features/workspace/store";
import type { NoteId } from "@/lib/types";

interface NoteLinkCardProps {
  noteId: NoteId;
  title: string;
  snippet?: ReactNode;
  /** Junto al título; para datos cortos. */
  meta?: ReactNode;
  /** Bajo el fragmento; para datos que no caben junto al título. */
  footer?: ReactNode;
  action?: ReactNode;
}

/** Resultado que abre una nota: búsqueda, backlinks y menciones. */
export function NoteLinkCard({ noteId, title, snippet, meta, footer, action }: NoteLinkCardProps) {
  const openNote = useWorkspaceStore((state) => state.openNote);
  return (
    <div className="group/card relative rounded-md border bg-card transition-colors hover:border-border-strong">
      <button
        type="button"
        onClick={(event) => openNote(noteId, { newTab: event.ctrlKey || event.metaKey })}
        className="flex w-full flex-col gap-1 rounded-md px-3 py-2 pr-9 text-left"
      >
        <span className="flex w-full items-center gap-2 text-[13px] font-medium">
          <FileText className="size-3.5 shrink-0 text-subtle-foreground" />
          <span className="min-w-0 flex-1 truncate">{title}</span>
          {meta}
        </span>
        {snippet && (
          <span className="line-clamp-3 text-xs leading-relaxed text-muted-foreground">{snippet}</span>
        )}
        {footer}
      </button>
      {/* Abre al lado sin perder la nota actual: útil al recorrer backlinks. */}
      <button
        type="button"
        aria-label={`Abrir «${title}» en una pestaña nueva`}
        title="Abrir en una pestaña nueva"
        onClick={() => openNote(noteId, { newTab: true })}
        className="absolute top-1.5 right-1.5 grid size-6 place-items-center rounded-sm text-subtle-foreground opacity-0 group-hover/card:opacity-100 hover:bg-accent hover:text-foreground focus-visible:opacity-100 pointer-coarse:opacity-100"
      >
        <SquareArrowOutUpRight className="size-3.5" />
      </button>
      {action && <div className="border-t px-2 py-1">{action}</div>}
    </div>
  );
}
