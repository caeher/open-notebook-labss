import { NodeViewWrapper, type ReactNodeViewProps } from "@tiptap/react";
import type { MouseEvent } from "react";
import { cn, HoverCard, HoverCardContent, HoverCardTrigger } from "ues-ui";
import { useVaultStore } from "@/features/vault/store";
import { useWorkspaceStore } from "@/features/workspace/store";
import { normalizeTitle, toPlainText } from "@/lib/vault/links";

export function WikilinkView({ node, selected }: ReactNodeViewProps) {
  const { title, alias } = node.attrs as { title: string; alias: string | null };
  const target = useVaultStore((state) =>
    state.notes.find((note) => normalizeTitle(note.title) === normalizeTitle(title)),
  );

  const open = async (event: MouseEvent) => {
    const newTab = event.ctrlKey || event.metaKey;
    const note = target ?? (await useVaultStore.getState().createNote({ title }));
    if (note) useWorkspaceStore.getState().openNote(note.id, { newTab });
  };

  const link = (
    <button
      type="button"
      onClick={open}
      title={target ? undefined : "La nota aún no existe: clic para crearla"}
      className={cn(
        "cursor-pointer rounded-xs text-brand-foreground underline decoration-brand-foreground/30 underline-offset-4 hover:decoration-current",
        !target && "opacity-60 decoration-dashed",
        selected && "bg-brand-subtle",
      )}
    >
      {alias ?? title}
    </button>
  );

  return (
    <NodeViewWrapper as="span">
      {target ? (
        <HoverCard openDelay={450}>
          <HoverCardTrigger asChild>{link}</HoverCardTrigger>
          <HoverCardContent className="w-80 text-sm">
            <p className="font-medium">{target.title}</p>
            <p className="mt-1 line-clamp-5 text-xs leading-relaxed text-muted-foreground">
              {toPlainText(target.content) || "Nota vacía"}
            </p>
          </HoverCardContent>
        </HoverCard>
      ) : (
        link
      )}
    </NodeViewWrapper>
  );
}
