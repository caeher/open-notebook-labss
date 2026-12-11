import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("landing explains the app and exposes SEO and GEO metadata", async ({ page, request }) => {
  await page.goto("/landing");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/cuaderno de laboratorio/i);
  for (const name of ["Cómo funciona", "Funciones", "Markdown", "Tus datos", "Estado", "Preguntas"]) {
    await expect(page.getByRole("navigation", { name: "Secciones" }).getByRole("link", { name })).toBeAttached();
  }

  // La página se desplaza aunque el cuaderno bloquee el scroll de <body>.
  await page.mouse.wheel(0, 2000);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);

  // Las respuestas de las preguntas frecuentes están en el HTML aunque estén plegadas.
  const faq = page.locator("#faq details").first();
  await faq.locator("summary").click();
  await expect(faq).toHaveAttribute("open", "");

  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/landing$/);
  await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute("content", /opengraph-image/);

  const jsonLd = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
  const types = jsonLd["@graph"].map((node: { "@type": string }) => node["@type"]);
  expect(types).toEqual(expect.arrayContaining(["SoftwareApplication", "WebPage", "FAQPage", "HowTo"]));

  const report = await new AxeBuilder({ page }).analyze();
  expect(report.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")).map((v) => v.id)).toEqual([]);

  for (const [path, text] of [["/robots.txt", "Sitemap:"], ["/sitemap.xml", "/landing"], ["/llms.txt", "# Open Notebook Labs"]]) {
    const response = await request.get(path);
    expect(response.ok()).toBe(true);
    expect(await response.text()).toContain(text);
  }
  expect((await request.get("/landing/opengraph-image")).headers()["content-type"]).toBe("image/png");
});
