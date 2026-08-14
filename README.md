# ApexIntel 🛡️⚡

ApexIntel is an enterprise-grade threat intelligence aggregator, detection compiler, and real-time dashboard designed for SOC analysts, incident responders, and detection engineers. It ingests live threat advisories, CVE feeds, and vulnerability metrics across multiple external APIs, standardizing disparate raw data into actionable intelligence and production-ready SIEM detection rules.

---

## 🚀 Key Features

- **Multi-Source Ingestion Pipeline:** Consolidates live feed data across public security sources, CISA KEV, EPSS vulnerability scores, and RSS/JSON threat streams.
- **⚡ Automated Detection-as-Code Engine:** Translates high-severity threat indicators (CISA KEV presence or EPSS score > 0.80) into production-ready Elastic Security KQL queries and universal Sigma rules (`.yml`) written directly to disk.
- **Resilient Fallback & CORS Architecture:** Leverages client-side proxy routing and resilient API fallback logic to guarantee high availability during external provider outages.
- **Interactive UI Dashboard:** Built with Next.js and React, offering instant search, severity/category filtering, and structured telemetry cards.
- **Real-Time Data Normalization:** Standardizes multi-format payloads into unified JSON threat objects (Title, Source, Timestamp, Category, Severity Rating).

---

## 🛠️ Architecture & Tech Stack

- **Frontend:** Next.js (App Router), React, Tailwind CSS
- **Backend Services & Engine:** Python 3 (Ingestion & Detection Compiler Engine), Node.js
- **Database / Cache:** Firestore / Local State Caching
- **API Management:** Fetch API with custom fallback proxies for CORS handling

```text
+-------------------+      +-----------------------+      +-----------------------+
|  External Feeds   | ---> |  Ingestion Pipeline   | ---> |   Next.js Frontend    |
| (CISA KEV / EPSS) |      | (CORS Proxy / Parser) |      |    (Dashboard UI)     |
+-------------------+      +-----------------------+      +-----------------------+
                                       |
                                       v
                           +-----------------------+
                           |   Detection Compiler  |
                           |  (KQL / Sigma Engine) |
                           +-----------------------+
                                       |
                                       v
                           +-----------------------+
                           |  src/rules/generated  |
                           |  (.json / .yml rules) |
                           +-----------------------+
```

---

## ⚡ Automated Detection Engine

The Python-based compiler module bridges threat intelligence with proactive threat hunting and SIEM defense:

- **Threshold Filtering:** Evaluates incoming IoCs against risk indicators (CISA KEV presence or EPSS score > 0.80).

- **Multi-Format Rule Output:** Dynamically builds Elastic Security KQL rule objects and universal Sigma detection definitions.

- **Pipeline Output:** Saves generated rule definitions directly to `src/rules/generated/` for automated deployment to SIEM platforms or GitOps workflows.

---

## ⚙️ Getting Started

### Prerequisites

- Node.js (v18+ recommended)

- Python 3.10+

- npm or yarn

### Installation

- **Clone the Repository:**

```bash
git clone [https://github.com/bermudd95/apex-intel.git](https://github.com/bermudd95/apex-intel.git)
cd apex-intel
```

- **Install Frontend Dependencies:**

```bash
npm install
```

- **Configure Environment Variables:**
  Create a `.env.local` file in the root directory:

```bash
NEXT_PUBLIC_API_BASE_URL=your_api_endpoint_here
```

- **Run the Development Server:**

```bash
npm run dev
```

- **Run the Detection Compiler Engine:**

```bash
python src/services/engine/ingest_and_compile.py
```
