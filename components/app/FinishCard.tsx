"use client";
import { ArrowRight, Bike, RotateCcw, Share2, X } from "lucide-react";
import type { Route } from "@/lib/engine/graph";
import { BIKE_KMH, Btn, IconBtn, LTS_BG as BAR, km, rideTime } from "@/components/ui";
import type { City } from "@/lib/cities";
import { Panel } from "./Panel";
import type { RouteKind } from "./types";

/** End of a ride: what it felt like, and the other route as the obvious next ride. */
export function FinishCard({ city, kind, ridden, other, onRideOther, onRideAgain, onShare, onClose }: {
  city: City; kind: RouteKind; ridden: Route; other: Route;
  onRideOther: () => void; onRideAgain: () => void; onShare: () => void; onClose: () => void;
}) {
  const hostile = ridden.byLts[4];
  const otherHostile = other.byLts[4];
  const same = other.edges.join() === ridden.edges.join();
  const calmer = kind === "short" && !same && otherHostile < hostile;
  const saved = hostile - otherHostile;
  const extraMin = Math.round(((other.lengthM - ridden.lengthM) / 1000 / BIKE_KMH) * 60);

  return (
    // Sits where the trip panel was (left on desktop, bottom sheet on phones) so the whole route stays visible.
    <Panel city={city} label="Ride complete" phoneMax="max-h-[68%]" role="dialog" aria-labelledby="finish-title"
      className="z-30 animate-in fade-in slide-in-from-bottom-4 duration-300 md:slide-in-from-bottom-0">
      <div className="overflow-y-auto p-5 md:pt-6">
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <p className="eyebrow">Ride complete</p>
            <h2 id="finish-title" className="mt-1 text-lead font-bold leading-tight md:text-title">
              {hostile < 20 ? "Calm almost the whole way." : <><span className="fig">{km(hostile)}</span> of that was hostile.</>}
            </h2>
          </div>
          <IconBtn onClick={onClose} aria-label="Close" className="-mr-2 -mt-1">
            <X className="size-[1.1rem]" />
          </IconBtn>
        </div>

        <p className="mt-2 text-small text-ink-2">
          You rode the {kind === "short" ? "shortest" : "lowest-stress"} route: <span className="fig font-semibold text-ink">{km(ridden.lengthM)}</span>, about <span className="fig font-semibold text-ink">{rideTime(ridden.lengthM)}</span>.
        </p>
        <div className="mt-4 flex h-2.5 gap-0.5 overflow-hidden rounded-full" aria-label="Distance by stress level">
          {[1, 2, 3, 4].map((l) => ridden.byLts[l] > 0 && (
            <div key={l} className={BAR[l]} style={{ width: `${(ridden.byLts[l] / ridden.lengthM) * 100}%` }} />
          ))}
        </div>

        {calmer && (
          <div className="mt-4 rounded-control bg-surface p-3 md:p-4">
            <p className="eyebrow">A calmer way exists</p>
            <p className="mt-1 text-small font-semibold md:text-body">
              The lowest-stress route is {km(other.lengthM)} (about {rideTime(other.lengthM)}), with {otherHostile < 20 ? "almost no" : `only ${km(otherHostile)} of`} hostile riding.
            </p>
            <p className="mt-1 hidden text-small text-ink-2 md:block">
              {km(Math.max(0, other.lengthM - ridden.lengthM))} longer{extraMin >= 1 ? ` (+${rideTime(other.lengthM - ridden.lengthM)})` : ""}, {km(saved)} less riding next to fast, heavy traffic.
            </p>
          </div>
        )}
        {calmer && (
          <button onClick={onRideOther}
            className="rs-ride-cta group mt-4 flex min-h-13 w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-4 font-display text-body font-bold">
            <Bike className="size-5 shrink-0" aria-hidden /> Ride the lowest-stress route
            <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden />
          </button>
        )}
        {kind === "calm" && !same && other.byLts[4] > hostile && (
          <p className="mt-4 rounded-control bg-surface p-4 text-small">
            The shortest route is {km(other.lengthM)} (about {rideTime(other.lengthM)}) but has {km(other.byLts[4] - hostile)} more hostile riding. You avoided it.
          </p>
        )}

        {/* One main action: the green button when a calmer route is on offer, otherwise Share. */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Btn onClick={onRideAgain} className="whitespace-nowrap px-3">
            <RotateCcw className="size-4" aria-hidden /> Ride again
          </Btn>
          <Btn variant={calmer ? "outline" : "primary"} onClick={onShare} className="whitespace-nowrap px-3">
            <Share2 className="size-4" aria-hidden /> Share this ride
          </Btn>
        </div>
      </div>
    </Panel>
  );
}
