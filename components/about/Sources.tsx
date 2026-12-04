import { ArrowLeftRight, Bike, CalendarClock, CircleHelp, CloudRain, FileWarning, Flag, Gauge, Landmark, Map as MapIcon, MapPinOff, Plane, Search, TrafficCone, ToggleRight, TreePine } from "lucide-react";
import { siGooglestreetview, siOpenstreetmap } from "simple-icons";
import { Section } from "@/components/SiteFrame";
import { CITIES } from "@/lib/cities";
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
