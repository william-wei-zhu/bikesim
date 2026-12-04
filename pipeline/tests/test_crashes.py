from datetime import date

from bikesim_data.crashes import CrashSource, normalize, snap

BOX = (-80.01, 39.99, -79.98, 40.01)
SRC = CrashSource(kind="socrata", url="", where="", lon="x", lat="y", date="when", fatal=["killed"], serious=["sev", "Severe", "Major"])


def test_normalize_keeps_located_records_in_the_window_and_box():
    recs = [
        {"x": "-80.0", "y": "40.0", "when": "2024-05-01T08:00:00", "killed": "0", "sev": "Minor"},
        {"x": -80.0, "y": 40.0, "when": 1714550400000, "killed": 1, "sev": "Severe"},       # epoch ms, fatal wins
        {"x": "-80.0", "y": "40.0", "when": "2025-01-02", "killed": None, "sev": "Major"},
        {"x": None, "y": None, "when": "2024-05-01", "killed": 0},                           # no location
        {"x": "-70.0", "y": "40.0", "when": "2024-05-01", "killed": 0},                      # outside the box
        {"x": "-80.0", "y": "40.0", "when": "2019-05-01", "killed": 0},                      # before the window
        {"x": "-80.0", "y": "40.0", "when": "", "killed": 0},                                # no date
    ]
    rows = normalize(recs, SRC, BOX, date(2021, 1, 1), date(2026, 1, 1))
    assert rows == [[-80.0, 40.0, 0, 2024], [-80.0, 40.0, 2, 2024], [-80.0, 40.0, 1, 2025]]


def test_snap_counts_per_block_and_drops_crashes_far_from_any_street():
    # Two streets: block 3 runs east-west along y=40.0, block 7 north-south along x=-80.0 from 40.001 up.
    edges = [
        [0, 1, 0, 1, 0, 0, 3, [-80.002, 40.0, -80.0, 40.0]],
        [1, 2, 0, 1, 0, 0, 7, [-80.0, 40.001, -80.0, 40.003]],
    ]
    rows = [
        [-80.001, 40.0001, 0, 2024],   # 11 m north of block 3
        [-80.0015, 40.0, 2, 2024],     # on block 3, fatal
        [-80.0001, 40.002, 1, 2025],   # 9 m west of block 7, serious
        [-80.001, 40.002, 0, 2025],    # 85 m from either street: not counted
    ]
    blocks, matched = snap(rows, edges)
    assert matched == 3
    assert blocks == [[3, 2, 0, 1], [7, 1, 1, 0]]
