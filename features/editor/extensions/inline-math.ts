import { InputRule, mergeAttributes, Node } from "@tiptap/core";
import { ReactNodeViewRenderer } from "@tiptap/react";
import { InlineMathView } from "../nodes/inline-math-view";

/** Ecuación en línea: `$E = mc^2$`. */
export const InlineMath = Node.create({
  name: "inlineMath",
  group: "inline",
  inline: true,
  atom: true,
  addAttributes: () => ({ source: { default: "" } }),
  parseHTML: () => [{ tag: "span[data-inline-math]" }],
  renderHTML: ({ HTMLAttributes }) => ["span", mergeAttributes(HTMLAttributes, { "data-inline-math": "" })],
  addNodeView: () => ReactNodeViewRenderer(InlineMathView, { as: "span", stopEvent: ({ event }) => event.target instanceof HTMLInputElement }),
  addInputRules() {
    return [
      new InputRule({
        find: /(?<!\$)\$([^\s$](?:[^$\n]*[^\s$])?)\$$/,
        handler: ({ range, match, chain }) => {
          chain().insertContentAt(range, { type: this.name, attrs: { source: match[1] } }).run();
        },
      }),
    ];
  },
  markdownTokenName: "inlineMath",
  markdownTokenizer: {
    name: "inlineMath",
    level: "inline",
    start: (src) => src.indexOf("$"),
    tokenize: (src) => {
      const match = /^\$([^\s$](?:[^$\n]*[^\s$])?)\$(?!\d)/.exec(src);
      return match ? { type: "inlineMath", raw: match[0], text: match[1] } : undefined;
    },
  },
  parseMarkdown: (token) => ({ type: "inlineMath", attrs: { source: token.text ?? "" } }),
  renderMarkdown: (node) => `$${node.attrs?.source ?? ""}$`,
});
