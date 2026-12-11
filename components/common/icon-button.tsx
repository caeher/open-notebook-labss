import type { ComponentProps } from "react";
import { Button, Tooltip, TooltipContent, TooltipTrigger } from "ues-ui";

type IconButtonProps = Omit<ComponentProps<typeof Button>, "aria-label"> & {
  label: string;
  shortcut?: string;
  tooltipSide?: ComponentProps<typeof TooltipContent>["side"];
};

/** Botón de icono con nombre accesible y tooltip. */
export function IconButton({
  label,
  shortcut,
  tooltipSide = "bottom",
  variant = "ghost",
  size = "icon-sm",
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button aria-label={label} variant={variant} size={size} type={type} {...props} />
      </TooltipTrigger>
      <TooltipContent side={tooltipSide} sideOffset={4}>
        {label}
        {shortcut && <span className="ml-2 opacity-60">{shortcut}</span>}
      </TooltipContent>
    </Tooltip>
  );
}
