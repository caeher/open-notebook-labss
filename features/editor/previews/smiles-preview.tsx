import SmilesDrawer from "smiles-drawer";
import { useEffect, useRef, useState } from "react";
import { cn } from "ues-ui";
import { useIsDark } from "@/lib/use-theme-tokens";
import { PreviewError } from "./preview-error";
import type { PreviewProps } from "./index";

const OPTIONS = { width: 420, height: 260, bondThickness: 1.2, padding: 16 };

export default function SmilesPreview({ source }: PreviewProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const isDark = useIsDark();
  const smiles = source.trim();
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    svg.replaceChildren();
    SmilesDrawer.parse(
      smiles,
      (tree) => {
        new SmilesDrawer.SvgDrawer(OPTIONS).draw(tree, svg, isDark ? "dark" : "light");
        setFailed(null);
      },
      () => setFailed(smiles),
    );
  }, [smiles, isDark]);

  return (
    <>
      <svg
        ref={svgRef}
        role="img"
        aria-label={`Estructura química ${smiles}`}
        className={cn("mx-auto h-60 w-full max-w-md", failed === smiles && "hidden")}
      />
      {failed === smiles && <PreviewError>La cadena SMILES no es válida.</PreviewError>}
    </>
  );
}
