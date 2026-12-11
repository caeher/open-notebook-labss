import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn, Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "ues-ui";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  /** Versión reducida para paneles laterales. */
  compact?: boolean;
}

export function EmptyState({ icon: Icon, title, description, action, compact }: EmptyStateProps) {
  return (
    <Empty className={cn("h-full", compact && "h-auto gap-3 p-6 md:p-6")}>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon />
        </EmptyMedia>
        <EmptyTitle className={cn(compact && "text-sm")}>{title}</EmptyTitle>
        {description && (
          <EmptyDescription className={cn(compact && "text-xs")}>{description}</EmptyDescription>
        )}
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  );
}
