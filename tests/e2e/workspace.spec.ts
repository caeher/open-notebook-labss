import type { VaultSnapshot } from "@/lib/types";
import { readFile } from "node:fs/promises";
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("explores the notebook and scientific previews", async ({page}) => {
  await page.goto("/");
  const ribbon = page.getByRole("navigation", {name: "Cinta de herramientas"});
  await expect(ribbon).toBeVisible();
  const audit = async () => {
    const report = await new AxeBuilder({page}).analyze();
    expect.soft(report.violations.filter(v => ["serious","critical"].includes(v.impact ?? "")).map(v => ({id:v.id, nodes:v.nodes.map(n => ({target:n.target, summary:n.failureSummary}))}))).toEqual([]);
  };
  const shot = (name: string) => process.env.UPDATE_SCREENSHOTS && page.screenshot({path: "docs/screenshots/" + name + ".png", animations: "disabled"});
  const open = async (title: string) => {
    await page.keyboard.press("Control+o");
    await page.getByPlaceholder("Buscar o crear una nota…").fill(title);
    await page.getByRole("option").filter({hasText:title}).first().click();
    await expect(page.getByLabel("Contenido de " + title)).toBeVisible();
  };
  await open("Química del grano");
  await shot("workspace-light");
  await ribbon.getByLabel("Usar tema oscuro").click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await shot("workspace-dark");
  await audit();
  await ribbon.getByLabel("Usar tema claro").click();
  await page.locator(".katex").last().scrollIntoViewIfNeeded();
  await shot("chemical-equations");
  await open("Cafeína");
  await page.getByRole("img", {name: /Diagrama Mermaid/}).scrollIntoViewIfNeeded();
  await shot("molecular-diagram");
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog")).toBeVisible();
  await shot("commands");
  await page.keyboard.press("Escape");
  for (const [label, filename] of [["Grafo global","graph"],["Preguntar al cuaderno","assistant"],["Referencias","references"]]) {
    await ribbon.getByLabel(label, {exact:true}).click();
    await expect(page.getByRole("tab", {selected:true}).first()).toBeVisible();
    if (filename === "graph") await expect(page.getByRole("button", {name:"Lista de conexiones"}).first()).toBeVisible();
    if (filename === "references") await expect(page.getByRole("table").first()).toBeVisible();
    if (filename === "assistant") {
      await page.getByRole("button", {name:"¿Cómo se calcula Fv/Fm?"}).click();
      await expect(page.getByRole("list", {name:"Notas fuente"})).toBeVisible();
    }
    await shot(filename);
    await audit();
  }
  await page.setViewportSize({width: 390, height: 844});
  await page.getByRole("button", {name:"Archivos",exact:true}).last().click();
  await expect(page.getByRole("tree")).toBeVisible();
  await audit();
});

test("creates links and persists editable chemical notation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("tree")).toBeVisible();
  await page.keyboard.press("Alt+n");
  const editor = page.locator(".note-content[contenteditable=true]").last();
  await editor.click();
  await page.keyboard.type("[[Carbono disuelto");
  const suggestion = page.getByRole("option").filter({hasText: "Crear nota"});
  await suggestion.click();
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await page.keyboard.type(String.raw`$\ce{2H2 + O2 -> 2H2O}$`);
  await expect(editor.locator(".katex-mathml")).toHaveCount(1);
  await expect.poll(() => page.evaluate(() => Object.entries(localStorage)
    .filter(([key]) => key.startsWith("open-notebook-labs:vault:v1"))
    .some(([,raw]) => raw.includes("[[Carbono disuelto]]") && raw.includes("2H2 + O2 -> 2H2O")))).toBe(true);
  await page.reload();
  await expect(page.locator(".note-content .katex-mathml")).toHaveCount(1);
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", {name:"Exportar nota", exact:true}).click();
  const download = await downloading;
  expect(await readFile((await download.path())!, "utf8")).toContain(String.raw`$\ce{2H2 + O2 -> 2H2O}$`);
  const note = page.locator(".note-content[contenteditable=true]").last();
  await note.click();
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Enter");
  await page.keyboard.type("/secuencia");
  await page.getByRole("option", {name: /Diagrama de secuencia/}).click();
  await expect(page.getByRole("img", {name: /Diagrama Mermaid/})).toBeVisible();
  const diagram = page.getByRole("img", {name:/Diagrama Mermaid/});
  const light = await diagram.innerHTML();
  await page.getByRole("button", {name:"Usar tema oscuro"}).click();
  await expect.poll(() => diagram.innerHTML()).not.toBe(light);
  await diagram.hover();
  await page.getByRole("button", {name:"Editar: Diagrama Mermaid"}).click();
  await page.getByRole("textbox", {name:"Código fuente: Diagrama Mermaid"}).fill("esto no es un diagrama");
  await expect(page.getByRole("alert").filter({hasText:"error de sintaxis"})).toBeVisible();
});

test("keeps a large tree keyboard navigable", async ({page}) => {
  await page.goto("/");
  await expect(page.getByRole("tree")).toBeVisible();
  await page.keyboard.press("Alt+n");
  const key = "open-notebook-labs:vault:v1";
  await expect.poll(() => page.evaluate(k => localStorage.getItem(k) !== null, key)).toBe(true);
  await page.evaluate(k => {
    const vault: VaultSnapshot = JSON.parse(localStorage.getItem(k)!);
    const sample = vault.notes[0];
    vault.notes = Array.from({length:600}, (_, i) => ({...sample, folderId:null, id:"test-"+i, title:"Muestra "+String(i).padStart(3,"0"), content:""}));
    vault.folders = [];
    localStorage.setItem(k, JSON.stringify(vault));
  }, key);
  await page.reload();
  const rows = page.getByRole("treeitem");
  await expect(rows.first()).toBeVisible();
  expect(await rows.count()).toBeLessThan(100);
  await rows.first().focus();
  await page.keyboard.press("End");
  await expect(page.getByRole("treeitem",{name:"Muestra 599"})).toBeFocused();
  await page.keyboard.press("Home");
  await expect(page.getByRole("treeitem",{name:"Muestra 000"})).toBeFocused();
});
