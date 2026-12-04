"""Reported bike crashes for a city -> crashes.json, from the city's own open crash feed.

    crashes.json  {from, to, levels, source, source_url, license,
                   rows:   [[lon, lat, severity, year], ...]      severity: 0 other, 1 serious injury, 2 fatal
                   blocks: [[block index, crashes, serious, fatal], ...]}   only blocks with at least one crash

Every city publishes crashes differently, so each gets a small entry in cities.toml ([city.<slug>.crashes]) that
names the feed, the filter that picks bike-involved crashes, and which fields hold the location, date and severity.
Records are kept for the last five years, clipped to the city box, and matched to the nearest street within 30 m so
the app can count crashes per block (the same block index network.bin uses).

These are police or EMS reports. Crashes with no injury or no report are mostly missing, and many feeds place a
crash at the nearest intersection, so counts are a floor and locations are approximate.
"""

from __future__ import annotations

import gzip
import json
import math
import subprocess
import time
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass, field
from datetime import date, datetime, timezone
from pathlib import Path

YEARS = 5
SNAP_M = 30.0
_CELL = 0.0005  # grid cell in degrees, about 40 to 55 m


@dataclass
class CrashSource:
    kind: str                 # "arcgis" (feature layer), "socrata" (resource .json) or "ckan" (datastore_search_sql)
    url: str
    where: str                # the bike filter; "{since}" becomes the first day of the window (YYYY-MM-DD)
    lon: str                  # field names; "_x" / "_y" take an ArcGIS layer's point geometry instead
    lat: str
    fatal: list               # [field] = a count above zero, or [field, value, ...] = the field equals a value
    date: str = ""            # field with the crash or report date (ISO text or epoch milliseconds), or
    year: str = ""            # fields with the crash year and month, for feeds that withhold the day
    month: str = ""
    years: list = field(default_factory=list)  # [first, last] calendar years to keep, for feeds published a year at a time
    resource: str = ""        # ckan: the datastore resource id
    serious: list = field(default_factory=list)
    levels: str = "all"       # what the feed records: "all", "injury" (injury crashes only) or "serious" (serious and fatal only)
    source: str = ""
    source_url: str = ""
    license: str = ""


def _http(url: str) -> bytes:
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "bikesim-data"}), timeout=120) as r:
            return r.read()
    except urllib.error.URLError as e:
        if "CERTIFICATE" not in str(e):
            raise
        # Python without a certificate bundle, or a server with an incomplete chain: the system curl resolves both.
        return subprocess.run(["curl", "-sfL", "--max-time", "120", url], check=True, capture_output=True).stdout


def _get(url: str, params: dict) -> object:
    q = url + "?" + urllib.parse.urlencode(params)
    for attempt in range(4):
        try:
            d = json.loads(_http(q))
            if isinstance(d, dict) and "error" in d:
                raise RuntimeError(d["error"])
            return d
        except Exception:
            if attempt == 3:
                raise
            time.sleep(2 ** attempt)
    raise AssertionError


def fetch(src: CrashSource, box: tuple[float, float, float, float], since: date) -> list[dict]:
    """Every bike-involved record since `since`, as plain field dictionaries."""
    where = src.where.format(since=since.isoformat())
    geometry = src.lon.startswith("_")
    fields = sorted({f for f in (src.lon, src.lat, src.date, src.year, src.month) if f and not f.startswith("_")}
                    | {f[0] for f in (src.fatal, src.serious) if f})
    rows: list[dict] = []
    if src.kind == "socrata":
        while True:
            got = _get(src.url, {"$where": where, "$select": ",".join(fields), "$order": ":id", "$limit": 20000, "$offset": len(rows)})
            rows += got
            if len(got) < 20000:
                return rows
    if src.kind == "arcgis":
        layer = src.url.rstrip("/")
        page = min(int(_get(layer, {"f": "json"}).get("maxRecordCount") or 1000), 2000)
        while True:
            d = _get(layer + "/query", {"where": where, "outFields": ",".join(fields), "returnGeometry": str(geometry).lower(), "f": "json",
                                        "outSR": 4326, "orderByFields": src.date or src.year, "resultOffset": len(rows), "resultRecordCount": page})
            got = [f["attributes"] | ({"_x": (f.get("geometry") or {}).get("x"), "_y": (f.get("geometry") or {}).get("y")} if geometry else {})
                   for f in d.get("features", [])]
            rows += got
            if len(got) < page and not d.get("exceededTransferLimit"):
                return rows
            if not got:
                return rows
    if src.kind == "ckan":
        cols = ", ".join(f'"{f}"' for f in fields)
        while True:
            d = _get(src.url, {"sql": f'SELECT {cols} FROM "{src.resource}" WHERE {where} ORDER BY "_id" LIMIT 20000 OFFSET {len(rows)}'})
            got = d["result"]["records"]
            rows += got
            if len(got) < 20000:
                return rows
    raise ValueError(f"unknown crash source kind: {src.kind}")


