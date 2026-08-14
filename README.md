## ⚡ Automated Detection-as-Code Engine

`ApexIntel` features an automated detection compiler that bridges CTI ingestion with active SIEM defense:

- **Threshold Filtering:** Automatically evaluates incoming IoCs against severity metrics (CISA KEV presence or EPSS score > 0.80).
- **Multi-Format Rule Generation:** Dynamically compiles high-severity threat indicators into Elastic Security (KQL) queries and universal Sigma rule definitions (`.yml`).
- **Automated Output:** Writes generated rule definitions directly to disk (`src/rules/generated/`) for seamless integration into SIEM deployment pipelines and threat hunting workflows.
