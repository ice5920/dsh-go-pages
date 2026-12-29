#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""抓取饭太硬 TVBox 接口并更新 GitHub Pages 镜像。

原站对浏览器返回导航页，对 TVBox(okhttp UA) 返回 JPEG，配置 JSON 以 base64
附在 JPEG 的 EOI 之后。本脚本用 okhttp UA 取回、解码、清理成严格 JSON。
"""
import base64, json, re, sys, urllib.request
from pathlib import Path
from datetime import datetime, timezone, timedelta

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "tvbox" / "fantaiying.json"
RAW = ROOT / "tvbox" / "fantaiying-raw.txt"
META = ROOT / "tvbox" / "meta.json"

URLS = [
    "http://www.xn--sss604efuw.cc/tv",
    "http://www.xn--sss604efuw.net/tv",
    "http://www.xn--sss604efuw.art/tv",
    "http://fty.888484.xyz/tv",
    "http://fty.333232.xyz/tv",
]
UA = "okhttp/3.12.0"

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.read()

def decode_config(body: bytes):
    """返回原始配置文本（可能含 // 注释及尾逗号）。"""
    head = body.lstrip()[:200].lower()
    if head.startswith(b"{"):
        return body.decode("utf-8", "ignore")
    # JPEG 尾部附带的 base64。取最长的 base64 串，直到能解出 sites。
    for m in sorted(re.findall(rb"[A-Za-z0-9+/=]{200,}", body), key=len, reverse=True):
        try:
            raw = base64.b64decode(m + b"=" * ((4 - len(m) % 4) % 4))
            text = raw.decode("utf-8")
        except Exception:
            continue
        if "sites" in text[:2000] or '"sites"' in text:
            return text
    raise ValueError("no base64 config found in response")

def strict_json(text: str):
    lines = [l for l in text.splitlines() if not l.lstrip().startswith("//")]
    t = "\n".join(lines)
    t = re.sub(r",\s*([}\]])", r"\1", t)
    return json.loads(t)

def main():
    errors = []
    for url in URLS:
        try:
            body = get(url)
            raw = decode_config(body)
            j = strict_json(raw)
            new = json.dumps(j, ensure_ascii=False, separators=(",", ":"))
            if len(j.get("sites", [])) < 5:
                raise ValueError("sites too few: %d" % len(j.get("sites", [])))
            old = OUT.read_text(encoding="utf-8") if OUT.exists() else ""
            if new != old:
                OUT.write_text(new, encoding="utf-8")
                RAW.write_text(raw, encoding="utf-8")
                print("updated", url, "sites", len(j.get("sites", [])), "lives", len(j.get("lives", [])))
            else:
                print("unchanged", url)
            meta = {
                "updatedAt": datetime.now(timezone(timedelta(hours=8))).strftime("%Y-%m-%d %H:%M +08:00"),
                "sites": len(j.get("sites", [])),
                "lives": len(j.get("lives", [])),
                "source": url,
            }
            META.write_text(json.dumps(meta, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
            return 0
        except Exception as e:
            errors.append("%s: %s" % (url, e))
            print("failed:", errors[-1], file=sys.stderr)
    print("all sources failed", file=sys.stderr)
    return 1

if __name__ == "__main__":
    raise SystemExit(main())