def _day(v) -> date | None:
    if v is None or v == "":
        return None
    if isinstance(v, (int, float)):
        return datetime.fromtimestamp(v / 1000, timezone.utc).date()
    try:
        return date.fromisoformat(str(v)[:10])
    except ValueError:
        return None


def _matches(rule: list, rec: dict) -> bool:
    if not rule:
        return False
    v = rec.get(rule[0])
    if len(rule) == 1:
        try:
            return float(v or 0) > 0
        except (TypeError, ValueError):
            return False
    return v in rule[1:]


def normalize(records: list[dict], src: CrashSource, box: tuple[float, float, float, float], since: date, until: date) -> list[list]:
    """[lon, lat, severity, year] for records with a usable location inside the box and a date in the window."""
    w, s, e, n = box
    out = []
    for r in records:
        try:
            x, y = float(r.get(src.lon)), float(r.get(src.lat))
        except (TypeError, ValueError):
            continue
        if src.date:
            d = _day(r.get(src.date))
        else:  # year and month only: the middle of the month stands in for the day
            try:
                d = date(int(r.get(src.year)), int(r.get(src.month) or 6), 15)
            except (TypeError, ValueError):
                d = None
        if d is None or not (since <= d <= until) or not (w <= x <= e and s <= y <= n):
            continue
        sev = 2 if _matches(src.fatal, r) else 1 if _matches(src.serious, r) else 0
        out.append([round(x, 5), round(y, 5), sev, d.year])
    out.sort(key=lambda c: (c[3], c[0], c[1]))
    return out


def _seg_dist_m(px, py, ax, ay, bx, by) -> float:
    k = math.cos(math.radians(py))
    ax, bx, px = (ax - px) * 111_320 * k, (bx - px) * 111_320 * k, 0.0
    ay, by, py = (ay - py) * 110_540, (by - py) * 110_540, 0.0
    dx, dy = bx - ax, by - ay
    t = 0.0 if dx == dy == 0 else max(0.0, min(1.0, -(ax * dx + ay * dy) / (dx * dx + dy * dy)))
    return math.hypot(ax + t * dx, ay + t * dy)


