import { ListTree } from "lucide-react";
import { EmptyState } from "@/components/common/empty-state";
import { useEditorStore } from "@/features/editor/store";
import { useWorkspaceStore } from "@/features/workspace/store";
import type { Note } from "@/lib/types";

/** Títulos del Markdown, sin contar los que hay dentro de bloques de código. */
const headingsOf = (markdown: string) =>
  [...markdown.replace(/```[\s\S]*?```/g, "").matchAll(/^(#{1,4})\s+(.+)$/gm)].map((m) => ({
    level: m[1].length,
    text: m[2].replace(/[*_`]/g, ""),
  }));

export function OutlinePanel({ note }: { note: Note }) {
  const headings = headingsOf(note.content);
  const activePaneId = useWorkspaceStore((state) => state.activePaneId);
  const entry = useEditorStore((state) => state.mounted[activePaneId]);
  if (headings.length === 0) return <EmptyState compact icon={ListTree} title="Sin títulos" description="Añade títulos con # para ver el esquema." />;
  const minLevel = Math.min(...headings.map((h) => h.level));

  const jump = (index: number) => {
    if (!entry || entry.noteId !== note.id) return;
    const target = entry.editor.view.dom.querySelectorAll("h1, h2, h3, h4")[index];
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <nav aria-label="Esquema de la nota">
      <ul>
        {headings.map((heading, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => jump(i)}
              style={{ paddingLeft: `${(heading.level - minLevel) * 14 + 8}px` }}
              className="w-full truncate rounded-md py-1 pr-2 text-left text-[13px] text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              {heading.text}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
