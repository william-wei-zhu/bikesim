"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Settings, Info, ChevronDown, Check, UserRound, LayoutGrid } from "lucide-react";
import { CITIES, type City } from "@/lib/cities";
import { iconBtn } from "@/components/ui";
import { cn } from "@/lib/utils";
import { authConfigured } from "@/lib/auth";
import { useAccount } from "@/components/useAccount";
import { AuthSheet } from "@/components/AuthSheet";

/** Site header. On a city's map, the logo resets that map and the city chip switches cities.
 *  `inPanel`: the masthead at the top of the docked side panel (desktop map screens), so the map itself has no bar over it. */
export function Header({ city, inPanel }: { city?: City; inPanel?: boolean }) {
  return (
    <header className={cn("relative z-40 shrink-0 border-b border-line bg-paper", inPanel && "hidden md:block")}>
      <div className={cn("flex items-center gap-2", inPanel ? "h-16 px-5" : "h-14 px-3 md:h-16 md:gap-3 md:px-5")}>
        <Link href={city ? `/${city.slug}` : "/"} className="flex shrink-0 items-center gap-2.5 rounded-control" aria-label={city ? `BikeSim ${city.short} home` : "BikeSim home"}
          // Already on the map: Next keeps the page mounted, so tell it to reset to the start screen.
          onClick={() => window.dispatchEvent(new Event("rs-home"))}>
          <Image src="/brand/bikesim-mark-512.png" alt="" width={40} height={40} className="size-9 rounded-[9px]" priority />
          <span className={cn("font-display text-lead font-bold tracking-tight", !inPanel && "hidden sm:inline")}>BikeSim</span>
        </Link>
        {city && <CitySwitcher city={city} />}
        <div className="ml-auto flex items-center gap-0.5">
          <Link href="/about" aria-label="About" title="About" className={cn(iconBtn(), city && !inPanel && "hidden sm:grid")}>
            <Info className="size-[1.1rem]" aria-hidden />
          </Link>
          <Link href="/settings" aria-label="Settings" title="Settings" className={iconBtn()}>
            <Settings className="size-[1.1rem]" aria-hidden />
          </Link>
          {authConfigured && <AccountButton compact={inPanel} />}
        </div>
      </div>
    </header>
  );
}

function CitySwitcher({ city }: { city: City }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (box.current && !box.current.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", close); window.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", close); window.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <div ref={box} className="relative shrink-0">
      {/* A quiet chip: the city's landmark icon carries its color, so the chip does not compete with the logo. */}
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="listbox" aria-label={`City: ${city.name}. Change city`}
        className="inline-flex min-h-9 max-w-[11rem] items-center gap-1.5 rounded-full border border-line bg-paper py-0.5 pl-1 pr-2.5 text-small font-bold transition-[background-color,border-color,transform] duration-150 hover:border-ink-2 hover:bg-surface active:translate-y-px cursor-pointer">
        <CityIcon city={city} className="size-7 rounded-full p-0.5" style={{ background: `${city.color}26` }} />
        <span className="truncate">{city.short}</span>
        <ChevronDown className={`size-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open && (
        <div role="listbox" aria-label="Cities" className="absolute left-0 top-12 z-40 max-h-[70vh] w-64 overflow-y-auto rounded-card border border-line bg-paper p-1.5 shadow-panel animate-in fade-in slide-in-from-top-1 duration-150">
          {CITIES.filter((c) => c.live).map((c) => (
            <Link key={c.slug} href={`/${c.slug}`} onClick={() => setOpen(false)} role="option" aria-selected={c.slug === city.slug}
              className={cn("flex min-h-11 items-center gap-2.5 rounded-control px-2 text-small hover:bg-surface", c.slug === city.slug && "bg-surface")}>
              <CityIcon city={c} className="size-8 rounded-full p-0.5" style={{ background: `${c.color}26` }} />
              <span className="flex-1 font-semibold">{c.name}</span>
              <span className="text-label font-semibold text-ink-2">{c.state}</span>
              {c.slug === city.slug && <Check className="size-4" aria-hidden />}
            </Link>
          ))}
          {/* Back to the home page, where every city is a button. */}
          <Link href="/" onClick={() => setOpen(false)}
            className="mt-1 flex min-h-11 items-center gap-2.5 rounded-control border-t border-line px-2 text-small font-semibold hover:bg-surface">
            <LayoutGrid className="size-8 rounded-full bg-surface p-1.5" aria-hidden />
            <span className="flex-1">All cities</span>
          </Link>
        </div>
      )}
    </div>
  );
}

function AccountButton({ compact }: { compact?: boolean }) {
  const { account, known } = useAccount();
  const [sheet, setSheet] = useState(false);
  if (!known) return <span className="size-10" aria-hidden />;
  if (account) {
    const initial = (account.name || account.email || "?").trim()[0]?.toUpperCase();
    return (
      <Link href="/settings#account" aria-label={`Account: ${account.email ?? account.name ?? "signed in"}`}
        className="ml-1 grid size-9 place-items-center overflow-hidden rounded-full border border-line bg-surface font-display text-small font-bold">
        {account.photo
          // eslint-disable-next-line @next/next/no-img-element -- Google avatar URL, tiny, not worth the image optimizer
          ? <img src={account.photo} alt="" className="size-full object-cover" referrerPolicy="no-referrer" />
          : initial}
      </Link>
    );
  }
  return (
    <>
      {compact
        ? <button onClick={() => setSheet(true)} aria-label="Sign in" title="Sign in" className={iconBtn()}><UserRound className="size-[1.1rem]" aria-hidden /></button>
        : (
          <button onClick={() => setSheet(true)} className="ml-1 inline-flex min-h-9 items-center gap-1.5 rounded-control bg-primary px-3.5 text-small font-semibold text-primary-ink transition-transform duration-150 hover:opacity-90 active:translate-y-px cursor-pointer">
            <UserRound className="size-4" aria-hidden /> <span className="hidden sm:inline">Sign in</span>
          </button>
        )}
      {sheet && <AuthSheet reason="account" onDone={() => setSheet(false)} onClose={() => setSheet(false)} />}
    </>
  );
}

/** The city's landmark icon (public/cities/icons/<slug>.png). */
export function CityIcon({ city, className, style }: { city: City; className?: string; style?: React.CSSProperties }) {
  return <Image src={`/cities/icons/${city.slug}.png`} alt="" width={64} height={64} className={`shrink-0 object-contain ${className ?? ""}`} style={style} />;
}
