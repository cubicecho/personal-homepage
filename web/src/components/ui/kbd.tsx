import type * as React from "react";
import { KBD_CLASS, KBD_GROUP_CLASS, KBD_TEXT_CLASS } from "@/components/ui/kbd-base";
import { cn } from "@/lib/utils";

type KbdProps = React.ComponentProps<"kbd">;

/** One key, as its cap is labelled. */
function Kbd({ className, ...props }: KbdProps) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex w-fit select-none [&_svg:not([class*='size-'])]:size-3.5",
        KBD_CLASS,
        KBD_TEXT_CLASS,
        "[[data-slot=tooltip-content]_&]:border-background/40 [[data-slot=tooltip-content]_&]:bg-background/10 [[data-slot=tooltip-content]_&]:text-background",
        className,
      )}
      {...props}
    />
  );
}

type KbdGroupProps = React.ComponentProps<"kbd">;

/** The caps of one chord, side by side: `<Kbd>⌘</Kbd><Kbd>K</Kbd>`. */
function KbdGroup({ className, ...props }: KbdGroupProps) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn("inline-flex", KBD_GROUP_CLASS, className)}
      {...props}
    />
  );
}

export type { KbdGroupProps, KbdProps };
export { Kbd, KbdGroup };
