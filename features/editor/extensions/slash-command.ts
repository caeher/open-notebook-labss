import { Extension } from "@tiptap/core";
import { PluginKey } from "@tiptap/pm/state";
import Suggestion from "@tiptap/suggestion";
import { filterBlocks } from "../blocks";
import { suggestionRenderer, type SuggestionItem } from "../suggestions/renderer";

/** Menú `/` para insertar bloques. */
export const SlashCommand = Extension.create({
  name: "slashCommand",
  addProseMirrorPlugins() {
    return [
      Suggestion<SuggestionItem, SuggestionItem>({
        editor: this.editor,
        pluginKey: new PluginKey("slash-command"),
        char: "/",
        allow: ({ state, range }) => state.doc.resolve(range.from).parent.type.name === "paragraph",
        items: ({ query }) =>
          filterBlocks(query).map(({ id, title, icon, apply }) => ({
            id,
            title,
            icon,
            run: (editor, range) => apply(editor.chain().focus().deleteRange(range)).run(),
          })),
        command: ({ editor, range, props }) => props.run(editor, range),
        render: suggestionRenderer("Insertar bloque"),
      }),
    ];
  },
});
