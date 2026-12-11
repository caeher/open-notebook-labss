import type { Note, PropertyValue } from "@/lib/types";

function readValue(raw: string): PropertyValue {
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return value;
    if (Array.isArray(value) && value.every(item => typeof item === "string")) return value;
  } catch { /* El frontmatter también admite texto simple. */ }
  return raw;
}

export function readMarkdownFile(source: string, filename: string) {
  const header = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(source);
  const properties: Record<string, PropertyValue> = Object.create(null);
  let title = filename.replace(/\.(md|markdown)$/i, "");
  let tags: string[] = [];
  if (header) for (const line of header[1].split(/\r?\n/)) {
    const split = line.indexOf(":");
    if (split < 1) continue;
    const key = line.slice(0, split).trim();
    const value = readValue(line.slice(split + 1).trim());
    if (key === "title") title = String(value);
    else if (key === "tags") tags = Array.isArray(value) ? value : String(value).split(",").map(tag => tag.trim()).filter(Boolean);
    else properties[key] = value;
  }
  return {title, tags, properties, content: source.slice(header?.[0].length ?? 0)};
}

export function writeMarkdownFile(note: Note): string {
  const fields = {...note.properties, title: note.title, tags: note.tags};
  const header = Object.entries(fields).map(([key, value]) => key + ": " + JSON.stringify(value));
  return ["---", ...header, "---", note.content].join("\n");
}
