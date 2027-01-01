#!/usr/bin/env python3
"""apps.js에 적힌 모든 앱 링크(메인 + APK)의 HTTP 상태를 점검한다.

사용:
    python3 scripts/check_links.py
    python3 scripts/check_links.py --base https://gukiya123-ship-it.github.io/newyear-2027/

표준 라이브러리만 쓴다. 상대경로(`./ifrs/` 등)는 --base 기준으로 풀어서 확인한다.
"""
import argparse
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

DEFAULT_BASE = "https://gukiya123-ship-it.github.io/newyear-2027/"
HERE = Path(__file__).resolve().parent.parent


def load_links(text, base):
    links = []
    # 카드 객체 단위로 이름과 href를 뽑는다 (name이 href보다 먼저 나오는 형식)
    blocks = text.split("{\n    id: '")[1:]
    for b in blocks:
        name = re.search(r"name:\s*'([^']+)'", b)
        href = re.search(r"^\s*href:\s*'([^']+)'", b, re.M)
        if not href:
            continue
        label = name.group(1) if name else "?"
        url = href.group(1)
        full = url if url.startswith("http") else base.rstrip("/") + "/" + url.lstrip("./")
        links.append((label, full))
        for am in re.finditer(r"apk:\s*\{[^}]*href:\s*'([^']+)'", b, re.S):
            au = am.group(1)
            afull = au if au.startswith("http") else base.rstrip("/") + "/" + au.lstrip("./")
            links.append((label + " APK", afull))
    return links


def check(url):
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36",
            "Range": "bytes=0-0",
        },
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, r.headers.get("Content-Type", "")
    except urllib.error.HTTPError as e:
        return e.code, ""
    except Exception as e:  # noqa: BLE001
        return str(e)[:80], ""


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", default=DEFAULT_BASE)
    args = ap.parse_args()
    text = (HERE / "apps.js").read_text(encoding="utf-8")
    links = load_links(text, args.base)
    bad = 0
    for label, url in links:
        code, ct = check(url)
        good = code in (200, 206)
        if not good:
            bad += 1
        print(("OK  " if good else "BAD ") + f"{code}  {label}  →  {url}" + (f"  [{ct}]" if ct else ""))
    print(f"\n{len(links)} links checked, {bad} broken")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
