import { InputRule } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { ImageView } from "../nodes/image-view";
import { CharacterCount } from "@tiptap/extension-character-count";
import { Highlight } from "@tiptap/extension-highlight";
import { Image } from "@tiptap/extension-image";
import { TaskItem, TaskList } from "@tiptap/extension-list";
import { Placeholder } from "@tiptap/extension-placeholder";
import { TableKit } from "@tiptap/extension-table";
import { Typography } from "@tiptap/extension-typography";
import { Markdown } from "@tiptap/markdown";
import StarterKit from "@tiptap/starter-kit";
import { Citation } from "./citation";
import { HighlightedCodeBlock } from "./code-block";
import { InlineMath } from "./inline-math";
import { SlashCommand } from "./slash-command";
import { ChartBlock, MathBlock, MermaidBlock, SmilesBlock } from "./source-block";
import { Wikilink } from "./wikilink";

/** Todo lo que define el formato del documento y su conversión a Markdown. */
export const contentExtensions = [
  StarterKit.configure({
    codeBlock: false,
    link: { openOnClick: false, defaultProtocol: "https" },
  }),
  HighlightedCodeBlock,
  Highlight,
  Image.extend({ addNodeView: () => ReactNodeViewRenderer(ImageView) }),
  TableKit.configure({ table: { resizable: false } }),
  TaskList,
  TaskItem.configure({ nested: true }),
  InlineMath,
  MathBlock,
  SmilesBlock,
  MermaidBlock,
  ChartBlock,
  Wikilink,
  Citation,
  Markdown,
];

export const editorExtensions = [
  ...contentExtensions,
  Typography.extend({
    addInputRules() {
      return (this.parent?.() ?? []).map((rule) => new InputRule({
        ...rule,
        handler(props) {
          const cursor = props.state.selection.$from;
          const prefix = cursor.parent.textBetween(0, cursor.parentOffset);
          // Antes del cierre de la fórmula, su fuente todavía es texto normal.
          if ((prefix.match(/(?<!\\)\$/g)?.length ?? 0) % 2) return null;
          return rule.handler(props);
        },
      }));
    },
  }),
  CharacterCount,
  SlashCommand,
  Placeholder.configure({ placeholder: "Escribe, pulsa / para insertar bloques o [[ para enlazar una nota…" }),
];
