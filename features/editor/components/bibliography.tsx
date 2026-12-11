import type { Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import { useFormattedReferences } from "@/features/references/use-formatted-references";
import { useVaultStore } from "@/features/vault/store";
import { citedKeys } from "../extensions/citation";

/** Lista de referencias citadas en la nota, en formato IEEE. */
export function Bibliography({ editor }: { editor: Editor }) {
  const keys = useEditorState({ editor, selector: ({ editor }) => citedKeys(editor) });
  const references = useVaultStore((state) => state.references);
  const cited = keys.flatMap((key) => references.find((item) => item.id === key) ?? []);
  const formatted = useFormattedReferences(cited, "ieee");
  if (cited.length === 0) return null;
  return (
    <section aria-label="Referencias" className="mt-10 border-t pt-5">
      <h2 className="text-eyebrow mb-3">Referencias</h2>
      <ol className="flex flex-col gap-2 text-sm leading-relaxed text-muted-foreground">
        {cited.map((reference) => (
          <li key={reference.id} data-reference={reference.id} className="grid grid-cols-[2rem_1fr]">
            <span className="tabular-nums">[{keys.indexOf(reference.id) + 1}]</span>
            <span className="[overflow-wrap:anywhere]">{formatted[reference.id] ?? reference.title}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
