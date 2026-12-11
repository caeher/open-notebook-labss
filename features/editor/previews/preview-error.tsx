import { TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

export function PreviewError({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="flex items-center gap-2 rounded-md bg-warning-subtle px-3 py-2 text-sm text-warning">
      <TriangleAlert className="size-4 shrink-0" />
      <span>{children}</span>
    </p>
  );
}
