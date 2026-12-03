import { cn } from "@/lib/utils";
import { MAP_PILL } from "@/components/ui";

/** The step prompt on the map ("1 · Start  Click the map..."). Centred over the visible map, beside the side panel on desktop.
 *  One-shot entrance, no looping motion. With onClick it is a button. */
export function MapPrompt({ step, children, onClick, lead }: { step: string; children: React.ReactNode; onClick?: () => void; lead?: React.ReactNode }) {
  const cls = cn(MAP_PILL, "absolute left-1/2 top-4 z-20 flex -translate-x-1/2 items-center gap-2.5 whitespace-nowrap py-2 pl-2 pr-5",
    "animate-in fade-in slide-in-from-top-3 duration-300 md:left-[calc(50%+220px)]", onClick ? "cursor-pointer" : "pointer-events-none");
  const body = (
    <>
      {lead}
      <span className="rounded-full bg-primary-ink px-2.5 py-1 text-label font-bold text-primary">{step}</span>
      {children}
    </>
  );
  return onClick
    ? <button type="button" role="status" onClick={onClick} className={cls}>{body}</button>
    : <div role="status" className={cls}>{body}</div>;
}
