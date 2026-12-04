import { ArrowLeftRight, Bike, CalendarClock, CircleHelp, CloudRain, FileWarning, Flag, Gauge, Landmark, Map as MapIcon, MapPinOff, Plane, Search, TrafficCone, ToggleRight, TreePine } from "lucide-react";
import { siGooglestreetview, siOpenstreetmap } from "simple-icons";
import { Section } from "@/components/SiteFrame";
import { CITIES } from "@/lib/cities";
import crashStats from "@/lib/crash-stats.json";
import { ICON, Logo, Tile } from "./parts";

// Where the data comes from and what it leaves out, as tiles.

const I = { className: ICON, strokeWidth: 1.8, "aria-hidden": true } as const;

// Cities whose own open crash feed is in the app (lib/cities.ts `crashes`; queries in pipeline/cities.toml).
const CRASH_CITIES = CITIES.filter((c) => c.crashes);
const list = (names: string[]) => (names.length < 3 ? names.join(" and ") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);

const SOURCES = [
  { icon: <Logo path={siOpenstreetmap.path} />, title: "OpenStreetMap", line: "streets, bike lanes, speed limits, October 5, 2026" },
  { icon: <Gauge {...I} />, title: "RideScore DC", line: "DC stress scores and streets, September 29, 2026" },
  { icon: <Landmark {...I} />, title: "Official stress maps", line: "stress scores for Chicago, Boston and Philadelphia" },
  { icon: <FileWarning {...I} />, title: "City crash reports", line: `five years of reported bike crashes in ${list(CRASH_CITIES.map((c) => c.short))}` },
  { icon: <Plane {...I} />, title: "Aerial photos", line: "DC government 2025 photos, USGS elsewhere" },
  { icon: <MapIcon {...I} />, title: "OpenFreeMap", line: "the base map and 3D buildings" },
  { icon: <Logo path={siGooglestreetview.path} />, title: "Google Street View", line: "the real street photos you ride through" },
  { icon: <Search {...I} />, title: "Nominatim", line: "address search, built on OpenStreetMap" },
];

export function DataSources() {
  return (
    <Section title="Where the data comes from">
      <ul className="flex flex-wrap justify-center gap-2 [&>li]:basis-[calc(50%-0.25rem)] sm:[&>li]:basis-[calc(25%-0.375rem)]">
        {SOURCES.map((s) => <Tile key={s.title} {...s} />)}
      </ul>
    </Section>
  );
}

// Where reported crashes show up in the app, and what the three dot colors mean (CRASH_COLOR in lib/engine/map.ts).
const CRASH_PLACES = [
  { icon: <CircleHelp {...I} />, title: "Why is it hostile?", line: "each hostile stretch lists the crashes reported on its blocks" },
  { icon: <ToggleRight {...I} />, title: "Bike crashes switch", line: "every reported crash as a dot on the map, off until you turn it on" },
  { icon: <Bike {...I} />, title: "On the ride", line: "a flat marker on the road where a serious or fatal crash was reported" },
  { icon: <Flag {...I} />, title: "Finish card", line: "crashes on the blocks you rode, next to the other route" },
];
// Does the stress score line up with crashes? Per city: the share of street length rated stressful or hostile
// (levels 3 and 4), beside the share of reported bike crashes on those streets. Numbers come from `by_stress` in
// pipeline/src/bikesim_data/crashes.py (lib/crash-stats.json); rerun it when a city's streets or crashes are rebuilt.
const share = (v: number[]) => (v[3] + v[4]) / v.reduce((a, b) => a + b, 0);
const SHARES = CRASH_CITIES.flatMap((c) => {
  const s = (crashStats as Record<string, { km: number[]; crashes: number[] }>)[c.slug];
  return s ? [{ name: c.short, streets: share(s.km), crashes: share(s.crashes) }] : [];
});
const SHARE_MAX = 0.75; // the bars' full width, with room left for the value label
const SERIES = [
  { key: "streets", label: "Share of street length rated stressful or hostile", color: "bg-[#2f7fd6] dark:bg-[#5aa2ee]" },
  { key: "crashes", label: "Share of reported bike crashes on those streets", color: "bg-[#e5484d]" },
] as const;
const pct = (v: number) => `${Math.round(v * 100)}%`;

