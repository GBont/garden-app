#!/usr/bin/env python3
"""Check a plant data file. Usage: python3 tests/check_data.py [plants.json]"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FACTS = ("botanicalName", "bloom", "flowerColors", "flowerForm", "heightCm")
EDGE = re.compile(r"(0[1-9]|1[0-2])(-(early|mid|late))?")


def is_text(value):
    return isinstance(value, str) and bool(value.strip())


def is_number(value):
    return isinstance(value, (int, float)) and not isinstance(value, bool) and value > 0


def value_problem(name, value):
    if name in ("botanicalName", "flowerForm"):
        return None if is_text(value) else "must be text"
    if name == "flowerColors":
        ok = isinstance(value, list) and value and all(is_text(v) for v in value)
        return None if ok else "must be a list of colours"
    if name == "heightCm":
        if is_number(value):
            return None
        ok = (isinstance(value, dict) and is_number(value.get("min"))
              and is_number(value.get("max")) and value["min"] <= value["max"])
        return None if ok else "must be a number or {min, max}"
    if not isinstance(value, list):  # an empty list means it does not flower
        return "must be a list of ranges"
    for item in value:
        for edge in ("start", "end"):
            text = item.get(edge) if isinstance(item, dict) else None
            if not isinstance(text, str) or not EDGE.fullmatch(text):
                return f"has a bad {edge} date: {text!r}"
    return None


def check(data, root=ROOT):
    problems = []
    sources = data.get("sources", {})
    for source_id, source in sources.items():
        for key in ("title", "publisher", "url", "accessed"):
            if not is_text(source.get(key)):
                problems.append(f"source {source_id}: {key} is missing")
        if not str(source.get("url", "")).startswith("https://"):
            problems.append(f"source {source_id}: url must start with https://")
    seen = set()
    for index, plant in enumerate(data.get("plants", [])):
        plant_id = plant.get("id")
        label = plant_id or f"plant number {index + 1}"
        if not isinstance(plant_id, str) or not re.fullmatch(r"[a-z0-9-]+", plant_id):
            problems.append(f"{label}: id must use a-z, 0-9 and hyphens")
        if plant_id in seen:
            problems.append(f"{label}: duplicate id")
        seen.add(plant_id)
        if not is_text(plant.get("commonName")):
            problems.append(f"{label}: commonName is missing")
        for name in FACTS:
            fact = plant.get(name)
            if not isinstance(fact, dict):
                problems.append(f"{label}: {name} is missing")
                continue
            status, value = fact.get("status"), fact.get("value")
            ids = fact.get("sourceIds") or []
            if status not in ("sourced", "owner", "unknown"):
                problems.append(f"{label}: {name} has a bad status: {status!r}")
            if status == "unknown":
                if value is not None:
                    problems.append(f"{label}: {name} is unknown but has a value")
            else:
                problem = value_problem(name, value)
                if problem:
                    problems.append(f"{label}: {name} {problem}")
            if status == "sourced" and not ids:
                problems.append(f"{label}: {name} is sourced but lists no source")
            for source_id in ids:
                if source_id not in sources:
                    problems.append(f"{label}: {name} uses unlisted source {source_id}")
        art = plant.get("art") or {}
        if not art.get("symbol"):
            problems.append(f"{label}: art.symbol is missing")
        for path in filter(None, (art.get("symbol"), art.get("illustration"))):
            if not (root / path).is_file():
                problems.append(f"{label}: missing artwork {path}")
    return problems


if __name__ == "__main__":
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "plants.json"
    content = json.loads(target.read_text(encoding="utf-8"))
    found = check(content)
    for line in found:
        print(line)
    print(f"{len(content.get('plants', []))} plants checked, {len(found)} problems")
    sys.exit(1 if found else 0)
