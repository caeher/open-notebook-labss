import blanco from "./metodos/blanco.md";
import type { Folder, Note, PropertyValue, VaultSnapshot } from "@/lib/types";
import clorogenico from "./compuestos/clorogenico.md";
import cafeina from "./compuestos/cafeina.md";
import conductancia from "./conceptos/conductancia.md";
import farquhar from "./conceptos/farquhar.md";
import fluorescencia from "./conceptos/fluorescencia.md";
import fotoinhibicion from "./conceptos/fotoinhibicion.md";
import fotosintesis from "./conceptos/fotosintesis.md";
import curvas from "./experimentos/curvas.md";
import quimica from "./experimentos/quimica.md";
import resultados from "./experimentos/resultados.md";
import damatta from "./literatura/damatta.md";
import ideas from "./literatura/ideas.md";
import analisis from "./metodos/analisis.md";
import extraccion from "./metodos/extraccion.md";
import protocolo from "./metodos/protocolo-fluorescencia.md";
import diseno from "./proyecto/diseno.md";
import hipotesis from "./proyecto/hipotesis.md";
import inicio from "./proyecto/inicio.md";

const folders: Folder[] = [
  { id: "proyecto", name: "Proyecto", parentId: null },
  { id: "conceptos", name: "Conceptos", parentId: null },
  { id: "metodos", name: "Métodos", parentId: null },
  { id: "experimentos", name: "Experimentos", parentId: null },
  { id: "compuestos", name: "Compuestos", parentId: "experimentos" },
  { id: "literatura", name: "Literatura", parentId: null },
];

/** [id, carpeta, archivo] */
const files: [string, string | null, string][] = [
  ["cafe-bajo-sombra", "proyecto", inicio],
  ["hipotesis", "proyecto", hipotesis],
  ["diseno", "proyecto", diseno],
  ["fotosintesis-c3", "conceptos", fotosintesis],
  ["farquhar", "conceptos", farquhar],
  ["fluorescencia", "conceptos", fluorescencia],
  ["fotoinhibicion", "conceptos", fotoinhibicion],
  ["conductancia", "conceptos", conductancia],
  ["protocolo-fluorescencia", "metodos", protocolo],
  ["extraccion", "metodos", extraccion],
  ["analisis", "metodos", analisis],
  ["resultados", "experimentos", resultados],
  ["curvas", "experimentos", curvas],
  ["quimica", "experimentos", quimica],
  ["cafeina", "compuestos", cafeina],
  ["clorogenico", "compuestos", clorogenico],
  ["damatta", "literatura", damatta],
  ["ideas", null, ideas],
  ["blanco", "metodos", blanco],
];

function parseValue(key: string, raw: string): PropertyValue {
  if (key === "lenguajes") return raw.split(",").map((item) => item.trim());
  if (raw === "true" || raw === "false") return raw === "true";
  return raw !== "" && !Number.isNaN(Number(raw)) ? Number(raw) : raw;
}

function parseNote([id, folderId, file]: (typeof files)[number]): Note {
  const source = file.replace(/\r\n/g, "\n");
  const [, header = "", content = source] = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(source) ?? [];
  const meta = Object.fromEntries(
    header.split("\n").map((line) => {
      const at = line.indexOf(":");
      return [line.slice(0, at).trim(), line.slice(at + 1).trim()];
    }),
  );
  const { title, tags, created, ...rest } = meta;
  const date = new Date(`${created}T15:00:00Z`).toISOString();
  return {
    id,
    folderId,
    title,
    content: content.trim(),
    tags: tags.split(",").map((tag) => tag.trim()),
    properties: Object.fromEntries(Object.entries(rest).map(([k, v]) => [k, parseValue(k, v)])),
    createdAt: date,
    updatedAt: date,
  };
}

export const createSampleVault = (): VaultSnapshot => ({
  folders: structuredClone(folders),
  notes: files.map(parseNote),
});

/** Investigación nueva: una nota de inicio que explica cómo empezar. */
export function createEmptyVault(name: string): VaultSnapshot {
  const now = new Date().toISOString();
  return {
    folders: [],
    notes: [
      {
        id: crypto.randomUUID(),
        title: name,
        folderId: null,
        content: [
          "Nota de inicio de la investigación. Úsala como mapa: enlaza aquí la pregunta, la hipótesis y los resultados.",
          "",
          "## Pregunta de investigación",
          "",
          "> ¿Qué quieres averiguar?",
          "",
          "## Próximos pasos",
          "",
          "- [ ] Escribir la [[Hipótesis]]",
          "- [ ] Reunir la literatura clave",
        ].join("\n"),
        tags: ["inicio"],
        properties: { estado: "en curso" },
        createdAt: now,
        updatedAt: now,
      },
    ],
  };
}
