import { matchesShortcut, formatShortcut, shortcutOf } from "@/features/commands/registry";
import { formatReferences } from "@/features/references/lib/citations";
import { sampleReferences } from "@/mocks/references";
import { readMarkdownFile, writeMarkdownFile } from "@/lib/vault/markdown-file";
import { expect, test, vi } from "vitest";
import { Editor } from "@tiptap/core";
import { contentExtensions } from "@/features/editor/extensions";
import { normalizeMarkdown } from "@/features/editor/normalize-markdown";
import { buildGraph } from "@/features/graph/build-graph";
import { documentSections, sectionNotes } from "@/features/document/compile";
import { buildLinks, extractWikilinks, renameWikilinks, findBacklinks } from "@/lib/vault/links";
import { createSampleVault } from "@/mocks/vault";

vi.mock("ues-ui", () => ({ cn: (...values: string[]) => values.join(" ") }));
const { notes, folders } = createSampleVault();
test.each(notes)("preserves Markdown for $title", (note) => {
  const editor = new Editor({ element: null, extensions: contentExtensions, content: note.content, contentType: "markdown" });
  try { expect(normalizeMarkdown(editor.getMarkdown())).toBe(note.content); }
  finally { editor.destroy(); }
});
test("indexes links, aliases and backlinks", () => {
  expect(extractWikilinks("[[Carbono|C]] `[[literal]]`")).toEqual(["Carbono"]);
  expect(renameWikilinks("[[Carbono|C]] `[[Carbono]]`", "Carbono", "Elemento")).toBe("[[Elemento|C]] `[[Carbono]]`");
  const links = buildLinks(notes);
  const target = notes.find(note => note.id === links[0].target)!;
  expect(findBacklinks(target, notes).map(hit => hit.note.id)).toContain(links[0].source);
});
test("retains every note in the tree and omits isolated nodes on request", () => {
  const links = buildLinks(notes);
  expect(sectionNotes(documentSections(folders, notes))).toHaveLength(notes.length);
  const {graph} = buildGraph({notes, folders, links, colorBy: "folder", resolveColor: () => "#000", filters: {tags: [], folders: [], showOrphans: false}});
  expect(graph.order).toBeLessThan(notes.length);
  expect(graph.nodes().every(id => graph.degree(id) > 0)).toBe(true);
});

test("preserves note properties and body on file transfer", () => {
  for (const note of notes) {
    const {title, tags, content, properties} = note;
    expect(readMarkdownFile(writeMarkdownFile(note), "sample.md")).toEqual({title, tags, content, properties});
  }
});

test("matches and displays the palette shortcut", () => {
  const shortcut = shortcutOf("app.commands")!;
  expect(matchesShortcut(new KeyboardEvent("keydown", {key: "k", ctrlKey: true}), shortcut)).toBe(true);
  expect(formatShortcut(shortcut)).toBe("Ctrl+K");
});

test.each(["ieee", "apa", "vancouver"] as const)("formats the bibliography as %s", async (style) => {
  const [entry] = await formatReferences([sampleReferences[0]], style);
  expect(entry).toContain(sampleReferences[0].title.slice(0, 12));
});
