import { Bike, Gauge, Rows3, Signpost } from "lucide-react";
import { Section } from "@/components/SiteFrame";
import { Card, TextLink } from "@/components/ui";
import { ICON, LTS_BG, LTS_FG, LTS_NAME, Tile } from "./parts";

// The stress half of the About page: the four levels, how a street gets its level, and how the calm
// route uses them. Every number here mirrors code: the grid is `bike_lane_lts` and `mixed_traffic_lts`
// in pipeline/src/bikesim_data/lts.py, the route costs are TRAIL_COST and LTS_COST in lib/engine/graph.ts.

const LEVELS = [
  { n: 1, who: "almost everyone, including kids", where: "trails, protected lanes, quietest streets" },
  { n: 2, who: "most adults", where: "bike lanes on slower roads" },
  { n: 3, who: "only confident riders", where: "more traffic or faster speeds" },
  { n: 4, who: "only the most experienced riders", where: "fast, wide, busy roads" },
];

export function StressLevels() {
  return (
    <Section title="Four levels of stress, from Calm to Hostile">
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {LEVELS.map((l) => (
          <li key={l.n} className="overflow-hidden rounded-card border border-line bg-surface text-center">
            <div className={`font-display py-2 text-[1.6rem] font-bold leading-none ${LTS_BG[l.n]} ${LTS_FG[l.n]}`}>{l.n}</div>
            <div className="flex flex-col gap-1 px-3 py-3">
              <span className="text-[0.95rem] font-bold leading-tight">{LTS_NAME[l.n]}</span>
              <span className="text-[0.85rem] leading-snug">{l.who}</span>
              <span className="text-[0.8rem] leading-snug text-ink-2">{l.where}</span>
            </div>
          </li>
        ))}
      </ul>
      <p className="text-[0.9rem] text-ink-2">
        Level of Traffic Stress is a widely used way to rate streets, and in DC the scores come from{" "}
        <TextLink href="https://ridescoredc.com" external>RideScore DC</TextLink>, an open project by Civic Tech DC.
      </p>
    </Section>
  );
}

const INPUTS = [
  { icon: <Bike className={ICON} strokeWidth={1.8} aria-hidden />, title: "Bike facility", line: "bike lane, trail or none" },
  { icon: <Gauge className={ICON} strokeWidth={1.8} aria-hidden />, title: "Speed limit", line: "how fast cars may legally go" },
  { icon: <Rows3 className={ICON} strokeWidth={1.8} aria-hidden />, title: "Lanes", line: "number of traffic lanes" },
  { icon: <Signpost className={ICON} strokeWidth={1.8} aria-hidden />, title: "Road type", line: "stands in for traffic counts" },
];

const SPEEDS = ["20", "25", "30", "35", "40", "45", "50"];
const GRID = [
  { street: "Trail or protected bike lane", lts: [1, 1, 1, 1, 1, 1, 1] },
  { street: "Residential street", lts: [1, 1, 2, 2, 3, 3, 3] },
  { street: "Painted lane, two-lane road", lts: [1, 1, 2, 2, 3, 3, 4] },
  { street: "Mid-size street, no bike lane", lts: [2, 3, 3, 4, 4, 4, 4] },
  { street: "Major road, no bike lane", lts: [3, 3, 4, 4, 4, 4, 4] },
];

const FINE_PRINT = [
  "A buffer beside a painted bike lane earns back one level, on streets up to 35 mph.",
  "Where OpenStreetMap has no speed limit, BikeSim uses the city's legal default, which is 20 mph on side streets in Seattle, Portland, Minneapolis and Denver, 30 mph in Chicago, and 25 mph in most other cities.",
  "In Chicago, Boston and Philadelphia, the official stress maps (Cook County's LTS 2023, Boston's BLTS 2024 and DVRPC's LTS network) take priority wherever they cover a street, and BikeSim's model fills the gaps.",
  "BikeSim rates quiet 20 mph side streets one level calmer than RideScore DC does.",
];

