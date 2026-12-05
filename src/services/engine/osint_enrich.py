#!/usr/bin/env python3
"""Passive OSINT-style enrichment helpers for CTI indicators.

Stdlib only. No active scanning, no authenticated third-party APIs.
Uses public documentation patterns and local classification so the lab
works offline. Suitable for demonstrating analyst workflow, not for
production intelligence production.

Enrichment classes:
  - IP: documentation/reserved ranges, private vs public labels
  - Domain: structural parsing (registrable label heuristics), TLD risk flags
  - Hash: length/type classification only (no VT lookup without a key)
"""

from __future__ import annotations

import ipaddress
import json
import re
import sys
from typing import Any

# High-churn / abuse-prone TLDs often reviewed in phishing CTI (illustrative list)
ELEVATED_TLD_HINTS = {
    "xyz", "top", "gq", "tk", "ml", "cf", "ga", "cn", "ru", "su", "pw", "cc"
}

HASH_RE = {
    "md5": re.compile(r"^[A-Fa-f0-9]{32}$"),
    "sha1": re.compile(r"^[A-Fa-f0-9]{40}$"),
    "sha256": re.compile(r"^[A-Fa-f0-9]{64}$"),
}


def classify_ip(value: str) -> dict[str, Any]:
    out: dict[str, Any] = {"indicator": value, "type": "ip", "notes": []}
    try:
        addr = ipaddress.ip_address(value.strip())
    except ValueError:
        out["valid"] = False
        out["notes"].append("Not a valid IP address")
        return out

    out["valid"] = True
    out["version"] = addr.version
    if addr.is_private:
        out["scope"] = "private"
        out["notes"].append("RFC1918/private — unlikely as public C2 without tunneling context")
    elif addr.is_loopback:
        out["scope"] = "loopback"
    elif addr.is_link_local:
        out["scope"] = "link_local"
    elif addr.is_multicast:
        out["scope"] = "multicast"
    elif addr.is_reserved:
        out["scope"] = "reserved"
        out["notes"].append("Reserved/documentation range — common in lab samples (e.g. TEST-NET)")
    else:
        out["scope"] = "public"
        out["notes"].append("Public address — correlate with passive DNS / geo in a real investigation")

    # TEST-NET and documentation ranges (RFC 5737)
    if value.startswith("192.0.2.") or value.startswith("198.51.100.") or value.startswith("203.0.113."):
        out["notes"].append("Matches TEST-NET documentation space (RFC 5737)")

    return out


def classify_domain(value: str) -> dict[str, Any]:
    host = value.strip().lower().rstrip(".")
    out: dict[str, Any] = {"indicator": host, "type": "domain", "notes": []}

    if not host or " " in host or host.startswith("."):
        out["valid"] = False
        out["notes"].append("Invalid domain shape")
        return out

    out["valid"] = True
    labels = host.split(".")
    out["label_count"] = len(labels)
    out["tld"] = labels[-1] if labels else ""
    out["registrable_hint"] = ".".join(labels[-2:]) if len(labels) >= 2 else host

    if out["tld"] in ELEVATED_TLD_HINTS:
        out["notes"].append(
            f"TLD .{out['tld']} often appears in commodity phishing infrastructure — verify, do not auto-block"
        )

    if len(labels) >= 4:
        out["notes"].append("Deep subdomain depth — review for DGA-like or CDN-fronted patterns")

    if re.search(r"\d{5,}", host):
        out["notes"].append("Long numeric run in hostname — weak signal; useful for clustering")

    out["notes"].append(
        "Passive next steps in a real case: RDAP/WHOIS history, passive DNS, certificate transparency"
    )
    return out


def classify_hash(value: str) -> dict[str, Any]:
    h = value.strip().lower()
    out: dict[str, Any] = {"indicator": h, "type": "hash", "notes": []}
    for name, rx in HASH_RE.items():
        if rx.match(h):
            out["valid"] = True
            out["hash_alg"] = name
            out["notes"].append(
                f"Classified as {name}. Submit to multi-scanner only under org policy; prefer local sandboxes."
            )
            return out
    out["valid"] = False
    out["notes"].append("Not MD5/SHA1/SHA256 hex")
    return out


def enrich(indicator: str) -> dict[str, Any]:
    s = indicator.strip()
    if HASH_RE["md5"].match(s) or HASH_RE["sha1"].match(s) or HASH_RE["sha256"].match(s):
        return classify_hash(s)
    try:
        ipaddress.ip_address(s)
        return classify_ip(s)
    except ValueError:
        pass
    if "." in s:
        return classify_domain(s)
    return {"indicator": s, "type": "unknown", "valid": False, "notes": ["Unrecognized indicator type"]}


def main(argv: list[str]) -> int:
    samples = argv[1:] or [
        "198.51.100.42",
        "10.0.0.15",
        "malicious-login.example.xyz",
        "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    ]
    results = [enrich(s) for s in samples]
    print(json.dumps(results, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
