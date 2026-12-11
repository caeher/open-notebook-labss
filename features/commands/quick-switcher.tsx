import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { CornerDownLeft, FilePlus2, FileText } from "lucide-react";
import { useMemo, useState } from "react";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, Kbd } from "ues-ui";
import { useVaultStore } from "@/features/vault/store";
import { useWorkspaceStore } from "@/features/workspace/store";
import { normalizeTitle } from "@/lib/vault/links";

/** Selector rápido de notas (Ctrl/⌘+O), ordenado por edición reciente. */
export function QuickSwitcher() {
  const open = useWorkspaceStore((state) => state.overlay === "switcher");
  const { setOverlay, openNote } = useWorkspaceStore();
  const notes = useVaultStore((state) => state.notes);
  const folders = useVaultStore((state) => state.folders);
  const createNote = useVaultStore((state) => state.createNote);
  const [query, setQuery] = useState("");

  const recent = useMemo(() => [...notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)), [notes]);
  const exists = notes.some((note) => normalizeTitle(note.title) === normalizeTitle(query));

  const close = () => {
    setOverlay(null);
    setQuery("");
  };
  const choose = (noteId: string, newTab: boolean) => {
    close();
    openNote(noteId, { newTab });
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={(value) => (value ? setOverlay("switcher") : close())}
      title="Abrir nota"
      description="Busca una nota por su título"
    >
      <CommandInput placeholder="Buscar o crear una nota…" value={query} onValueChange={setQuery} />
      <CommandList className="max-h-[min(420px,60vh)]">
        <CommandEmpty>No hay notas con ese título.</CommandEmpty>
        <CommandGroup heading="Notas">
          {recent.map((note) => (
            <CommandItem
              key={note.id}
              value={`${note.title} ${note.id}`}
              onSelect={() => choose(note.id, false)}
              onKeyDown={(event) => event.key === "Enter" && (event.ctrlKey || event.metaKey) && choose(note.id, true)}
            >
              <FileText />
              <span className="min-w-0 flex-1 truncate">{note.title}</span>
              <span className="truncate text-xs text-subtle-foreground">
                {folders.find((folder) => folder.id === note.folderId)?.name ?? "Raíz"} ·{" "}
                {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true, locale: es })}
              </span>
            </CommandItem>
          ))}
        </CommandGroup>
        {query.trim() && !exists && (
          <CommandGroup heading="Crear">
            <CommandItem
              value={`crear ${query}`}
              onSelect={async () => {
                const note = await createNote({ title: query });
                if (note) choose(note.id, true);
              }}
            >
              <FilePlus2 />
              Crear «{query.trim()}»
            </CommandItem>
          </CommandGroup>
        )}
      </CommandList>
      <footer className="flex items-center gap-3 border-t px-3 py-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Kbd>
            <CornerDownLeft className="size-3" />
          </Kbd>
          abrir
        </span>
        <span className="flex items-center gap-1">
          <Kbd>Ctrl</Kbd>+<Kbd>↵</Kbd> nueva pestaña
        </span>
        <span className="flex items-center gap-1">
          <Kbd>Esc</Kbd> cerrar
        </span>
      </footer>
    </CommandDialog>
  );
}