def snap(rows: list[list], edges: list[list]) -> tuple[list[list], int]:
    """Count crashes per block: each crash goes to the nearest street within SNAP_M.

    edges are network.json edges ([u, v, len, lts, src, name, block, [lon, lat, ...]]).
    Returns ([[block, crashes, serious, fatal], ...] sorted by block, number of crashes matched).
    """
    grid: dict[tuple[int, int], list[tuple]] = {}
    for e in edges:
        flat, block = e[7], e[6]
        for k in range(0, len(flat) - 2, 2):
            ax, ay, bx, by = flat[k], flat[k + 1], flat[k + 2], flat[k + 3]
            for i in range(int(min(ax, bx) // _CELL), int(max(ax, bx) // _CELL) + 1):
                for j in range(int(min(ay, by) // _CELL), int(max(ay, by) // _CELL) + 1):
                    grid.setdefault((i, j), []).append((ax, ay, bx, by, block))
    counts: dict[int, list[int]] = {}
    matched = 0
    for x, y, sev, _year in rows:
        ci, cj = int(x // _CELL), int(y // _CELL)
        best, bd = -1, SNAP_M
        for i in (ci - 1, ci, ci + 1):
            for j in (cj - 1, cj, cj + 1):
                for ax, ay, bx, by, block in grid.get((i, j), ()):
                    d = _seg_dist_m(x, y, ax, ay, bx, by)
                    if d < bd:
                        best, bd = block, d
        if best < 0:
            continue
        matched += 1
        c = counts.setdefault(best, [0, 0, 0])
        c[0] += 1
        c[1] += sev == 1
        c[2] += sev == 2
    return [[b, *c] for b, c in sorted(counts.items())], matched


def by_stress(rows: list[list], edges: list[list]) -> dict:
    """Street length and crashes at each stress level (index 1 to 4): does the stress score line up with crashes?

    Each crash takes the stress level of the nearest street within SNAP_M. Crashes placed at an intersection go to
    whichever crossing street is nearest, so read the shares as approximate. Not a risk rate: there are no rider counts.
    """
    grid: dict[tuple[int, int], list[tuple]] = {}
    km = [0.0] * 5
    for e in edges:
        flat, lts = e[7], min(4, max(0, int(e[3])))
        km[lts] += e[2] / 1000
        for k in range(0, len(flat) - 2, 2):
            ax, ay, bx, by = flat[k], flat[k + 1], flat[k + 2], flat[k + 3]
            for i in range(int(min(ax, bx) // _CELL), int(max(ax, bx) // _CELL) + 1):
                for j in range(int(min(ay, by) // _CELL), int(max(ay, by) // _CELL) + 1):
                    grid.setdefault((i, j), []).append((ax, ay, bx, by, lts))
    crashes, serious = [0] * 5, [0] * 5
    for x, y, sev, _year in rows:
        ci, cj = int(x // _CELL), int(y // _CELL)
        best, bd = -1, SNAP_M
        for i in (ci - 1, ci, ci + 1):
            for j in (cj - 1, cj, cj + 1):
                for ax, ay, bx, by, lts in grid.get((i, j), ()):
                    d = _seg_dist_m(x, y, ax, ay, bx, by)
                    if d < bd:
                        best, bd = lts, d
        if best >= 0:
            crashes[best] += 1
            serious[best] += sev >= 1
    return {"km": [round(v, 1) for v in km], "crashes": crashes, "serious": serious}


def build_crashes(src: CrashSource, box: tuple[float, float, float, float], edges: list[list], out: Path, today: date | None = None) -> dict:
    """Fetch, normalize and snap; writes out/crashes.json and returns a summary for meta.json."""
    until = today or date.today()
    since = until.replace(year=until.year - YEARS) if (until.month, until.day) != (2, 29) else until.replace(year=until.year - YEARS, day=28)
    if src.years:
        since, until = date(src.years[0], 1, 1), date(src.years[1], 12, 31)
    records = fetch(src, box, since)
    rows = normalize(records, src, box, since, until)
    blocks, matched = snap(rows, edges)
    out.mkdir(parents=True, exist_ok=True)
    doc = {"from": since.isoformat(), "to": until.isoformat(), "levels": src.levels, "source": src.source,
           "source_url": src.source_url, "license": src.license, "rows": rows, "blocks": blocks}
    (out / "crashes.json").write_text(json.dumps(doc, separators=(",", ":")))
    return {"source": src.source, "source_url": src.source_url, "license": src.license, "from": doc["from"], "to": doc["to"],
            "levels": src.levels, "fetched": len(records), "crashes": len(rows), "serious": sum(r[2] == 1 for r in rows),
            "fatal": sum(r[2] == 2 for r in rows), "on_a_street": matched, "blocks_with_crashes": len(blocks)}


def read_url_or_file(src: str) -> bytes:
    """A local path or an https URL; un-gzips (the published network.bin is stored gzip-encoded)."""
    b = _http(src) if src.startswith("http") else Path(src).read_bytes()
    return gzip.decompress(b) if b[:2] == b"\x1f\x8b" else b
