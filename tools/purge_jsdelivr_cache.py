#!/usr/bin/env python3
"""Purge jsDelivr CDN cache for core source-core-8d7 release files."""
import json
import sys
import urllib.error
import urllib.request
from typing import List, Tuple

REPO = "huoguotiankong/source-core-8d7"
REF = "main"

DEFAULT_PATHS = [
    "manifest.json",
    "subscription/beta.json",
    "subscription/stable.json",
    "subscription/novel.json",
    "bundles/all-beta.json",
    "bundles/all-stable.json",
    "rss/reader-source-repository-beta.json",
    "rss/reader-source-repository.json",
    "rss/data/details/beta/qidian-next.json",
    "rss/data/details/stable/qidian-next.json",
    "sources/novel/qidian-next/qidian-next-beta.json",
    "sources/novel/qidian-next/qidian-next.json",
]


def purge_path(rel_path: str) -> Tuple[bool, str]:
    rel = rel_path.lstrip("/")
    url = f"https://purge.jsdelivr.net/gh/{REPO}@{REF}/{rel}"
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "source-core-8d7-release-bot/1.0"},
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            body = resp.read().decode("utf-8", errors="replace")
            try:
                data = json.loads(body)
                status = str(data.get("status") or resp.status)
            except Exception:
                status = str(resp.status)
            return True, status
    except urllib.error.HTTPError as err:
        return False, f"HTTP {err.code}"
    except Exception as exc:
        return False, str(exc)


def main(argv: List[str]) -> int:
    seen = set()
    targets: List[str] = []
    for p in DEFAULT_PATHS + argv:
        p = str(p or "").strip().lstrip("/")
        if not p or p in seen:
            continue
        seen.add(p)
        targets.append(p)

    ok_count = 0
    for rel in targets:
        ok, info = purge_path(rel)
        if ok:
            ok_count += 1
        mark = "OK" if ok else "WARN"
        print(f"[{mark}] purge {rel} -> {info}")

    print(f"jsDelivr purge finished: {ok_count}/{len(targets)} succeeded")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
