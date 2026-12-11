import { ChartSpline, Table2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type ChartConfig,
} from "ues-ui";
import { IconButton } from "@/components/common/icon-button";
import { PreviewError } from "./preview-error";
import type { PreviewProps } from "./index";

interface ChartSpec {
  type: "line" | "bar";
  title?: string;
  x: string;
  series: string[];
  data: Record<string, string | number>[];
}

const MAX_SERIES = 5;

function parseSpec(source: string): ChartSpec | null {
  try {
    const spec = JSON.parse(source) as Partial<ChartSpec>;
    const valid =
      (spec.type === "line" || spec.type === "bar") &&
      typeof spec.x === "string" &&
      Array.isArray(spec.series) &&
      spec.series.length > 0 &&
      spec.series.length <= MAX_SERIES &&
      Array.isArray(spec.data);
    return valid ? (spec as ChartSpec) : null;
  } catch {
    return null;
  }
}

/** Las claves pueden llevar espacios o signos; los colores usan su posición. */
const color = (index: number) => `var(--chart-${index + 1})`;

export default function ChartPreview({ source }: PreviewProps) {
  const spec = useMemo(() => parseSpec(source), [source]);
  const [asTable, setAsTable] = useState(false);
  if (!spec) {
    return <PreviewError>Revisa el JSON: se necesitan type, x, series (1 a {MAX_SERIES}) y data.</PreviewError>;
  }

  const config: ChartConfig = Object.fromEntries(spec.series.map((name, i) => [name, { label: name, color: color(i) }]));
  const common = (
    <>
      <CartesianGrid vertical={false} />
      <XAxis dataKey={spec.x} tickLine={false} axisLine={false} tickMargin={8} />
      <YAxis
        width={44}
        tickLine={false}
        axisLine={false}
        domain={spec.type === "bar" ? [0, "auto"] : ["auto", "auto"]}
      />
      <ChartTooltip content={<ChartTooltipContent indicator="line" />} cursor={{ strokeOpacity: 0.4, fillOpacity: 0.3 }} />
      {spec.series.length > 1 && <ChartLegend content={<ChartLegendContent />} />}
    </>
  );

  return (
    <figure className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <figcaption className="text-sm font-medium">{spec.title}</figcaption>
        <IconButton
          label={asTable ? "Ver gráfica" : "Ver tabla"}
          size="icon-xs"
          aria-pressed={asTable}
          onClick={() => setAsTable(!asTable)}
        >
          {asTable ? <ChartSpline /> : <Table2 />}
        </IconButton>
      </div>
      {asTable ? (
        <Table>
          <TableHeader>
            <TableRow>
              {[spec.x, ...spec.series].map((name) => (
                <TableHead key={name}>{name}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {spec.data.map((row, i) => (
              <TableRow key={i}>
                {[spec.x, ...spec.series].map((name) => (
                  <TableCell key={name} className="tabular">
                    {row[name]}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <ChartContainer config={config} className="aspect-auto h-64 w-full">
          {spec.type === "line" ? (
            <LineChart data={spec.data} margin={{ top: 8, right: 12 }}>
              {common}
              {spec.series.map((name, i) => (
                <Line
                  key={name}
                  dataKey={name}
                  type="monotone"
                  stroke={color(i)}
                  strokeWidth={2}
                  dot={{ r: 4, fill: color(i), stroke: "var(--card)", strokeWidth: 2 }}
                  isAnimationActive={false}
                />
              ))}
            </LineChart>
          ) : (
            <BarChart data={spec.data} margin={{ top: 8, right: 12 }} barGap={2}>
              {common}
              {spec.series.map((name, i) => (
                <Bar key={name} dataKey={name} fill={color(i)} radius={[4, 4, 0, 0]} maxBarSize={40} isAnimationActive={false} />
              ))}
            </BarChart>
          )}
        </ChartContainer>
      )}
    </figure>
  );
}
