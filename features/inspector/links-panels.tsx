import { Link2, Unlink } from "lucide-react";
import { useMemo } from "react";
import { toast } from "sonner";
import { Button } from "ues-ui";
import { EmptyState } from "@/components/common/empty-state";
import { HighlightText } from "@/components/common/highlight-text";
import { NoteLinkCard } from "@/components/common/note-link-card";
import { useVaultStore } from "@/features/vault/store";
import type { Note } from "@/lib/types";
import { findBacklinks, findUnlinkedMentions, linkFirstMention } from "@/lib/vault/links";

export function BacklinksPanel({ note }: { note: Note }) {
  const notes = useVaultStore((state) => state.notes);
  const backlinks = useMemo(() => findBacklinks(note, notes), [note, notes]);
  if (backlinks.length === 0) {
    return <EmptyState compact icon={Link2} title="Sin backlinks" description={`Ninguna nota enlaza a «${note.title}».`} />;
  }
  return (
    <div className="flex flex-col gap-2">
      {backlinks.map(({ note: source, context }) => (
        <NoteLinkCard key={source.id} noteId={source.id} title={source.title} snippet={<HighlightText text={context} query={note.title} />} />
      ))}
    </div>
  );
}

export function UnlinkedMentionsPanel({ note }: { note: Note }) {
  const notes = useVaultStore((state) => state.notes);
  const updateNote = useVaultStore((state) => state.updateNote);
  const mentions = useMemo(() => findUnlinkedMentions(note, notes), [note, notes]);
  if (mentions.length === 0) {
    return <EmptyState compact icon={Unlink} title="Sin menciones" description="No hay menciones de esta nota sin enlazar." />;
  }
  const link = (source: Note) => {
    void updateNote(source.id, { content: linkFirstMention(source.content, note.title) });
    toast.success(`Enlace creado en «${source.title}»`);
  };
  return (
    <div className="flex flex-col gap-2">
      {mentions.map(({ note: source, context }) => (
        <NoteLinkCard
          key={source.id}
          noteId={source.id}
          title={source.title}
          snippet={<HighlightText text={context} query={note.title} />}
          action={
            <Button size="xs" variant="ghost" onClick={() => link(source)}>
              <Link2 /> Enlazar
            </Button>
          }
        />
      ))}
    </div>
  );
}
