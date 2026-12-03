import Image from "next/image";
import Link from "next/link";
import { Bike, CircleGauge, MapPin } from "lucide-react";
import { siGithub } from "simple-icons";
import { Section } from "@/components/SiteFrame";
import { Card, Stat } from "@/components/ui";
import { ICON, Logo, StepArrow } from "./parts";

// The story half of the About page: what BikeSim is for and how a trip goes. Each section is one visual.

const FIGURES = [
  { value: "13", label: "US cities" },
  { value: "4", label: "Levels of stress" },
  { value: "2", label: "Ways to ride it" },
];

export function Figures() {
  return (
    <ul className="mt-6 grid grid-cols-3 gap-2">
      {FIGURES.map((f) => (
        <li key={f.label}>
          <Card className="h-full px-3 py-3 text-center"><Stat value={f.value} label={f.label} /></Card>
        </li>
      ))}
    </ul>
  );
}

// The same trip twice: as one flat line, and cut into blocks colored by stress.
const TRIP = [
  { d: "M22 66H84", c: "var(--lts1)" },
  { d: "M84 66V40", c: "var(--lts2)" },
  { d: "M84 40H132", c: "var(--lts4)" },
  { d: "M132 40H166", c: "var(--lts3)" },
  { d: "M166 40V24H218", c: "var(--lts1)" },
];
const TripSketch = ({ scored }: { scored?: boolean }) => (
  <svg viewBox="0 0 240 90" className="w-full" fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    {scored ? (
      TRIP.map((s) => <path key={s.d} d={s.d} stroke={s.c} />)
    ) : (
      <path d="M22 66H84V40H166V24H218" stroke="var(--monument)" />
    )}
    <circle cx="22" cy="66" r="7" fill="var(--paper)" stroke="var(--ink)" strokeWidth="3.5" />
    <circle cx="218" cy="24" r="7" fill="var(--ink)" stroke="var(--ink)" strokeWidth="3.5" />
  </svg>
);

export function MapVsRide() {
  return (
    <Section title="Most maps show the route, BikeSim shows the stress">
      <div className="grid gap-2 sm:grid-cols-2">
        <Card>
          <p className="eyebrow">A normal map</p>
          <TripSketch />
          <p className="text-small leading-snug text-ink-2">one line from A to B, every street the same</p>
        </Card>
        <Card>
          <p className="eyebrow">BikeSim</p>
          <TripSketch scored />
          <p className="text-small leading-snug text-ink-2">the same trip, colored block by block by how stressful it is</p>
        </Card>
      </div>
    </Section>
  );
}

const STEPS = [
  { icon: <MapPin className={ICON} strokeWidth={1.8} aria-hidden />, title: "Pick a trip", line: "choose a city, a start and an end" },
  { icon: <CircleGauge className={ICON} strokeWidth={1.8} aria-hidden />, title: "See every block", line: "every block is colored from Calm to Hostile" },
  { icon: <Bike className={ICON} strokeWidth={1.8} aria-hidden />, title: "Ride it first", line: "ride the route virtually before you go" },
];

export function HowItWorks() {
  return (
    <Section title="How it works">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
        {STEPS.map((s, i) => (
          <div key={s.title} className="contents">
            {i > 0 && <StepArrow />}
            <Card className="flex flex-1 flex-col items-center gap-1.5 px-3 py-4 text-center">
              <span className="text-accent-ink">{s.icon}</span>
              <span className="text-body font-bold leading-tight">{s.title}</span>
              <span className="text-small leading-snug text-ink-2">{s.line}</span>
            </Card>
          </div>
        ))}
      </div>
    </Section>
  );
}

const RIDES = [
  { src: "/about/street-view.jpg", name: "Street View", line: "Google's real street photos along your route, facing the way you ride" },
  { src: "/about/3d.jpg", name: "3D model", line: "a rider flies through a white 3D city, buildings at real height where known" },
];

export function TwoRides() {
  return (
    <Section title="Two ways to ride the route">
      <div className="grid gap-2 sm:grid-cols-2">
        {RIDES.map((r) => (
          <figure key={r.name} className="overflow-hidden rounded-card border border-line bg-surface">
            <Image src={r.src} alt={`A BikeSim ride in ${r.name}`} width={800} height={500} sizes="(min-width: 640px) 400px, 100vw" className="aspect-[16/10] w-full object-cover" />
            <figcaption className="px-3 py-3 text-small leading-snug text-ink-2">
              <span className="block text-body font-bold text-ink">{r.name}</span>
              {r.line}
            </figcaption>
          </figure>
        ))}
      </div>
      <p>In both views, a stress meter shows how stressful the street under you is.</p>
    </Section>
  );
}

export function Closing() {
  return (
    <Section title="From DC to 13 cities, in the open">
      <p>
        BikeSim began as RideSim DC at the Civic Tech DC hackathon on October 3, 2026, built on RideScore DC, and its code is open on GitHub.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/" className="inline-flex min-h-11 items-center rounded-control bg-primary px-6 font-semibold text-primary-ink transition-transform duration-150 hover:opacity-90 active:translate-y-px">
          Plan a ride
        </Link>
        <a
          href="https://github.com/william-wei-zhu/bikesim"
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center gap-2 rounded-control bg-surface px-5 font-semibold transition-transform duration-150 hover:bg-line active:translate-y-px"
        >
          <Logo path={siGithub.path} className="size-5" />
          The code on GitHub
        </a>
      </div>
    </Section>
  );
}
