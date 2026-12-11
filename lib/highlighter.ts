import type { HighlighterCore } from "shiki/core";

export const CODE_LANGUAGES = [
  { value: "text", label: "Texto" },
  { value: "python", label: "Python" },
  { value: "r", label: "R" },
  { value: "julia", label: "Julia" },
  { value: "typescript", label: "TypeScript" },
  { value: "javascript", label: "JavaScript" },
  { value: "bash", label: "Bash" },
  { value: "sql", label: "SQL" },
  { value: "json", label: "JSON" },
  { value: "yaml", label: "YAML" },
  { value: "latex", label: "LaTeX" },
] as const;

/** Temas [claro, oscuro] compartidos por las notas y el asistente. */
export const CODE_THEMES = ["github-light", "github-dark"] as const;

export const isHighlighted = (language: string | null | undefined): language is string =>
  !!language && language !== "text" && CODE_LANGUAGES.some((item) => item.value === language);

let loading: Promise<HighlighterCore> | undefined;

export function loadHighlighter(): Promise<HighlighterCore> {
  return (loading ??= (async () => {
    const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
      import("shiki/core"),
      import("shiki/engine/javascript"),
    ]);
    return createHighlighterCore({
      engine: createJavaScriptRegexEngine({ forgiving: true }),
      themes: [import("shiki/themes/github-light.mjs"), import("shiki/themes/github-dark.mjs")],
      langs: [
        import("shiki/langs/python.mjs"),
        import("shiki/langs/r.mjs"),
        import("shiki/langs/julia.mjs"),
        import("shiki/langs/typescript.mjs"),
        import("shiki/langs/javascript.mjs"),
        import("shiki/langs/bash.mjs"),
        import("shiki/langs/sql.mjs"),
        import("shiki/langs/json.mjs"),
        import("shiki/langs/yaml.mjs"),
        import("shiki/langs/latex.mjs"),
      ],
    });
  })());
}
