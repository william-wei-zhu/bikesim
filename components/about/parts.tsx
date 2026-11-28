import type { ReactNode } from "react";

// Small shared pieces of the About page's visuals.

/** A brand mark from simple-icons, drawn in the current text color so it follows the theme. */
export const Logo = ({ path, className = "size-8" }: { path: string; className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
    <path d={path} />
  </svg>
);

/** Icon, short name and one line, on the page's card surface. */
export const Tile = ({ icon, title, line }: { icon: ReactNode; title: string; line: string }) => (
  <li className="flex flex-col items-center gap-1.5 rounded-card border border-line bg-surface px-3 py-4 text-center">
    <span className="text-accent-ink">{icon}</span>
    <span className="text-[0.92rem] font-bold leading-tight">{title}</span>
    <span className="text-[0.8rem] leading-snug text-ink-2">{line}</span>
  </li>
);

/** Class for lucide icons used in tiles. */
export const ICON = "size-8";

/** Text color that reads on each stress color: navy on the two light ones, white on green and red. */
export const LTS_BG = ["", "bg-lts1", "bg-lts2", "bg-lts3", "bg-lts4"];
export const LTS_FG = ["", "text-white", "text-[#082b54]", "text-[#082b54]", "text-white"];
export const LTS_NAME = ["", "Calm", "Low stress", "Stressful", "Hostile"];

/** The arrow between two steps: points down when the steps stack, right when they sit in a row. */
export const StepArrow = () => (
  <svg viewBox="0 0 24 24" className="size-6 shrink-0 rotate-90 self-center text-accent-ink sm:rotate-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4 12h15M13 6l6 6-6 6" />
  </svg>
);
