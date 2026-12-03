"use client";
import { cn } from "@/lib/utils";
import type { City } from "@/lib/cities";
import { Header } from "./Header";

/** Width of the docked side panel on desktop, in px. Map padding and the map prompts' offset use it too. */
export const SIDE = 440;

/** The side panel of the map screens: the map's legend and cue sheet.
 *  Desktop: a full-height column docked to the left edge, with the masthead at its top, so the map runs edge to edge.
 *  Phones: a bottom sheet (the header bar stays above the map there). */
export function Panel({ city, label, phoneMax = "max-h-[50%]", className, children, ...rest }: {
  city?: City; label: string; phoneMax?: string; className?: string; children: React.ReactNode;
} & Omit<React.ComponentProps<"aside">, "children">) {
  return (
    <aside aria-label={label} {...rest} className={cn(
      "absolute z-10 flex flex-col border-line bg-paper",
      "inset-x-0 bottom-0 overflow-hidden rounded-t-[20px] border-t shadow-panel", phoneMax,
      "md:inset-y-0 md:left-0 md:right-auto md:max-h-none md:w-[440px] md:overflow-visible md:rounded-none md:border-r md:border-t-0 md:shadow-[8px_0_24px_-14px_rgb(8_43_84/0.25)]",
      className,
    )}>
      <Header city={city} inPanel />
      {children}
    </aside>
  );
}
