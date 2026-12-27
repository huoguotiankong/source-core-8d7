#!/usr/bin/env python3
"""Purge jsDelivr CDN cache for core source-core-8d7 release files, with SHA-256 verification and throttle awareness."""
import argparse
import hashlib
import json
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import Dict, List, Optional, Tuple

REPO = "huoguotiankong/source-core-8d7"
REF = "main"
ROOT = Path(__file__).resolve().parents[1]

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


def purge_path(rel_path: str) -> Tuple[bool, str, bool, int]:
    """Return (ok, status, throttled, reset_seconds)."""
    rel = rel_path.lstrip("/")
    url = f"https://purge.jsdelivr.net/gh/{REPO}@{REF}/{rel}"
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "source-core-8d7-release-bot/1.2"},
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            body = resp.read().decode("utf-8", errors="replace")
            try:
                data = json.loads(body)
                status = str(data.get("status") or resp.status)
                paths_info = data.get("paths") or {}
                info = paths_info.get(f"/gh/{REPO}@{REF}/{rel}") or {}
                throttled = bool(info.get("throttled"))
                reset_sec = int(info.get("throttlingReset") or 0)
                return True, status, throttled, reset_sec
            except Exception:
                return True, str(resp.status), False, 0
    except urllib.error.HTTPError as err:
        return False, f"HTTP {err.code}", False, 0
    except Exception as exc:
        return False, str(exc), False, 0


def local_sha256(rel_path: str) -> Optional[str]:
    p = ROOT / rel_path.lstrip("/")
    if not p.is_file():
        return None
    return hashlib.sha256(p.read_bytes()).hexdigest()


def cdn_sha256(rel_path: str) -> Tuple[Optional[str], str]:
    rel = rel_path.lstrip("/")
    url = f"https://cdn.jsdelivr.net/gh/{REPO}@{REF}/{rel}"
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "source-core-8d7-release-bot/1.2",
            "Cache-Control": "no-cache",
            "Pragma": "no-cache",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            data = resp.read()
            return hashlib.sha256(data).hexdigest(), str(resp.status)
    except urllib.error.HTTPError as err:
        return None, f"HTTP {err.code}"
    except Exception as exc:
        return None, str(exc)


def main(argv: List[str]) -> int:
    parser = argparse.ArgumentParser(description="Purge (and optionally verify) jsDelivr CDN cache.")
    parser.add_argument("--delay", type=int, default=0, help="Seconds to wait before first purge.")
    parser.add_argument("--verify", action="store_true", help="Verify CDN SHA-256 matches local files and retry stale ones.")
    parser.add_argument("--retries", type=int, default=4, help="Max purge+verify retry rounds when --verify is enabled.")
    parser.add_argument("--retry-wait", type=int, default=20, help="Seconds to wait between retry rounds.")
    parser.add_argument("paths", nargs="*", help="Extra repository-relative paths to purge.")
    args = parser.parse_args(argv)

    seen = set()
    targets: List[str] = []
    for p in DEFAULT_PATHS + list(args.paths):
        p = str(p or "").strip().lstrip("/")
        if not p or p in seen:
            continue
        seen.add(p)
        targets.append(p)

    if args.delay > 0:
        print(f"Waiting {args.delay}s for jsDelivr @{REF} propagation...")
        time.sleep(args.delay)

    if not args.verify:
        ok_count = 0
        for rel in targets:
            ok, info, throttled, reset_sec = purge_path(rel)
            if throttled:
                print(f"[THROTTLED] purge {rel} (reset in {reset_sec}s) — skipping retries")
                continue
            if ok:
                ok_count += 1
            mark = "OK" if ok else "WARN"
            print(f"[{mark}] purge {rel} -> {info}")
        print(f"jsDelivr purge finished: {ok_count}/{len(targets)} succeeded")
        return 0

    expected: Dict[str, Optional[str]] = {rel: local_sha256(rel) for rel in targets}
    pending: List[str] = list(targets)
    verified: set = set()
    throttled_set: set = set()
    max_rounds = max(1, int(args.retries))

    for round_no in range(1, max_rounds + 1):
        print(f"--- jsDelivr purge+verify round {round_no}/{max_rounds} ({len(pending)} pending) ---")
        active: List[str] = []
        for rel in pending:
            ok, info, throttled, reset_sec = purge_path(rel)
            if throttled:
                print(f"[THROTTLED] purge {rel} (reset in {reset_sec}s) — skipping retries")
                throttled_set.add(rel)
                continue
            mark = "OK" if ok else "WARN"
            print(f"[{mark}] purge {rel} -> {info}")
            active.append(rel)
        if not active:
            break
        time.sleep(2)

        next_pending: List[str] = []
        for rel in active:
            exp = expected.get(rel)
            if exp is None:
                print(f"[SKIP] verify {rel} (not found locally)")
                verified.add(rel)
                continue
            got, status = cdn_sha256(rel)
            if got == exp:
                print(f"[VERIFIED] {rel} sha256={got[:12]}")
                verified.add(rel)
            else:
                got_s = got[:12] if got else status
                print(f"[STALE] {rel} cdn={got_s} local={exp[:12]}")
                next_pending.append(rel)

        pending = next_pending
        if not pending:
            break
        if round_no < max_rounds and args.retry_wait > 0:
            print(f"Retrying {len(pending)} stale file(s) in {args.retry_wait}s...")
            time.sleep(args.retry_wait)

    print(f"jsDelivr purge+verify finished: {len(verified)}/{len(targets)} matched ({len(throttled_set)} throttled/skipped)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
