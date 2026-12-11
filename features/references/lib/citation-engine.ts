import { Cite, plugins } from "@citation-js/core";
import "@citation-js/plugin-bibtex";
import "@citation-js/plugin-csl";
import "@citation-js/plugin-doi";
import type { Reference } from "@/lib/types";
import type { CitationStyle } from "./citations";
import { IEEE_CSL } from "./ieee-csl";

const csl = plugins.config.get("@csl") as { styles: { add: (name: string, xml: string) => void } };
csl.styles.add("ieee", IEEE_CSL);

const DOI = /10\.\d{4,9}\/\S+/;

type CiteInput = ConstructorParameters<typeof Cite>[0];
const toCite = (references: Reference[]) => new Cite(structuredClone(references) as CiteInput);

/** Una cadena por referencia, en el mismo orden de entrada. */
export function format(references: Reference[], style: CitationStyle): string[] {
  return references.map((reference) =>
    String(toCite([reference]).format("bibliography", { format: "text", style, lang: "es-ES" }))
      .trim()
      // La numeración la pone la interfaz según el orden de aparición.
      .replace(/^(\[\d+\]|\d+\.)\s*/, ""),
  );
}

export const toBibtex = (references: Reference[]) => String(toCite(references).format("bibtex"));

const clean = (text: unknown) =>
  typeof text === "string" ? text.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim() : undefined;

const slug = (text: string) =>
  text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]/g, "");

export async function parse(input: string): Promise<Reference[]> {
  const text = input.trim();
  const doi = text.startsWith("@") ? undefined : DOI.exec(text)?.[0];
  if (!doi && !text.startsWith("@")) throw new Error("Escribe un DOI o pega una entrada BibTeX.");
  const { data } = await Cite.async(doi ?? text);
  return (data as unknown as Reference[]).map((item) => {
    const year = item.issued?.["date-parts"]?.[0]?.[0] ?? "";
    const author = item.author?.[0];
    const key = item["citation-key" as keyof Reference] as string | undefined;
    const id = doi ? slug(author?.family ?? author?.literal ?? "fuente") + year : (key ?? String(item.id));
    return {
      id: id.replace(/[\s\]]/g, ""),
      type: item.type,
      title: clean(item.title) || "Sin título",
      author: item.author?.map(({ family, given, literal }) => ({ family, given, literal })),
      issued: item.issued,
      "container-title": clean(item["container-title"]),
      volume: item.volume,
      issue: item.issue,
      page: item.page,
      publisher: item.publisher,
      DOI: item.DOI,
      URL: item.URL,
    };
  });
}
