# ApexIntel

Threat intelligence dashboard and detection-as-code helper for portfolio / lab use.

ApexIntel aggregates public CTI signals (CISA KEV, EPSS-style scores, and news/RSS-style feeds where configured), normalizes them for a React dashboard, and can compile high-priority indicators into **Elastic-oriented KQL JSON** and **Sigma YAML** via a small Python engine. A **passive OSINT enrichment** helper classifies IPs, domains, and hashes for analyst context without active scanning.

This is an **early MVP**, not an enterprise CTI platform. Claims below match what is in the repository today.

## What works today

| Area | Status |
| --- | --- |
| Dashboard UI | React + Vite single-page `Dashboard` / `ThreatCard` |
| Client services | `cisaService`, `epssService`, `newsService`, `intelFilter` |
| Detection compiler | Python `DetectionCompiler` + `ingest_and_compile.py` |
| Passive OSINT helper | `osint_enrich.py` — IP/domain/hash classification (stdlib, offline-safe) |
| Sample rules | Example KQL/Sigma files under `src/rules/generated/` |

## Not claimed / not in repo

- Next.js App Router (stack is **Vite + React**)
- Firestore or other managed backend
- Production SIEM deployment automation
- Live VirusTotal / Shodan / paid passive-DNS lookups (no API keys required for the lab)
- Guaranteed live API availability without your own keys/proxies

## Architecture

```text
External feeds (CISA KEV / EPSS / news)
        │
        ▼
  JS services + filters  ──►  React dashboard (Vite)
        │
        ▼
  Python detection compiler + optional OSINT enrich
        │
        ▼
  src/rules/generated/  (KQL JSON + Sigma YAML)
```

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite |
| CTI services | Browser `fetch` helpers in `src/services/` |
| Compiler / OSINT | Python 3 (stdlib) |

## Getting started

### Prerequisites

- Node.js 18+
- Python 3.10+

### Frontend

```bash
git clone https://github.com/bermudd95/apex-intel.git
cd apex-intel
npm install
npm run dev
```

Optional env (Vite): create `.env` or `.env.local` with any `VITE_*` keys your services expect. Do not commit secrets.

### Detection compiler (sample IoCs)

From the repo root:

```bash
cd src/services/engine
python3 ingest_and_compile.py
```

The script processes a built-in sample feed and writes rules to `src/rules/generated/` when an IoC is marked KEV or EPSS > 0.80.

### Passive OSINT enrichment

```bash
cd src/services/engine
python3 osint_enrich.py
python3 osint_enrich.py 198.51.100.42 phishing.example.xyz
```

Output is JSON with validity, scope (private/public/TEST-NET), TLD risk hints, and suggested **passive** next steps (RDAP/WHOIS history, passive DNS, certificate transparency). No packets are sent; this is classification and analyst checklist logic for the lab.

## Repository layout

```text
apex-intel/
├── README.md
├── package.json          # Vite / React
├── src/
│   ├── main.jsx
│   ├── components/       # Dashboard, ThreatCard
│   ├── services/         # CTI fetch helpers
│   │   └── engine/       # Python compiler + osint_enrich.py
│   ├── rules/generated/  # Sample / compiled rules
│   └── utils/
└── rules/generated/      # Optional alternate output path (.gitkeep)
```

## Development notes

- Treat generated rules as **starting points**; validate in your SIEM before production use.
- Sample IoCs in the compiler use documentation ranges (e.g. `198.51.100.0/24`) and placeholder CVE-style IDs.
- OSINT helper is intentionally offline-first so demos never depend on third-party rate limits.
- Prefer keeping `__pycache__/` and editor junk out of git (see `.gitignore`).

## Author

**Danny Bermudez** — [GitHub](https://github.com/bermudd95)

## License

Add a `LICENSE` file if you intend public reuse terms; otherwise treat as portfolio source.
