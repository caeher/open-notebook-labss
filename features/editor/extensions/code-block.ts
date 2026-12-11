import { CodeBlock } from "@tiptap/extension-code-block";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { createHighlightPlugin, type Parser } from "prosemirror-highlight";
import { createParser } from "prosemirror-highlight/shiki";
import { CODE_THEMES, isHighlighted, loadHighlighter } from "@/lib/highlighter";
import { CodeBlockView } from "../nodes/code-block-view";

let shikiParser: Parser | undefined;

/** Mientras Shiki se descarga devuelve la promesa y el plugin reintenta. */
const parser: Parser = (options) => {
  if (!isHighlighted(options.language)) return [];
  if (shikiParser) return shikiParser(options);
  return loadHighlighter().then((highlighter) => {
    shikiParser = createParser(highlighter, {
      themes: { light: CODE_THEMES[0], dark: CODE_THEMES[1] },
      defaultColor: false,
    });
  });
};

export const HighlightedCodeBlock = CodeBlock.extend({
  addNodeView: () => ReactNodeViewRenderer(CodeBlockView),
  addProseMirrorPlugins() {
    return [...(this.parent?.() ?? []), createHighlightPlugin({ parser, nodeTypes: [this.name] })];
  },
});
