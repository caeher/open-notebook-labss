export type DiffOp = "same" | "add" | "del";
export interface DiffPart {
  op: DiffOp;
  text: string;
}

/** Subsecuencia común más larga: suficiente para notas de unos cientos de líneas. */
function diffSequences(a: string[], b: string[]): DiffPart[] {
  const n = a.length;
  const m = b.length;
  const table = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      table[i][j] = a[i] === b[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }
  const parts: DiffPart[] = [];
  const push = (op: DiffOp, text: string) => parts.push({ op, text });
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      push("same", a[i]);
      i += 1;
      j += 1;
    } else if (table[i + 1][j] >= table[i][j + 1]) push("del", a[i++]);
    else push("add", b[j++]);
  }
  while (i < n) push("del", a[i++]);
  while (j < m) push("add", b[j++]);
  return parts;
}

export type DiffLine =
  | { op: DiffOp; text: string }
  /** Línea modificada: se muestran las palabras que cambian dentro de ella. */
  | { op: "change"; words: DiffPart[] }
  /** Líneas sin cambios plegadas. */
  | { op: "skip"; count: number };

const CONTEXT = 1;

/** Palabras y signos por separado: un enlace nuevo se ve como «[[» y «]]» añadidos. */
const tokens = (line: string) => line.split(/([\p{L}\p{N}]+|\s+)/u).filter(Boolean);

export function diffLines(before: string, after: string): DiffLine[] {
  const parts = diffSequences(before.split("\n"), after.split("\n"));
  const lines: DiffLine[] = [];
  for (let k = 0; k < parts.length; k += 1) {
    const part = parts[k];
    const next = parts[k + 1];
    // Una línea borrada seguida de una añadida es, casi siempre, la misma línea editada.
    if (part.op === "del" && next?.op === "add" && part.text.trim() && next.text.trim()) {
      lines.push({ op: "change", words: diffSequences(tokens(part.text), tokens(next.text)) });
      k += 1;
    } else lines.push(part);
  }
  // Pliega lo que no cambia, dejando una línea de contexto a cada lado.
  const changed = lines.map((line) => line.op !== "same");
  const near = (index: number) => changed.slice(Math.max(0, index - CONTEXT), index + CONTEXT + 1).some(Boolean);
  const folded: DiffLine[] = [];
  lines.forEach((line, index) => {
    if (line.op !== "same" || near(index)) folded.push(line);
    else {
      const last = folded.at(-1);
      if (last?.op === "skip") last.count += 1;
      else folded.push({ op: "skip", count: 1 });
    }
  });
  return folded;
}

export function diffStats(before: string, after: string) {
  const parts = diffSequences(before.split("\n"), after.split("\n"));
  return {
    added: parts.filter((part) => part.op === "add").length,
    removed: parts.filter((part) => part.op === "del").length,
  };
}
