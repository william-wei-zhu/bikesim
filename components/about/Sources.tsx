import { ArrowLeftRight, CalendarClock, CloudRain, Gauge, Landmark, Map as MapIcon, MapPinOff, Plane, Search, TrafficCone, TreePine } from "lucide-react";
import { siGooglestreetview, siOpenstreetmap } from "simple-icons";
import { Section } from "@/components/SiteFrame";
import { ICON, Logo, Tile } from "./parts";

// Where the data comes from and what it leaves out, as tiles.

const I = { className: ICON, strokeWidth: 1.8, "aria-hidden": true } as const;

const SOURCES = [
  { icon: <Logo path={siOpenstreetmap.path} />, title: "OpenStreetMap", line: "streets, bike lanes, speed limits, October 5, 2026" },
  { icon: <Gauge {...I} />, title: "RideScore DC", line: "DC stress scores and streets, September 29, 2026" },
  { icon: <Landmark {...I} />, title: "Official stress maps", line: "stress scores for Chicago, Boston and Philadelphia" },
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

const LIMITS = [
  { icon: <TrafficCone {...I} />, title: "Intersections not scored", line: "crossing a busy road at a light counts the same as a quiet block" },
  { icon: <ArrowLeftRight {...I} />, title: "One-way streets as two-way", line: "every one-way street is treated as if traffic ran both ways" },
  { icon: <TreePine {...I} />, title: "Side paths count as calm", line: "a trail drawn separately stays calm even beside a busy road" },
  { icon: <MapPinOff {...I} />, title: "Map gaps outside DC", line: "a missing speed limit or bike lane changes the score; fix it at openstreetmap.org" },
  { icon: <CalendarClock {...I} />, title: "Older data", line: "some traffic data dates from 2020 and street photos can be years old" },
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
