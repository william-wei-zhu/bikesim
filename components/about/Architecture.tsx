import type { ReactNode } from "react";
import { Layers, Map as MapIcon } from "lucide-react";
import {
  siFirebase, siGooglecloudstorage, siGooglestreetview, siMaplibre, siNextdotjs, siOpenstreetmap, siPosthog, siPython,
  siReact, siTailwindcss, siThreedotjs, siTypescript, siVercel,
} from "simple-icons";
import { Section } from "@/components/SiteFrame";

// The two technical sections of the About page: a diagram of how a city's data reaches the rider,
// and the tools it is built with. Plain HTML and inline SVG in the site's own tokens, no diagram library.

// One box of the diagram. `core` marks the two steps that carry the product's own logic.
const Box = ({ title, sub, core }: { title: string; sub: string; core?: boolean }) => (
  <div
    className={`flex flex-1 flex-col items-center justify-center gap-1 rounded-card border px-3 py-3 text-center ${
      core ? "border-primary bg-primary text-primary-ink" : "border-line bg-surface"
    }`}
  >
    <span className="text-[0.92rem] font-bold leading-tight">{title}</span>
    <span className={`text-[0.8rem] leading-snug ${core ? "" : "text-ink-2"}`}>{sub}</span>
  </div>
);

const Tier = ({ name, children }: { name: string; children: ReactNode }) => (
  <div>
    <p className="eyebrow mb-2">{name}</p>
    <div className="flex flex-col gap-2 sm:flex-row">{children}</div>
  </div>
);

// The arrow from one tier down to the next, with what moves along it.
const Flow = ({ label }: { label: string }) => (
  <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2.5 py-2 text-[0.8rem] font-semibold leading-tight">
    <span aria-hidden />
    <svg viewBox="0 0 24 32" className="h-8 w-6 shrink-0 text-accent-ink" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3v25M6 22l6 6 6-6" />
    </svg>
    <span>{label}</span>
  </div>
);

const SERVICES = [
  { title: "Basemap", sub: "OpenFreeMap, for the base map" },
  { title: "Street View", sub: "Google, for ride panoramas" },
  { title: "Address search", sub: "Nominatim, via one server route" },
  { title: "Accounts", sub: "Firebase, for sign-in and saved trips" },
  { title: "Analytics", sub: "PostHog, without session recording" },
  { title: "Hosting", sub: "Vercel, serves the site" },
];

export function HowItIsBuilt() {
  return (
    <Section title="How it is built">
      <div className="mt-4">
        <Tier name="Open data">
          <Box title="OpenStreetMap" sub="street data from Geofabrik state extracts" />
          <Box title="Official stress maps" sub="published scores for Chicago, Boston and Philadelphia" />
        </Tier>
        <Flow label="rerun for each city" />
        <Tier name="The data pipeline">
          <Box title="Clip and filter" sub="cut out the city, keep rideable streets" />
          <Box title="Stress scoring" sub="rated LTS 1 to 4, city scores where available" core />
          <Box title="Pack" sub="largest connected network into compact files" />
        </Tier>
        <Flow label="published as static files" />
        <Tier name="Cloud Storage">
          <Box title="Street network" sub="compact binary graph for routing" />
          <Box title="Street tiles" sub="PMTiles read with HTTP range requests" />
          <Box title="Places and blocks" sub="small JSON files for each city" />
        </Tier>
        <Flow label="fetched straight by your browser" />
        <Tier name="In your browser">
          <Box title="The map" sub="MapLibre draws the map and streets" />
          <Box title="Routing" sub="calm and shortest routes, on your device" core />
          <Box title="The ride" sub="3D fly-through or Street View panoramas" />
        </Tier>
      </div>
      <div className="!mt-6">
        <p className="eyebrow mb-2">Services it calls</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {SERVICES.map((s) => (
            <Box key={s.title} title={s.title} sub={s.sub} />
          ))}
        </div>
      </div>
      <p className="!mt-6 text-center font-semibold">
        There is no routing server. Your own device works out every route.
      </p>
    </Section>
  );
}

// A tool's mark: its brand logo in one ink where the icon set has one, a line icon where it does not.
type Tool = { name: string; does: string; path?: string; icon?: ReactNode };
const line = "size-9";
const STACK: { group: string; tools: Tool[] }[] = [
  {
    group: "The website",
    tools: [
      { name: "Next.js", does: "runs the website", path: siNextdotjs.path },
      { name: "React", does: "builds the interface", path: siReact.path },
      { name: "TypeScript", does: "typed app code", path: siTypescript.path },
      { name: "Tailwind CSS", does: "styles the pages", path: siTailwindcss.path },
      { name: "Vercel", does: "hosts the site", path: siVercel.path },
    ],
  },
  {
    group: "Maps and the ride",
    tools: [
      { name: "MapLibre", does: "draws the map", path: siMaplibre.path },
      { name: "PMTiles", does: "single-file street tiles", icon: <Layers className={line} strokeWidth={1.6} aria-hidden /> },
      { name: "OpenFreeMap", does: "the base map", icon: <MapIcon className={line} strokeWidth={1.6} aria-hidden /> },
      { name: "three.js", does: "renders the 3D rider", path: siThreedotjs.path },
      { name: "Street View", does: "real street panoramas", path: siGooglestreetview.path },
    ],
  },
  {
    group: "Data and services",
    tools: [
      { name: "OpenStreetMap", does: "source street data", path: siOpenstreetmap.path },
      { name: "Python", does: "offline data pipeline", path: siPython.path },
      { name: "Cloud Storage", does: "hosts the data files", path: siGooglecloudstorage.path },
      { name: "Firebase", does: "sign-in and saved trips", path: siFirebase.path },
      { name: "PostHog", does: "analytics, no session recording", path: siPosthog.path },
    ],
  },
];

export function BuiltWith() {
  return (
    <Section title="Built with">
      <div className="mt-4 space-y-6">
        {STACK.map((g) => (
          <div key={g.group}>
            <p className="eyebrow">{g.group}</p>
            <ul className="mt-3 grid grid-cols-3 gap-x-2 gap-y-5 sm:grid-cols-5">
              {g.tools.map((t) => (
                <li key={t.name} className="flex flex-col items-center gap-1.5 text-center">
                  {t.path ? (
                    <svg viewBox="0 0 24 24" className="size-9" fill="currentColor" aria-hidden>
                      <path d={t.path} />
                    </svg>
                  ) : (
                    t.icon
                  )}
                  <span className="text-[0.88rem] font-bold leading-tight">{t.name}</span>
                  <span className="text-[0.8rem] leading-tight text-ink-2">{t.does}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
