"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { ChevronRight, MapPin } from "lucide-react";
import type * as maplibregl from "maplibre-gl";
import { createMap, addLayers, applyBasemapTheme, applyPaint, setGhostPin } from "@/lib/engine/map";
import { LIVE_CITIES, cityInk, type City } from "@/lib/cities";
import { track } from "@/lib/analytics";
import { cn } from "@/lib/utils";
import { Header, CityIcon } from "./Header";
import { Panel } from "./Panel";
import { MapPrompt } from "./MapPrompt";

/** Home page: the nearest city's live stress map, with every city as a button to pick from. */
export default function HomeApp({ nearest }: { nearest: City }) {
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === "dark";
  const router = useRouter();

  // Streets only: no routing network or places, so the home map stays light.
  useEffect(() => {
    if (!mapEl.current || mapRef.current) return;
    const map = createMap(mapEl.current, nearest, { flat: window.matchMedia("(max-width: 767px)").matches });
    mapRef.current = map;
    // Downtown sits beside the city panel on desktop, above the sheet on phones.
    map.jumpTo({ padding: window.innerWidth < 768 ? { bottom: window.innerHeight * 0.45, top: 0, left: 0, right: 0 } : { left: 440, top: 0, right: 0, bottom: 0 } });
    map.on("load", () => {
      addLayers(map, nearest);
      applyPaint(map, { hasRoute: false });
      setMapReady(true);
    });
    // Step 1 of a trip right here: a click sets the start and hands off to the city's map for the end.
    map.getCanvas().style.cursor = "crosshair";
    map.on("mousemove", (e) => {
      if ((e.originalEvent as PointerEvent).pointerType === "touch") return;
      setGhostPin(map, "start", [e.lngLat.lng, e.lngLat.lat]);
    });
    const onLeave = () => setGhostPin(map, null);
    map.getCanvasContainer().addEventListener("mouseleave", onLeave);
    map.on("click", (e) => {
      const { lng, lat } = e.lngLat;
      setGhostPin(map, "start", [lng, lat]);
      track("home_map_start", { city: nearest.slug });
      router.push(`/${nearest.slug}?from=${lng.toFixed(5)},${lat.toFixed(5)},Dropped pin`);
    });
    return () => { setGhostPin(map, null); map.remove(); mapRef.current = null; };
  }, [nearest, router]);
  useEffect(() => { if (mapReady && mapRef.current) applyBasemapTheme(mapRef.current, dark); }, [mapReady, dark]);

  // The nearest city leads the list, matching the map behind the panel.
  const cities = [nearest, ...LIVE_CITIES.filter((c) => c.slug !== nearest.slug)];

  const [near, ...rest] = cities;
  const pickCity = (c: City) => track("city_picked", { city: c.slug, nearest: c.slug === nearest.slug, from: "home" });
  // The city's color lives in its icon and a thin bar on the card's edge; the fill only appears on hover.
  const cityStyle = (c: City) => ({ "--c": c.color, "--c-ink": cityInk(c), boxShadow: `inset 3px 0 0 ${c.color}` }) as React.CSSProperties;
  const CARD = "group flex items-center gap-2.5 rounded-control border border-line bg-paper pl-3 pr-2.5 transition-[background-color,border-color,color,transform] duration-150 "
    + "hover:border-transparent hover:[background:var(--c)] hover:[color:var(--c-ink)] focus-visible:[background:var(--c)] focus-visible:[color:var(--c-ink)] active:translate-y-px";

  return (
    <div className="fixed inset-0 flex flex-col bg-paper">
      <div className="md:hidden"><Header /></div>
      <div className="relative flex-1 overflow-hidden">
        <div className="absolute inset-0"><div ref={mapEl} className="h-full w-full" aria-label={`3D map of ${nearest.name} streets colored by bike stress`} role="region" /></div>
        {/* Same step prompt as the city map, so the flow reads as one: start here, end on the next screen. */}
        <MapPrompt step="1 · Start">
          <span className="md:hidden">Tap the map to set your start</span>
          <span className="hidden md:inline">Click the map to set your start</span>
        </MapPrompt>
        <Panel label="Cities" phoneMax="max-h-[55%]">
          <div className="overflow-y-auto overflow-x-hidden px-5 pb-5 pt-5 md:pt-6">
            <h2 className="text-title font-bold leading-tight">Feel it before you ride it.</h2>
            <p className="mt-2 text-small text-ink-2">See the stress of every block, then ride it virtually.</p>

            <p className="eyebrow mt-5">Near you</p>
            <Link href={`/${near.slug}`} onClick={() => pickCity(near)} style={cityStyle(near)} className={cn(CARD, "mt-2 min-h-16 py-2")}>
              <CityIcon city={near} className="size-11 rounded-full p-0.5" style={{ background: `${near.color}26` }} />
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lead font-bold leading-tight">{near.name}</span>
                <span className="flex items-center gap-1 text-label font-semibold opacity-75"><MapPin className="size-3" aria-hidden />Start a trip here</span>
              </span>
              <ChevronRight className="size-5 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>

            <p className="eyebrow mt-5">All cities</p>
            <ul className="mt-2 grid auto-rows-fr grid-cols-2 gap-2">
              {rest.map((c) => (
                <li key={c.slug}>
                  <Link href={`/${c.slug}`} onClick={() => pickCity(c)} style={cityStyle(c)} className={cn(CARD, "h-full min-h-14 py-1.5")}>
                    <CityIcon city={c} className="size-8 rounded-full p-0.5" style={{ background: `${c.color}26` }} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-small font-bold leading-tight [overflow-wrap:anywhere]">{c.name}</span>
                      <span className="block text-label font-semibold opacity-70">{c.state}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Panel>
      </div>
    </div>
  );
}
