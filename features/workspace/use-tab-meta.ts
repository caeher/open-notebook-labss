import { BookOpenText, Bot, FileText, House, LibraryBig, Network, type LucideIcon } from "lucide-react";
import { useNote, useVaultStore } from "@/features/vault/store";
import type { TabView } from "./layout";

const VIEWS: Record<Exclude<TabView["kind"], "note" | "document">, { title: string; icon: LucideIcon }> = {
  home: { title: "Inicio", icon: House },
  graph: { title: "Grafo global", icon: Network },
  references: { title: "Referencias", icon: LibraryBig },
  assistant: { title: "Preguntar a la bóveda", icon: Bot },
};

export function useTabMeta(view: TabView): { title: string; icon: LucideIcon } {
  const note = useNote(view.kind === "note" ? view.noteId : null);
  const folderName = useVaultStore((state) =>
    view.kind === "document" && view.folderId ? state.folders.find((folder) => folder.id === view.folderId)?.name : undefined,
  );
  if (view.kind === "document") return { title: folderName ? `${folderName} (documento)` : "Documento completo", icon: BookOpenText };
  if (view.kind === "note") return { title: note?.title ?? "Nota eliminada", icon: FileText };
  return VIEWS[view.kind];
}