export function Scoring() {
  return (
    <Section id="stress" title="How BikeSim scores streets outside DC">
      <p>
        Outside DC, BikeSim scores every block itself from OpenStreetMap, using the criteria set out by Furth, Mekuria and Nixon in 2017.
      </p>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {INPUTS.map((i) => <Tile key={i.title} {...i} />)}
      </ul>

      <Card className="!mt-4">
        <p className="text-[0.9rem] leading-snug text-ink-2">Rows are street types, columns are speed limits, and colors show the stress level.</p>
        <div className="mt-3 overflow-x-auto">
          <div className="grid min-w-[30rem] grid-cols-[minmax(10rem,1.6fr)_repeat(7,minmax(2.2rem,1fr))] items-center gap-1 text-[0.8rem]">
            <span className="text-ink-2">mph</span>
            {SPEEDS.map((s, i) => (
              <span key={s} className="text-center font-mono font-semibold text-ink-2">{s}{i === SPEEDS.length - 1 ? "+" : ""}</span>
            ))}
            {GRID.map((row) => (
              <div key={row.street} className="contents">
                <span className="pr-2 font-semibold leading-tight">{row.street}</span>
                {row.lts.map((n, i) => (
                  <span key={i} className={`grid h-8 place-items-center rounded-md font-bold ${LTS_BG[n]} ${LTS_FG[n]}`}>{n}</span>
                ))}
              </div>
            ))}
          </div>
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.8rem] text-ink-2">
          {[1, 2, 3, 4].map((n) => (
            <li key={n} className="flex items-center gap-1.5">
              <span className={`size-3 rounded-full ${LTS_BG[n]}`} aria-hidden />
              {n} {LTS_NAME[n]}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[0.8rem] leading-snug text-ink-2">Each street type is shown with one lane each way. More lanes mean more stress.</p>
      </Card>

      <Card className="flex items-center gap-4">
        <span className="font-display text-[1.8rem] font-bold leading-none">85%</span>
        <p className="text-[0.9rem] leading-snug">of DC street length within one level of RideScore DC</p>
      </Card>

      <details className="rounded-card border border-line bg-surface px-4 py-3 text-[0.9rem]">
        <summary className="cursor-pointer font-semibold">The fine print</summary>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-ink-2">
          {FINE_PRINT.map((f) => <li key={f}>{f}</li>)}
        </ul>
      </details>
    </Section>
  );
}

// What one meter counts as on the calm route, by street. The hostile figure is what keeps it off those streets.
const COSTS = [
  { label: "Trail", value: "0.8", n: 1 },
  { label: "Calm", value: "1", n: 1 },
  { label: "Low stress", value: "1.15", n: 2 },
  { label: "Stressful", value: "1.6", n: 3 },
  { label: "Hostile", value: "40", n: 4 },
];

export function CalmFirst() {
  return (
    <Section title="Calm route first, shortest one tap away">
      <Card>
        <p className="eyebrow">What one meter of riding counts as on each street</p>
        <ul className="mt-3 grid grid-cols-5 gap-1.5 text-center">
          {COSTS.map((c) => (
            <li key={c.label} className="flex flex-col gap-1.5">
              <span className={`font-display grid h-12 place-items-center rounded-md text-[1.15rem] font-bold ${LTS_BG[c.n]} ${LTS_FG[c.n]}`}>{c.value}</span>
              <span className="text-[0.8rem] font-semibold leading-tight">{c.label}</span>
            </li>
          ))}
        </ul>
      </Card>
      <p>
        Because a Hostile meter counts 40 and a Stressful one counts 1.6, Lowest stress will ride 25 times farther to stay off a Hostile street.
        Shortest is one tap away and shows the direct ride, while the other route stays on the map as a dotted line.
      </p>
    </Section>
  );
}
