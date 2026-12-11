import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.name}: ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const chips = ["Markdown", "LaTeX", "mhchem", "SMILES", "Mermaid", "BibTeX", "Grafo", "IA con citas"];

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#faf9f7",
          backgroundImage: "radial-gradient(circle at 90% 0%, rgba(156,28,32,0.16), transparent 55%)",
          color: "#1a1816",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 14,
              background: "#9c1c20",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 38,
              fontWeight: 700,
            }}
          >
            N
          </div>
          <div style={{ fontSize: 34, fontWeight: 600 }}>{site.name}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.08, letterSpacing: -1.5, maxWidth: 980 }}>
            El cuaderno de laboratorio que enlaza tus notas científicas
          </div>
          <div style={{ fontSize: 28, color: "#5a554d", maxWidth: 960, lineHeight: 1.35 }}>
            Ecuaciones, reacciones químicas, moléculas, diagramas, citas y un grafo de conocimiento. Código abierto.
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
          {chips.map((chip) => (
            <div
              key={chip}
              style={{
                display: "flex",
                padding: "8px 18px",
                borderRadius: 999,
                border: "2px solid #d9d4ca",
                background: "#ffffff",
                fontSize: 24,
                color: "#1a1816",
              }}
            >
              {chip}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
