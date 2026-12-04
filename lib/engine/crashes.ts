// Reported bike crashes for a city (crashes.json from `bikesim-data crashes`, see pipeline/src/bikesim_data/crashes.py).
// These are police or EMS reports: crashes without an injury or a report are mostly missing, and many feeds place a
// crash at the nearest intersection. The app shows them as evidence behind the stress levels, never as a risk score.
import { distM, type BlockInfo, type Net } from "./net";
import type { Route } from "./graph";

/** [lon, lat, severity, year]; severity 0 other, 1 serious injury, 2 fatal. */
export type CrashRow = [number, number, number, number];

export interface CrashData {
  from: string; to: string;
  /** What the feed records: every reported crash, or injury crashes only. */
  levels: "all" | "injury" | "serious";
  source: string;
  rows: CrashRow[];
  /** [block index (Net.eblock), crashes, serious, fatal] for blocks with at least one crash. */
  blocks: [number, number, number, number][];
}

export interface CrashCount { crashes: number; serious: number; fatal: number }

/** A crash beside the route: how far along the route it sits, where, how severe, which year. */
export interface RouteCrash { distM: number; pos: [number, number]; sev: number; year: number }

export async function loadCrashes(url: string): Promise<CrashData> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Could not load ${url} (${r.status})`);
  return r.json() as Promise<CrashData>;
}

/** Per-block street facts with the city's crash counts filled in (zero where a block has none).
 *  Blocks that already carry counts (DC's, from RideScore DC) are returned as they are. */
export function withCrashCounts(blocks: BlockInfo[], data: CrashData): BlockInfo[] {
  if (blocks.some((b) => b.crashes != null)) return blocks;
  const out = blocks.map((b) => ({ ...b, crashes: 0, serious: 0, fatal: 0 }));
  for (const [b, n, s, f] of data.blocks) if (out[b]) { out[b].crashes = n; out[b].serious = s; out[b].fatal = f; }
  return out;
}

/** Reported crashes on the blocks a route uses (each block counted once); null when the blocks carry no counts. */
export function routeCrashCount(net: Net, route: Route, blocks: BlockInfo[]): CrashCount | null {
  const used = new Set<number>();
  const sum = { crashes: 0, serious: 0, fatal: 0 };
  let known = false;
  for (const e of route.edges) {
    const b = net.eblock[e], x = blocks[b];
    if (b < 0 || used.has(b) || !x || x.crashes == null) continue;
    used.add(b); known = true;
    sum.crashes += x.crashes; sum.serious += x.serious; sum.fatal += x.fatal;
  }
  return known ? sum : null;
}

/** Crashes of at least `minSev` within `withinM` of the route line, ordered by distance along the route. */
export function crashesAlongRoute(coords: [number, number][], rows: CrashRow[], withinM = 25, minSev = 1): RouteCrash[] {
  if (coords.length < 2) return [];
  let w = Infinity, s = Infinity, e = -Infinity, n = -Infinity;
  for (const [x, y] of coords) { w = Math.min(w, x); e = Math.max(e, x); s = Math.min(s, y); n = Math.max(n, y); }
  const pad = 0.0005; // about 50 m
  const kx = 111_320 * Math.cos((coords[0][1] * Math.PI) / 180), ky = 110_540;
  const cum = [0];
  for (let i = 1; i < coords.length; i++) cum.push(cum[i - 1] + distM(coords[i - 1][0], coords[i - 1][1], coords[i][0], coords[i][1]));
  const out: RouteCrash[] = [];
  for (const [x, y, sev, year] of rows) {
    if (sev < minSev || x < w - pad || x > e + pad || y < s - pad || y > n + pad) continue;
    let best = withinM, at = -1;
    for (let i = 1; i < coords.length; i++) {
      const ax = (coords[i - 1][0] - x) * kx, ay = (coords[i - 1][1] - y) * ky;
      const dx = (coords[i][0] - x) * kx - ax, dy = (coords[i][1] - y) * ky - ay;
      const len2 = dx * dx + dy * dy;
      const t = len2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0;
      const d = Math.hypot(ax + t * dx, ay + t * dy);
      if (d < best) { best = d; at = cum[i - 1] + t * Math.sqrt(len2); }
    }
    if (at >= 0) out.push({ distM: at, pos: [x, y], sev, year });
  }
  return out.sort((a, b) => a.distM - b.distM);
}

/** What to call the counted crashes for a feed: injury-only feeds say so. */
export const crashNoun = (levels: CrashData["levels"] | undefined, n: number) =>
  `reported bike ${levels === "injury" ? "injury " : ""}crash${n === 1 ? "" : "es"}`;