function CrashShares() {
  return (
    <figure className="rounded-card border border-line bg-surface p-4">
      <figcaption className="text-[1rem] font-bold leading-snug">Stressful and hostile streets are a small part of each city and carry a large part of its bike crashes.</figcaption>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[0.8rem] font-semibold">
        {SERIES.map((s) => <li key={s.key} className="flex items-center gap-2"><span className={`h-2.5 w-4 rounded-sm ${s.color}`} aria-hidden />{s.label}</li>)}
      </ul>
      <ul className="mt-3 space-y-2.5">
        {SHARES.map((c) => (
          <li key={c.name} className="grid grid-cols-[5.5rem_1fr] items-center gap-x-3 text-[0.85rem]">
            <span className="font-semibold">{c.name}</span>
            <span className="space-y-0.5">
              {SERIES.map((s) => (
                <span key={s.key} className="flex items-center gap-2" title={`${c.name}: ${s.label.toLowerCase()}, ${pct(c[s.key])}`}>
                  <span className={`block h-2.5 rounded-r-[4px] ${s.color}`} style={{ width: `${(c[s.key] / SHARE_MAX) * 100}%`, maxWidth: "calc(100% - 3rem)" }} />
                  <span className="font-mono text-[0.78rem] tabular-nums text-ink-2">{pct(c[s.key])}</span>
                </span>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[0.8rem] leading-snug text-ink-2">
        Reported crashes only, with no count of how many people ride each street, so this shows where crashes are reported, not how risky a street is. A crash at an intersection is counted on the nearest street. DC uses RideScore DC&apos;s scores, which rate more streets as hostile.
      </p>
    </figure>
  );
}

const CRASH_DOTS = [["#7a0f1c", "Fatal"], ["#e5484d", "Serious injury"], ["#f5a524", "Other reported"]];

export function Crashes() {
  return (
    <Section title="Reported bike crashes" id="crashes">
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {CRASH_PLACES.map((c) => <Tile key={c.title} {...c} />)}
      </ul>
      <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-[0.85rem] font-semibold">
        {CRASH_DOTS.map(([color, name]) => (
          <li key={name} className="flex items-center gap-2"><span className="size-3 rounded-full" style={{ background: color }} aria-hidden />{name}</li>
        ))}
      </ul>
      <ul className="mx-auto max-w-xl text-[0.85rem] text-ink-2">
        {CRASH_CITIES.map((c) => (
          <li key={c.slug} className="flex flex-wrap justify-between gap-x-3 border-b border-line py-1.5 last:border-0">
            <span className="font-semibold text-ink">{c.name}</span>
            <span><a className="underline" href={c.crashes!.url} target="_blank" rel="noreferrer">{c.crashes!.source}</a>, {c.crashes!.license}</span>
          </li>
        ))}
      </ul>
      <CrashShares />
      <p className="text-center text-[0.9rem] text-ink-2">
        Bike-involved crashes from the last five years, as each city reports them. They are evidence behind the stress levels, not a risk score, and routes do not use them.
      </p>
    </Section>
  );
}

const LIMITS = [
  { icon: <TrafficCone {...I} />, title: "Intersections not scored", line: "crossing a busy road at a light counts the same as a quiet block" },
  { icon: <ArrowLeftRight {...I} />, title: "One-way streets as two-way", line: "every one-way street is treated as if traffic ran both ways" },
  { icon: <TreePine {...I} />, title: "Side paths count as calm", line: "a trail drawn separately stays calm even beside a busy road" },
  { icon: <MapPinOff {...I} />, title: "Map gaps outside DC", line: "a missing speed limit or bike lane changes the score; fix it at openstreetmap.org" },
  { icon: <CalendarClock {...I} />, title: "Older data", line: "some traffic data dates from 2020 and street photos can be years old" },
  { icon: <FileWarning {...I} />, title: "Crashes are undercounted", line: "reports miss most crashes without an injury, and many are placed at the nearest intersection" },
  { icon: <CloudRain {...I} />, title: "Daily conditions", line: "construction, weather, lighting, potholes and driver behavior are not in the data" },
];

export function Limits() {
  return (
    <Section title="What the scores leave out">
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {LIMITS.map((l) => <Tile key={l.title} {...l} />)}
      </ul>
      <p className="text-center font-semibold">BikeSim is a planning aid, not safety advice, so always use your own judgment on the street.</p>
    </Section>
  );
}
