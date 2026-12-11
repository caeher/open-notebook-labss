import { mergeAttributes, Node, type Editor } from "@tiptap/core";
import { PluginKey } from "@tiptap/pm/state";
import { ReactNodeViewRenderer } from "@tiptap/react";
import Suggestion from "@tiptap/suggestion";
import { Quote } from "lucide-react";
import { authorsOf, yearOf } from "@/features/references/lib/citations";
import { useVaultStore } from "@/features/vault/store";
import { CitationView } from "../nodes/citation-view";
import { suggestionRenderer, type SuggestionItem } from "../suggestions/renderer";

/** Claves citadas en el documento, por orden de aparición y sin repetir. */
export function citedKeys(editor: Editor): string[] {
  const keys = new Set<string>();
  editor.state.doc.descendants((node) => {
    if (node.type.name === "citation") keys.add(node.attrs.key);
  });
  return [...keys];
}

/** Cita bibliográfica: `[@clave]`. */
export const Citation = Node.create({
  name: "citation",
  group: "inline",
  inline: true,
  atom: true,
  addAttributes: () => ({ key: { default: "" } }),
  parseHTML: () => [{ tag: "span[data-citation]" }],
  renderHTML: ({ HTMLAttributes }) => ["span", mergeAttributes(HTMLAttributes, { "data-citation": "" })],
  addNodeView: () => ReactNodeViewRenderer(CitationView, { as: "span" }),
  addProseMirrorPlugins() {
    return [
      Suggestion<SuggestionItem, SuggestionItem>({
        editor: this.editor,
        pluginKey: new PluginKey("citation-suggestion"),
        char: "@",
        items: ({ query }) =>
          useVaultStore
            .getState()
            .references.filter((item) =>
              `${item.id} ${item.title} ${authorsOf(item)}`.toLowerCase().includes(query.toLowerCase()),
            )
            .slice(0, 8)
            .map((item) => ({
              id: item.id,
              title: item.title,
              hint: `${authorsOf(item)} ${yearOf(item) ?? ""}`,
              icon: Quote,
              run: (editor, range) =>
                editor.chain().focus().insertContentAt(range, { type: "citation", attrs: { key: item.id } }).run(),
            })),
        command: ({ editor, range, props }) => props.run(editor, range),
        render: suggestionRenderer("Insertar cita"),
      }),
    ];
  },
  markdownTokenName: "citation",
  markdownTokenizer: {
    name: "citation",
    level: "inline",
    start: (src) => src.indexOf("[@"),
    tokenize: (src) => {
      const match = /^\[@([^\]\s]+)\]/.exec(src);
      return match ? { type: "citation", raw: match[0], text: match[1] } : undefined;
    },
  },
  parseMarkdown: (token) => ({ type: "citation", attrs: { key: token.text ?? "" } }),
  renderMarkdown: (node) => `[@${node.attrs?.key ?? ""}]`,
});
