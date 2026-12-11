import type { Reference } from "@/lib/types";

export type CitationStyle = "ieee" | "apa" | "vancouver";

export const STYLE_OPTIONS: { value: CitationStyle; label: string }[] = [
  { value: "ieee", label: "IEEE" },
  { value: "apa", label: "APA" },
  { value: "vancouver", label: "Vancouver" },
];

/** citation-js es pesada: se carga la primera vez que se formatea o importa. */
let loading: Promise<typeof import("./citation-engine")> | undefined;
const engine = () => (loading ??= import("./citation-engine"));

export const formatReferences = async (references: Reference[], style: CitationStyle = "ieee") =>
  references.length === 0 ? [] : (await engine()).format(references, style);

export const toBibtex = async (references: Reference[]) => (await engine()).toBibtex(references);

/** Admite BibTeX, un DOI o su URL. */
export const importReferences = async (input: string) => (await engine()).parse(input);

export const authorsOf = ({ author = [] }: Reference) => {
  const names = author.map((person) => person.family ?? person.literal ?? person.given ?? "");
  return names.length > 2 ? `${names[0]} et al.` : names.join(" y ");
};

export const yearOf = (reference: Reference) => reference.issued?.["date-parts"]?.[0]?.[0];
