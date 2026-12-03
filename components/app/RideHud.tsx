"use client";
import { useState } from "react";
import { Maximize2, Minimize2, Pause, Play, X } from "lucide-react";
import { edgeName, LTS_INFO, type Net } from "@/lib/engine/net";
import type { RideFrame } from "@/lib/engine/ride";
import { IconBtn, LTS_BG as COLORS, Segmented, km } from "@/components/ui";
import type { View } from "./types";
import { cn } from "@/lib/utils";

export function RideHud({ net, frame, playing, view, views, onView, onPlayPause, onSeek, onSpeed, onExit, noPhotos }: {
  net: Net; frame: RideFrame; playing: boolean; view: View; views: { value: View; label: string }[];
  onView: (v: View) => void; onPlayPause: () => void; onSeek: (f: number) => void; onSpeed: (s: number) => void; onExit: () => void;
  noPhotos: boolean;
}) {
  const [speed, setSpeed] = useState("1");
  const [collapsed, setCollapsed] = useState(true); // start compact so the view is nearly full screen
  const e = frame.edgeIdx;
  const lts = e >= 0 ? net.elts[e] : 1;
  return (
    <>
      {noPhotos && view === "street" && (
        <div className="glass-dark absolute bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-full px-5 py-2 text-small font-semibold">
          No street photos on this stretch
        </div>
      )}
      {/* The ride controls sit on the photo as dark glass, so they read over any street and take little of it. */}
      {collapsed && (
        // Minimal pill so the view is almost full screen; tap expand to bring the controls back.
        <div className="glass-dark absolute left-3 top-3 z-20 flex max-w-[calc(100%-1.5rem)] items-center gap-1.5 rounded-full py-1.5 pl-1.5 pr-1.5 md:left-4 md:top-4">
          <button onClick={onPlayPause} aria-label={playing ? "Pause" : "Play"} className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-ink transition-transform duration-150 active:translate-y-px cursor-pointer">
            {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          </button>
          <span className={cn("ml-1.5 size-2.5 shrink-0 rounded-full ring-2 ring-white/25", COLORS[lts])} aria-hidden />
          <span className="truncate pr-1 text-small font-semibold">{e >= 0 ? edgeName(net, e) : "Starting"}</span>
          <IconBtn size="size-9" className="!rounded-full" onClick={() => setCollapsed(false)} aria-label="Show ride controls" title="Show ride controls">
            <Maximize2 className="size-4" />
          </IconBtn>
          <IconBtn size="size-9" className="!rounded-full" onClick={onExit} aria-label="End ride" title="End ride">
            <X className="size-4" />
          </IconBtn>
        </div>
      )}
      <div className={cn("glass-dark absolute inset-x-3 top-3 z-20 rounded-card p-4 md:inset-x-auto md:left-4 md:top-4 md:w-[400px]", collapsed && "hidden")}>
        <div className="flex items-start gap-1">
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-lead font-bold">{e >= 0 ? edgeName(net, e) : "Starting"}</p>
            <p className="text-small font-semibold text-ink-2" aria-live="polite">{LTS_INFO[lts]?.name} · {LTS_INFO[lts]?.who}</p>
          </div>
          <IconBtn onClick={() => setCollapsed(true)} aria-label="Hide ride controls" title="Hide ride controls (full screen view)">
            <Minimize2 className="size-4" />
          </IconBtn>
          <IconBtn onClick={onExit} aria-label="End ride" title="End ride">
            <X className="size-4" />
          </IconBtn>
        </div>
        <div className="mt-3 flex gap-1" aria-label={`Stress meter: level ${lts} of 4`}>
          {[1, 2, 3, 4].map((k) => (
            <div key={k} className={cn("h-3 flex-1 rounded-full transition-colors", k <= lts ? COLORS[lts] : "bg-surface")} />
          ))}
        </div>
        <div className="mt-4 flex items-center gap-3">
          <button onClick={onPlayPause} aria-label={playing ? "Pause" : "Play"} className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-ink transition-transform duration-150 active:translate-y-px cursor-pointer">
            {playing ? <Pause className="size-5" /> : <Play className="size-5" />}
          </button>
          <input type="range" min={0} max={1000} value={Math.round((frame.distM / frame.totalM) * 1000)}
            onChange={(ev) => onSeek(Number(ev.target.value) / 1000)} aria-label="Ride progress"
            className="h-2 flex-1 cursor-pointer accent-[var(--primary)]" />
          <span className="fig w-24 text-right text-label font-semibold">{km(frame.distM)} / {km(frame.totalM)}</span>
        </div>
        <p className="mt-2 text-center text-label text-ink-2">Drag to look around the rider · double-click to reset</p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <Segmented<View> label="Ride view" value={view} onChange={onView} options={views} />
          <Segmented label="Speed" value={speed} onChange={(v) => { setSpeed(v); onSpeed(Number(v)); }}
            options={[{ value: "0.5", label: "0.5x" }, { value: "1", label: "1x" }, { value: "2", label: "2x" }, { value: "4", label: "4x" }]} />
        </div>
      </div>
    </>
  );
}
