// Small UI primitives in the BikeSim style. One border weight (1px), square-ish controls (rounded-control),
// pills only for chips, map prompts and the ride button. Every control has a pressed state.
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Stress level -> fill class. Index 0 is unused (levels are 1 to 4). */
export const LTS_BG = ["", "bg-lts1", "bg-lts2", "bg-lts3", "bg-lts4"];

type BtnProps = React.ComponentProps<"button"> & { variant?: "primary" | "outline" | "quiet"; size?: "md" | "sm" };

export function Btn({ variant = "outline", size = "md", className, ...p }: BtnProps) {
  return (
    <button
      {...p}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-control font-semibold transition-[background-color,border-color,transform] duration-150 active:translate-y-px disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer select-none",
        size === "md" ? "min-h-11 px-5 text-small" : "min-h-9 px-3.5 text-small",
        variant === "primary" && "bg-primary text-primary-ink hover:opacity-90",
        variant === "outline" && "border border-line bg-paper text-ink hover:border-ink-2 hover:bg-surface",
        variant === "quiet" && "bg-surface text-ink hover:bg-line",
        className,
      )}
    />
  );
}

/** Square icon button with no border at rest. `framed` adds the hairline for buttons that sit alone on paper. */
export const iconBtn = (framed?: boolean, size = "size-10") => cn(
  "grid shrink-0 place-items-center rounded-control transition-[background-color,transform] duration-150 hover:bg-surface active:translate-y-px cursor-pointer",
  size, framed && "border border-line");

export function IconBtn({ framed, size, className, ...p }: React.ComponentProps<"button"> & { framed?: boolean; size?: string }) {
  return <button {...p} className={cn(iconBtn(framed, size), className)} />;
}

export function Segmented<T extends string>({ value, options, onChange, label, className, stretch }: {
  value: T; options: { value: T; label: string; title?: string; sub?: string }[]; onChange: (v: T) => void; label: string; className?: string;
  /** Fill the container width with equal-width options. */
  stretch?: boolean;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("gap-1 rounded-[12px] bg-surface p-1", stretch ? "flex w-full" : "inline-flex", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          role="radio"
          aria-checked={value === o.value}
          title={o.title}
          onClick={() => onChange(o.value)}
          className={cn(
            "min-h-9 rounded-[8px] px-3.5 text-small font-semibold transition-[background-color,color,transform] duration-150 active:translate-y-px cursor-pointer whitespace-nowrap",
            stretch && "min-w-0 flex-1 px-1.5",
            o.sub && "flex min-h-14 flex-col items-center justify-center leading-tight",
            value === o.value ? "bg-primary text-primary-ink shadow-sm" : "text-ink hover:bg-paper",
          )}
        >
          {/* With a figure, the figure is the line that is read: the name sits over it as a label. */}
          {o.sub ? <span className="text-label font-semibold opacity-80">{o.label}</span> : o.label}
          {o.sub && <span className="fig mt-0.5 text-body font-bold">{o.sub}</span>}
        </button>
      ))}
    </div>
  );
}

/** A step prompt, toast or notice that floats on the map: one navy pill. */
export const MAP_PILL = "rounded-full bg-primary text-primary-ink shadow-panel text-small font-semibold";

export function Card({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div {...p} className={cn("rounded-card border border-line bg-surface p-4", className)} />;
}

export function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="font-display text-title font-bold leading-tight">{value}</div>
      <div className="eyebrow mt-1">{label}</div>
    </div>
  );
}

export function TextLink({ href, children, external }: { href: string; children: React.ReactNode; external?: boolean }) {
  const cls = "underline underline-offset-4 decoration-2 decoration-accent hover:decoration-ink";
  return external ? <a href={href} target="_blank" rel="noreferrer" className={cls}>{children}</a> : <Link href={href} className={cls}>{children}</Link>;
}

export const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
export const pct = (x: number) => `${Math.round(x * 100)}%`;
export const km = (m: number) => (m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m)} m`);
/** Average urban bike speed, stops included, used for the simple ride-time estimate (distance / speed). */
export const BIKE_KMH = 15;
export const rideTime = (m: number) => {
  const min = Math.max(1, Math.round((m / 1000 / BIKE_KMH) * 60));
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60), r = min % 60;
  return r ? `${h} h ${r} min` : `${h} h`;
};
