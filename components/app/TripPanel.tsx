"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpDown, Bike, Bookmark, BookmarkCheck, ChevronDown, ChevronRight, ChevronUp, LocateFixed, Loader2, MapPin, Share2 } from "lucide-react";
import { authConfigured, getAccount, saveTrip } from "@/lib/auth";
import { AuthSheet } from "@/components/AuthSheet";
import { track } from "@/lib/analytics";
import { LTS_INFO, type Poi } from "@/lib/engine/net";
import type { Stretch, StretchWhy } from "@/lib/engine/graph";
import { SearchBox, type Place } from "@/components/SearchBox";
import { Btn, Card, IconBtn, LTS_BG as BAR, Segmented, km, rideTime } from "@/components/ui";
import { Panel } from "./Panel";
import type { Routes, RouteKind } from "./types";
import { cn } from "@/lib/utils";
import type { City } from "@/lib/cities";

export function TripPanel(p: {
  city: City; pois: Poi[]; routes: Routes; kind: RouteKind; setKind: (k: RouteKind) => void; stretches: Stretch[];
  from: Place | null; to: Place | null; setFrom: (x: Place | null) => void; setTo: (x: Place | null) => void;
  setPick: (k: "from" | "to") => void; awaiting: "from" | "to" | null;
  onRide: () => void; onFlyTo: (s: Stretch) => void; onShare: () => void; explain: (s: Stretch) => Promise<StretchWhy>;
}) {
  const [collapsed, setCollapsed] = useState(false);
  // Which hostile stretch is open, and its street facts once loaded.
  const [open, setOpen] = useState<number | null>(null);
  const [why, setWhy] = useState<Record<number, StretchWhy | "error">>({});
  const toggleWhy = (s: Stretch) => {
    p.onFlyTo(s);
    if (open === s.startM) { setOpen(null); return; }
    setOpen(s.startM);
    if (!why[s.startM]) p.explain(s).then((w) => setWhy((m) => ({ ...m, [s.startM]: w }))).catch(() => setWhy((m) => ({ ...m, [s.startM]: "error" })));
  };
  // The "3 · Ride" prompt on the map reopens a collapsed panel and scrolls Start the ride into view.
  useEffect(() => {
    const show = () => {
      setCollapsed(false);
      window.setTimeout(() => document.querySelector(".rs-ride-cta")?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);
    };
    window.addEventListener("rs-show-trip", show);
    return () => window.removeEventListener("rs-show-trip", show);
  }, []);
  const ok = p.routes && "calm" in p.routes ? p.routes : null;
  const hostile = p.stretches.filter((s) => s.lts === 4);
  const chosen = ok ? (p.kind === "short" ? ok.fastest : ok.calm) : null;

  return (
    <Panel city={p.city} label="Trip">
      {/* Phones: the handle collapses the whole sheet to a slim bar so the full map shows. */}
      <button onClick={() => setCollapsed((c) => !c)} aria-expanded={!collapsed}
        className={cn("flex items-center justify-center gap-2 md:hidden cursor-pointer", collapsed ? "min-h-12 py-2" : "py-1.5")}>
        <span className="h-1.5 w-10 rounded-full bg-line" />
        {collapsed ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
        {collapsed
          ? <span className="text-small font-semibold">Show trip</span>
          : <span className="sr-only">Hide trip and show the full map</span>}
      </button>
      <div className={cn("overflow-y-auto overflow-x-hidden px-5 pb-5 md:flex md:flex-1 md:flex-col md:pt-6", collapsed && "hidden")}>
        {!ok && <h2 className="text-title font-bold leading-tight">Feel it before you ride it.</h2>}
        {!ok && (
          <p className="mt-2 text-small text-ink-2">
            Pick a start and end spot, then ride it virtually.
          </p>
        )}

        <div className={cn(!ok && "mt-4", "space-y-2")}>
          <div className={cn("flex items-center gap-2 rounded-control", p.awaiting === "from" && "ring-2 ring-ink ring-offset-2 ring-offset-paper")}>
            <div className="flex-1"><SearchBox city={p.city} placeholder="Start: search, or click the map" pois={p.pois} value={p.from} onPick={p.setFrom} onClear={() => p.setFrom(null)} /></div>
            {!p.from && <PickBtn on={() => p.setPick("from")} />}
          </div>
          {!p.from && <MyLocation city={p.city} onFound={p.setFrom} />}
          <div className={cn("flex items-center gap-2 rounded-control", p.awaiting === "to" && "ring-2 ring-ink ring-offset-2 ring-offset-paper")}>
            <div className="flex-1"><SearchBox city={p.city} placeholder="End: search, or click the map" pois={p.pois} value={p.to} onPick={p.setTo} onClear={() => p.setTo(null)} /></div>
            {!p.to && <PickBtn on={() => p.setPick("to")} />}
          </div>
          {p.from && p.to && (
            <div className="flex gap-2">
              <Btn size="sm" variant="quiet" onClick={() => { const f = p.from; p.setFrom(p.to); p.setTo(f); }}>
                <ArrowUpDown className="size-3.5" /> Swap
              </Btn>
              {ok && (
                <Btn size="sm" variant="quiet" onClick={p.onShare}>
                  <Share2 className="size-3.5" /> Share
                </Btn>
              )}
              {ok && authConfigured && <SaveTrip city={p.city.slug} from={p.from} to={p.to} />}
            </div>
          )}
        </div>

        {!p.from && !p.to && p.city.examples.length > 0 && (
          <div className="mt-4">
            <p className="eyebrow mb-2">Try a trip</p>
            <div className="flex flex-wrap gap-2">
              {p.city.examples.map((ex) => (
                <Btn key={ex.label} size="sm" variant="quiet" onClick={() => { p.setFrom(ex.from); p.setTo(ex.to); track("example_trip", { city: p.city.slug, trip: ex.label }); }}>{ex.label}</Btn>
              ))}
            </div>
          </div>
        )}

        {p.routes && "error" in p.routes && (
          <Card className="mt-4">
            <p className="text-small font-semibold">
              {p.routes.error === "far" ? `One of those points is outside ${p.city.short}'s street network. Pick a spot inside ${p.city.short}.`
                : p.routes.error === "same" ? "Start and destination are the same spot. Move one of them."
                : "These two points are not connected by any street in our data. Try a nearby spot."}
            </p>
          </Card>
        )}

        {ok && (
          <>
            {/* The call to action once a trip is set: route green, larger, and it keeps nudging until clicked. */}
            <button key={`${ok.a}-${ok.b}`} onClick={p.onRide}
              className="rs-ride-cta group mt-5 flex min-h-14 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full font-display text-lead font-bold">
              <Bike className="size-5" aria-hidden /> Start the ride
              <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
            </button>
            <div className="mt-6">
              <p className="eyebrow mb-2">Route</p>
              <Segmented<RouteKind> stretch label="Route" value={p.kind} onChange={p.setKind}
                options={[{ value: "calm", label: "Lowest stress", sub: `${km(ok.calm.lengthM)} · ${rideTime(ok.calm.lengthM)}` }, { value: "short", label: "Shortest", sub: `${km(ok.fastest.lengthM)} · ${rideTime(ok.fastest.lengthM)}` }]} />
            </div>

            <div className="mt-4">
              <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full" aria-label="Distance by stress level">
                {[1, 2, 3, 4].map((l) => chosen!.byLts[l] > 0 && (
                  <div key={l} className={BAR[l]} style={{ width: `${(chosen!.byLts[l] / chosen!.lengthM) * 100}%` }} />
                ))}
              </div>
              {/* The legend reads like a cue sheet: level, dotted leader, distance. */}
              <ul className="mt-3 space-y-1">
                {[1, 2, 3, 4].map((l) => (
                  <li key={l} className={cn("flex items-baseline gap-2 whitespace-nowrap text-small", chosen!.byLts[l] <= 0 && "opacity-50")}>
                    <span className={cn("size-2.5 shrink-0 translate-y-[-1px] rounded-full", BAR[l])} aria-hidden />
                    <span>{LTS_INFO[l]!.name}</span>
                    <span className="leader" aria-hidden />
                    <span className="fig font-semibold">{km(chosen!.byLts[l])}</span>
                  </li>
                ))}
              </ul>
            </div>

            {hostile.length > 0 && (
              <div className="mt-6">
                <h3 className="text-small font-bold">{p.kind === "calm" ? "Hostile stretches you can't avoid" : "Hostile stretches on this route"}</h3>
                {/* Rows between hairlines, not boxes inside the panel. */}
                <ul className="mt-2 divide-y divide-line border-y border-line">
                  {hostile.slice(0, 6).map((s) => {
                    const isOpen = open === s.startM, w = why[s.startM];
                    return (
                      <li key={s.startM} className={cn("transition-colors duration-150", isOpen && "bg-surface")}>
                        <button onClick={() => toggleWhy(s)} aria-expanded={isOpen}
                          className="flex min-h-12 w-full cursor-pointer items-center gap-3 px-2 py-2 text-left hover:bg-surface">
                          <span className="size-2.5 shrink-0 rounded-full bg-lts4" aria-hidden />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-small font-semibold">{s.name}</span>
                            <span className="block text-label text-ink-2"><span className="fig font-semibold">{km(s.lengthM)}</span> · {isOpen ? "Hide details" : "Why is it hostile?"}</span>
                          </span>
                          <ChevronRight className={cn("size-4 shrink-0 text-ink-2 transition-transform duration-150", isOpen && "rotate-90")} aria-hidden />
                        </button>
                        {isOpen && (
                          <div className="px-2 pb-3 pl-[1.9rem] animate-in fade-in duration-150">
                            {!w && <p className="text-small text-ink-2">Loading street details…</p>}
                            {w === "error" && <p className="text-small text-ink-2">Could not load the street details. Try again.</p>}
                            {w && w !== "error" && (
                              <>
                                <ul className="flex flex-wrap gap-1.5">
                                  {w.reasons.map((r) => (
                                    <li key={r} className="rounded-full border border-line bg-paper px-2.5 py-0.5 text-label font-semibold">{r}</li>
                                  ))}
                                </ul>
                                {w.source === "records" && w.crashes != null && (
                                  <p className="mt-2 text-small text-ink-2">
                                    {w.crashes > 0
                                      ? <>{w.crashes} reported crash{w.crashes > 1 ? "es" : ""} on these blocks in 5 years{w.serious + w.fatal > 0 ? `, ${w.serious + w.fatal} serious or fatal` : ""}.</>
                                      : "No reported crashes on these blocks in 5 years."}
                                  </p>
                                )}
                              </>
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </>
        )}

        <footer className="mt-6 border-t border-line pt-3 text-label leading-relaxed text-ink-2 md:mt-auto md:pt-4">
          Built by <a className="underline underline-offset-2" href="https://www.linkedin.com/in/william-wei-zhu/" target="_blank" rel="noreferrer">William Zhu</a>
          {" · "}Stress scores from <a className="underline underline-offset-2" href={p.city.stress.url} {...(p.city.stress.url.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>{p.city.stress.name}</a>{p.city.stress.by && ` by ${p.city.stress.by}`}
          {" · "}<Link className="underline underline-offset-2" href="/privacy">Privacy</Link>
        </footer>
      </div>
    </Panel>
  );
}

/** Start from where the device is (GPS / browser location). Only inside this city's area. */
function MyLocation({ city, onFound }: { city: City; onFound: (pl: Place) => void }) {
  const [state, setState] = useState<"idle" | "busy" | "msg">("idle");
  const [msg, setMsg] = useState("");
  const locate = () => {
    if (!navigator.geolocation) { setState("msg"); setMsg("This browser can't share your location. Search or tap the map instead."); return; }
    setState("busy");
    navigator.geolocation.getCurrentPosition((pos) => {
      const { longitude: x, latitude: y } = pos.coords;
      const [w, s, e, n] = city.box;
      if (x < w - 0.05 || x > e + 0.05 || y < s - 0.05 || y > n + 0.05) {
        setState("msg"); setMsg(`You're outside ${city.short} right now. Search or tap the map for a start in ${city.short}.`); return;
      }
      setState("idle");
      track("start_from_location", { city: city.slug });
      onFound({ label: "My location", x, y });
    }, (err) => {
      setState("msg");
      setMsg(err.code === err.PERMISSION_DENIED ? "Location is blocked for this site. Allow it in your browser settings, or search instead."
        : "Couldn't find your location. Try again, or search instead.");
    }, { enableHighAccuracy: true, timeout: 12_000, maximumAge: 60_000 });
  };
  return (
    <div>
      <Btn size="sm" variant="quiet" onClick={locate} disabled={state === "busy"}>
        {state === "busy" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <LocateFixed className="size-4" aria-hidden />}
        {state === "busy" ? "Finding you…" : "Start from my current location"}
      </Btn>
      {state === "msg" && <p role="status" className="mt-1.5 text-small text-ink-2">{msg}</p>}
    </div>
  );
}

function PickBtn({ on }: { on: () => void }) {
  return (
    <IconBtn framed size="size-11" onClick={on} aria-label="Pick on map" title="Pick on map">
      <MapPin className="size-4" />
    </IconBtn>
  );
}

/** Keep this trip in the rider's account (asks to sign in first). */
function SaveTrip({ city, from, to }: { city: string; from: Place; to: Place }) {
  const [state, setState] = useState<"idle" | "saved" | "error" | "auth">("idle");
  const key = `${from.x},${from.y},${to.x},${to.y}`;
  const [savedKey, setSavedKey] = useState<string | null>(null);
  const saved = state === "saved" && savedKey === key;
  const save = async () => {
    try {
      await saveTrip({ city, label: `${from.label} to ${to.label}`, from, to });
      track("trip_saved", { city });
      setSavedKey(key); setState("saved");
    } catch { setState("error"); }
  };
  return (
    <>
      <Btn size="sm" variant="quiet" disabled={saved} onClick={() => (getAccount() ? save() : setState("auth"))}
        title={state === "error" ? "Couldn't save. Try again." : undefined}>
        {saved ? <BookmarkCheck className="size-3.5" /> : <Bookmark className="size-3.5" />} {saved ? "Saved" : state === "error" ? "Retry save" : "Save"}
      </Btn>
      {state === "auth" && <AuthSheet reason="save" onDone={() => { setState("idle"); save(); }} onClose={() => setState("idle")} />}
    </>
  );
}
