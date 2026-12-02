#!/usr/bin/env python3
"""Snapshot the home page's roll-call board from the official records.

Writes data/roll-call.json from the House Clerk's roll-call XML and, when the
Senate voted on the same measure, the Senate's own roll-call XML. Every
position comes straight from those public files; nothing is computed or
editorialized.

Which vote: by rule, the most recent House passage vote ("On Passage" or
"... and Pass"), so the site never hand-picks a bill. Pin one with
--year 2026 --roll 333.

Run from the repo root:  python3 scripts/snapshot_roll_call.py

shortcut: a committed snapshot goes stale between runs; upgrade to a live
CORS-open endpoint on share.quorumcivic.app (the backend already has
/api/bills/<id>/votes, app-only today) when that ships.
"""
import argparse
import datetime as dt
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET

UA = {"User-Agent": "Mozilla/5.0 (QuorumCivic site snapshot)"}
HOUSE = "https://clerk.house.gov/evs/{year}/roll{roll:03d}.xml"
SENATE_MENU = "https://www.senate.gov/legislative/LIS/roll_call_lists/vote_menu_{congress}_{session}.xml"
SENATE_VOTE = ("https://www.senate.gov/legislative/LIS/roll_call_votes/"
               "vote{congress}{session}/vote_{congress}_{session}_{num:05d}.xml")
VOTE_CODE = {"yea": "Y", "aye": "Y", "nay": "N", "no": "N",
             "present": "P", "not voting": "NV"}


def fetch(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
        return r.read()


def house_roll(year, roll):
    """Parsed House roll call, or None when the Clerk has no such roll."""
    try:
        root = ET.fromstring(fetch(HOUSE.format(year=year, roll=roll)))
    except (ET.ParseError, OSError):
        return None
    if root.tag != "rollcall-vote":
        return None
    return root


def latest_house_roll(year):
    lo, hi = 1, 2000  # binary search for the last published roll
    if house_roll(year, lo) is None:
        sys.exit(f"No House roll calls published for {year}.")
    while hi - lo > 1:
        mid = (lo + hi) // 2
        lo, hi = (mid, hi) if house_roll(year, mid) is not None else (lo, mid)
    return lo


def is_passage(root):
    q = (root.findtext("vote-metadata/vote-question") or "").lower()
    return q == "on passage" or q.endswith("and pass") or "and pass," in q


def norm_measure(s):
    return re.sub(r"[^A-Z0-9]", "", (s or "").upper())


def parse_house(root, year, roll):
    md = root.find("vote-metadata")
    totals = md.find("vote-totals/totals-by-vote")
    members = []
    for rv in root.iter("recorded-vote"):
        leg = rv.find("legislator")
        code = VOTE_CODE.get((rv.findtext("vote") or "").strip().lower())
        if leg is None or code is None:
            continue
        members.append([leg.get("name-id"), code, leg.get("state")])
    date = dt.datetime.strptime(md.findtext("action-date").strip(), "%d-%b-%Y").date()
    return {
        "chamber": "house",
        "congress": int(md.findtext("congress")),
        "session": md.findtext("session"),
        "roll": roll,
        "date": date.isoformat(),
        "measure": md.findtext("legis-num").strip(),
        "title": (md.findtext("vote-desc") or "").strip(),
        "question": md.findtext("vote-question").strip(),
        "result": md.findtext("vote-result").strip(),
        "totals": {
            "yea": int(totals.findtext("yea-total")),
            "nay": int(totals.findtext("nay-total")),
            "present": int(totals.findtext("present-total")),
            "not_voting": int(totals.findtext("not-voting-total")),
        },
        "source": HOUSE.format(year=year, roll=roll),
        "members": members,
    }


def senate_counterpart(congress, measure):
    """The Senate's latest passage vote on the same measure, or None."""
    want = norm_measure(measure)
    for session in (2, 1):
        try:
            menu = ET.fromstring(fetch(SENATE_MENU.format(congress=congress, session=session)))
        except (ET.ParseError, OSError):
            continue
        for v in menu.iter("vote"):  # newest first
            q = (v.findtext("question") or "").strip().lower()
            if norm_measure(v.findtext("issue")) == want and "passage" in q:
                return session, int(v.findtext("vote_number"))
    return None


def parse_senate(congress, session, num):
    url = SENATE_VOTE.format(congress=congress, session=session, num=num)
    root = ET.fromstring(fetch(url))
    members = []
    for m in root.iter("member"):
        code = VOTE_CODE.get((m.findtext("vote_cast") or "").strip().lower())
        if code:
            members.append([m.findtext("last_name").strip(), code, m.findtext("state").strip()])
    count = lambda c: sum(1 for x in members if x[1] == c)
    date = dt.datetime.strptime(root.findtext("vote_date").strip(), "%B %d, %Y,  %I:%M %p").date()
    return {
        "chamber": "senate", "congress": congress, "session": str(session), "roll": num,
        "date": date.isoformat(),
        "question": " ".join((root.findtext("vote_question_text") or "").split()),
        "result": (root.findtext("vote_result") or "").strip(),
        "totals": {"yea": count("Y"), "nay": count("N"), "present": count("P"),
                   "not_voting": count("NV")},
        "source": url, "members": members,
    }


def check(chamber):
    """Self-check: the member list must reproduce the official totals."""
    t, m = chamber["totals"], chamber["members"]
    got = {"yea": sum(x[1] == "Y" for x in m), "nay": sum(x[1] == "N" for x in m),
           "present": sum(x[1] == "P" for x in m), "not_voting": sum(x[1] == "NV" for x in m)}
    assert got == t, f"{chamber['chamber']} roll {chamber['roll']}: members {got} != totals {t}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--year", type=int, default=dt.date.today().year)
    ap.add_argument("--roll", type=int, help="pin a House roll number instead of the rule")
    ap.add_argument("--out", default="data/roll-call.json")
    a = ap.parse_args()

    if a.roll:
        roll = a.roll
        if house_roll(a.year, roll) is None:
            sys.exit(f"House roll {roll} of {a.year} not found.")
    else:
        roll = latest_house_roll(a.year)
        while roll > 0 and not is_passage(house_roll(a.year, roll)):
            roll -= 1
        if roll == 0:
            sys.exit(f"No House passage vote found in {a.year}.")

    house = parse_house(house_roll(a.year, roll), a.year, roll)
    check(house)
    senate = None
    hit = senate_counterpart(house["congress"], house["measure"])
    if hit:
        senate = parse_senate(house["congress"], *hit)
        check(senate)

    snap = {"as_of": dt.date.today().isoformat(), "house": house, "senate": senate}
    with open(a.out, "w") as f:
        json.dump(snap, f, separators=(",", ":"))
        f.write("\n")
    print(f"{house['measure']} roll {roll} ({house['date']}): "
          f"{house['totals']['yea']}-{house['totals']['nay']}; "
          f"senate {'roll ' + str(senate['roll']) if senate else 'has not voted'} -> {a.out}")


if __name__ == "__main__":
    main()
