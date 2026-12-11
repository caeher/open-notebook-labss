import { InputRule, mergeAttributes, Node } from "@tiptap/core";
import { PluginKey } from "@tiptap/pm/state";
import { ReactNodeViewRenderer } from "@tiptap/react";
import Suggestion from "@tiptap/suggestion";
import { FilePlus2, FileText } from "lucide-react";
import { useVaultStore } from "@/features/vault/store";
import { normalizeTitle } from "@/lib/vault/links";
import { WikilinkView } from "../nodes/wikilink-view";
import { suggestionRenderer, type SuggestionItem } from "../suggestions/renderer";

const INSIDE = /^([^\]|\n]+)(?:\|([^\]\n]+))?$/;

const parseInside = (text: string) => {
  const match = INSIDE.exec(text);
  return match && { title: match[1].trim(), alias: match[2]?.trim() ?? null };
};

function suggestNotes(query: string): SuggestionItem[] {
  const wanted = normalizeTitle(query);
  const { notes, folders } = useVaultStore.getState();
  const items: SuggestionItem[] = notes
    .filter((note) => normalizeTitle(note.title).includes(wanted))
    .slice(0, 8)
    .map((note) => ({
      id: note.id,
      title: note.title,
      hint: folders.find((folder) => folder.id === note.folderId)?.name,
      icon: FileText,
      run: (editor, range) =>
        editor
          .chain()
          .focus()
          .insertContentAt(range, [{ type: "wikilink", attrs: { title: note.title } }, { type: "text", text: " " }])
          .run(),
    }));
  if (wanted && !/[[\]|#]/.test(query) && !notes.some((note) => normalizeTitle(note.title) === wanted)) {
    items.push({
      id: "create",
      title: query.trim(),
      hint: "Crear nota",
      icon: FilePlus2,
      run: (editor, range) => {
        editor.chain().focus().insertContentAt(range, { type: "wikilink", attrs: { title: query.trim() } }).run();
        void useVaultStore.getState().createNote({ title: query.trim() });
      },
    });
  }
  return items;
}

/** Enlace entre notas: `[[Nota]]` o `[[Nota|texto visible]]`. */
export const Wikilink = Node.create({
  name: "wikilink",
  group: "inline",
  inline: true,
  atom: true,
  addAttributes: () => ({ title: { default: "" }, alias: { default: null } }),
  parseHTML: () => [{ tag: "span[data-wikilink]" }],
  renderHTML: ({ node, HTMLAttributes }) => [
    "span",
    mergeAttributes(HTMLAttributes, { "data-wikilink": "" }),
    node.attrs.alias ?? node.attrs.title,
  ],
  renderText: ({ node }) => node.attrs.alias ?? node.attrs.title,
  addNodeView: () => ReactNodeViewRenderer(WikilinkView, { as: "span" }),
  addInputRules() {
    return [
      new InputRule({
        find: /\[\[([^[\]\n]+)\]\]$/,
        handler: ({ range, match, chain }) => {
          const attrs = parseInside(match[1]);
          if (attrs) chain().insertContentAt(range, { type: this.name, attrs }).run();
        },
      }),
    ];
  },
  addProseMirrorPlugins() {
    return [
      Suggestion<SuggestionItem, SuggestionItem>({
        editor: this.editor,
        pluginKey: new PluginKey("wikilink-suggestion"),
        char: "[[",
        allowSpaces: true,
        allowedPrefixes: null,
        items: ({ query }) => suggestNotes(query),
        command: ({ editor, range, props }) => props.run(editor, range),
        render: suggestionRenderer("Enlazar nota"),
      }),
    ];
  },
  markdownTokenName: "wikilink",
  markdownTokenizer: {
    name: "wikilink",
    level: "inline",
    start: (src) => src.indexOf("[["),
    tokenize: (src) => {
      const match = /^\[\[([^\]\n]+)\]\]/.exec(src);
      const attrs = match && parseInside(match[1]);
      return match && attrs ? { type: "wikilink", raw: match[0], ...attrs } : undefined;
    },
  },
  parseMarkdown: (token) => ({ type: "wikilink", attrs: { title: token.title, alias: token.alias } }),
  renderMarkdown: ({ attrs }) => (attrs?.alias ? `[[${attrs.title}|${attrs.alias}]]` : `[[${attrs?.title ?? ""}]]`),
});
